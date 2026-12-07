// PROTO:journal-filters — the Journal tab with a quick method row and a Filter sheet for bag and rating
// (the PRD's three filters), as Ricardo asked after the first round. Delete with src/proto. Also the way into Insights.
import { Button, PageHeader, Surface, Text, color, dockClearance, layout, usePageHeader } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { SectionList, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dayKey, dayLabel, type Entry } from '@/data/journal';

import { apply, noFilters, Row, summary, type Filters } from './parts';
import { QuickFilters } from './versions';

// A SectionList that takes a Reanimated scroll handler, for the header's blur and small title.
const List = Animated.createAnimatedComponent(SectionList<Entry, { title: string; key: string; data: Entry[] }>);

export default function JournalFiltersProto() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const [filters, setFilters] = useState<Filters>(noFilters);
  const set = (change: Partial<Filters>) => setFilters((f) => ({ ...f, ...change }));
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
            <QuickFilters filters={filters} set={set} />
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
              }}>
              Clear filters
            </Button>
          </View>
        }
      />
      <PageHeader title="Journal" scrollY={scrollY} top={top} />
    </Surface>
  );
}
