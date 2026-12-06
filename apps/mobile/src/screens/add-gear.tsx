// Adding a grinder, brewer, kettle or scale, one question at a time. The name is a combo box: type, and common
// models show under "Create", which is the default. Only the questions the answer needs.
'use no memo'; // Reads gear and recipes straight from the in-memory stores, which re-render it through their version hooks.
import { Button, Card, Icon, PressableScale, SheetHeader, Surface, Text, TextField, color, layout, motion, radii, space, tones, useSheetHeader, type IconName, type SheetHeaderAction } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, View } from 'react-native';
import Reanimated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { grinders, typeOf, type MethodType } from '@/data/gear';
import { copyRecipe, makeStandard, recipesOf } from '@/data/recipes';
import { methods } from '@/data/sample';

import {
  brewerCatalog,
  brewerTypes,
  grinderCatalog,
  makeBrewer,
  makeGrinder,
  makeOther,
  otherCatalog,
  owned,
  scaleLabel,
  typeHint,
  typeLabel,
  type Kind,
  type Scale,
} from '@/data/gear-catalog';
import { useKeyboardLift } from '@/hooks/use-keyboard-lift';

const nb = ' ';

type Q = 'kind' | 'name' | 'scale' | 'range' | 'type' | 'grinder' | 'copy' | 'done';

