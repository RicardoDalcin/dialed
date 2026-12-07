// PROTO:journal-filters — the three filter controls. Delete with src/proto.
// Rows: three chip rows, always open. Sheet: one Filter chip opens every choice in a sheet.
// Search: a search field with suggestion chips; method, bag and rating are suggestions.
import { Button, Chip, Surface, Text, TextField, color, layout, motion, radii, space } from '@dialed/native-ui';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  activeCount,
  activeLabels,
  apply,
  bagOptions,
  methodOptions,
  noFilters,
  ratingOptions,
  type Filters,
} from './parts';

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

// ——— Rows ———

export function RowsFilters({ filters: f, set }: Props) {
  return (
    <View style={{ gap: 8, marginTop: 12 }}>
      <ChipRow>
        <Chip selected={!f.method} onPress={() => set({ method: null })}>
          All methods
        </Chip>
        {methodOptions.map((m) => (
          <Chip key={m.id} icon={m.icon} selected={f.method === m.id} onPress={() => set({ method: f.method === m.id ? null : m.id })}>
            {m.label}
          </Chip>
        ))}
      </ChipRow>
      <ChipRow>
        <Chip selected={!f.bag} onPress={() => set({ bag: null })}>
          All bags
        </Chip>
        {bagOptions.map((b) => (
          <Chip key={b.id} selected={f.bag === b.id} onPress={() => set({ bag: f.bag === b.id ? null : b.id })}>
            {b.label}
          </Chip>
        ))}
      </ChipRow>
      <ChipRow>
        {ratingOptions.map((r) => (
          <Chip key={r.id} selected={f.rating === r.id} onPress={() => set({ rating: r.id })}>
            {r.label}
          </Chip>
        ))}
      </ChipRow>
    </View>
  );
}

// ——— Sheet ———

export function SheetFilters({ filters: f, set }: Props) {
  const [open, setOpen] = useState(false);
  const n = activeCount(f);
  const count = apply(f).length;
  return (
    <>
      <View style={{ marginTop: 12 }}>
        <ChipRow>
          <Chip selected={n > 0} onPress={() => setOpen(true)}>
            {n ? `Filters · ${n}` : 'Filter'}
          </Chip>
          {activeLabels(f).map((a) => (
            <Chip key={a.label} icon="close" onPress={() => set(a.clear)}>
              {a.label}
            </Chip>
          ))}
        </ChipRow>
      </View>
      <Sheet open={open} onClose={() => setOpen(false)}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text variant="label" role="heading">
            Filter brews
          </Text>
          {n ? (
            <Button variant="plain" size="sm" onPress={() => set(noFilters)}>
              Clear all
            </Button>
          ) : null}
        </View>
        <Section title="Method">
          {methodOptions.map((m) => (
            <Chip key={m.id} icon={m.icon} selected={f.method === m.id} onPress={() => set({ method: f.method === m.id ? null : m.id })}>
              {m.label}
            </Chip>
          ))}
        </Section>
        <Section title="Bag">
          {bagOptions.map((b) => (
            <Chip key={b.id} selected={f.bag === b.id} onPress={() => set({ bag: f.bag === b.id ? null : b.id })}>
              {b.label}
            </Chip>
          ))}
        </Section>
        <Section title="Rating">
          {ratingOptions.map((r) => (
            <Chip key={r.id} selected={f.rating === r.id} onPress={() => set({ rating: r.id })}>
              {r.label}
            </Chip>
          ))}
        </Section>
        <Button variant="primary" size="lg" onPress={() => setOpen(false)} style={{ alignSelf: 'stretch' }}>
          {count ? `Show ${count} brew${count === 1 ? '' : 's'}` : 'Nothing matches'}
        </Button>
      </Sheet>
    </>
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

function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [y] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!open) return;
    y.setValue(reduce ? 0 : 1);
    Animated.timing(y, { toValue: 0, duration: motion.duration.base, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: true }).start();
  }, [open, reduce, y]);
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable aria-label="Close" onPress={onClose} style={{ flex: 1, backgroundColor: color.scrim }} />
      <Animated.View
        style={{
          position: 'absolute',
          left: space[2],
          right: space[2],
          bottom: Math.max(insets.bottom, space[2]),
          transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 480] }) }],
        }}>
        <Surface tone="cream" style={{ borderRadius: radii.sheet, padding: layout.cardPadding, gap: layout.section }}>
          {children}
        </Surface>
      </Animated.View>
    </Modal>
  );
}

