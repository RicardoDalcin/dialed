// PROTO — the variant picker shared by the prototypes in src/proto. Delete with src/proto.
// Harness chrome with a fixed look (the emil-prototype picker spec), not part of the design.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Animated, Easing, Platform, Pressable, Text, View } from 'react-native';

type Store = { current: number; listeners: Set<() => void> };
const stores = new Map<string, Store>();

function storeFor(id: string) {
  let s = stores.get(id);
  if (!s) {
    s = { current: 0, listeners: new Set() };
    stores.set(id, s);
  }
  return s;
}

function setVariant(id: string, count: number, i: number) {
  const s = storeFor(id);
  s.current = (i + count) % count;
  s.listeners.forEach((l) => l());
}

/** The picked variant for one prototype. It survives navigation, so reopening a screen keeps it. */
export function useVariant(id: string) {
  const s = storeFor(id);
  return useSyncExternalStore(
    (l) => {
      s.listeners.add(l);
      return () => {
        s.listeners.delete(l);
      };
    },
    () => s.current,
    () => s.current,
  );
}

/**
 * The floating dark pill. `top` or `bottom` is its distance from that edge; it
 * goes wherever the screen's own controls aren't.
 */
export function Picker({ id, names, top, bottom }: { id: string; names: readonly string[]; top?: number; bottom?: number }) {
  const active = useVariant(id);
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
    const cfg = {
      duration: 250,
      easing: Easing.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: false,
    };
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
      const cur = storeFor(id).current;
      if (n >= 1 && n <= names.length) setVariant(id, names.length, n - 1);
      else if (e.key === 'ArrowRight') setVariant(id, names.length, cur + 1);
      else if (e.key === 'ArrowLeft') setVariant(id, names.length, cur - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id, names.length]);

  return (
    <View
      role="navigation"
      aria-label="Prototype variants"
      style={{
        position: 'absolute',
        ...(top !== undefined ? { top } : { bottom: bottom ?? 24 }),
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
        style={{
          position: 'absolute',
          top: 4,
          left: 0,
          height: 28,
          borderRadius: 999,
          backgroundColor: 'rgba(255, 255, 255, 0.12)',
          width: w,
          transform: [{ translateX: x }],
        }}
      />
      {names.map((n, i) => (
        <Pressable
          key={n}
          role="button"
          aria-current={i === active ? 'true' : undefined}
          onLayout={(e) => {
            layouts.current[i] = {
              x: e.nativeEvent.layout.x,
              w: e.nativeEvent.layout.width,
            };
            if (i === active) {
              move(false);
              requestAnimationFrame(() => (ready.current = true));
            }
          }}
          onPress={() => setVariant(id, names.length, i)}
          hitSlop={{ top: 8, bottom: 8 }}
          style={({ pressed }) => ({
            height: 28,
            paddingHorizontal: 12,
            borderRadius: 999,
            justifyContent: 'center',
            transform: [{ scale: pressed ? 0.97 : 1 }],
          })}>
          <Text
            style={{
              fontFamily: Platform.select({
                ios: 'System',
                android: 'sans-serif',
                default: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
              }),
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
