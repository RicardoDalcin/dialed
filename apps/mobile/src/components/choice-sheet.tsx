// A short list of choices floating over the screen on a scrim: which bag, which recipe.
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

/** How far the sheet travels. Short: it rises a little, it doesn't fly in. */
const RISE = 32;

/**
 * Floats over whatever is behind it and closes on the scrim, so nothing in the
 * screen moves while you pick (forms.md: nothing opens inline). It rises in and
 * sinks back out the way it came; closing is quicker than opening, so a pick
 * feels done at once. Reduce Motion keeps the fade and drops the travel.
 */
export function ChoiceSheet({
  open,
  title,
  options,
  onPick,
  onClose,
}: {
  open: boolean;
  title: string;
  options: SheetOption[];
  onPick: (key: string) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [t] = useState(() => new Animated.Value(0));
  // Stays mounted while it closes, so the exit can play.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  // While it closes it keeps the list it opened with: the screen behind may already show the new pick.
  const [shown, setShown] = useState(options);
  if (open && JSON.stringify(shown) !== JSON.stringify(options)) setShown(options);

  useEffect(() => {
    if (!mounted) return;
    // Starting from wherever it is, so a quick reopen turns around mid-close.
    Animated.timing(t, {
      toValue: open ? 1 : 0,
      duration: open ? motion.duration.base : motion.duration.fast,
      easing: motion.easeOut,
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => {
      if (finished && !open) setMounted(false);
    });
  }, [open, mounted, t]);

  if (!mounted) return null;
  return (
    <View pointerEvents={open ? 'auto' : 'none'} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20 }}>
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: t }}>
        <Pressable aria-label="Close" onPress={onClose} style={{ flex: 1, backgroundColor: color.scrim }} />
      </Animated.View>
      <Animated.View
        style={{
          position: 'absolute',
          left: space[2],
          right: space[2],
          bottom: Math.max(insets.bottom, space[2]),
          opacity: t,
          transform: reduce ? [] : [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] }) }],
        }}>
        <Surface tone="cream" role="dialog" aria-label={title} style={{ borderRadius: radii.sheet, padding: layout.cardPadding, gap: space[1] }}>
          <Text variant="label" role="heading" style={{ paddingHorizontal: space[1], marginBottom: space[2] }}>
            {title}
          </Text>
          {shown.map((o) => (
            <PressableScale
              key={o.key}
              role="button"
              aria-selected={o.selected}
              onPress={() => onPick(o.key)}
              style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[1] }}>
              {o.tone ? <Surface tone={o.tone} style={{ width: 28, height: 28, borderRadius: radii.full }} /> : <View style={{ width: 28 }} />}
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
