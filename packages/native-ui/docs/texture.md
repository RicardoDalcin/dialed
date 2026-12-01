# Texture: distorted checkers

Source: `src/components/Texture.tsx`, specs in `textures/patterns.json`.

Checkered patterns, regular and distorted, are Dialed's signature. Every
pattern is a JSON spec rendered by `@dialed/patterns`; the format is in
`packages/patterns/README.md`. Screens draw them with `<Texture id>`.

<!-- demo: texture -->

## Texture

`Texture` fills its box, cover-fit, and sits behind whatever comes after it.
Give it a sized parent; it never sizes itself.

```tsx
// Correct: the top of a cream screen, fading into it
<View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top + 480 }}>
  <Texture id="c-home-bg" fade />
</View>

// Incorrect: a full-contrast checker behind text, and a raw SVG checker
<Surface tone="green"><Texture id="p-v60" /><Text>Start V60</Text></Surface>
<Svg><Path d={toSvgPathData(buildCheckerGeometry(spec))} /></Svg>
```

Ids that exist: `c-home-bg`, `c-taste-bg`, `p-v60`, `p-aero`, `p-moka`, `p-espresso`,
`m-bag-0`, `m-bag-1`, `m-bag-2`, `p-bag-hero`. Nothing else exists; the
`TextureId` type is checked.

- `fade` — only for tonal checkers at the top of a cream screen. It fades into
  the surface from 40% of the height down.
- Tiles and bag cards draw their own texture: pass `texture` to `MethodTile`
  and `BagCard` (see [tiles.md](tiles.md)) instead of placing one yourself.

## Two strengths

- **Tonal** — two close shades of the surface's own tone. It should be felt,
  not read: if you notice the checker before the text on top, it's too strong.
  - Top of cream screens (`c-home-bg`, `c-taste-bg`: cream / cream2), with `fade`.
  - Bag cards (`m-bag-0`: green / a darker green).
  - The timer field (`m-timer-bg`: deep green / green), which drifts.
- **Full contrast** — the tone against a light color. Only where the pattern
  is the picture and no text sits on it: method tiles (`p-v60`: green /
  orangeSoft) and the bag hero (`p-bag-hero`: cream / orange).

```
Does text sit directly on this area?
 ├── Yes
 │    ├── A cream screen → tonal, top of the screen only, with fade
 │    ├── A bold card or the timer → tonal in that tone
 │    └── A soft card, sheet or the dock → no checker
 └── No (art area of a tile, the hero) → full contrast
```

## Adding or changing a texture

1. Edit `textures/patterns.json` (or `textures/fields.json` for the animated field). Design it first with the CLI:
   `pnpm --filter @dialed/patterns patterns render <file.json> --out .scratch`.
2. Run `pnpm --filter @dialed/native-ui bake:textures`. It writes
   `src/textures/baked.ts`, `fields.ts` and `field-stills.ts`; never edit
   those by hand.
3. `pnpm --filter @dialed/native-ui test` fails while any of them is stale.

Baking simplifies each cell to within half an artboard pixel and rounds to
whole pixels, which cuts a pattern from about 300 KB of path data to under
20 KB. The ten textures above are 99 KB together.

## Rules

- **Text never sits on a full-contrast checker.** Put it in a solid band
  (tile footers) or behind a frosted face (the timer dial).
- **Checkers are decorative**: `Texture` ignores touches and is hidden from
  screen readers. Never make one the only way something is told apart.
- **Still checkers are baked at build time**, not built on the phone. Ten still
  patterns took about 500 ms to build on an iPhone, which would block every
  screen they appear on.
- **Animated checkers render on the GPU** with a Skia shader: `CheckerField`
  (see [timer.md](timer.md)). The CPU engine ran at 6 fps on an iPhone; the
  shader holds 120 fps. Only the timer field animates, and it never drifts
  under Reduce Motion. Its specs are in `textures/fields.json`. The
  measurements are in [`docs/design-direction.md`](../../../docs/design-direction.md).
