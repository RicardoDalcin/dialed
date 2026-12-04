// PROTO:edit-bag — "Menu": one "…" button on the hero holds everything you can do to the bag:
// edit, freeze, share, finish, remove. Delete with src/proto.
import { Button, Icon, PressableScale, Text, color, elevation, layout, radii, space, type IconName } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { finishBag } from '@/data/beans';
import { removeBag, useBag, type Bag } from '@/data/sample';

import { shareBag, toggleFrozen } from './shared';

const native = Platform.OS !== 'web';
const scrimIn = native ? FadeIn.duration(150).reduceMotion(ReduceMotion.System) : undefined;
const scrimOut = native ? FadeOut.duration(150).reduceMotion(ReduceMotion.System) : undefined;
// Grows out of the button it came from, top right.
const menuIn = native ? ZoomIn.duration(200).reduceMotion(ReduceMotion.System) : undefined;

export function BagMenu({ id, onClose }: { id: string; onClose: () => void }) {
  const bag = useBag(id);
  if (!bag) return null;
  return <Menu bag={bag} onClose={onClose} />;
}

function Menu({ bag, onClose }: { bag: Bag; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [removing, setRemoving] = useState(false);
  const run = (f: () => void) => () => {
    onClose();
    f();
  };
  const items: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: 'edit', label: 'Edit details', onPress: run(() => router.push({ pathname: '/bag/edit/[id]', params: { id: bag.id } })) },
    { icon: 'frozen', label: bag.frozen ? 'Take out of the freezer' : 'Move to the freezer', onPress: run(() => toggleFrozen(bag)) },
    { icon: 'share', label: 'Share', onPress: run(() => shareBag(bag)) },
    {
      icon: 'check',
      label: 'Finish bag',
      onPress: run(() => {
        finishBag(bag);
        router.navigate('/beans');
      }),
    },
  ];
  const brews = bag.brews.length;

  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 20 }]}>
      <Animated.View entering={scrimIn} exiting={scrimOut} style={StyleSheet.absoluteFill}>
        <Pressable aria-label="Close the menu" onPress={onClose} style={{ flex: 1, backgroundColor: color.scrim }} />
      </Animated.View>
      <Animated.View
        entering={menuIn}
        role="menu"
        aria-label="Bag actions"
        style={{
          position: 'absolute',
          top: insets.top + 6 + layout.hit + space[2],
          right: layout.gutter,
          width: 264,
          borderRadius: radii.lg,
          backgroundColor: color.surfaceRaised,
          boxShadow: elevation.floating,
          paddingVertical: space[1.5],
          transformOrigin: 'top right',
        }}>
        {removing ? (
          <View style={{ padding: space[3], gap: space[3] }}>
            <Text variant="body" color="strong">
              Remove {bag.short} from your shelf?
            </Text>
            <Text variant="meta">
              {brews ? `Its ${brews} brew${brews === 1 ? '' : 's'} stay in your Journal.` : 'You never brewed it, so nothing else changes.'}
            </Text>
            <View style={{ flexDirection: 'row', gap: space[2] }}>
              <Button
                size="sm"
                onPress={run(() => {
                  removeBag(bag.id);
                  router.navigate('/beans');
                })}>
                Remove bag
              </Button>
              <Button size="sm" variant="plain" onPress={() => setRemoving(false)}>
                Keep it
              </Button>
            </View>
          </View>
        ) : (
          <>
            {items.map((it) => (
              <MenuRow key={it.label} {...it} />
            ))}
            <View style={{ height: 1, marginVertical: space[1.5], backgroundColor: color.divider }} />
            <MenuRow icon="close" label="Remove bag…" onPress={() => setRemoving(true)} />
          </>
        )}
      </Animated.View>
    </View>
  );
}

function MenuRow({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <PressableScale
      role="menuitem"
      onPress={onPress}
      style={{ minHeight: layout.hit, paddingHorizontal: space[4], flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
      <Icon name={icon} size={20} />
      <Text variant="body" color="strong" style={{ flex: 1 }}>
        {label}
      </Text>
    </PressableScale>
  );
}
