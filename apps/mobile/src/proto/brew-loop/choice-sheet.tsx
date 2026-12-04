// PROTO:brew-loop — a list of choices floating over a scrim: which bag, which recipe. Delete with src/proto.
import { Icon, PressableScale, Surface, Text, color, layout, motion, radii, space, type BoldTone } from '@dialed/native-ui';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type SheetOption = {
  key: string;
  title: string;
  detail?: string;
  /** A dot in the bag's own tone. */
  tone?: BoldTone;
  selected?: boolean;
};

/**
 * Floats over whatever is behind it and closes on the scrim, so nothing in
 * the screen moves while you pick (forms.md: nothing opens inline).
 */
export function ChoiceSheet({
  title,
  options,
  onPick,
  onClose,
}: {
  title: string;
  options: SheetOption[];
  onPick: (key: string) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: motion.duration.base,
      easing: motion.easeOut,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [t]);

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20 }}>
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: t }}>
        <Pressable
          aria-label="Close"
          onPress={onClose}
          style={{ flex: 1, backgroundColor: color.scrim }}
        />
      </Animated.View>
      <Animated.View
        style={{
          position: 'absolute',
          left: space[2],
          right: space[2],
          bottom: Math.max(insets.bottom, space[2]),
          opacity: t,
          transform: reduce ? [] : [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [32, 0] }) }],
        }}>
        <Surface tone="cream" role="dialog" aria-label={title} style={{ borderRadius: radii.sheet, padding: layout.cardPadding, gap: space[1] }}>
          <Text variant="label" role="heading" style={{ paddingHorizontal: space[1], marginBottom: space[2] }}>
            {title}
          </Text>
          {options.map((o) => (
            <PressableScale
              key={o.key}
              role="button"
              aria-selected={o.selected}
              onPress={() => onPick(o.key)}
              style={{
                minHeight: 60,
                flexDirection: 'row',
                alignItems: 'center',
                gap: space[3],
                paddingHorizontal: space[1],
              }}>
              {o.tone ? (
                <Surface tone={o.tone} style={{ width: 28, height: 28, borderRadius: radii.full }} />
              ) : (
                <View style={{ width: 28 }} />
              )}
              <View style={{ flex: 1, gap: space[0.5] }}>
                <Text variant="bodyLarge" color="strong" numberOfLines={1}>
                  {o.title}
                </Text>
                {o.detail ? (
                  <Text variant="meta" tabular numberOfLines={1}>
                    {o.detail}
                  </Text>
                ) : null}
              </View>
              {o.selected ? <Icon name="check" size={24} /> : null}
            </PressableScale>
          ))}
        </Surface>
      </Animated.View>
    </View>
  );
}
