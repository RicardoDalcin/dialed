import { Button, Card, HeroButton, Icon, PressableScale, Surface, Text, dockClearance, formatClock, layout, radii, tones } from '@dialed/native-ui';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { recipe } from '@/data/format';
import { grinderOf, grinders, kit, other, useGearVersion } from '@/data/gear';
import { brewLength, methods, type Method } from '@/data/sample';

function Page({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 56,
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
      </ScrollView>
    </Surface>
  );
}

function useStart() {
  const router = useRouter();
  return (m: Method) => router.push({ pathname: '/brew/[method]', params: { method: m.id } });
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
 * Each brewer opens in place to its recipe and a Start button. Chosen over
 * recipe cards and a grind-scale view; see docs/design-direction.md.
 */
export default function GearScreen() {
  const start = useStart();
  const router = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  // Adding gear or editing a recipe changes the lists below.
  useGearVersion();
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
        {methods.map((m) => {
          const isOpen = open === m.id;
          const g = grinderOf(m);
          return (
            <View key={m.id}>
              <Row
                icon={<Disc method={m} />}
                title={kit[m.id]!.brewer}
                detail={`${m.name} · ${recipe(m)} · ${formatClock(brewLength(m))}`}
                expanded={isOpen}
                onPress={() => setOpen(isOpen ? null : m.id)}
              />
              {isOpen ? (
                <View style={{ marginLeft: 48, paddingBottom: 14, gap: 12 }}>
                  <Text variant="body">
                    {recipe(m)}, grind {m.grind} on the {g.name}.
                  </Text>
                  <View style={{ gap: 6 }}>
                    {m.steps.map((s) => (
                      <View key={s.kind} style={{ flexDirection: 'row', gap: 10 }}>
                        <Text variant="caption" tabular style={{ width: 36 }}>
                          {formatClock(s.start)}
                        </Text>
                        <Text variant="body" color="strong" style={{ flex: 1 }}>
                          {s.action}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <HeroButton title={`Start ${m.name}`} detail={`${recipe(m)} · grind ${m.grind}`} icon={m.kind} onPress={() => start(m)} />
                  <Button onPress={() => router.push({ pathname: '/recipe/[method]', params: { method: m.id } })} style={{ alignSelf: 'stretch' }}>
                    Edit recipe
                  </Button>
                </View>
              ) : null}
            </View>
          );
        })}
      </Group>
      <Group title="Kettle and scale">
        {other.map((o) => (
          <Row
            key={o.name}
            icon={<Surface tone="soft" style={{ width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}><Icon name={o.icon} size={20} /></Surface>}
            title={o.name}
            detail={o.kind}
          />
        ))}
      </Group>
      <Button icon="plus" onPress={() => router.push('/add-gear')} style={{ alignSelf: 'stretch' }}>
        Add gear
      </Button>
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
