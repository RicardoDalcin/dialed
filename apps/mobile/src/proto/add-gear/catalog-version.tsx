// PROTO:add-gear — Catalog: pick a common model and its range or starter recipe comes with it. Anything else by name. Delete with src/proto.
'use no memo'; // Reads gear and recipes straight from the in-memory store; a prototype, so no compiler memo.
import { Button, Card, Chip, ChoiceGroup, Text, TextField, space } from '@dialed/native-ui';
import { useState } from 'react';
import { View } from 'react-native';

import { grinderOf, grinders, typeOf } from '@/data/gear';
import { methods } from '@/data/sample';

import {
  brewerCatalog,
  brewerTypes,
  grinderCatalog,
  kindLabel,
  makeBrewer,
  makeGrinder,
  makeOther,
  otherCatalog,
  owned,
  typeHint,
  typeLabel,
  type Kind,
} from './catalog';
import { Row, Sheet, useClose } from './shared';

const nb = ' ';

export function CatalogVersion() {
  const close = useClose();
  const [kind, setKind] = useState<Kind | null>('brewer');
  const [picked, setPicked] = useState<string | null>(null);
  const [custom, setCustom] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<(typeof brewerTypes)[number] | null>(null);
  const [tried, setTried] = useState(false);
  const brewer = brewerCatalog.find((b) => b.name === picked);
  const pickedType = custom ? type : brewer?.type;
  // The grinder this type of brewer already uses, else the first one.
  const sameType = pickedType ? methods.find((m) => typeOf(m) === pickedType) : undefined;
  const usual = sameType ? grinderOf(sameType) : undefined;
  const [grinder, setGrinder] = useState<string | null>(null);
  const grinderId = grinder ?? usual?.id ?? grinders[0]?.id;

  const switchKind = (k: Kind) => {
    setKind(k);
    setPicked(null);
    setCustom(false);
    setTried(false);
  };
  const pick = (n: string) => {
    setPicked(n);
    setCustom(false);
    setTried(false);
  };

  const missing = custom ? (!name.trim() ? 'name' : kind === 'brewer' && !type ? 'type' : null) : !picked ? 'pick' : null;
  const add = () => {
    if (missing) return setTried(true);
    if (kind === 'grinder') {
      const c = grinderCatalog.find((g) => g.name === picked);
      makeGrinder(custom || !c ? { name } : c);
    } else if (kind === 'brewer') {
      if (custom) makeBrewer({ name, type: type!, grinder: grinderId });
      else makeBrewer({ name: brewer!.name, short: brewer!.short, type: brewer!.type, grinder: grinderId, dose: brewer!.dose, water: brewer!.water });
    } else {
      const c = otherCatalog.find((o) => o.name === picked);
      makeOther(custom || !c ? { name, kind: 'Accessory', icon: 'gear' } : c);
    }
    close();
  };

  return (
    <Sheet
      footer={
        <Button variant="primary" size="lg" icon="plus" onPress={add} style={{ alignSelf: 'stretch' }}>
          Add to gear
        </Button>
      }>
      <View style={{ gap: space[2.5] }}>
        <Text variant="label">What are you adding?</Text>
        <ChoiceGroup
          label="What are you adding?"
          value={kind}
          onChange={switchKind}
          options={[
            { value: 'grinder', label: 'Grinder' },
            { value: 'brewer', label: 'Brewer' },
            { value: 'other', label: 'Other' },
          ]}
        />
      </View>

      {kind ? (
        <View style={{ gap: space[2] }}>
          <Text variant="label" role="heading">
            {kind === 'other' ? 'Kettles and scales' : `Common ${kindLabel[kind].toLowerCase()}s`}
          </Text>
          <Card style={{ paddingVertical: space[1] }}>
            {kind === 'grinder'
              ? grinderCatalog.map((g, i) => (
                  <Row
                    key={g.name}
                    first={i === 0}
                    icon="gear"
                    title={g.name}
                    detail={`${g.kind} · ${g.min}–${g.max}${g.scale === 'stepless' ? ', stepless' : ''}`}
                    picked={picked === g.name}
                    done={owned(g.name)}
                    onPress={() => pick(g.name)}
                  />
                ))
              : kind === 'brewer'
                ? brewerCatalog.map((b, i) => (
                    <Row
                      key={b.name}
                      first={i === 0}
                      icon={b.icon}
                      tone={b.type === 'pour-over' ? 'green' : b.type === 'moka' ? 'orange' : b.type === 'espresso' ? 'ink' : 'blue'}
                      title={b.name}
                      detail={`${typeLabel[b.type]} · starts at ${b.dose}${nb}g to ${b.water}${nb}g`}
                      picked={picked === b.name}
                      done={owned(b.name)}
                      onPress={() => pick(b.name)}
                    />
                  ))
                : otherCatalog.map((o, i) => (
                    <Row
                      key={o.name}
                      first={i === 0}
                      icon={o.icon}
                      title={o.name}
                      detail={o.kind}
                      picked={picked === o.name}
                      done={owned(o.name)}
                      onPress={() => pick(o.name)}
                    />
                  ))}
            <Row
              icon="plus"
              title="Not listed? Add your own"
              detail={kind === 'grinder' ? 'Just a name. It starts stepless, 0 to 10.' : kind === 'brewer' ? 'A name and what kind it is.' : 'Just a name.'}
              picked={custom}
              onPress={() => {
                setCustom(true);
                setPicked(null);
                setTried(false);
              }}
            />
          </Card>
          {tried && missing === 'pick' ? (
            <Text variant="meta" color="accent">
              Pick one from the list, or add your own.
            </Text>
          ) : null}
        </View>
      ) : null}

      {custom ? (
        <View style={{ gap: space[4] }}>
          <TextField
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder={kind === 'grinder' ? 'e.g. Mazzer Philos' : kind === 'brewer' ? 'e.g. Koar' : 'e.g. Melodrip'}
            autoCapitalize="words"
            autoFocus
            returnKeyType="done"
            error={tried && missing === 'name' ? 'Add a name.' : undefined}
          />
          {kind === 'brewer' ? (
            <View style={{ gap: space[2] }}>
              <Text variant="label">What kind is it?</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
                {brewerTypes.map((t) => (
                  <Chip key={t} selected={type === t} onPress={() => setType(t)}>
                    {typeLabel[t]}
                  </Chip>
                ))}
              </View>
              <Text variant="meta" color={tried && missing === 'type' ? 'accent' : 'muted'}>
                {type ? typeHint[type] : tried ? 'Pick what kind it is. It decides what its recipe holds.' : 'It decides what its recipe holds.'}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {kind === 'brewer' && (brewer || (custom && type)) ? (
        <View style={{ gap: space[2] }}>
          <Text variant="label">Ground on</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {grinders.map((g) => (
              <Chip key={g.id} selected={grinderId === g.id} onPress={() => setGrinder(g.id)}>
                {g.name}
              </Chip>
            ))}
          </View>
          <Text variant="meta">You can change its recipe after, from Gear.</Text>
        </View>
      ) : null}
    </Sheet>
  );
}
