// PROTO:edit-bag — on a frozen bag's page, in every version: where it is and a way out. Delete with src/proto.
import { Button, Card, Icon, Text, space } from '@dialed/native-ui';
import { View } from 'react-native';

import type { Bag } from '@/data/sample';

import { frozenLine, toggleFrozen } from './shared';

export function FrozenNote({ bag }: { bag: Bag }) {
  if (!bag.frozen) return null;
  return (
    <Card style={{ marginTop: 22, gap: space[3] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1.5] }}>
        <Icon name="frozen" size={20} />
        <Text variant="label" color="accent">
          Frozen
        </Text>
      </View>
      <Text variant="bodyLarge">{frozenLine(bag)}</Text>
      <Text variant="body" color="muted">
        Let it come to room temperature in the closed bag before you open it.
      </Text>
      <Button onPress={() => toggleFrozen(bag)} style={{ alignSelf: 'flex-start' }}>
        Take it out
      </Button>
    </Card>
  );
}