export default function AddGearScreen() {
  const close = useClose();
  const router = useRouter();
  const [path, setPath] = useState<Q[]>(['kind']);
  const [kind, setKind] = useState<Kind>();
  const [name, setName] = useState('');
  const [scale, setScale] = useState<Scale>('stepless');
  const [min, setMin] = useState('0');
  const [max, setMax] = useState('10');
  const [type, setType] = useState<MethodType>();
  const [catalogName, setCatalogName] = useState<string>();
  const [tried, setTried] = useState(false);
  const [added, setAdded] = useState<{ name: string; grinderId?: string; copied?: number }>();
  const [grinderPick, setGrinderPick] = useState<string>();
  const [dir, setDir] = useState<1 | -1>(1);
  const q = path.at(-1)!;
  const go = (next: Q) => {
    setTried(false);
    setDir(1);
    setPath((p) => [...p, next]);
  };
  const back = () => {
    setDir(-1);
    setPath((p) => (p.length > 1 ? p.slice(0, -1) : p));
  };
  // A brewer of a type you already own can bring that one's recipes along.
  const brewerType = catalogName ? brewerCatalog.find((b) => b.name === catalogName)?.type : type;
  const sibling = kind === 'brewer' && brewerType ? methods.find((m) => typeOf(m) === brewerType) : undefined;

  // The questions still to come, for the counter. Custom answers add a few.
  const custom = !catalogName;
  const plan: Q[] =
    kind === 'grinder'
      ? custom
        ? ['kind', 'name', 'scale', 'range']
        : ['kind', 'name']
      : kind === 'brewer'
        ? custom
          ? ['kind', 'name', 'type', 'grinder', ...(sibling ? (['copy'] as Q[]) : [])]
          : ['kind', 'name', 'grinder', ...(sibling ? (['copy'] as Q[]) : [])]
        : ['kind', 'name'];
  const step = Math.min(path.length, plan.length);

  // Catalog models whose name holds what's typed, shown under Create.
  const typed = name.trim();
  const matches = typed ? catalogRows(kind).filter((c) => c.name.toLowerCase().includes(typed.toLowerCase())).slice(0, 4) : [];

  const finish = (opts: { grinder?: string; catalog?: string; copyFrom?: (typeof methods)[number] } = {}) => {
    const cat = opts.catalog ?? catalogName;
    if (kind === 'grinder') {
      const c = grinderCatalog.find((g) => g.name === cat);
      const g = makeGrinder(c ?? { name, scale, min: Number(min) || 0, max: Number(max) || 10 });
      setAdded({ name: g.name, grinderId: g.id });
    } else if (kind === 'brewer') {
      const c = brewerCatalog.find((b) => b.name === cat);
      const m = c
        ? makeBrewer({ name: c.name, short: c.short, type: c.type, grinder: opts.grinder, dose: c.dose, water: c.water })
        : makeBrewer({ name, type: type!, grinder: opts.grinder });
      let copied = 0;
      if (opts.copyFrom) {
        const from = recipesOf(opts.copyFrom);
        const copies = from.map((r) => copyRecipe(r, m));
        copied = copies.length;
        // The other brewer's standard becomes this one's too.
        if (copies[0]) makeStandard(copies[0]);
      }
      setAdded({ name: c?.name ?? m.name, copied });
    } else {
      const c = otherCatalog.find((o) => o.name === cat);
      makeOther(c ?? { name, kind: 'Accessory', icon: 'gear' });
      setAdded({ name: c?.name ?? name.trim() });
    }
    go('done');
  };

  const question = (
    {
      kind: 'What are you adding?',
      name: kind === 'grinder' ? 'Which grinder is it?' : kind === 'brewer' ? 'Which brewer is it?' : 'What’s it called?',
      scale: 'How does it count its settings?',
      range: 'What are its finest and coarsest settings?',
      type: `What kind of brewer is the ${name.trim() || 'new one'}?`,
      grinder: 'Which grinder do you use with it?',
      copy: `Start it with your ${sibling?.name ?? ''} recipes?`,
      done: added ? `The ${added.name} is in your gear.` : 'Added.',
    } as const
  )[q];

  const progress = q === 'done' ? 1 : step / Math.max(step, plan.length);
  // Back after the first question, close on it and once it's added.
  const closeAction = path.length > 1 && q !== 'done' ? { label: 'Previous question', icon: 'back' as const, onPress: back } : { label: 'Close without adding', onPress: close };
  const progressBar = (
    <>
      <View
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        style={{ flex: 1, height: 6, borderRadius: radii.full, backgroundColor: color.surfaceStrong, overflow: 'hidden' }}>
        <Fill progress={kind ? progress : 0.08} />
      </View>
      <Text variant="meta" tabular style={{ minWidth: 40, textAlign: 'right' }}>
        {q === 'done' ? 'Done' : kind ? `${step} / ${Math.max(step, plan.length)}` : ''}
      </Text>
    </>
  );

  return (
    <Sheet close={closeAction} center={progressBar}>
      <Step key={`${q}${path.length}`} dir={dir}>
        <Text variant="display" role="heading">
          {question}
        </Text>

        {q === 'kind' ? (
          <Card style={{ paddingVertical: space[1] }}>
            <Row first icon="gear" title="A grinder" detail="Its range comes with it, if it’s a common one." onPress={() => (setKind('grinder'), setCatalogName(undefined), go('name'))} />
            <Row icon="pourover" tone="green" title="A brewer" detail="It comes with a starter recipe." onPress={() => (setKind('brewer'), setCatalogName(undefined), go('name'))} />
            <Row icon="brew" title="A kettle or scale" detail="Just for the record." onPress={() => (setKind('other'), setCatalogName(undefined), go('name'))} />
          </Card>
        ) : null}

        {q === 'name' ? (
          <View style={{ gap: space[3] }}>
            <TextField
              label="Name"
              value={name}
              onChangeText={setName}
              placeholder={kind === 'grinder' ? 'e.g. Comandante or Mazzer Philos' : kind === 'brewer' ? 'e.g. V60 or Koar' : 'e.g. Stagg or Melodrip'}
              autoCapitalize="words"
              autoCorrect={false}
              autoFocus
              returnKeyType="next"
              error={tried && !typed ? 'Type a name to go on.' : undefined}
              hint={typed ? undefined : 'Common models show as you type.'}
              onSubmitEditing={() => create()}
            />
            {typed ? (
              <Card role="list" aria-label="Suggestions" style={{ paddingVertical: space[1] }}>
                <Row
                  first
                  icon="plus"
                  title={`Create “${typed}”`}
                  detail={kind === 'grinder' ? 'You set how it counts next.' : kind === 'brewer' ? 'You pick its kind next.' : 'Added as it is.'}
                  picked
                  onPress={() => create()}
                />
                {matches.map((c) => (
                  <Row
                    key={c.name}
                    icon={c.icon}
                    tone={c.tone}
                    title={c.name}
                    detail={c.detail}
                    done={owned(c.name)}
                    onPress={() => {
                      setName(c.name);
                      setCatalogName(c.name);
                      if (kind === 'brewer') go('grinder');
                      else finish({ catalog: c.name });
                    }}
                  />
                ))}
              </Card>
            ) : null}
          </View>
        ) : null}

        {q === 'scale' ? (
          <View style={{ gap: space[3] }}>
            <Card style={{ paddingVertical: space[1] }}>
              {(['clicks', 'dial', 'rotations', 'stepless'] as Scale[]).map((s, i) => (
                <Row
                  key={s}
                  first={i === 0}
                  icon="gear"
                  title={scaleLabel[s]}
                  detail={
                    s === 'clicks'
                      ? 'Counted from closed, like a Comandante.'
                      : s === 'dial'
                        ? 'Numbers printed on a dial.'
                        : s === 'rotations'
                          ? 'Turns plus a number, like 1.5.'
                          : 'No steps: any point on the dial.'
                  }
                  picked={scale === s}
                  onPress={() => (setScale(s), go('range'))}
                />
              ))}
            </Card>
            <Button variant="plain" onPress={() => finish()} style={{ alignSelf: 'flex-start' }}>
              Skip, add it stepless
            </Button>
          </View>
        ) : null}

        {q === 'range' ? (
          <View style={{ gap: space[4] }}>
            <View style={{ flexDirection: 'row', gap: space[3] }}>
              <TextField label="Finest" value={min} onChangeText={setMin} keyboardType="number-pad" style={{ flex: 1 }} />
              <TextField
                label="Coarsest"
                value={max}
                onChangeText={setMax}
                keyboardType="number-pad"
                error={tried && !(Number(max) > Number(min)) ? 'Above the finest.' : undefined}
                style={{ flex: 1 }}
              />
            </View>
            <Button icon="check" onPress={() => (Number(max) > Number(min) ? finish() : setTried(true))} style={{ alignSelf: 'flex-start' }}>
              Add grinder
            </Button>
          </View>
        ) : null}

        {q === 'type' ? (
          <Card style={{ paddingVertical: space[1] }}>
            {brewerTypes.map((t, i) => (
              <Row key={t} first={i === 0} icon={t === 'espresso' ? 'espresso' : t === 'moka' ? 'moka' : t === 'pour-over' ? 'pourover' : t === 'immersion' ? 'frenchpress' : 'other'} title={typeLabel[t]} detail={typeHint[t]} onPress={() => (setType(t), go('grinder'))} />
            ))}
          </Card>
        ) : null}

        {q === 'grinder' ? (
          <Card style={{ paddingVertical: space[1] }}>
            {grinders.map((g, i) => (
              <Row
                key={g.id}
                first={i === 0}
                icon="gear"
                title={g.name}
                detail={`${g.min}–${g.max} ${g.unit}`}
                onPress={() => {
                  setGrinderPick(g.id);
                  if (sibling) go('copy');
                  else finish({ grinder: g.id });
                }}
              />
            ))}
          </Card>
        ) : null}

        {q === 'copy' && sibling ? (
          <Card style={{ paddingVertical: space[1] }}>
            <Row
              first
              icon={sibling.kind}
              tone={sibling.tone}
              title={`Copy ${recipesOf(sibling).length === 1 ? 'its recipe' : `its ${recipesOf(sibling).length} recipes`}`}
              detail={recipesOf(sibling)
                .map((r) => r.name)
                .join(', ')}
              onPress={() => finish({ grinder: grinderPick, copyFrom: sibling })}
            />
            <Row icon="plus" title="Start fresh" detail="A starter recipe for its kind." onPress={() => finish({ grinder: grinderPick })} />
          </Card>
        ) : null}

        {q === 'done' ? (
          <View style={{ gap: space[3] }}>
            <Text variant="bodyLarge" color="muted">
              {kind === 'brewer'
                ? added?.copied
                  ? `It has your ${added.copied} ${sibling?.name ?? ''} recipe${added.copied === 1 ? '' : 's'}, as copies: changing one leaves the other.`
                  : 'It has a starter recipe. Open it on Gear to make it yours.'
                : kind === 'grinder'
                  ? 'Pick it as a brewer’s grinder and its settings start to collect.'
                  : 'It’s listed under Kettle and scale.'}
            </Text>
            <Button variant="primary" size="lg" icon="check" onPress={close} style={{ alignSelf: 'stretch' }}>
              Back to Gear
            </Button>
            {added?.grinderId ? (
              <Button onPress={() => router.replace({ pathname: '/grinder/[id]', params: { id: added.grinderId! } })} style={{ alignSelf: 'stretch' }}>
                Open the grinder
              </Button>
            ) : null}
            <Button
              variant="plain"
              onPress={() => {
                setPath(['kind']);
                setName('');
                setCatalogName(undefined);
                setAdded(undefined);
              }}>
              Add something else
            </Button>
          </View>
        ) : null}
      </Step>
    </Sheet>
  );

  function create() {
    if (!typed) return setTried(true);
    setCatalogName(undefined);
    if (kind === 'grinder') go('scale');
    else if (kind === 'brewer') go('type');
    else finish();
  }
}

