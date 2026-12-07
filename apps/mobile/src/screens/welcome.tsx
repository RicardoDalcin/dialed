// First launch, reached at /welcome or from Settings, "Show first launch again".
import {
  Button,
  Card,
  EdgeFade,
  HeroButton,
  Icon,
  IconButton,
  PressableScale,
  Surface,
  Text,
  TextField,
  Texture,
  color,
  layout,
  radii,
  space,
  tones,
  type BoldTone,
  type IconName,
} from '@dialed/native-ui';
import { Stack, useRouter } from 'expo-router';
import { Fragment, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brewers, brewerById, grinderCatalog, listWords, toggleBrewer, updateSetup, useSetup } from '@/data/setup';
import { home } from '@/navigation';

const pages = ['brewers', 'grinder', 'bag'] as const;

/**
 * First launch: the PRD's three questions as three short pages, one at a time, each
 * skippable, with a Continue button. Brewers, then grinder, then "Scan your current bag?".
 * Picked over one long page and brewing first; see docs/design-direction.md.
 */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, space[4]);
  const leave = useLeave();
  const setup = useSetup();
  const [page, setPage] = useState(0);
  const [footerH, setFooterH] = useState(0);
  const [tried, setTried] = useState(false);
  const which = pages[page]!;
  const next = () => {
    if (which === 'brewers' && setup.brewers.length === 0 && !tried) {
      // Continue with nothing picked says why instead of being greyed out.
      setTried(true);
      return;
    }
    setTried(false);
    setPage(page + 1);
  };

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      {/* First launch has no Back; a stray swipe shouldn't drop you on an empty Home. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flex: 1 }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingTop: insets.top,
              paddingHorizontal: layout.gutter,
              paddingBottom: footerH + layout.section,
            }}>
            {page === 0 ? (
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 420 }}>
                <Texture id="c-home-bg" fade />
              </View>
            ) : null}
            <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              {page > 0 ? <IconButton icon="back" label="Back" onPress={() => setPage(page - 1)} glass /> : <View style={{ width: 44 }} />}
              <Text variant="meta" tabular aria-live="polite">
                {page + 1} of {pages.length}
              </Text>
              <Button variant="plain" size="sm" onPress={leave.home}>
                Skip all
              </Button>
            </View>

            {which === 'brewers' ? <Brewers tried={tried} /> : which === 'grinder' ? <Grinder /> : <Bag />}
          </ScrollView>

          {/* Before the footer is measured, solid is 0 and EdgeFade repeats a stop key. */}
          {footerH > 0 ? <EdgeFade edge="bottom" solid={footerH} /> : null}
          <View
            onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: layout.gutter, paddingBottom: bottom, gap: space[2] }}>
            {which === 'bag' ? (
              <>
                <HeroButton title="Scan a bag" detail="Name, roaster and roast date from a photo" icon="scan" onPress={leave.scan} />
                <Button onPress={leave.home} style={{ alignSelf: 'stretch' }}>
                  Not now
                </Button>
              </>
            ) : (
              <>
                <Button variant="primary" size="lg" icon="arrow" onPress={next} style={{ alignSelf: 'stretch' }}>
                  Continue
                </Button>
                <Button variant="plain" onPress={() => setPage(page + 1)} style={{ alignSelf: 'center' }}>
                  Skip this
                </Button>
              </>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Surface>
  );
}

function Brewers({ tried }: { tried: boolean }) {
  const setup = useSetup();
  return (
    <View style={{ gap: layout.section, marginTop: space[4] }}>
      <View style={{ gap: space[2] }}>
        <Text variant="title" role="heading">
          What do you brew with?
        </Text>
        <Text variant="body" color="muted">
          Each one gets a starter recipe. You can change it after your first cup.
        </Text>
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {brewers.map((b, i) => (
          <Fragment key={b.id}>
            {i > 0 ? <Divider /> : null}
            <PickRow
              icon={b.icon}
              tone={b.tone}
              title={b.name}
              detail={`${b.type} · ${b.starter}`}
              selected={setup.brewers.includes(b.id)}
              onPress={() => toggleBrewer(b.id)}
            />
          </Fragment>
        ))}
      </Card>
      {tried && setup.brewers.length === 0 ? (
        <Text variant="body" color="accent" aria-live="polite">
          Pick at least one, or tap Skip this and add them from Gear later.
        </Text>
      ) : null}
    </View>
  );
}

