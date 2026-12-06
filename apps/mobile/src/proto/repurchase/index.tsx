// PROTO:repurchase — New bag while three ways to suggest the same-coffee link are compared.
// A copy of src/screens/new-bag.tsx; what differs is marked "Link:". `?again=<bag id>`
// (Buy again on a finished bag) opens it filled in from that bag. Delete with src/proto.
import {
  BagCard,
  Button,
  Card,
  Chip,
  EdgeFade,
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
} from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Image, Platform, ScrollView, View, type TextInputInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MethodChoice, RoastedChoice, SizeChoice } from '@/components/bag-choices';
import { LabelScanner } from '@/components/label-scanner';
import { grams } from '@/data/format';
import { useKeyboardLift } from '@/hooks/use-keyboard-lift';
import {
  bagFromDraft,
  emptyDraft,
  knownRoasters,
  missing,
  nextLook,
  readLabels,
  shortName,
  type Draft,
  type LabelReading,
} from '@/data/new-bag';
import { addBag } from '@/data/sample';

import { FloatingSheet } from './floating-sheet';
import { Picker, useVariant } from '../picker';
import { findSame, linkPast, pastBags, pastStory, whenLine, type Past } from '@/data/same-coffee';

const names = ['Card', 'Quiet', 'On save'] as const;

/** Link: what the person said about the suggested bag. Undefined until they answer. */
type Answer = { id: string; linked: boolean };

/** Link: the draft a past bag fills in. Only empty fields; the roast date and size stay yours. */
function fillFrom(d: Draft, p: Past): Draft {
  return {
    ...d,
    roaster: d.roaster || p.roaster,
    name: d.name || p.name,
    origin: d.origin || p.origin,
    usual: p.usual ?? d.usual,
    weight: p.weight ?? d.weight,
    notes: d.notes || (p.notes ?? []).join(', '),
  };
}

