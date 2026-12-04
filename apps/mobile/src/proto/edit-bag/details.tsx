// PROTO:edit-bag — "In place": the bag's own facts as rows at the end of its page. Tap one
// to change just that, in a small sheet. Delete with src/proto.
import { Card, Icon, PressableScale, Text, color, layout, space } from '@dialed/native-ui';
import { View } from 'react-native';

import { shortDate } from '@/data/beans';
import { grams } from '@/data/format';
import { methodById, type Bag } from '@/data/sample';

export type FieldKey = 'name' | 'roaster' | 'origin' | 'roasted' | 'weight' | 'left' | 'usual' | 'kept';

export const fieldLabel: Record<FieldKey, string> = {
  name: 'Coffee',
  roaster: 'Roaster',
  origin: 'Origin',
  roasted: 'Roasted',
  weight: 'Size',
  left: 'Left',
  usual: 'Usually brewed on',
  kept: 'Kept in',
};

function value(bag: Bag, k: FieldKey) {
  switch (k) {
    case 'name':
      return bag.name;
    case 'roaster':
      return bag.roaster;
    case 'origin':
      return bag.origin || undefined;
    case 'roasted':
      return `${shortDate(bag.roasted)}, ${bag.roasted.getFullYear()}`;
    case 'weight':
      return grams(bag.weight);
    case 'left':
      return grams(bag.left);
    case 'usual':
      return methodById(bag.usual)?.name;
    case 'kept':
      return bag.frozen ? `Freezer, since ${shortDate(bag.frozen)}` : 'Shelf';
  }
}

const order: FieldKey[] = ['name', 'roaster', 'origin', 'roasted', 'weight', 'left', 'usual', 'kept'];

export function BagDetails({ bag, onEdit }: { bag: Bag; onEdit: (k: FieldKey) => void }) {
  return (
    <Card style={{ marginTop: layout.gap, paddingVertical: space[2] }}>
      <Text variant="label" role="heading" style={{ paddingTop: space[2], paddingBottom: space[1] }}>
        This bag
      </Text>
      {order.map((k, i) => {
        const v = value(bag, k);
        return (
          <View key={k}>
            {i ? <View style={{ height: 1, backgroundColor: color.divider }} /> : null}
            <PressableScale
              role="button"
              aria-label={`${fieldLabel[k]}: ${v ?? 'not set'}. Change it`}
              onPress={() => onEdit(k)}
              style={{ minHeight: 52, paddingVertical: space[2.5], flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <Text variant="meta" style={{ width: 92 }}>
                {fieldLabel[k]}
              </Text>
              <Text variant="body" color={v ? 'strong' : 'accent'} tabular numberOfLines={2} style={{ flex: 1 }}>
                {v ?? 'Add'}
              </Text>
              <Icon name="chevron" size={20} color={color.inactive} />
            </PressableScale>
          </View>
        );
      })}
    </Card>
  );
}
