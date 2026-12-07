# Visual direction — decided from `proto/screens`

Picked **Companion+** (variant 4 in the picker) on 2026-11-30. All four variants
stay in `proto/screens` for reference: run the `proto-screens` launch config, or
`node proto/screens/serve.mjs` and open http://localhost:4321/?v=4.

## Direction

Companion is the base. It reads as a calm, conversational app. Poster supplies the
bold parts.

- **Type:** Literata (serif, for sentences, titles and numbers) and Figtree (sans, for UI
  labels). Every number that changes uses tabular figures.
- **Palette:** a cream ground, with deep green, blue and orange as foregrounds.
  - Text and backgrounds: ink for text on orange, cream for text on green, blue and ink.
  - Tokens live in `proto/screens/base.css` (`--cream`, `--green`, `--orange` and the rest).
- **Texture:** distorted checkers from `@dialed/patterns`.
  - Mostly tonal: two close shades of one color, masked to fade in at the top of a screen.
  - Full-contrast checkers only on bold surfaces: method tiles, the bag hero and the
    timer field.
- **Home:** a greeting, then one sentence about the bag that's in its window and a primary
  "Start <method>" button.
  - Below that: a 2×2 grid of colored method tiles, the "which bag was that?" draft card,
    and horizontal open-bag cards (big days-off-roast number, tonal checker texture).
- **Navigation:** a floating, frosted tab pill (Home, Journal, Beans, Gear) and a separate
  round orange Brew button on its right.
- **Timer:**
  - A full-screen deep-green checker field that drifts slowly.
  - A ring dial with a blurred face holding the clock, the current step and a hint.
  - A cream bottom sheet with "Up next", Pause and Finish brew.
- **Bag detail:** an orange checker hero runs to the top edge, and a cream sheet with
  rounded corners overlaps it, holding soft tan cards (best brew, grind chart, about).
- **Taste:** "How did that one taste?" with plain stars (no chips), sour/balanced/bitter
  and weak/right/strong pills, a reply that updates as you pick, and a note composer.
- **Method icons:** 24 px grid, 1.8 px stroke, round caps and joins, the same family as the
  tab icons.
  - Five kinds: pour over, espresso, French press, moka pot, other.
  - AeroPress and cold brew use "other".
  - Paths are in `proto/screens/shared.js` (`methodIcon`).

## Rejected

- **Broadsheet.** Typography-led and flat. The user didn't like it.
- **Poster as a whole.** Its bold pieces were kept. But its huge display serif, busy
  home and complex timer layout are harder to process than Companion's.
- **Companion's ripple orb on the timer.** It was replaced by Poster's drifting
  field, which the user preferred to the gradient-like orb.
- **Star chips on the taste screen.** They were too heavy, so the stars are plain glyphs.
- **A full-width bottom navigation bar.** It was replaced by the floating pill and the
  Brew button.

## Open questions

- Home has three ways to start a brew: the primary button, the method tiles and the
  Brew button. The Brew button should probably open a method picker sheet rather than
  repeat the others.
  - **Decided (2026-12-01):** a tap on the Brew button starts the usual method; holding
    it fans the methods out in a radial menu above it (slide and let go, or let go and
    tap). Start and the tiles on Home go straight to the timer.
  - **Rejected:** a "What are you brewing?" sheet of method tiles. It made the Brew
    button a slower copy of the tiles on Home.

## Phone test: animated checkers (2026-11-30)

Tested on an iPhone with a 120 Hz ProMotion display, using Expo Go and a production bundle.
The test screen and its code (`src/spike/`) were removed once the shader moved into
`@dialed/native-ui` as `CheckerField`; they're in git history.

- **The CPU engine can't animate.** At detail 14, the engine (`@dialed/patterns`) took
  about 160 ms a frame on the JS thread, plus 8–10 ms to build the path, which gave 6 fps.
  The same work takes about 10 ms on desktop Node, so Hermes is about 15× slower. Lowering
  the detail doesn't bring it near the 33 ms a 30 fps frame allows.
