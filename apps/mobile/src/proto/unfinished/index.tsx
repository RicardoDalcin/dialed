// PROTO:unfinished over PROTO:brew-loop — Home while three places for unfinished brews are compared,
// with the brew loop's saved-brew toast on top. Delete with src/proto.
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SavedToast } from '../brew-loop/home';
import { HubLink } from '../hub';
import { Picker, useVariant } from '../picker';
import HomeCopy from './home';
import { List, Nudge, Queue } from './versions';

const names = ['Queue', 'List', 'Nudge'] as const;

export default function UnfinishedProto() {
  const insets = useSafeAreaInsets();
  const v = useVariant('unfinished');
  return (
    <View style={{ flex: 1 }}>
      <HomeCopy lead={v === 2 ? <Nudge /> : null} unfinished={v === 0 ? <Queue /> : v === 1 ? <List /> : null} footer={<HubLink />} />
      <SavedToast />
      <Picker id="unfinished" names={names} top={insets.top + 8} />
    </View>
  );
}
