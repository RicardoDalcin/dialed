// A grinder's own page. Its whole range is a ruler, with a lane for each brewer ground on it. Every lane shows at
// first, with every bag below; tap a lane to narrow to it, and again to clear.
'use no memo'; // Reads gear straight from the in-memory store; useGearVersion re-renders it, so no compiler memo.
import { Button, Card, HeroButton, Icon, IconButton, PageHeader, PressableScale, Surface, Text, color, layout, radii, space, tones, usePageHeader } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { recipe } from '@/data/format';
import { ActionMenu } from '@/components/action-menu';
import { brewersOn, grinders, noteRemoved, removeGrinder, useGearVersion, type Grinder } from '@/data/gear';
import { brews, byBag, byMethod, span, summarize, usesOf, type Use } from '@/data/grind-uses';
import { score } from '@/data/journal';
import type { Method } from '@/data/sample';

export default function GrinderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  useGearVersion();
  const g = grinders.find((x) => x.id === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/gear'));

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        {...scrollProps}
        contentContainerStyle={{ paddingTop: contentTop, paddingHorizontal: layout.gutter, paddingBottom: insets.bottom + layout.section, gap: layout.section }}>
        {g ? (
          <Body g={g} />
        ) : (
          <View style={{ gap: space[4] }}>
            <Text variant="title" role="heading">
              That grinder isn’t in your gear any more.
            </Text>
            <Button onPress={back} style={{ alignSelf: 'flex-start' }}>
              Back to Gear
            </Button>
          </View>
        )}
      </Animated.ScrollView>
      <PageHeader
        title={g?.name ?? 'Grinder'}
        scrollY={scrollY}
        top={top}
        titleAt={80}
        actionsAt={0}
        leading={<IconButton icon="back" label="Back" onPress={back} glass />}
        actions={g ? <Menu g={g} /> : null}
      />
    </Surface>
  );
}

function Menu({ g }: { g: Grinder }) {
  const router = useRouter();
  const on = brewersOn(g.id);
  return (
    <ActionMenu
      label={`More for ${g.name}`}
      actions={[
        { label: 'Edit', icon: 'edit', onPress: () => router.push({ pathname: '/edit-gear/[id]', params: { id: g.id } }) },
        {
          label: 'Remove from gear',
          icon: 'trash',
          destructive: true,
          // Brewers point at their grinder, so it stays until none do.
          disabled: on.length > 0,
          detail: on.length ? `${on.map((m) => m.name).join(', ')} ${on.length === 1 ? 'is' : 'are'} ground on it. Move ${on.length === 1 ? 'it' : 'them'} first.` : undefined,
          onPress: () => {
            noteRemoved(g.name, removeGrinder(g.id));
            router.dismissTo('/gear');
          },
        },
      ]}
    />
  );
}

function Body({ g }: { g: Grinder }) {
  const uses = usesOf(g);
  const all = summarize(uses);
  return (
    <>
      <View style={{ gap: space[1.5] }}>
        <Text variant="meta">{g.kind}</Text>
        <Text variant="title" role="heading">
          {g.name}
        </Text>
        <Text variant="body" color="muted" tabular>
          {uses.length
            ? `${brews(uses.length)} this month, between ${all.lo} and ${all.hi} on its ${g.min}–${g.max} ${g.unit}.`
            : `Goes from ${g.min} to ${g.max} ${g.unit}. Nothing brewed with it yet.`}
        </Text>
      </View>
      <Ruler g={g} uses={uses} />
    </>
  );
}

const DOT = 14;