function catalogRows(kind: Kind | undefined) {
  return kind === 'grinder'
    ? grinderCatalog.map((g) => ({ name: g.name, detail: `${g.min}–${g.max}${g.scale === 'stepless' ? ', stepless' : ` ${g.scale}`}`, icon: 'gear' as const, tone: 'soft' as const }))
    : kind === 'brewer'
      ? brewerCatalog.map((b) => ({
          name: b.name,
          detail: `${typeLabel[b.type]} · ${b.dose}${nb}g to ${b.water}${nb}g`,
          icon: b.icon,
          tone: b.type === 'pour-over' ? ('green' as const) : b.type === 'moka' ? ('orange' as const) : b.type === 'espresso' ? ('ink' as const) : ('blue' as const),
        }))
      : otherCatalog.map((o) => ({ name: o.name, detail: o.kind, icon: o.icon, tone: 'soft' as const }));
}

/** One question. It slides in from the side it came from, solid the whole way, so nothing flashes. */
function Step({ dir, children }: { dir: 1 | -1; children: ReactNode }) {
  const reduce = useReducedMotion();
  const [x] = useState(() => new Animated.Value(reduce ? 0 : dir * 48));
  useEffect(() => {
    Animated.timing(x, { toValue: 0, duration: motion.duration.base, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: true }).start();
  }, [x]);
  return <Animated.View style={{ gap: space[6], transform: [{ translateX: x }] }}>{children}</Animated.View>;
}

