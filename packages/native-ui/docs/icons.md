# Icons

Line icons on a 24pt grid with round caps and joins. Source:
`src/icons/paths.ts`, drawn by `src/components/Icon.tsx`.

```tsx
<Icon name="pourover" size={28} />
```

- `name` — one of the names below. Nothing else exists; new icons are drawn
  on the same grid and added to `paths.ts`.
- `size` — 20, 24 (default) or 28. Other sizes blur the 1.6/1.8 strokes. The
  one exception is `star`, which is filled: `StarRating` draws it at 36.
- `color` — leave it out. It defaults to the surface's text color, and inside
  `Button`, `IconButton` and `Chip` the control sets it.

Icons are decorative and hidden from screen readers. An icon that's the only
content of a control gets its words from that control: `IconButton`'s `label`.

## UI icons (1.6 stroke)

<!-- demo: ui-icons -->

## Method icons (1.8 stroke)

Five kinds. AeroPress, cold brew and anything else use `other`.

<!-- demo: method-icons -->

| Method | Icon |
| --- | --- |
| V60, Kalita, Chemex, any pour-over | `pourover` |
| Espresso machine | `espresso` |
| French press | `frenchpress` |
| Moka pot | `moka` |
| AeroPress, cold brew, anything else | `other` |
