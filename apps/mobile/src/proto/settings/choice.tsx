// PROTO:settings — one List setting's choices, as a native iOS sheet (formSheet sized to its
// content, with the grabber). Choices apply as you tap; Done closes. Delete with src/proto.
import { Button, ChoiceGroup, SheetHeader, Surface, Text, layout, space, useSheetHeader } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import type { Open } from './list';
import {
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

const onOff = [
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
] as const;

/** The sheet's body: a pinned title with a glass Done button, then the choices. */
function Body({ title, children }: { title: string; children: ReactNode }) {
const router = useRouter();
const close = () => router.back();
  const { scrollY, top, contentTop } = useSheetHeader();
  return (
    <Surface tone="cream">
      <View style={{ paddingTop: contentTop + space[2], paddingHorizontal: layout.gutter, paddingBottom: layout.section + space[4], gap: layout.gap + space[2] }}>
        {children}
      </View>
      <SheetHeader title={title} scrollY={scrollY} top={top} close={{ label: 'Done', icon: 'check', onPress: close }} />
    </Surface>
  );
}


export default function SettingsChoice() {
  const { which } = useLocalSearchParams<{ which: Exclude<Open, null> }>();
  const router = useRouter();
  const p = usePrefs();
  const close = () => router.back();
  const restKeys = Object.keys(restNames) as RestKey[];

  return (
    <>
      {which === 'units' ? (
      <Body title="Units">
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
      </Body>
      ) : null}

      {which === 'ratio' ? (
      <Body title="Usual ratio">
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
      </Body>
      ) : null}

      {which === 'rate' ? (
      <Body title="Rate later">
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
      </Body>
      ) : null}

      {which === 'feedback' ? (
      <Body title="Timer cues">
        <View style={{ gap: space[2] }}>
          <Text variant="meta">Haptics at each step</Text>
          <ChoiceGroup label="Haptics" value={p.haptics ? 'on' : 'off'} onChange={(v) => setPrefs({ haptics: v === 'on' })} options={onOff} />
        </View>
        <View style={{ gap: space[2] }}>
          <Text variant="meta">A chime at each step</Text>
          <ChoiceGroup label="Sound" value={p.sound ? 'on' : 'off'} onChange={(v) => setPrefs({ sound: v === 'on' })} options={onOff} />
        </View>
      </Body>
      ) : null}

      {restKeys
        .filter((k) => k === which)
        .map((k) => (
        <Body key={k} title={`${restNames[k]} freshness`}>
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
        </Body>
      ))}

      {which === 'account' ? (
      <Body title="Account">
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
      </Body>
      ) : null}
    </>
  );
}
