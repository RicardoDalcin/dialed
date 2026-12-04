// PROTO:finished-bag — Beans while three ways to look back at a finished bag are compared.
// The open bags are a copy of src/screens/beans.tsx; only Finished differs. Delete with src/proto.
import {
  Button,
  Icon,
  IconButton,
  PressableScale,
  Surface,
  Tag,
  Text,
  Texture,
  color,
  dockClearance,
  layout,
  radii,
  space,
  tones,
} from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { shortDate, useFinishedBags, type FinishedBag } from '@/data/beans';
import { bagState, bagStateLabel, bagStateTone, daysOffRoast, grams, sortBags } from '@/data/format';
import { methodById, useOpenBags, type Bag } from '@/data/sample';

import { Picker, useVariant } from '../picker';
import { againTag, bestLine, lasted, score, useFinishedNav } from './shared';

const names = ['Faded page', 'Keep the row', 'Compare'] as const;

const brewsLeft = (b: Bag) => Math.floor(b.left / (methodById(b.usual)?.dose ?? 15));
const brewsLeftLabel = (b: Bag) => {
  const n = brewsLeft(b);
  return n === 0 ? 'less than a brew' : n === 1 ? 'one brew' : `about ${n} brews`;
};

function Page({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 56,
          paddingBottom: insets.bottom + dockClearance + layout.section,
          paddingHorizontal: layout.gutter,
          gap: layout.section,
        }}>
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <Text variant="display" role="heading">
              {title}
            </Text>
            <IconButton icon="plus" label="Add a bag" variant="primary" onPress={() => router.push('/bag/new')} />
          </View>
          <Text variant="bodyLarge" color="muted">
            {lead}
          </Text>
        </View>
        {children}
      </ScrollView>
    </Surface>
  );
}

function Level({ bag }: { bag: Bag }) {
  const t = tones[bag.tone];
  return (
    <View
      role="progressbar"
      aria-label={`${grams(bag.left)} of ${grams(bag.weight)} left`}
      aria-valuenow={bag.left}
      aria-valuemax={bag.weight}
      style={{ height: 6, borderRadius: 3, backgroundColor: t.overlay, overflow: 'hidden' }}>
      <View style={{ width: `${(bag.left / bag.weight) * 100}%`, height: '100%', borderRadius: 3, backgroundColor: t.text }} />
    </View>
  );
}

function Swatch({ bag, size = 36 }: { bag: { tone: FinishedBag['tone']; texture: FinishedBag['texture'] }; size?: number }) {
  return (
    <Surface tone={bag.tone} style={{ width: size, height: size, borderRadius: radii.sm, overflow: 'hidden' }} aria-hidden>
      <Texture id={bag.texture} />
    </Surface>
  );
}

/** The row as Beans has it today, with what sits on its right and what opens under it left to each version. */
function RowHead({ bag: b, open, right }: { bag: FinishedBag; open: boolean; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <Swatch bag={b} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong" numberOfLines={open ? undefined : 2}>
          {b.name}
        </Text>
        <Text variant="caption" tabular numberOfLines={2}>
          {b.roaster} · finished {shortDate(b.finished)}
        </Text>
      </View>
      {right ?? (
        <Text variant="label" tabular color={b.average ? 'strong' : 'muted'}>
          {b.average ? `★ ${score(b.average)}` : 'Not brewed'}
        </Text>
      )}
    </View>
  );
}

/** Faded page: the row opens the bag's own page. */
function PageRow({ bag: b }: { bag: FinishedBag }) {
  const nav = useFinishedNav();
  return (
    <PressableScale role="button" aria-label={`${b.name}, open its page`} onPress={() => nav.open(b)} style={{ paddingVertical: 12 }}>
      <RowHead
        bag={b}
        open={false}
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1] }}>
            <Text variant="label" tabular color={b.average ? 'strong' : 'muted'}>
              {b.average ? `★ ${score(b.average)}` : 'Not brewed'}
            </Text>
            <Icon name="chevron" size={20} color={color.inactive} />
          </View>
        }
      />
    </PressableScale>
  );
}

