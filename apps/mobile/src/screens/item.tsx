// A kettle's or scale's own page: what it is, what it's used with, and taking it out of your gear.
'use no memo'; // Reads gear straight from the in-memory store; useGearVersion re-renders it, so no compiler memo.
import { Button, Card, Icon, IconButton, PageHeader, Surface, Text, color, layout, radii, space, usePageHeader } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionMenu } from '@/components/action-menu';
import { kit, noteRemoved, other, removeOther, useGearVersion, type OtherGear } from '@/data/gear';
import { methods } from '@/data/sample';

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  useGearVersion();
  const o = other.find((x) => x.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/gear'));

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        {...scrollProps}
        contentContainerStyle={{ paddingTop: contentTop, paddingHorizontal: layout.gutter, paddingBottom: insets.bottom + layout.section, gap: layout.section }}>
        {o ? (
          <Body o={o} />
        ) : (
          <View style={{ gap: space[4] }}>
            <Text variant="title" role="heading">
              That isn’t in your gear any more.
            </Text>
            <Button onPress={back} style={{ alignSelf: 'flex-start' }}>
              Back to Gear
            </Button>
          </View>
        )}
      </Animated.ScrollView>
      <PageHeader
        title={o?.name ?? 'Gear'}
        scrollY={scrollY}
        top={top}
        titleAt={80}
        actionsAt={0}
        leading={<IconButton icon="back" label="Back" onPress={back} glass />}
        actions={o ? (
          <ActionMenu
            label={`More for ${o.name}`}
            actions={[
              { label: 'Edit', icon: 'edit', onPress: () => router.push({ pathname: '/edit-gear/[id]', params: { id: o.id } }) },
              {
                label: 'Remove from gear',
                icon: 'trash',
                destructive: true,
                onPress: () => {
                  noteRemoved(o.name, removeOther(o.id));
                  router.dismissTo('/gear');
                },
              },
            ]}
          />
        ) : null}
      />
    </Surface>
  );
}

function Body({ o }: { o: OtherGear }) {
  const kettle = o.kind.toLowerCase().startsWith('kettle');
  const scale = o.kind.toLowerCase().startsWith('scale');
  const [what, ...rest] = o.kind.split(', ');
  const detail = rest.join(', ');
  const facts: [string, string][] = [['Kind', what ?? o.kind]];
  if (kettle) facts.push(['Temperature', /no temperature/i.test(o.kind) ? 'Not adjustable' : detail || 'Adjustable']);
  else if (detail) facts.push([scale ? 'Reads to' : 'Notes', detail]);

  return (
    <>
      <View style={{ gap: space[1.5] }}>
        <Text variant="meta">{what}</Text>
        <Text variant="title" role="heading">
          {o.name}
        </Text>
        <Text variant="body" color="muted">
          {kettle
            ? 'It heats the water for every brew. Its temperature goes on brews as a note; it doesn’t change a recipe.'
            : scale
              ? 'It weighs every dose and pour. Recipes don’t depend on it.'
              : 'Kept for the record. Recipes don’t depend on it.'}
        </Text>
      </View>

      <Card style={{ paddingVertical: space[1] }}>
        {facts.map(([k, v], i) => (
          <View key={k} style={{ flexDirection: 'row', gap: space[3], paddingVertical: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: color.divider }}>
            <Text variant="body" color="muted" style={{ width: 110 }}>
              {k}
            </Text>
            <Text variant="body" color="strong" style={{ flex: 1 }}>
              {v}
            </Text>
          </View>
        ))}
      </Card>

      <View style={{ gap: space[2] }}>
        <Text variant="label" role="heading">
          Used with
        </Text>
        <Card style={{ paddingVertical: space[1] }}>
          {methods.map((m, i) => (
            <View key={m.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: color.divider }}>
              <Surface tone={m.tone} style={{ width: 28, height: 28, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={m.kind} size={20} />
              </Surface>
              <Text variant="body" color="strong" numberOfLines={1} style={{ flex: 1 }}>
                {kit[m.id]?.brewer ?? m.name}
              </Text>
            </View>
          ))}
        </Card>
      </View>

    </>
  );
}
