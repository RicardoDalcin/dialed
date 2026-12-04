import { useRef, useState, type Ref } from 'react';
import { Pressable, TextInput, type StyleProp, type TextInputInstance, type TextInputProps, type ViewStyle } from 'react-native';

import { alpha, color, elevation, palette as p, radii, tones, typeScale } from '../tokens';
import { Text } from './Text';

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  /** Always visible above the field, never only a placeholder: "Roaster", "Origin (optional)". */
  label: string;
  /** One line under the field: how to fill it, or where its value came from. */
  hint?: string;
  /** Replaces the hint and rings the field in accent. A full sentence: "Add who roasted it." */
  error?: string;
  /** To move focus here: the next field on Return, or the first missing one on submit. */
  inputRef?: Ref<TextInputInstance>;
  /** Layout only: margins, `flex`. */
  style?: StyleProp<ViewStyle>;
};

/**
 * A labelled text field on a cream screen. The label is part of the tap target,
 * the text is 17pt so iOS never zooms, and the error sits right under it.
 */
export function TextField({ label, hint, error, inputRef, style, onFocus, onBlur, ...input }: TextFieldProps) {
  const own = useRef<TextInputInstance>(null);
  const ref = inputRef ?? own;
  const [focused, setFocused] = useState(false);
  return (
    <Pressable onPress={() => (typeof ref === 'object' ? ref?.current?.focus() : undefined)} style={[{ gap: 6 }, style]}>
      <Text variant="label">{label}</Text>
      <TextInput
        ref={ref}
        placeholderTextColor={alpha(p.muted, 0.8)}
        aria-label={label}
        aria-invalid={!!error}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...input}
        style={[
          typeScale.body,
          {
            minHeight: 52,
            paddingHorizontal: 16,
            paddingVertical: 13,
            borderRadius: radii.md,
            backgroundColor: color.surfaceRaised,
            color: tones.cream.textStrong,
            boxShadow: focused ? `0 0 0 2px ${color.primary}` : error ? `0 0 0 2px ${color.accent}` : elevation.ring,
          },
        ]}
      />
      {error ? (
        <Text variant="meta" color="accent" aria-live="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="meta">{hint}</Text>
      ) : null}
    </Pressable>
  );
}
