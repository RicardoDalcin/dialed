// PROTO:edit-bag — "In place": one fact of the bag in a small sheet, saved on its own. Delete with src/proto.
import { Button, Chip, ChoiceGroup, Text, TextField, space } from '@dialed/native-ui';
import { useState } from 'react';
import { View } from 'react-native';

import { MethodChoice, RoastedChoice, SizeChoice } from '@/components/bag-choices';
import { grams } from '@/data/format';
import { knownRoasters } from '@/data/new-bag';
import { useBag, type Bag } from '@/data/sample';

import { fieldLabel, type FieldKey } from './details';
import { FloatingSheet } from './floating-sheet';
import { editMissing, editOf, saveEdit, type BagEdit } from './shared';

export function FieldSheet({ id, field, onClose }: { id: string; field: FieldKey; onClose: () => void }) {
  const bag = useBag(id);
  if (!bag) return null;
  return <Field bag={bag} field={field} onClose={onClose} />;
}

function Field({ bag, field, onClose }: { bag: Bag; field: FieldKey; onClose: () => void }) {
  const [before] = useState(() => editOf(bag));
  const [e, setE] = useState<BagEdit>(before);
  const [tried, setTried] = useState(false);
  const [roasters] = useState(knownRoasters);
  const set = (patch: Partial<BagEdit>) => setE((x) => ({ ...x, ...patch }));
  const errors = tried ? editMissing(e) : { roaster: undefined, name: undefined };

  const save = () => {
    const m = editMissing(e);
    if (m.roaster || m.name) {
      setTried(true);
      return;
    }
    saveEdit(bag, before, e);
    onClose();
  };

  let body;
  switch (field) {
    case 'name':
      body = (
        <TextField label="Coffee" value={e.name} onChangeText={(name) => set({ name })} autoFocus autoCapitalize="words" returnKeyType="done" onSubmitEditing={save} error={errors.name} />
      );
      break;
    case 'roaster':
      body = (
        <View style={{ gap: space[2.5] }}>
          <TextField label="Roaster" value={e.roaster} onChangeText={(roaster) => set({ roaster })} autoCapitalize="words" autoCorrect={false} returnKeyType="done" onSubmitEditing={save} error={errors.roaster} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {roasters.map((r) => (
              <Chip key={r} selected={e.roaster === r} onPress={() => set({ roaster: r })}>
                {r}
              </Chip>
            ))}
          </View>
        </View>
      );
      break;
    case 'origin':
      body = (
        <TextField label="Origin (optional)" value={e.origin} onChangeText={(origin) => set({ origin })} placeholder="e.g. Huila, Colombia" autoFocus autoCapitalize="words" returnKeyType="done" onSubmitEditing={save} />
      );
      break;
    case 'roasted':
      body = <RoastedChoice value={e.roastedDaysAgo} onChange={(roastedDaysAgo) => set({ roastedDaysAgo })} />;
      break;
    case 'weight':
      body = <SizeChoice value={e.weight} onChange={(weight) => set({ weight })} />;
      break;
    case 'left':
      body = (
        <View style={{ gap: space[2.5] }}>
          <TextField
            label="Grams left"
            value={String(e.left)}
            onChangeText={(t) => set({ left: parseInt(t.replace(/\D/g, ''), 10) || 0 })}
            keyboardType="number-pad"
            autoFocus
            returnKeyType="done"
            onSubmitEditing={save}
            hint={`Just the beans, out of ${grams(e.weight)}.`}
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {[
              { label: 'Full', g: e.weight },
              { label: 'About half', g: Math.round(e.weight / 2) },
            ].map((p) => (
              <Chip key={p.label} selected={e.left === p.g} onPress={() => set({ left: p.g })}>
                {p.label}
              </Chip>
            ))}
          </View>
        </View>
      );
      break;
    case 'usual':
      body = <MethodChoice value={e.usual} onChange={(usual) => set({ usual })} />;
      break;
    case 'kept':
      body = (
        <View style={{ gap: space[2.5] }}>
          <ChoiceGroup
            label="Kept in"
            value={e.frozen ? 'frozen' : 'shelf'}
            onChange={(v) => set({ frozen: v === 'frozen' })}
            options={[
              { value: 'shelf', label: 'Shelf' },
              { value: 'frozen', label: 'Freezer' },
            ]}
          />
          <Text variant="meta">
            {e.frozen ? 'Its days off roast stop counting until you take it out.' : 'Freeze a whole bag to keep it at its age.'}
          </Text>
        </View>
      );
      break;
  }

  return (
    <FloatingSheet
      title={fieldLabel[field]}
      onClose={onClose}
      footer={
        <Button variant="primary" size="lg" icon="check" onPress={save} style={{ alignSelf: 'stretch' }}>
          Save change
        </Button>
      }>
      {body}
    </FloatingSheet>
  );
}