export default function RepurchaseProto() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const v = useVariant('repurchase');
  // Link: Buy again on a finished bag passes it, so the form starts as that coffee.
  const { scan, again } = useLocalSearchParams<{ scan?: string; again?: string }>();
  const [d, setD] = useState<Draft>(() => {
    const p = again ? pastBags().find((x) => x.id === again) : undefined;
    return p ? { ...fillFrom(emptyDraft, p), roastedDaysAgo: emptyDraft.roastedDaysAgo } : emptyDraft;
  });
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const roasterRef = useRef<TextInputInstance>(null);
  const nameRef = useRef<TextInputInstance>(null);
  const originRef = useRef<TextInputInstance>(null);
  const errors = tried ? missing(d) : { roaster: undefined, name: undefined };
  const [look] = useState(nextLook);
  const [roasters] = useState(knownRoasters);
  const headerTop = Platform.OS === 'ios' ? space[2] : insets.top;
  const [footerH, setFooterH] = useState(60 + space[2] + Math.max(insets.bottom, space[3]));
  const [keyboardRef, lift] = useKeyboardLift();

  const [scanning, setScanning] = useState(scan === '1');
  const [photos, setPhotos] = useState<string[]>([]);
  const [reading, setReading] = useState<LabelReading>();

  // Link: the bag this one looks like, and what was said about it.
  const match = findSame(d);
  const [answer, setAnswer] = useState<Answer>();
  const answered = match && answer?.id === match.id ? answer : undefined;
  // Quiet links on its own until you say otherwise; the others wait for a yes.
  const linked = !!match && (answered ? answered.linked : v === 1);
  const [filled, setFilled] = useState<Partial<Draft>>({});
  const [asking, setAsking] = useState(false);

  const link = (p: Past, yes: boolean) => {
    setAnswer({ id: p.id, linked: yes });
    if (yes) {
      const next = fillFrom(d, p);
      setFilled(next);
      setD(next);
    }
  };
  // Quiet fills from the match as soon as it shows up.
  if (v === 1 && match && !answered && filled.name !== d.name) {
    const next = fillFrom(d, match);
    setFilled(next);
    setD(next);
  }

  const fromPhotos = (k: 'roaster' | 'name' | 'origin' | 'notes') =>
    reading?.[k] !== undefined && d[k] === reading[k] ? 'From the photos. Check it.' : undefined;
  const fromLast = (k: 'origin' | 'notes') => (linked && filled[k] && d[k] === filled[k] ? 'From your last bag. Check it.' : undefined);

  const read = async (taken: string[]) => {
    const r = await readLabels(taken);
    const { sample: _, ...fields } = r;
    setD((x) => ({ ...x, ...fields }));
    setPhotos(taken);
    setReading(r);
    setTried(false);
    setScanning(false);
  };

  const add = (withLink: boolean) => {
    const bag = bagFromDraft(d, look);
    if (withLink && match) bag.coffee = linkPast(match);
    addBag(bag);
    if (router.canGoBack()) router.back();
    router.push({ pathname: '/bag/[id]', params: { id: bag.id } });
  };

  const submit = () => {
    const m = missing(d);
    if (m.roaster || m.name) {
      setTried(true);
      (m.roaster ? roasterRef : nameRef).current?.focus();
      return;
    }
    // On save asks now, once, if it hasn't been answered.
    if (v === 2 && match && !answered) {
      setAsking(true);
      return;
    }
    add(linked);
  };

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <View ref={keyboardRef} style={{ flex: 1, paddingBottom: lift }}>
        <View style={{ flex: 1 }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            scrollIndicatorInsets={{ top: headerTop, bottom: footerH }}
            contentContainerStyle={{
              paddingTop: headerTop,
              paddingHorizontal: layout.gutter,
              // Room for the variant picker over the footer.
              paddingBottom: footerH + layout.section + 48,
              gap: layout.section,
            }}>
            <View style={{ height: 56, alignItems: 'center', justifyContent: 'center', marginBottom: -layout.section }}>
              <Text variant="label" role="heading">
                New bag
              </Text>
            </View>
            <View style={{ alignItems: 'center', paddingTop: space[2], gap: space[3] }}>
              <View aria-hidden>
                <BagCard
                  tone={look.tone}
                  texture={look.texture}
                  days={d.roastedDaysAgo}
                  state={d.roastedDaysAgo < 10 ? 'Still resting' : 'In its window'}
                  stateTone={d.roastedDaysAgo < 10 ? 'neutral' : 'positive'}
                  name={d.name.trim() ? shortName(d.name) : 'Your new coffee'}
                  detail={`${d.roaster.trim() || 'Roaster'} · ${grams(d.weight)} left`}
                />
              </View>
              {/* Link, Quiet: one line under the card, already done. */}
              {v === 1 && match && linked ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2], alignSelf: 'stretch', justifyContent: 'center' }}>
                  <Icon name="link" size={20} />
                  <Text variant="meta" style={{ flexShrink: 1 }}>
                    Same coffee as the one you {match.finished ? 'finished' : 'have open'}
                  </Text>
                  <Button variant="plain" size="sm" onPress={() => link(match, false)}>
                    Unlink
                  </Button>
                </View>
              ) : null}
            </View>

            {/* Link, Card: the suggestion, in the form, until it's answered. */}
            {v === 0 && match && !answered ? <Suggestion past={match} onAnswer={(yes) => link(match, yes)} /> : null}
            {v === 0 && match && answered?.linked ? (
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                <Icon name="link" size={20} />
                <Text variant="body" style={{ flex: 1 }}>
                  Linked to your {match.short}. Its brews show on this bag’s page.
                </Text>
                <Button variant="plain" size="sm" onPress={() => link(match, false)}>
                  Unlink
                </Button>
              </Card>
            ) : null}

            {reading ? (
              <Card style={{ gap: space[3] }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                  <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
                    <Text variant="body" color="strong">
                      Filled in from {photos.length === 1 ? 'your photo' : `${photos.length} photos`}
                    </Text>
                    {reading.sample ? <Text variant="meta">Sample values for now: reading labels isn’t built yet.</Text> : null}
                  </View>
                  <Button variant="plain" size="sm" onPress={() => setScanning(true)}>
                    Edit
                  </Button>
                </View>
                <View style={{ flexDirection: 'row', gap: space[2] }}>
                  {photos.map((uri, i) => (
                    <Image
                      key={uri}
                      source={{ uri }}
                      resizeMode="cover"
                      aria-label={`Photo ${i + 1} of the bag`}
                      style={{ width: 48, height: 64, borderRadius: radii.sm, backgroundColor: tones.ink.bg }}
                    />
                  ))}
                </View>
              </Card>
            ) : (
              <PressableScale role="button" aria-label="Scan the bag" onPress={() => setScanning(true)}>
                <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                  <Surface
                    tone="ink"
                    style={{ width: layout.hit, height: layout.hit, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="scan" size={24} color={tones.ink.text} />
                  </Surface>
                  <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
                    <Text variant="body" color="strong">
                      Scan the bag
                    </Text>
                    <Text variant="meta">Front and back photos fill this in.</Text>
                  </View>
                  <Icon name="chevron" size={20} color={color.inactive} />
                </Card>
              </PressableScale>
            )}

            <View style={{ gap: space[2.5] }}>
              <TextField
                inputRef={roasterRef}
                label="Roaster"
                value={d.roaster}
                onChangeText={(roaster) => set({ roaster })}
                placeholder="Who roasted it"
                autoCapitalize="words"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => nameRef.current?.focus()}
                error={errors.roaster}
                hint={fromPhotos('roaster')}
              />
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                {roasters.map((r) => (
                  <Chip key={r} selected={d.roaster === r} onPress={() => set({ roaster: r })}>
                    {r}
                  </Chip>
                ))}
              </View>
            </View>
            <TextField
              inputRef={nameRef}
              label="Coffee"
              value={d.name}
              onChangeText={(name) => set({ name })}
              placeholder="The name on the bag"
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => originRef.current?.focus()}
              error={errors.name}
              hint={fromPhotos('name')}
            />
            <TextField
              inputRef={originRef}
              label="Origin (optional)"
              value={d.origin}
              onChangeText={(origin) => set({ origin })}
              placeholder="e.g. Huila, Colombia"
              autoCapitalize="words"
              returnKeyType="done"
              hint={fromPhotos('origin') ?? fromLast('origin')}
            />
            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Roasted</Text>
              <RoastedChoice value={d.roastedDaysAgo} onChange={(roastedDaysAgo) => set({ roastedDaysAgo })} />
            </View>
            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Size</Text>
              <SizeChoice value={d.weight} onChange={(weight) => set({ weight })} />
            </View>
            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Usually brewed on</Text>
              <MethodChoice value={d.usual} onChange={(usual) => set({ usual })} />
            </View>
            <TextField
              label="Tasting notes (optional)"
              value={d.notes}
              onChangeText={(notes) => set({ notes })}
              placeholder="Raspberry, hibiscus, cacao nib"
              hint={fromPhotos('notes') ?? fromLast('notes') ?? 'Separate them with commas.'}
              returnKeyType="done"
            />
          </ScrollView>

          <IconButton
            icon="close"
            label="Close without adding"
            floating
            onPress={() => router.back()}
            style={{ position: 'absolute', top: headerTop + 6, left: layout.gutter }}
          />

          <EdgeFade edge="bottom" solid={footerH} />
          <View
            onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              paddingHorizontal: layout.gutter,
              paddingTop: space[2],
              paddingBottom: lift ? space[3] : Math.max(insets.bottom, space[3]),
            }}>
            <Button variant="primary" size="lg" icon="plus" onPress={submit} style={{ alignSelf: 'stretch' }}>
              Add to shelf
            </Button>
          </View>
          {scanning || asking ? null : <Picker id="repurchase" names={names} bottom={footerH + space[2]} />}
        </View>
      </View>
      {asking && match ? (
        <FloatingSheet
          title="Had this one before?"
          onClose={() => setAsking(false)}
          footer={
            <View style={{ gap: space[2] }}>
              <Button variant="primary" size="lg" icon="link" onPress={() => add(true)} style={{ alignSelf: 'stretch' }}>
                Same coffee, link them
              </Button>
              <Button size="lg" onPress={() => add(false)} style={{ alignSelf: 'stretch' }}>
                It’s a different one
              </Button>
            </View>
          }>
          <PastRow past={match} />
          <Text variant="body" color="muted">
            Linked bags keep their own details. You see the last one’s brews on the new bag’s page, to start from what worked.
          </Text>
        </FloatingSheet>
      ) : null}
      {scanning ? <LabelScanner photos={photos} onDone={read} onClose={() => setScanning(false)} /> : null}
    </Surface>
  );
}

