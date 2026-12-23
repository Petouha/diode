# Design system

This page carries the design intent of **Diode**: **when** to use a dot, a color or a surface, and
why. It holds for every platform. Android came first, and the examples come from a monthly budget
app, because that is what Diode was first drawn for.

It has the final say. If the code disagrees with it, one of the two needs fixing. To see it
rendered, there is the site (`web/index.html`) and, on Android, the **catalogue** app: CI builds it,
opens each page in an emulator and stores the screenshots in the build's `screenshots` artifact, in
dark and in light.

## The rule

> **Two voices, two roles.**

| Voice           | Role                                             | Example              |
| --------------- | ------------------------------------------------ | -------------------- |
| **dots**, large | what is left to spend, only one per screen       | `816.60`             |
| **dots**, small | labels: a date, a unit, a place                  | `22 DEC`             |
| **Geist**       | everything else, titles and other amounts included | `December`, `$1,540` |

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
| components, written with the platform's own tools     | `design/` in Compose, `web/lib/` in CSS and HTML    |
| gestures, back navigation, haptics                    | the platform's own                                  |

A value is changed **only in `tokens/`**. `tokens/generate.py` then writes it in the language of each
platform, and CI rejects a generated file that no longer matches. Adding a platform means adding an
output to that script, then writing its components.

We share the intent, not the interface code: a switch means the same thing and has the same colors
everywhere, but it responds like the other switches of the system it lives in.

Sizes have no unit: `dp` and `sp` on Android, `px` and `rem` on the web, points on iOS.

## Dots

### `DotText`: what is left, and labels

Large, it writes one thing only: what is left to spend. One per screen, without the currency symbol,
which the line below already carries. The pitch tightens as the amount gets longer: we never cut it
and never round it.

Small, it labels: a few short words, in capitals. A sentence in dots cannot be read. Never in a
button.

Nothing keeps dots mostly for small text. The large figure is our deliberate departure: it answers
the dot grid right below it.

### `DotGrid`: the month's budget

100 dots: each is worth 1% of the budget. **What is left is lit, every expense turns some off.**

| Dot      | Meaning                                          |
| -------- | ------------------------------------------------ |
| lit      | free: this is the amount shown above             |
| gray     | reserved by an envelope, not spent yet           |
| red      | the last expense added                           |
| unlit    | spent, this month's savings included             |

- The order never changes: free, reserved, last added, spent. The grid empties from the end, like a
  battery.
- An expense always gets at least one dot, even for $1. Otherwise it would go unnoticed.
- When the budget is exceeded, the **whole** grid turns red and the legend disappears along with the
  states it described.
- The grid always comes with `DotLegend`: nobody can guess four states.
- No ringed dot: at this size, an outline blurs the picture.

### `SegmentMeter`: an envelope

Ten segments: enough to compare, too few to look for an exact figure.

A meter **only when there is a limit**. A group without an envelope shows its total and nothing else:
a meter without a maximum measures nothing.

The meter never speaks alone. The text below it says how much is left.

## Red

Red means **“now”**. It has five uses:

| Use                                    | Token                                          |
| -------------------------------------- | ---------------------------------------------- |
| the last expense                       | `signal`                                       |
| today on a dial, a mode that is on     | `signal`                                       |
| going over                             | `signal` for dots, `signalText` for text       |
| the floating “+”                       | `signal`                                       |
| removing, input errors                 | `signalText`                                   |

- **The floating “+” is the only red action.** It is the gesture people make ten times a day, and
  they should find it without looking. Written buttons stay black or white.
- **Never alone.** Going over is also spelled out in words.
- `signal` fills, `signalText` is read. The first does not have enough contrast for small text.

There is no green and no orange. Staying within budget is the normal state, and calls for no praise.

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

### What is a “context”?

The **screen** or the **sheet**. A card is not one, so it never has a filled button.

“Only one” means _at most one_. A settings screen has no main action, and therefore no filled button.

### Where actions go

- The main action of a screen is at the bottom, under the thumb: a red circle in `FloatingBar` when
  people browse the screen, a written button in `DiodeBottomBar` when the screen expects nothing else.
- That of a sheet is its last element.
- The action that adds to a card is `AddRow`, at its foot.

### What a button says

A verb and its object: “Add an expense”, “Start January”. Not “OK”, not “Submit”. A button reduced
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

### An amount goes through the keypad

`AmountKeypad` replaces the system keyboard whenever money is typed. It only has the keys that matter
and cannot produce an invalid amount. `DiodeTextField` is reserved for names.

