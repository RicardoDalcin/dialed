// New bag: a sheet over whatever opened it. Everything on one page under a live
// preview of the bag's card; photos of the labels can fill it in. A coffee you've had
// before is asked about once, on Add to shelf, to link the two bags.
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
import { FloatingSheet } from '@/components/floating-sheet';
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
import { findSame, linkPast, pastBags, pastStory, whenLine, type Past } from '@/data/same-coffee';

/** The draft a past bag fills in: only empty fields, so the roast date and anything typed stay yours. */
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

export default function NewBagScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // `?again=<bag id>`: Add it again on a finished bag, so the form starts as that coffee.
  const { scan, again } = useLocalSearchParams<{ scan?: string; again?: string }>();
  const [from] = useState(() => (again ? pastBags().find((x) => x.id === again) : undefined));
  const [d, setD] = useState<Draft>(() => (from ? fillFrom(emptyDraft, from) : emptyDraft));
  const [tried, setTried] = useState(false);
  const set = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const roasterRef = useRef<TextInputInstance>(null);
  const nameRef = useRef<TextInputInstance>(null);
  const originRef = useRef<TextInputInstance>(null);
  const errors = tried ? missing(d) : { roaster: undefined, name: undefined };
  const [look] = useState(nextLook);
  const [roasters] = useState(knownRoasters);
  // Everything scrolls, title included, under the pinned close button; the footer floats over it.
  const headerTop = Platform.OS === 'ios' ? space[2] : insets.top;
  const [footerH, setFooterH] = useState(60 + space[2] + Math.max(insets.bottom, space[3]));
  const [keyboardRef, lift] = useKeyboardLift();

  // `?scan=1` opens straight into the camera: Home's "Scan a bag".
  const [scanning, setScanning] = useState(scan === '1');
  const [photos, setPhotos] = useState<string[]>([]);
  const [reading, setReading] = useState<LabelReading>();
  // A field still holding what the photos gave says so, until you change it.
  const fromPhotos = (k: 'roaster' | 'name' | 'origin' | 'notes') =>
    reading?.[k] !== undefined && d[k] === reading[k] ? 'From the photos. Check it.' : undefined;
  const fromLast = (k: 'origin' | 'notes') =>
    from && d[k] && d[k] === fillFrom(emptyDraft, from)[k] ? 'From your last bag. Check it.' : undefined;
  // A coffee you've had: asked about once, on Add to shelf.
  const [asking, setAsking] = useState<Past>();

  const read = async (taken: string[]) => {
    const r = await readLabels(taken);
    const { sample: _, ...fields } = r;
    setD((x) => ({ ...x, ...fields }));
    setPhotos(taken);
    setReading(r);
    setTried(false);
    setScanning(false);
  };

  const submit = () => {
    const m = missing(d);
    if (m.roaster || m.name) {
      setTried(true);
      (m.roaster ? roasterRef : nameRef).current?.focus();
      return;
    }
    const match = findSame(d);
    if (match) {
      setAsking(match);
      return;
    }
    add();
  };

  const add = (link?: Past) => {
    const bag = bagFromDraft(d, look);
    if (link) bag.coffee = linkPast(link);
    addBag(bag);
    if (router.canGoBack()) router.back();
    router.push({ pathname: '/bag/[id]', params: { id: bag.id } });
  };

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      {/* Padded by what the keyboard covers; the inner view shrinks, so the footer rides on it. */}
      <View ref={keyboardRef} style={{ flex: 1, paddingBottom: lift }}>
        <View style={{ flex: 1 }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            scrollIndicatorInsets={{ top: headerTop, bottom: footerH }}
            contentContainerStyle={{
              paddingTop: headerTop,
              paddingHorizontal: layout.gutter,
              paddingBottom: footerH + layout.section,
              gap: layout.section,
            }}>
            {/* The title sits beside the close button, then scrolls away with the form. */}
            <View style={{ height: 56, alignItems: 'center', justifyContent: 'center', marginBottom: -layout.section }}>
              <Text variant="label" role="heading">
                New bag
              </Text>
            </View>
            {/* The card it'll be on the shelf, filling in as you type. */}
            <View style={{ alignItems: 'center', paddingTop: space[2] }} aria-hidden>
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

            {reading ? (
              <Card style={{ gap: space[3] }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
                  <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
                    <Text variant="body" color="strong">
                      Filled in from {photos.length === 1 ? 'your photo' : `${photos.length} photos`}
                    </Text>
                    {reading.sample ? (
                      <Text variant="meta">Sample values for now: reading labels isn’t built yet.</Text>
                    ) : null}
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

          {/* Pinned, and floating like the App Store's close button: content runs under it. */}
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
              // Over the keyboard the home indicator's inset doesn't apply.
              paddingBottom: lift ? space[3] : Math.max(insets.bottom, space[3]),
            }}>
            <Button variant="primary" size="lg" icon="plus" onPress={submit} style={{ alignSelf: 'stretch' }}>
              Add to shelf
            </Button>
          </View>
        </View>
      </View>
      {asking ? (
        <FloatingSheet
          title="Had this one before?"
          onClose={() => setAsking(undefined)}
          footer={
            <View style={{ gap: space[2] }}>
              <Button variant="primary" size="lg" onPress={() => add(asking)} style={{ alignSelf: 'stretch' }}>
                Same coffee, link them
              </Button>
              <Button size="lg" onPress={() => add()} style={{ alignSelf: 'stretch' }}>
                It’s a different one
              </Button>
            </View>
          }>
          <View style={{ flexDirection: 'row', gap: space[3], alignItems: 'flex-start' }}>
            <Surface tone={asking.tone} style={{ width: 44, height: 44, borderRadius: radii.sm, overflow: 'hidden' }} aria-hidden>
              <Texture id={asking.texture} />
            </Surface>
            <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
              <Text variant="body" color="strong" numberOfLines={2}>
                {asking.short} from {asking.roaster}, {whenLine(asking)}
              </Text>
              <Text variant="meta" tabular>
                {pastStory(asking)}
              </Text>
            </View>
          </View>
          <Text variant="body" color="muted">
            Linked bags keep their own details. You see the last one’s brews on the new bag’s page, to start from what worked.
          </Text>
        </FloatingSheet>
      ) : null}
      {scanning ? <LabelScanner photos={photos} onDone={read} onClose={() => setScanning(false)} /> : null}
    </Surface>
  );
}
