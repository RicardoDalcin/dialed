// PROTO:brew-loop — Home with the "Toast" landing: a saved brew confirms here, with Undo. Delete with src/proto.
import { Button, Icon, Surface, Text, color, dockClearance, elevation, layout, motion, radii, space } from '@dialed/native-ui';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Platform, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { grams } from '@/data/format';
import HomeScreen from '@/screens/home';

import { useVariant } from '../picker';
import { takeFreshSave, type Saved } from './store';

export default function HomeProto() {
  return (
    <View style={{ flex: 1 }}>
      <HomeScreen />
      <SavedToast />
    </View>
  );
}

/** Six seconds is long enough to read two lines and reach Undo. */
const SHOW_MS = 6000;

export function SavedToast() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const reduce = useReducedMotion();
  // Only the Toast landing confirms here; the others confirm on the taste screen.
  const toast = useVariant('brew-after') === 0;
  const [saved, setSaved] = useState<Saved | null>(null);
  const [t] = useState(() => new Animated.Value(0));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const hide = useCallback(() => {
    clearTimeout(timer.current);
    Animated.timing(t, { toValue: 0, duration: motion.duration.fast, easing: motion.easeOut, useNativeDriver: Platform.OS !== 'web' }).start(
      () => setSaved(null),
    );
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      if (!toast) return;
      const s = takeFreshSave();
      if (!s) return;
      setSaved(s);
      t.setValue(0);
      Animated.timing(t, { toValue: 1, duration: motion.duration.base, easing: motion.easeOut, useNativeDriver: Platform.OS !== 'web' }).start();
      clearTimeout(timer.current);
      timer.current = setTimeout(hide, SHOW_MS);
    }, [t, hide, toast]),
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!saved) return null;
  const { bag, leftAfter, entry } = saved;
  const line = bag && leftAfter !== undefined ? `${bag.short} · ${grams(leftAfter)} left` : 'No bag yet. Pick one from its page.';
  const title = entry.rating ? 'Saved to your Journal' : 'Saved. I’ll ask how it was soon';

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
        <Surface tone={bag?.tone ?? 'green'} style={{ width: 32, height: 32, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={20} />
        </Surface>
        <View style={{ flex: 1 }}>
          <Text variant="label" numberOfLines={1}>
            {title}
          </Text>
          <Text variant="meta" tabular numberOfLines={1}>
            {line}
          </Text>
        </View>
        {bag ? (
          <Button
            variant="plain"
            size="sm"
            onPress={() => {
              saved.undo();
              hide();
            }}>
            Undo
          </Button>
        ) : (
          <Button
            variant="plain"
            size="sm"
            onPress={() => {
              hide();
              router.push({ pathname: '/entry/[id]', params: { id: entry.id } });
            }}>
            Pick bag
          </Button>
        )}
      </View>
    </Animated.View>
  );
}
