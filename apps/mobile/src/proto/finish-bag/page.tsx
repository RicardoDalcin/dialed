// PROTO:finish-bag — a copy of the bag page for the three finishing versions. Delete with src/proto.
import {
  Card,
  HeroButton,
  Icon,
  IconButton,
  Surface,
  Tag,
  Text,
  Texture,
  layout,
  radii,
} from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GrindChart } from '@/components/grind-chart';
import { bagState, bagStateLabel, bagStateTone, daysOffRoast, grams, recipe } from '@/data/format';
import { bestBrew, methodById, type Bag } from '@/data/sample';

import { useBagPageSlots } from '../bag-page-slots';

const HERO = 330;
/** How far the sheet overlaps the hero. */
const OVERLAP = 40;

export type PageProps = {
  bag: Bag;
  onBack: () => void;
  /** Under the tags, before the best brew. */
  lead?: ReactNode;
  /** After the last card. */
  end?: ReactNode;
  /** Leave out the "142 g left" tag, for a version that shows it larger. */
  hideLeft?: boolean;
  /** Room at the bottom for the variant picker. */
  bottom: number;
};

/** The bag page as it is in src/screens/bag.tsx, with two slots for the finishing part. */
export function BagPage({ bag, onBack, lead, end, hideLeft, bottom }: PageProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const slots = useBagPageSlots();
  const state = bagState(bag);
  const best = bestBrew(bag);
  const usual = methodById(bag.usual);
  const chartBrews = bag.brews.filter((b) => b.method === bag.usual);
  const bestMethod = best ? methodById(best.method) : undefined;
  const facts: [string, string][] = [];
  for (const [label, value] of [
    ['From', bag.facts.producer],
    ['Variety', bag.facts.variety],
    ['Process', bag.facts.process],
    ['Grown at', bag.facts.altitude],
  ] as const) {
    if (value) facts.push([label, value]);
  }

  const share = () =>
    Share.share({ message: `${bag.name} from ${bag.roaster}. ${best ? `Best so far: grind ${best.grind}, ${best.taste}.` : ''}` }).catch(
      () => {},
    );

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: bottom }}>
        {/* The hero runs to the top edge, and further up, so pulling down past the top shows more checker, not a gap. */}
        <Surface tone="orange" style={{ height: HERO + insets.top }}>
          <View style={{ position: 'absolute', top: -400, left: 0, right: 0, bottom: 0 }}>
            <Texture id="p-bag-hero" />
          </View>
          <View
            style={{
              marginTop: insets.top + 6,
              paddingHorizontal: layout.gutter,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <IconButton icon="back" label="Back" variant="primary" onPress={onBack} />
            {slots.actions ? slots.actions(bag) : <IconButton icon="share" label="Share bag" variant="primary" onPress={share} />}
          </View>
        </Surface>

        {/* The cream sheet overlaps the hero with rounded top corners. */}
        <Surface
          tone="cream"
          style={{
            marginTop: -OVERLAP,
            paddingTop: 24,
            paddingHorizontal: layout.gutter,
            borderTopLeftRadius: radii.sheet,
            borderTopRightRadius: radii.sheet,
          }}>
          <Text variant="meta">{[bag.roaster, bag.origin].filter(Boolean).join(' · ')}</Text>
          <Text variant="title" color="strong" role="heading" style={{ marginTop: 4 }}>
            {bag.name}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
            <Tag tone={bagStateTone[state]}>{bagStateLabel[state]}</Tag>
            <Tag>{`${daysOffRoast(bag)} days off roast`}</Tag>
            {hideLeft ? null : <Tag tone={state === 'low' ? 'attention' : 'neutral'}>{`${grams(bag.left)} left`}</Tag>}
          </View>

          {slots.lead?.(bag)}
          {lead}

          {best && bestMethod ? (
            <Card style={{ marginTop: 22, gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Icon name={bestMethod.kind} size={20} />
                <Text variant="label" color="accent">
                  Best brew · No. {best.n}
                </Text>
              </View>
              <Text variant="bodyLarge">
                {grams(bestMethod.dose)} on the {bestMethod.name} at grind {best.grind}, {best.temp}{' '}°C. You called it{' '}
                {best.taste}.
              </Text>
              <HeroButton
                title="Brew this again"
                detail={`${recipe(bestMethod)} · grind ${best.grind}`}
                icon="play"
                onPress={() => router.push({ pathname: '/brew/[method]', params: { method: bestMethod.id } })}
                style={{ marginTop: 8 }}
              />
            </Card>
          ) : (
            <Card style={{ marginTop: 22, gap: 8 }}>
              <Text variant="bodyLarge">No brews with this bag yet. Your first one sets the bar.</Text>
              {usual ? (
                <HeroButton
                  title={`Start ${usual.name}`}
                  detail={`${recipe(usual)} · grind ${usual.grind}`}
                  icon={usual.kind}
                  onPress={() => router.push({ pathname: '/brew/[method]', params: { method: usual.id } })}
                  style={{ marginTop: 8 }}
                />
              ) : null}
            </Card>
          )}

          <Card style={{ marginTop: layout.gap, gap: 12 }}>
            <Text variant="label" role="heading">
              How grind changed things
            </Text>
            <GrindChart brews={chartBrews} best={best && best.method === bag.usual ? best : undefined} />
            {chartBrews.length >= 3 && best ? <GrindNote bag={bag} grind={best.grind} /> : null}
          </Card>

          {bag.notes.length || facts.length ? (
            <Card style={{ marginTop: layout.gap, gap: 14 }}>
              <Text variant="label" role="heading">
                About this coffee
              </Text>
              {bag.notes.length ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {bag.notes.map((n) => (
                    <Tag key={n}>{n}</Tag>
                  ))}
                </View>
              ) : null}
              {facts.length ? (
                <View style={{ gap: 10 }}>
                  {facts.map(([k, v]) => (
                    <View key={k} style={{ flexDirection: 'row', gap: 10 }}>
                      <Text variant="meta" style={{ width: 84 }}>
                        {k}
                      </Text>
                      <Text variant="body" color="strong" style={{ flex: 1 }}>
                        {v}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : null}
            </Card>
          ) : null}

          {end}
          {slots.after?.(bag)}
        </Surface>
      </ScrollView>
    </Surface>
  );
}

/** One sentence read off the brews: where the sweet spot is, and what went wrong finer. */
function GrindNote({ bag, grind }: { bag: Bag; grind: number }) {
  const bitter = bag.brews.filter((b) => b.method === bag.usual && b.grind < grind && /bitter/.test(b.taste));
  const finer = bitter.length ? ` Finer than ${Math.max(...bitter.map((b) => b.grind)) + 1} turned bitter.` : '';
  return (
    <Text variant="body" color="muted">
      Around {grind} seems to be the sweet spot.{finer}
    </Text>
  );
}
