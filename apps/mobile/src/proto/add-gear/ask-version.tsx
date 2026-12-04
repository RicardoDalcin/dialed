// PROTO:add-gear — Ask: one question at a time, each answer a big row you tap. Only the questions the answer needs. Delete with src/proto.
import { Button, Card, Text, TextField, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import Animated, { Easing, FadeIn, ReduceMotion } from 'react-native-reanimated';

import { grinders, type MethodType } from '@/data/gear';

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
} from './catalog';
import { Row, Sheet, useClose } from './shared';

// On web, reanimated's `entering` leaves the element hidden; skip it there.
const enter = Platform.OS !== 'web' ? FadeIn.duration(200).easing(Easing.bezier(0.23, 1, 0.32, 1)).reduceMotion(ReduceMotion.System) : undefined;
const nb = ' ';

type Q = 'kind' | 'which' | 'name' | 'scale' | 'range' | 'type' | 'grinder' | 'done';

export function AskVersion() {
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
  const [added, setAdded] = useState<{ name: string; grinderId?: string }>();
  const q = path.at(-1)!;
  const go = (next: Q) => {
    setTried(false);
    setPath((p) => [...p, next]);
  };
  const back = () => setPath((p) => (p.length > 1 ? p.slice(0, -1) : p));

  // The questions still to come, for the counter. Custom answers add a few.
  const custom = !catalogName;
  const plan: Q[] =
    kind === 'grinder'
      ? custom
        ? ['kind', 'which', 'name', 'scale', 'range']
        : ['kind', 'which']
      : kind === 'brewer'
        ? custom
          ? ['kind', 'which', 'name', 'type', 'grinder']
          : ['kind', 'which', 'grinder']
        : kind === 'other' && custom
          ? ['kind', 'which', 'name']
          : ['kind', 'which'];
  const step = Math.min(path.length, plan.length);

  const finish = (opts: { grinder?: string; catalog?: string } = {}) => {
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
      setAdded({ name: c?.name ?? m.name });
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
      which: kind === 'grinder' ? 'Which grinder?' : kind === 'brewer' ? 'Which brewer?' : 'Which one?',
      name: 'What’s it called?',
      scale: 'How does it count its settings?',
      range: 'What are its finest and coarsest settings?',
      type: `What kind of brewer is the ${name.trim() || 'new one'}?`,
      grinder: 'Which grinder do you use with it?',
      done: added ? `The ${added.name} is in your gear.` : 'Added.',
    } as const
  )[q];

  return (
    <Sheet>
      {q !== 'done' ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
          <Text variant="meta" tabular>
            {kind ? `${step} of ${Math.max(step, plan.length)}` : 'A few quick questions'}
          </Text>
          {path.length > 1 ? (
            <Button variant="plain" size="sm" onPress={back}>
              Back
            </Button>
          ) : null}
        </View>
      ) : null}

      <Animated.View key={`${q}${path.length}`} entering={enter} style={{ gap: space[6] }}>
        <Text variant="display" role="heading">
          {question}
        </Text>

        {q === 'kind' ? (
          <Card style={{ paddingVertical: space[1] }}>
            <Row first icon="gear" title="A grinder" detail="Its range comes with it, if it’s a common one." onPress={() => (setKind('grinder'), setCatalogName(undefined), go('which'))} />
            <Row icon="pourover" tone="green" title="A brewer" detail="It comes with a starter recipe." onPress={() => (setKind('brewer'), setCatalogName(undefined), go('which'))} />
            <Row icon="brew" title="A kettle or scale" detail="Just for the record." onPress={() => (setKind('other'), setCatalogName(undefined), go('which'))} />
          </Card>
        ) : null}

        {q === 'which' ? (
          <Card style={{ paddingVertical: space[1] }}>
            {(kind === 'grinder'
              ? grinderCatalog.map((g) => ({ name: g.name, detail: `${g.min}–${g.max}${g.scale === 'stepless' ? ', stepless' : ` ${g.scale}`}`, icon: 'gear' as const, tone: 'soft' as const }))
              : kind === 'brewer'
                ? brewerCatalog.map((b) => ({
                    name: b.name,
                    detail: `${typeLabel[b.type]} · ${b.dose}${nb}g to ${b.water}${nb}g`,
                    icon: b.icon,
                    tone: b.type === 'pour-over' ? ('green' as const) : b.type === 'moka' ? ('orange' as const) : b.type === 'espresso' ? ('ink' as const) : ('blue' as const),
                  }))
                : otherCatalog.map((o) => ({ name: o.name, detail: o.kind, icon: o.icon, tone: 'soft' as const }))
            ).map((c, i) => (
              <Row
                key={c.name}
                first={i === 0}
                icon={c.icon}
                tone={c.tone}
                title={c.name}
                detail={c.detail}
                done={owned(c.name)}
                onPress={() => {
                  setCatalogName(c.name);
                  if (kind === 'brewer') go('grinder');
                  else finish({ catalog: c.name });
                }}
              />
            ))}
            <Row icon="plus" title="Something else" detail="You’ll name it next." onPress={() => (setCatalogName(undefined), go('name'))} />
          </Card>
        ) : null}

        {q === 'name' ? (
          <View style={{ gap: space[4] }}>
            <TextField
              label="Name"
              value={name}
              onChangeText={setName}
              placeholder={kind === 'grinder' ? 'e.g. Mazzer Philos' : kind === 'brewer' ? 'e.g. Koar' : 'e.g. Melodrip'}
              autoCapitalize="words"
              autoFocus
              returnKeyType="next"
              error={tried && !name.trim() ? 'Add a name to go on.' : undefined}
              hint={kind === 'grinder' ? 'That’s all it needs. The next two are optional.' : undefined}
              onSubmitEditing={() => next()}
            />
            <View style={{ flexDirection: 'row', gap: space[2], flexWrap: 'wrap' }}>
              <Button icon="arrow" onPress={() => next()}>
                {kind === 'other' ? 'Add it' : 'Next'}
              </Button>
              {kind === 'grinder' ? (
                <Button variant="plain" onPress={() => (name.trim() ? finish() : setTried(true))}>
                  Skip, add it stepless
                </Button>
              ) : null}
            </View>
          </View>
        ) : null}

        {q === 'scale' ? (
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
              <Row key={g.id} first={i === 0} icon="gear" title={g.name} detail={`${g.min}–${g.max} ${g.unit}`} onPress={() => finish({ grinder: g.id })} />
            ))}
          </Card>
        ) : null}

        {q === 'done' ? (
          <View style={{ gap: space[3] }}>
            <Text variant="bodyLarge" color="muted">
              {kind === 'brewer'
                ? 'It has a starter recipe. Open it on Gear to make it yours.'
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
      </Animated.View>
    </Sheet>
  );

  function next() {
    if (!name.trim()) return setTried(true);
    if (kind === 'grinder') go('scale');
    else if (kind === 'brewer') go('type');
    else finish();
  }
}
