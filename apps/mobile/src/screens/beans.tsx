import { Icon, IconButton, PageHeader, PressableScale, Surface, Tag, Text, Texture, color, dockClearance, layout, radii, tones, usePageHeader } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabScrollToTop } from '@/hooks/use-tab-scroll-to-top';
import { score, shortDate, useFinishedBags, type FinishedBag } from '@/data/beans';
import { bagState, bagStateLabel, bagStateTone, daysOffRoast, grams, sortBags } from '@/data/format';
import { methodById, useOpenBags, type Bag } from '@/data/sample';

const brewsLeft = (b: Bag) => Math.floor(b.left / (methodById(b.usual)?.dose ?? 15));
const brewsLeftLabel = (b: Bag) => {
  const n = brewsLeft(b);
  return n === 0 ? 'less than a brew' : n === 1 ? 'one brew' : `about ${n} brews`;
};

function Page({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const scrollRef = useTabScrollToTop();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        ref={scrollRef}
        {...scrollProps}
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingBottom: insets.bottom + dockClearance + layout.section,
          paddingHorizontal: layout.gutter,
          gap: layout.section,
        }}>
        <View style={{ gap: 4 }}>
          <Text variant="display" role="heading">
            {title}
          </Text>
          <Text variant="bodyLarge" color="muted">
            {lead}
          </Text>
        </View>
        {children}
      </Animated.ScrollView>
      <PageHeader
        title={title}
        scrollY={scrollY}
        top={top}
        actions={<IconButton icon="plus" label="Add a bag" variant="primary" onPress={() => router.push('/bag/new')} glass />}
      />
    </Surface>
  );
}

function useOpenBag() {
  const router = useRouter();
  return (b: Bag) => router.push({ pathname: '/bag/[id]', params: { id: b.id } });
}

/** How much is left, as a level in the bag's own tone. */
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

/** A finished bag, opening its own page. */
function FinishedRow({ bag: b }: { bag: FinishedBag }) {
  const router = useRouter();
  return (
    <PressableScale
      role="button"
      aria-label={`${b.name}, open its page`}
      onPress={() => router.push({ pathname: '/bag/past/[id]', params: { id: b.id } })}
      style={{ paddingVertical: 12 }}>
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
        <Surface tone={b.tone} style={{ width: 36, height: 36, borderRadius: radii.sm, overflow: 'hidden' }}>
          <Texture id={b.texture} />
        </Surface>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text variant="body" color="strong" numberOfLines={2}>
            {b.name}
          </Text>
          <Text variant="caption" tabular numberOfLines={2}>
            {b.roaster} · finished {shortDate(b.finished)}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Text variant="label" tabular color={b.average ? 'strong' : 'muted'}>
            {b.average ? `★ ${score(b.average)}` : 'Not brewed'}
          </Text>
          <Icon name="chevron" size={20} color={color.inactive} />
        </View>
      </View>
    </PressableScale>
  );
}

function FinishedList() {
  const finishedBags = useFinishedBags();
  return (
    <View>
      <Text variant="label" role="heading" style={{ marginBottom: 4 }}>
        Finished
      </Text>
      {finishedBags.map((b, i) => (
        <View key={b.id}>
          {i ? <View style={{ height: 1, marginLeft: 48, backgroundColor: color.divider }} /> : null}
          <FinishedRow bag={b} />
        </View>
      ))}
    </View>
  );
}

/**
 * The open bags, big, freshest-to-drink first, with how much is left; then the
 * finished ones, each opening its own page. Chosen over a freshness track and a by-roaster view; see
 * docs/design-direction.md.
 */
export default function BeansScreen() {
  const open = useOpenBag();
  const openBags = useOpenBags();
  const bags = sortBags(openBags);
  const finishedBags = useFinishedBags();
  return (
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
      <FinishedList />
    </Page>
  );
}