/** Keep the row: it still opens in place, now with the best brew and Add it again. */
function ExpandRow({ bag: b }: { bag: FinishedBag }) {
  const [open, setOpen] = useState(false);
  const nav = useFinishedNav();
  const best = bestLine(b);
  return (
    <View style={{ paddingVertical: 12, gap: space[3] }}>
      <PressableScale role="button" aria-expanded={open} onPress={() => setOpen(!open)}>
        <RowHead bag={b} open={open} />
      </PressableScale>
      {open ? (
        <View style={{ marginLeft: 48, gap: space[3] }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {b.again ? <Tag tone={againTag[b.again].tone}>{againTag[b.again].label}</Tag> : null}
            <Tag>{`${b.brews} brews in ${lasted(b)} days`}</Tag>
          </View>
          <Text variant="body" color="muted">
            {b.origin}. {best ? `Best: ${best}` : 'Never brewed.'}
            {b.note ? ` “${b.note}”` : ''}
          </Text>
          <Button size="sm" icon="plus" onPress={() => nav.again(b)} style={{ alignSelf: 'flex-start' }}>
            Add it again
          </Button>
        </View>
      ) : null}
    </View>
  );
}

function FinishedRows({ variant }: { variant: 0 | 1 }) {
  const finishedBags = useFinishedBags();
  return (
    <View>
      <Text variant="label" role="heading" style={{ marginBottom: 4 }}>
        Finished
      </Text>
      {finishedBags.map((b, i) => (
        <View key={b.id}>
          {i ? <View style={{ height: 1, marginLeft: 48, backgroundColor: color.divider }} /> : null}
          {variant === 0 ? <PageRow bag={b} /> : <ExpandRow bag={b} />}
        </View>
      ))}
    </View>
  );
}

type Column = {
  id: string;
  short: string;
  tone: FinishedBag['tone'];
  texture: FinishedBag['texture'];
  average?: number;
  brews: number;
  /** "Open", "Again", "Maybe", "Not again", or when it was finished. */
  status: string;
  finished?: FinishedBag;
};

/** Compare: finished bags grouped by roaster, side by side with what's open from them. */
function ByRoaster() {
  const finishedBags = useFinishedBags();
  const openBags = useOpenBags();
  const router = useRouter();
  const nav = useFinishedNav();
  const groups = new Map<string, Column[]>();
  for (const b of finishedBags) {
    const cols = groups.get(b.roaster) ?? [];
    cols.push({
      id: b.id,
      short: b.short ?? b.name,
      tone: b.tone,
      texture: b.texture,
      average: b.average,
      brews: b.brews,
      status: b.again ? againTag[b.again].label : `Finished ${shortDate(b.finished)}`,
      finished: b,
    });
    groups.set(b.roaster, cols);
  }
  // Open bags join a roaster that has finished ones, first, so today's bag sits beside its history.
  for (const b of openBags) {
    const cols = groups.get(b.roaster);
    if (!cols) continue;
    const avg = b.brews.length ? Math.round((b.brews.reduce((s, x) => s + x.rating, 0) / b.brews.length) * 10) / 10 : undefined;
    cols.unshift({ id: b.id, short: b.short, tone: b.tone, texture: b.texture, average: avg, brews: b.brews.length, status: 'Open now' });
  }
  // The roasters you've bought from most first.
  const sorted = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);

  return (
    <View style={{ gap: layout.gap }}>
      <Text variant="label" role="heading" style={{ marginBottom: 4 }}>
        Finished, by roaster
      </Text>
      {sorted.map(([roaster, cols]) => {
        const rated = cols.filter((c) => c.average !== undefined);
        const best = rated.reduce<Column | undefined>((x, c) => (!x || (c.average ?? 0) > (x.average ?? 0) ? c : x), undefined);
        return (
          <Surface key={roaster} tone="soft" style={{ borderRadius: radii.xl, paddingVertical: layout.cardPadding, gap: space[3] }}>
            <View style={{ paddingHorizontal: layout.cardPadding, gap: space[0.5] }}>
              <Text variant="bodyLarge" color="strong">
                {roaster}
              </Text>
              <Text variant="meta">
                {cols.length} bag{cols.length === 1 ? '' : 's'}
                {best && cols.length > 1 ? ` · best was the ${best.short}` : ''}
              </Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: layout.cardPadding, gap: layout.gap }}>
              {cols.map((c) => (
                <PressableScale
                  key={c.id}
                  role="button"
                  aria-label={`${c.short}, ${c.status}`}
                  onPress={() => (c.finished ? nav.open(c.finished) : router.push({ pathname: '/bag/[id]', params: { id: c.id } }))}
                  style={{ width: 132, gap: space[2] }}>
                  <Surface tone={c.tone} style={{ height: 64, borderRadius: radii.md, overflow: 'hidden', padding: space[2], justifyContent: 'flex-end' }}>
                    <Texture id={c.texture} />
                    {c.average !== undefined ? (
                      <Text variant="label" tabular>
                        ★ {score(c.average)}
                      </Text>
                    ) : null}
                  </Surface>
                  <View style={{ gap: space[0.5] }}>
                    <Text variant="body" color="strong" numberOfLines={2}>
                      {c.short}
                    </Text>
                    <Text variant="caption" tabular>
                      {c.brews ? `${c.brews} brews` : 'Not brewed'}
                    </Text>
                    <Text variant="caption" color={c.status === 'Open now' ? 'accent' : 'muted'} numberOfLines={2}>
                      {c.status}
                    </Text>
                  </View>
                </PressableScale>
              ))}
            </ScrollView>
          </Surface>
        );
      })}
    </View>
  );
}

