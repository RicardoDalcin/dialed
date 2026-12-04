// PROTO:brew-loop — Before the brew: three ways to say which bag and recipe a brew uses. Delete with src/proto.
// Axis: when the question is asked. On the timer (asked, beside Start) · Sheet first (asked, before the timer) · Assume (never asked, only offered).
import {
  Button,
  Card,
  Chip,
  HeroButton,
  Icon,
  IconButton,
  PressableScale,
  Surface,
  Text,
  Texture,
  layout,
  radii,
  space,
  type BoldTone,
} from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { daysOffRoast, grams, sortBags } from '@/data/format';
import { bagById, methodById, openBags, type Method } from '@/data/sample';
import { home } from '@/navigation';

import { Picker, useVariant } from '../picker';
import { ChoiceSheet, type SheetOption } from './choice-sheet';
import {
  beginBrew,
  chooseBag,
  chooseRecipe,
  getCurrent,
  recipeLine,
  recipeOptions,
  useLoop,
  type Current,
} from './store';
import { ProtoTimer } from './timer';

const names = ['On the timer', 'Sheet first', 'Assume'] as const;

export default function BeforeBrewProto() {
  const { method: id } = useLocalSearchParams<{ method: string }>();
  const method = methodById(id ?? '');
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const v = useVariant('brew-before');
  useLoop();
  // A fresh brew each time the timer opens.
  const [started] = useState(() => (method ? beginBrew(method) : undefined));
  const close = () => (router.canDismiss() ? router.dismissAll() : router.replace(home));

  if (!method || !started) {
    return (
      <Surface tone="cream" style={{ flex: 1, paddingTop: insets.top + 56, paddingHorizontal: layout.gutter, gap: 16 }}>
        <Text variant="title" role="heading">
          That brew method isn’t set up.
        </Text>
        <Button onPress={close} style={{ alignSelf: 'flex-start' }}>
          Back to Home
        </Button>
      </Surface>
    );
  }
  const current = getCurrent() ?? started;
  const finish = (elapsed: number) =>
    router.replace({ pathname: '/taste/[method]', params: { method: method.id, time: String(Math.round(elapsed)) } });

  const props = { method, current, onClose: close, onFinish: finish };
  return (
    <View style={{ flex: 1 }}>
      {v === 0 ? <OnTimer key="t" {...props} /> : v === 1 ? <SheetFirst key="s" {...props} /> : <Assume key="a" {...props} />}
      <Picker id="brew-before" names={names} top={insets.top + 60} />
    </View>
  );
}

type Props = { method: Method; current: Current; onClose: () => void; onFinish: (elapsed: number) => void };

const bagOptions = (current: Current): SheetOption[] => [
  ...sortBags(openBags).map((b) => ({
    key: b.id,
    title: b.short,
    detail: `${b.roaster} · ${grams(b.left)} left · ${daysOffRoast(b)} days`,
    tone: b.tone,
    selected: b.id === current.bagId,
  })),
  { key: '', title: 'No bag', detail: 'Pick it after the brew', selected: !current.bagId },
];

const pillFor = (m: Method, c: Current) => {
  const bag = c.bagId ? bagById(c.bagId) : undefined;
  return `${m.name} · ${bag ? bag.short : 'no bag'}`;
};

// --- 1. On the timer ------------------------------------------------------

/** The timer's ready state shows the bag and the recipe as two rows, each one tap from changing. */
function OnTimer({ method, current, onClose, onFinish }: Props) {
  const [open, setOpen] = useState<'bag' | 'recipe' | null>(null);
  const bag = current.bagId ? bagById(current.bagId) : undefined;
  const options = recipeOptions(method, bag);
  const picked = options.find((o) => o.source === current.source);

  const overlay =
    open === 'bag' ? (
      <ChoiceSheet
        title="Which bag?"
        options={bagOptions(current)}
        onPick={(k) => {
          chooseBag(k || undefined);
          setOpen(null);
        }}
        onClose={() => setOpen(null)}
      />
    ) : open === 'recipe' ? (
      <ChoiceSheet
        title="Start from"
        options={options.map((o) => ({
          key: o.source,
          title: `${o.title} · grind ${o.recipe.grind}`,
          detail: o.why,
          selected: o.source === current.source,
        }))}
        onPick={(k) => {
          const o = options.find((x) => x.source === k);
          if (o) chooseRecipe(o);
          setOpen(null);
        }}
        onClose={() => setOpen(null)}
      />
    ) : null;

  return (
    <ProtoTimer
      method={method}
      pill={pillFor(method, current)}
      onClose={onClose}
      onFinish={onFinish}
      overlay={overlay}
      ready={
        <View style={{ gap: space[1] }}>
          <Row
            label="Bag"
            value={bag ? bag.short : 'No bag'}
            detail={bag ? `${grams(bag.left)} left · ${daysOffRoast(bag)} days off roast` : 'You can pick it after the brew'}
            tone={bag?.tone}
            onPress={() => setOpen('bag')}
          />
          <Row
            label="Recipe"
            value={picked?.title ?? 'Your usual'}
            detail={recipeLine(method, current.recipe)}
            onPress={() => setOpen('recipe')}
          />
        </View>
      }
    />
  );
}

