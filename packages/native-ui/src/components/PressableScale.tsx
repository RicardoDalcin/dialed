import { useState } from 'react';
import { Animated, Platform, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { motion } from '../tokens';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type PressableScaleProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
};

/**
 * Pressable that settles to 0.97 while held: the press feedback every tappable
 * thing in Dialed shares. Build new controls on this, not on bare `Pressable`.
 */
export function PressableScale({ style, onPressIn, onPressOut, ...rest }: PressableScaleProps) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (toValue: number) =>
    Animated.timing(scale, {
      toValue,
      duration: motion.duration.fast,
      easing: motion.easeOut,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

  return (
    <AnimatedPressable
      onPressIn={(e) => {
        to(motion.pressScale);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1);
        onPressOut?.(e);
      }}
      style={[style, { transform: [{ scale }] }]}
      {...rest}
    />
  );
}
