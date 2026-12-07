import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  PanResponder,
  Platform,
  Pressable,
  Text as RNText,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewInstance,
  type ViewStyle,
} from 'react-native';

import Reanimated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import type { IconName, UiIconName } from '../icons/paths';
import { alpha, color, elevation, layout, motion, radii, tones, typeScale, type BoldTone } from '../tokens';
import { GlassContainer, GlassView, useGlass } from './glass';
import { Icon } from './Icon';
import { Surface } from './Surface';
import { Text } from './Text';

export type DockTab<K extends string> = { key: K; label: string; icon: UiIconName };

export type DockMenuOption<M extends string> = {
  key: M;
  /** Short: the method's name. */
  label: string;
  icon: IconName;
  /** The option's own color: a method keeps its tone everywhere. */
  tone: BoldTone;
};

export type DockAction<M extends string> = {
  icon: IconName;
  /** What a tap does, read by screen readers: "Start V60". */
  label: string;
  onPress?: () => void;
  /** Hold the button for these, fanned out above it. Two to five options. */
  menu?: { options: readonly DockMenuOption<M>[]; onPick: (key: M) => void };
};

export type DockFeedback = 'open' | 'select';

export type DockProps<K extends string, M extends string = string> = {
  /** The app's sections, in order. Four at most: a fifth label doesn't fit at 320pt. */
  tabs: readonly DockTab<K>[];
  active: K;
  onTabPress: (key: K) => void;
  /** The round orange button beside the pill. It performs an action; it is not a tab. */
  action: DockAction<M>;
  /** The screen's bottom safe-area inset. The dock sits 12pt above the home indicator. */
  bottomInset?: number;
  /** The moments a phone should tick: the menu opened, or a new option is under the finger. */
  onFeedback?: (event: DockFeedback) => void;
  /** Layout only. The dock fills its parent and floats at the bottom of it. */
  style?: StyleProp<ViewStyle>;
};

const raised = alpha(color.surfaceRaised, 0.94);
const pointer = Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null;
const nativeDriver = Platform.OS !== 'web';

const BUTTON = 60;
/** Hold this long before the menu opens; shorter and fast taps start opening it. */
const HOLD_MS = 300;
/** Under this much movement, letting go keeps the menu open for tapping. */
const SLOP = 12;
const ITEM = 56;
const RADIUS = 150;
/** Gap between an option's edge and its label. */
const LABEL_GAP = 8;
const LABEL_BOX = 140;
const LABEL_HEIGHT = 26;
/**
 * Glass shapes closer than this melt into one. Options start inside the
 * button and travel out, so each one bulges out of it and pinches off once
 * it's this far away; closing, they flow back in.
 */
const GLASS_SPACING = 28;
/** How long options take to dissolve when the menu closes. */
const CLOSE_MS = 180;

/** Pill height plus the gap above it: the bottom padding a screen needs so its last item clears the dock. */
export const dockClearance = 60 + 28;

/** Angles in degrees, screen coordinates (0 is right, 90 is down): a 90° fan from straight left to straight up. */
function fanAngles(n: number): number[] {
  if (n <= 1) return [225];
  return Array.from({ length: n }, (_, i) => 180 + (90 * i) / (n - 1));
}

type Slot = { x: number; y: number; sideways: boolean; labelBox: ViewStyle };

/** Where each option and its label go, in the dock's coordinates. */
function fanSlots(angles: number[], center: { x: number; y: number }, width: number): Slot[] {
  return angles.map((deg) => {
    const rad = (deg * Math.PI) / 180;
    const x = center.x + RADIUS * Math.cos(rad);
    const y = center.y + RADIUS * Math.sin(rad);
    // Labels sit outside the fan: straight left of options that point left, straight above the rest.
    const reach = ITEM / 2 + LABEL_GAP;
    const sideways = Math.cos(rad) < -0.4;
    const labelBox: ViewStyle = sideways
      ? { right: width - (x - reach), top: y - LABEL_HEIGHT / 2, maxWidth: Math.max(0, x - reach - 8), alignItems: 'flex-end' }
      : {
          left: Math.min(Math.max(x - LABEL_BOX / 2, 8), width - LABEL_BOX - 8),
          top: y - reach - LABEL_HEIGHT,
          width: LABEL_BOX,
          alignItems: 'center',
        };
    return { x, y, sideways, labelBox };
  });
}

