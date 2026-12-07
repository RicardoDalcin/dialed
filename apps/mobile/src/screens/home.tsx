import {
  BagCard,
  Button,
  Card,
  Chip,
  HeroButton,
  IconButton,
  MethodTile,
  PageHeader,
  Surface,
  Text,
  Texture,
  dockClearance,
  formatClock,
  layout,
  usePageHeader,
} from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabScrollToTop } from '@/hooks/use-tab-scroll-to-top';
import {
  bagState,
  bagStateLabel,
  bagStateTone,
  daysOffRoast,
  grams,
  greeting,
  recipe,
  sortBags,
  timeOfDay,
} from '@/data/format';
import { brewLength, methods, unlinkedBrew, useOpenBags, type Bag, type Method } from '@/data/sample';

import { SavedToast } from '@/components/saved-toast';

const byId = (id: Method['id']) => methods.find((m) => m.id === id)!;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const sortedBags = sortBags(useOpenBags());
  const featured = sortedBags[0];
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const scrollRef = useTabScrollToTop();
  // Pulling down past the top (iOS bounce) moves the content but not the texture:
  // it shifts up by exactly the overscroll. Scrolling down, it scrolls away as usual.
  const pin = useAnimatedStyle(() => ({ transform: [{ translateY: Math.min(0, scrollY.get()) }] }));

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        ref={scrollRef}
        {...scrollProps}
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingBottom: insets.bottom + dockClearance + layout.section,
          paddingHorizontal: layout.gutter,
        }}>
        {/* Tonal checker behind the top of the screen, fading into the cream. */}
        <Animated.View
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 480 }, pin]}>
          <Texture id="c-home-bg" fade />
        </Animated.View>

        <Text variant="meta" style={{ marginTop: 18 }}>
          {greeting()}
        </Text>
        {featured ? <Lead bag={featured} /> : <EmptyLead />}

        <Section title="Or pick a method">
          <View style={{ gap: layout.gap }}>
            {[methods.slice(0, 2), methods.slice(2, 4)].map((row, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: layout.gap }}>
                {row.map((m) => (
                  <MethodTile
                    key={m.id}
                    tone={m.tone}
                    texture={m.texture}
                    icon={m.kind}
                    name={m.name}
                    detail={`${recipe(m)} · ${formatClock(brewLength(m))}`}
                    onPress={() => router.push({ pathname: '/brew/[method]', params: { method: m.id } })}
                    style={{ flex: 1 }}
                  />
                ))}
              </View>
            ))}
          </View>
        </Section>

        <WhichBag />

        <Section title="Open bags" action={{ label: 'All beans', onPress: () => router.navigate('/beans') }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={220 + layout.gap}
            decelerationRate="fast"
            style={{ marginHorizontal: -layout.gutter }}
            contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: layout.gap }}>
            {sortedBags.map((b) => {
              const state = bagState(b);
              return (
                <BagCard
                  key={b.id}
                  tone={b.tone}
                  texture={b.texture}
                  days={daysOffRoast(b)}
                  state={bagStateLabel[state]}
                  stateTone={bagStateTone[state]}
                  name={b.name}
                  detail={`${b.roaster} · ${grams(b.left)} left`}
                  onPress={() => router.push({ pathname: '/bag/[id]', params: { id: b.id } })}
                />
              );
            })}
          </ScrollView>
        </Section>
      </Animated.ScrollView>
      {/* The lead is Home's big title: the small one shows once it has gone under the bar. */}
      <PageHeader
        title="Home"
        scrollY={scrollY}
        top={top}
        titleAt={180}
        actionsAt={0}
        leading={<IconButton icon="person" label="Profile and settings" onPress={() => router.push('/settings')} glass />}
        actions={<IconButton icon="scan" label="Scan a bag" onPress={() => router.push({ pathname: '/bag/new', params: { scan: '1' } })} glass />}
      />
      <SavedToast />
    </Surface>
  );
}

function Lead({ bag }: { bag: Bag }) {
  const router = useRouter();
  const usual = byId(bag.usual);
  const days = daysOffRoast(bag);
  const state = bagState(bag);
  const sentence =
    state === 'peak'
      ? `Your ${bag.short} is ${days} days off roast, right in its window. Brew the usual?`
      : state === 'resting'
        ? `Your ${bag.short} is ${days} days off roast, still resting. It can take a gentle ${usual.name}.`
        : `You have ${grams(bag.left)} of ${bag.short} left. Enough for one more?`;

  return (
    <>
      <Text variant="title" role="heading" style={{ marginTop: 6 }}>
        {sentence}
      </Text>
      <HeroButton
        title={`Start ${usual.name}`}
        detail={`${recipe(usual)} · grind ${usual.grind}`}
        icon={usual.kind}
        onPress={() => router.push({ pathname: '/brew/[method]', params: { method: usual.id } })}
        style={{ marginTop: 22 }}
      />
    </>
  );
}

function EmptyLead() {
  const router = useRouter();
  return (
    <>
      <Text variant="title" role="heading" style={{ marginTop: 6 }}>
        No open bags yet. Scan one and I’ll keep track of how fresh it is.
      </Text>
      <HeroButton
        title="Scan a bag"
        icon="scan"
        onPress={() => router.push({ pathname: '/bag/new', params: { scan: '1' } })}
        style={{ marginTop: 22 }}
      />
    </>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: { label: string; onPress: () => void };
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginTop: layout.section, gap: 12 }}>
      <View style={{ minHeight: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="label" role="heading">
          {title}
        </Text>
        {action ? (
          <Button variant="plain" size="sm" onPress={action.onPress}>
            {action.label}
          </Button>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Asks which bag an unlinked brew used. Answering logs it and leaves an Undo. */
function WhichBag() {
  // undefined: not answered; null: "Not sure".
  const [answer, setAnswer] = useState<Bag | null | undefined>(undefined);
  const method = byId(unlinkedBrew.method);
  const candidates = sortBags(useOpenBags()).slice(0, 2);

  return (
    <Card style={{ marginTop: layout.section, gap: 14 }}>
      {answer === undefined ? (
        <>
          <Text variant="bodyLarge">
            You brewed a {method.name} at {timeOfDay(unlinkedBrew.at)} but didn’t pick a bag. Was it one of these?
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {candidates.map((b) => (
              <Chip key={b.id} onPress={() => setAnswer(b)}>
                {b.short}
              </Chip>
            ))}
            <Chip onPress={() => setAnswer(null)}>Not sure</Chip>
          </View>
        </>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Text variant="bodyLarge" style={{ flex: 1 }} aria-live="polite">
            {answer ? `Logged it under ${answer.short}.` : 'Okay, it stays without a bag.'}
          </Text>
          <Button variant="plain" onPress={() => setAnswer(undefined)}>
            Undo
          </Button>
        </View>
      )}
    </Card>
  );
}
