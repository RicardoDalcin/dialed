import { Platform, Text as RNText, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../icons/paths';
import { alpha, radii, typeScale } from '../tokens';
import { strongFill } from './control-colors';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { useTone } from './Surface';

export type HeroButtonProps = {
  /** Verb first, sentence case: "Start V60", "Brew this again". */
  title: string;
  /** One line of what you'll get: "15 g · 250 g · grind 22". */
  detail?: string;
  /** Sits in the disc on the left: the method's icon, or `play`. */
  icon: IconName;
  onPress?: () => void;
  /** Layout only. It's full width on its own. */
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

/**
 * The one action a screen exists for, when it needs a detail line: Home's
 * "Start V60" with the recipe under it. It is the screen's primary; never put
 * it beside a `Button variant="primary"`.
 */
export function HeroButton({ title, detail, icon, onPress, style, accessibilityHint }: HeroButtonProps) {
  const tone = useTone();
  const c = strongFill(tone);

  return (
    <PressableScale
      onPress={onPress}
      role="button"
      aria-label={detail ? `${title}, ${detail}` : title}
      accessibilityHint={accessibilityHint}
      style={[
        {
          alignSelf: 'stretch',
          minHeight: 64,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          paddingVertical: 8,
          paddingLeft: 8,
          paddingRight: 20,
          borderRadius: radii.full,
          backgroundColor: c.bg,
        },
        Platform.OS === 'web' && ({ cursor: 'pointer' } as ViewStyle),
        style,
      ]}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: radii.full,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: c.fg,
        }}>
        <Icon name={icon} size={24} color={c.bg} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        {/* Two lines, so a long brewer name ("Start Bialetti Moka Express") is never cut at 320pt. */}
        <RNText numberOfLines={2} style={[typeScale.button, { color: c.fg }]}>
          {title}
        </RNText>
        {detail ? (
          <RNText numberOfLines={1} style={[typeScale.meta, { color: alpha(c.fg, 0.8), fontVariant: ['tabular-nums'] }]}>
            {detail}
          </RNText>
        ) : null}
      </View>
      <Icon name="arrow" size={20} color={alpha(c.fg, 0.8)} />
    </PressableScale>
  );
}
