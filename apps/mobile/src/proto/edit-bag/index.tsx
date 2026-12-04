// PROTO:edit-bag — the bag page while three ways to edit a bag are compared, on top of the
// finishing prototype, so any pair of the two can be tried together. Each version also
// freezes the bag in its own way. Delete with src/proto.
import { IconButton, layout, space } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Bag } from '@/data/sample';

import { BagPageSlotsContext, type BagPageSlots } from '../bag-page-slots';
import FinishBagProto from '../finish-bag';
import { Picker, useVariant } from '../picker';
import { LinkedHistory } from '../repurchase/history';
import { BagDetails, type FieldKey } from './details';
import { FieldSheet } from './field-sheet';
import { FrozenNote } from './frozen-note';
import { BagMenu } from './menu';
import { shareBag } from './shared';

const names = ['Sheet', 'In place', 'Menu'] as const;

export default function EditBagProto() {
  const v = useVariant('edit-bag');
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [field, setField] = useState<{ id: string; key: FieldKey }>();
  const [menu, setMenu] = useState<string>();
  const edit = (bag: Bag) => router.push({ pathname: '/bag/edit/[id]', params: { id: bag.id } });

  const slots: BagPageSlots = {
    actions:
      v === 0
        ? (bag) => (
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <IconButton icon="share" label="Share bag" variant="primary" onPress={() => shareBag(bag)} />
              <IconButton icon="edit" label="Edit bag" variant="primary" onPress={() => edit(bag)} />
            </View>
          )
        : v === 2
          ? (bag) => <IconButton icon="more" label="More for this bag" variant="primary" onPress={() => setMenu(bag.id)} />
          : undefined,
    lead: (bag) => (
      <>
        <FrozenNote bag={bag} />
        <LinkedHistory bag={bag} />
      </>
    ),
    after: v === 1 ? (bag) => <BagDetails bag={bag} onEdit={(key) => setField({ id: bag.id, key })} /> : undefined,
  };

  return (
    <View style={{ flex: 1 }}>
      <BagPageSlotsContext.Provider value={slots}>
        <FinishBagProto />
      </BagPageSlotsContext.Provider>
      {/* Under the hero's buttons; the finishing picker keeps the bottom. */}
      <Picker id="edit-bag" names={names} top={insets.top + 6 + layout.hit + space[3]} />
      {v === 1 && field ? <FieldSheet id={field.id} field={field.key} onClose={() => setField(undefined)} /> : null}
      {v === 2 && menu ? <BagMenu id={menu} onClose={() => setMenu(undefined)} /> : null}
    </View>
  );
}
