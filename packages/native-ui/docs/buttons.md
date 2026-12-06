# Buttons

Source: `src/components/Button.tsx`, `src/components/HeroButton.tsx`,
`src/components/IconButton.tsx`.

## Button

Use for actions: start, save, finish, pause. Something you tap to pick an
answer is a `Chip` or `ChoiceGroup`. Something with no room for a label is an
`IconButton`.

Variants: `primary`, `secondary`, `plain`. Nothing else exists.

- `secondary` — **the default.** Quiet fill, one step off the surface.
- `primary` — the single most important action on the screen. **One per
  view**: two primaries means the screen has no main action.
- `plain` — text only, in the accent color: "See all", "Later". For
  low-stakes actions in headers and rows. No padding, so it lines up with text.

Sizes: `sm` (44), `md` (48, default), `lg` (60).

- `lg` — the screen's main call to action at the bottom or under the lead:
  "Start V60", "Finish brew". Usually `primary` and full width.
- `md` — everything else.
- `sm` — inside top bars and on the timer field where space is short.

<!-- demo: buttons -->

Which variant?

```
Is it text that sits in a header or row ("See all", "Later")?
 ├── Yes → plain
 └── No
      ├── Is it the single most important action on this screen? → primary
      └── Default → secondary
```

Rules:

- **Labels are a verb first, sentence case, two or three words.** "Start V60",
  "Finish brew", "Save note". Never "OK" or "Submit".
- **Full width with `style={{ alignSelf: 'stretch' }}`.** `style` is for
  layout only; colors and sizes come from props.
- **Icons lead.** Only `play` for starting, `check` for finishing, `plus` for
  adding, `arrow` for continuing. Most buttons don't need one.
- **Destructive actions** (delete a bag, discard a brew) are `secondary` and ask
  for confirmation. There's no red in the palette on purpose.

```tsx
// Correct
<Button variant="primary" size="lg" icon="check" style={{ alignSelf: 'stretch' }}>
  Finish brew
</Button>
<Button>Save for later</Button>

// Incorrect: two primaries, a variant that doesn't exist, colors in style
<Button variant="primary">Save</Button>
<Button variant="primary">Share</Button>
<Button variant="ghost" style={{ backgroundColor: '#e46f2a' }}>Brew</Button>
```

## HeroButton

The screen's one main action when it needs a detail line under the label:
Home's "Start V60" with the recipe, or a bag's "Brew this again". It is the
screen's primary, so a screen with a `HeroButton` has no
`Button variant="primary"`. Without a detail line, use
`<Button variant="primary" size="lg">` instead.

<!-- demo: hero-button -->

- `title` — verb first, like any button: "Start V60".
- `detail` — one line of what you'll get, tabular: "15 g · 250 g · grind 22".
- `icon` — the method's icon, or `play` for a saved recipe.

It's full width on its own; `style` is for margins only.

```tsx
// Correct
<HeroButton title="Start V60" detail="15 g · 250 g · grind 22" icon="pourover" style={{ marginTop: 22 }} />

// Incorrect: two main actions, and a detail line squeezed into a Button label
<HeroButton title="Start V60" … />
<Button variant="primary">Start V60 · 15 g · 250 g</Button>
```

## IconButton

A round button with only an icon: back, close, pause, the Brew button.

- `label` is **required**. It's what VoiceOver reads: "Pause", "Close", "Start a brew".
- Variants: `secondary` (default), `primary`, `accent`, `plain`. Nothing else.
  - `accent` — **only the Brew button** in the dock. Orange means "brew".
  - `primary` — the main action when it has no label, e.g. send in the composer.
  - `plain` — top-bar actions that sit on a busy surface.
- Sizes: `md` (44, default) for top bars and rows; `lg` (60) for the dock's
  Brew button and the timer's Pause.
- `floating` adds `elevation.floating`. Only for buttons that sit over
  scrolling content: the Brew button, a form sheet's pinned close button.
- `glass` draws it in Liquid Glass on iOS 26, tinted with its own fill: for a
  page's top-bar buttons (back, close, share, "…"), pinned over the content so
  it scrolls under them. Android, web, older iOS and Reduce Transparency keep
  the solid button.

<!-- demo: icon-buttons -->

```tsx
// Correct
<IconButton icon="brew" label="Start a brew" variant="accent" size="lg" floating />
<IconButton icon="back" label="Back" />

// Incorrect: no label, so VoiceOver says "button"
<IconButton icon="close" />
```
