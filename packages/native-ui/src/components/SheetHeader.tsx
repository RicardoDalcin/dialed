import RNMaskedView from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentType, type ReactElement, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, View, type ViewProps } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IconName } from '../icons/paths';
import { alpha, color, layout, radii, space, tones } from '../tokens';
import { decorative } from './decorative';
import { GlassView, useGlass } from './glass';
import { Icon } from './Icon';
import { IconButton } from './IconButton';
import { useTone } from './Surface';
import { Text } from './Text';

// Its class typings predate React 19's JSX types; the component itself is fine.
const MaskedView = RNMaskedView as unknown as ComponentType<ViewProps & { maskElement: ReactElement }>;

/** The bar the title and the two buttons sit in. */
const BAR = 56;
/** How far the blur reaches past the bar before it's gone. */
const FADE = 36;
/** A `display` title's line, as it sits at the top of a page's content. */
const DISPLAY_LINE = 41;
/** Scroll at which a page's big title has gone fully under the bar, with a little room so it isn't seen twice. */
const TITLE_GONE = DISPLAY_LINE + 32;
/** From the bar's button row down to beside a big title at the top of the content. */
const BESIDE_TITLE = BAR - 6 + (DISPLAY_LINE - 44) / 2;
/** Points of scroll over which the blur fades in: about one row's worth of content tucked under the bar. */
const REVEAL = 24;

/**
 * Stacked blurs, each masked to clear sooner than the one under it. The top of
 * the header gets all of them, the bottom only the faintest, so the blur thins
 * out as it goes down: a progressive blur built from plain BlurViews. Small
 * steps between layers, and masks that ease out instead of fading linearly,
 * keep any one layer's edge from showing as a line over colored content.
 * `clear` is a fraction of the header's height.
 */
const BLURS = [
  { intensity: 8, clear: 1 },
  { intensity: 10, clear: 0.85 },
  { intensity: 14, clear: 0.7 },
  { intensity: 18, clear: 0.55 },
  { intensity: 22, clear: 0.42 },
] as const;

/**
 * A blur can't see past its own frame, so near its bottom edge it smears
 * whatever is there into a hard band. Each blur runs this far below the
 * header, under a mask that is already clear, so that band is never shown.
 */
const BLEED = 32;

/** Smoothstep-shaped fall-off from opaque at 0 to clear at `end`. */
function easedMask(end: number) {
  const steps = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1];
  return {
    colors: steps.map((t) => {
      const a = 1 - t * t * (3 - 2 * t);
      return `rgba(0,0,0,${a.toFixed(3)})`;
    }),
    locations: steps.map((t) => t * end),
  };
}

export type SheetHeaderAction = {
  /** What it does, for screen readers: "Close", "Save changes". Required. */
  label: string;
  onPress: () => void;
  /** Defaults to `close` on the left and `check` on the right. */
  icon?: IconName;
  disabled?: boolean;
};

export type SheetHeaderProps = {
  title: string;
  /**
   * Drawn in the title's place, for a sheet that shows where it is rather than what it is: a step-by-step
   * flow's progress bar. The title is still read to screen readers.
   */
  center?: ReactNode;
  /** From `useSheetHeader()`: how far the sheet has scrolled. */
  scrollY: SharedValue<number>;
  /** From `useSheetHeader()`. */
  top: number;
  /** The quiet button on the left. */
  close: SheetHeaderAction;
  /** The filled button on the right, when the sheet has something to save. */
  confirm?: SheetHeaderAction;
};

/**
 * Where the sheet's header starts and the scroll it reacts to. Spread
 * `scrollProps` on a Reanimated `Animated.ScrollView` and pad its content's top
 * by `contentTop`, so the first row starts under the bar, not behind it.
 */
export function useSheetHeader() {
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  // An iOS page sheet sits below the status bar already; elsewhere the screen runs under it.
  const top = Platform.OS === 'ios' ? space[2] : insets.top;
  return {
    scrollY,
    top,
    contentTop: top + BAR,
    scrollProps: { onScroll, scrollEventThrottle: 16 },
  };
}

/**
 * The top of a form sheet: a centered title between a round close button and a
 * round confirm button, floating over the content. At rest it's just those
 * three on the sheet. Once content scrolls under it, a blur that fades out
 * downwards and a wash of the sheet's own color fade in behind them, so the
 * title stays legible and the content dissolves instead of being cut.
 *
 * On iOS 26 the buttons are Liquid Glass. Android and Reduce Transparency get
 * the wash alone, a little thicker, with no blur.
 */
