// PROTO:repurchase — a short sheet floating over the page on a scrim, for one question at a
// time. Tapping the scrim closes it. Delete with src/proto.
import { IconButton, Surface, Text, color, layout, radii, space } from '@dialed/native-ui';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ReduceMotion, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardLift } from '@/hooks/use-keyboard-lift';

// On web, reanimated's `entering` leaves the element hidden; skip it there.
const native = Platform.OS !== 'web';
const scrimIn = native ? FadeIn.duration(200).reduceMotion(ReduceMotion.System) : undefined;
const scrimOut = native ? FadeOut.duration(150).reduceMotion(ReduceMotion.System) : undefined;
const sheetIn = native ? SlideInDown.duration(250).reduceMotion(ReduceMotion.System) : undefined;
const sheetOut = native ? SlideOutDown.duration(200).reduceMotion(ReduceMotion.System) : undefined;

export function FloatingSheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [ref, lift] = useKeyboardLift();
  return (
    <View ref={ref} style={[StyleSheet.absoluteFill, { zIndex: 20, justifyContent: 'flex-end', paddingBottom: lift }]}>
      <Animated.View entering={scrimIn} exiting={scrimOut} style={StyleSheet.absoluteFill}>
        <Pressable aria-label="Close" onPress={onClose} style={{ flex: 1, backgroundColor: color.scrim }} />
      </Animated.View>
      <Animated.View entering={sheetIn} exiting={sheetOut}>
        <Surface
          tone="cream"
          role="dialog"
          aria-label={title}
          style={{
            borderTopLeftRadius: radii.sheet,
            borderTopRightRadius: radii.sheet,
            paddingHorizontal: layout.gutter,
            paddingTop: space[2],
            paddingBottom: lift ? space[3] : Math.max(insets.bottom, space[3]),
            gap: layout.section,
          }}>
          <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
            <IconButton icon="close" label="Close without saving" onPress={onClose} />
            <Text variant="label" role="heading" style={{ flex: 1 }}>
              {title}
            </Text>
          </View>
          {children}
          {footer}
        </Surface>
      </Animated.View>
    </View>
  );
}
