# Visual direction — decided from `proto/screens`

Picked **Companion+** (variant 4 in the picker) on 2026-11-30. All four variants
stay in `proto/screens` for reference: run the `proto-screens` launch config, or
`node proto/screens/serve.mjs` and open http://localhost:4321/?v=4.

## Direction

Companion is the base. It reads as a calm, conversational app. Poster supplies the
bold parts.

- **Type:** Literata (serif, for sentences, titles and numbers) and Figtree (sans, for UI
  labels). Every number that changes uses tabular figures.
- **Palette:** a cream ground, with deep green, blue and orange as foregrounds.
  - Text and backgrounds: ink for text on orange, cream for text on green, blue and ink.
  - Tokens live in `proto/screens/base.css` (`--cream`, `--green`, `--orange` and the rest).
- **Texture:** distorted checkers from `@dialed/patterns`.
  - Mostly tonal: two close shades of one color, masked to fade in at the top of a screen.
  - Full-contrast checkers only on bold surfaces: method tiles, the bag hero and the
    timer field.
- **Home:** a greeting, then one sentence about the bag that's in its window and a primary
  "Start <method>" button.
  - Below that: a 2×2 grid of colored method tiles, the "which bag was that?" draft card,
    and horizontal open-bag cards (big days-off-roast number, tonal checker texture).
- **Navigation:** a floating, frosted tab pill (Home, Journal, Beans, Gear) and a separate
  round orange Brew button on its right.
- **Timer:**
  - A full-screen deep-green checker field that drifts slowly.
  - A ring dial with a blurred face holding the clock, the current step and a hint.
  - A cream bottom sheet with "Up next", Pause and Finish brew.
- **Bag detail:** an orange checker hero runs to the top edge, and a cream sheet with
  rounded corners overlaps it, holding soft tan cards (best brew, grind chart, about).
- **Taste:** "How did that one taste?" with plain stars (no chips), sour/balanced/bitter
  and weak/right/strong pills, a reply that updates as you pick, and a note composer.
- **Method icons:** 24 px grid, 1.8 px stroke, round caps and joins, the same family as the
  tab icons.
  - Five kinds: pour over, espresso, French press, moka pot, other.
  - AeroPress and cold brew use "other".
  - Paths are in `proto/screens/shared.js` (`methodIcon`).

## Rejected

- **Broadsheet.** Typography-led and flat. The user didn't like it.
- **Poster as a whole.** Its bold pieces were kept. But its huge display serif, busy
  home and complex timer layout are harder to process than Companion's.
- **Companion's ripple orb on the timer.** It was replaced by Poster's drifting
  field, which the user preferred to the gradient-like orb.
- **Star chips on the taste screen.** They were too heavy, so the stars are plain glyphs.
- **A full-width bottom navigation bar.** It was replaced by the floating pill and the
  Brew button.

## Open questions

- Home has three ways to start a brew: the primary button, the method tiles and the
  Brew button. The Brew button should probably open a method picker sheet rather than
  repeat the others.
  - **Decided (2026-12-01):** a tap on the Brew button starts the usual method; holding
    it fans the methods out in a radial menu above it (slide and let go, or let go and
    tap). Start and the tiles on Home go straight to the timer.
  - **Rejected:** a "What are you brewing?" sheet of method tiles. It made the Brew
    button a slower copy of the tiles on Home.

## Phone test: animated checkers (2026-11-30)

Tested on an iPhone with a 120 Hz ProMotion display, using Expo Go and a production bundle.
The test screen and its code (`src/spike/`) were removed once the shader moved into
`@dialed/native-ui` as `CheckerField`; they're in git history.

- **The CPU engine can't animate.** At detail 14, the engine (`@dialed/patterns`) took
  about 160 ms a frame on the JS thread, plus 8–10 ms to build the path, which gave 6 fps.
  The same work takes about 10 ms on desktop Node, so Hermes is about 15× slower. Lowering
  the detail doesn't bring it near the 33 ms a 30 fps frame allows.
- **A GPU shader can.** A Skia runtime shader (SkSL) draws the field per pixel and keeps
  120 fps. The JS thread does no work per frame, and time advances on the UI thread
  with Reanimated.
  - The shader works backwards from each pixel. It undoes the swirl exactly and the noise
    approximately, with one fixed-point step (more steps break up the shapes where the warp
    folds over itself).
  - The shader uses a different hash, because SkSL has no integer bit operations, so the
    cells don't land in the same places as the CPU engine's.
  - It supports only noise (simplex, vector flow, fbm) and swirl so far.
- **Decision:** animated checkers render with a shader on the GPU. The CPU engine stays
  the source of truth for still checkers, the web prototypes and the design tool.
- **Still checkers are too slow to build on the phone.** The Still tab built 10 patterns
  (the tonal home background, 4 method tiles, the bag hero, 3 bag cards) in about 500 ms
  in total. Home alone would block for several hundred ms when it opens.
  - **Plan:** precompute still checkers at build time (engine → SVG path strings shipped
    with the app), so the phone only parses and draws them. They stay identical to the
    web prototypes. Not needed yet; do it before still checkers land on real screens.
  - **Done (2026-12-01), with Home.** `@dialed/native-ui` bakes the specs in
    `textures/patterns.json` into `src/textures/baked.ts` (`bake:textures`). Each cell is
    simplified to within half an artboard pixel and rounded, which shrinks the path data
    about 40× (nine textures, 87 KB). Screens draw them with `<Texture id>`.