/** The option under a finger at (px, py) from the button's centre, by angle, once it's past the button's edge. */
function optionAt(px: number, py: number, angles: number[]): number | null {
  if (!angles.length || Math.hypot(px, py) <= BUTTON / 2 + 12) return null;
  const a = ((Math.atan2(py, px) * 180) / Math.PI + 360) % 360;
  const step = angles.length > 1 ? angles[1]! - angles[0]! : 90;
  let next: number | null = null;
  let best = Infinity;
  angles.forEach((t, i) => {
    const diff = Math.abs(a - t);
    if (diff < best && diff <= step / 2 + 12) {
      best = diff;
      next = i;
    }
  });
  return next;
}

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => live && setReduce(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

/**
 * The app's navigation: a floating pill of tabs and the Brew button. It fills
 * its parent (mount it as the tab bar, over the screens) and floats at the
 * bottom, so screens scroll underneath; leave `dockClearance` at the bottom of
 * scrolling content. Tabs don't scale on press: they're tapped too often for it.
 *
 * With `action.menu`, a tap on the Brew button does `onPress` and holding it
 * fans the options out above it: slide onto one and let go to pick it, or let
 * go without sliding and tap one.
 *
 * On iOS 26+ the pill, the button and the options are Liquid Glass, and the
 * options separate out of the button like droplets. Elsewhere they're solid.
 */
export function Dock<K extends string, M extends string = string>({
  tabs,
  active,
  onTabPress,
  action,
  bottomInset = 0,
  onFeedback,
  style,
}: DockProps<K, M>) {
  const glass = useGlass();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize((s) => (s.w === width && s.h === height ? s : { w: width, h: height }));
  };
  const padBottom = Math.max(bottomInset - 12, 12);
  const center = { x: size.w - layout.gutter - BUTTON / 2, y: size.h - padBottom - BUTTON / 2 };

  const [menu, setMenu] = useState<'drag' | 'tap' | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const options = action.menu?.options ?? [];
  const angles = fanAngles(options.length);
  const slots = fanSlots(angles, center, size.w);

  const close = () => {
    setMenu(null);
    setHover(null);
  };
  const pick = (i: number) => {
    close();
    const o = options[i];
    if (o) action.menu?.onPick(o.key);
  };

  const button = (
    <BrewButton
      action={action}
      glass={glass}
      style={{ position: 'absolute', right: glass ? 0 : layout.gutter, bottom: glass ? 0 : padBottom }}
      menuOpen={menu}
      onOpen={(mode) => {
        setMenu(mode);
        onFeedback?.('open');
      }}
      onHover={(px, py) => {
        const next = optionAt(px, py, angles);
        if (next !== hover) {
          setHover(next);
          if (next !== null) onFeedback?.('select');
        }
        return next;
      }}
      onRelease={(hovered, moved) => {
        if (hovered !== null) pick(hovered);
        else if (moved < SLOP) setMenu('tap');
        else close();
      }}
      onCancel={close}
    />
  );

  return (
    <View style={[StyleSheet.absoluteFill, passThrough.box, style]} onLayout={onLayout}>
      <View
        style={[
          {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            paddingHorizontal: layout.gutter,
            paddingBottom: padBottom,
          },
          passThrough.box,
        ]}>
        <TabPill tabs={tabs} active={active} glass={glass} onTabPress={onTabPress} onFeedback={onFeedback} />
        {/* The Brew button floats above the menu's scrim, so it's placed separately. */}
        <View style={{ width: BUTTON }} />
      </View>

      {glass ? (
        <GlassRadial
          ready={size.w > 0}
          anchor={{ right: layout.gutter, bottom: padBottom }}
          angles={angles}
          open={menu !== null}
          interactive={menu === 'tap'}
          options={options}
          slots={slots}
          center={center}
          hover={hover}
          button={button}
          onPick={pick}
          onClose={close}
        />
      ) : (
        <>
          {menu && size.w > 0 ? (
            <RadialMenu
              options={options}
              slots={slots}
              center={center}
              hover={hover}
              interactive={menu === 'tap'}
              onPick={pick}
              onClose={close}
            />
          ) : null}
          {button}
        </>
      )}
    </View>
  );
}

