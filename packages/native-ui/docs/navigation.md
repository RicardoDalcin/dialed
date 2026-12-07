# Navigation: the dock

Source: `src/components/Dock.tsx`.

The app's navigation is a floating pill of four tabs (Home, Journal, Beans,
Gear) with the round orange Brew button beside it. It floats over content
instead of reserving a bar, so screens scroll underneath it.

<!-- demo: dock -->

- **Tabs are places, the Brew button is an action.** Never add Brew as a tab,
  and never add a fifth tab: five labels don't fit at 320pt.
- **Tabs don't scale on press.** They're tapped too often for it. Everything
  else tappable still uses `PressableScale`.
- **Press and slide to switch tabs**, like iOS 26's tab bar. One lens sits
  behind the selected tab. A finger anywhere on the pill swells it and it
  follows the finger; each tab it crosses into ticks (`onFeedback('select')`),
  and letting go selects the tab under the finger. A tap is the same gesture
  without the slide, and it ticks too, even on the open tab, where it scrolls
  the page to the top. Web keeps plain taps.
- **Every scrolling screen leaves room for it.** Pad the bottom of the scroll
  content by `insets.bottom + dockClearance + layout.section`, or the last
  item ends up under the pill.
- **The dock fills its parent and floats at the bottom of it**, 12pt above the
  home indicator: pass `bottomInset={insets.bottom}`. Touches pass through
  everywhere except the pill and the button.

- **Tab pages use `PageHeader`** (`src/components/SheetHeader.tsx`), the way iOS
  large titles work. At rest the page's actions sit beside the big `display`
  title, as `IconButton`s with `glass`; they scroll up with it and stop in the
  bar (sticky). `leading` buttons sit in the bar from the start. As the
  content scrolls under, the same progressive blur and wash as `SheetHeader`
  fade in, and once the big title has scrolled fully away, a small centered
  title fades in. Home passes `actionsAt={0}` and a later `titleAt`, since its
  lead sentence is its big title. Use `usePageHeader()`: spread `scrollProps` on a Reanimated scroll view (or
  `Animated.createAnimatedComponent` list), pad the content by `contentTop`, and
  render `PageHeader` after it. This replaces the plain top edge tried earlier;
  see docs/design-direction.md.

The app mounts it once, as the tab bar of Expo Router's `Tabs` (see
`apps/mobile/src/components/app-tabs.tsx`). Screens never render a `Dock`.

## The Brew button: tap for the usual, hold for the rest

- **Tap** → `action.onPress`: start the usual method (the featured bag's).
  `action.label` says what a tap does: "Start V60".
- **Hold 300 ms** → `action.menu` fans its options out above the button over a
  scrim (`color.scrim`), each in its method's tone with a label.
  - **Slide onto one and let go** to start it. Letting go over nothing cancels.
  - **Let go without sliding** and the menu stays open: tap an option, or tap
    the scrim or the button to close it.
- **Screen readers** get the menu through the "Pick a method" action on the
  button (`longpress`), which opens it in tap mode.
- **Feedback**: `onFeedback('open')` when the menu opens and `('select')` each
  time a new option comes under the finger. The app turns them into haptics
  (a medium impact, then selection ticks); native-ui doesn't depend on
  `expo-haptics`.

### Liquid Glass (iOS 26+)

On iOS 26 and later the pill, the Brew button and the options are Liquid
Glass (`expo-glass-effect`, an optional peer). The button and the options share
one glass container, so on open each option bulges out of the button and
pinches off as it springs to its place. The options keep their method's tint.

- **Closing dissolves the options where they are**; it never runs the split
  backwards. Flowing back in poured every option's tint and icon into the
  orange button before it popped back on top.
- **Option icons and labels stay hidden** until an option is halfway out, so
  nothing sits on the Brew icon.
- **Reduce Transparency, Android, web and older iOS** get the solid design.
  Reduce Motion skips the travel: options appear in place.

Two to five options, fanned over 90° from straight left to straight up. The options
are methods, not other actions: the fan means "brew, but not the usual".

```tsx
// Correct: a tap does the obvious thing, the hold menu holds the alternatives
<Dock
  tabs={tabs}
  active={active}
  onTabPress={onTabPress}
  bottomInset={insets.bottom}
  onFeedback={haptics}
  action={{
    icon: 'brew',
    label: 'Start V60',
    onPress: () => router.push('/brew/v60'),
    menu: { options: methodOptions, onPick: (id) => router.push(`/brew/${id}`) },
  }}
/>

// Incorrect: Brew as a tab, and a hold menu of unrelated actions
<Dock tabs={[...tabs, { key: 'brew', label: 'Brew', icon: 'brew' }]} … />
<Dock action={{ …, menu: { options: [scanBag, addNote, settings], … } }} />
```
