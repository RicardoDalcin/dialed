import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';

import type { MethodIconName } from '../icons/paths';
import { palette as p, radii, type BoldTone } from '../tokens';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Surface } from './Surface';
import { Tag, type TagTone } from './Tag';
import { Text } from './Text';
import { Texture, type TextureId } from './Texture';

const continuous = Platform.OS === 'ios' ? ({ borderCurve: 'continuous' } as const) : null;
const pointer = Platform.OS === 'web' ? ({ cursor: 'pointer' } as ViewStyle) : null;

export type MethodTileProps = {
  /** The method's color. Each method keeps one tone everywhere it appears. */
  tone: BoldTone;
  /** Full-contrast checker for the art area: `p-v60`, `p-aero`… */
  texture: TextureId;
  icon: MethodIconName;
  /** The brewer's name as the person calls it: "V60", "Bialetti Moka Express". */
  name: string;
  /** The usual recipe, tabular: "15 g · 250 g · 3:00". */
  detail: string;
  onPress?: () => void;
  /** Layout only: `flex: 1` in a two-column row. */
  style?: StyleProp<ViewStyle>;
};

/**
 * A brew method to start: checker art with the method icon on top, a solid
 * footer with the name (up to two lines) and the usual recipe. Text never sits
 * on the art. Lay them out two per row with `layout.gap`; a row stretches both
 * tiles to the taller one.
 */
export function MethodTile({ tone, texture, icon, name, detail, onPress, style }: MethodTileProps) {
  return (
    <PressableScale
      onPress={onPress}
      role="button"
      aria-label={`${name}, ${detail}`}
      style={[{ borderRadius: radii.lg, overflow: 'hidden' }, continuous, pointer, style]}>
      <Surface tone={tone} style={{ flex: 1 }}>
        <View style={{ height: 104 }}>
          <Texture id={texture} />
          {/* A cream disc with an ink glyph on every tone, so the icon reads the same on all four. */}
          <View
            style={{
              position: 'absolute',
              left: 10,
              bottom: 10,
              width: 34,
              height: 34,
              borderRadius: radii.full,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: p.cream,
            }}>
            <Icon name={icon} size={20} color={p.ink} />
          </View>
        </View>
        <View style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12 }}>
          <Text variant="bodyLarge" color="strong" numberOfLines={2}>
            {name}
          </Text>
          <Text variant="caption" tabular numberOfLines={1}>
            {detail}
          </Text>
        </View>
      </Surface>
    </PressableScale>
  );
}

export type BagCardProps = {
  tone: BoldTone;
  /** Tonal checker in the card's own tone: `m-bag-0`, `m-bag-1`… */
  texture: TextureId;
  /** Days off roast: the number that says whether to brew it now. */
  days: number;
  /** Where the bag is in its life: "In its window", "Still resting", "Almost out". */
  state: string;
  /** `positive` only for "in its window"; everything else `neutral`. */
  stateTone?: TagTone;
  /** The coffee's short name, up to two lines. */
  name: string;
  /** "Friedhats · 142 g left". */
  detail: string;
  onPress?: () => void;
  /** Layout only. */
  style?: StyleProp<ViewStyle>;
};

/** An open bag, in a horizontal row on Home and in Beans. 220pt wide. */
export function BagCard({ tone, texture, days, state, stateTone = 'neutral', name, detail, onPress, style }: BagCardProps) {
  return (
    <PressableScale
      onPress={onPress}
      role="button"
      aria-label={`${name}, ${days} days off roast, ${state}. ${detail}`}
      style={[{ width: 220, borderRadius: radii.lg, overflow: 'hidden' }, continuous, pointer, style]}>
      <Surface
        tone={tone}
        style={{ minHeight: 200, paddingTop: 16, paddingHorizontal: 18, paddingBottom: 18, justifyContent: 'space-between', gap: 16 }}>
        <Texture id={texture} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <View>
            <Text variant="figure">{days}</Text>
            <Text variant="caption">days off roast</Text>
          </View>
          <Tag tone={stateTone}>{state}</Tag>
        </View>
        <View style={{ gap: 4 }}>
          <Text variant="bodyLarge" color="strong" numberOfLines={2}>
            {name}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            {detail}
          </Text>
        </View>
      </Surface>
    </PressableScale>
  );
}
