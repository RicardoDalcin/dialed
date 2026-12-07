// PROTO:journal-filters — the Journal list and the filter model the three versions share.
// Delete with src/proto. The list is a copy of src/screens/journal.tsx's rows.
import { Button, Icon, PressableScale, Surface, Text, color, formatClock, radii, tones } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useSyncExternalStore } from 'react';
import { View } from 'react-native';

import { entries, score, time, type Entry } from '@/data/journal';
import { methods } from '@/data/sample';

export type RatingFilter = 'any' | '4' | '3' | 'unrated';
export type Filters = { method: string | null; bag: string | null; rating: RatingFilter };
export const noFilters: Filters = { method: null, bag: null, rating: 'any' };

// The Journal's filters live here, not in the tab, so the Filter sheet (its own route) can read and set them.
let current: Filters = noFilters;
const listeners = new Set<() => void>();

export function useJournalFilters() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => current,
    () => current,
  );
}

export function setJournalFilters(change: Partial<Filters>) {
  current = { ...current, ...change };
  listeners.forEach((l) => l());
}

/** Bag ids in the order they were last brewed, plus "none" for brews without a bag. */
export const bagOptions = (() => {
  const seen = new Map<string, string>();
  let none = false;
  for (const e of entries) {
    if (e.bag) {
      if (!seen.has(e.bag.id)) seen.set(e.bag.id, e.bag.short);
    } else none = true;
  }
  return [...[...seen.entries()].map(([id, label]) => ({ id, label })), ...(none ? [{ id: 'none', label: 'No bag yet' }] : [])];
})();

export const methodOptions = methods.map((m) => ({ id: m.id, label: m.name, icon: m.kind }));

export const ratingOptions: { id: RatingFilter; label: string }[] = [
  { id: 'any', label: 'Any rating' },
  { id: '4', label: '4 and up' },
  { id: '3', label: '3 and up' },
  { id: 'unrated', label: 'Not rated' },
];

export function apply(f: Filters, list = entries) {
  return list.filter(
    (e) =>
      (!f.method || e.method.id === f.method) &&
      (!f.bag || (f.bag === 'none' ? !e.bag : e.bag?.id === f.bag)) &&
      (f.rating === 'any' ||
        (f.rating === 'unrated' ? e.rating === undefined : e.rating !== undefined && e.rating >= Number(f.rating))),
  );
}

export const activeCount = (f: Filters) => Number(!!f.method) + Number(!!f.bag) + Number(f.rating !== 'any');

/** "14 brews · average 4.2". */
export function summary(list: Entry[]) {
  const rated = list.filter((e) => e.rating !== undefined);
  const avg = rated.length ? rated.reduce((s, e) => s + e.rating!, 0) / rated.length : null;
  return `${list.length} brew${list.length === 1 ? '' : 's'}${avg !== null ? ` · average ${score(Math.round(avg * 10) / 10)}` : ''}`;
}

/** Plain-language names for active filters, each with the change that removes it. */
export function activeLabels(f: Filters): { label: string; clear: Partial<Filters> }[] {
  const out: { label: string; clear: Partial<Filters> }[] = [];
  if (f.method) out.push({ label: methodOptions.find((m) => m.id === f.method)!.label, clear: { method: null } });
  if (f.bag) out.push({ label: bagOptions.find((b) => b.id === f.bag)!.label, clear: { bag: null } });
  if (f.rating !== 'any') out.push({ label: ratingOptions.find((r) => r.id === f.rating)!.label, clear: { rating: 'any' } });
  return out;
}

export function Row({ entry: e }: { entry: Entry }) {
  const router = useRouter();
  // The row and its Rate button are siblings: a button inside a button breaks screen readers.
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <PressableScale
        onPress={() => router.push({ pathname: '/entry/[id]', params: { id: e.id } })}
        role="button"
        aria-label={`${e.bag?.short ?? 'No bag'}, ${e.method.name} at ${time(e.at)}, ${e.rating !== undefined ? `${score(e.rating)} stars` : 'not rated'}`}
        style={{ flex: 1, paddingVertical: 12, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Surface
            tone={e.method.tone}
            style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={e.method.kind} size={20} color={tones[e.method.tone].text} />
          </Surface>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="body" color={e.bag ? 'strong' : 'muted'} numberOfLines={1}>
              {e.bag?.short ?? 'No bag yet'}
            </Text>
            <Text variant="caption" tabular numberOfLines={1}>
              {time(e.at)} · {e.method.name} · grind {e.grind} · {formatClock(e.seconds)}
            </Text>
          </View>
          {e.rating !== undefined ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <Icon name="star" size={20} color={color.accent} />
              <Text variant="label" tabular>
                {score(e.rating)}
              </Text>
            </View>
          ) : null}
        </View>
        {e.note ? (
          <Text variant="body" color="muted" numberOfLines={2} style={{ marginLeft: 48 }}>
            {e.note}
          </Text>
        ) : null}
      </PressableScale>
      {e.rating === undefined ? (
        <Button
          variant="plain"
          size="sm"
          onPress={() => router.push({ pathname: '/taste/[method]', params: { method: e.method.id, time: String(e.seconds) } })}
          style={{ marginTop: 18 }}>
          Rate
        </Button>
      ) : null}
    </View>
  );
}