export default function FinishedBagProto() {
  const insets = useSafeAreaInsets();
  const v = useVariant('finished-bag');
  const router = useRouter();
  const openBags = useOpenBags();
  const bags = sortBags(openBags);
  const finishedBags = useFinishedBags();
  const open = (b: Bag) => router.push({ pathname: '/bag/[id]', params: { id: b.id } });
  return (
    <View style={{ flex: 1 }}>
      <Page title="Beans" lead={`${openBags.length} open, ${finishedBags.length} finished.`}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: layout.gap }}>
          {bags.map((b) => {
            const s = bagState(b);
            return (
              <PressableScale
                key={b.id}
                role="button"
                aria-label={`${b.name}, ${bagStateLabel[s]}, ${grams(b.left)} left`}
                onPress={() => open(b)}
                style={{ width: '48.5%', flexGrow: 1, maxWidth: '100%' }}>
                <Surface tone={b.tone} style={{ borderRadius: radii.lg, overflow: 'hidden', padding: 14, minHeight: 220, justifyContent: 'space-between', gap: 12 }}>
                  <Texture id={b.texture} />
                  <View style={{ gap: 6 }}>
                    <Tag tone={bagStateTone[s]}>{bagStateLabel[s]}</Tag>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
                      <Text variant="figure">{daysOffRoast(b)}</Text>
                      <Text variant="caption">days</Text>
                    </View>
                  </View>
                  <View style={{ gap: 6 }}>
                    <Text variant="bodyLarge" color="strong" numberOfLines={2}>
                      {b.short}
                    </Text>
                    <Text variant="caption" numberOfLines={1}>
                      {b.roaster}
                    </Text>
                    <Level bag={b} />
                    <Text variant="caption" tabular>
                      {grams(b.left)} · {brewsLeftLabel(b)}
                    </Text>
                  </View>
                </Surface>
              </PressableScale>
            );
          })}
        </View>
        {v === 2 ? <ByRoaster /> : <FinishedRows variant={v === 0 ? 0 : 1} />}
      </Page>
      {/* Top: the tab dock has the bottom. */}
      <Picker id="finished-bag" names={names} top={insets.top + space[2]} />
    </View>
  );
}
