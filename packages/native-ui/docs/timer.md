# Timer: the dial and the moving field

Source: `src/components/TimerDial.tsx`, `src/components/CheckerField.tsx`.
Screen: `apps/mobile/src/screens/timer.tsx`.

The timer is the one screen on a bold surface from edge to edge: a deep green
checker field that drifts, the dial in the middle, the current step under it,
and a cream sheet at the bottom with what's next and the controls.

<!-- demo: timer -->

## TimerDial

The ring fills in orange from the top as the brew runs; the face holds the
clock (`clock` type, tabular) and the planned length. Only on the timer
screen, only on a bold tone.

- `elapsed`, `total` — seconds. Past `total` the ring stays full and the clock
  keeps counting: a brew that runs long is still a brew.
- `size` — 280 is the design size. Pass less on small phones:
  `Math.max(200, Math.min(280, width - 2 * layout.gutter, height * 0.34))`.
  It scales as one piece, so the clock keeps its type style.

`formatClock(seconds)` gives `m:ss`. Use it for every time on the timer and
for brew lengths elsewhere ("15 g · 250 g · 3:00").

## CheckerField

A full-bleed checker that drifts: the grid slides and the swirl breathes. It
draws with a GPU shader (Skia), so the JS thread does nothing per frame; on
web it draws one still frame of the same spec.

- `id` — `m-timer-bg`. Nothing else exists. Specs are in
  `textures/fields.json` and bake with `bake:textures` like still textures.
- `running` — drift only while the brew runs. Pausing the brew stops the
  field, which tells you it's paused without reading anything. Under Reduce
  Motion it never drifts.

It needs `@shopify/react-native-skia` and `react-native-reanimated` in the app
(optional peers of this package).

## The screen

- **Three states.** Ready (0:00, "First: Bloom", a full-width
  `Button variant="primary" size="lg" icon="play"` "Start timer"), running and
  paused (pause/resume `IconButton size="lg"` beside a primary "Finish brew").
  The brew never starts on its own: you open the timer, set the kettle down,
  then start.
- **Time comes from timestamps,** not from counting ticks, so the clock is
  right after the app was in the background. The screen stays awake.
- **The step line is announced** (`aria-live="polite"`); the clock isn't, or a
  screen reader would talk every second.
- **It's a full-screen modal with no swipe to dismiss.** Close goes back with
  `router.dismissAll()`; Finish brew replaces the timer with the taste screen
  ([rating-and-notes.md](rating-and-notes.md)), passing the brew's length.

```tsx
// Correct: one dial, sized for the phone; the field follows the timer state
<CheckerField id="m-timer-bg" running={phase === 'running'} />
<TimerDial elapsed={elapsed} total={total} size={dial} />

// Incorrect: a still texture behind the timer, and a dial on a cream screen
<Texture id="c-home-bg" />
<Surface tone="cream"><TimerDial elapsed={52} total={180} /></Surface>
```
