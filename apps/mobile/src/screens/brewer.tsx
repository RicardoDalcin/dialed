// A brewer's own page: start it, its named recipes (one is the standard), copying recipes from brewers of the same
// type, and the grinder it's ground on.
'use no memo'; // Reads gear and recipes straight from the in-memory stores, which re-render it through their version hooks.
import { Button, Card, Chip, HeroButton, Icon, IconButton, PageHeader, PressableScale, Surface, Tag, Text, color, formatClock, layout, radii, space, tones, usePageHeader } from '@dialed/native-ui';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { grams } from '@/data/format';
import { ActionMenu } from '@/components/action-menu';
import { grinderOf, kit, noteRemoved, removeBrewer, typeOf, useGearVersion } from '@/data/gear';
import { entries, score } from '@/data/journal';
import { copyable, copyRecipe, isStandard, recipesOf, useRecipesVersion, type NamedRecipe } from '@/data/recipes';
import { methodById, type Method } from '@/data/sample';

import { typeName } from './recipe-fields';

const line = (m: Method, r: NamedRecipe) =>
  `${m.kind === 'espresso' ? `${grams(r.dose)} → ${grams(r.water)}` : `${grams(r.dose)} · ${grams(r.water)}`} · grind ${r.grind} · ${formatClock(r.steps.at(-1)?.end ?? 0)}`;

export default function BrewerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { scrollY, top, contentTop, scrollProps } = usePageHeader();
  useGearVersion();
  useRecipesVersion();
  const m = methodById(id ?? '');
  const back = () => (router.canGoBack() ? router.back() : router.replace('/gear'));

  return (
    <Surface tone="cream" style={{ flex: 1 }}>
      <Animated.ScrollView
        {...scrollProps}
        contentContainerStyle={{ paddingTop: contentTop, paddingHorizontal: layout.gutter, paddingBottom: insets.bottom + layout.section, gap: layout.section }}>
        {m ? (
          <Body m={m} />
        ) : (
          <View style={{ gap: space[4] }}>
            <Text variant="title" role="heading">
              That brewer isn’t in your gear any more.
            </Text>
            <Button onPress={back} style={{ alignSelf: 'flex-start' }}>
              Back to Gear
            </Button>
          </View>
        )}
      </Animated.ScrollView>
      <PageHeader
        title={m ? (kit[m.id]?.brewer ?? m.name) : 'Brewer'}
        scrollY={scrollY}
        top={top}
        titleAt={80}
        actionsAt={0}
        leading={<IconButton icon="back" label="Back" onPress={back} glass />}
        actions={m ? (
          <ActionMenu
            label={`More for ${kit[m.id]?.brewer ?? m.name}`}
            actions={[
              { label: 'Edit', icon: 'edit', onPress: () => router.push({ pathname: '/edit-gear/[id]', params: { id: m.id } }) },
              {
                label: 'Remove from gear',
                icon: 'trash',
                destructive: true,
                onPress: () => {
                  noteRemoved(kit[m.id]?.brewer ?? m.name, removeBrewer(m.id));
                  router.dismissTo('/gear');
                },
              },
            ]}
          />
        ) : null}
      />
    </Surface>
  );
}

function Body({ m }: { m: Method }) {
  const router = useRouter();
  const list = recipesOf(m);
  const std = list[0]!;
  const g = grinderOf(m);
  const brews = entries.filter((e) => e.method.id === m.id);
  const rated = brews.filter((e) => e.rating !== undefined);
  const avg = rated.length ? rated.reduce((t, e) => t + e.rating!, 0) / rated.length : undefined;
  const others = copyable(m);
  const type = typeName[typeOf(m)].toLowerCase();
  const edit = (r?: NamedRecipe) => router.push({ pathname: '/recipe/[method]', params: r ? { method: m.id, recipe: r.id } : { method: m.id } });

  return (
    <>
      <View style={{ gap: space[1.5] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
          <Surface tone={m.tone} style={{ width: 28, height: 28, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={m.kind} size={20} color={tones[m.tone].text} />
          </Surface>
          <Text variant="meta">
            {typeName[typeOf(m)]} · {m.name}
          </Text>
        </View>
        <Text variant="title" role="heading">
          {kit[m.id]?.brewer ?? m.name}
        </Text>
        <Text variant="body" color="muted" tabular>
          {brews.length
            ? `${brews.length} brew${brews.length === 1 ? '' : 's'} this month${avg !== undefined ? `, ★ ${score(Math.round(avg * 10) / 10)} on average` : ''}.`
            : 'Not brewed yet this month.'}
        </Text>
      </View>

      <HeroButton
        title={`Start ${m.name}`}
        detail={`${std.name} · ${line(m, std)}`}
        icon={m.kind}
        onPress={() => router.push({ pathname: '/brew/[method]', params: { method: m.id } })}
      />

      <View style={{ gap: space[2] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text variant="label" role="heading">
            Recipes
          </Text>
          <Button variant="plain" size="sm" icon="plus" onPress={() => edit()}>
            New recipe
          </Button>
        </View>
        <Card style={{ paddingVertical: space[1] }}>
          {list.map((r, i) => (
            <PressableScale
              key={r.id}
              role="button"
              aria-label={`${r.name}${isStandard(r) ? ', standard' : ''}. Edit.`}
              onPress={() => edit(r)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], borderTopWidth: i ? 1 : 0, borderTopColor: color.divider }}>
              <View style={{ flex: 1, minWidth: 0, gap: space[0.5] }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space[2] }}>
                  <Text variant="body" color="strong" numberOfLines={1} style={{ flexShrink: 1 }}>
                    {r.name}
                  </Text>
                  {isStandard(r) ? <Tag tone="positive">Standard</Tag> : null}
                </View>
                <Text variant="caption" tabular numberOfLines={1}>
                  {line(m, r)}
                </Text>
                {r.credit ? (
                  <Text variant="caption" numberOfLines={1}>
                    {r.credit}
                  </Text>
                ) : null}
              </View>
              <Icon name="chevron" size={20} color={color.inactive} />
            </PressableScale>
          ))}
        </Card>
        <Text variant="meta">The standard is what one tap on {m.name} starts. Pick another on the timer before you start.</Text>
      </View>

      <View style={{ gap: space[2] }}>
        <Text variant="label" role="heading">
          Copy from your other {type} brewers
        </Text>
        {others.length ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space[2] }}>
            {others.map((o) => (
              <Chip
                key={o.recipe.id}
                icon="plus"
                onPress={() => {
                  const r = copyRecipe(o.recipe, m);
                  router.push({ pathname: '/recipe/[method]', params: { method: m.id, recipe: r.id } });
                }}>
                {`${o.recipe.name} · ${o.method.name}`}
              </Chip>
            ))}
          </View>
        ) : (
          <Text variant="body" color="muted">
            It’s your only {type} brewer. Add another, like a V60 Neo, and their recipes can be copied across.
          </Text>
        )}
      </View>

      {g ? (
        <View style={{ gap: space[2] }}>
          <Text variant="label" role="heading">
            Ground on
          </Text>
          <PressableScale role="link" onPress={() => router.push({ pathname: '/grinder/[id]', params: { id: g.id } })}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space[3] }}>
              <Icon name="gear" size={24} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text variant="body" color="strong" numberOfLines={1}>
                  {g.name}
                </Text>
                <Text variant="caption" tabular>
                  Usually at {m.grind}, of {g.min}–{g.max} {g.unit}
                </Text>
              </View>
              <Icon name="chevron" size={20} color={color.inactive} />
            </Card>
          </PressableScale>
        </View>
      ) : null}
    </>
  );
}
