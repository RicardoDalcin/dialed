import { Platform, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../icons/paths';
import { color, elevation, radii, tones } from '../tokens';
import { quietFill, strongFill, type ControlColors } from './control-colors';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { useTone } from './Surface';

export type IconButtonVariant = 'primary' | 'secondary' | 'accent' | 'plain';
export type IconButtonSize = 'md' | 'lg';

const sizes = { md: { box: 44, icon: 24 }, lg: { box: 60, icon: 28 } } as const;

export type IconButtonProps = {
  icon: IconName;
  /** What it does, read by screen readers: "Pause", "Close", "Start a brew". Required. */
  label: string;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  /** Adds the floating shadow. Only for buttons that sit over scrolling content. */
  floating?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  /** Layout only. */
  style?: StyleProp<ViewStyle>;
};

export function IconButton({
  icon,
  label,
  variant = 'secondary',
  size = 'md',
  floating,
  onPress,
  disabled,
  style,
}: IconButtonProps) {
  const tone = useTone();
  const s = sizes[size];
  const c: ControlColors =
    variant === 'primary'
      ? strongFill(tone)
      : variant === 'secondary'
        ? quietFill(tone)
        : variant === 'accent'
          ? { bg: color.accent, fg: color.onAccent }
          : { bg: 'transparent', fg: tones[tone].text };

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      role="button"
      aria-label={label}
      aria-disabled={!!disabled}
      style={[
        {
          width: s.box,
          height: s.box,
          borderRadius: radii.full,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: c.bg,
          boxShadow: floating ? elevation.floating : c.shadow,
          opacity: disabled ? 0.4 : 1,
        },
        Platform.OS === 'web' && ({ cursor: disabled ? 'default' : 'pointer' } as ViewStyle),
        style,
      ]}>
      <Icon name={icon} size={s.icon} color={c.fg} />
    </PressableScale>
  );
}
