// One brew from the Log, as facts: a grid of numbers, then taste, note and bag.
import {
  Button,
  Card,
  Chip,
  HeroButton,
  Icon,
  IconButton,
  PageHeader,
  PressableScale,
  Surface,
  Tag,
  Text,
  Texture,
  color,
  formatClock,
  layout,
  radii,
  space,
  tones,
  usePageHeader,
} from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { grams, recipe } from '@/data/format';
import { entryById, linkBag, score, time, type Entry } from '@/data/journal';
import { brewLength, useOpenBags, type Bag, type Method } from '@/data/sample';
import { home } from '@/navigation';

const DAY = 24 * 60 * 60 * 1000;
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "Saturday 28 November". */
const longDay = (d: Date) => `${weekdays[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]}`;

/** "1:16.7", or "1:2" for espresso. */
function ratio(m: Method) {
  const r = m.water / m.dose;
  return `1:${Number.isInteger(r) ? r : r.toFixed(1)}`;
}

export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const entry = entryById(id ?? '');
  const back = () => (router.canGoBack() ? router.back() : router.replace(home));
  if (!entry) return <NotFound onBack={back} />;
  return <Brew key={entry.id} entry={entry} onBack={back} />;
}

function Brew({ entry: e, onBack }: { entry: Entry; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const router = useRouter();
  const [bag, setBag] = useState<Bag | undefined>(e.bag);
  const m = e.method;
  const over = e.seconds - brewLength(m);

  const again = () => router.push({ pathname: '/brew/[method]', params: { method: m.id } });
  const rate = () => router.push({ pathname: '/taste/[method]', params: { method: m.id, time: String(e.seconds) } });
  const openBag = (b: Bag) => router.push({ pathname: '/bag/[id]', params: { id: b.id } });

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        {...scrollProps}
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingHorizontal: layout.gutter,
          paddingBottom: insets.bottom + layout.section,
          gap: layout.section,
        }}>

        <View style={{ gap: space[1.5] }}>
          <Text variant="meta" tabular>
            {longDay(e.at)} · {time(e.at)}
          </Text>
          <Text variant="title" color="strong" role="heading" numberOfLines={2}>
            {bag?.short ?? 'No bag yet'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2], marginTop: space[1] }}>
            <MethodDisc method={m} />
            <Text variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
              {m.name}
            </Text>
          </View>
        </View>

        <View style={{ gap: layout.gap }}>
          <View style={{ flexDirection: 'row', gap: layout.gap }}>
            <Fact label="Dose" value={grams(m.dose)} />
            <Fact label={m.kind === 'espresso' ? 'Yield' : 'Water'} value={grams(m.water)} />
            <Fact label="Ratio" value={ratio(m)} />
          </View>
          <View style={{ flexDirection: 'row', gap: layout.gap }}>
            <Fact label="Grind" value={String(e.grind)} detail={e.grind === m.grind ? 'usual' : `usual ${m.grind}`} />
            <Fact
              label="Time"
              value={formatClock(e.seconds)}
              detail={Math.abs(over) < 5 ? 'on plan' : `${formatClock(Math.abs(over))} ${over > 0 ? 'over' : 'under'}`}
            />
            <Fact
              label="Rating"
              value={
                e.rating !== undefined ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[0.5] }} aria-label={`${score(e.rating)} stars`}>
                    <Icon name="star" size={20} color={color.accent} />
                    <Text variant="bodyLarge" color="strong" tabular>
                      {score(e.rating)}
                    </Text>
                  </View>
                ) : (
                  <Text variant="bodyLarge" color="muted">
                    None
                  </Text>
                )
              }
            />
          </View>
        </View>

        <Card style={{ gap: space[3] }}>
          <Text variant="label" role="heading">
            Taste
          </Text>
          {e.acidity && e.body ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[1.5] }}>
              <Tag tone={e.acidity === 'Balanced' ? 'positive' : 'neutral'}>{e.acidity}</Tag>
              <Tag tone={e.body === 'Right' ? 'positive' : 'neutral'}>{e.body === 'Right' ? 'Body right' : `${e.body} body`}</Tag>
            </View>
          ) : (
            <>
              <Text variant="body" color="muted">
                Not rated yet. It’s easier while you still remember the cup.
              </Text>
              <Button onPress={rate} style={{ alignSelf: 'flex-start' }}>
                Rate it
              </Button>
            </>
          )}
          {e.note ? <Text variant="body">{e.note}</Text> : null}
        </Card>

        {bag ? (
          <PressableScale role="button" aria-label={`Open ${bag.name}`} onPress={() => openBag(bag)}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <Surface tone={bag.tone} style={{ width: layout.hit, height: layout.hit, borderRadius: radii.sm, overflow: 'hidden' }}>
                <Texture id={bag.texture} />
              </Surface>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="body" color="strong" numberOfLines={2}>
                  {bag.name}
                </Text>
                <Text variant="caption" tabular numberOfLines={1}>
                  {bag.roaster} · {Math.max(0, Math.floor((e.at.getTime() - bag.roasted.getTime()) / DAY))} days off roast then
                </Text>
              </View>
              <Icon name="chevron" size={20} />
            </Card>
          </PressableScale>
        ) : (
          <Card>
            <LinkBag
              onLink={(b) => {
                linkBag(e, b);
                setBag(b);
              }}
            />
          </Card>
        )}

        <HeroButton title="Brew this again" detail={`${recipe(m)} · grind ${e.grind}`} icon="play" onPress={again} />
      </Animated.ScrollView>
      <PageHeader
        title="Brew"
        scrollY={scrollY}
        top={top}
        titleAt={80}
        actionsAt={0}
        leading={<IconButton icon="back" label="Back" onPress={onBack} glass />}
      />
    </Surface>
  );
}

function Fact({ label, value, detail }: { label: string; value: ReactNode; detail?: string }) {
  return (
    <Card style={{ flex: 1, minWidth: 0, borderRadius: radii.md, paddingHorizontal: 14, paddingVertical: space[3], gap: space[0.5] }}>
      <Text variant="caption">{label}</Text>
      {typeof value === 'string' ? (
        <Text variant="bodyLarge" color="strong" tabular numberOfLines={1}>
          {value}
        </Text>
      ) : (
        value
      )}
      {detail ? (
        <Text variant="caption" tabular numberOfLines={1}>
          {detail}
        </Text>
      ) : null}
    </Card>
  );
}

/** The method's icon in a disc of its own color. */
function MethodDisc({ method }: { method: Method }) {
  return (
    <Surface tone={method.tone} style={{ width: 28, height: 28, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={method.kind} size={20} color={tones[method.tone].text} />
    </Surface>
  );
}

/** For a brew that was never linked: pick the bag right here. */
function LinkBag({ onLink }: { onLink: (b: Bag) => void }) {
  const bags = useOpenBags();
  return (
    <View style={{ gap: space[2.5] }}>
      <Text variant="bodyLarge">Which bag was that?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
        {bags.map((b) => (
          <Chip key={b.id} onPress={() => onLink(b)}>
            {b.short}
          </Chip>
        ))}
      </View>
    </View>
  );
}

function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <Surface tone="cream" style={{ flex: 1, padding: layout.gutter, paddingTop: 120, gap: space[4] }}>
      <Text variant="title" role="heading">
        That brew isn’t in your log any more.
      </Text>
      <Button onPress={onBack} style={{ alignSelf: 'flex-start' }}>
        Back
      </Button>
    </Surface>
  );
}