// ——— Search ———

export function SearchFilters({ filters: f, set, query, setQuery }: Props & { query: string; setQuery: (q: string) => void }) {
  const active = activeLabels(f);
  const q = query.trim().toLowerCase();
  // Suggestions narrow as you type; picked ones move up into the active row.
  const suggest = [
    ...bagOptions.filter((b) => b.id !== f.bag).map((b) => ({ key: `bag-${b.id}`, label: b.label, apply: { bag: b.id } })),
    ...methodOptions.filter((m) => m.id !== f.method).map((m) => ({ key: `m-${m.id}`, label: m.label, apply: { method: m.id } })),
    ...ratingOptions
      .filter((r) => r.id !== 'any' && r.id !== f.rating)
      .map((r) => ({ key: `r-${r.id}`, label: r.label, apply: { rating: r.id } as Partial<Filters> })),
  ].filter((s) => !q || s.label.toLowerCase().includes(q));

  return (
    <View style={{ gap: 12, marginTop: 12 }}>
      <TextField
        label="Search brews"
        value={query}
        onChangeText={setQuery}
        placeholder="e.g. Kenya, Melodrip, sour"
        returnKeyType="search"
        autoCapitalize="none"
        hint="Bag, roaster, origin, method or anything in a note."
      />
      {active.length ? (
        <ChipRow>
          {active.map((a) => (
            <Chip key={a.label} icon="close" selected onPress={() => set(a.clear)}>
              {a.label}
            </Chip>
          ))}
        </ChipRow>
      ) : null}
      {suggest.length ? (
        <ChipRow>
          {suggest.map((s) => (
            <Chip
              key={s.key}
              onPress={() => {
                set(s.apply);
                // A suggestion that matched what you typed replaces the typing.
                if (q) setQuery('');
              }}>
              {s.label}
            </Chip>
          ))}
        </ChipRow>
      ) : null}
    </View>
  );
}

// ——— Quick + sheet (Ricardo's ask after the first round) ———

/**
 * Method as a quick chip row, always in view; bag and rating behind a Filter chip at the
 * front of the row that opens a sheet. Active sheet filters show under the row, each removable.
 */
export function QuickFilters({ filters: f, set }: Props) {
  const [open, setOpen] = useState(false);
  const sheet = Number(!!f.bag) + Number(f.rating !== 'any');
  const count = apply(f).length;
  const extra = activeLabels(f).filter((a) => !('method' in a.clear));
  return (
    <>
      <View style={{ marginTop: 12, gap: 8 }}>
        <ChipRow>
          <Chip selected={sheet > 0} onPress={() => setOpen(true)}>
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
      <Sheet open={open} onClose={() => setOpen(false)}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text variant="label" role="heading">
            Filter brews
          </Text>
          {sheet ? (
            <Button variant="plain" size="sm" onPress={() => set({ bag: null, rating: 'any' })}>
              Clear
            </Button>
          ) : null}
        </View>
        <Section title="Bag">
          {bagOptions.map((b) => (
            <Chip key={b.id} selected={f.bag === b.id} onPress={() => set({ bag: f.bag === b.id ? null : b.id })}>
              {b.label}
            </Chip>
          ))}
        </Section>
        <Section title="Rating">
          {ratingOptions.map((r) => (
            <Chip key={r.id} selected={f.rating === r.id} onPress={() => set({ rating: r.id })}>
              {r.label}
            </Chip>
          ))}
        </Section>
        <Button variant="primary" size="lg" onPress={() => setOpen(false)} style={{ alignSelf: 'stretch' }}>
          {count ? `Show ${count} brew${count === 1 ? '' : 's'}` : 'Nothing matches'}
        </Button>
      </Sheet>
    </>
  );
}
