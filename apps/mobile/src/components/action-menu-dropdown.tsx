// A "…" button that opens a short menu of actions under it, for things you do now and then, like editing or
// removing gear. Kept out of the page so they're hard to hit by accident. For Android, web, and iOS before
// Liquid Glass; iOS 26 uses the system menu (action-menu.ios.tsx).
import { Icon, IconButton, PressableScale, Text, color, elevation, motion, radii, space, tones, type IconName } from '@dialed/native-ui';
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Platform, Pressable, View, useWindowDimensions, type ViewInstance } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

export type MenuAction = {
  label: string;
  icon: IconName;
  onPress: () => void;
  /** A removal: drawn in the accent, last in the menu. */
  destructive?: boolean;
  /** Shown under the label, for why it's disabled. */
  detail?: string;
  disabled?: boolean;
};

const WIDTH = 240;

export function ActionMenu({ label, actions }: { label: string; actions: MenuAction[] }) {
  const anchor = useRef<ViewInstance>(null);
  const [at, setAt] = useState<{ top: number; right: number } | null>(null);
  const { width } = useWindowDimensions();
  const open = () =>
    anchor.current?.measureInWindow((x, y, w, h) => {
      setAt({ top: y + h + space[1], right: Math.max(space[3], width - (x + w)) });
    });
  const close = () => setAt(null);

  return (
    <View ref={anchor} collapsable={false}>
      <IconButton icon="more" label={label} onPress={open} glass />
      <Modal visible={!!at} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
        {/* Tapping anywhere outside closes it. */}
        <Pressable style={{ flex: 1 }} onPress={close} aria-label="Close menu" />
        {at ? <Panel at={at} actions={actions} close={close} /> : null}
      </Modal>
    </View>
  );
}

/** The menu itself. It grows from the button's corner, quickly, so it reads as coming from it. */
function Panel({ at, actions, close }: { at: { top: number; right: number }; actions: MenuAction[]; close: () => void }) {
  const reduce = useReducedMotion();
  const [t] = useState(() => new Animated.Value(reduce ? 1 : 0));
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: motion.duration.fast, easing: motion.easeOut, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [t]);
  return (
    <Animated.View
      role="menu"
      style={{
        position: 'absolute',
        top: at.top,
        right: at.right,
        width: WIDTH,
        paddingVertical: space[1],
        borderRadius: radii.lg,
        backgroundColor: color.surfaceRaised,
        boxShadow: elevation.floating,
        opacity: t,
        transformOrigin: 'top right',
        transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }],
      }}>
      {actions.map((a, i) => (
        <PressableScale
          key={a.label}
          role="menuitem"
          disabled={a.disabled}
          aria-disabled={!!a.disabled}
          onPress={() => {
            close();
            a.onPress();
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space[3],
            minHeight: 48,
            paddingHorizontal: space[4],
            paddingVertical: space[2],
            borderTopWidth: i ? 1 : 0,
            borderTopColor: color.divider,
            opacity: a.disabled ? 0.5 : 1,
          }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="body" color={a.destructive ? 'accent' : 'strong'}>
              {a.label}
            </Text>
            {a.detail ? <Text variant="caption">{a.detail}</Text> : null}
          </View>
          <Icon name={a.icon} size={20} color={a.destructive ? color.accent : tones.cream.text} />
        </PressableScale>
      ))}
    </Animated.View>
  );
}
