// PROTO:settings — "List": a plain grouped list, iOS Settings style. Each row shows its value;
// tapping one opens a native sheet with the choices. Quiet, dense, nothing to learn.
import { Surface, Text, layout } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Divider, Group, Row, PageScroll, useAccount, useExport } from './parts';
import {
  rateLaterWords,
  ratioExample,
  restNames,
  restWords,
  usePrefs,
  type RestKey,
} from './prefs';

export type Open = 'units' | 'ratio' | 'rate' | 'feedback' | 'account' | RestKey | null;

export function ListVersion({ bottom }: { bottom: number }) {
  const router = useRouter();
  const p = usePrefs();
  const acct = useAccount();
  const ex = useExport();
  // Each choice opens as a native iOS sheet (settings-choice route), sized to its content.
  const setOpen = (which: Exclude<Open, null>) => router.push({ pathname: '/settings-choice', params: { which } });
  const restKeys = Object.keys(restNames) as RestKey[];
  const feedback = p.haptics && p.sound ? 'Haptics and sound' : p.haptics ? 'Haptics' : p.sound ? 'Sound' : 'Off';

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <PageScroll title="Settings" bottom={bottom} gap={layout.section}>
        <Text variant="display" role="heading">
          Settings
        </Text>

        <Group title="Account" footer="Dialed works fully without an account. Signing in keeps what’s on this phone.">
          {acct.account ? (
            <Row title="Signed in with Apple" value="Synced just now" onPress={() => setOpen('account')} />
          ) : (
            <Row
              title={acct.busy ? 'Signing in…' : 'Sign in with Apple'}
              detail="Back up your brews and sync them across devices"
              onPress={acct.busy ? undefined : acct.signIn}
            />
          )}
        </Group>

        <Group title="Brewing">
          <Row title="Units" value={p.units === 'metric' ? 'Grams, °C' : 'Ounces, °F'} onPress={() => setOpen('units')} />
          <Divider />
          <Row title="Usual ratio" value={`1:${p.ratio}`} detail={ratioExample(p)} onPress={() => setOpen('ratio')} />
          <Divider />
          <Row title="Rate later" value={p.rateLater === 'off' ? 'Off' : `After ${rateLaterWords[p.rateLater]}`} onPress={() => setOpen('rate')} />
          <Divider />
          <Row title="Timer cues" value={feedback} onPress={() => setOpen('feedback')} />
        </Group>

        <Group title="Freshness" footer="When a bag counts as “in its window”, by how you brew it.">
          {restKeys.map((k, i) => (
            <View key={k}>
              {i > 0 ? <Divider /> : null}
              <Row title={restNames[k]} value={restWords(k, p.rest[k])} onPress={() => setOpen(k)} />
            </View>
          ))}
        </Group>

        <Group title="Your things" footer={ex.status ?? undefined}>
          <Row title="Gear" detail="Grinders, brewers, kettle and scale" onPress={() => router.navigate('/gear')} />
          <Divider />
          <Row title={ex.busy ? 'Exporting…' : 'Export all data'} detail="Every bag and brew, as JSON" onPress={ex.busy ? undefined : ex.run} />
        </Group>

        <Group title="About">
          <Row title="Show first launch again" onPress={() => router.push('/welcome')} />
          <Divider />
          <Row title="Version" value="1.0 prototype" />
        </Group>
      </PageScroll>
    </Surface>
  );
}
