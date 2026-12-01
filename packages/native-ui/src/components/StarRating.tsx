import { Platform, View, type ViewStyle } from 'react-native';

import { color } from '../tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';

/** What each rating means, for the line under the stars and for screen readers. */
export const ratingWords = ['Undrinkable', 'Not great', 'Fine', 'Good', 'Excellent'] as const;

export type StarRatingProps = {
  /** 1–5, or `null` before the person picks. */
  value: number | null;
  onChange: (value: number) => void;
  /** What is rated, for screen readers: "How it tasted". */
  label: string;
};

const pointer = Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null;

/**
 * Five plain stars: no chips or outlines, just the glyph, each with a 48pt
 * target. Rated stars are orange, the rest sand. Put the meaning of the
 * rating ("Good") under it with `ratingWords`.
 */
export function StarRating({ value, onChange, label }: StarRatingProps) {
  return (
    // -6 lines the first star's glyph up with the text edge; its target still starts at the edge.
    <View role="radiogroup" aria-label={label} style={{ flexDirection: 'row', gap: 2, marginLeft: -6 }}>
      {[1, 2, 3, 4, 5].map((k) => (
        <PressableScale
          key={k}
          role="radio"
          aria-checked={value === k}
          aria-label={`${k} star${k > 1 ? 's' : ''}, ${ratingWords[k - 1]}`}
          onPress={() => onChange(k)}
          style={[{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }, pointer]}>
          <Icon name="star" size={36} color={value !== null && k <= value ? color.accent : color.inactive} />
        </PressableScale>
      ))}
    </View>
  );
}
