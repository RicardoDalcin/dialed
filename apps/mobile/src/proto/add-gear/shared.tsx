// PROTO:add-gear — the sheet the three versions sit in: pinned close, scrolling title, a floating footer, the picker. Delete with src/proto.
import { EdgeFade, Icon, IconButton, PressableScale, Surface, Text, color, layout, radii, space, tones, type IconName } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardLift } from '@/hooks/use-keyboard-lift';

import { Picker } from '../picker';

export const names = ['Catalog', 'Form', 'Ask'] as const;

export function useClose() {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace('/gear'));
}

export function Sheet({ title = 'Add gear', footer, children }: { title?: string; footer?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const close = useClose();
  const headerTop = Platform.OS === 'ios' ? space[2] : insets.top;
  const [footerH, setFooterH] = useState(footer ? 60 + space[2] + Math.max(insets.bottom, space[3]) : 0);
  const [keyboardRef, lift] = useKeyboardLift();
  const h = footer ? footerH : 0;
  const pickerBottom = (footer ? h : Math.max(insets.bottom, space[3])) + space[1];

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <View ref={keyboardRef} style={{ flex: 1, paddingBottom: lift }}>
        <View style={{ flex: 1 }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingTop: headerTop,
              paddingHorizontal: layout.gutter,
              paddingBottom: pickerBottom + 28 + layout.section,
              gap: layout.section,
            }}>
            <View style={{ height: 56, alignItems: 'center', justifyContent: 'center', marginBottom: -layout.section }}>
              <Text variant="label" role="heading">
                {title}
              </Text>
            </View>
            {children}
          </ScrollView>
          <IconButton
            icon="close"
            label="Close without adding"
            floating
            onPress={close}
            style={{ position: 'absolute', top: headerTop + 6, left: layout.gutter }}
          />
          {footer ? (
            <>
              <EdgeFade edge="bottom" solid={h} />
              <View
                onLayout={(e) => setFooterH(e.nativeEvent.layout.height)}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  paddingHorizontal: layout.gutter,
                  paddingTop: space[2],
                  paddingBottom: lift ? space[3] : Math.max(insets.bottom, space[3]),
                }}>
                {footer}
              </View>
            </>
          ) : null}
          {lift ? null : <Picker id="add-gear" names={names} bottom={pickerBottom} />}
        </View>
      </View>
    </Surface>
  );
}

/** A tappable row in a soft card: icon disc, name, detail, and a check when picked. */
export function Row({
  icon,
  tone = 'soft',
  title,
  detail,
  picked,
  done,
  onPress,
  first,
}: {
  icon: IconName;
  tone?: 'soft' | 'green' | 'blue' | 'orange' | 'ink';
  title: string;
  detail?: string;
  picked?: boolean;
  /** Already in your gear: shown, not pickable. */
  done?: boolean;
  onPress?: () => void;
  first?: boolean;
}) {
  return (
    <PressableScale
      role="radio"
      aria-checked={!!picked}
      disabled={done}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: space[3],
        paddingVertical: space[3],
        borderTopWidth: first ? 0 : 1,
        borderTopColor: color.divider,
        opacity: done ? 0.5 : 1,
      }}>
      <Surface
        tone={tone === 'soft' ? 'cream' : tone}
        style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={20} color={tones[tone === 'soft' ? 'cream' : tone].text} />
      </Surface>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong" numberOfLines={2}>
          {title}
        </Text>
        {detail ? (
          <Text variant="caption" tabular numberOfLines={2}>
            {done ? 'In your gear' : detail}
          </Text>
        ) : null}
      </View>
      {picked ? <Icon name="check" size={24} color={color.primary} /> : null}
    </PressableScale>
  );
}