function Ruler({ g, uses }: { g: Grinder; uses: Use[] }) {
  const router = useRouter();
  const lanes = byMethod(g, uses);
  const [picked, setPicked] = useState<string>();
  const [w, setW] = useState(0);
  const lane = lanes.find((l) => l.method.id === picked);
  // Positions along the track, inset so the end dots aren't clipped.
  const x = (v: number) => DOT / 2 + ((v - g.min) / (g.max - g.min || 1)) * (w - DOT);
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round(g.min + ((g.max - g.min) * i) / 4));

  if (!lanes.length) {
    return (
      <Card>
        <Text variant="body">No brewer uses this grinder yet. Pick it as a brewer’s grinder and its settings land here.</Text>
      </Card>
    );
  }

  const bags = byBag(lane ? uses.filter((u) => u.method.id === lane.method.id) : uses);
  const m = lane?.method;
  const goal = lane?.best?.grind ?? m?.grind;

  return (
    <>
      <Card style={{ gap: space[4] }}>
        <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ gap: space[4] }}>
          {lanes.map((l) => {
            const on = !lane || l.method.id === lane.method.id;
            return (
              <PressableScale
                key={l.method.id}
                role="button"
                aria-pressed={l.method.id === lane?.method.id}
                aria-label={`${l.method.name}: ${l.uses.length ? `${span(l)}, best at ${l.best?.grind ?? l.method.grind}` : `usual ${l.method.grind}, no brews yet`}`}
                onPress={() => setPicked(l.method.id === picked ? undefined : l.method.id)}
                style={{ gap: space[2], opacity: on ? 1 : 0.45, minHeight: layout.hit }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
                  <Disc method={l.method} size={24} />
                  <Text variant="label" numberOfLines={1} style={{ flex: 1 }}>
                    {l.method.name}
                  </Text>
                  <Text variant="caption" tabular>
                    {l.uses.length ? span(l) : `usual ${l.method.grind}`}
                  </Text>
                </View>
                {w > 0 ? (
                  <View style={{ height: DOT }}>
                    <View style={{ position: 'absolute', left: 0, right: 0, top: DOT / 2 - 1, height: 2, borderRadius: radii.full, backgroundColor: color.divider }} />
                    {l.uses.length ? (
                      <View
                        style={{
                          position: 'absolute',
                          left: x(l.lo) - DOT / 2,
                          width: Math.max(DOT, x(l.hi) - x(l.lo) + DOT),
                          top: 0,
                          height: DOT,
                          borderRadius: radii.full,
                          backgroundColor: tones[l.method.tone].bg,
                          opacity: 0.35,
                        }}
                      />
                    ) : null}
                    {/* Your usual: a ring. The best brew: a solid orange dot. */}
                    <View
                      style={{
                        position: 'absolute',
                        left: x(l.method.grind) - DOT / 2,
                        width: DOT,
                        height: DOT,
                        borderRadius: radii.full,
                        borderWidth: 2,
                        borderColor: tones[l.method.tone].bg,
                        backgroundColor: color.surfaceRaised,
                      }}
                    />
                    {l.best ? (
                      <View
                        style={{
                          position: 'absolute',
                          left: x(l.best.grind) - DOT / 2 + 2,
                          top: 2,
                          width: DOT - 4,
                          height: DOT - 4,
                          borderRadius: radii.full,
                          backgroundColor: color.accent,
                        }}
                      />
                    ) : null}
                  </View>
                ) : null}
              </PressableScale>
            );
          })}
        </View>
        {/* The scale itself, under the lanes. */}
        <View style={{ height: 18 }} aria-hidden>
          {w > 0
            ? ticks.map((t) => (
                <Text
                  key={t}
                  variant="caption"
                  tabular
                  style={{ position: 'absolute', left: x(t) - 20, width: 40, textAlign: 'center' }}>
                  {t}
                </Text>
              ))
            : null}
        </View>
        <View style={{ flexDirection: 'row', gap: space[4], flexWrap: 'wrap' }}>
          <Legend kind="usual" label="Your usual" />
          <Legend kind="best" label="Best cup" />
          <Legend kind="range" label="Range tried" />
        </View>
      </Card>

      {!lane ? (
        <View style={{ gap: space[3] }}>
          <Text variant="bodyLarge">Tap a brewer above to see just its settings.</Text>
          {bags.length ? <Bags bags={bags} /> : null}
        </View>
      ) : null}

      {lane && m ? (
        <View style={{ gap: space[3] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
            <Text variant="label" role="heading" style={{ flex: 1 }}>
              {m.name}
            </Text>
            <Button variant="plain" size="sm" icon="close" onPress={() => setPicked(undefined)}>
              Show all
            </Button>
          </View>
          <Text variant="bodyLarge">
            {lane.uses.length
              ? lane.best
                ? `On the ${m.name} you’ve ground between ${lane.lo} and ${lane.hi}. The best cup, ★ ${score(lane.best.rating!)}, was at ${lane.best.grind}${lane.best.bag ? ` with ${lane.best.bag.short}` : ''}.`
                : `On the ${m.name} you’ve ground between ${lane.lo} and ${lane.hi}, but none of it is rated yet.`
              : `The ${m.name} hasn’t been brewed this month. Its usual is ${m.grind}.`}
          </Text>
          {bags.length ? <Bags bags={bags} /> : null}
          <HeroButton
            title={`Start ${m.name}`}
            detail={`grind ${goal} · ${recipe(m)}`}
            icon={m.kind}
            onPress={() => router.push({ pathname: '/brew/[method]', params: { method: m.id } })}
          />
        </View>
      ) : null}
    </>
  );
}

function Bags({ bags }: { bags: ReturnType<typeof byBag> }) {
  const router = useRouter();
  return (
    <Card style={{ paddingVertical: space[1] }}>
      {bags.map((b, i) => (
        <PressableScale
          key={b.bag.id}
          role="link"
          onPress={() => router.push({ pathname: '/bag/[id]', params: { id: b.bag.id } })}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space[3],
            paddingVertical: space[3],
            borderTopWidth: i ? 1 : 0,
            borderTopColor: color.divider,
          }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text variant="body" color="strong" numberOfLines={1}>
              {b.bag.short}
            </Text>
            <Text variant="caption" tabular>
              {brews(b.uses.length)} · tried {span(b)}
            </Text>
          </View>
          <Text variant="label" tabular>
            {b.best ? `best ${b.best.grind}` : 'unrated'}
          </Text>
        </PressableScale>
      ))}
    </Card>
  );
}

function Legend({ kind, label }: { kind: 'usual' | 'best' | 'range'; label: string }) {
  const mark =
    kind === 'usual'
      ? { borderWidth: 2, borderColor: tones.green.bg, backgroundColor: color.surfaceRaised }
      : kind === 'best'
        ? { backgroundColor: color.accent }
        : { backgroundColor: tones.green.bg, opacity: 0.35, width: 20 };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[1.5] }}>
      <View style={{ width: 12, height: 12, borderRadius: radii.full, ...mark }} />
      <Text variant="caption">{label}</Text>
    </View>
  );
}

/** The method's colour disc, as on Gear. */
function Disc({ method: m, size = 36 }: { method: Method; size?: number }) {
  return (
    <Surface tone={m.tone} style={{ width: size, height: size, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={m.kind} size={20} color={tones[m.tone].text} />
    </Surface>
  );
}
