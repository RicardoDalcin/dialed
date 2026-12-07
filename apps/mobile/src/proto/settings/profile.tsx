// PROTO:settings — "Profile": the person button opens on you, not on switches. A bold card with
// your numbers, the account front and centre, then every setting laid open as choices.
import { Button, Card, Chip, ChoiceGroup, Surface, Tag, Text, Texture, layout, radii, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';

import { ActionMenu } from '@/components/action-menu';
import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';

import { PageScroll, useAccount, useExport } from './parts';
import {
  usualWords,
  restNames,
  restWords,
  setPrefs,
  setRest,
  stats,
  usePrefs,
  type RateLater,
  type Ratio,
  type Rest,
  type RestKey,
  type Units,
} from './prefs';

export function ProfileVersion({ bottom }: { bottom: number }) {
  const router = useRouter();
  const p = usePrefs();
  const acct = useAccount();
  const ex = useExport();
  const s = stats();
  const [restKey, setRestKey] = useState<RestKey>('pourover');

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <PageScroll
        title="You"
        bottom={bottom}
        gap={layout.section}
        actions={
          <ActionMenu
            label="More for your profile"
            actions={[
              { label: 'Export all data', icon: 'share', onPress: ex.run },
              { label: 'Your gear', icon: 'gear', onPress: () => router.navigate('/gear') },
              { label: 'Show first launch again', icon: 'person', onPress: () => router.push('/welcome') },
            ]}
          />
        }>
        <Text variant="display" role="heading">
          You
        </Text>

        <Surface tone="green" style={{ borderRadius: radii.lg, overflow: 'hidden' }}>
          <Texture id="m-bag-0" />
          <View style={{ padding: layout.cardPadding, gap: space[1] }}>
            <Text variant="meta">Since you started</Text>
            <Text variant="figure" role="heading" aria-label={`${s.brews} brews logged`}>
              {s.brews}
            </Text>
            <Text variant="bodyLarge">brews logged, {s.favorite ? `mostly on the ${s.favorite}` : 'on every method'}.</Text>
          </View>
        </Surface>

        <View style={{ flexDirection: 'row', gap: layout.gap }}>
          <Stat value={`★ ${s.average}`} label="average rating" />
          <Stat value={String(s.bags)} label={`bags, ${s.finished} finished`} />
        </View>

        <Card style={{ gap: 12 }}>
          {acct.account ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text variant="bodyLarge" style={{ flex: 1 }}>
                  Backed up with your Apple ID.
                </Text>
                <Tag tone="positive">Synced</Tag>
              </View>
              <Button variant="plain" onPress={() => setPrefs({ account: null })} style={{ alignSelf: 'flex-start' }}>
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Text variant="bodyLarge">Your brews live on this phone only. Sign in to back them up and use them on another device.</Text>
              <Button variant="primary" onPress={acct.signIn} style={{ alignSelf: 'stretch' }}>
                {acct.busy ? 'Signing in…' : 'Sign in with Apple'}
              </Button>
              <Text variant="caption">Optional. Dialed works fully without it.</Text>
            </>
          )}
        </Card>

        <Setting title="Units" hint={`Your usual V60 reads ${usualWords(p)}.`}>
          <ChoiceGroup<Units>
            label="Units"
            value={p.units}
            onChange={(units) => setPrefs({ units })}
            options={[
              { value: 'metric', label: 'Metric' },
              { value: 'imperial', label: 'Imperial' },
            ]}
          />
        </Setting>

        <Setting title="Usual ratio" hint="Where new recipes start.">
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
        </Setting>

        <Setting title="Remind me to rate" hint="After you tap Later on a brew.">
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
        </Setting>

        <Setting title="Timer cues" hint="At each step of a recipe.">
          <ChoiceGroup
            label="Timer cues"
            value={p.haptics && p.sound ? 'both' : p.haptics ? 'haptics' : p.sound ? 'sound' : 'none'}
            onChange={(v) => setPrefs({ haptics: v === 'both' || v === 'haptics', sound: v === 'both' || v === 'sound' })}
            options={[
              { value: 'both', label: 'Both' },
              { value: 'haptics', label: 'Buzz' },
              { value: 'sound', label: 'Chime' },
              { value: 'none', label: 'None' },
            ]}
          />
        </Setting>

        <Setting title="Freshness window" hint={`${restNames[restKey]} beans are in their window ${restWords(restKey, p.rest[restKey])} off roast.`}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -layout.gutter }}
            contentContainerStyle={{ paddingHorizontal: layout.gutter, gap: 8 }}>
            {(Object.keys(restNames) as RestKey[]).map((k) => (
              <Chip key={k} selected={k === restKey} onPress={() => setRestKey(k)}>
                {restNames[k]}
              </Chip>
            ))}
          </ScrollView>
          <ChoiceGroup<Rest>
            label={`${restNames[restKey]} freshness`}
            value={p.rest[restKey]}
            onChange={(r) => setRest(restKey, r)}
            options={[
              { value: 'early', label: 'Early' },
              { value: 'usual', label: 'Usual' },
              { value: 'late', label: 'Late' },
            ]}
          />
        </Setting>

        <View style={{ gap: space[2] }}>
          <Button onPress={ex.run} style={{ alignSelf: 'stretch' }}>
            {ex.busy ? 'Exporting…' : 'Export all data'}
          </Button>
          {ex.status ? (
            <Text variant="meta" aria-live="polite" style={{ textAlign: 'center' }}>
              {ex.status}
            </Text>
          ) : null}
        </View>
      </PageScroll>
    </Surface>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Card style={{ flex: 1, gap: 2 }}>
      <Text variant="bodyLarge" color="strong" tabular>
        {value}
      </Text>
      <Text variant="caption">{label}</Text>
    </Card>
  );
}

function Setting({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ gap: 2 }}>
        <Text variant="label" role="heading">
          {title}
        </Text>
        <Text variant="meta" tabular>
          {hint}
        </Text>
      </View>
      {children}
    </View>
  );
}
