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
- **Every scrolling screen leaves room for it.** Pad the bottom of the scroll
  content by `insets.bottom + dockClearance + layout.section`, or the last
  item ends up under the pill.
- **The dock sits 12pt above the home indicator**:
  `paddingBottom: Math.max(insets.bottom - 12, 12)`, `paddingHorizontal:
  layout.gutter`.

The app mounts it once, as the tab bar of Expo Router's `Tabs` (see
`apps/mobile/src/components/app-tabs.tsx`). Screens never render a `Dock`.

```tsx
// Correct: a screen's scroll content clears the dock
<ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + dockClearance + layout.section }} />

// Incorrect: a second dock inside a screen, and Brew as a tab
<Dock tabs={[...tabs, { key: 'brew', label: 'Brew', icon: 'brew' }]} … />
```