A long press on the erase key clears the input. Every key can be felt under the finger, and a switch
does not vibrate the same way when it turns on and when it turns off.

### Chip, checkbox or switch

| Control          | When                                                       |
| ---------------- | ---------------------------------------------------------- |
| `DiodeChip`      | one choice among a few, all visible                        |
| `DiodeSwitchRow` | takes effect **right away**: “Repeats every month”         |
| `DiodeCheckRow`  | prepares a list that a button will confirm: the new month  |

The whole row is clickable, not just the box.

When the amount of a checkbox can be changed too, it sits on a `control` pill: that shows it is a
separate control.

### An error says what to do

“Give the group a name.”, under the field concerned. Not “Invalid field”, and no apologies.

## Amounts

- They are **whole cents** (`Long`). A `Double` loses cents.
- `Money.format` is the only one that writes them: `$1,032.30`, and `$600` without decimals when the
  amount is round.
- Separators, symbol and position belong to the app, which sets them once: `Money.style` on Android,
  `setMoneyStyle` on the web. One app writes money one way.
- An expected row that has not been filled in yet says **“To fill in”**, not `$0`. Zero would mean
  that it cost nothing.
- They are aligned to the right, in digits of equal width.

## Text

| Style     | Use                                                |
| --------- | -------------------------------------------------- |
| `display` | the point of a tile, except what is left to spend  |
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

- The grid spreads a change from dot to dot: you see the expense arrive.
- The large dot figure transforms: only the dots that change light up or go dark. An amount in Geist
  gives way to the new one.
- A deeper screen comes from the right, going back comes from the left, and the bottom bar does not
  move. The steps of a sheet slide the same way.
- Nothing is animated on the amount keypad: people type there fast and often.
- A control changes in 140 ms, a step in 220, a screen in 280. Beyond that, people wait. The values
  are in `DiodeMotion`.
- Under a finger, a control shrinks a little, then comes back. No bounce.
- Nothing moves on its own. A screen arrives already filled in, except in a rare moment that deserves
  it: at the start of a month, the grid is full, then the bills turn it off.
- When the phone turns animations off, Compose skips them: no state may depend on the end of an
  animation.

## Dark theme and light theme

The app follows the phone. Dark is the reference, light is its inverse: the filled button goes from
white to black, and so do the free dots. States keep their meaning and their order of strength.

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
| an expense always gets its dot             | the uses of red                      |
| how amounts are written and read           | the tone of the text                 |

## Where each platform stands

| Component | Android | Web |
| --------- | ------- | --- |
| tiles | `TileGrid`, `Tile`, `FigureTile`, `PillTile`, `RoundTile` | `.diode-tiles`, `.diode-tile--square`, `--dial`, `--pill`, `--round`, `--banner` |
| dots and icons | `DotText`, `DiodeIcon` | `<diode-dots>`, `<diode-icon>` |
| measures | `MonthDial`, `DotGrid`, `SegmentMeter` | `<diode-dial>`, `<diode-grid>`, `<diode-meter>` |
| lists | `DiodeCard`, `GroupHeader`, `LineRow`, `ValueRow`, `DiodeCheckRow` | `.diode-list`, `.diode-group`, `.diode-row` |
| buttons | `DiodeButton`, `DiodeDangerButton`, `DiodeIconButton`, `GlyphButton` | `.diode-button`, `--primary`, `--quiet`, `--danger`, `.diode-icon-button` |
| choices | `SegmentedControl`, `RoundChoice`, `DiodeChip`, `DiodeSwitchRow` | `.diode-segmented`, `.diode-rounds`, `.diode-chip`, `.diode-switch`, `.diode-check` |
| inputs | `AmountKeypad`, `DiodeTextField` | `<diode-keypad>`, `.diode-field`, `.diode-input` |
| what floats | `FloatingBar`, `DiodeSheet`, `DiodeSteps`, `UndoBar` | `.diode-bar`, `<dialog class="diode-sheet">`, `.diode-undo` |

On the web, a choice is a real `<input>` and a sheet a real `<dialog>`: the keyboard, forms and screen
readers work without code. A `<diode-…>` element only exists for what CSS cannot draw.

## How Diode grows

- A component joins the module when a screen needs it, not before.
- It arrives with its place in the catalogue or on the site.
- A rule that only holds for one platform says so. Otherwise it holds for all.
- `:design` depends on no app, and imposes no language or currency on one.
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

The grid of 100 dots, the envelopes and the rules on this page are Diode's own. Diode is an
independent project: it is not made, endorsed or approved by Nothing Technology.
