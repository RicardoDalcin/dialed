// PROTO:edge — top-edge treatments for the Journal, Beans and Gear tabs. Delete with src/proto.
// One picker choice applies to all three tabs. "Fade" is the current TopFade, as the baseline.
import { TopFade, color } from '@dialed/native-ui';
import RNMaskedView from '@react-native-masked-view/masked-view';
import { BlurView } from 'expo-blur';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType, type ReactElement, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

// Its typings describe an old-style class component that React 19's JSX types reject; it renders fine.
const MaskedView = RNMaskedView as unknown as ComponentType<{ style?: StyleProp<ViewStyle>; maskElement: ReactElement; children?: ReactNode }>;

// iOS's thinnest material barely tints, so the cards keep their color; elsewhere the default.
const blurTint = Platform.OS === 'ios' ? 'systemUltraThinMaterialLight' : 'default';

const NAMES = ['Fade', 'Blur', 'Cut'] as const;
let current = 1;
const listeners = new Set<() => void>();
const setVariant = (i: number) => {
  current = (i + NAMES.length) % NAMES.length;
  listeners.forEach((l) => l());
};
const useVariant = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => current,
  );

/** Replaces <TopFade> on the three tabs while the prototype runs. */
export function ProtoTopEdge({ inset }: { inset: number }) {
  const v = useVariant();
  return (
    <>
      {v === 0 ? <TopFade inset={inset} /> : v === 1 ? <Blur inset={inset} /> : <Cut inset={inset} />}
      <Picker active={v} />
    </>
  );
}

/** An alpha ramp for masks: opaque at the top, eased to clear at the bottom. */
function Ramp({ id, solid }: { id: string; solid: number }) {
  const stops: [number, number][] = [
    [0, 1],
    [solid, 1],
    [solid + (1 - solid) * 0.35, 0.7],
    [solid + (1 - solid) * 0.7, 0.25],
    [1, 0],
  ];
  return (
    <Svg width="100%" height="100%">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([o, a]) => (
            <Stop key={o} offset={o} stopColor="#000" stopOpacity={a} />
          ))}
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/**
 * Blur: content goes soft instead of being washed with cream. A blur, masked so
 * it's strongest behind the status bar and eases out 32pt below it, plus a light
 * cream veil only over the status bar so the clock still reads over orange.
 */
function Blur({ inset }: { inset: number }) {
  const height = inset + 32;
  const solid = inset / height;
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height, pointerEvents: 'none' }}>
      {Platform.OS === 'web' ? (
        // The masked-view library draws only the mask on web; a CSS mask does the same job there.
        <BlurView
          intensity={40}
          tint={blurTint}
          style={[
            { flex: 1 },
            {
              maskImage: `linear-gradient(to bottom, black ${solid * 100}%, rgba(0,0,0,0.7) ${(solid + (1 - solid) * 0.35) * 100}%, rgba(0,0,0,0.25) ${(solid + (1 - solid) * 0.7) * 100}%, transparent)`,
            } as object,
          ]}
        />
      ) : (
        <MaskedView style={{ flex: 1 }} maskElement={<Ramp id="edge-blur" solid={solid} />}>
          <BlurView intensity={40} tint={blurTint} style={{ flex: 1 }} />
        </MaskedView>
      )}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: inset, backgroundColor: color.bg, opacity: 0.45 }} />
    </View>
  );
}

/**
 * Cut: solid cream over the status bar only, with an 8pt soft edge. Content
 * disappears at a clean line and is never tinted on screen.
 */
function Cut({ inset }: { inset: number }) {
  const edge = 8;
  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: inset + edge, pointerEvents: 'none' }}>
      <View style={{ height: inset, backgroundColor: color.bg }} />
      <Svg width="100%" height={edge}>
        <Defs>
          <LinearGradient id="edge-cut" x1="0" y1="0" x2="0" y2="1">
            <Stop offset={0} stopColor={color.bg} stopOpacity={1} />
            <Stop offset={1} stopColor={color.bg} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width="100%" height={edge} fill="url(#edge-cut)" />
      </Svg>
    </View>
  );
}

// ---------------------------------------------------------------- picker (harness chrome, fixed spec)

function Picker({ active }: { active: number }) {
  const insets = useSafeAreaInsets();
  const layouts = useRef<{ x: number; w: number }[]>([]);
  const [x] = useState(() => new Animated.Value(0));
  const [w] = useState(() => new Animated.Value(0));
  const ready = useRef(false);

  const move = (animate: boolean) => {
    const l = layouts.current[active];
    if (!l) return;
    if (!animate) {
      x.setValue(l.x);
      w.setValue(l.w);
      return;
    }
    const cfg = { duration: 250, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: false };
    Animated.parallel([Animated.timing(x, { toValue: l.x, ...cfg }), Animated.timing(w, { toValue: l.w, ...cfg })]).start();
  };
  useEffect(() => {
    move(ready.current);
  });
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= NAMES.length) setVariant(n - 1);
      else if (e.key === 'ArrowRight') setVariant(current + 1);
      else if (e.key === 'ArrowLeft') setVariant(current - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <View
      role="navigation"
      aria-label="Prototype variants"
      style={{
        position: 'absolute',
        // The top edge is the thing being judged and the dock owns the bottom, so this floats above the dock.
        bottom: Math.max(insets.bottom - 12, 12) + 60 + 12,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        padding: 4,
        borderRadius: 999,
        backgroundColor: 'rgba(10, 10, 10, 0.82)',
        boxShadow: 'inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 8px 24px rgba(0, 0, 0, 0.24), 0 2px 6px rgba(0, 0, 0, 0.12)',
        zIndex: 10,
      }}>
      <Animated.View
        style={{ position: 'absolute', top: 4, left: 0, height: 28, borderRadius: 999, backgroundColor: 'rgba(255, 255, 255, 0.12)', width: w, transform: [{ translateX: x }] }}
      />
      {NAMES.map((n, i) => (
        <Pressable
          key={n}
          role="button"
          aria-current={i === active ? 'true' : undefined}
          onLayout={(e) => {
            layouts.current[i] = { x: e.nativeEvent.layout.x, w: e.nativeEvent.layout.width };
            if (i === active) {
              move(false);
              requestAnimationFrame(() => (ready.current = true));
            }
          }}
          onPress={() => setVariant(i)}
          hitSlop={{ top: 8, bottom: 8 }}
          style={({ pressed }) => ({ height: 28, paddingHorizontal: 12, borderRadius: 999, justifyContent: 'center', transform: [{ scale: pressed ? 0.97 : 1 }] })}>
          <Text
            style={{
              fontFamily: Platform.select({ ios: 'System', android: 'sans-serif', default: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }),
              fontSize: 13,
              color: i === active ? '#fff' : 'rgba(255, 255, 255, 0.55)',
            }}>
            {n}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