function Grinder() {
  const setup = useSetup();
  const [other, setOther] = useState(setup.customGrinder !== '');
  const picked = listWords(setup.brewers.map((id) => brewerById(id)!.name));
  return (
    <View style={{ gap: layout.section, marginTop: space[4] }}>
      <View style={{ gap: space[2] }}>
        <Text variant="title" role="heading">
          And your grinder?
        </Text>
        <Text variant="body" color="muted">
          {picked ? `So grind settings for your ${picked} mean something next time.` : 'So grind settings mean something next time.'}
        </Text>
      </View>
      <Card style={{ paddingVertical: 4 }}>
        {grinderCatalog.map((g, i) => (
          <Fragment key={g.id}>
            {i > 0 ? <Divider /> : null}
            <PickRow
              radio
              icon="gear"
              title={g.name}
              detail={g.scale}
              selected={setup.grinder === g.id}
              onPress={() => {
                setOther(false);
                updateSetup({ grinder: setup.grinder === g.id ? null : g.id, customGrinder: '' });
              }}
            />
          </Fragment>
        ))}
        <Divider />
        <PickRow
          radio
          icon="plus"
          title="Mine isn’t here"
          detail="Name it; it starts as stepless"
          selected={other}
          onPress={() => {
            setOther(!other);
            updateSetup({ grinder: null });
          }}
        />
      </Card>
      {other ? (
        <TextField
          label="Grinder"
          value={setup.customGrinder}
          onChangeText={(t) => updateSetup({ customGrinder: t })}
          placeholder="e.g. Kingrinder K6"
          autoCapitalize="words"
          returnKeyType="done"
          autoFocus
          hint="Its scale can be set later in Gear."
        />
      ) : null}
    </View>
  );
}

function Bag() {
  return (
    <View style={{ gap: space[2], marginTop: space[4] }}>
      <Text variant="title" role="heading">
        Scan the bag you’re drinking now?
      </Text>
      <Text variant="body" color="muted">
        I’ll read the roaster and roast date off the label and count the days off roast for you. You can add it any time from Beans.
      </Text>
    </View>
  );
}

// ——— Pieces ———

/** Where first launch hands over. Each replaces it, so Back never returns to it. */
export function useLeave() {
  const router = useRouter();
  return {
    home: () => router.replace(home),
    scan: () => {
      router.replace(home);
      router.push({ pathname: '/bag/new', params: { scan: '1' } });
    },
  };
}

/** An icon in a disc of its own tone, or a soft disc for gear. */
export function Disc({ icon, tone }: { icon: IconName; tone?: BoldTone }) {
  return (
    <Surface
      tone={tone ?? 'soft'}
      style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={20} color={tone ? tones[tone].text : undefined} />
    </Surface>
  );
}

/** A row you tick: a disc, a name, a detail line, and a check when it's picked. */
export function PickRow({
  icon,
  tone,
  title,
  detail,
  selected,
  radio,
  onPress,
}: {
  icon: IconName;
  tone?: BoldTone;
  title: string;
  detail: string;
  selected: boolean;
  radio?: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      role={radio ? 'radio' : 'checkbox'}
      aria-checked={selected}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      <Disc icon={icon} tone={tone} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="caption" tabular numberOfLines={1}>
          {detail}
        </Text>
      </View>
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: radii.full,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: selected ? color.primary : color.surfaceStrong,
        }}>
        {selected ? <Icon name="check" size={20} color={color.onPrimary} /> : null}
      </View>
    </PressableScale>
  );
}

export function Divider() {
  return <View style={{ height: 1, marginLeft: 48, backgroundColor: color.divider }} />;
}
