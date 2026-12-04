// PROTO:settings — "List": a plain grouped list, iOS Settings style. Each row shows its value;
// tapping one opens a small sheet with the choices. Quiet, dense, nothing to learn.
import { Button, ChoiceGroup, Surface, Text, layout, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Divider, Group, Row, Sheet, TopBar, useAccount, useExport } from './parts';
import {
  rateLaterWords,
  ratioExample,
  usualWords,
  restNames,
  restWords,
  setPrefs,
  setRest,
  usePrefs,
  type RateLater,
  type Ratio,
  type Rest,
  type RestKey,
  type Units,
} from './prefs';

type Open = 'units' | 'ratio' | 'rate' | 'feedback' | 'account' | RestKey | null;

const onOff = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
] as const;

export function ListVersion({ bottom }: { bottom: number }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const p = usePrefs();
  const acct = useAccount();
  const ex = useExport();
  const [open, setOpen] = useState<Open>(null);
  const close = () => setOpen(null);
  const restKeys = Object.keys(restNames) as RestKey[];
  const feedback = p.haptics && p.sound ? 'Haptics and sound' : p.haptics ? 'Haptics' : p.sound ? 'Sound' : 'Off';

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: bottom, gap: layout.section }}>
        <TopBar />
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
      </ScrollView>

      <Sheet open={open === 'units'} title="Units" onClose={close}>
        <ChoiceGroup<Units>
          label="Units"
          value={p.units}
          onChange={(units) => setPrefs({ units })}
          options={[
            { value: 'metric', label: 'Metric' },
            { value: 'imperial', label: 'Imperial' },
          ]}
        />
        <Text variant="meta">Your usual V60 reads {usualWords(p)}.</Text>
      </Sheet>

      <Sheet open={open === 'ratio'} title="Usual ratio" onClose={close}>
        <ChoiceGroup<Ratio>
          label="Usual ratio"
          value={p.ratio}
          onChange={(ratio) => setPrefs({ ratio })}
          options={[
            { value: '15', label: '1:15' },
            { value: '16', label: '1:16' },
            { value: '17', label: '1:17' },
          ]}
        />
        <Text variant="meta">New recipes start here: {ratioExample(p)}. Each method can still keep its own.</Text>
      </Sheet>

      <Sheet open={open === 'rate'} title="Rate later" onClose={close}>
        <ChoiceGroup<RateLater>
          label="Remind me to rate after"
          value={p.rateLater}
          onChange={(rateLater) => setPrefs({ rateLater })}
          options={[
            { value: '5', label: '5 min' },
            { value: '10', label: '10 min' },
            { value: '20', label: '20 min' },
            { value: 'off', label: 'Off' },
          ]}
        />
        <Text variant="meta">When you tap Later after a brew, a notification opens the taste form.</Text>
      </Sheet>

      <Sheet open={open === 'feedback'} title="Timer cues" onClose={close}>
        <View style={{ gap: space[2] }}>
          <Text variant="meta">Haptics at each step</Text>
          <ChoiceGroup label="Haptics" value={p.haptics ? 'on' : 'off'} onChange={(v) => setPrefs({ haptics: v === 'on' })} options={onOff} />
        </View>
        <View style={{ gap: space[2] }}>
          <Text variant="meta">A chime at each step</Text>
          <ChoiceGroup label="Sound" value={p.sound ? 'on' : 'off'} onChange={(v) => setPrefs({ sound: v === 'on' })} options={onOff} />
        </View>
      </Sheet>

      {restKeys.map((k) => (
        <Sheet key={k} open={open === k} title={`${restNames[k]} freshness`} onClose={close}>
          <ChoiceGroup<Rest>
            label={`${restNames[k]} freshness`}
            value={p.rest[k]}
            onChange={(r) => setRest(k, r)}
            options={[
              { value: 'early', label: 'Early' },
              { value: 'usual', label: 'Usual' },
              { value: 'late', label: 'Late' },
            ]}
          />
          <Text variant="meta">In its window from {restWords(k, p.rest[k])} off roast.</Text>
        </Sheet>
      ))}

      <Sheet open={open === 'account'} title="Account" onClose={close}>
        <Text variant="body">Your brews are backed up and sync to any phone you sign in on.</Text>
        <Button
          onPress={() => {
            setPrefs({ account: null });
            close();
          }}
          style={{ alignSelf: 'stretch' }}>
          Sign out
        </Button>
        <Text variant="meta">Signing out keeps everything on this phone. Prototype: nothing talks to Apple yet.</Text>
      </Sheet>
    </Surface>
  );
}
