import { Platform, Text as RNText, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../icons/paths';
import { radii, tones, typeScale } from '../tokens';
import { quietFill, strongFill, type ControlColors } from './control-colors';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { useTone } from './Surface';

export type ButtonVariant = 'primary' | 'secondary' | 'plain';
export type ButtonSize = 'sm' | 'md' | 'lg';

const sizes = {
  sm: { height: 44, pad: 16, text: typeScale.label, icon: 20 },
  md: { height: 48, pad: 20, text: typeScale.button, icon: 20 },
  lg: { height: 60, pad: 24, text: typeScale.button, icon: 24 },
} as const;

export type ButtonProps = {
  /** The label. Sentence case, a verb first: "Start brew", not "Brew Start". */
  children: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Leading icon. */
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
  /** Layout only (margins, `alignSelf: 'stretch'`, `flex`). Never colors or sizes. */
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function Button({
  children,
  variant = 'secondary',
  size = 'md',
  icon,
  onPress,
  disabled,
  style,
  accessibilityHint,
}: ButtonProps) {
  const tone = useTone();
  const s = sizes[size];
  const c: ControlColors =
    variant === 'primary'
      ? strongFill(tone)
      : variant === 'secondary'
        ? quietFill(tone)
        : { bg: 'transparent', fg: tones[tone].textAccent };
  const plain = variant === 'plain';
  const pad = plain ? 0 : s.pad;

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      role="button"
      aria-disabled={!!disabled}
      accessibilityHint={accessibilityHint}
      hitSlop={plain ? { left: 8, right: 8 } : undefined}
      style={[
        {
          minHeight: s.height,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          // Optical balance: the icon side sits 2pt tighter than the text side.
          paddingLeft: icon && !plain ? pad - 2 : pad,
          paddingRight: pad,
          borderRadius: radii.full,
          backgroundColor: c.bg,
          boxShadow: c.shadow,
          opacity: disabled ? 0.4 : 1,
        },
        Platform.OS === 'web' && ({ cursor: disabled ? 'default' : 'pointer' } as ViewStyle),
        style,
      ]}>
      {icon ? <Icon name={icon} size={s.icon} color={c.fg} /> : null}
      <RNText numberOfLines={1} style={[s.text, { color: c.fg }]}>
        {children}
      </RNText>
    </PressableScale>
  );
}
