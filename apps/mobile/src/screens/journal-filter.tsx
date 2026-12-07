// The Journal's Filter sheet for bag and rating: a native formSheet with SheetHeader (glass close
// and confirm, blur under the bar). Picks are a draft until you confirm; closing leaves the
// Journal as it was.
import { Button, Chip, SheetHeader, Surface, Text, layout, space, useSheetHeader } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { apply, bagOptions, ratingOptions, setJournalFilters, useJournalFilters, type Filters } from '@/data/journal-filters';

export default function JournalFilterScreen() {
  const router = useRouter();
  const { scrollY, top, contentTop, scrollProps } = useSheetHeader();
  const current = useJournalFilters();
  const [draft, setDraft] = useState<Filters>(current);
  const set = (change: Partial<Filters>) => setDraft((d) => ({ ...d, ...change }));
  const count = apply(draft).length;
  const any = !!draft.bag || draft.rating !== 'any';
  const close = () => router.back();
  const confirm = () => {
    setJournalFilters({ bag: draft.bag, rating: draft.rating });
    router.back();
  };

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        {...scrollProps}
        contentContainerStyle={{ paddingTop: contentTop + space[2], paddingHorizontal: layout.gutter, paddingBottom: layout.section, gap: layout.section }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 44 }}>
          <Text variant="meta" tabular aria-live="polite" style={{ flex: 1 }}>
            {count ? `${count} brew${count === 1 ? '' : 's'} match` : 'Nothing matches yet'}
          </Text>
          {any ? (
            <Button variant="plain" size="sm" onPress={() => set({ bag: null, rating: 'any' })}>
              Clear
            </Button>
          ) : null}
        </View>
        <Section title="Bag">
          {bagOptions.map((b) => (
            <Chip key={b.id} selected={draft.bag === b.id} onPress={() => set({ bag: draft.bag === b.id ? null : b.id })}>
              {b.label}
            </Chip>
          ))}
        </Section>
        <Section title="Rating">
          {ratingOptions.map((r) => (
            <Chip key={r.id} selected={draft.rating === r.id} onPress={() => set({ rating: r.id })}>
              {r.label}
            </Chip>
          ))}
        </Section>
      </Animated.ScrollView>
      <SheetHeader
        title="Filter brews"
        scrollY={scrollY}
        top={top}
        close={{ label: 'Close without filtering', onPress: close }}
        confirm={{ label: count ? `Show ${count} brew${count === 1 ? '' : 's'}` : 'Show brews', onPress: confirm }}
      />
    </Surface>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text variant="meta">{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  );
}