- **A GPU shader can.** A Skia runtime shader (SkSL) draws the field per pixel and keeps
  120 fps. The JS thread does no work per frame, and time advances on the UI thread
  with Reanimated.
  - The shader works backwards from each pixel. It undoes the swirl exactly and the noise
    approximately, with one fixed-point step (more steps break up the shapes where the warp
    folds over itself).
  - The shader uses a different hash, because SkSL has no integer bit operations, so the
    cells don't land in the same places as the CPU engine's.
  - It supports only noise (simplex, vector flow, fbm) and swirl so far.
- **Decision:** animated checkers render with a shader on the GPU. The CPU engine stays
  the source of truth for still checkers, the web prototypes and the design tool.
- **Still checkers are too slow to build on the phone.** The Still tab built 10 patterns
  (the tonal home background, 4 method tiles, the bag hero, 3 bag cards) in about 500 ms
  in total. Home alone would block for several hundred ms when it opens.
  - **Plan:** precompute still checkers at build time (engine → SVG path strings shipped
    with the app), so the phone only parses and draws them. They stay identical to the
    web prototypes. Not needed yet; do it before still checkers land on real screens.
  - **Done (2026-12-01), with Home.** `@dialed/native-ui` bakes the specs in
    `textures/patterns.json` into `src/textures/baked.ts` (`bake:textures`). Each cell is
    simplified to within half an artboard pixel and rounded, which shrinks the path data
    about 40× (nine textures, 87 KB). Screens draw them with `<Texture id>`.

## Journal — decided from the in-app prototype (2026-12-01)

Three versions ran behind a picker in the Journal tab, on the same sample month of brews.

- **Picked: Log.** A list of brews, newest first, grouped by day ("Today", "Sun 29 Nov").
  - Header: "Journal", the brew count and average rating, then method filter chips
    (All, V60, AeroPress…), each with its method icon.
  - Row: method icon in its tone, the bag's short name, then time · method · grind · brew
    time on one tabular line. The rating sits on the right as an orange star and a number.
  - Unrated brews show a "Rate" button beside the row (never inside it) that opens the
    taste screen. Brews with no bag say "No bag yet" and aren't tappable.
  - Notes show under the row, two lines at most.
  - Tapping a row opens its bag.
- **Rejected: Calendar.** A five-week grid of days colored by their best rating. It made
  habit and quality visible at a glance and matched the checker motif, but showed one
  day's brews at a time and nothing to compare brews with each other. A calendar month
  was also nearly empty on the 1st, so it had to become a rolling five weeks.
- **Rejected: Dialing in.** One thread per bag, each brew told against the previous one
  ("Grind 24 → 22", "+1 from last"). Strong for tuning a single coffee, but it dropped
  *when* you brewed, and long threads hid behind "Show all".

## Beans — decided from the in-app prototype (2026-12-01)

