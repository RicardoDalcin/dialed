// A finished bag's own page, from Beans' Finished list: quiet and read-only. How it went, its
// best brew, other bags of the same coffee, and Add it again (New bag, filled in from it).
import { Button, Card, Icon, IconButton, Surface, Tag, Text, Texture, layout, radii, space } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar } from '@/components/top-bar';
import { againTag, bestLine, finishedStory, shortDate, useFinishedBags, type FinishedBag } from '@/data/beans';
import { grams } from '@/data/format';
import { methodById } from '@/data/sample';

import { pastBags, pastStory, whenLine } from '@/data/same-coffee';

export default function PastBagPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const bag = useFinishedBags().find((b) => b.id === id);
  const router = useRouter();
  if (!bag) {
    return (
      <Surface tone="cream" style={{ flex: 1, padding: layout.gutter, paddingTop: 120, gap: space[4] }}>
        <Text variant="title" role="heading">
          That bag isn’t in Finished.
        </Text>
        <Button onPress={() => router.back()} style={{ alignSelf: 'flex-start' }}>
          Go back
        </Button>
      </Surface>
    );
  }
  return <Page bag={bag} />;
}

function Page({ bag }: { bag: FinishedBag }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const best = bestLine(bag);
  const m = bag.best ? methodById(bag.best.method) : undefined;
  const others = bag.coffee ? pastBags().filter((p) => p.coffee === bag.coffee && p.id !== bag.id) : [];

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + layout.section }}>
        {/* The tonal home checker instead of the bag's bold one: it's over, so it's quiet. */}
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 360 }}>
          <Texture id="c-home-bg" fade />
        </View>
        <View style={{ paddingTop: insets.top + 6, paddingHorizontal: layout.gutter, gap: layout.section }}>
          <View style={{ height: 44 }} />

          <View style={{ gap: space[3] }}>
            {/* Its own checker, small, so you know which bag it was. */}
            <Surface tone={bag.tone} style={{ width: 72, height: 72, borderRadius: radii.md, overflow: 'hidden' }} aria-hidden>
              <Texture id={bag.texture} />
            </Surface>
            <View style={{ gap: space[1] }}>
              <Text variant="meta">{[bag.roaster, bag.origin].filter(Boolean).join(' · ')}</Text>
              <Text variant="title" color="strong" role="heading">
                {bag.name}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Tag>{`Finished ${shortDate(bag.finished)}`}</Tag>
              {bag.weight ? <Tag>{grams(bag.weight)}</Tag> : null}
              {bag.again ? <Tag tone={againTag[bag.again].tone}>{againTag[bag.again].label}</Tag> : null}
            </View>
          </View>

          <Card style={{ gap: space[2] }}>
            <Text variant="label" role="heading">
              How it went
            </Text>
            <Text variant="bodyLarge">{finishedStory(bag)}</Text>
            {bag.note ? <Text variant="body" color="muted">You wrote “{bag.note}”</Text> : null}
          </Card>

          {best && bag.best ? (
            <Card style={{ gap: space[2] }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {m ? <Icon name={m.kind} size={20} /> : null}
                <Text variant="label" color="accent">
                  Best brew · No. {bag.best.n}
                </Text>
              </View>
              <Text variant="bodyLarge">{best}</Text>
              <Text variant="meta">A new bag of it starts from here.</Text>
            </Card>
          ) : null}

          {others.length ? (
            <Card style={{ gap: space[3] }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1.5] }}>
                <Icon name="link" size={20} />
                <Text variant="label" role="heading">
                  Other bags of it
                </Text>
              </View>
              {others.map((p) => (
                <View key={p.id} style={{ gap: space[0.5] }}>
                  <Text variant="body" color="strong">
                    {p.short}, {whenLine(p)}
                  </Text>
                  <Text variant="meta" tabular>
                    {pastStory(p)}
                  </Text>
                </View>
              ))}
            </Card>
          ) : null}

          <Button variant="primary" size="lg" icon="plus" onPress={() => router.push({ pathname: '/bag/new', params: { again: bag.id } })} style={{ alignSelf: 'stretch' }}>
            Add it again
          </Button>
        </View>
      </ScrollView>
      <TopBar>
        <IconButton icon="back" label="Back" onPress={() => router.back()} glass />
      </TopBar>
    </Surface>
  );
}
