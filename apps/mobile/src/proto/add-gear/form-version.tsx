// PROTO:add-gear — Form: one plain page. Name first, with common models as chips that fill the rest in. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Button, Chip, ChoiceGroup, Text, TextField, space } from '@dialed/native-ui';
import { useRef, useState } from 'react';
import { View, type TextInputInstance } from 'react-native';

import { grinders, type MethodType } from '@/data/gear';

import {
  brewerCatalog,
  brewerTypes,
  grinderCatalog,
  makeBrewer,
  makeGrinder,
  makeOther,
  otherCatalog,
  scaleLabel,
  typeHint,
  typeLabel,
  type Kind,
  type Scale,
} from './catalog';
import { Sheet, useClose } from './shared';

const scales: Scale[] = ['clicks', 'dial', 'rotations', 'stepless'];
const num = (s: string) => (s.trim() === '' || Number.isNaN(Number(s)) ? undefined : Number(s));

export function FormVersion() {
  const close = useClose();
  const [kind, setKind] = useState<Kind | null>(null);
  const [name, setName] = useState('');
  const [tried, setTried] = useState(false);
  // Grinder
  const [scale, setScale] = useState<Scale>('stepless');
  const [min, setMin] = useState('0');
  const [max, setMax] = useState('10');
  const [kindLine, setKindLine] = useState<string>();
  // Brewer
  const [type, setType] = useState<MethodType | null>(null);
  const [short, setShort] = useState<string>();
  const [grinder, setGrinder] = useState(grinders[0]?.id);
  const [dose, setDose] = useState('');
  const [water, setWater] = useState('');
  // Kettle or scale
  const [thing, setThing] = useState<'kettle' | 'scale' | 'other' | null>(null);
  const [temp, setTemp] = useState<'yes' | 'no' | null>(null);

  const nameRef = useRef<TextInputInstance>(null);
  const waterRef = useRef<TextInputInstance>(null);
  const maxRef = useRef<TextInputInstance>(null);

  const q = name.trim().toLowerCase();
  const pool =
    kind === 'grinder' ? grinderCatalog.map((g) => g.name) : kind === 'brewer' ? brewerCatalog.map((b) => b.name) : otherCatalog.map((o) => o.name);
  const suggestions = pool.filter((n) => n !== name && (!q || n.toLowerCase().includes(q))).slice(0, 4);

  const fill = (n: string) => {
    setName(n);
    const g = grinderCatalog.find((x) => x.name === n);
    if (g) {
      setScale(g.scale);
      setMin(String(g.min));
      setMax(String(g.max));
      setKindLine(g.kind);
    }
    const b = brewerCatalog.find((x) => x.name === n);
    if (b) {
      setType(b.type);
      setShort(b.short);
      setDose(String(b.dose));
      setWater(String(b.water));
    }
    const o = otherCatalog.find((x) => x.name === n);
    if (o) {
      setThing(o.icon === 'brew' ? 'kettle' : 'scale');
      if (o.icon === 'brew') setTemp(o.kind.includes('with') ? 'yes' : 'no');
    }
  };

  const errors = {
    kind: !kind ? 'Pick what you’re adding.' : undefined,
    name: !name.trim() ? 'Add a name.' : undefined,
    range:
      kind === 'grinder' && (num(min) === undefined || num(max) === undefined || num(max)! <= num(min)!)
        ? 'The finest setting has to be below the coarsest.'
        : undefined,
    type: kind === 'brewer' && !type ? 'Pick what kind it is.' : undefined,
  };
  const show = (k: keyof typeof errors) => (tried ? errors[k] : undefined);

  const add = () => {
    if (Object.values(errors).some(Boolean)) {
      setTried(true);
      if (errors.name) nameRef.current?.focus();
      return;
    }
    if (kind === 'grinder') makeGrinder({ name, kind: kindLine, scale, min: num(min), max: num(max) });
    else if (kind === 'brewer') makeBrewer({ name, short, type: type!, grinder, dose: num(dose), water: num(water) });
    else
      makeOther({
        name,
        kind: thing === 'kettle' ? `Kettle${temp === 'yes' ? ', with temperature control' : temp === 'no' ? ', no temperature control' : ''}` : thing === 'scale' ? 'Scale' : 'Accessory',
        icon: thing === 'kettle' ? 'brew' : 'gear',
      });
    close();
  };

  return (
    <Sheet
      footer={
        <Button variant="primary" size="lg" icon="plus" onPress={add} style={{ alignSelf: 'stretch' }}>
          Add to gear
        </Button>
      }>
      <View style={{ gap: space[2] }}>
        <Text variant="label">What are you adding?</Text>
        <ChoiceGroup
          label="What are you adding?"
          value={kind}
          onChange={(k) => {
            setKind(k);
            setName('');
          }}
          options={[
            { value: 'grinder', label: 'Grinder' },
            { value: 'brewer', label: 'Brewer' },
            { value: 'other', label: 'Other' },
          ]}
        />
        {show('kind') || !kind ? (
          <Text variant="meta" color={show('kind') ? 'accent' : 'muted'}>
            {show('kind') ?? 'Pick one and the form fits it. Common models fill themselves in.'}
          </Text>
        ) : null}
      </View>

      {kind ? (
        <View style={{ gap: space[2.5] }}>
          <TextField
            inputRef={nameRef}
            label="Name"
            value={name}
            onChangeText={(n) => {
              setName(n);
              setShort(undefined);
            }}
            placeholder={kind === 'grinder' ? 'e.g. Comandante C40' : kind === 'brewer' ? 'e.g. Hario V60' : 'e.g. Fellow Stagg EKG'}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            error={show('name')}
          />
          {suggestions.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
              {suggestions.map((n) => (
                <Chip key={n} onPress={() => fill(n)}>
                  {n}
                </Chip>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      {kind === 'grinder' ? (
        <>
          <View style={{ gap: space[2.5] }}>
            <Text variant="label">How it counts</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
              {scales.map((s) => (
                <Chip key={s} selected={scale === s} onPress={() => setScale(s)}>
                  {scaleLabel[s]}
                </Chip>
              ))}
            </View>
          </View>
          <View style={{ gap: space[1.5] }}>
            <View style={{ flexDirection: 'row', gap: space[3] }}>
              <TextField
                label="Finest"
                value={min}
                onChangeText={setMin}
                keyboardType="number-pad"
                returnKeyType="next"
                onSubmitEditing={() => maxRef.current?.focus()}
                style={{ flex: 1 }}
              />
              <TextField inputRef={maxRef} label="Coarsest" value={max} onChangeText={setMax} keyboardType="number-pad" returnKeyType="done" style={{ flex: 1 }} />
            </View>
            <Text variant="meta" color={show('range') ? 'accent' : 'muted'}>
              {show('range') ?? 'The numbers on the grinder at its finest and coarsest.'}
            </Text>
          </View>
        </>
      ) : null}

      {kind === 'brewer' ? (
        <>
          <View style={{ gap: space[2.5] }}>
            <Text variant="label">What kind it is</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
              {brewerTypes.map((t) => (
                <Chip key={t} selected={type === t} onPress={() => setType(t)}>
                  {typeLabel[t]}
                </Chip>
              ))}
            </View>
            <Text variant="meta" color={show('type') ? 'accent' : 'muted'}>
              {show('type') ?? (type ? typeHint[type] : 'It decides what its recipe holds.')}
            </Text>
          </View>
          <View style={{ gap: space[2.5] }}>
            <Text variant="label">Ground on</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
              {grinders.map((g) => (
                <Chip key={g.id} selected={grinder === g.id} onPress={() => setGrinder(g.id)}>
                  {g.name}
                </Chip>
              ))}
            </View>
          </View>
          <View style={{ gap: space[1.5] }}>
            <View style={{ flexDirection: 'row', gap: space[3] }}>
              <TextField
                label="Dose (optional)"
                value={dose}
                onChangeText={setDose}
                placeholder="15"
                keyboardType="number-pad"
                returnKeyType="next"
                onSubmitEditing={() => waterRef.current?.focus()}
                style={{ flex: 1 }}
              />
              <TextField
                inputRef={waterRef}
                label={type === 'espresso' ? 'Yield (optional)' : 'Water (optional)'}
                value={water}
                onChangeText={setWater}
                placeholder="250"
                keyboardType="number-pad"
                returnKeyType="done"
                style={{ flex: 1 }}
              />
            </View>
            <Text variant="meta">In grams. Left empty, it starts from a usual recipe for its kind.</Text>
          </View>
        </>
      ) : null}

      {kind === 'other' ? (
        <>
          <ChoiceGroup
            label="Which is it?"
            value={thing}
            onChange={setThing}
            options={[
              { value: 'kettle', label: 'Kettle' },
              { value: 'scale', label: 'Scale' },
              { value: 'other', label: 'Other' },
            ]}
          />
          {thing === 'kettle' ? (
            <View style={{ gap: space[2.5] }}>
              <Text variant="label">Can you set its temperature?</Text>
              <ChoiceGroup
                label="Temperature control"
                value={temp}
                onChange={setTemp}
                options={[
                  { value: 'yes', label: 'Yes' },
                  { value: 'no', label: 'No' },
                ]}
              />
            </View>
          ) : null}
        </>
      ) : null}
    </Sheet>
  );
}
