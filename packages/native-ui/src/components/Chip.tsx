import { Platform, Text as RNText, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../icons/paths';
import { radii, typeScale } from '../tokens';
import { quietFill, strongFill } from './control-colors';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { useTone } from './Surface';

export type ChipProps = {
  children: string;
  /** Selected chips take the strong fill. Leave undefined for chips that are plain actions. */
  selected?: boolean;
  icon?: IconName;
  onPress?: () => void;
  /** Layout only. */
  style?: StyleProp<ViewStyle>;
};

/**
 * A small pill you tap: a quick answer, a filter, a suggestion. For one choice
 * out of a few, use `ChoiceGroup`, which is built from these.
 */
export function Chip(props: ChipProps) {
  return <ChipBase {...props} />;
}

// ChoiceGroup reuses the chip as a radio; that role isn't part of Chip's public API.
function ChipBase({ children, selected, icon, onPress, style, radio }: ChipProps & { radio?: boolean }) {
  const tone = useTone();
  const c = selected ? strongFill(tone) : quietFill(tone);
  return (
    <PressableScale
      onPress={onPress}
      role={radio ? 'radio' : 'button'}
      aria-checked={radio ? !!selected : undefined}
      aria-selected={radio ? undefined : selected}
      style={[
        {
          minHeight: 44,
          // ChoiceGroup chips share the row equally, so they need less side room for "Balanced" to fit at 320pt.
          paddingLeft: radio ? 8 : icon ? 12 : 16,
          paddingRight: radio ? 8 : 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          borderRadius: radii.full,
          backgroundColor: c.bg,
          boxShadow: c.shadow,
        },
        Platform.OS === 'web' && ({ cursor: 'pointer' } as ViewStyle),
        style,
      ]}>
      {icon ? <Icon name={icon} size={20} color={c.fg} /> : null}
      <RNText numberOfLines={1} style={[typeScale.label, { color: c.fg }]}>
        {children}
      </RNText>
    </PressableScale>
  );
}

export type ChoiceGroupProps<T extends string> = {
  options: readonly { value: T; label: string }[];
  /** `null` until the person picks. */
  value: T | null;
  onChange: (value: T) => void;
  /** The question being answered, for screen readers: "Acidity". */
  label: string;
};

/** One answer out of 2–4 short options, laid out as equal-width pills. */
export function ChoiceGroup<T extends string>({ options, value, onChange, label }: ChoiceGroupProps<T>) {
  return (
    <View role="radiogroup" aria-label={label} style={{ flexDirection: 'row', gap: 8 }}>
      {options.map((o) => (
        <ChipBase
          key={o.value}
          radio
          selected={o.value === value}
          onPress={() => onChange(o.value)}
          style={{ flex: 1, minHeight: 48 }}>
          {o.label}
        </ChipBase>
      ))}
    </View>
  );
}
