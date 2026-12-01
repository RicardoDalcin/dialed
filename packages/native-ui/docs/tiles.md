# Tiles: method tiles and bag cards

Source: `src/components/Tiles.tsx`.

The bold, textured blocks you tap to go somewhere: a brew method to start, or
an open bag to look at. Both carry a checker and both are buttons. A block
that only shows content and isn't tappable is a `Card` (see
[surfaces.md](surfaces.md)).

```
What is the block about?
 ├── A brew method you can start → MethodTile, two per row
 ├── A bag of coffee → BagCard, in a horizontal row
 └── Anything else → Card (soft), no checker
```

## MethodTile

<!-- demo: method-tiles -->

Full-contrast art on top with the method icon in a cream disc, and a solid
footer with the name and the usual recipe. Text never sits on the art.

- `tone` — the method's color, the same everywhere it appears: V60 `green`,
  AeroPress `blue`, moka pot `orange`, espresso `ink`.
- `texture` — the matching full-contrast pattern: `p-v60`, `p-aero`,
  `p-moka`, `p-espresso`.
- `name` — what the person calls it, up to two lines. Don't shorten
  "Bialetti Moka Express"; the tile wraps it.
- `detail` — the recipe and time, tabular: `15 g · 250 g · 3:00`. Use a
  no-break space between a number and its unit.

Lay tiles out two per row with `layout.gap` between them, each `flex: 1`.

```tsx
// Correct
<View style={{ flexDirection: 'row', gap: layout.gap }}>
  <MethodTile tone="green" texture="p-v60" icon="pourover" name="V60" detail="15 g · 250 g · 3:00" style={{ flex: 1 }} />
  <MethodTile tone="blue" texture="p-aero" icon="other" name="AeroPress" detail="17 g · 220 g · 2:30" style={{ flex: 1 }} />
</View>

// Incorrect: a hand-built tile, and a tone that doesn't match the texture
<Surface tone="green" style={{ borderRadius: 24 }}><Texture id="p-v60" /><Text>V60</Text></Surface>
<MethodTile tone="orange" texture="p-v60" … />
```

## BagCard

<!-- demo: bag-cards -->

220pt wide, with a tonal checker in its own tone, the days off roast as a
`figure`, a state tag, the coffee's name (two lines) and a detail line.

- `state` — one of three: "In its window", "Still resting", "Almost out".
  Under 30 g left is "Almost out"; under 10 days off roast is "Still resting";
  everything else is "In its window".
- `stateTone` — `positive` for "In its window" only. Everything else is
  `neutral`: a resting or nearly empty bag isn't a problem to flag.
- `detail` — "Roaster · 142 g left".

Put them in a horizontal `ScrollView` that bleeds to the screen edges
(`marginHorizontal: -layout.gutter`, content padded by `layout.gutter`), with
`snapToInterval={220 + layout.gap}`. Order: in its window first, then
resting, then almost out.