/** The pill's padding: the lens sits this far inside its edge. */
const PILL_PAD = 5;
const TAB_HEIGHT = 50;
/** The lens swells this much while a finger holds it, the way iOS 26's does. */
const LENS_SCALE = 1.12;
/** Fast enough to stay under the finger, soft enough to read as liquid. */
const LENS_FOLLOW = { stiffness: 520, damping: 38, mass: 1 };
const LENS_SETTLE = { stiffness: 320, damping: 28, mass: 1 };

type TabPillProps<K extends string> = {
  tabs: readonly DockTab<K>[];
  active: K;
  glass: boolean;
  onTabPress: (key: K) => void;
  onFeedback?: (event: DockFeedback) => void;
};

/**
 * The tabs, with one lens behind the selected one. Like iOS 26's tab bar, a
 * finger can land anywhere on the pill and slide: the lens swells and follows
 * it, a selection tick plays each time it crosses into another tab (or lands
 * on one that isn't selected), and letting go selects the tab under it. A tap
 * is the same gesture without the slide.
 *
 * On native one PanResponder on the pill takes the whole gesture; the tabs
 * stay Pressables so screen readers can still activate them. Web keeps plain
 * taps: a mouse doesn't scrub.
 */
function TabPill<K extends string>({ tabs, active, glass, onTabPress, onFeedback }: TabPillProps<K>) {
  const activeIndex = Math.max(0, tabs.findIndex((t) => t.key === active));
  const [inner, setInner] = useState(0);
  const tabWidth = tabs.length ? inner / tabs.length : 0;
  // Reanimated, so each new finger position retargets the running spring on the UI thread.
  const lensX = useSharedValue(0);
  const lensScale = useSharedValue(1);
  // The tab under the finger while it's down; null when nothing's held.
  const [held, setHeld] = useState<number | null>(null);
  const box = useRef<ViewInstance>(null);
  const boxX = useRef(0);
  const holding = useRef(false);
  const placed = useRef(false);

  const latest = useRef({ tabs, activeIndex, tabWidth, inner, onTabPress, onFeedback });
  useEffect(() => {
    latest.current = { tabs, activeIndex, tabWidth, inner, onTabPress, onFeedback };
  });

  const measure = () => box.current?.measureInWindow((x) => (boxX.current = x));

  // The lens rests on the selected tab, and glides there when the tab changes some other way.
  useEffect(() => {
    if (!tabWidth || holding.current) return;
    if (!placed.current) {
      placed.current = true;
      lensX.set(activeIndex * tabWidth);
      return;
    }
    lensX.set(withSpring(activeIndex * tabWidth, LENS_SETTLE));
  }, [activeIndex, tabWidth, lensX]);

  const [responder] = useState(() => {
    let over = 0;
    const swell = (to: number) => lensScale.set(withSpring(to, LENS_SETTLE));
    const follow = (pageX: number) => {
      const { tabWidth: w, inner: total, tabs: list } = latest.current;
      const x = pageX - boxX.current - PILL_PAD;
      lensX.set(withSpring(Math.min(Math.max(x - w / 2, 0), total - w), LENS_FOLLOW));
      const next = Math.min(Math.max(Math.floor(x / w), 0), list.length - 1);
      if (next !== over) {
        over = next;
        setHeld(next);
        latest.current.onFeedback?.('select');
      }
    };
    const settle = (index: number) => {
      holding.current = false;
      setHeld(null);
      swell(1);
      lensX.set(withSpring(index * latest.current.tabWidth, LENS_SETTLE));
    };

    return PanResponder.create({
      onStartShouldSetPanResponderCapture: () => latest.current.tabWidth > 0,
      onMoveShouldSetPanResponderCapture: () => latest.current.tabWidth > 0,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        console.log('[tabpill] grant', e.nativeEvent.pageX, boxX.current, latest.current.tabWidth);
        holding.current = true;
        over = latest.current.activeIndex;
        setHeld(over);
        measure();
        swell(LENS_SCALE);
        follow(e.nativeEvent.pageX);
      },
      onPanResponderMove: (e) => {
        console.log('[tabpill] move', e.nativeEvent.pageX);
        follow(e.nativeEvent.pageX);
      },
      onPanResponderRelease: () => {
        console.log('[tabpill] release', over);
        const tab = latest.current.tabs[over];
        settle(over);
        if (tab) latest.current.onTabPress(tab.key);
      },
      onPanResponderTerminate: () => {
        console.log('[tabpill] terminate');
        settle(latest.current.activeIndex);
      },
    });
  });

  const lit = held ?? activeIndex;
  const items = tabs.map((t, i) => {
    const fg = i === lit ? tones.cream.text : tones.cream.textMuted;
    return (
      <Pressable
        key={t.key}
        role="tab"
        aria-selected={t.key === active}
        aria-label={t.label}
        onPress={() => {
          if (t.key !== active) onFeedback?.('select');
          onTabPress(t.key);
        }}
        style={[{ flex: 1, height: TAB_HEIGHT, alignItems: 'center', justifyContent: 'center', gap: 1 }, pointer]}>
        <Icon name={t.icon} size={24} color={fg} />
        <RNText numberOfLines={1} maxFontSizeMultiplier={1.2} style={[typeScale.micro, { color: fg }]}>
          {t.label}
        </RNText>
      </Pressable>
    );
  });

  const lensMotion = useAnimatedStyle(() => ({
    transform: [{ translateX: lensX.get() }, { scale: lensScale.get() }],
  }));
  const lens = tabWidth ? (
    <Reanimated.View
      style={[{
        position: 'absolute',
        left: PILL_PAD,
        top: PILL_PAD,
        width: tabWidth,
        height: TAB_HEIGHT,
        borderRadius: TAB_HEIGHT / 2,
        backgroundColor: color.surfaceStrong,
        pointerEvents: 'none',
      }, lensMotion]}
    />
  ) : null;

  const pill: ViewStyle = { flex: 1, flexDirection: 'row', padding: PILL_PAD, borderRadius: 30 };
  return (
    <View
      ref={box}
      role="tablist"
      style={{ flex: 1 }}
      onLayout={(e) => {
        setInner(e.nativeEvent.layout.width - PILL_PAD * 2);
        measure();
      }}
      {...(Platform.OS === 'web' ? null : responder.panHandlers)}>
      {glass ? (
        <GlassView glassEffectStyle="regular" style={pill}>
          {lens}
          {items}
        </GlassView>
      ) : (
        <View style={[pill, { backgroundColor: raised, boxShadow: elevation.floating }]}>
          {lens}
          {items}
        </View>
      )}
    </View>
  );
}

