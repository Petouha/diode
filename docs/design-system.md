# Design system

This page carries the design intent of **Diode**: **when** to use a dot, a color or a surface, and
why. It holds for every platform, and for any app: a battery, a timer, a music player, a budget. The
examples move from one to the other on purpose.

It has the final say. If the code disagrees with it, one of the two needs fixing. To see it
rendered, there is the site (`web/index.html`) and, on Android, the **catalogue** app: CI builds it,
opens each page in an emulator and stores the screenshots in the build's `screenshots` artifact, in
dark and in light.

## The rule

> **Two voices, two roles.**

| Voice           | Role                                             | Example              |
| --------------- | ------------------------------------------------ | -------------------- |
| **dots**, large | the figure the screen exists for, only one       | `37%`, `15:25`       |
| **dots**, small | labels: a date, a unit, a place                  | `22 DEC`             |
| **Geist**       | everything else, titles and other figures included | `Battery`, `3 h 12`  |

Hierarchy comes from size and from two grays, 100% and 60%. Not from bold, not from color.

## What we take from Nothing OS

Observed on the images Nothing published for Nothing OS 5
([design evolution](https://nothing.community/d/61774-nothing-os-evolution),
[what's new](https://nothing.community/d/61730-nothing-os-50-new-features-explained),
[product page](https://lk.nothing.tech/nothing-os)).

| What you see there                                                    | In Diode                    |
| --------------------------------------------------------------------- | --------------------------- |
| “Settings”, “35mm”, “120” in a thin serif                             | not taken, see below        |
| REC, LONDON, a date: dots, small, in capitals                         | `DotText`                   |
| Geist for settings and menus, Geist Mono to name a tool               | `body`, `heading`, `mono`   |
| rows as plates, close together, large corners at both ends            | the segmented list          |
| circles, pills and squares on one grid                                | the tiles                   |
| a timer with ticks, a colored ball for the current moment             | the dial                    |
| a red dot in a corner, a solid red circle for an active mode          | `signal`                    |
| `#000` background with `#1C1C1C` plates, or `#F0F0F0` with light ones | `page`, `card`              |

Their dot typeface is proprietary: ours is an open drawing, with accents added.

What we leave out: serif titles, tried with Scope One and set aside as a matter of taste, so Geist
stands alone; colored wallpapers and the colors derived from them; and very pale gray text, which is
too hard to read.

## One base, several platforms

| Shared by all                            | Where               |
| ---------------------------------------- | ------------------- |
| the rules                                | this page           |
| colors, text sizes, gaps, radii          | `tokens/diode.json` |
| the drawing of the dot characters        | `tokens/dots.json`  |

| Specific to each                                      | Where                                               |
| ----------------------------------------------------- | --------------------------------------------------- |
| components, written with the platform's own tools     | `design/` and `money/` in Compose, `web/lib/` in CSS and HTML |
| gestures, back navigation, haptics                    | the platform's own                                  |

A value is changed **only in `tokens/`**. `tokens/generate.py` then writes it in the language of each
platform, and CI rejects a generated file that no longer matches. Adding a platform means adding an
output to that script, then writing its components.

We share the intent, not the interface code: a switch means the same thing and has the same colors
everywhere, but it responds like the other switches of the system it lives in.

Sizes have no unit: `dp` and `sp` on Android, `px` and `rem` on the web, points on iOS.

## Dots

### `DotText`: the figure, and labels

Large, it writes one thing only: the figure people opened the screen to read. A charge, the time
left, an amount. One per screen. The line below says what it is, with its unit when the unit is long.
The pitch tightens as the figure gets longer: we never cut it and never round it.

Small, it labels: a few short words, in capitals. A sentence in dots cannot be read. Never in a
button.

Nothing keeps dots mostly for small text. The large figure is our deliberate departure: it answers
the dot grid right below it.

### `DotGrid`: a whole, in a hundred dots

Each dot is worth 1% of the total, whatever the unit. A dot has four looks, and **none has a meaning
of its own**: the screen chooses, and `DotLegend` says it.

| Dot      | What it suggests                | Battery        | Timer | Music player | Budget         |
| -------- | ------------------------------- | -------------- | ----- | ------------ | -------------- |
| `Lit`    | what the large figure counts    | left           | left  | played       | free           |
| `Dim`    | there, but not available        |                |       |              | reserved       |
| `Signal` | happening now, or just happened | the last hour  | now   | now          | the last entry |
| `Unlit`  | the rest                        | used           | gone  | left         | spent          |

- The order never changes: lit, dim, signal, unlit. What is unlit gathers at the end, like on a
  battery.
- The lit dots and the large figure above them **count the same thing**. Otherwise the two contradict
  each other.
- A part above zero always gets at least one dot, even for one second out of an hour. Otherwise it
  would go unnoticed.
- When the parts exceed the total, the **whole** grid turns red and the legend disappears along with
  the states it described.
- The grid always comes with `DotLegend`: nobody can guess what a dot stands for. Leave out the looks
  you do not use.
- No ringed dot: at this size, an outline blurs the picture.

### `Dial`: something that comes in steps

One tick per step, and a red dot on the current one: the days of a month, the hours of a day, the
seconds of a minute, the tracks of an album. Up to 60 ticks; beyond that they merge, and the grid does
better. The label under the number stays within three or four letters: longer, the red dot touches it.

The number in the middle is the current step. `figure` replaces it when what is left matters more:
“9 days”, “25 seconds”.

### `DotColumns`: the same thing, several times

Months, days, rides: one column each, side by side, to see which one stands out and pick it. The
highest one fills the height and the others follow. They go from the oldest to the latest, and scroll.

- The large figure above them gives the selected column, and the text below it says what it counts.
- The selected column is lit, the others are dim. One that went over its limit is red, and the text says
  so too.
- That red column also gets a “!” before its label, for whoever does not see red.
- A label of three or four letters. The caption under it is for what several columns share, like a year:
  only on the first of them.

On the web, each column is a radio button in a `.diode-columns`.

### `DiodeCalendar`: day by day

One round per day, in weeks. The more a day holds, the more its round stands out: nothing, unlit, dim, lit.

- Three tones at most, and `DotLegend` says where each one starts. A shade gives an order, not a figure: the
  figure shows when a day is touched.
- The red dot is today. The ring is the selected day, and leaves its round readable.
- It can start and end on any date: a billing period reads like a month.

On the web, `<diode-calendar>` only marks a day or not, for now.

### `SegmentMeter`: how full

Ten segments: enough to compare, too few to look for an exact figure. It takes a proportion, from 0 to
1; above 1, it turns red.

A meter **only when there is a limit**. A group without one shows its total and nothing else: a meter
without a maximum measures nothing.

The meter never speaks alone. The text below it says the figure: “16 GB left of 64 GB”. The app writes
that text; Diode only places it.

## Red

Red means **“now”**. It has five uses:

| Use                                    | Token                                          |
| -------------------------------------- | ---------------------------------------------- |
| the current moment, the latest change  | `signal`                                       |
| the step of a dial, a mode that is on  | `signal`                                       |
| going over                             | `signal` for dots, `signalText` for text       |
| the floating button                    | `signal`                                       |
| removing, input errors                 | `signalText`                                   |

- **The floating button is the only red action.** Add, play, start: it is the gesture people make ten
  times a day, and they should find it without looking. A screen without such a gesture has no red button. Written buttons stay black or white.
- **Never alone.** Going over is also spelled out in words.
- `signal` fills, `signalText` is read. The first does not have enough contrast for small text.

There is no green and no orange. Staying within the limit is the normal state, and calls for no praise.

## Buttons

A button is described by how much its action weighs.

| Weight               | Code                           | When                                  |
| -------------------- | ------------------------------ | ------------------------------------- |
| `Primary`, filled    | `Emphasis.Primary`             | what the user came here to do         |
| `Secondary`, tinted  | `Emphasis.Secondary` (default) | the other actions of the screen       |
| `Quiet`, outline     | `Emphasis.Quiet`               | limited reach, cancel                 |
| destructive          | `DiodeDangerButton`            | remove, delete                        |

|             | filled                  | tinted        | outline           |
| ----------- | ----------------------- | ------------- | ----------------- |
| main        | ✅ only one per context | ❌            | ❌                |
| other       | ❌ never                | ✅ by default | ✅ limited reach  |
| destructive | ❌ never                | ❌ never      | ✅ **always**     |

`DiodeDangerButton` has no `emphasis` parameter: the forbidden columns cannot be written.

### Sizes

`Small` is for a secondary place, like the end of a row: smaller to the eye, it still answers on 48 dp.
`Large` is for a button alone on the screen. Everything else keeps the default.

While its action runs, a button is **busy**: three dots replace the label, and it cannot be pressed twice.

### What is a “context”?

The **screen** or the **sheet**. A card is not one, so it never has a filled button.

“Only one” means _at most one_. A settings screen has no main action, and therefore no filled button.

### Where actions go

- The main action of a screen is at the bottom, under the thumb: a red circle in `FloatingBar` when
  people browse the screen, a written button in `DiodeBottomBar` when the screen expects nothing else.
- That of a sheet is its last element.
- The action that adds to a card is `AddRow`, at its foot.

### What a button says

A verb and its object: “Start the timer”, “Add an alarm”. Not “OK”, not “Submit”. A button reduced
to an icon always carries a `label` for screen readers.

## Removing can be undone

Removing a row asks for **no confirmation**. The row goes away, and `UndoBar` offers to put it back.
A question at every step ends up being answered “yes” without being read.

Exception: what cannot be undone, such as erasing all data, goes through a sheet that says what will
be lost.

## Surfaces

| Surface       | Role                                                                          |
| ------------- | ----------------------------------------------------------------------------- |
| `page`        | the background, pure black or a very light gray                               |
| `card`        | a group and its rows; a sheet, whose rows then move up to `control`           |
| `control`     | what can be touched, at rest: key, chip, button                               |
| frosted glass | what **floats above scrolling content**                                       |

### Glass is not decoration

The bottom bar and `UndoBar` are made of glass because the list passes underneath. A sheet is opaque:
the scrim has already set it apart from the page. A card resting on the page has nothing to show
through: it is opaque. `glass()` is internal to the module, so an app cannot put it anywhere else.

### No shadow, no gradient

Elevation is read from tone and blur. On pure black, a shadow cannot be seen.

## Tiles

Four shapes on a four-column grid: the round (1×1), the pill (2×1), the square or large round (2×2),
the banner (4 columns).

- **One tile, one idea.** If it shows two, it is two tiles.
- The label is at the top, the point of the tile at the bottom left, and the empty space between them
  is intended.
- A 1×1 round is always an action or a state, with an icon and never text.
- A red dot in the corner says that something is happening there now.

## Lists

Each row is its own plate, 3 dp away from the next. Large corners sit at both ends of the group, small
ones inside. No line, no card around it.

## Inputs

`DiodeTextField` is for names, searches and short texts. An amount of money has its own keypad, in the
[money module](#money-a-module-of-its-own).

A switch does not vibrate the same way when it turns on and when it turns off.

### Slider, stepper or list

| Control         | When                                                                    |
| --------------- | ----------------------------------------------------------------------- |
| `DiodeSlider`   | set by feel: a volume. The value is always written beside it            |
| `DiodeStepper`  | a small exact number: guests, rounds                                    |
| `DiodeSelect`   | one choice in a longer list. Up to four, show them all instead          |

### Chip, checkbox or switch

| Control          | When                                                       |
| ---------------- | ---------------------------------------------------------- |
| `DiodeChip`      | one choice among a few, all visible                        |
| `DiodeSwitchRow` | takes effect **right away**: “Power saver”                 |
| `DiodeCheckRow`  | prepares a list that a button will confirm: what to pack   |

The whole row is clickable, not just the box.

When the value of a checkbox can be changed too, it sits on a `control` pill: that shows it is a
separate control.

### An error says what to do

“Give the alarm a name.”, under the field concerned. Not “Invalid field”, and no apologies.

## Figures

- They are aligned to the right, in digits of equal width.
- They are never cut: too long for a tile, a figure gets smaller.
- A value that is not known yet says so in words: “Not counted yet”, “To fill in”. Not `0`, which would
  mean that it was counted. `muted` on `ValueRow` makes it step back.
- The app writes them, with its own units and its own language.

## Money, a module of its own

Only apps that handle money need it: `:money` on Android, `money.js` and `money.css` on the web.
Nothing else in Diode depends on it.

- Amounts are **whole cents** (`Long`). A `Double` loses cents.
- `Money.format` is the only one that writes them: `$1,032.30`, and `$600` without decimals when the
  amount is round. In large dots, `Money.digits` leaves the symbol out: the line below carries it.
- Separators, symbol and position belong to the app, which sets them once: `Money.style` on Android,
  `setMoneyStyle` on the web. One app writes money one way.
- `AmountKeypad` replaces the system keyboard whenever money is typed. It only has the keys that matter
  and cannot produce an invalid amount. Every key can be felt under the finger, and a long press on the
  erase key clears the input.

## Text

| Style     | Use                                                |
| --------- | -------------------------------------------------- |
| `display` | the point of a tile, except the large dots         |
| `title`   | the name of the screen, only one                   |
| `heading` | the name of a group and its total                  |
| `body`    | rows, buttons                                      |
| `support` | details, legends                                   |
| `mono`    | the name of a tool or a sheet                      |

- `support`, at 14 sp, is the floor. Nothing is written smaller.
- Capitals are reserved for dots.
- Speak to the user as “you”, in the present tense.

## Motion

A movement answers a gesture and shows what changed.

- The grid spreads a change from dot to dot: you see the change arrive.
- The large dot figure transforms: only the dots that change light up or go dark. A figure in Geist
  gives way to the new one.
- A deeper screen comes from the right, going back comes from the left, and the bottom bar does not
  move. The steps of a sheet slide the same way.
- Nothing is animated where people type: they do it fast and often.
- A control changes in 140 ms, a step in 220, a screen in 280. Beyond that, people wait. The values
  are in `DiodeMotion`.
- In a segmented control, the pill slides to the chosen segment. The next month of a calendar and the next tab
  come from the side they are on.
- Under a finger, a control shrinks a little, then comes back. No bounce.
- A sheet follows the finger that pulls it down. Past a third of its height, or thrown, it closes.
- Nothing moves on its own, except what is really running: a timer, a track. A screen arrives already
  filled in. A rare moment can deserve better: a new month, a finished album, a countdown at
  zero.
- When the phone turns animations off, Compose skips them: no state may depend on the end of an
  animation.

## Dark theme and light theme

The app follows the phone. Dark is the reference, light is its inverse: the filled button goes from
white to black, and so do the lit dots. States keep their meaning and their order of strength.

## Accessibility

- Text: at least 4.5:1, on all three opaque surfaces. Dots and outlines: 3:1.
- Touch target: at least 48 dp.
- The grid and the dot labels carry a spoken description; the meter is silent, since the text below it
  says the same thing.
- Sizes are in `sp` and follow the phone's setting.

## What the tests enforce, what is left to review

| Enforced by the Android and web tests      | Left to review                       |
| ------------------------------------------ | ------------------------------------ |
| contrast, in both themes                   | only one large `DotText` per screen  |
| no hardcoded color outside the tokens      | only one filled button per context   |
| a small part always gets its dot           | the uses of red                      |
| every component exists on both sides        | names that fit more than one app     |
| nothing depends on the money module (web)  | the tone of the text                 |
| how amounts are written and read           |                                      |

## Where each platform stands

| Component | Android | Web |
| --------- | ------- | --- |
| tiles | `TileGrid`, `Tile`, `FigureTile`, `PillTile`, `RoundTile` | `.diode-tiles`, `.diode-tile--square`, `--dial`, `--pill`, `--round`, `--banner` |
| a figure that shrinks to fit | `DiodeText(shrinks = true)`, `FigureTile` | `<diode-fit>` |
| dots and icons | `DotText`, `DiodeIcon` | `<diode-dots>`, `<diode-icon>` |
| measures | `Dial`, `DotGrid`, `DotColumns`, `DotCurve`, `DiodeCountdown`, `SegmentMeter` | `<diode-dial>`, `<diode-grid>`, `.diode-columns` with `<diode-column>`, `<diode-curve>`, `<diode-countdown>`, `<diode-meter>` |
| days | `DiodeMonth` to pick a date, `DiodeCalendar` to show how much each day weighs | `<diode-calendar>`, with `shades` for the second |
| lists | `DiodeCard`, `GroupHeader`, `ValueRow`, `AddRow`, `DiodeCheckRow` | `.diode-list`, `.diode-group`, `.diode-row` |
| buttons | `DiodeButton`, `DiodeDangerButton`, `DiodeIconButton`, `GlyphButton` | `.diode-button`, `--primary`, `--quiet`, `--danger`, `--small`, `--large`, `aria-busy`, `.diode-icon-button`, `.diode-glyph-button` |
| several views | `DiodeTabs`, `DiodeSteps` | `<diode-tabs>`, `<diode-steps>` |
| a figure that changes | `DiodeValue` | `<diode-value>` |
| choices | `SegmentedControl`, `RoundChoice`, `DiodeChip`, `DiodeSwitchRow` | `.diode-segmented`, `.diode-rounds`, `.diode-chip`, `.diode-switch`, `.diode-check` |
| inputs | `DiodeTextField`, with `lines` for a longer text, `DiodeSelect`, `DiodeSlider`, `DiodeStepper`, `DiodeStepperRow` | `.diode-field`, `.diode-input`, also on a `<textarea>`, `.diode-select`, `<diode-slider>`, `<diode-stepper>` |
| what floats | `FloatingBar`, `DiodeBottomBar`, `DiodeSheet`, `UndoBar`, `DiodeToast` | `.diode-bar`, `.diode-bottom-bar`, `<dialog class="diode-sheet">` with `closeOnBackdrop` and `closeOnPull`, `.diode-undo`, `toast()` |
| money, apart | `Money`, `AmountKeypad` | `money.js`, `<diode-keypad>` |

On the web, a choice is a real `<input>` and a sheet a real `<dialog>`: the keyboard, forms and screen
readers work without code. A `<diode-…>` element only exists for what CSS cannot draw.

## How Diode grows

- A component joins the library when several kinds of apps could use it. It exists on Android
  **and** on the web: a test refuses one that is missing on either side. Only the frame of an app stays on
  Android (`DiodeScaffold`, `DiodePages`): on the web, that is the page itself.
- It is named after what it looks like or does, never after what one app puts in it. It receives its
  texts ready to show: it does not write a sentence itself.
- It arrives with its place in the catalogue or on the site.
- A rule that only holds for one platform says so. Otherwise it holds for all.
- `:design` depends on no app, and imposes no language on one. It does not know what money is.
- Code taken from elsewhere keeps its notice in the file, and its license in `docs/licenses/`. Without
  a license, we do not copy; under the GPL neither, because every app that ships Diode would then have
  to be published under the GPL. An idea, on the other hand, can always be borrowed.

## Where it comes from

| Source | What we took | License |
| ------ | ------------ | ------- |
| [nothing-os5-concepts](https://github.com/newpink-cell/nothing-os5-concepts), Yehia Seyam | the dot character table (`tokens/dots.json`), some icon outlines, the meter, the keypad and the glass frame | MIT |
| [Currency](https://github.com/Earendel-lab/Currency), Earendel Lab | ideas, no code: the long press that clears everything, a different vibration for each kind of gesture | GPL 3.0 |
| [Geist](https://github.com/vercel/geist-font), Vercel | the typeface | OFL 1.1 |
| [Haze](https://github.com/chrisbanes/haze), Chris Banes | the blur, as a dependency | Apache 2.0 |

The grid of 100 dots and the rules on this page are Diode's own. Diode is an
independent project: it is not made, endorsed or approved by Nothing Technology.
