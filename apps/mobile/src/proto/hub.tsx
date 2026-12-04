// PROTO — every prototype in one list, so they can be compared together. Delete with src/proto.
// The link and the page are harness chrome, like the picker: not part of the design.
import { Icon, IconButton, PressableScale, Surface, Tag, Text, color, layout, space } from '@dialed/native-ui';
import { useRouter, type Href } from 'expo-router';
import { Platform, Pressable, ScrollView, Text as RNText, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { home } from '@/navigation';

type Proto = {
  title: string;
  /** Where its picker shows up, if it isn't the screen it opens. */
  where?: string;
  names: readonly string[];
  href: Href;
  /** Added from the PRD, not in the handoff backlog. */
  added?: boolean;
};

const areas: { area: string; protos: Proto[] }[] = [
  {
    area: 'Start',
    protos: [
      { title: 'First launch', names: ['Steps', 'One page', 'Brew first'], href: '/welcome' },
      { title: 'Unfinished brews', where: 'Home, under the method tiles', names: ['Queue', 'List', 'Nudge'], href: home, added: true },
      { title: 'Profile and settings', names: ['List', 'Profile', 'Sentences'], href: '/settings' },
    ],
  },
  {
    area: 'Brew loop',
    protos: [
      { title: 'Before the brew', names: ['On the timer', 'Sheet first', 'Assume'], href: '/brew/v60' },
      { title: 'Espresso shot', names: ['Ring', 'Track', 'Verdict'], href: '/brew/espresso', added: true },
      { title: 'After saving a brew', where: 'Taste screen, after a brew', names: ['Toast', 'Receipt', 'In place'], href: '/taste/v60' },
      { title: 'Dial-in help', where: 'Taste screen, once acidity and body are picked', names: ['One change', 'Compare', 'On the chart'], href: '/taste/v60' },
      { title: 'Log a brew by hand', where: 'Journal, the + at the top', names: ['Form', 'Repeat', 'Ask'], href: '/log', added: true },
    ],
  },
  {
    area: 'Journal',
    protos: [
      { title: 'Journal filters', names: ['Rows', 'Sheet', 'Search'], href: '/journal' },
      { title: 'Insights', names: ['Report', 'Rankings', 'Ask'], href: '/insights' },
    ],
  },
  {
    area: 'Beans',
    protos: [
      { title: 'Finishing a bag', where: 'Bag page, bottom picker', names: ['Wrap-up', 'Gauge', 'Nudge'], href: '/bag/gatomboya' },
      { title: 'Edit a bag', where: 'Bag page, top picker', names: ['Sheet', 'In place', 'Menu'], href: '/bag/pink-bourbon' },
      { title: 'Finished bag', where: 'Beans tab, Finished list', names: ['Faded page', 'Keep the row', 'Compare'], href: '/beans' },
      { title: 'Same-coffee link', where: 'New bag, after a scan', names: ['Card', 'Quiet', 'On save'], href: '/bag/new' },
    ],
  },
  {
    area: 'Gear',
    protos: [
      { title: 'Grinder page', names: ['Ruler', 'By bag', 'By method'], href: '/grinder/c40' },
      { title: 'Edit a recipe', names: ['Steppers', 'Step list', 'Record'], href: '/recipe/v60' },
      { title: 'Add gear', names: ['Catalog', 'Form', 'Ask'], href: '/add-gear' },
    ],
  },
];

const chromeFont = Platform.select({ ios: 'System', android: 'sans-serif', default: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' });

/** The dark pill at the end of Home that opens the list. */
export function HubLink() {
  const router = useRouter();
  return (
    <Pressable
      role="link"
      onPress={() => router.push('/protos' as Href)}
      style={({ pressed }) => ({
        alignSelf: 'center',
        marginTop: layout.section,
        height: 36,
        paddingHorizontal: 16,
        borderRadius: 999,
        justifyContent: 'center',
        backgroundColor: 'rgba(10, 10, 10, 0.82)',
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}>
      <RNText style={{ fontFamily: chromeFont, fontSize: 13, color: '#fff' }}>All prototypes · {areas.reduce((n, a) => n + a.protos.length, 0)}</RNText>
    </Pressable>
  );
}

export default function Hub() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: insets.bottom + layout.section }}>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace(home))} />
        </View>
        <Text variant="title" role="heading" style={{ marginTop: space[2] }}>
          Every prototype, one picker each
        </Text>
        <Text variant="body" color="muted" style={{ marginTop: space[2] }}>
          Picks stay as you move around the app, so you can try combinations together. On web, 1–3 and the arrow keys flip the picker on screen.
        </Text>
        {areas.map((a) => (
          <View key={a.area} style={{ marginTop: layout.section, gap: space[1] }}>
            <Text variant="label" role="heading">
              {a.area}
            </Text>
            {a.protos.map((p, i) => (
              <View key={p.title}>
                {i ? <View style={{ height: 1, backgroundColor: color.divider }} /> : null}
                <PressableScale
                  role="link"
                  aria-label={`Open ${p.title}`}
                  onPress={() => router.push(p.href)}
                  style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2] }}>
                  <View style={{ flex: 1, gap: space[0.5] }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
                      <Text variant="bodyLarge" color="strong" numberOfLines={1} style={{ flexShrink: 1 }}>
                        {p.title}
                      </Text>
                      {p.added ? <Tag tone="attention">New</Tag> : null}
                    </View>
                    <Text variant="caption" numberOfLines={2}>
                      {p.names.join(' · ')}
                      {p.where ? ` — ${p.where}` : ''}
                    </Text>
                  </View>
                  <Icon name="chevron" size={20} />
                </PressableScale>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </Surface>
  );
}