/** Link, Card: "You've had this before", with the past bag and two answers. */
function Suggestion({ past, onAnswer }: { past: Past; onAnswer: (yes: boolean) => void }) {
  return (
    <Card style={{ gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1.5] }}>
        <Icon name="link" size={20} />
        <Text variant="label" color="accent">
          You’ve had this before
        </Text>
      </View>
      <PastRow past={past} />
      <Text variant="body">Link them to see the last bag’s brews on this one. Each keeps its own details.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[3] }}>
        <Button icon="link" onPress={() => onAnswer(true)}>
          Link them
        </Button>
        <Button variant="plain" onPress={() => onAnswer(false)}>
          It’s a different one
        </Button>
      </View>
    </Card>
  );
}

function PastRow({ past }: { past: Past }) {
  return (
    <View style={{ flexDirection: 'row', gap: space[3], alignItems: 'flex-start' }}>
      <Surface tone={past.tone} style={{ width: 44, height: 44, borderRadius: radii.sm, overflow: 'hidden' }} aria-hidden>
        <Texture id={past.texture} />
      </Surface>
      <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
        <Text variant="body" color="strong" numberOfLines={2}>
          {past.short} from {past.roaster}, {whenLine(past)}
        </Text>
        <Text variant="meta" tabular>
          {pastStory(past)}
        </Text>
      </View>
    </View>
  );
}