function Row({
  label,
  value,
  detail,
  tone,
  onPress,
}: {
  label: string;
  value: string;
  detail: string;
  tone?: BoldTone;
  onPress: () => void;
}) {
  return (
    <PressableScale
      role="button"
      aria-label={`${label}: ${value}. Change`}
      onPress={onPress}
      style={{ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[1] }}>
      {tone ? (
        <Surface tone={tone} style={{ width: 28, height: 28, borderRadius: radii.full }} />
      ) : (
        <Surface tone="soft" style={{ width: 28, height: 28, borderRadius: radii.full }} />
      )}
      <View style={{ flex: 1 }}>
        <Text variant="meta">{label}</Text>
        <Text variant="bodyLarge" color="strong" numberOfLines={1}>
          {value}
        </Text>
        <Text variant="caption" tabular numberOfLines={1}>
          {detail}
        </Text>
      </View>
      <Icon name="chevron" size={20} />
    </PressableScale>
  );
}

// --- 2. Sheet first --------------------------------------------------------

/** A short page before the timer: which bag, what to start from, then Start. */
function SheetFirst({ method, current, onClose, onFinish }: Props) {
  const insets = useSafeAreaInsets();
  const [ready, setReady] = useState(false);
  const bag = current.bagId ? bagById(current.bagId) : undefined;
  const options = recipeOptions(method, bag);
  const picked = options.find((o) => o.source === current.source) ?? options[0]!;

  if (ready) {
    return <ProtoTimer method={method} pill={pillFor(method, current)} onClose={onClose} onFinish={onFinish} />;
  }

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingHorizontal: layout.gutter, paddingBottom: 140 + insets.bottom }}>
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 420 }}>
          <Texture id="c-taste-bg" fade />
        </View>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="close" label="Close" onPress={onClose} />
        </View>
        <Text variant="meta" style={{ marginTop: 48 }}>
          {method.name}
        </Text>
        <Text variant="title" role="heading" style={{ marginTop: space[1] }}>
          {bag ? `${bag.short}, from ${picked.title.toLowerCase()}?` : 'Which coffee is in the grinder?'}
        </Text>

        <Text variant="label" role="heading" style={{ marginTop: layout.section, marginBottom: 12 }}>
          Bag
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {sortBags(openBags).map((b) => (
            <Chip key={b.id} selected={b.id === current.bagId} onPress={() => chooseBag(b.id)}>
              {b.short}
            </Chip>
          ))}
          <Chip selected={!current.bagId} onPress={() => chooseBag(undefined)}>
            No bag
          </Chip>
        </View>

        <Text variant="label" role="heading" style={{ marginTop: layout.section, marginBottom: 12 }}>
          Start from
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {options.map((o) => (
            <Chip key={o.source} selected={o.source === current.source} onPress={() => chooseRecipe(o)}>
              {o.title}
            </Chip>
          ))}
        </View>

        <Card style={{ marginTop: layout.section, gap: space[1] }}>
          <Text variant="label" color="accent">
            {picked.title}
          </Text>
          <Text variant="bodyLarge" tabular>
            {recipeLine(method, picked.recipe)}
          </Text>
          <Text variant="meta">{picked.why}</Text>
        </Card>
      </ScrollView>
      <View style={{ position: 'absolute', left: layout.gutter, right: layout.gutter, bottom: Math.max(insets.bottom, 12) }}>
        <HeroButton title={`Start ${method.name}`} detail={recipeLine(method, picked.recipe)} icon={method.kind} onPress={() => setReady(true)} />
      </View>
    </Surface>
  );
}

// --- 3. Assume -------------------------------------------------------------

/** Nothing is asked: the pill says which bag it assumed, and tapping it changes the bag, even mid-brew. */
function Assume({ method, current, onClose, onFinish }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <ProtoTimer
      method={method}
      pill={pillFor(method, current)}
      onPill={() => setOpen(true)}
      pillLabel="Change the bag"
      onClose={onClose}
      onFinish={onFinish}
      overlay={
        open ? (
          <ChoiceSheet
            title="Which bag is this?"
            options={bagOptions(current)}
            onPick={(k) => {
              chooseBag(k || undefined);
              setOpen(false);
            }}
            onClose={() => setOpen(false)}
          />
        ) : null
      }
    />
  );
}