export function SheetHeader({ title, center, scrollY, top, close, confirm }: SheetHeaderProps) {
  const bg = tones[useTone()].bg;
  const glass = useGlass();
  const height = top + BAR + FADE;

  return (
    <View style={[styles.root, { height }]}>
      <HeaderBackdrop height={height} scrollY={scrollY} />

      <View style={[styles.bar, { top }]}>
        <HeaderButton action={close} icon={close.icon ?? 'close'} kind="quiet" glass={glass} />
        {center ? (
          <View role="heading" aria-label={title} style={styles.center}>
            {center}
          </View>
        ) : (
          <Text variant="label" role="heading" color="strong" numberOfLines={1} style={[styles.title, halo(bg)]}>
            {title}
          </Text>
        )}
        {confirm ? (
          <HeaderButton action={confirm} icon={confirm.icon ?? 'check'} kind="filled" glass={glass} />
        ) : (
          <View style={styles.spacer} />
        )}
      </View>
    </View>
  );
}

/**
 * Where a tab page's header starts and the scroll it reacts to. Like `useSheetHeader`, for a full-screen page:
 * the bar sits under the status bar.
 */
export function usePageHeader() {
  const insets = useSafeAreaInsets();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  const top = insets.top;
  return { scrollY, top, contentTop: top + BAR, scrollProps: { onScroll, scrollEventThrottle: 16 } };
}

export type PageHeaderProps = {
  /**
   * The page's name. The page shows it large at the top of its content; the bar shows it small once that's gone.
   * Leave it out for a page whose top is a picture, like a bag's: the bar then only blurs.
   */
  title?: string;
  /** From `usePageHeader()`. */
  scrollY: SharedValue<number>;
  /** From `usePageHeader()`. */
  top: number;
  /**
   * How far the page scrolls before the small title fades in. Defaults to once a `display` title at the top of
   * the content has scrolled fully away; a page with more above its content, like Home's lead, passes its own.
   */
  titleAt?: number;
  /** Round buttons on the right, usually one `IconButton` with `glass`. */
  actions?: ReactNode;
  /** Round buttons on the left, pinned in the bar from the start. */
  leading?: ReactNode;
  /**
   * Where the right-hand buttons sit at rest, below the bar: by default, beside a `display` title at the top of
   * the content. They scroll up with it and stop in the bar, so they never leave the screen. 0 keeps them in the bar.
   */
  actionsAt?: number;
  /** How far the page scrolls before the blur starts to fade in: past a picture at the top, for one. Defaults to 0. */
  blurAt?: number;
};

/**
 * A tab page's header, the way iOS large titles work: at rest only the page's actions float at the top right,
 * over the large title in the content. As the content scrolls under it, the same progressive blur and wash as
 * `SheetHeader` fade in, and once the large title has gone under, a small centered title fades in.
 */
export function PageHeader({ title, scrollY, top, titleAt = TITLE_GONE, actions, leading, actionsAt = BESIDE_TITLE, blurAt = 0 }: PageHeaderProps) {
  const bg = tones[useTone()].bg;
  const glass = useGlass();
  const height = top + BAR + FADE;
  const small = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [titleAt, titleAt + 20], [0, 1], Extrapolation.CLAMP),
  }));
  // Sticky: beside the big title at rest, carried up with it, then held in the bar. Pulled down past the top
  // (the iOS bounce), it follows the title down too. Buttons that start in the bar stay put.
  const sticky = useAnimatedStyle(() => ({
    transform: [{ translateY: actionsAt > 0 ? Math.max(0, actionsAt - scrollY.get()) : 0 }],
  }));
  return (
    <View style={[styles.root, { height }]}>
      <HeaderBackdrop height={height} scrollY={scrollY} from={blurAt} />
      {title ? (
        <Animated.View {...decorative} style={[styles.smallTitle, { top }, small]}>
          {/* Its own soft cream capsule, so it reads over any color that scrolls under. Not glass: glass under a
              fading parent doesn't fade with it. */}
          <View style={[styles.capsule, { backgroundColor: alpha(bg, 0.86) }]}>
            <Text variant="label" color="strong" numberOfLines={1} style={halo(bg)}>
              {title}
            </Text>
          </View>
        </Animated.View>
      ) : null}
      <View style={[styles.bar, { top, justifyContent: 'space-between' }]}>
        <View style={styles.side}>{leading}</View>
        <Animated.View style={[styles.side, sticky]}>{actions}</Animated.View>
      </View>
    </View>
  );
}

/**
 * The blur and wash behind a header, faded in as content scrolls under it: a blur that thins out downwards,
 * and a wash of the surface's own color. Never takes a touch.
 */
