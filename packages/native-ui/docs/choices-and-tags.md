# Choices and tags

Source: `src/components/Chip.tsx`, `src/components/Tag.tsx`.

```
Does tapping it do something?
 ├── No → Tag
 └── Yes
      ├── Picks one answer out of 2–4 short options → ChoiceGroup
      ├── A quick reply, filter, or suggestion → Chip
      └── An action with a verb ("Save note") → Button
```

## ChoiceGroup

One answer out of 2–4 options, as equal-width pills in a row. The taste
screen's sour / balanced / bitter.

```tsx
const [acidity, setAcidity] = useState<'sour' | 'balanced' | 'bitter' | null>(null);

<ChoiceGroup
  label="Acidity"
  value={acidity}
  onChange={setAcidity}
  options={[
    { value: 'sour', label: 'Sour' },
    { value: 'balanced', label: 'Balanced' },
    { value: 'bitter', label: 'Bitter' },
  ]}
/>
```

- `label` is required: the question, for screen readers.
- Starts at `null`: no answer is preselected, so you learn what the person
  chose rather than what they didn't change.
- Options are one word. Five or more options, or longer labels, don't fit a
  row: that's a list, which doesn't exist yet.

<!-- demo: choices -->

## Chip

A pill you tap: a quick answer ("Kenya Kiambu", "Another bag"), a filter, a
suggestion. Wraps in rows with `gap: 8`.

- `selected` — `true`/`false` for toggles and filters. **Leave it out** for
  chips that are one-shot actions, so screen readers don't announce a state.
- Same height (44) as `Button size="sm"`, so the two sit in a row together.

<!-- demo: chips -->

## Tag

A static label on a card or row: roast level, freshness. Not tappable.

Tones: `neutral` (default), `positive`, `attention`. Nothing else exists.

- `neutral` — facts: "Light roast", "Washed".
- `positive` — in a good state: "Peak".
- `attention` — needs a look soon: "Running low", "Past peak".

<!-- demo: tags -->

```tsx
// Correct
<Tag tone="positive">Peak</Tag>

// Incorrect: a tappable tag. Use a Chip.
<Pressable onPress={filterLight}><Tag>Light roast</Tag></Pressable>
```
