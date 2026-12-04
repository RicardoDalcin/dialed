// PROTO:insights — "Report": one scrolling page of findings, each a sentence over a small chart.
// Read top to bottom like a letter about your coffee; nothing to tap.
import { Surface, Text, color, layout, space } from '@dialed/native-ui';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { findings, finishedCount, ratedCount } from './findings';
import { Bars, TopBar } from './parts';

export function ReportVersion({ bottom }: { bottom: number }) {
  const insets = useSafeAreaInsets();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: bottom }}>
        <TopBar />
        <Text variant="title" role="heading">
          What you like
        </Text>
        <Text variant="body" color="muted" style={{ marginTop: space[1] }}>
          From {ratedCount} rated brews this month and {finishedCount} bags you’ve finished.
        </Text>

        {findings.map((f) => (
          <View key={f.key} style={{ marginTop: layout.section, paddingTop: layout.section, borderTopWidth: 1, borderTopColor: color.divider, gap: 12 }}>
            <Text variant="label" color="accent" role="heading">
              {f.name}
            </Text>
            <Text variant="bodyLarge">{f.sentence}</Text>
            <Bars groups={f.groups} />
          </View>
        ))}

        <Text variant="meta" style={{ marginTop: layout.section }}>
          Scores are average stars. A group needs three rated brews before it’s ranked.
        </Text>
      </ScrollView>
    </Surface>
  );
}
