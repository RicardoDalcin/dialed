// PROTO:insights — "Rankings": pick a dimension, get a ranked table. Each row opens to the brews
// behind its score, so you can check the number against the cups. An explorer, not a story.
import { Card, Chip, Icon, PressableScale, Surface, Text, color, formatClock, layout, radii, space, tones } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { Fragment, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dayLabel, score } from '@/data/journal';

import { MIN, findings, fmt, type Finding, type Group } from './findings';
import { TopBar } from './parts';

export function RankingsVersion({ bottom }: { bottom: number }) {
  const insets = useSafeAreaInsets();
  const [key, setKey] = useState<Finding['key']>('roaster');
  const [open, setOpen] = useState<string | null>(null);
  const f = findings.find((x) => x.key === key)!;

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: bottom }}>
        <TopBar />
        <Text variant="title" role="heading">
          Your rankings
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -layout.gutter, marginTop: 12 }}
          contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: 8 }}>
          {findings.map((x) => (
            <Chip
              key={x.key}
              selected={x.key === key}
              onPress={() => {
                setKey(x.key);
                setOpen(null);
              }}>
              {x.name}
            </Chip>
          ))}
        </ScrollView>

        <Text variant="body" color="muted" style={{ marginTop: layout.section }} aria-live="polite">
          {f.sentence}
        </Text>

        <Card style={{ marginTop: 12, paddingVertical: 4 }}>
          {f.groups.map((g, i) => (
            <Fragment key={g.label}>
              {i > 0 ? <View style={{ height: 1, backgroundColor: color.divider }} /> : null}
              <Rank group={g} place={i + 1} open={open === g.label} onToggle={() => setOpen(open === g.label ? null : g.label)} />
            </Fragment>
          ))}
        </Card>
        <Text variant="meta" style={{ marginTop: 8 }}>
          Average stars · brews. Ranked from {MIN} rated brews; finished bags count with their averages.
        </Text>
      </ScrollView>
    </Surface>
  );
}

function Rank({ group: g, place, open, onToggle }: { group: Group; place: number; open: boolean; onToggle: () => void }) {
  const router = useRouter();
  const enough = g.n >= MIN;
  const canOpen = g.brews.length > 0;
  const row = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: layout.hit }}>
      <Text variant="label" color={enough ? 'accent' : 'muted'} tabular style={{ width: 20 }}>
        {enough ? place : '·'}
      </Text>
      <View style={{ flex: 1, minWidth: 0, gap: 6 }}>
        <Text variant="body" color={enough ? 'strong' : 'muted'} numberOfLines={1}>
          {g.label}
        </Text>
        <View style={{ height: 6, borderRadius: radii.full, backgroundColor: color.surfaceStrong, overflow: 'hidden' }}>
          {enough ? (
            <View
              style={{
                width: `${Math.max(4, ((g.avg - 1) / 4) * 100)}%`,
                height: 6,
                borderRadius: radii.full,
                backgroundColor: place === 1 ? color.accent : color.inactive,
              }}
            />
          ) : null}
        </View>
      </View>
      <View style={{ alignItems: 'flex-end', width: 64 }}>
        <Text variant="label" tabular>
          {enough ? `★ ${fmt(g.avg)}` : '—'}
        </Text>
        <Text variant="caption" tabular>
          {g.n} brew{g.n === 1 ? '' : 's'}
        </Text>
      </View>
      {canOpen ? (
        <View style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>
          <Icon name="chevron" size={20} color={tones.soft.textMuted} />
        </View>
      ) : (
        <View style={{ width: 20 }} />
      )}
    </View>
  );

  return (
    <View>
      {canOpen ? (
        <PressableScale role="button" aria-expanded={open} onPress={onToggle}>
          {row}
        </PressableScale>
      ) : (
        row
      )}
      {open ? (
        <View style={{ marginLeft: 32, paddingBottom: 12, gap: space[1] }}>
          <Text variant="caption">{g.brews.length > 3 ? `Best 3 of ${g.brews.length} this month` : 'This month'}</Text>
          {g.brews.slice(0, 3).map((e) => (
            <PressableScale
              key={e.id}
              role="button"
              onPress={() => router.push({ pathname: '/entry/[id]', params: { id: e.id } })}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: layout.hit }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="body" numberOfLines={1}>
                  {e.bag?.short} · {e.method.name}
                </Text>
                <Text variant="caption" tabular>
                  {dayLabel(e.at)} · grind {e.grind} · {formatClock(e.seconds)}
                </Text>
              </View>
              <Text variant="label" tabular>
                ★ {score(e.rating!)}
              </Text>
            </PressableScale>
          ))}
        </View>
      ) : null}
    </View>
  );
}
