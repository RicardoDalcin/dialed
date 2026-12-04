// PROTO:first-launch — "Brew first": no questions up front. One big Start on a starter recipe,
// a row to swap the brewer, and a promise that grinder and bag are asked after the first cup.
import { Button, Card, Chip, HeroButton, Surface, Text, Texture, layout, space } from '@dialed/native-ui';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brewers, brewerById, updateSetup, useSetup } from './catalog';
import { useLeave } from './shared';

export function BrewFirstVersion({ bottom }: { bottom: number }) {
  const insets = useSafeAreaInsets();
  const leave = useLeave();
  const setup = useSetup();
  // The last brewer you tapped is the one Start uses; V60 until then.
  const chosen = brewerById(setup.brewers.at(-1) ?? 'v60')!;

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 56,
          paddingHorizontal: layout.gutter,
          paddingBottom: bottom,
        }}>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 480 }}>
          <Texture id="c-home-bg" fade />
        </View>
        <Text variant="meta">Welcome to Dialed</Text>
        <Text variant="title" role="heading" style={{ marginTop: 6 }}>
          Let’s make a coffee first. The set-up can wait.
        </Text>
        <HeroButton
          title={`Start ${chosen.name}`}
          detail={`Starter recipe · ${chosen.starter}`}
          icon={chosen.icon}
          onPress={() => {
            updateSetup({ brewers: [chosen.id] });
            leave.brew(chosen.runs);
          }}
          style={{ marginTop: 22 }}
        />

        <View style={{ marginTop: layout.section, gap: 12 }}>
          <Text variant="label" role="heading">
            Not a {chosen.name}?
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -layout.gutter }}
            contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: 8 }}>
            {brewers.map((b) => (
              <Chip key={b.id} icon={b.icon} selected={b.id === chosen.id} onPress={() => updateSetup({ brewers: [b.id] })}>
                {b.name}
              </Chip>
            ))}
          </ScrollView>
        </View>

        <Card style={{ marginTop: layout.section, gap: 12 }}>
          <Text variant="label" color="accent">
            After this cup
          </Text>
          <Text variant="bodyLarge">I’ll ask which grinder you used and offer to scan the bag. Kettle, scale and the rest come up when they matter.</Text>
        </Card>

        <View style={{ marginTop: space[6], alignItems: 'center' }}>
          <Button variant="plain" onPress={leave.home}>
            Just look around
          </Button>
        </View>
      </ScrollView>
    </Surface>
  );
}
