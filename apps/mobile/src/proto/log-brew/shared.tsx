// PROTO:log-brew — the sheet and the state the three versions share. Delete with src/proto.
import { ChoiceGroup, EdgeFade, IconButton, StarRating, Text, layout, ratingWords, space, Surface } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Acidity, Body } from '@/data/advice';
import { grams } from '@/data/format';
import { entries } from '@/data/journal';
import { bagById, type Method } from '@/data/sample';
import { useKeyboardLift } from '@/hooks/use-keyboard-lift';

import { saveBrew, usualOf, type Recipe } from '../brew-loop/store';
import { Picker } from '../picker';
import { Stepper } from '../recipe/shared';

export const names = ['Form', 'Repeat', 'Ask'] as const;

export type When = 'now' | 'morning' | 'yesterday';
export const whenOptions = [
  { value: 'now', label: 'Now' },
  { value: 'morning', label: 'Earlier' },
  { value: 'yesterday', label: 'Yesterday' },
] as const;

export const acidityOptions = [
  { value: 'sour', label: 'Sour' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'bitter', label: 'Bitter' },
] as const;
export const bodyOptions = [
  { value: 'weak', label: 'Weak' },
  { value: 'right', label: 'Right' },
  { value: 'strong', label: 'Strong' },
] as const;

export type Draft = {
  method?: Method;
  bagId?: string;
  when: When;
  recipe?: Recipe;
  rating: number | null;
  acidity: Acidity | null;
  body: Body | null;
  note: string;
};

export const emptyDraft: Draft = { when: 'now', rating: null, acidity: null, body: null, note: '' };

export function useDraft() {
  const [d, setD] = useState<Draft>(emptyDraft);
  const set = (p: Partial<Draft>) =>
    setD((x) => {
      const next = { ...x, ...p };
      // A new method brings its standard recipe, so logging is mostly confirming.
      if (p.method && p.method !== x.method && !p.recipe) next.recipe = usualOf(p.method);
      return next;
    });
  return [d, set] as const;
}

function dateFor(w: When) {
  const d = new Date();
  // Earlier today: two hours back, or the start of the day.
  if (w === 'morning') d.setTime(Math.max(new Date(d).setHours(0, 5, 0, 0), d.getTime() - 2 * 60 * 60 * 1000));
  if (w === 'yesterday') {
    d.setDate(d.getDate() - 1);
    d.setHours(8, 15, 0, 0);
  }
  return d;
}

/** Saves through the brew loop (Journal, the bag's grams and its brews), backdated, and opens the brew's page. */
export function useLog() {
  const router = useRouter();
  return (d: Draft) => {
    if (!d.method || !d.bagId) return;
    const s = saveBrew({ method: d.method, bagId: d.bagId, recipe: d.recipe ?? usualOf(d.method), rating: d.rating, acidity: d.acidity, body: d.body, note: d.note });
    s.entry.at = dateFor(d.when);
    entries.sort((a, b) => b.at.getTime() - a.at.getTime());
    router.replace({ pathname: '/entry/[id]', params: { id: s.entry.id } });
  };
}

export function useClose() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/journal'));
}

/** "V60 with Pink Bourbon, 15 g · 250 g · grind 22, just now." */
export function summary(d: Draft) {
  const bag = d.bagId ? bagById(d.bagId) : undefined;
  if (!d.method) return '';
  const r = d.recipe ?? usualOf(d.method);
  return `${d.method.name}${bag ? ` with ${bag.short}` : ''} · ${grams(r.dose)} · ${grams(r.water)} · grind ${r.grind}`;
}

/** The form sheet: pinned close, the title as the first row, a floating footer, the picker above it. */
export function Sheet({ title, footer, children }: { title: string; footer: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const close = useClose();
  const headerTop = Platform.OS === 'ios' ? space[2] : insets.top;
  const [footerH, setFooterH] = useState(60 + space[2] + Math.max(insets.bottom, space[3]));
  const [keyboardRef, lift] = useKeyboardLift();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <View ref={keyboardRef} style={{ flex: 1, paddingBottom: lift }}>
        <View style={{ flex: 1 }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingTop: headerTop, paddingHorizontal: layout.gutter, paddingBottom: footerH + 28 + space[2] + layout.section, gap: layout.section }}>
            <View style={{ height: 56, alignItems: 'center', justifyContent: 'center', marginBottom: -layout.section }}>
              <Text variant="label" role="heading">
                {title}
              </Text>
            </View>
            {children}
          </ScrollView>
          <IconButton icon="close" label="Close without logging" floating onPress={close} style={{ position: 'absolute', top: headerTop + 6, left: layout.gutter }} />
          <EdgeFade edge="bottom" solid={footerH} />
          <View
            onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: layout.gutter, paddingTop: space[2], paddingBottom: lift ? space[3] : Math.max(insets.bottom, space[3]) }}>
            {footer}
          </View>
          {lift ? null : <Picker id="log-brew" names={names} bottom={footerH + space[1]} />}
        </View>
      </View>
    </Surface>
  );
}

export function Field({ label, children, error }: { label: string; children: ReactNode; error?: string }) {
  return (
    <View style={{ gap: 12 }}>
      <Text variant="label" role="heading">
        {label}
      </Text>
      {children}
      {error ? (
        <Text variant="meta" color="accent" aria-live="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** Dose, water (or yield) and grind, as steppers. */
export function RecipeSteppers({ method, recipe, onChange }: { method: Method; recipe: Recipe; onChange: (r: Recipe) => void }) {
  const shot = method.kind === 'espresso';
  return (
    <View>
      <Stepper label="Dose" value={recipe.dose} onChange={(dose) => onChange({ ...recipe, dose })} min={5} max={40} format={grams} />
      <Stepper label={shot ? 'Yield' : 'Water'} value={recipe.water} onChange={(water) => onChange({ ...recipe, water })} step={shot ? 2 : 10} min={10} max={1000} format={grams} detail={`1:${(recipe.water / recipe.dose).toFixed(1)}`} />
      <Stepper label="Grind" value={recipe.grind} onChange={(grind) => onChange({ ...recipe, grind })} min={0} max={50} />
    </View>
  );
}

/** Stars, then the two quick questions. All optional: a logged brew can be rated later. */
export function Taste({ d, set }: { d: Draft; set: (p: Partial<Draft>) => void }) {
  return (
    <View style={{ gap: space[4] }}>
      <View>
        <StarRating value={d.rating} onChange={(rating) => set({ rating })} label="How it tasted" />
        <Text variant="label" color="muted" style={{ marginTop: space[1] }}>
          {d.rating ? ratingWords[d.rating - 1] : 'Tap a star, or leave it for later'}
        </Text>
      </View>
      <ChoiceGroup options={acidityOptions} value={d.acidity} onChange={(acidity) => set({ acidity })} label="Acidity" />
      <ChoiceGroup options={bodyOptions} value={d.body} onChange={(body) => set({ body })} label="Body" />
    </View>
  );
}
