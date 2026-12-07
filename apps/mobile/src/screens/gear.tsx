import { Card, Icon, IconButton, PageHeader, PressableScale, Surface, Text, dockClearance, formatClock, layout, radii, tones, usePageHeader } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTabScrollToTop } from '@/hooks/use-tab-scroll-to-top';
import { RemovedToast } from '@/components/removed-toast';
import { recipe } from '@/data/format';
import { kit, useGear } from '@/data/gear';
import { brewLength, type Method } from '@/data/sample';

function Page({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  const scrollRef = useTabScrollToTop();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        ref={scrollRef}
        {...scrollProps}
        contentContainerStyle={{
          paddingTop: contentTop,
          paddingBottom: insets.bottom + dockClearance + layout.section,
          paddingHorizontal: layout.gutter,
          gap: layout.section,
        }}>
        <View style={{ gap: 4 }}>
          <Text variant="display" role="heading">
            {title}
          </Text>
          <Text variant="bodyLarge" color="muted">
            {lead}
          </Text>
        </View>
        {children}
      </Animated.ScrollView>
      <PageHeader
        title={title}
        scrollY={scrollY}
        top={top}
        actions={<IconButton icon="plus" label="Add gear" variant="primary" onPress={() => router.push('/add-gear')} glass />}
      />
      <RemovedToast />
    </Surface>
  );
}

function Disc({ method: m, size = 36 }: { method: Method; size?: number }) {
  return (
    <Surface tone={m.tone} style={{ width: size, height: size, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={m.kind} size={20} color={tones[m.tone].text} />
    </Surface>
  );
}


/**
 * What you brew with, settings-style: grinders, brewers, kettle and scale.
 * Every item opens its own page. Chosen over recipe cards and a grind-scale
 * view; see docs/design-direction.md.
 */
export default function GearScreen() {
  const router = useRouter();
  // Adding gear or editing a recipe changes the lists below.
  const { grinders, methods, other } = useGear();
  return (
    <Page title="Gear" lead={`${grinders.length} grinders, ${methods.length} brewers, and the rest.`}>
      <Group title="Grinders">
        {grinders.map((g) => (
          <Row
            key={g.id}
            icon={<Surface tone="soft" style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}><Icon name="gear" size={20} /></Surface>}
            title={g.name}
            detail={`${g.kind} · ${g.min}–${g.max} ${g.unit}`}
            onPress={() => router.push({ pathname: '/grinder/[id]', params: { id: g.id } })}
          />
        ))}
      </Group>
      <Group title="Brewers">
        {methods.map((m) => (
          <Row
            key={m.id}
            icon={<Disc method={m} />}
            title={kit[m.id]?.brewer ?? m.name}
            detail={`${m.name} · ${recipe(m)} · ${formatClock(brewLength(m))}`}
            onPress={() => router.push({ pathname: '/brewer/[id]', params: { id: m.id } })}
          />
        ))}
      </Group>
      <Group title="Kettle and scale">
        {other.map((o) => (
          <Row
            key={o.id}
            icon={<Surface tone="soft" style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}><Icon name={o.icon} size={20} /></Surface>}
            title={o.name}
            detail={o.kind}
            onPress={() => router.push({ pathname: '/item/[id]', params: { id: o.id } })}
          />
        ))}
      </Group>
    </Page>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <Text variant="label" role="heading" style={{ marginBottom: 4 }}>
        {title}
      </Text>
      <Card style={{ paddingVertical: 4 }}>{children}</Card>
    </View>
  );
}

function Row({ icon, title, detail, onPress, expanded }: { icon: ReactNode; title: string; detail: string; onPress?: () => void; expanded?: boolean }) {
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}>
      {icon}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="body" color="strong" numberOfLines={2}>
          {title}
        </Text>
        <Text variant="caption" tabular numberOfLines={2}>
          {detail}
        </Text>
      </View>
      {onPress ? (
        <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}>
          <Icon name="chevron" size={20} color={tones.soft.textMuted} />
        </View>
      ) : null}
    </View>
  );
  return onPress ? (
    <PressableScale role="button" aria-expanded={expanded} onPress={onPress}>
      {body}
    </PressableScale>
  ) : (
    body
  );
}
