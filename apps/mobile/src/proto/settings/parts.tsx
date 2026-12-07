// PROTO:settings — pieces the three settings versions share. Delete with src/proto.
import { Card, Icon, IconButton, PageHeader, PressableScale, Text, color, layout, tones, usePageHeader } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode, type Ref } from 'react';
import { View, type ScrollViewInstance } from 'react-native';
import Reanimated from 'react-native-reanimated';

import { home } from '@/navigation';

import { exportAll, fakeSignIn, usePrefs } from './prefs';

export function useBack() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(home));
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

/**
 * A pushed page's scroll and header, matching main's pages (Brewer, Grinder): Liquid Glass back
 * button pinned in the bar, the big `display` title in the content, and the progressive blur
 * with a small title once it scrolls away. Goes inside the page's `Surface`.
 */
export function PageScroll({
  title,
  bottom,
  gap,
  actions,
  scrollRef,
  onContentSizeChange,
  children,
}: {
  title: string;
  bottom: number;
  gap?: number;
  actions?: ReactNode;
  scrollRef?: Ref<ScrollViewInstance>;
  onContentSizeChange?: () => void;
  children: ReactNode;
}) {
  const router = useRouter();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const back = () => (router.canGoBack() ? router.back() : router.replace(home));
  return (
    <>
      <Reanimated.ScrollView
        ref={scrollRef}
        {...scrollProps}
        onContentSizeChange={onContentSizeChange}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: contentTop, paddingHorizontal: layout.gutter, paddingBottom: bottom, gap }}>
        {children}
      </Reanimated.ScrollView>
      <PageHeader
        title={title}
        scrollY={scrollY}
        top={top}
        leading={<IconButton icon="back" label="Back" onPress={back} glass />}
        actions={actions}
      />
    </>
  );
}
