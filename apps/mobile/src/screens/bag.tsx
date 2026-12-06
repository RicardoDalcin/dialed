import {
  Button,
  Card,
  HeroButton,
  Icon,
  IconButton,
  PageHeader,
  Surface,
  Tag,
  Text,
  Texture,
  layout,
  radii,
  space,
  usePageHeader,
} from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Share, View } from 'react-native';
import Animated, { useAnimatedRef, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { home } from '@/navigation';

import { FinishNudge, reflow, type FinishStep } from '@/components/finish-nudge';
import { GrindChart } from '@/components/grind-chart';
import { SameCoffeeHistory } from '@/components/same-coffee-history';
import { doseOf } from '@/data/beans';
import { frozenLine, toggleFrozen } from '@/data/edit-bag';
import { bagState, bagStateLabel, bagStateTone, daysOffRoast, grams, recipe } from '@/data/format';
import { bestBrew, methodById, useBag, type Bag } from '@/data/sample';

const HERO = 330;
/** How far the sheet overlaps the hero. */
const OVERLAP = 40;

export default function BagScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const live = useBag(id ?? '');
  // The last open version of the bag, so the page keeps showing it (with Undo) once it's finished.
  const [last, setLast] = useState(live);
  if (live && live !== last) setLast(live);
  const bag = live ?? last;
  const back = () => (router.canGoBack() ? router.back() : router.replace(home));

  if (!bag) {
    return (
      <Surface tone="cream" style={{ flex: 1, padding: layout.gutter, paddingTop: 120, gap: 16 }}>
        <Text variant="title" role="heading">
          That bag isn’t open any more.
        </Text>
        <Button onPress={back} style={{ alignSelf: 'flex-start' }}>
          Back to Home
        </Button>
      </Surface>
    );
  }
  return <BagDetail key={bag.id} bag={bag} onBack={back} />;
}

function BagDetail({ bag, onBack }: { bag: Bag; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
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

  // Finishing: under one brew left the page asks at the top; otherwise only at the end, once asked to.
  const low = bag.left < doseOf(bag);
  const [early, setEarly] = useState(false);
  const [step, setStep] = useState<FinishStep>('ask');
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const { scrollY, top, scrollProps } = usePageHeader();
  const reduce = useReducedMotion();
  // The early card sits at the very end, below the fold: bring it and its buttons up to the thumb
  // as soon as it appears or changes step, instead of making you scroll for them.
  const reveal = () => {
    if (!low) requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: !reduce }));
  };
  const nudge = (
    <FinishNudge bag={bag} early={!low} step={step} setStep={setStep} onDismiss={() => setEarly(false)} onSized={reveal} />
  );

  const share = () =>
    Share.share({ message: `${bag.name} from ${bag.roaster}. ${best ? `Best so far: grind ${best.grind}, ${best.taste}.` : ''}` }).catch(
      () => {},
    );

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView ref={scroll} {...scrollProps} contentContainerStyle={{ paddingBottom: insets.bottom + layout.section }}>
        {/* The hero runs to the top edge, and further up, so pulling down past the top shows more checker, not a gap. */}
        <Surface tone="orange" style={{ height: HERO + insets.top }}>
          <View style={{ position: 'absolute', top: -400, left: 0, right: 0, bottom: 0 }}>
            <Texture id="p-bag-hero" />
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
            <Tag tone={state === 'low' ? 'attention' : 'neutral'}>{`${grams(bag.left)} left`}</Tag>
          </View>

          {bag.frozen ? (
            <Card style={{ marginTop: 22, gap: space[3] }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1.5] }}>
                <Icon name="frozen" size={20} />
                <Text variant="label" color="accent">
                  Frozen
                </Text>
              </View>
              <Text variant="bodyLarge">{frozenLine(bag)}</Text>
              <Text variant="body" color="muted">
                Let it come to room temperature in the closed bag before you open it.
              </Text>
              <Button onPress={() => toggleFrozen(bag)} style={{ alignSelf: 'flex-start' }}>
                Take it out
              </Button>
            </Card>
          ) : null}

          <SameCoffeeHistory bag={bag} />

          {low ? nudge : null}

          {/* Everything under the finishing card moves with it as it grows or shrinks. */}
          <Animated.View layout={reflow}>
            {best && bestMethod ? (
              <Card style={{ marginTop: 22, gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name={bestMethod.kind} size={20} />
                  <Text variant="label" color="accent">
                    Best brew · No. {best.n}
                  </Text>
                </View>
                <Text variant="bodyLarge">
                  {grams(bestMethod.dose)} on the {bestMethod.name} at grind {best.grind}, {best.temp}{' '}°C. You called it{' '}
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

            {low ? null : early || step === 'done' ? (
              nudge
            ) : (
              <Button variant="plain" onPress={() => setEarly(true)} style={{ alignSelf: 'center', marginTop: layout.section }}>
                Finished it early?
              </Button>
            )}
          </Animated.View>
        </Surface>
      </Animated.ScrollView>
      {/* Blur behind the buttons as the sheet scrolls under; no small title, the hero is the bag. The buttons are
          drawn for the orange hero: cream, floating so they still show on the cream sheet. */}
      <PageHeader
        scrollY={scrollY}
        top={top}
        actionsAt={0}
        blurAt={HERO - OVERLAP - 56}
        leading={
          <Surface tone="orange" style={{ backgroundColor: 'transparent' }}>
            <IconButton icon="back" label="Back" variant="primary" onPress={onBack} glass floating />
          </Surface>
        }
        actions={
          <Surface tone="orange" style={{ backgroundColor: 'transparent' }}>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <IconButton icon="share" label="Share bag" variant="primary" onPress={share} glass floating />
              <IconButton
                icon="edit"
                label="Edit bag"
                variant="primary"
                onPress={() => router.push({ pathname: '/bag/edit/[id]', params: { id: bag.id } })}
                glass
                floating
              />
            </View>
          </Surface>
        }
      />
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