function HeaderBackdrop({ height, scrollY, from = 0 }: { height: number; scrollY: SharedValue<number>; from?: number }) {
  const bg = tones[useTone()].bg;
  const reduceTransparency = useReduceTransparency();
  const blur = Platform.OS === 'ios' && !reduceTransparency;

  // Crossfades static layers; the blur's own intensity never animates.
  const backdrop = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [from, from + REVEAL], [0, 1], Extrapolation.CLAMP),
  }));

  // Thinner where there's blur, so colored content keeps some color; thick where there isn't.
  const washSteps = [0, 0.3, 0.55, 0.75, 0.9, 1];
  // A heavier wash shows its bottom edge as a line, so titles get their contrast from a capsule instead.
  const washCurve = blur ? [0.55, 0.42, 0.24, 0.1, 0.03, 0] : [0.97, 0.9, 0.62, 0.3, 0.08, 0];
  const wash = washCurve.map((a) => alpha(bg, a)) as unknown as readonly [string, string, ...string[]];
  const blurBox = { position: 'absolute', top: 0, left: 0, right: 0, height: height + BLEED } as const;

  return (
    <Animated.View {...decorative} style={[styles.backdrop, backdrop]}>
      {blur
        ? BLURS.map((b) => {
            const mask = easedMask((b.clear * height) / (height + BLEED));
            return (
              <MaskedView
                key={b.intensity}
                style={blurBox}
                maskElement={
                  <LinearGradient
                    colors={mask.colors as unknown as readonly [string, string, ...string[]]}
                    locations={mask.locations as unknown as readonly [number, number, ...number[]]}
                    style={StyleSheet.absoluteFill}
                  />
                }>
                <BlurView intensity={b.intensity} tint="systemUltraThinMaterialLight" style={StyleSheet.absoluteFill} />
              </MaskedView>
            );
          })
        : null}
      <LinearGradient colors={wash} locations={washSteps as unknown as readonly [number, number, ...number[]]} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

function HeaderButton({
  action,
  icon,
  kind,
  glass,
}: {
  action: SheetHeaderAction;
  icon: IconName;
  kind: 'quiet' | 'filled';
  glass: boolean;
}) {
  const fg = tones[useTone()].textStrong;
  if (!glass) {
    return (
      <IconButton
        icon={icon}
        label={action.label}
        variant={kind === 'filled' ? 'primary' : 'secondary'}
        floating
        disabled={action.disabled}
        onPress={action.onPress}
      />
    );
  }
  // Interactive glass brings its own press response, so no extra scale here.
  return (
    <GlassView
      glassEffectStyle="regular"
      tintColor={kind === 'filled' ? color.primary : undefined}
      isInteractive
      style={[styles.glass, action.disabled && { opacity: 0.4 }]}>
      <Pressable
        role="button"
        aria-label={action.label}
        aria-disabled={!!action.disabled}
        disabled={action.disabled}
        onPress={action.onPress}
        style={styles.press}>
        <Icon name={icon} size={24} color={kind === 'filled' ? color.onPrimary : fg} />
      </Pressable>
    </GlassView>
  );
}

function useReduceTransparency() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    let live = true;
    AccessibilityInfo.isReduceTransparencyEnabled().then((v) => live && setReduce(v));
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setReduce);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduce;
}

/** A soft glow of the surface's color around a header title, so it stays readable over whatever scrolls under. */
const halo = (bg: string) => ({ textShadowColor: bg, textShadowRadius: 10, textShadowOffset: { width: 0, height: 0 } });

// react-native-web only honours pointerEvents from a created style.
const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'box-none' },
  // Never takes a touch: the content under it still scrolls and taps.
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none' },
  bar: {
    position: 'absolute',
    left: layout.gutter,
    right: layout.gutter,
    height: BAR,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    pointerEvents: 'box-none',
  },
  title: { flex: 1, textAlign: 'center' },
  side: { flexDirection: 'row', gap: space[2], pointerEvents: 'box-none' },
  // Clear of a 44 pt button on either side.
  smallTitle: { position: 'absolute', left: layout.gutter + 52, right: layout.gutter + 52, height: BAR, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  capsule: { maxWidth: '100%', height: 32, paddingHorizontal: space[3], borderRadius: radii.full, justifyContent: 'center' },
  center: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  spacer: { width: 44 },
  // Not clipped: interactive glass stretches past its circle when pressed and dragged.
  glass: { width: 44, height: 44, borderRadius: radii.full },
  press: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
