# Rating and notes

Source: `src/components/StarRating.tsx`, `src/components/Composer.tsx`.
Screen: `apps/mobile/src/screens/taste.tsx`.

How a brew gets scored right after it's made: stars for how good it was,
two quick questions for what was off, and an optional note.

<!-- demo: rating -->

## StarRating

Five plain stars, no chips: rated ones orange (`color.accent`), the rest sand
(`color.inactive`). Each star is a 48pt target. Under it, always say what the
rating means with `ratingWords` ("Good"), or "Tap a star" before there is one.

- Starts at `null`. Never preselect a rating: a default turns into the
  answer when people skip it.
- One per screen. For "which of these", use `ChoiceGroup`
  ([choices-and-tags.md](choices-and-tags.md)); stars are only for "how good".

```tsx
// Correct
<StarRating value={rating} onChange={setRating} label="How it tasted" />
<Text variant="label" color="muted">{rating ? ratingWords[rating - 1] : 'Tap a star'}</Text>

// Incorrect: a preselected rating, and stars used as a choice
<StarRating value={4} … />
<StarRating value={strength} label="Strength" … />
```

## Composer

The floating note field with its send button, at the bottom of the screen
inside a `KeyboardAvoidingView`. Paper (`color.surfaceRaised`) with the
floating shadow, like the dock. It grows to four lines, then scrolls; the
text is 17pt so iOS never zooms into it.

- `sendIcon`: `check` when sending finishes the screen ("Save brew"),
  `arrow` when it only sends.
- `sendLabel` is required: the button has no text.
- An empty note is fine: sending saves without one.

```tsx
<Composer
  value={note}
  onChangeText={setNote}
  placeholder="Add a note…"
  onSend={save}
  sendLabel="Save brew"
  style={{ marginHorizontal: 12, marginBottom: Math.max(insets.bottom, 12) }}
/>
```
