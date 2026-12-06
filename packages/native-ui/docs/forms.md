# Forms

Source: `src/components/TextField.tsx`.
Screen: `apps/mobile/src/screens/new-bag.tsx`.

```
What are you asking for?
 ├── One of a few known answers ("250 g", "V60") → Chip or ChoiceGroup (choices-and-tags.md)
 ├── A note after a brew, sent in one go → Composer (rating-and-notes.md)
 └── Text only the person knows: a name, a number, a date → TextField
```

Offer the likely answers as chips under a field when you have them (roasters
you've bought from): one tap beats typing. The field stays for anything new.

## TextField

A label above a paper field, with one line under it for a hint or an error.
52pt tall, 17pt text so iOS never zooms. Tapping the label focuses the field.

- `label` is required and always shown. A placeholder is an example of the
  answer ("e.g. Huila, Colombia"), never the only label: it vanishes as soon
  as you type.
- Optional fields say so in the label: "Origin (optional)". Required ones say
  nothing.
- `hint` is one line under the field: how to fill it ("Separate them with
  commas.") or where its value came from ("From the photo. Check it.").
- `error` replaces the hint and rings the field in accent. Show errors only
  after the first submit, then update them as the person types, and move focus
  to the first field that has one.
- Set the keyboard: `autoCapitalize="words"` for names, `keyboardType="number-pad"`
  for grams, `returnKeyType="next"` with `onSubmitEditing` moving to the next
  field, `"done"` on the last.
- No `style` for colors or sizes: it's layout only (margins, `flex`).

```tsx
// Correct
<TextField
  inputRef={roasterRef}
  label="Roaster"
  value={roaster}
  onChangeText={setRoaster}
  placeholder="Who roasted it"
  autoCapitalize="words"
  returnKeyType="next"
  onSubmitEditing={() => nameRef.current?.focus()}
  error={tried && !roaster.trim() ? 'Add who roasted it.' : undefined}
/>

// Incorrect: the placeholder is the only label, and a raw TextInput skips the type and colors
<TextInput placeholder="Roaster" style={{ fontSize: 15, borderWidth: 1 }} />
```

<!-- demo: text-field -->

## Submitting

One `Button variant="primary" size="lg"` floating at the bottom of the sheet
(see below), inside a `KeyboardAvoidingView`, so it rides above the keyboard. It's never disabled:
tapping it with something missing shows the errors and says what's missing,
where a greyed-out button would only say "no".

## The sheet's edges

A form sheet has no header bar. Everything scrolls, the title included, as on
an App Store sheet:

- **The close button is pinned**: `IconButton floating`, absolutely placed at
  the top left. Content scrolls under it.
- **The title is the first row of the scroll content**, 56pt tall and centered
  beside the close button, so it reads as a header until you scroll.
- **The submit button floats at the bottom** over an `EdgeFade edge="bottom"`
  whose `solid` is the footer's measured height. Pad the scroll content by that
  height plus `layout.section`.
- **Inside a `KeyboardAvoidingView`,** wrap all of it in one `flex: 1` view, so
  the footer's `bottom: 0` lands above the keyboard, not under it.
- **No fade at the top,** unless the sheet uses `SheetHeader` (below). Tab
  screens keep a plain top edge too (see navigation.md).

```tsx
// Correct (apps/mobile/src/screens/new-bag.tsx)
<ScrollView contentContainerStyle={{ paddingTop: headerTop, paddingBottom: footerH + layout.section }}>
  <View style={{ height: 56, alignItems: 'center', justifyContent: 'center' }}>
    <Text variant="label" role="heading">New bag</Text>
  </View>
  …
</ScrollView>
<IconButton icon="close" label="Close without adding" floating style={{ position: 'absolute', top: headerTop + 6, left: layout.gutter }} />
<EdgeFade edge="bottom" solid={footerH} />
<View onLayout={(e) => setFooterH(e.nativeEvent.layout.height)} style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
  <Button variant="primary" size="lg">Add to shelf</Button>
</View>

// Incorrect: a fixed bar above the scroll view cuts the content off flat
<Header title="New bag" />
<ScrollView />
```

### Sheets that confirm from the top: `SheetHeader`

For a sheet whose action is a quick confirm rather than a big submit (view
options, editing a few fields), the title stays pinned between a round close
button and a round confirm button. At rest those three sit on the sheet. As
content scrolls under them, a blur that thins out downwards and a wash of the
sheet's color fade in, so the content dissolves instead of being cut.

- Use a Reanimated `Animated.ScrollView`, spread `scrollProps` on it, and pad
  its content by `contentTop`. Render `SheetHeader` after the scroll view.
- The blur fades in over the first 24pt of scroll by crossfading static
  layers; it never animates blur intensity.
- iOS 26 draws the buttons in Liquid Glass. Android and Reduce Transparency
  get the wash alone, a little thicker.
- No floating footer with it: the confirm button is the submit.
- `center` takes the title's place for a step-by-step sheet: Add gear puts its
  progress bar and step count there, with `close.icon` set to `back` after the
  first step. The title is still what screen readers hear.

```tsx
// Correct (apps/mobile/src/screens/sheet-header-demo.tsx)
const { scrollY, top, contentTop, scrollProps } = useSheetHeader();
<Animated.ScrollView {...scrollProps} contentContainerStyle={{ paddingTop: contentTop }}>…</Animated.ScrollView>
<SheetHeader
  title="Shelf view"
  scrollY={scrollY}
  top={top}
  close={{ label: 'Close', onPress: close }}
  confirm={{ label: 'Apply', onPress: apply }}
/>
```

**Nothing opens inline and pushes the form down.** A calendar or any other
picker floats over the sheet on a `color.scrim` and closes when the scrim is
tapped.
