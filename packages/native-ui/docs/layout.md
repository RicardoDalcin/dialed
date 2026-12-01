# Layout, shape, depth and motion

Source: `src/tokens/layout.ts`.

## Named layout values first

| Token | Value | Use |
| --- | --- | --- |
| `layout.gutter` | 20 | Left and right padding of every screen. |
| `layout.gap` | 10 | Between sibling tiles and cards. |
| `layout.section` | 24 | Between sections of a screen. |
| `layout.cardPadding` | 18 | Inside a card. `Card` applies it. |
| `layout.hit` | 44 | Minimum touch target. |

Only when none of those fits, use `space`: `0` `0.5`(2) `1`(4) `1.5`(6) `2`(8)
`2.5`(10) `3`(12) `4`(16) `5`(20) `6`(24) `8`(32) `10`(40) `12`(48) `16`(64).
No other numbers.

**Space by relationship.** A label sits 4–6 from what it labels, a heading 12
from its content, a section 24 from the next. Even gaps everywhere melt a
screen into one block.

<!-- demo: spacing -->

## Radii

| Token | Value | Use |
| --- | --- | --- |
| `radii.full` | 999 | Buttons, chips, tags, the dock. |
| `radii.lg` | 24 | Method tiles, bag cards. |
| `radii.xl` | 28 | Soft cards (`Card`). |
| `radii.sheet` | 32 | Sheets and the top of heroes. |
| `radii.md` / `radii.sm` | 16 / 12 | Only for something nested in a padded rounded parent. |

**Nested corners are derived:** inner radius = outer radius − padding. An
image 10 inside a `Card` (28) gets 18, not 28. Repeating the parent's radius
pinches the corners.

<!-- demo: radii -->

## Depth

No borders for depth. Two shadows, as `boxShadow` strings:

- `elevation.floating` — anything that floats over scrolling content: the tab
  dock, the Brew button (`<IconButton floating>`), the note composer. Always
  on `color.surfaceRaised` or a bold fill.
- `elevation.ring` — a 1pt ring standing in for an outline, on chips that sit
  on a `soft` card. `Chip` and `Button` apply it on their own.

Cards don't get shadows: they separate from cream by tone alone.

<!-- demo: elevation -->

## Motion

| Token | Value | Use |
| --- | --- | --- |
| `motion.duration.fast` | 150 ms | Press feedback, color changes, toggles. |
| `motion.duration.base` | 250 ms | Sheets, cards entering. |
| `motion.duration.slow` | 400 ms | The longest anything runs. |
| `motion.easeOut` | bezier(0.23, 1, 0.32, 1) | Everything that responds to the person. |
| `motion.pressScale` | 0.97 | Pressed scale. Never below 0.95. |

- **Build tappable things on `PressableScale`.** It's the shared press feedback.
- **Respect Reduce Motion.** Check `useReducedMotion()` (Reanimated) before
  any movement that isn't press feedback; replace it with an opacity change
  or nothing. The timer field pauses its drift.
- **Animate `transform` and `opacity` only.** Never width, height or margins.
