// A page's top bar: back on the left, actions on the right, pinned over the page so the content scrolls under
// its glass buttons instead of carrying them away. Leave a 56 pt gap at the top of the scroll content for it.
import { Surface, layout, type Tone } from '@dialed/native-ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The bar's height, the same as the gap the page leaves for it. */
export const TOP_BAR = 56;

/**
 * `tone` is the surface the buttons are drawn for, when it isn't the page's: the bag page's buttons sit on its
 * orange hero. The bar itself stays clear.
 */
export function TopBar({ tone, children }: { tone?: Tone; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const bar = <View style={[styles.bar, { top: insets.top }]}>{children}</View>;
  return tone ? (
    <Surface tone={tone} style={styles.clear}>
      {bar}
    </Surface>
  ) : (
    bar
  );
}

// react-native-web only honours pointerEvents from a created style.
const styles = StyleSheet.create({
  clear: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: 'transparent', zIndex: 10, pointerEvents: 'box-none' },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: TOP_BAR,
    paddingHorizontal: layout.gutter,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: layout.gap,
    zIndex: 10,
    // Taps between the buttons reach the page under it.
    pointerEvents: 'box-none',
  },
});
