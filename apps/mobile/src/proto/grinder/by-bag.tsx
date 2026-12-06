// PROTO:grinder — By bag: each coffee you've ground on it, with the setting that worked for it. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Card, Icon, PressableScale, Surface, Tag, Text, Texture, color, layout, radii, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import type { Grinder } from '@/data/gear';
import { score } from '@/data/journal';

import { brews, byBag, span, type Use } from './shared';

export function ByBag({ g, uses }: { g: Grinder; uses: Use[] }) {
  const router = useRouter();
  const bags = byBag(uses);
  const loose = uses.filter((u) => !u.bag).length;

  if (!bags.length) {
    return (
      <Card>
        <Text variant="body">Brew a bag with this grinder and the setting that worked for it shows up here.</Text>
      </Card>
    );
  }

  return (
    <View style={{ gap: layout.gap }}>
      <Text variant="label" role="heading">
        What each coffee liked
      </Text>
      {bags.map((b) => (
        <PressableScale
          key={`${b.bag.id}:${b.method.id}`}
          role="link"
          aria-label={`${b.bag.short} on the ${b.method.name}: ${b.best ? `best at ${b.best.grind}` : 'not rated'}. Open the bag.`}
          onPress={() => router.push({ pathname: '/bag/[id]', params: { id: b.bag.id } })}>
          <Card style={{ gap: space[3] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              {/* The bag's own colour and checker, as on its shelf card. */}
              <Surface tone={b.bag.tone} style={{ width: layout.hit, height: layout.hit, borderRadius: radii.md, overflow: 'hidden' }}>
                <Texture id={b.bag.texture} />
              </Surface>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="body" color="strong" numberOfLines={1}>
                  {b.bag.short}
                </Text>
                <Text variant="caption" numberOfLines={1}>
                  {b.bag.roaster} · {b.method.name}
                </Text>
              </View>
              <Icon name="chevron" size={20} color={color.inactive} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space[4] }}>
              <View style={{ gap: space[0.5] }}>
                <Text variant="caption">Best at</Text>
                <Text variant="bodyLarge" color="strong" tabular>
                  {b.best ? b.best.grind : '–'}
                </Text>
              </View>
              <View style={{ flex: 1, minWidth: 0, gap: space[0.5], paddingBottom: space[1] }}>
                <Text variant="body" tabular>
                  {b.best ? `★ ${score(b.best.rating!)}${b.best.grind === b.method.grind ? ', your usual' : `, usual is ${b.method.grind}`}` : 'Not rated yet'}
                </Text>
                <Text variant="caption" tabular>
                  {brews(b.uses.length)}, tried {span(b)}
                </Text>
              </View>
            </View>
            <Trail uses={b.uses} best={b.best} />
          </Card>
        </PressableScale>
      ))}
      {loose ? (
        <Text variant="meta" style={{ marginTop: space[1] }}>
          {brews(loose)} on the {g.name} weren’t linked to a bag.
        </Text>
      ) : null}
    </View>
  );
}

/** The last settings tried, oldest left. The best one is marked. */
function Trail({ uses, best }: { uses: Use[]; best?: Use }) {
  const last = uses.slice(0, 8).reverse();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[1] }} aria-label={`Last settings: ${last.map((u) => u.grind).join(', ')}`}>
      {last.map((u, i) => (
        <Tag key={i} tone={u === best ? 'positive' : 'neutral'}>
          {String(u.grind)}
        </Tag>
      ))}
    </View>
  );
}