type BrewButtonProps<M extends string> = {
  action: DockAction<M>;
  glass: boolean;
  style: ViewStyle;
  menuOpen: 'drag' | 'tap' | null;
  onOpen: (mode: 'drag' | 'tap') => void;
  /** Returns the option under the finger. */
  onHover: (px: number, py: number) => number | null;
  onRelease: (hovered: number | null, moved: number) => void;
  onCancel: () => void;
};

/**
 * Tap → `action.onPress`. Hold → open the menu and track the finger until it
 * lets go. Built on PanResponder so one touch can both open the menu and pick
 * from it.
 */
function BrewButton<M extends string>(props: BrewButtonProps<M>) {
  const { action, glass, style, menuOpen } = props;
  const [scale] = useState(() => new Animated.Value(1));
  // The responder is created once; it reads the latest props through this ref.
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  const [responder] = useState(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let opened = false;
    let closeOnRelease = false;
    let start = { x: 0, y: 0 };
    let hovered: number | null = null;
    // Interactive glass answers touches itself; the solid button scales.
    const press = (to: number) => {
      if (latest.current.glass) return;
      Animated.timing(scale, {
        toValue: to,
        duration: motion.duration.fast,
        easing: motion.easeOut,
        useNativeDriver: nativeDriver,
      }).start();
    };
    const end = () => {
      clearTimeout(timer);
      press(1);
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        press(motion.pressScale);
        hovered = null;
        opened = false;
        // A touch while the menu is already open (tap mode) just closes it.
        closeOnRelease = latest.current.menuOpen !== null;
        start = { x: e.nativeEvent.locationX - BUTTON / 2, y: e.nativeEvent.locationY - BUTTON / 2 };
        if (latest.current.action.menu && !closeOnRelease) {
          timer = setTimeout(() => {
            opened = true;
            latest.current.onOpen('drag');
          }, HOLD_MS);
        }
      },
      onPanResponderMove: (_, g) => {
        if (opened) hovered = latest.current.onHover(start.x + g.dx, start.y + g.dy);
      },
      onPanResponderRelease: (_, g) => {
        end();
        const p = latest.current;
        if (closeOnRelease) p.onCancel();
        else if (!opened) p.action.onPress?.();
        else p.onRelease(hovered, Math.hypot(g.dx, g.dy));
      },
      onPanResponderTerminate: () => {
        end();
        if (opened) latest.current.onCancel();
      },
    });
  });

  const a11y = {
    ...responder.panHandlers,
    role: 'button' as const,
    'aria-label': action.label,
    'aria-expanded': action.menu ? menuOpen !== null : undefined,
    accessibilityHint: action.menu ? 'Hold to pick another method' : undefined,
    accessibilityActions: action.menu
      ? [{ name: 'activate' }, { name: 'longpress', label: 'Pick a method' }]
      : [{ name: 'activate' }],
    onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => {
      if (e.nativeEvent.actionName === 'activate') action.onPress?.();
      if (e.nativeEvent.actionName === 'longpress') props.onOpen('tap');
    },
    focusable: true,
  };
  const shape: ViewStyle = { width: BUTTON, height: BUTTON, borderRadius: BUTTON / 2, alignItems: 'center', justifyContent: 'center' };
  // Children ignore touches, so the button itself reports where the finger landed.
  const icon = (
    <View style={{ pointerEvents: 'none' }}>
      <Icon name={action.icon} size={28} color={color.onAccent} />
    </View>
  );

  if (glass) {
    return (
      <GlassView {...a11y} glassEffectStyle="regular" tintColor={color.accent} isInteractive style={[style, shape]}>
        {icon}
      </GlassView>
    );
  }
  return (
    <Animated.View
      {...a11y}
      style={[
        style,
        shape,
        { backgroundColor: color.accent, boxShadow: elevation.floating, transform: [{ scale }] },
        pointer,
        // Keep the browser from scrolling or selecting text while the finger slides.
        Platform.OS === 'web' && ({ touchAction: 'none', userSelect: 'none' } as ViewStyle),
      ]}>
      {icon}
    </Animated.View>
  );
}

