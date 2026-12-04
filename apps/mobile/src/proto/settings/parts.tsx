// PROTO:settings — pieces the three settings versions share. Delete with src/proto.
import { Button, Card, Icon, IconButton, PressableScale, Text, color, layout, motion, radii, space, Surface, tones } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Modal, Pressable, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { home } from '@/navigation';

import { exportAll, fakeSignIn, usePrefs } from './prefs';

export function useBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(home));
}

/** The pinned back button row at the top of a settings page. */
export function TopBar({ title }: { title?: string }) {
  const back = useBack();
  return (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <IconButton icon="back" label="Back" onPress={back} />
      {title ? (
        <Text variant="label" role="heading">
          {title}
        </Text>
      ) : null}
    </View>
  );
}

export function Group({ title, children, footer }: { title: string; children: ReactNode; footer?: string }) {
  return (
    <View>
      <Text variant="label" role="heading" style={{ marginBottom: 4 }}>
        {title}
      </Text>
      <Card style={{ paddingVertical: 4 }}>{children}</Card>
      {footer ? (
        <Text variant="meta" style={{ marginTop: 6 }}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: color.divider }} />;
}

/** A settings row: a name, and its value on the right; tappable rows get a chevron. */
export function Row({ title, value, detail, onPress }: { title: string; value?: string; detail?: string; onPress?: () => void }) {
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, minHeight: layout.hit }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong">
          {title}
        </Text>
        {detail ? <Text variant="caption">{detail}</Text> : null}
      </View>
      {value ? (
        <Text variant="body" color="muted" tabular numberOfLines={1} style={{ flexShrink: 1, textAlign: 'right' }}>
          {value}
        </Text>
      ) : null}
      {onPress ? <Icon name="chevron" size={20} color={tones.soft.textMuted} /> : null}
    </View>
  );
  return onPress ? (
    <PressableScale role="button" aria-label={value ? `${title}, ${value}` : title} onPress={onPress}>
      {body}
    </PressableScale>
  ) : (
    body
  );
}

/** Sign-in state and the button that changes it. Shared copy, so versions differ only in placement. */
export function useAccount() {
  const prefs = usePrefs();
  const [busy, setBusy] = useState(false);
  return {
    account: prefs.account,
    busy,
    signIn: async () => {
      setBusy(true);
      await fakeSignIn();
      setBusy(false);
    },
  };
}

export function useExport() {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return {
    status,
    busy,
    run: async () => {
      setBusy(true);
      setStatus(await exportAll());
      setBusy(false);
    },
  };
}

/** A card that floats up from the bottom over a scrim. Tapping the scrim closes it. */
export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [y] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!open) return;
    y.setValue(reduce ? 0 : 1);
    Animated.timing(y, {
      toValue: 0,
      duration: motion.duration.base,
      easing: Easing.bezier(0.23, 1, 0.32, 1),
      useNativeDriver: true,
    }).start();
  }, [open, reduce, y]);

  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable aria-label="Close" onPress={onClose} style={{ flex: 1, backgroundColor: color.scrim }} />
      <Animated.View
        style={{
          position: 'absolute',
          left: space[2],
          right: space[2],
          bottom: Math.max(insets.bottom, space[2]),
          transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 320] }) }],
        }}>
        <Surface tone="cream" style={{ borderRadius: radii.sheet, padding: layout.cardPadding, gap: 16, paddingBottom: space[5] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="label" role="heading">
              {title}
            </Text>
            <Button variant="plain" size="sm" onPress={onClose}>
              Done
            </Button>
          </View>
          {children}
        </Surface>
      </Animated.View>
    </Modal>
  );
}
