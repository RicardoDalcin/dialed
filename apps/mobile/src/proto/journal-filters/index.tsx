// PROTO:journal-filters — the Journal tab while three ways to filter by method, bag and rating
// (the PRD's three filters) are compared. Delete with src/proto. Also the way into Insights.
import { Button, PageHeader, Surface, Text, color, dockClearance, layout, usePageHeader } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { SectionList, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dayKey, dayLabel, type Entry } from '@/data/journal';

import { Picker, useVariant } from '../picker';
import { apply, noFilters, Row, summary, type Filters } from './parts';
import { RowsFilters, SearchFilters, SheetFilters } from './versions';

const names = ['Rows', 'Sheet', 'Search'] as const;

// A SectionList that takes a Reanimated scroll handler, for the header's blur and small title.
const List = Animated.createAnimatedComponent(SectionList<Entry, { title: string; key: string; data: Entry[] }>);

export default function JournalFiltersProto() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const v = useVariant('journal-filters');
  const [filters, setFilters] = useState<Filters>(noFilters);
  const [query, setQuery] = useState('');
  const set = (change: Partial<Filters>) => setFilters((f) => ({ ...f, ...change }));
  const list = apply(filters).filter((e) => v !== 2 || matches(e, query));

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
        {...scrollProps}
        sections={sections}
        keyExtractor={(e) => e.id}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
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
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <Text variant="meta" tabular aria-live="polite" style={{ flex: 1 }}>
                {summary(list)} in the last month
              </Text>
              <Button variant="plain" size="sm" onPress={() => router.push('/insights')}>
                What you like
              </Button>
            </View>
            {v === 0 ? (
              <RowsFilters filters={filters} set={set} />
            ) : v === 1 ? (
              <SheetFilters filters={filters} set={set} />
            ) : (
              <SearchFilters filters={filters} set={set} query={query} setQuery={setQuery} />
            )}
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
            <Button
              onPress={() => {
                setFilters(noFilters);
                setQuery('');
              }}>
              Clear filters
            </Button>
          </View>
        }
      />
      <PageHeader title="Journal" scrollY={scrollY} top={top} />
      {/* Above the dock, clear of the header. */}
      <Picker id="journal-filters" names={names} bottom={insets.bottom + dockClearance + 8} />
    </Surface>
  );
}

/** Every word of the query must appear in the brew's bag, roaster, method or note. */
function matches(e: Entry, query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = [e.bag?.short, e.bag?.name, e.bag?.roaster, e.bag?.origin, e.method.name, e.note, e.acidity, e.body]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return words.every((w) => hay.includes(w));
}