type RadialProps<M extends string> = {
  options: readonly DockMenuOption<M>[];
  slots: Slot[];
  center: { x: number; y: number };
  hover: number | null;
  /** Tap mode: the finger let go, so options and the scrim take taps. */
  interactive: boolean;
  onPick: (index: number) => void;
  onClose: () => void;
};

function Scrim({ opacity, interactive, onClose }: { opacity: Animated.Value; interactive: boolean; onClose: () => void }) {
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity, pointerEvents: interactive ? 'auto' : 'none' }]}>
      <Pressable aria-label="Close menu" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: color.scrim }]} />
    </Animated.View>
  );
}

function OptionLabel({ label, slot, on }: { label: string; slot: Slot; on: boolean }) {
  return (
    <View style={[{ position: 'absolute', pointerEvents: 'none' }, slot.labelBox]}>
      <Surface
        tone={on ? 'cream' : 'ink'}
        style={{
          height: LABEL_HEIGHT,
          paddingHorizontal: 10,
          borderRadius: radii.full,
          justifyContent: 'center',
          maxWidth: slot.sideways ? 200 : LABEL_BOX,
        }}>
        <Text variant="labelSmall" numberOfLines={1}>
          {label}
        </Text>
      </Surface>
    </View>
  );
}

/** Solid options: Android, web, iOS before 26, and Reduce Transparency. */
function RadialMenu<M extends string>({ options, slots, center, hover, interactive, onPick, onClose }: RadialProps<M>) {
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => options.map(() => new Animated.Value(0)));
  const [scrim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scrim, { toValue: 1, duration: motion.duration.fast, easing: motion.easeOut, useNativeDriver: nativeDriver }),
      Animated.stagger(
        25,
        progress.map((v) =>
          Animated.timing(v, { toValue: 1, duration: motion.duration.base, easing: motion.easeOut, useNativeDriver: nativeDriver }),
        ),
      ),
    ]).start();
  }, [progress, scrim]);

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: interactive ? 'auto' : 'none' }]}>
      <Scrim opacity={scrim} interactive={interactive} onClose={onClose} />
      {options.map((o, i) => {
        const { x, y } = slots[i]!;
        const p = progress[i]!;
        const on = hover === i;
        // Options grow out of the button; under Reduce Motion they only fade in.
        const travel = reduceMotion
          ? []
          : [
              { translateX: p.interpolate({ inputRange: [0, 1], outputRange: [center.x - x, 0] }) },
              { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [center.y - y, 0] }) },
              { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) },
            ];
        return (
          <Animated.View key={o.key} style={[StyleSheet.absoluteFill, { opacity: p }, passThrough.box]}>
            <Animated.View
              style={{ position: 'absolute', left: x - ITEM / 2, top: y - ITEM / 2, transform: [...travel, { scale: on ? 1.15 : 1 }] }}>
              <Pressable
                role="button"
                aria-label={o.label}
                aria-selected={on}
                onPress={() => onPick(i)}
                style={[{ borderRadius: radii.full, boxShadow: elevation.floating }, pointer]}>
                <Surface
                  tone={o.tone}
                  style={{
                    width: ITEM,
                    height: ITEM,
                    borderRadius: radii.full,
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: on ? `0 0 0 3px ${color.bg}` : undefined,
                  }}>
                  <Icon name={o.icon} size={28} />
                </Surface>
              </Pressable>
            </Animated.View>
            <OptionLabel label={o.label} slot={slots[i]!} on={on} />
          </Animated.View>
        );
      })}
    </View>
  );
}