/** The progress bar's fill, easing to its new length. */
function Fill({ progress }: { progress: number }) {
  const [w, setW] = useState(0);
  const [x] = useState(() => new Animated.Value(progress));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    Animated.timing(x, { toValue: progress, duration: motion.duration.base, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: true }).start();
  }, [progress, x]);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ ...absolute }}>
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: w,
          borderRadius: radii.full,
          backgroundColor: color.primary,
          // Scaled from the left edge: translate by half the missing width, then scale.
          transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [-w / 2, 0] }) }, { scaleX: x }],
        }}
      />
    </View>
  );
}

const absolute = { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 } as const;


function useClose() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/gear'));
}

/** The add-gear sheet: back, progress and close pinned at the top, the question scrolling under it. */
/**
 * The add-gear sheet: back or close and the progress pinned in the shared sheet header, with the question
 * scrolling under its blur.
 */
function Sheet({ close, center, children }: { close: SheetHeaderAction; center: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { scrollY, top, contentTop, scrollProps } = useSheetHeader();
  const [keyboardRef, lift] = useKeyboardLift();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <View ref={keyboardRef} style={{ flex: 1, paddingBottom: lift }}>
        <Reanimated.ScrollView
          {...scrollProps}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: contentTop + space[4],
            paddingHorizontal: layout.gutter,
            paddingBottom: Math.max(insets.bottom, space[3]) + layout.section,
            gap: layout.section,
          }}>
          {children}
        </Reanimated.ScrollView>
        <SheetHeader title="Add gear" center={center} scrollY={scrollY} top={top} close={close} />
      </View>
    </Surface>
  );
}

/** A tappable row in a soft card: icon disc, name, detail, and a check when picked. */
function Row({
  icon,
  tone = 'soft',
  title,
  detail,
  picked,
  done,
  onPress,
  first,
}: {
  icon: IconName;
  tone?: 'soft' | 'green' | 'blue' | 'orange' | 'ink';
  title: string;
  detail?: string;
  picked?: boolean;
  /** Already in your gear: shown, not pickable. */
  done?: boolean;
  onPress?: () => void;
  first?: boolean;
}) {
  return (
    <PressableScale
      role="radio"
      aria-checked={!!picked}
      disabled={done}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
        paddingVertical: space[3],
        borderTopWidth: first ? 0 : 1,
        borderTopColor: color.divider,
        opacity: done ? 0.5 : 1,
      }}>
      <Surface
        tone={tone === 'soft' ? 'cream' : tone}
        style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={20} color={tones[tone === 'soft' ? 'cream' : tone].text} />
      </Surface>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong" numberOfLines={2}>
          {title}
        </Text>
        {detail ? (
          <Text variant="caption" tabular numberOfLines={2}>
            {done ? 'In your gear' : detail}
          </Text>
        ) : null}
      </View>
      {picked ? <Icon name="check" size={24} color={color.primary} /> : null}
    </PressableScale>
  );
}
