// PROTO:repurchase — on a linked bag's page: the other bags of the same coffee and how they went,
// with a way to start from the last one's best brew. Shown in every version. Delete with src/proto.
import { Button, Card, Icon, Surface, Text, Texture, color, radii, space } from '@dialed/native-ui';
import { View } from 'react-native';

import { methodById, updateBag, type Bag } from '@/data/sample';

import { pastStory, sameCoffee, whenLine } from './match';

const ordinal = (n: number) => (n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`);

export function LinkedHistory({ bag }: { bag: Bag }) {
  const others = sameCoffee(bag);
  if (!others.length) return null;
  const last = others[0]!;
  const best = others.find((p) => p.best)?.best;
  const bestMethod = best ? methodById(best.method) : undefined;
  return (
    <Card style={{ marginTop: 22, gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1.5] }}>
        <Icon name="link" size={20} />
        <Text variant="label" color="accent">
          Your {ordinal(others.length + 1)} bag of this coffee
        </Text>
      </View>
      {others.map((p, i) => (
        <View key={p.id} style={{ gap: space[2] }}>
          {i ? <View style={{ height: 1, backgroundColor: color.divider }} /> : null}
          <View style={{ flexDirection: 'row', gap: space[3], alignItems: 'flex-start' }}>
            <Surface tone={p.tone} style={{ width: 36, height: 36, borderRadius: radii.sm, overflow: 'hidden' }} aria-hidden>
              <Texture id={p.texture} />
            </Surface>
            <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
              <Text variant="body" color="strong" numberOfLines={2}>
                {p.short}, {whenLine(p)}
              </Text>
              <Text variant="meta" tabular>
                {pastStory(p)}
              </Text>
              {p.note ? <Text variant="body" color="muted">“{p.note}”</Text> : null}
            </View>
          </View>
        </View>
      ))}
      {best && bestMethod && !bag.brews.length ? (
        <Text variant="bodyLarge">
          Last time grind {best.grind} on the {bestMethod.name} was the one: {best.taste}.
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[3] }}>
        <Button variant="plain" onPress={() => updateBag(bag.id, { coffee: undefined })}>
          {`Not the same as the ${last.short}`}
        </Button>
      </View>
    </Card>
  );
}
