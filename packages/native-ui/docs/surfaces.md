# Surfaces

`Surface` paints a tone and tells everything inside which tone it sits on.
`Card` is a `Surface` with rounded corners and padding. Source:
`src/components/Surface.tsx`.

Use `Surface` for areas that bleed to the edges or have their own shape
(a screen, a hero, the timer field). Use `Card` for a padded rounded block in
the flow of a screen. A plain `View` is for layout only and never gets a
`backgroundColor`.

## Surface

```tsx
<Surface tone="cream" style={{ flex: 1 }}>…</Surface>
```

- `tone` — `cream` (default) `soft` `green` `blue` `orange` `ink`.
- Takes every `View` prop. `style` is for layout, never `backgroundColor`.

Every screen's root is a `Surface`. Without one, tone falls back to `cream`,
which is right for the screen but wrong for anything dark you painted with a
plain `View`.

## Card

```tsx
<Card>
  <Text variant="label" color="accent">Best brew</Text>
  <Text variant="bodyLarge">V60, 15 g to 250 g, 3:00. Bright and juicy.</Text>
</Card>
```

- `tone` — `soft` (default) for content cards; a bold tone for a card that
  carries a checker texture.
- Radius `radii.xl` (28), padding `layout.cardPadding` (18), clips its
  children. Don't override either: tiles and bag cards that need 24 and no
  padding are their own components: `MethodTile` and `BagCard`
  ([tiles.md](tiles.md)).

<!-- demo: cards -->

Which do I use?

```
Does the area need its own background?
 ├── No → View (layout only)
 └── Yes
      ├── Edge to edge, or a custom shape → Surface
      └── A rounded block in the flow → Card
           ├── Text and controls → tone "soft" (default)
           └── Carries a checker → bold tone
```

## Controls follow the tone

`Button`, `IconButton`, `Chip`, `Tag`, `Icon` and `Text` all read the tone. On
a bold surface, the green primary fill would vanish, so it flips to cream with
ink text; quiet fills become a translucent cream. You don't pass anything.

```tsx
// Correct
<Card tone="green">
  <Button variant="primary">Brew again</Button>
</Card>

// Incorrect: the green button disappears into the green card
<View style={{ backgroundColor: tones.green.bg }}>
  <Button variant="primary">Brew again</Button>
</View>
```
