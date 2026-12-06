// PROTO:grinder — By method: per brewer, the range you've used, the best result, and the usual to change. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Button, Card, Text, color, layout, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { kit, updateMethod, type Grinder } from '@/data/gear';
import { score } from '@/data/journal';

import { Disc, Fact, brews, byMethod, span, type Use } from './shared';

export function ByMethod({ g, uses }: { g: Grinder; uses: Use[] }) {
  const router = useRouter();
  const groups = byMethod(g, uses);

  if (!groups.length) {
    return (
      <Card>
        <Text variant="body">No brewer uses this grinder yet. Pick it as a brewer’s grinder and its settings land here.</Text>
      </Card>
    );
  }

  return (
    <View style={{ gap: layout.gap }}>
      {groups.map((l) => {
        const m = l.method;
        const better = l.best && l.best.grind !== m.grind ? l.best : undefined;
        return (
          <Card key={m.id} style={{ gap: space[4] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <Disc method={m} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="label" role="heading" numberOfLines={1}>
                  {m.name}
                </Text>
                <Text variant="caption" numberOfLines={1}>
                  {kit[m.id]?.brewer ?? m.name} · {brews(l.uses.length)}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: space[3] }}>
              <Fact label="Usual" value={String(m.grind)} />
              <Fact label="Best" value={l.best ? String(l.best.grind) : '–'} detail={l.best ? `★ ${score(l.best.rating!)}` : 'not rated'} />
              <Fact label="Range" value={l.uses.length ? span(l) : '–'} detail={l.uses.length ? `of ${g.min}–${g.max}` : undefined} />
            </View>

            {l.recent.length ? (
              <View style={{ gap: space[1] }}>
                <Text variant="caption">Latest, newest first</Text>
                <Text variant="body" tabular>
                  {l.recent.join('  ·  ')}
                </Text>
              </View>
            ) : (
              <Text variant="body" color="muted">
                Not brewed this month.
              </Text>
            )}

            {better ? (
              <View style={{ gap: space[3], paddingTop: space[3], borderTopWidth: 1, borderTopColor: color.divider }}>
                <Text variant="body">
                  Your best {m.name} was at {better.grind}
                  {better.bag ? ` with ${better.bag.short}` : ''}, not your usual {m.grind}.
                </Text>
                <View style={{ flexDirection: 'row', gap: space[2], flexWrap: 'wrap' }}>
                  <Button size="sm" onPress={() => updateMethod(m.id, { grind: better.grind })}>
                    {`Make ${better.grind} the usual`}
                  </Button>
                  <Button
                    size="sm"
                    variant="plain"
                    onPress={() => router.push({ pathname: '/brew/[method]', params: { method: m.id } })}>
                    {`Start ${m.name}`}
                  </Button>
                </View>
              </View>
            ) : (
              <Button
                size="sm"
                icon="play"
                onPress={() => router.push({ pathname: '/brew/[method]', params: { method: m.id } })}
                style={{ alignSelf: 'flex-start' }}>
                {`Start ${m.name} at ${m.grind}`}
              </Button>
            )}
          </Card>
        );
      })}
    </View>
  );
}
