// A stand-in sheet for trying SheetHeader on a phone: enough rows to scroll
// under the header, and bold tiles at the top so the blur has color to show.
import { Card, Icon, PressableScale, SheetHeader, Surface, Text, layout, radii, space, useSheetHeader, type BoldTone } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const VIEWS: { key: string; label: string; tone: BoldTone }[] = [
  { key: 'shelf', label: 'Shelf', tone: 'green' },
  { key: 'list', label: 'List', tone: 'blue' },
  { key: 'roast', label: 'By roast', tone: 'orange' },
];

const GROUPS: { title: string; rows: [string, string][] }[] = [
  { title: 'Show', rows: [['Finished bags', 'Hide'], ['Frozen bags', 'Last'], ['Days off roast', 'On the card']] },
  { title: 'Sort', rows: [['Order', 'Roast date'], ['Group', 'None']] },
  { title: 'Filter', rows: [['Roaster', 'All'], ['Origin', 'All'], ['Process', 'All'], ['Method', 'All']] },
];

export default function SheetHeaderDemo() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scrollY, top, contentTop, scrollProps } = useSheetHeader();
  const [view, setView] = useState('shelf');
  const done = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        {...scrollProps}
        contentContainerStyle={{
          paddingTop: contentTop + space[2],
          paddingBottom: insets.bottom + layout.section,
          paddingHorizontal: layout.gutter,
          gap: layout.section,
        }}>
        <View style={{ flexDirection: 'row', gap: space[3] }}>
          {VIEWS.map((v) => (
            <PressableScale key={v.key} role="radio" aria-checked={view === v.key} onPress={() => setView(v.key)} style={{ flex: 1, gap: space[2] }}>
              <Surface tone={v.tone} style={{ height: 96, borderRadius: radii.xl, opacity: view === v.key ? 1 : 0.45 }} />
              <Text variant="label" color={view === v.key ? 'strong' : 'muted'} style={{ textAlign: 'center' }}>
                {v.label}
              </Text>
            </PressableScale>
          ))}
        </View>

        {GROUPS.map((g) => (
          <View key={g.title} style={{ gap: space[2] }}>
            <Text variant="label" color="muted" style={{ paddingHorizontal: space[1] }}>
              {g.title}
            </Text>
            <Card style={{ paddingVertical: space[1] }}>
              {g.rows.map(([name, value]) => (
                <View key={name} style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                  <Text variant="bodyLarge" color="strong" style={{ flex: 1 }} numberOfLines={1}>
                    {name}
                  </Text>
                  <Text variant="body" color="muted">
                    {value}
                  </Text>
                  <Icon name="chevron" size={20} />
                </View>
              ))}
            </Card>
          </View>
        ))}
      </Animated.ScrollView>

      <SheetHeader
        title="Shelf view"
        scrollY={scrollY}
        top={top}
        close={{ label: 'Close', onPress: done }}
        confirm={{ label: 'Apply', onPress: done }}
      />
    </Surface>
  );
}
