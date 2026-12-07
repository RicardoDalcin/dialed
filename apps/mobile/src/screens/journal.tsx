import {
  Button,
  Chip,
  Icon,
  PageHeader,
  PressableScale,
  Surface,
  Text,
  color,
  dockClearance,
  formatClock,
  layout,
  radii,
  tones,
  usePageHeader,
} from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, SectionList, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabScrollToTop } from '@/hooks/use-tab-scroll-to-top';
import { dayKey, dayLabel, score, time, type Entry } from '@/data/journal';
import {
  activeLabels,
  apply,
  methodOptions,
  noFilters,
  setJournalFilters,
  summary,
  useJournalFilters,
  type Filters,
} from '@/data/journal-filters';

// A SectionList that takes a Reanimated scroll handler, for the header's blur and small title.
const List = Animated.createAnimatedComponent(SectionList<Entry, { title: string; key: string; data: Entry[] }>);

/**
 * Every brew, newest first, grouped by day. Method is a quick chip row; bag and rating sit
 * behind a Filter chip that opens a sheet (journal-filter.tsx). Chosen over a calendar and a
 * per-bag thread, and the filters over three always-open rows, a custom sheet and search;
 * see docs/design-direction.md.
 */
export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const scrollRef = useTabScrollToTop();
  const filters = useJournalFilters();
  const list = apply(filters);

  const sections: { title: string; key: string; data: Entry[] }[] = [];
  for (const e of list) {
    const k = dayKey(e.at);
    const last = sections.at(-1);
    if (last?.key === k) last.data.push(e);
    else sections.push({ key: k, title: dayLabel(e.at), data: [e] });
  }

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <List
        ref={scrollRef}
        {...scrollProps}
        sections={sections}
        keyExtractor={(e) => e.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingBottom: insets.bottom + dockClearance + layout.section,
          paddingHorizontal: layout.gutter,
        }}
        ListHeaderComponent={
          <View style={{ gap: 4, marginBottom: 8 }}>
            <Text variant="display" role="heading">
              Journal
            </Text>
            <Text variant="meta" tabular aria-live="polite">
              {summary(list)} in the last month
            </Text>
            <QuickFilters filters={filters} />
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
          <View style={{ marginTop: 24, gap: 8, alignItems: 'flex-start' }}>
            <Text variant="body" color="muted">
              No brews match in the last month.
            </Text>
            <Button onPress={() => setJournalFilters(noFilters)}>Clear filters</Button>
          </View>
        }
      />
      <PageHeader title="Journal" scrollY={scrollY} top={top} />
    </Surface>
  );
}

function Row({ entry: e }: { entry: Entry }) {
  const open = useOpen();
  // The row and its Rate button are siblings: a button inside a button breaks screen readers.
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <PressableScale
        onPress={() => open.entry(e)}
        role="button"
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
    entry: (e: Entry) => router.push({ pathname: '/entry/[id]', params: { id: e.id } }),
    rate: (e: Entry) =>
      router.push({ pathname: '/taste/[method]', params: { method: e.method.id, time: String(e.seconds) } }),
  };
}

function ChipRow({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={{ marginHorizontal: -layout.gutter }}
      contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: 8 }}>
      {children}
    </ScrollView>
  );
}

/**
 * Method as a quick chip row, always in view; bag and rating behind a Filter chip at the
 * front of the row that opens the Filter sheet. Active sheet filters show under the row,
 * each with a ✕ to remove it.
 */
function QuickFilters({ filters: f }: { filters: Filters }) {
  const set = setJournalFilters;
  const router = useRouter();
  const sheet = Number(!!f.bag) + Number(f.rating !== 'any');
  const extra = activeLabels(f).filter((a) => !('method' in a.clear));
  return (
    <View style={{ marginTop: 12, gap: 8 }}>
        <ChipRow>
          <Chip selected={sheet > 0} onPress={() => router.push('/journal-filter')}>
            {sheet ? `Filter · ${sheet}` : 'Filter'}
          </Chip>
          <View style={{ width: 1, alignSelf: 'stretch', marginVertical: 10, backgroundColor: color.divider }} />
          <Chip selected={!f.method} onPress={() => set({ method: null })}>
            All
          </Chip>
          {methodOptions.map((m) => (
            <Chip key={m.id} icon={m.icon} selected={f.method === m.id} onPress={() => set({ method: f.method === m.id ? null : m.id })}>
              {m.label}
            </Chip>
          ))}
        </ChipRow>
        {extra.length ? (
          <ChipRow>
            {extra.map((a) => (
              <Chip key={a.label} icon="close" onPress={() => set(a.clear)}>
                {a.label}
              </Chip>
            ))}
          </ChipRow>
        ) : null}
    </View>
  );
}
