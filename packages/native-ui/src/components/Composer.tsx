import { TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import type { IconName } from '../icons/paths';
import { alpha, color, elevation, palette as p, radii, tones, typeScale } from '../tokens';
import { IconButton } from './IconButton';

export type ComposerProps = {
  value: string;
  onChangeText: (text: string) => void;
  /** What to write, as a prompt: "Add a note…". */
  placeholder: string;
  onSend: () => void;
  /** What sending does, for screen readers: "Save brew". */
  sendLabel: string;
  /** `check` when sending finishes something, `arrow` when it just sends. */
  sendIcon?: IconName;
  /** Layout only: margins. */
  style?: StyleProp<ViewStyle>;
};

/**
 * The floating note field at the bottom of a screen, with its send button.
 * It grows to four lines, then scrolls. The text is 17pt, so iOS never zooms
 * into it.
 */
export function Composer({ value, onChangeText, placeholder, onSend, sendLabel, sendIcon = 'check', style }: ComposerProps) {
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 6,
          minHeight: 56,
          padding: 6,
          paddingLeft: 18,
          borderRadius: radii.xl,
          backgroundColor: color.surfaceRaised,
          boxShadow: elevation.floating,
        },
        style,
      ]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={alpha(p.muted, 0.8)}
        multiline
        aria-label={placeholder.replace(/…$/, '')}
        style={[
          typeScale.body,
          {
            flex: 1,
            minHeight: 44,
            maxHeight: 4 * typeScale.body.lineHeight + 20,
            paddingTop: 10,
            paddingBottom: 10,
            color: tones.cream.textStrong,
          },
        ]}
      />
      <IconButton icon={sendIcon} label={sendLabel} variant="primary" onPress={onSend} />
    </View>
  );
}
