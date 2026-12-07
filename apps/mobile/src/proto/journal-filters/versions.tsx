// PROTO:journal-filters — the Journal's filter controls. Delete with src/proto.
// A quick method row, plus a Filter chip that opens the Filter sheet for bag and rating.
import { Chip, Text, color, layout } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { activeLabels, methodOptions, type Filters } from './parts';

type Props = { filters: Filters; set: (change: Partial<Filters>) => void };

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

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text variant="meta">{title}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>
    </View>
  );
}

// ——— Quick + sheet (Ricardo's ask after the first round) ———

/**
 * Method as a quick chip row, always in view; bag and rating behind a Filter chip at the
 * front of the row that opens the Filter sheet (sheet.tsx, its own modal route). Active sheet filters show under the row, each removable.
 */
export function QuickFilters({ filters: f, set }: Props) {
  const router = useRouter();
  const sheet = Number(!!f.bag) + Number(f.rating !== 'any');
  const extra = activeLabels(f).filter((a) => !('method' in a.clear));
  return (
    <>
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
    </>
  );
}
