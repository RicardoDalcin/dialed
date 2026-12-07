// PROTO:insights — pieces the three insights versions share. Delete with src/proto.
import { IconButton, PageHeader, Text, color, layout, radii, usePageHeader } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import type { ReactNode, Ref } from 'react';
import { View, type ScrollViewInstance } from 'react-native';
import Reanimated from 'react-native-reanimated';

import { home } from '@/navigation';

import { MIN, fmt, type Group } from './findings';

/**
 * Small horizontal bars on the 1–5 rating scale. The best group is orange, the rest sand;
 * the number beside each bar carries the value, so the colour is never the only cue.
 */
export function Bars({ groups, limit = 4 }: { groups: Group[]; limit?: number }) {
  const shown = groups.slice(0, limit);
  return (
    <View style={{ gap: 10 }}>
      {shown.map((g, i) => {
        const enough = g.n >= MIN;
        return (
          <View key={g.label} style={{ gap: 4 }} aria-label={`${g.label}: ${enough ? fmt(g.avg) : 'not enough brews'}, ${g.n} brews`}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
              <Text variant="meta" color={enough ? 'strong' : 'muted'} numberOfLines={1} style={{ flex: 1 }}>
                {g.label}
              </Text>
              <Text variant="meta" tabular>
                {enough ? `${fmt(g.avg)} · ${g.n}` : `${g.n} of ${MIN}`}
              </Text>
            </View>
            <View style={{ height: 8, borderRadius: radii.full, backgroundColor: color.surfaceStrong, overflow: 'hidden' }}>
              {enough ? (
                <View
                  style={{
                    width: `${Math.max(4, ((g.avg - 1) / 4) * 100)}%`,
                    height: 8,
                    borderRadius: radii.full,
                    backgroundColor: i === 0 ? color.accent : color.inactive,
                  }}
                />
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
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
