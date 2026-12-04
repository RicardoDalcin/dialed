# Typography

Literata (serif) speaks: sentences, titles and numbers. Figtree (sans) labels:
buttons, headings of sections, meta. Source: `src/tokens/type.ts`.

Weights are separate font families (`fonts.serif`, `fonts.sansSemiBold`…), so
**never set `fontWeight`**. It does nothing on native and fakes a bold on web.

## The scale

Twelve styles. Nothing else exists: a size that isn't here is a bug.

<!-- demo: type-scale -->

| Variant | Font | Size / line | Use | Default color |
| --- | --- | --- | --- | --- |
| `clock` | Literata Light | 84 / 96 | The timer clock. One per screen. | default |
| `figure` | Literata Light | 60 / 68 | A big standalone number: days off roast, a score. | default |
| `display` | Literata | 34 / 41 | The one sentence a screen is about: the current step. | default |
| `title` | Literata | 28 / 35 | Page titles, the home lead sentence. | default |
| `bodyLarge` | Literata | 19 / 27 | Questions, replies, card sentences, item names. | default |
| `body` | Literata | 17 / 25 | Hints, notes, list item names, fact values. **The default variant.** | default |
| `button` | Figtree SemiBold | 17 / 22 | Inside buttons. Used by `Button`; don't set it yourself. | default |
| `label` | Figtree SemiBold | 15 / 20 | Section headings, top-bar titles, kickers, links. | strong |
| `labelSmall` | Figtree SemiBold | 13 / 16 | Tags. Used by `Tag`. | strong |
| `meta` | Figtree | 14 / 19 | Sub-lines, greetings, "Up next". | muted |
| `caption` | Figtree | 13 / 18 | Meta in tight places: tile and card footers. | muted |
| `micro` | Figtree SemiBold | 12 / 16 | Tab labels only. The floor. | muted |

Which variant do I use?

```
Is it a number that is the point of the view (a timer, days, a score)?
 ├── Timer → clock
 └── Other → figure
Is it a sentence the person reads?
 ├── The screen's main sentence → display (timer, taste) or title (everything else)
 ├── Conversational or a name → bodyLarge
 └── Supporting → body
Is it UI around the content?
 ├── Names a section or is tappable text → label
 ├── Describes something → meta (caption when space is tight)
 └── Tab bar → micro
```

## Rules

- **One `clock`, `figure`, `display` or `title` per view.** Two at the same
  size means the screen has no lead.
- **Serif for what the person reads, sans for what operates the app.** A
  section heading is sans `label`, not a small serif.
- **Changing numbers get `tabular`.** Weights, ratios, times in lists:
  `<Text variant="meta" tabular>15 g · 250 g</Text>`. Otherwise digits shift
  as they change. `clock` and `figure` already have it.
- **Headings say so.** Give `title` and `display` `role="heading"`
  when they head the screen.
- **Truncate names, never sentences.** `numberOfLines={1}` on tile names,
  `2` on bag names. Sentences wrap.
- **Sentence case everywhere.** No ALL CAPS strings, no Title Case buttons.
- **Never set `lineHeight` below the scale's.** Literata rises 1.18 em above
  its baseline, and iOS clips whatever doesn't fit in the line, so a line
  height equal to the font size cuts the top off big digits.

```tsx
// Correct
<Text variant="label" role="heading">Open bags</Text>
<Text variant="meta" tabular>15 g · 250 g · 3:00</Text>

// Incorrect: raw size, a weight that won't load, and proportional digits
<Text style={{ fontSize: 16, fontWeight: '700' }}>Open Bags</Text>
<Text>15 g · 250 g · 3:00</Text>
```
