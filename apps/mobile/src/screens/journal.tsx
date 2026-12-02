import {
  Button,
  Chip,
  Icon,
  PressableScale,
  Surface,
  Text,
  TopFade,
  color,
  dockClearance,
  formatClock,
  layout,
  radii,
  tones,
} from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, SectionList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dayKey, dayLabel, entries, score, time, type Entry } from '@/data/journal';
import { methods as allMethods } from '@/data/sample';

/**
 * Every brew, newest first, grouped by day, with method filters. Chosen over a
 * calendar and a per-bag thread; see docs/design-direction.md.
 */
export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<string | null>(null);
  const list = filter ? entries.filter((e) => e.method.id === filter) : entries;
  const rated = list.filter((e) => e.rating !== undefined);
  const avg = rated.length ? rated.reduce((s, e) => s + e.rating!, 0) / rated.length : null;

  const sections: { title: string; key: string; data: Entry[] }[] = [];
  for (const e of list) {
    const k = dayKey(e.at);
    const last = sections.at(-1);
    if (last?.key === k) last.data.push(e);
    else sections.push({ key: k, title: dayLabel(e.at), data: [e] });
  }

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <SectionList
        sections={sections}
        keyExtractor={(e) => e.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          paddingTop: insets.top + 56,
          paddingBottom: insets.bottom + dockClearance + layout.section,
          paddingHorizontal: layout.gutter,
        }}
        ListHeaderComponent={
          <View style={{ gap: 4, marginBottom: 8 }}>
            <Text variant="display" role="heading">
              Journal
            </Text>
            <Text variant="meta" tabular>
              {list.length} brew{list.length === 1 ? '' : 's'} in the last month{avg !== null ? ` · average ${score(Math.round(avg * 10) / 10)}` : ''}
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -layout.gutter, marginTop: 12 }}
              contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: 8 }}>
              <Chip selected={filter === null} onPress={() => setFilter(null)}>
                All
              </Chip>
              {allMethods.map((m) => (
                <Chip key={m.id} icon={m.kind} selected={filter === m.id} onPress={() => setFilter(m.id)}>
                  {m.name}
                </Chip>
              ))}
            </ScrollView>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <Text variant="label" role="heading" style={{ marginTop: 24, marginBottom: 4 }}>
            {section.title}
          </Text>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 1, marginLeft: 48, backgroundColor: color.divider }} />}
        renderItem={({ item }) => <Row entry={item} />}
        ListEmptyComponent={
          <Text variant="body" color="muted" style={{ marginTop: 24 }}>
            No brews with this method in the last month.
          </Text>
        }
      />
      {/* PROTO:edge — dev-only top-edge picker. Revert to <TopFade> and delete src/proto/edge when one is picked. */}
      {__DEV__ ? (
        // eslint-disable-next-line @typescript-eslint/no-require-imports -- lazy, so release builds never load the prototype
        (() => { const { ProtoTopEdge } = require('@/proto/edge/kit') as typeof import('@/proto/edge/kit'); return <ProtoTopEdge inset={insets.top} />; })()
      ) : (
        <TopFade inset={insets.top} />
      )}
      {/* /PROTO:edge */}
    </Surface>
  );
}

function Row({ entry: e }: { entry: Entry }) {
  const open = useOpen();
  // The row and its Rate button are siblings: a button inside a button breaks screen readers.
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <PressableScale
        onPress={e.bag ? () => open.bag(e) : undefined}
        disabled={!e.bag}
        role={e.bag ? 'button' : undefined}
        aria-label={`${e.bag?.short ?? 'No bag'}, ${e.method.name} at ${time(e.at)}, ${e.rating !== undefined ? `${score(e.rating)} stars` : 'not rated'}`}
        style={{ flex: 1, paddingVertical: 12, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <MethodDisc entry={e} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="body" color={e.bag ? 'strong' : 'muted'} numberOfLines={1}>
              {e.bag?.short ?? 'No bag yet'}
            </Text>
            <Text variant="caption" tabular numberOfLines={1}>
              {time(e.at)} · {e.method.name} · grind {e.grind} · {formatClock(e.seconds)}
            </Text>
          </View>
          {e.rating !== undefined ? <Score rating={e.rating} /> : null}
        </View>
        {e.note ? (
          <Text variant="body" color="muted" numberOfLines={2} style={{ marginLeft: 48 }}>
            {e.note}
          </Text>
        ) : null}
      </PressableScale>
      {e.rating === undefined ? (
        <Button variant="plain" size="sm" onPress={() => open.rate(e)} style={{ marginTop: 18 }}>
          Rate
        </Button>
      ) : null}
    </View>
  );
}

/** The method's icon in a disc of its own color. */
function MethodDisc({ entry, size = 36 }: { entry: Entry; size?: number }) {
  return (
    <Surface
      tone={entry.method.tone}
      style={{ width: size, height: size, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={entry.method.kind} size={20} color={tones[entry.method.tone].text} />
    </Surface>
  );
}

/** "★ 4.5" in orange, or nothing when unrated (callers show "Rate" instead). */
function Score({ rating }: { rating: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Icon name="star" size={20} color={color.accent} />
      <Text variant="label" tabular>
        {score(rating)}
      </Text>
    </View>
  );
}

function useOpen() {
  const router = useRouter();
  return {
    bag: (e: Entry) => e.bag && router.push({ pathname: '/bag/[id]', params: { id: e.bag.id } }),
    rate: (e: Entry) =>
      router.push({ pathname: '/taste/[method]', params: { method: e.method.id, time: String(e.seconds) } }),
  };
}
