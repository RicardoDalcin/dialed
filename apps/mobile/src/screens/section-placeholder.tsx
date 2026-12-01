import { Card, Surface, Text, dockClearance, layout } from '@dialed/native-ui';
import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** A tab that isn't built yet: its title, and what will live there. */
export function SectionPlaceholder({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 56 + 18,
          paddingBottom: insets.bottom + dockClearance + layout.section,
          paddingHorizontal: layout.gutter,
          gap: 16,
        }}>
        <Text variant="display" role="heading">
          {title}
        </Text>
        <Card style={{ gap: 6 }}>
          <Text variant="label" color="accent">
            Not built yet
          </Text>
          <Text variant="bodyLarge">{lead}</Text>
        </Card>
        {children}
      </ScrollView>
    </Surface>
  );
}
