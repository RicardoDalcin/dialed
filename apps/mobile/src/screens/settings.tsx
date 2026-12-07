import { Card, Icon, IconButton, PageHeader, PressableScale, Surface, Text, color, layout, tones, usePageHeader } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { exportAll, fakeSignIn, rateLaterWords, ratioExample, restNames, restWords, usePrefs, type RestKey } from '@/data/prefs';
import { home } from '@/navigation';

export type Open = 'units' | 'ratio' | 'rate' | 'feedback' | 'account' | RestKey | null;

/**
 * Settings, from Home's person button: a plain grouped list, iOS Settings style. Each row shows its
 * value; tapping one opens a native sheet with the choices (settings-choice.tsx). Chosen over a
 * profile page and settings as sentences; see docs/design-direction.md.
 */
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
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
      <PageScroll title="Settings" bottom={insets.bottom + layout.section} gap={layout.section}>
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
          <Row title="Version" value="1.0" />
        </Group>
      </PageScroll>
    </Surface>
  );
}

function Group({ title, children, footer }: { title: string; children: ReactNode; footer?: string }) {
  return (
    <View>
      <Text variant="label" role="heading" style={{ marginBottom: 4 }}>
        {title}
      </Text>
      <Card style={{ paddingVertical: 4 }}>{children}</Card>
      {footer ? (
        <Text variant="meta" style={{ marginTop: 6 }}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

function Divider() {
  return <View style={{ height: 1, backgroundColor: color.divider }} />;
}

/** A settings row: a name, and its value on the right; tappable rows get a chevron. */
function Row({ title, value, detail, onPress }: { title: string; value?: string; detail?: string; onPress?: () => void }) {
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: layout.hit }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong">
          {title}
        </Text>
        {detail ? <Text variant="caption">{detail}</Text> : null}
      </View>
      {value ? (
        <Text variant="body" color="muted" tabular numberOfLines={1} style={{ flexShrink: 1, textAlign: 'right' }}>
          {value}
        </Text>
      ) : null}
      {onPress ? <Icon name="chevron" size={20} color={tones.soft.textMuted} /> : null}
    </View>
  );
  return onPress ? (
    <PressableScale role="button" aria-label={value ? `${title}, ${value}` : title} onPress={onPress}>
      {body}
    </PressableScale>
  ) : (
    body
  );
}

/** Sign-in state. Sample: nothing talks to Apple or Clerk yet. */
function useAccount() {
  const prefs = usePrefs();
  const [busy, setBusy] = useState(false);
  return {
    account: prefs.account,
    busy,
    signIn: async () => {
      setBusy(true);
      await fakeSignIn();
      setBusy(false);
    },
  };
}

function useExport() {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return {
    status,
    busy,
    run: async () => {
      setBusy(true);
      setStatus(await exportAll());
      setBusy(false);
    },
  };
}

/** The page's scroll and header: glass back button, big title, blur and small title on scroll. */
function PageScroll({
  title,
  bottom,
  gap,
  actions,
  children,
}: {
  title: string;
  bottom: number;
  gap?: number;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const router = useRouter();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const back = () => (router.canGoBack() ? router.back() : router.replace(home));
  return (
    <>
      <Reanimated.ScrollView
        {...scrollProps}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: contentTop, paddingHorizontal: layout.gutter, paddingBottom: bottom, gap }}>
        {children}
      </Reanimated.ScrollView>
      <PageHeader
        title={title}
        scrollY={scrollY}
        top={top}
        leading={<IconButton icon="back" label="Back" onPress={back} glass />}
        actions={actions}
      />
    </>
  );
}
