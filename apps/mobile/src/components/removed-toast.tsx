// The note on Gear after you remove something: what went, and Undo.
import { Button, Icon, Surface, Text, color, dockClearance, elevation, layout, motion, radii, space } from '@dialed/native-ui';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Platform, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { takeRemoved } from '@/data/gear';

/** Six seconds is long enough to read it and reach Undo. */
const SHOW_MS = 6000;
/** About the length of the page closing back to Gear. */
const ENTER_DELAY_MS = 300;

export function RemovedToast() {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [removed, setRemoved] = useState<ReturnType<typeof takeRemoved>>(null);
  const [t] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const native = Platform.OS !== 'web';

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    Animated.timing(t, { toValue: 0, duration: motion.duration.fast, easing: motion.easeOut, useNativeDriver: native }).start(() => setRemoved(null));
  }, [t, native]);

  useFocusEffect(
    useCallback(() => {
      const r = takeRemoved();
      if (!r) return;
      setRemoved(r);
      t.setValue(0);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        Animated.timing(t, { toValue: 1, duration: motion.duration.base, easing: motion.easeOut, useNativeDriver: native }).start();
        timer.current = setTimeout(hide, SHOW_MS);
      }, ENTER_DELAY_MS);
    }, [t, hide, native]),
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!removed) return null;
  return (
    <Animated.View
      role="status"
      aria-live="polite"
      style={{
        position: 'absolute',
        left: layout.gutter,
        right: layout.gutter,
        bottom: insets.bottom + dockClearance + space[3],
        opacity: t,
        transform: reduce ? [] : [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
      }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingVertical: space[2],
          paddingLeft: space[3],
          paddingRight: space[2],
          borderRadius: radii.xl,
          backgroundColor: color.surfaceRaised,
          boxShadow: elevation.floating,
        }}>
        <Surface tone="soft" style={{ width: 32, height: 32, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="trash" size={20} />
        </Surface>
        <Text variant="label" numberOfLines={2} style={{ flex: 1 }}>
          {`${removed.name} removed`}
        </Text>
        <Button
          variant="plain"
          size="sm"
          onPress={() => {
            removed.undo();
            hide();
          }}>
          Undo
        </Button>
      </View>
    </Animated.View>
  );
}
