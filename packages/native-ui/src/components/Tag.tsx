import { Text as RNText, View } from 'react-native';

import { color, isBold, palette as p, radii, tones, typeScale } from '../tokens';
import { useTone } from './Surface';

export type TagTone = 'neutral' | 'positive' | 'attention';

export type TagProps = {
  /** One or two words: "Peak", "Running low", "Light roast". */
  children: string;
  tone?: TagTone;
};

/** A static label on a card or row. Not tappable — for something you tap, use `Chip`. */
export function Tag({ children, tone = 'neutral' }: TagProps) {
  const surface = useTone();
  const bold = isBold(surface);
  const c =
    tone === 'positive'
      ? bold
        ? { bg: p.cream, fg: p.ink }
        : { bg: color.primary, fg: color.onPrimary }
      : tone === 'attention'
        ? { bg: color.accentSoft, fg: p.ink }
        : bold
          ? { bg: tones[surface].overlay, fg: tones[surface].text }
          : { bg: color.surfaceStrong, fg: p.ink };

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        height: 26,
        paddingHorizontal: 10,
        borderRadius: radii.full,
        justifyContent: 'center',
        backgroundColor: c.bg,
      }}>
      <RNText numberOfLines={1} style={[typeScale.labelSmall, { color: c.fg }]}>
        {children}
      </RNText>
    </View>
  );
}