const AnimatedGlass = Animated.createAnimatedComponent(GlassView);

/**
 * Liquid Glass options (iOS 26+). The button and the options share one glass
 * container, so options start merged into the button, stretch out of it and
 * pinch off as they spring to their places. Closing dissolves them in place:
 * running the split backwards poured their tints and icons into the button.
 *
 * The merge follows the views' frames, not their transforms, so options move
 * by animating `left`/`top` (JS-driven). The container only covers the button
 * while closed, and the fan while open: its native view takes touches across
 * its whole area.
 */
function GlassRadial<M extends string>({
  ready,
  anchor,
  angles,
  open,
  options,
  slots,
  hover,
  interactive,
  button,
  onPick,
  onClose,
}: RadialProps<M> & {
  /** The dock has measured itself, so the scrim and labels can be placed. */
  ready: boolean;
  /** Where the button sits, from the dock's bottom-right corner. */
  anchor: { right: number; bottom: number };
  angles: number[];
  open: boolean;
  button: ReactNode;
}) {
  const reduceMotion = useReduceMotion();
  const [progress] = useState(() => options.map(() => new Animated.Value(0)));
  const [fade] = useState(() => new Animated.Value(0));
  // hidden → open (options split out of the button) → closing (they dissolve in place) → hidden.
  const [phase, setPhase] = useState<'hidden' | 'open' | 'closing'>('hidden');

  useEffect(() => {
    if (open) {
      setPhase('open');
      const travel = progress.map((v) =>
        reduceMotion
          ? Animated.timing(v, { toValue: 1, duration: 0, useNativeDriver: false })
          : Animated.spring(v, { toValue: 1, damping: 15, stiffness: 220, mass: 1, useNativeDriver: false }),
      );
      const anim = Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: motion.duration.fast, easing: motion.easeOut, useNativeDriver: false }),
        Animated.stagger(30, travel),
      ]);
      anim.start();
      return () => anim.stop();
    }
    // Closing never runs the split backwards: flowing back in would pour every
    // option's tint and icon into the orange button. The glass dematerializes
    // where it is instead, and the icons and labels fade with it.
    setPhase((p) => (p === 'hidden' ? p : 'closing'));
    const anim = Animated.timing(fade, {
      toValue: 0,
      duration: reduceMotion ? 0 : CLOSE_MS,
      easing: motion.easeOut,
      useNativeDriver: false,
    });
    anim.start(({ finished }) => {
      if (!finished) return;
      progress.forEach((v) => v.setValue(0));
      setPhase('hidden');
    });
    return () => anim.stop();
  }, [open, progress, fade, reduceMotion]);

  const shown = phase !== 'hidden';
  // The container grows up and left from the button's corner: just the button, or the whole fan.
  // Inside it, the button's centre is at (reach, reach).
  const reach = shown ? RADIUS + ITEM / 2 + 6 : BUTTON / 2;
  const size = reach + BUTTON / 2;
  const glassStyle =
    phase === 'closing' ? { style: 'none' as const, animate: true, animationDuration: CLOSE_MS / 1000 } : ('regular' as const);

  return (
    <>
      {shown && ready ? <Scrim opacity={fade} interactive={interactive} onClose={onClose} /> : null}
      <GlassContainer spacing={GLASS_SPACING} style={{ position: 'absolute', ...anchor, width: size, height: size }}>
        {shown
          ? options.map((o, i) => {
              const rad = ((angles[i] ?? 225) * Math.PI) / 180;
              const p = progress[i]!;
              const on = hover === i;
              // Positions inside the container; every option starts at the button's centre.
              const from = reach - ITEM / 2;
              return (
                <AnimatedGlass
                  key={o.key}
                  glassEffectStyle={glassStyle}
                  tintColor={tones[o.tone].bg}
                  isInteractive
                  style={{
                    position: 'absolute',
                    width: ITEM,
                    height: ITEM,
                    borderRadius: ITEM / 2,
                    left: p.interpolate({ inputRange: [0, 1], outputRange: [from, from + RADIUS * Math.cos(rad)] }),
                    top: p.interpolate({ inputRange: [0, 1], outputRange: [from, from + RADIUS * Math.sin(rad)] }),
                    transform: [{ scale: on ? 1.15 : 1 }],
                  }}>
                  <Pressable
                    role="button"
                    aria-label={o.label}
                    aria-selected={on}
                    disabled={!interactive}
                    onPress={() => onPick(i)}
                    style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    {/* Hidden while the option is still inside the button, so it never sits on the Brew icon. */}
                    <Animated.View
                      style={{
                        opacity: Animated.multiply(fade, p.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0, 1], extrapolate: 'clamp' })),
                      }}>
                      <Icon name={o.icon} size={28} color={tones[o.tone].text} />
                    </Animated.View>
                  </Pressable>
                </AnimatedGlass>
              );
            })
          : null}
        {button}
      </GlassContainer>
      {shown && ready
        ? options.map((o, i) => (
            <Animated.View key={o.key} style={[StyleSheet.absoluteFill, { opacity: fade, pointerEvents: 'none' }]}>
              <OptionLabel label={o.label} slot={slots[i]!} on={hover === i} />
            </Animated.View>
          ))
        : null}
    </>
  );
}

// Touches pass through to the screen except on children. It has to be a created style:
// react-native-web only translates 'box-none' there; inline, the layer would swallow every tap on web.
const passThrough = StyleSheet.create({ box: { pointerEvents: 'box-none' } });
