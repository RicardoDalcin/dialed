import { IconButton, MethodTile, Surface, Text, formatClock, layout } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { recipe } from '@/data/format';
import { brewLength, methods } from '@/data/sample';

/** Opened by the dock's Brew button: pick a method, then the timer takes over. */
export default function BrewPicker() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const rows = [methods.slice(0, 2), methods.slice(2, 4)];

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: layout.gutter, paddingBottom: insets.bottom + layout.section, gap: layout.gap }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Text variant="title" role="heading">
            What are you brewing?
          </Text>
          <IconButton icon="close" label="Close" onPress={() => router.back()} />
        </View>
        {rows.map((row, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: layout.gap }}>
            {row.map((m) => (
              <MethodTile
                key={m.id}
                tone={m.tone}
                texture={m.texture}
                icon={m.kind}
                name={m.name}
                detail={`${recipe(m)} · ${formatClock(brewLength(m))}`}
                onPress={() => router.push(`/brew/${m.id}`)}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        ))}
      </ScrollView>
    </Surface>
  );
}
