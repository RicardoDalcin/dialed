// PROTO — lets a prototype float a sheet over the whole app, dock included, from anywhere
// in a screen (the screens scroll, so a sheet placed inside them scrolls away). Delete with src/proto.
import { useEffect, useId, useSyncExternalStore, type ReactNode } from 'react';
import { View } from 'react-native';

const layers = new Map<string, ReactNode>();
let snapshot: ReactNode[] = [];
const listeners = new Set<() => void>();
const emit = () => {
  snapshot = [...layers.values()];
  listeners.forEach((l) => l());
};

/** Renders its children in the host at the root of the app instead of where it sits. */
export function Portal({ children }: { children: ReactNode }) {
  const id = useId();
  useEffect(() => {
    layers.set(id, children);
    emit();
  }, [id, children]);
  useEffect(
    () => () => {
      layers.delete(id);
      emit();
    },
    [id],
  );
  return null;
}

/** Mounted once, last, in the root layout. */
export function PortalHost() {
  const nodes = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => snapshot,
    () => snapshot,
  );
  if (!nodes.length) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {nodes}
    </View>
  );
}
