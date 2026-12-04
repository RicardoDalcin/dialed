// PROTO:insights — pieces the three insights versions share. Delete with src/proto.
import { IconButton, Text, color, radii } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { home } from '@/navigation';

import { MIN, fmt, type Group } from './findings';

export function TopBar() {
  const router = useRouter();
  return (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center' }}>
      <IconButton icon="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace(home))} />
    </View>
  );
}

/**
 * Small horizontal bars on the 1–5 rating scale. The best group is orange, the rest sand;
 * the number beside each bar carries the value, so the colour is never the only cue.
 */
export function Bars({ groups, limit = 4 }: { groups: Group[]; limit?: number }) {
  const shown = groups.slice(0, limit);
  return (
    <View style={{ gap: 10 }}>
      {shown.map((g, i) => {
        const enough = g.n >= MIN;
        return (
          <View key={g.label} style={{ gap: 4 }} aria-label={`${g.label}: ${enough ? fmt(g.avg) : 'not enough brews'}, ${g.n} brews`}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text variant="meta" color={enough ? 'strong' : 'muted'} numberOfLines={1} style={{ flex: 1 }}>
                {g.label}
              </Text>
              <Text variant="meta" tabular>
                {enough ? `${fmt(g.avg)} · ${g.n}` : `${g.n} of ${MIN}`}
              </Text>
            </View>
            <View style={{ height: 8, borderRadius: radii.full, backgroundColor: color.surfaceStrong, overflow: 'hidden' }}>
              {enough ? (
                <View
                  style={{
                    width: `${Math.max(4, ((g.avg - 1) / 4) * 100)}%`,
                    height: 8,
                    borderRadius: radii.full,
                    backgroundColor: i === 0 ? color.accent : color.inactive,
                  }}
                />
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
