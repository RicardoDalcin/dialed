import { Platform, Pressable, Text as RNText, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName, UiIconName } from '../icons/paths';
import { alpha, color, elevation, radii, tones, typeScale } from '../tokens';
import { Icon } from './Icon';
import { IconButton } from './IconButton';

export type DockTab<K extends string> = { key: K; label: string; icon: UiIconName };

export type DockProps<K extends string> = {
  /** The app's sections, in order. Four at most: a fifth label doesn't fit at 320pt. */
  tabs: readonly DockTab<K>[];
  active: K;
  onTabPress: (key: K) => void;
  /** The round orange button beside the pill. It performs an action; it is not a tab. */
  action: { icon: IconName; label: string; onPress?: () => void };
  /** Layout only: where the dock floats. */
  style?: StyleProp<ViewStyle>;
};

const raised = alpha(color.surfaceRaised, 0.94);
const pointer = Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null;

/**
 * The app's navigation: a floating pill of tabs and the Brew button. It floats
 * over content, so every scrolling screen leaves `dockClearance` of space at
 * the bottom. Tabs don't scale on press: they're tapped too often for it.
 */
export function Dock<K extends string>({ tabs, active, onTabPress, action, style }: DockProps<K>) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>
      <View
        role="tablist"
        style={{
          flex: 1,
          flexDirection: 'row',
          padding: 5,
          borderRadius: radii.full,
          backgroundColor: raised,
          boxShadow: elevation.floating,
        }}>
        {tabs.map((t) => {
          const on = t.key === active;
          const fg = on ? tones.cream.text : tones.cream.textMuted;
          return (
            <Pressable
              key={t.key}
              role="tab"
              aria-selected={on}
              aria-label={t.label}
              onPress={() => onTabPress(t.key)}
              style={[
                {
                  flex: 1,
                  height: 50,
                  borderRadius: radii.full,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  backgroundColor: on ? color.surfaceStrong : 'transparent',
                },
                pointer,
              ]}>
              <Icon name={t.icon} size={24} color={fg} />
              <RNText numberOfLines={1} maxFontSizeMultiplier={1.2} style={[typeScale.micro, { color: fg }]}>
                {t.label}
              </RNText>
            </Pressable>
          );
        })}
      </View>
      <IconButton icon={action.icon} label={action.label} variant="accent" size="lg" floating onPress={action.onPress} />
    </View>
  );
}

/** Pill height plus the gap above it: the bottom padding a screen needs so its last item clears the dock. */
export const dockClearance = 60 + 28;