- **Picked: Shelf.** The open bags themselves, big: a two-column grid of textured cards in
  each bag's tone, freshest-to-drink first.
  - Card: freshness tag, days off roast as a `figure`, short name, roaster, a level bar of
    grams left, and "about N brews" (grams left ÷ the usual method's dose).
  - Below: "Finished" as a compact list (swatch, name up to two lines, roaster and finish
    date, average rating or "Not brewed"). Tapping a row opens its origin and brew count.
  - Tapping an open bag opens its bag page.
- **Rejected: Freshness.** Bags placed on a resting → in its window → fading track, under a
  "brew this next" sentence. Best for choosing today's coffee, but abstract: the bags
  lost their presence.
- **Rejected: Roasters.** Sections per roaster with open and finished bags side by side.
  Good for deciding where to reorder, but today's bag was buried in its roaster's row.

## Gear — decided from the in-app prototype (2026-12-01)

- **Picked: Kit.** A settings-style list in soft cards: Grinders, Brewers, Kettle and scale.
  - Grinder rows: name, kind and range ("Hand grinder, Nitro Blade burrs · 0–40 clicks").
  - Brewer rows: the exact brewer, then method · recipe · time. Tapping one opens it in
    place: the recipe with grind on its grinder, the steps with their start times, and a
    Start button for the timer.
- **Rejected: Recipes.** One textured card per method with big recipe numbers and a step
  bar. Made Gear about recipes; the grinders and kettle barely showed.
- **Rejected: Grind scale.** Each grinder as a ruler with methods placed at their
  settings. A striking single idea, but nowhere natural for the kettle and scale, and
  close settings needed two marker heights to stay tappable.

## Scroll header on the list tabs — decided (2026-12-02)

Scrolled, Journal, Beans and Gear have nothing at the top: content runs under the status
bar as on a plain scroll view. That's the decision, after every treatment lost to it.

- **Picked: no header style.** No bar, no title, nothing over the safe area. The big
  `display` title scrolls away with the content.
- **Rejected, tried in the app first:**
  - **Collapse** (a bar and small title fading in as the big title leaves): familiar, but
    told you nothing new.
  - **Context** (the bar names the section you're in: "Journal · Sat 28 Nov · 2 brews"):
    useful on long lists, but busier, and it repeats a heading sitting just below it.
  - **Float** (a fade plus a floating title pill that scrolls to the top): the pill can
    come back if the tabs need a title later.
  - **Fade** (the screen's cream, solid over the status bar, easing to clear over 28pt):
    shipped briefly as `TopFade`. Over Beans' colored, checkered cards it washed them
    beige; too harsh.
  - **Blur** (a progressive blur behind the status bar with a light cream veil): kept the
    card colors in theory, but didn't look right on the phone. Needed `expo-blur` and
    masked-view.
  - **Cut** (solid cream over the status bar with an 8pt soft edge): a hard line, and
    didn't look right on the phone either.

## Add a bag — decided from the in-app prototype (2026-12-02)

- **Picked: Form.** One sheet under a live preview of the bag's card: Roaster (with chips
  of roasters you've bought from), Coffee, Origin, Roasted, Size, Usually brewed on,
  Tasting notes, and one Add to shelf button. It fits in with the rest of the app.
  - **Roast date:** chips for the last three weeks, plus Pick a date for anything older:
    a calendar floating over the sheet on iOS (an inline one pushed the form down), the
    system dialog on Android. An older date gets its own chip at the front of the row.
  - **Scan the bag:** a camera inside the sheet takes up to four photos (front, back,
    sides); Done reads them and fills the form, each filled field saying "From the
    photos. Check it." Reading labels isn't built: `readLabels` in
    `apps/mobile/src/data/new-bag.ts` returns a marked sample until it is.
  - Text fields became `TextField` in `@dialed/native-ui` (`docs/forms.md`).
- **Rejected: Interview.** One question per screen at display size, with a counter. Liked
  as much as the Form, but the Form integrates better with the rest of the app.
- **Rejected: Restock.** Pick a past bag to buy again, then a short form for anything new.
  Not picked.

## Brew detail — decided from the in-app prototype (2026-12-02)

Opened from any row in the Log (`apps/mobile/src/screens/entry.tsx`).

- **Picked: Record.** The brew as facts: date and time, the bag's name, the method, then
  a grid of Dose, Water, Ratio, Grind (against your usual), Time (against the plan) and
  Rating. Under it a Taste card with the tags and your note, the bag as a row you can
  open, and Brew this again.
  - A brew never linked to a bag asks "Which bag was that?" with chips of your open bags.
  - An unrated brew offers Rate it in the Taste card.
- **Rejected: Story.** The brew told in sentences, your note as "You wrote", and the
  app's advice for next time. Not picked.
- **Rejected: Hero.** The method's checker as a hero with the time and stars on a solid
  block, then a chart of this brew among the others of the same bag. Not picked.

## Brew loop — decided from the in-app prototype (2026-12-06)

Before the brew, after saving, and dial-in help, picked together since they form one loop
(`apps/mobile/src/screens/timer.tsx`, `taste.tsx`, `components/saved-toast.tsx`,
`data/brew.ts`).

- **Before the brew — picked: On the timer.** The timer's ready state shows the bag and
  the recipe as two rows above Start timer, each opening a sheet: which bag, and start from
  Planned, Your usual, Best brew or Last brew on that bag. Starting cross-fades the rows
  into "Up next" in the same space, so the dial never moves.
  - **Rejected: Sheet first.** A page of bag and recipe chips before the timer. Not picked.
  - **Rejected: Assume.** No question; the pill names the assumed bag and opens the sheet.
    Not picked.
- **After saving — picked: Toast.** Save brew goes back to Home, where a toast says it's
  in the Journal with the grams left, and offers Undo (or Pick bag for a brew without
  one). It comes in just after the taste screen has closed. Later saves the brew unrated.
  - **Rejected: Receipt.** A page with the grams counting down and the brew's facts.
    Not picked.
  - **Rejected: In place.** Stay on the taste screen with the composer turned into a
    saved bar. Not picked.
- **Dial-in help — picked: One change.** One move for the next brew ("Grind 22 → 20")
  with Use next time, which the next timer starts from as Planned. A brew that was right
  and rated 4 or more offers Make it your usual.
  - **Rejected: Compare.** This brew beside the last one on the bag. Not picked.
  - **Rejected: On the chart.** The bag's grind chart with a target to aim for. Not picked.

## Bag page: editing and finishing — decided from the in-app prototype (2026-12-06)

The bag page (`apps/mobile/src/screens/bag.tsx`) ran two pickers at once, so any edit
version could be tried with any finish version.

- **Editing — picked: Sheet.** An edit button next to Share opens New bag's form as a
  sheet, filled in with the bag, with Left (grams) and Kept in (Shelf or Freezer) added,
  and Save changes (`screens/edit-bag.tsx`).
  - **Rejected: In place.** A "This bag" list at the end of the page; tap a fact to change
    just that one in a small sheet. Not picked.
  - **Rejected: Menu.** A "…" button with Edit details, Freezer, Share, Finish bag and
    Remove bag. Not picked.
- **Frozen.** A whole bag in the freezer stops its days off roast and shows "Frozen" on
  its card and page, with Take it out. Set from the edit sheet.
- **Finishing — picked: Nudge, animated.** Under one brew left the page leads with
  "Finished it?"; any other bag has a quiet "Finished it early?" at the end. Yes moves it
  to Finished with a success haptic, and the card turns into "is in Finished" with Undo
  (`components/finish-nudge.tsx`). The card rises in, each step's words fade in as the
  card resizes, and the cards under it move with it instead of jumping.
  - **Rejected: Wrap-up.** A closing page asking "Would you buy it again?" and a note.
    Not picked.
  - **Rejected: Gauge.** A "What's left" card you set by hand; reaching Empty offers
    Finish. Not picked.

## Finished bags and the same-coffee link — decided from the in-app prototype (2026-12-06)

- **Finished bag — picked: Faded page.** A row under Finished on Beans opens the bag's
  own page (`screens/past-bag.tsx`): quiet, read-only, on the tonal checker, with how it
  went, your note, its best brew, other bags of the same coffee, and Add it again, which
  opens New bag filled in from it.
  - **Rejected: Keep the row.** The row opening in place, with the best brew and Add it
    again. Not picked.
  - **Rejected: Compare.** Finished bags grouped by roaster, side by side with what's open
    from them. Not picked.
- **Same-coffee link — picked: On save.** New bag asks once, on Add to shelf, when the
  roaster and name match a bag you've had: "Had this one before?" with Same coffee, link
  them or It's a different one. A linked bag's page shows the earlier bags and the grind
  that worked (`components/same-coffee-history.tsx`, `data/same-coffee.ts`).
  - **Rejected: Card.** A "You've had this before" card in the form as you type. Not picked.
  - **Rejected: Quiet.** Linking on its own, with one line and Unlink. Not picked.

## Gear pages, recipes and adding gear — decided from the in-app prototype (2026-12-06)

- **Every item has its own page.** On Gear, a grinder opens `screens/grinder.tsx`, a brewer
  `screens/brewer.tsx`, and a kettle or scale `screens/item.tsx`. Add gear is a + button
  beside the title, as on Beans.
- **Edit and Remove sit in a "…" menu at the top of each page**: the system menu on iOS (Liquid Glass on iOS 26, `components/action-menu.ios.tsx`), a matching dropdown elsewhere (`components/action-menu.tsx`),
  so they're hard to hit by accident. Edit opens `screens/edit-gear.tsx`. Removing goes
  back to Gear with an Undo toast (`components/removed-toast.tsx`). A grinder that brewers
  are ground on can't be removed until they move.
- **Grinder page — picked: Ruler, with nothing selected.** The grinder's range as a ruler,
  one lane per brewer ground on it: your usual as a ring, the best cup as an orange dot,
  the range tried as a band. Every lane shows at first, with every bag below; tapping a
  lane narrows to it, and tapping it again or Show all clears it.
  - **Rejected: By bag.** Settings grouped by bag. Not picked.
  - **Rejected: By method.** A card per brewer with Make it the usual. Not picked.
- **Named recipes.** A brewer has several named recipes (4:6 method, One cup); one is
  the standard that one tap on it starts. Recipes copy from brewers of the same type
  (V60 to V60 Neo), as copies (`data/recipes.ts`).
- **Recipe editor — picked: Step list.** Dose, water and grind, then the steps as rows
  you open, time, reorder or drop (`screens/recipe.tsx`, `screens/recipe-steps.tsx`).
  Every number takes typed values beside its − and + buttons. The water is set on its
  own: changing it scales the pours, pours that go past it raise it with a line saying
  so, and pours that fall short show a warning with two fixes (stretch the last pour, or
  lower the water).
  - **Rejected: Steppers.** Numbers only, with the steps derived. Not picked.
  - **Rejected: Record.** Brew once with a timer and save the taps. Not picked.
- **Add gear — picked: Ask.** One question at a time with a progress bar, back and
  close pinned at the top, each step sliding in from the side it came from
  (`screens/add-gear.tsx`, `data/gear-catalog.ts`). The name is a combo box: matches
  from the catalog appear as you type, under Create, which is the default. A brewer of
  a type you own can bring that one's recipes along.
  - **Rejected: Catalog.** A searchable list of common models. Not picked.
  - **Rejected: Form.** One page with chips that fill it in. Not picked.

## Tab page headers (2026-12-06)

- **Journal, Beans and Gear use a large-title header** (`PageHeader` in native-ui). The
  page's action (+) floats at the top right in Liquid Glass; scrolling brings in the
  progressive blur from the sheets and a small centered title once the big one is
  gone. It replaces the plain top edge, at Ricardo's ask after trying the glass
  buttons and sheet blur on device.

## Settings and Journal filters — decided from the in-app prototype (2026-12-07)

- **Settings — picked: List.** A plain grouped list in the iOS Settings style
  (`screens/settings.tsx`, prefs in `data/prefs.ts`): Account, Brewing (units, usual
  ratio, rate later, timer cues), Freshness (rest days per method), Your things (Gear,
  Export all data) and About. Each row shows its value; tapping one opens a native iOS
  form sheet sized to its content (`screens/settings-choice.tsx`). It opens from the
  person button on Home, as a pushed page with the glass back button.
  - **Rejected: Profile.** A profile header with stats and a "…" menu. Not picked.
  - **Rejected: Sentences.** Settings written as editable sentences. Not picked.
- **Journal filters — picked: Quick method row + Filter sheet.** Method stays a chip row
  under the title, always in view. A Filter chip at the front of the row opens a native
  form sheet (`screens/journal-filter.tsx`, model in `data/journal-filters.ts`) for bag
  and rating; picks are a draft until "Show N brews", and closing leaves the Journal as
  it was. Active sheet filters show under the row as removable chips.
  - **Rejected: Rows, custom sheet and search.** Ricardo: "I'm not a fan of any of the
    options for filters." He asked for the quick method filter plus a sheet instead.
- **Small sheets are native.** Even small choice sheets use iOS form sheets
  (`presentation: 'formSheet'`, grabber, `fitToContents` or detents) rather than custom
  sheets, at Ricardo's ask after trying both on device.
- **Insights — deferred.** Ricardo: "Insights will come in later". The prototype is removed.

## First launch — decided from the in-app prototype (2026-12-07)

- **Picked: Steps.** The PRD's three questions as three short pages, one at a time
  (`screens/welcome.tsx`, catalogs in `data/setup.ts`): your brewers, then your grinder,
  then "Scan the bag you're drinking now?". Each page can be skipped, Skip all goes
  straight to Home, and Continue with no brewer picked says why instead of being greyed out.
  - **Rejected: One page.** All three questions on one scrolling page. Not picked.
  - **Rejected: Brew first.** Straight into a first brew, set up as you go. Not picked.
- With this, every in-app prototype is built in or dropped, and `src/proto` with its
  variant picker is gone.
