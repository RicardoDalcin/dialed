import RNMaskedView from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentType, type ReactElement } from 'react';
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
/** Points of scroll over which the blur fades in: about one row's worth of content tucked under the bar. */
const REVEAL = 24;

/**
 * Stacked blurs, each masked to clear sooner than the one under it. The top of
 * the header gets all three, the bottom only the faintest, so the blur thins
 * out as it goes down instead of ending on a line: a progressive blur built
 * from plain BlurViews. Stops are fractions of the header's full height.
 */
const BLURS = [
  { intensity: 12, solid: 0.6, clear: 1 },
  { intensity: 24, solid: 0.45, clear: 0.8 },
  { intensity: 40, solid: 0.25, clear: 0.6 },
] as const;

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
export function SheetHeader({ title, scrollY, top, close, confirm }: SheetHeaderProps) {
  const bg = tones[useTone()].bg;
  const glass = useGlass();
  const reduceTransparency = useReduceTransparency();
  const blur = Platform.OS === 'ios' && !reduceTransparency;
  const height = top + BAR + FADE;

  // Crossfades static layers; the blur's own intensity never animates.
  const backdrop = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [0, REVEAL], [0, 1], Extrapolation.CLAMP),
  }));

  const wash = blur
    ? ([alpha(bg, 0.85), alpha(bg, 0.55), alpha(bg, 0)] as const)
    : ([alpha(bg, 0.98), alpha(bg, 0.9), alpha(bg, 0)] as const);

  return (
    <View style={[styles.root, { height }]}>
      <Animated.View {...decorative} style={[StyleSheet.absoluteFill, backdrop]}>
        {blur
          ? BLURS.map((b) => (
              <MaskedView
                key={b.intensity}
                style={StyleSheet.absoluteFill}
                maskElement={
                  <LinearGradient
                    colors={['black', 'black', 'transparent']}
                    locations={[0, b.solid, b.clear]}
                    style={StyleSheet.absoluteFill}
                  />
                }>
                <BlurView intensity={b.intensity} tint="light" style={StyleSheet.absoluteFill} />
              </MaskedView>
            ))
          : null}
        <LinearGradient colors={wash} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <View style={[styles.bar, { top }]}>
        <HeaderButton action={close} icon={close.icon ?? 'close'} kind="quiet" glass={glass} />
        <Text variant="label" role="heading" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        {confirm ? (
          <HeaderButton action={confirm} icon={confirm.icon ?? 'check'} kind="filled" glass={glass} />
        ) : (
          <View style={styles.spacer} />
        )}
      </View>
    </View>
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

// react-native-web only honours pointerEvents from a created style.
const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'box-none' },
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
  spacer: { width: 44 },
  glass: { width: 44, height: 44, borderRadius: radii.full, overflow: 'hidden' },
  press: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
