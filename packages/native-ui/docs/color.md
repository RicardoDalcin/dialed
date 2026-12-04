# Color

A cream ground, with deep green, blue and orange as foregrounds. Source:
`src/tokens/color.ts`. Every value there is checked for contrast; anything you
mix yourself isn't.

## Layers

- `palette` — primitives (`cream`, `green`, `orangeInk`…). **Never used in screens or
  components outside the package.**
- `tones` — the six surfaces a screen can paint, each with its own text colors.
- `color` — chrome fills that don't depend on a surface: `bg`, `surface`,
  `primary`, `accent`, `border`…

## Tones

`cream` `soft` `green` `blue` `orange` `ink`. Nothing else exists.

<!-- demo: tones -->

- `cream` — every screen's background. The default.
- `soft` — soft tan cards on cream: the draft card, best brew, facts.
- `green` `blue` `orange` `ink` — **bold** tones. Method tiles, bag cards, the
  bag hero, the timer field. They almost always carry a checker
  ([texture.md](texture.md)). At most one bold area is in view per screen,
  except grids of tiles or cards where each item is one.

What background do I use?

```
Is it the whole screen?
 ├── Yes → <Surface tone="cream">
 └── No
      ├── Is it a card with a checker, or a full-bleed hero? → a bold tone
      ├── Is it a card holding text and controls? → <Card> (tone "soft")
      └── Is it floating over content (dock, composer)? → color.surfaceRaised + elevation.floating
```

## Text color

Never pass a color to text. `<Text>` reads the tone of the nearest
`Surface` and picks one of four roles with its `color` prop:

| Role | On cream / soft | On green, blue, ink | On orange |
| --- | --- | --- | --- |
| `default` | green, 9.4:1 | cream | ink, 4.66:1 |
| `strong` | ink, 13.3:1 | cream | ink |
| `muted` | muted, 6.0:1 (4.75:1 on cream3) | cream at 80% | ink |
| `accent` | orangeInk, 5.05:1 | orangeSoft, 6.3:1 | ink |

On orange, muted stays full ink: ink at reduced opacity drops below 4.5:1.

What text color do I use?

```
Is it a title, a name, or a section heading?  → strong (labels default to it)
Is it a meta line, hint, or timestamp?        → muted  (meta/caption default to it)
Is it a kicker above content, or a link?      → accent
Everything else                               → default
```

## Fills

| Token | Use |
| --- | --- |
| `color.primary` / `onPrimary` | The one main action. Selected choices. |
| `color.accent` / `onAccent` | The Brew button, the timer ring, rated stars. **Never text**: 2.85:1 on cream. |
| `color.accentSoft` | "Attention" tags. |
| `color.surface` | Quiet buttons and chips on cream. |
| `color.surfaceStrong` | Neutral tags, the selected tab. |
| `color.surfaceRaised` | The dock and composer. Always with `elevation.floating`. |
| `color.border` | Outline ring on chips over a `soft` card. Use `elevation.ring`. |
| `color.divider` | Hairlines between rows. |
| `color.inactive` | Unrated star glyphs. Decorative only. |
| `color.scrim` | Dims the screen under something floating over it: the Brew radial menu, the roast-date calendar. Tapping it closes them. Never put text on it directly: labels sit on solid pills or cards. |

```tsx
// Correct: the card sets the tone, the text follows
<Card tone="blue">
  <Text variant="bodyLarge" color="strong">AeroPress</Text>
</Card>

// Incorrect: hardcoded, and wrong the day the card's tone changes
<View style={{ backgroundColor: '#173766' }}>
  <Text style={{ color: '#f8f2e5' }}>AeroPress</Text>
</View>
```
