# Dialed design system

Dialed is a calm companion for brewing coffee at home. Screens sit on warm
cream, talk in a serif, and save their boldest color for a few surfaces that
carry a distorted checker. The direction and what it replaced are recorded in
[`docs/design-direction.md`](../../docs/design-direction.md).

Everything here lives in `@dialed/native-ui`. Read the topic file before you
touch that part of a screen.

| File | Read it when you… |
| --- | --- |
| [docs/color.md](docs/color.md) | pick any background, text or fill color |
| [docs/typography.md](docs/typography.md) | set any text |
| [docs/layout.md](docs/layout.md) | space, round, shadow or animate anything |
| [docs/surfaces.md](docs/surfaces.md) | give an area its own background, or build a card |
| [docs/buttons.md](docs/buttons.md) | add something that performs an action |
| [docs/tiles.md](docs/tiles.md) | show a brew method or a bag as a tappable block |
| [docs/navigation.md](docs/navigation.md) | build a screen that scrolls under the tab dock |
| [docs/timer.md](docs/timer.md) | touch the brew timer, its dial or the moving checker field |
| [docs/rating-and-notes.md](docs/rating-and-notes.md) | ask how something was, or take a note |
| [docs/choices-and-tags.md](docs/choices-and-tags.md) | ask a quick question or label an item |
| [docs/forms.md](docs/forms.md) | ask for typed text: a name, a number, a date; or build a sheet with a header and a submit button |
| [docs/icons.md](docs/icons.md) | draw an icon |
| [docs/texture.md](docs/texture.md) | put a checker pattern behind something |

The docs site renders these same files with live components:
`pnpm --filter @dialed/design dev`.

## Rules that apply everywhere

1. **Import from `@dialed/native-ui`, never re-style React Native primitives.**
   A bare `<Text>` from `react-native` or a hand-rolled `Pressable` button skips
   the fonts, the tone colors and the press feedback.
2. **No raw values.** No hex codes, no font sizes, no radii, no shadows typed
   inline. Use `tones`, `color`, `typeScale`, `space`, `layout`, `radii`,
   `elevation`. Never import `palette` in a screen: it's the layer under the
   tokens, and colors picked from it ignore the surface underneath.
3. **Colors follow the surface.** Wrap every area with its own background in
   `<Surface tone>` or `<Card tone>`. Text, icons and controls inside read the
   tone and pick legible colors on their own, so you never pass a text color
   for a dark background.
4. **Every set is closed.** Variants, sizes, tones and type styles are the
   ones listed in the topic files. An unlisted one is a bug, not an option. If
   a screen needs something new, add it to the package and its doc first.
5. **Light only.** Dark mode isn't designed yet. Don't add `useColorScheme`
   branches; they would have nothing correct to switch to.
6. **Touch targets are 44pt or larger.** Every control in the package already is.
   Don't shrink one with `style`. Accessibility uses `role` and `aria-*` props,
   never `accessibilityRole` / `accessibilityState`: react-native-web drops
   those, so the docs site (and any web build) would lose them.
7. **Numbers that change use tabular figures.** `clock` and `figure` have them;
   anything else that ticks, counts or weighs gets `tabular`.

## Character in one screen

From Home (`apps/mobile/src/screens/home.tsx`):

```tsx
<Surface tone="cream" style={{ flex: 1 }}>
  <ScrollView contentContainerStyle={{ paddingHorizontal: layout.gutter, paddingBottom: insets.bottom + dockClearance + layout.section }}>
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 480 }}>
      <Texture id="c-home-bg" fade />
    </View>
    <Text variant="meta">Good morning</Text>
    <Text variant="title" role="heading">
      Your Pink Bourbon is 18 days off roast, right in its window. Brew the usual?
    </Text>
    <HeroButton title="Start V60" detail="15 g · 250 g · grind 22" icon="pourover" />
  </ScrollView>
</Surface>
```

<!-- demo: character -->
