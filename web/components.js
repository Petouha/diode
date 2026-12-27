// The documentation of each component. Adding an entry is all it takes: its page, its card, the menu,
// the search and the previous and next links all come from here.
//
// `html` is both what the page renders and the code it shows, and `run` is both what it executes and
// the script it shows: an example cannot differ from its code.
import { closeOnBackdrop, closeOnPull } from "./lib/diode.js";
import { withSymbol } from "./lib/money.js";

const months = [["Aug", 10, "August"], ["Sep", 3, "September"], ["Oct", 6, "October"], ["Nov", 11, "November", "over"], ["Dec", 7, "December"]];
const column = ([label, used, name, over = ""], checked, caption = "") => `  <label>
    <input type="radio" name="month" value="${used}"${checked ? " checked" : ""} aria-label="${name}, ${used} GB${over && ", over the limit"}">
    <diode-column share="${(used / 11).toFixed(2)}" label="${label}"${caption && ` caption="${caption}"`}${over && " over"}></diode-column>
  </label>`;

export const groups = [
  {
    name: "Actions",
    components: [
      {
        id: "button", name: "Button",
        text: "A pill that starts an action. Its weight says how much that action matters.",
        thumb: `<button class="diode-button diode-button--primary">Start the timer</button>`,
        examples: [
          { row: true, html: `<button type="button" class="diode-button diode-button--primary">Start the timer</button>
<button type="button" class="diode-button">New alarm</button>`,
            android: `DiodeButton("Start the timer", onStart, emphasis = Emphasis.Primary)
DiodeButton("New alarm", onNew)` },
          { title: "Primary", text: "What the user came here to do. At most one per screen or sheet.", row: true,
            html: `<button type="button" class="diode-button diode-button--primary">Start the timer</button>`,
            android: `DiodeButton("Start the timer", onStart, emphasis = Emphasis.Primary)` },
          { title: "Secondary", text: "The default, for the other actions.", row: true,
            html: `<button type="button" class="diode-button">New alarm</button>`,
            android: `DiodeButton("New alarm", onNew)` },
          { title: "Quiet", text: "For what has a limited reach, like cancelling.", row: true,
            html: `<button type="button" class="diode-button diode-button--quiet">Cancel</button>`,
            android: `DiodeButton("Cancel", onCancel, emphasis = Emphasis.Quiet)` },
          { title: "Danger", text: "Removes something. It is never filled, so it does not draw the eye.", row: true,
            html: `<button type="button" class="diode-button diode-button--danger">Remove</button>`,
            android: `DiodeDangerButton("Remove", onRemove)` },
          { title: "With an icon", row: true,
            html: `<button type="button" class="diode-button"><diode-icon name="plus"></diode-icon>New alarm</button>`,
            android: `DiodeButton("New alarm", onNew, glyph = DiodeGlyph.Plus)` },
          { title: "Full width", html: `<button type="button" class="diode-button diode-button--primary diode-button--wide">Save</button>`,
            android: `DiodeButton("Save", onSave, Modifier.fillMaxWidth(), Emphasis.Primary)` },
          { title: "Disabled", row: true, html: `<button type="button" class="diode-button diode-button--primary" disabled>Save</button>`,
            android: `DiodeButton("Save", onSave, emphasis = Emphasis.Primary, enabled = false)` },
          { title: "As a link", text: "The same classes work on a link.", row: true, web: true,
            html: `<a class="diode-button" href="#button">Read the rules</a>` },
        ],
        api: [
          [".diode-button", "class", "", "The secondary button, on a <button> or an <a>."],
          ["--primary", "modifier", "", "Filled. At most one per screen or sheet."],
          ["--quiet", "modifier", "", "Outline only."],
          ["--danger", "modifier", "", "Outline, with red text."],
          ["--wide", "modifier", "", "Takes the whole width."],
        ],
        android: `DiodeButton(
  text: String,
  onClick: () -> Unit,
  modifier: Modifier = Modifier,
  emphasis: Emphasis = Emphasis.Secondary,
  enabled: Boolean = true,
  glyph: DiodeGlyph? = null,
)

DiodeDangerButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier)`,
        rules: ["Say a verb and its object: “Start the timer”, not “OK”.", "Never put dots in a button.", "A destructive action is never filled."],
      },
      {
        id: "icon-button", name: "Icon button",
        text: "A round button with an icon alone, and a name for screen readers.",
        thumb: `<button class="diode-icon-button"><diode-icon name="settings"></diode-icon></button><button class="diode-icon-button"><diode-icon name="close"></diode-icon></button>`,
        examples: [
          { row: true, html: `<button type="button" class="diode-icon-button" aria-label="Settings"><diode-icon name="settings"></diode-icon></button>`,
            android: `DiodeIconButton(DiodeGlyph.Settings, "Settings", onOpen)` },
          { title: "Quiet", text: "No background until the pointer is on it.", row: true,
            html: `<button type="button" class="diode-icon-button diode-icon-button--quiet" aria-label="Close"><diode-icon name="close"></diode-icon></button>`,
            android: `DiodeIconButton(DiodeGlyph.Close, "Close", onClose, quiet = true)` },
        ],
        api: [[".diode-icon-button", "class", "", "48 px across. Holds one <diode-icon>."], ["--quiet", "modifier", "", "Transparent, with a muted icon."], ["aria-label", "attribute", "required", "What the button does."]],
        android: `DiodeIconButton(
  glyph: DiodeGlyph,
  label: String,
  onClick: () -> Unit,
  modifier: Modifier = Modifier,
  quiet: Boolean = false,
)`,
        rules: ["Always give it a name: the icon says nothing to a screen reader."],
      },
    ],
  },
  {
    name: "Choices",
    components: [
      {
        id: "segmented", name: "Segmented control",
        text: "Picks one of two to four words, all visible. Real radio buttons underneath.",
        thumb: `<fieldset class="diode-segmented"><label><input type="radio" name="s">Week</label><label><input type="radio" name="s" checked>Month</label></fieldset>`,
        examples: [{
          html: `<fieldset class="diode-segmented" aria-label="Period">
  <label><input type="radio" name="period">Week</label>
  <label><input type="radio" name="period" checked>Month</label>
  <label><input type="radio" name="period">Year</label>
</fieldset>`,
          android: `SegmentedControl(listOf("Week", "Month", "Year"), selected, onSelect)` }],
        api: [[".diode-segmented", "class", "", "Goes on a <fieldset> that holds one <label> per choice."], ["name", "attribute", "required", "The same on every radio button of the group."]],
        android: `SegmentedControl(options: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier = Modifier)`,
        rules: ["Two to four short words. Beyond that, use chips."],
      },
      {
        id: "rounds", name: "Round choice",
        text: "Picks between ideas that have an icon, with their name underneath.",
        thumb: `<fieldset class="diode-rounds"><label><input type="radio" name="r"><diode-icon name="restart"></diode-icon>Every day</label><label><input type="radio" name="r" checked><diode-icon name="check"></diode-icon>Only once</label></fieldset>`,
        examples: [{
          html: `<fieldset class="diode-rounds" aria-label="Repeat">
  <label><input type="radio" name="repeat"><diode-icon name="restart"></diode-icon>Every day</label>
  <label><input type="radio" name="repeat" checked><diode-icon name="check"></diode-icon>Only once</label>
  <label><input type="radio" name="repeat"><diode-icon name="arrow-right"></diode-icon>Next days</label>
</fieldset>`,
          android: `RoundChoice(
  listOf(
    RoundOption(DiodeGlyph.Restart, "Every day"),
    RoundOption(DiodeGlyph.Check, "Only once"),
    RoundOption(DiodeGlyph.ArrowRight, "Next days"),
  ),
  selected,
  onSelect,
)` }],
        api: [[".diode-rounds", "class", "", "Goes on a <fieldset>. Each <label> holds a radio button, a <diode-icon> and a name."]],
        android: `RoundChoice(options: List<RoundOption>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier = Modifier)
RoundOption(glyph: DiodeGlyph, label: String)`,
      },
      {
        id: "chip", name: "Chip",
        text: "Picks one among a few, and wraps when there is no room.",
        thumb: `<fieldset class="diode-chips"><label class="diode-chip"><input type="radio" name="c" checked>Bedroom</label><label class="diode-chip"><input type="radio" name="c">Office</label></fieldset>`,
        examples: [
          { html: `<fieldset class="diode-chips" aria-label="Room">
  <label class="diode-chip"><input type="radio" name="room">Kitchen</label>
  <label class="diode-chip"><input type="radio" name="room" checked>Bedroom</label>
  <label class="diode-chip"><input type="radio" name="room">Office</label>
  <label class="diode-chip"><input type="radio" name="room">Garden</label>
</fieldset>`,
            android: `rooms.forEach { room ->
  DiodeChip(room, room == selected, { onSelect(room) })
}` },
          { title: "Several at once", text: "With checkboxes instead of radio buttons, each chip turns on and off by itself.",
            html: `<fieldset class="diode-chips" aria-label="Days">
  <label class="diode-chip"><input type="checkbox" checked>Mon</label>
  <label class="diode-chip"><input type="checkbox">Tue</label>
  <label class="diode-chip"><input type="checkbox" checked>Wed</label>
</fieldset>`,
            android: `days.forEach { day ->
  DiodeChip(day, day in picked, { onToggle(day) })
}` },
        ],
        api: [[".diode-chips", "class", "", "The group. It wraps."], [".diode-chip", "class", "", "Goes on a <label> that holds an <input>."]],
        android: `DiodeChip(text: String, selected: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier)`,
      },
      {
        id: "switch", name: "Switch",
        text: "Turns something on or off, right away. The whole row is clickable.",
        thumb: `<input type="checkbox" class="diode-switch" checked><input type="checkbox" class="diode-switch">`,
        examples: [
          { html: `<div class="diode-list">
  <label class="diode-row">
    <span>Repeat on weekdays</span>
    <input type="checkbox" role="switch" class="diode-switch" checked>
  </label>
  <label class="diode-row">
    <span>Vibrate only</span>
    <input type="checkbox" role="switch" class="diode-switch">
  </label>
</div>`,
            android: `DiodeSwitchRow("Repeat on weekdays", repeats, onRepeat)
DiodeSwitchRow("Vibrate only", vibrates, onVibrate)` },
          { title: "On its own", row: true, web: true, html: `<input type="checkbox" role="switch" class="diode-switch" aria-label="Power saver" checked>` },
        ],
        api: [[".diode-switch", "class", "", "Goes on a checkbox."], ["role", "attribute", "", "Set it to \"switch\", so that it is announced as on or off."]],
        android: `DiodeSwitchRow(label: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit, modifier: Modifier = Modifier)`,
        rules: ["If a button has to confirm the choice, use a checkbox."],
      },
      {
        id: "checkbox", name: "Checkbox",
        text: "Prepares a list that a button will confirm. What is left out is crossed out.",
        thumb: `<input type="checkbox" class="diode-check" checked><input type="checkbox" class="diode-check">`,
        examples: [{
          html: `<div class="diode-list">
  <label class="diode-row"><input type="checkbox" class="diode-check" checked><span>Passport</span></label>
  <label class="diode-row"><input type="checkbox" class="diode-check"><span>Charger</span><b>USB-C</b></label>
  <label class="diode-row"><input type="checkbox" class="diode-check" checked><span>Socks</span><b>4 pairs</b></label>
</div>`,
          android: `DiodeCheckRow("Passport", passport, onPassport)
DiodeCheckRow("Charger", charger, onCharger, trailing = "USB-C")
DiodeCheckRow("Socks", socks, onSocks, trailing = "4 pairs")` }],
        api: [[".diode-check", "class", "", "Goes on a checkbox, at the start of a .diode-row."]],
        android: `DiodeCheckRow(
  label: String,
  checked: Boolean,
  onCheckedChange: (Boolean) -> Unit,
  modifier: Modifier = Modifier,
  trailing: String = "",
  onTrailingClick: (() -> Unit)? = null,
)`,
      },
    ],
  },
  {
    name: "Inputs",
    components: [
      {
        id: "field", name: "Text field",
        text: "For names, searches and short texts.",
        thumb: `<input class="diode-input" placeholder="Morning run">`,
        examples: [
          { html: `<div class="diode-field">
  <label for="alarm">Alarm name</label>
  <input id="alarm" class="diode-input" placeholder="Morning run" autocomplete="off">
</div>`,
            android: `DiodeTextField("Alarm name", name, onName, placeholder = "Morning run")` },
          { title: "With an error", text: "The error says what to do, right underneath.",
            html: `<div class="diode-field">
  <label for="alarm-2">Alarm name</label>
  <input id="alarm-2" class="diode-input" aria-invalid="true" aria-describedby="alarm-error">
  <p id="alarm-error" class="diode-error">Give the alarm a name.</p>
</div>`,
            android: `DiodeTextField("Alarm name", name, onName, error = "Give the alarm a name.")` },
        ],
        api: [[".diode-field", "class", "", "Groups the label, the input and the error."], [".diode-input", "class", "", "Goes on the <input>."], ["aria-invalid", "attribute", "false", "Set to true, outlines the field in red."], [".diode-error", "class", "", "The text of the error."]],
        android: `DiodeTextField(
  label: String,
  value: String,
  onValueChange: (String) -> Unit,
  modifier: Modifier = Modifier,
  placeholder: String = "",
  error: String? = null,
  autoFocus: Boolean = false,
)`,
        rules: ["“Give the alarm a name.”, not “Invalid field”."],
      },
      {
        id: "keypad", name: "Amount keypad",
        text: "Replaces the keyboard whenever money is typed, and cannot produce an invalid amount. In the money module.",
        thumb: `<p class="diode-display">$42.5</p>`,
        examples: [{
          html: `<p class="diode-display" id="amount" role="status">$42.5</p>
<diode-keypad id="keypad" value="42.5"></diode-keypad>`,
          imports: `import { withSymbol } from "@petouha/diode/money";`,
          run() {
            const amount = document.querySelector("#amount");
            document.querySelector("#keypad").addEventListener("input", (event) => {
              // event.detail also holds the amount in whole cents.
              amount.textContent = withSymbol(event.detail.value || "0");
            });
          },
          android: `// implementation(project(":money"))
AmountKeypad(
  onKey = { typed = typeAmount(typed, it) },
  onClear = { typed = "" },
)` }],
        setup: `import "@petouha/diode/money.css"; // after diode.css
import "@petouha/diode/money";`,
        api: [["value", "attribute", "\"\"", "What is typed."], ["erase", "attribute", "\"Erase\"", "The spoken name of the erase key."], ["decimal", "attribute", "\"Decimal separator\"", "The spoken name of the decimal key."], ["input", "event", "", "On every key. Its detail holds { value, cents }."]],
        rules: ["Amounts are whole cents: a floating point number loses some.", "A long press on the erase key clears everything."],
      },
    ],
  },
  {
    name: "Measures",
    components: [
      {
        id: "dot-text", name: "Dot text",
        text: "Large, the figure the screen exists for. Small, a label of a few short words.",
        thumb: `<diode-dots text="72%" style="height:52px"></diode-dots>`,
        examples: [
          { html: `<diode-dots large text="72%"></diode-dots>`, android: `DotText("72%", maxPitch = 9.dp)` },
          { title: "Label", text: "A date, a unit, a place.", html: `<diode-dots text="22 December"></diode-dots>`, android: `DotText("22 December")` },
          { title: "Another height", text: "The width follows.", web: true, html: `<diode-dots text="15:25" style="height: 40px"></diode-dots>` },
        ],
        api: [["text", "attribute", "\"\"", "Letters, accents, digits and a few signs. Written in capitals."], ["large", "attribute", "", "The figure of the screen."], ["label", "attribute", "the text", "What a screen reader says."]],
        android: `DotText(
  text: String,
  modifier: Modifier = Modifier,
  maxPitch: Dp = 2.dp,
  color: Color = Diode.colors.text,
  spokenText: String = text,
)`,
        rules: ["One large figure per screen.", "Never a sentence, never a button."],
      },
      {
        id: "dot-grid", name: "Dot grid",
        text: "A whole in a hundred dots, whatever the unit. Each dot is worth 1%.",
        thumb: `<diode-grid total="100" unlit="59" signal="4"></diode-grid>`,
        examples: [
          { html: `<diode-grid total="128" unlit="71" signal="3" dim="14" label="40 GB free out of 128"></diode-grid>
<ul class="diode-legend">
  <li><i></i>Free</li>
  <li><i data-tone="dim"></i>System</li>
  <li><i data-tone="signal"></i>Downloading</li>
  <li><i data-tone="unlit"></i>Used</li>
</ul>`,
            android: `DotGrid(
  parts = listOf(
    DotPart(DotTone.Unlit, 71),
    DotPart(DotTone.Signal, 3),
    DotPart(DotTone.Dim, 14),
  ),
  total = 128,
  description = "40 GB free out of 128",
)
DotLegend(listOf(
  DotTone.Lit to "Free",
  DotTone.Dim to "System",
  DotTone.Signal to "Downloading",
  DotTone.Unlit to "Used",
))` },
          { title: "When the value changes", text: "The change spreads from dot to dot.", web: true,
            html: `<diode-grid id="battery" total="100" unlit="40"></diode-grid>
<button type="button" class="diode-button" id="use">Use 10%</button>`,
            run() {
              const battery = document.querySelector("#battery");
              document.querySelector("#use").addEventListener("click", () => {
                battery.unlit = (battery.unlit + 10) % 110;
              });
            } },
          { title: "Over the total", text: "The whole grid turns red. Say so in words too.",
            html: `<diode-grid total="100" unlit="104" label="4 GB too many"></diode-grid>
<p class="diode-error">4 GB too many</p>`,
            android: `DotGrid(listOf(DotPart(DotTone.Unlit, 104)), total = 100, description = "4 GB too many")` },
        ],
        api: [["total", "attribute", "0", "The whole, in any unit."], ["unlit", "attribute", "0", "What is used, gone or spent."], ["signal", "attribute", "0", "What is happening now, in red."], ["dim", "attribute", "0", "There, but not available."], ["label", "attribute", "the lit share, in %", "What a screen reader says."], [".diode-legend", "class", "", "Says what each dot stands for."]],
        android: `DotGrid(
  parts: List<DotPart>,
  total: Long,
  description: String,
  modifier: Modifier = Modifier,
  columns: Int = 20,
  rows: Int = 5,
)
DotLegend(entries: List<Pair<DotTone, String>>, modifier: Modifier = Modifier)`,
        rules: ["Always with its legend: nobody can guess what a dot stands for.", "The lit dots count the same thing as the large figure above them."],
      },
      {
        id: "dot-columns", name: "Dot columns", isNew: true,
        text: "The same thing several times, like months or rides, to compare them and pick one.",
        thumb: `<fieldset class="diode-columns">${months.slice(1).map((m) => column(m, m[0] === "Dec")).join("")}</fieldset>`,
        examples: [
          { html: `<p class="diode-title" id="used" role="status">7 GB</p>
<fieldset class="diode-columns" id="months" aria-label="Month">
${months.map((m, i) => column(m, m[0] === "Dec", i ? "" : "2026")).join("\n")}
</fieldset>`,
            run() {
              document.querySelector("#months").addEventListener("change", (event) => {
                document.querySelector("#used").textContent = `${event.target.value} GB`;
              });
            },
            android: `DotColumns(
  columns = listOf(
    DotColumn("Aug", 0.91f, "August, 10 GB", caption = "2026"),
    DotColumn("Sep", 0.27f, "September, 3 GB"),
    DotColumn("Oct", 0.55f, "October, 6 GB"),
    DotColumn("Nov", 1f, "November, 11 GB, over the limit", over = true),
    DotColumn("Dec", 0.64f, "December, 7 GB"),
  ),
  selected = selected,
  onSelect = onSelect,
)` },
        ],
        api: [[".diode-columns", "class", "", "The strip, on a <fieldset>. It scrolls, and opens on the selected column."], ["share", "attribute", "0", "The height, from 0 to 1, where 1 is the highest column."], ["label", "attribute", "\"\"", "Three or four letters."], ["caption", "attribute", "\"\"", "A second line, for what several columns share, like a year."], ["over", "attribute", "", "Past its limit: red, with a “!” before the label."]],
        android: `DotColumns(
  columns: List<DotColumn>,
  selected: Int,
  onSelect: (Int) -> Unit,
  modifier: Modifier = Modifier,
  sidePadding: Dp = 12.dp,
)
DotColumn(label: String, share: Float, description: String, caption: String = "", over: Boolean = false)`,
        rules: ["From the oldest to the latest.", "Going over is also said in words."],
      },
      {
        id: "dial", name: "Dial",
        text: "Something that comes in steps: one tick each, and a red dot on the current one.",
        thumb: `<diode-dial value="22" total="31" text="Dec" style="width:120px"></diode-dial>`,
        examples: [
          { width: 240, html: `<diode-dial value="22" total="31" text="Dec" label="December 22"></diode-dial>`, android: `Dial(22, 31, "Dec", "December 22")` },
          { title: "Counting what is left", text: "figure replaces the number in the middle.", width: 240,
            html: `<diode-dial value="35" total="60" figure="25" text="sec" label="25 seconds left"></diode-dial>`,
            android: `Dial(35, 60, "sec", "25 seconds left", figure = "25")` },
        ],
        api: [["value", "attribute", "0", "The current step. At 0, nothing has started."], ["total", "attribute", "60", "How many steps, up to 60."], ["text", "attribute", "\"\"", "Three or four letters under the number."], ["figure", "attribute", "the value", "Replaces the number in the middle."], ["label", "attribute", "figure and text", "What a screen reader says."]],
        android: `Dial(
  value: Int,
  total: Int,
  label: String,
  description: String,
  modifier: Modifier = Modifier,
  figure: String = value.toString(),
)`,
        rules: ["Beyond 60 steps the ticks merge: use a dot grid."],
      },
      {
        id: "meter", name: "Meter",
        text: "How full something is, in ten segments: enough to compare, too few to look for a figure.",
        thumb: `<diode-meter progress="0.75"></diode-meter>`,
        examples: [
          { html: `<diode-meter progress="0.75"></diode-meter>
<p class="diode-support">16 GB left of 64 GB</p>`,
            android: `SegmentMeter(progress = 0.75f)
DiodeText("16 GB left of 64 GB", Diode.type.support)` },
          { title: "Over the limit", html: `<diode-meter progress="1.1"></diode-meter>
<p class="diode-error">1 GB over the 10 GB limit</p>`,
            android: `SegmentMeter(progress = 1.1f)` },
        ],
        api: [["progress", "attribute", "0", "From 0 to 1. Above 1, the whole meter turns red."]],
        android: `SegmentMeter(progress: Float, modifier: Modifier = Modifier, segments: Int = 10, height: Dp = 7.dp)`,
        rules: ["Only when there is a limit.", "It is silent: the text beside it gives the figure."],
      },
      {
        id: "fit", name: "Fitted figure", isNew: true,
        text: "A figure on one line that gets smaller when it is too long, instead of being cut.",
        thumb: `<diode-fit class="diode-title" text="1,209,840 km" style="width:100%"></diode-fit>`,
        examples: [{ width: 200,
          html: `<diode-fit class="diode-title" text="42 km"></diode-fit>
<diode-fit class="diode-title" text="1,209,840.79 km"></diode-fit>`,
          android: `DiodeText("1,209,840.79 km", Diode.type.title, maxLines = 1, shrinks = true)` }],
        api: [["text", "attribute", "\"\"", "The figure."], ["class", "attribute", "", "Its size when it fits: diode-title or diode-display."]],
        rules: ["It never gets smaller than the support text."],
      },
    ],
  },
  {
    name: "Layout",
    components: [
      {
        id: "tiles", name: "Tiles",
        text: "Four shapes on a four-column grid: round, pill, square and banner. One tile, one idea.",
        thumb: `<div class="diode-tiles" style="width:100%"><div class="diode-tile diode-tile--pill"><span class="diode-heading">9 days</span></div><div class="diode-tile diode-tile--round diode-tile--primary"><diode-icon name="plus"></diode-icon></div><div class="diode-tile diode-tile--round diode-tile--signal"><diode-icon name="minus"></diode-icon></div></div>`,
        examples: [
          { html: `<div class="diode-tiles">
  <div class="diode-tile diode-tile--square diode-tile--now">
    <diode-dots text="Outside"></diode-dots>
    <div>
      <diode-fit class="diode-title" text="18°"></diode-fit>
      <p class="diode-support">Light rain</p>
    </div>
  </div>
  <div class="diode-tile diode-tile--dial">
    <diode-dial value="22" total="31" text="Dec" label="December 22"></diode-dial>
  </div>
  <div class="diode-tile diode-tile--pill">
    <span class="diode-title">9</span>
    <span class="diode-support">days left</span>
  </div>
  <button type="button" class="diode-tile diode-tile--round diode-tile--primary" aria-label="Add">
    <diode-icon name="plus"></diode-icon>
  </button>
  <button type="button" class="diode-tile diode-tile--round diode-tile--signal" aria-label="Do not disturb" aria-pressed="true">
    <diode-icon name="minus"></diode-icon>
  </button>
</div>`,
            android: `TileGrid {
  FigureTile("Outside", "18°", "Light rain", now = true)
  Tile(TileSpan.Square, shape = DiodeShapes.round) {
    Dial(22, 31, "Dec", "December 22")
  }
  PillTile("9", "days left")
  RoundTile(DiodeGlyph.Plus, "Add", RoundTone.Filled, onAdd)
  RoundTile(DiodeGlyph.Minus, "Do not disturb", RoundTone.Signal, onSilent)
}` },
          { title: "Banner", text: "The whole width, for the figure of the screen and its grid.",
            html: `<div class="diode-tiles">
  <section class="diode-tile diode-tile--banner">
    <diode-dots large text="37%"></diode-dots>
    <p class="diode-body">about 9 hours left</p>
    <diode-grid total="100" unlit="59" signal="4" label="37% left"></diode-grid>
  </section>
</div>`,
            android: `TileGrid {
  Tile(TileSpan.Banner) {
    Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
      DotText("37%", maxPitch = 9.dp)
      DiodeText("about 9 hours left")
      DotGrid(parts, total = 100, description = "37% left")
    }
  }
}` },
        ],
        api: [[".diode-tiles", "class", "", "The grid. Smaller tiles fill the gaps."], ["--round", "modifier", "", "1 × 1, an icon alone."], ["--pill", "modifier", "", "2 × 1."], ["--square", "modifier", "", "2 × 2, label at the top and figure at the bottom."], ["--dial", "modifier", "", "2 × 2 and round, for a <diode-dial>."], ["--banner", "modifier", "", "All four columns."], ["--primary", "modifier", "", "Filled."], ["--signal", "modifier", "", "Red: a mode that is on."], ["--now", "modifier", "", "A red dot in the corner."]],
        android: `TileGrid(modifier: Modifier = Modifier, content: TileGridScope.() -> Unit)
Tile(span: TileSpan, modifier, now: Boolean = false, shape: Shape, onClick: (() -> Unit)? = null, content)
FigureTile(label: String, value: String, note: String, now: Boolean = false, onClick: (() -> Unit)? = null)
PillTile(value: String, note: String, onClick: (() -> Unit)? = null)
RoundTile(glyph: DiodeGlyph, label: String, tone: RoundTone = RoundTone.Rest, onClick: () -> Unit)`,
        rules: ["If a tile shows two ideas, it is two tiles.", "A round tile holds an icon, never text."],
      },
      {
        id: "list", name: "List",
        text: "Rows as plates, close together, with large corners at both ends. No lines.",
        thumb: `<div class="diode-list" style="width:100%"><div class="diode-row"><span>Holidays</span><b>31 GB</b></div><div class="diode-row"><span>Videos</span><b>7 GB</b></div></div>`,
        examples: [
          { html: `<section class="diode-list">
  <button type="button" class="diode-row"><span>Holidays</span><b>31 GB</b></button>
  <button type="button" class="diode-row"><span>Screenshots</span><b>2.4 GB</b></button>
</section>`,
            android: `DiodeCard {
  ValueRow("Holidays", "31 GB", onClick = onHolidays)
  ValueRow("Screenshots", "2.4 GB", onClick = onScreenshots)
}` },
          { title: "With a header", text: "The name of the group and its total. The meter only appears when there is a limit.",
            html: `<section class="diode-list">
  <div class="diode-group">
    <div><span>Photos</span><span>48 GB</span></div>
    <diode-meter progress="0.75"></diode-meter>
    <p class="diode-support">16 GB left of 64 GB</p>
  </div>
  <button type="button" class="diode-row"><span>Holidays</span><b>31 GB</b></button>
</section>`,
            android: `DiodeCard {
  GroupHeader("Photos", "48 GB", note = "16 GB left of 64 GB", progress = 0.75f, onClick = onOpen)
  ValueRow("Holidays", "31 GB", onClick = onHolidays)
}` },
          { title: "A value not known yet", text: "It says so in words, and steps back. It does not say 0.",
            html: `<div class="diode-list">
  <button type="button" class="diode-row diode-row--todo"><span>Shared with me</span><b>Not counted yet</b></button>
</div>`,
            android: `ValueRow("Shared with me", "Not counted yet", muted = true, onClick = onOpen)` },
          { title: "Read only", text: "On a <div>, a row does not answer the pointer.",
            html: `<div class="diode-list">
  <div class="diode-row"><span>Serial number</span><b>D-204</b></div>
</div>`,
            android: `ValueRow("Serial number", "D-204", onClick = null)` },
        ],
        api: [[".diode-list", "class", "", "The group: gaps and corners."], [".diode-row", "class", "", "On a <button>, <a>, <label> or <div>. A <b> holds the value."], ["--todo", "modifier", "", "The value steps back."], [".diode-group", "class", "", "The header of the group."]],
        android: `DiodeCard(modifier: Modifier = Modifier, content: ColumnScope.() -> Unit)
GroupHeader(name: String, value: String, note: String = "", progress: Float? = null, glyph: String? = null, onClick: () -> Unit)
ValueRow(name: String, value: String, note: String = "", muted: Boolean = false, onClick: (() -> Unit)?)
AddRow(text: String, onClick: () -> Unit)`,
      },
    ],
  },
  {
    name: "Overlays",
    components: [
      {
        id: "sheet", name: "Sheet", isNew: true,
        text: "A panel that comes from the bottom. It closes with its cross, a tap outside, or pulled down.",
        thumb: `<button class="diode-button">Open the sheet</button>`,
        examples: [{ row: true,
          html: `<button type="button" class="diode-button" id="open">Open the sheet</button>

<dialog class="diode-sheet" id="sheet" aria-labelledby="sheet-title">
  <header>
    <span id="sheet-title">Morning run</span>
    <button type="button" class="diode-icon-button" aria-label="Close" id="close">
      <diode-icon name="close"></diode-icon>
    </button>
  </header>
  <p class="diode-display">6:30</p>
  <button type="button" class="diode-button diode-button--primary">Save</button>
</dialog>`,
          imports: `import { closeOnBackdrop, closeOnPull } from "@petouha/diode";`,
          run() {
            const sheet = document.querySelector("#sheet");
            closeOnBackdrop(sheet);
            closeOnPull(sheet);
            document.querySelector("#open").addEventListener("click", () => sheet.showModal());
            document.querySelector("#close").addEventListener("click", () => sheet.close());
          },
          android: `DiodeSheet(visible, "Morning run", onDismiss) {
  DiodeText("6:30", Diode.type.display)
  DiodeButton("Save", onSave, Modifier.fillMaxWidth(), Emphasis.Primary)
}` }],
        api: [[".diode-sheet", "class", "", "Goes on a <dialog>, whose first child is a <header>."], ["closeOnBackdrop(dialog)", "function", "", "Closes it with a tap outside. Call it once per sheet."], ["closeOnPull(dialog)", "function", "", "Closes it when pulled down by a finger, or by the mouse on its header. Call it once per sheet."]],
        android: `DiodeSheet(
  visible: Boolean,
  title: String,
  onDismiss: () -> Unit,
  onStepBack: (() -> Unit)? = null,
  content: ColumnScope.() -> Unit,
)`,
        rules: ["Its main action is its last element.", "Removing something needs no sheet: use the undo bar."],
      },
      {
        id: "undo-bar", name: "Undo bar", isNew: true,
        text: "Says what was just removed and puts it back. It replaces the “Are you sure?”.",
        thumb: `<div class="diode-undo diode-glass" style="position:static;width:100%"><span>Alarm removed</span><button>Undo</button></div>`,
        examples: [
          { stage: 200, html: `<div class="diode-undo diode-glass" role="status">
  <span>Morning run removed</span>
  <button type="button">Undo</button>
</div>`,
            android: `UndoBar(visible, "Morning run removed", "Undo", onUndo)` },
          { title: "Without an action", text: "It only says why nothing happened.", stage: 200,
            html: `<div class="diode-undo diode-glass" role="status">
  <span>Keep at least one alarm.</span>
</div>`,
            android: `UndoBar(visible, "Keep at least one alarm.", null) {}` },
        ],
        api: [[".diode-undo", "class", "", "Fixed near the bottom, above the floating bar. Hide it with the hidden attribute."], [".diode-glass", "class", "", "The frosted background, for what floats above scrolling content."]],
        android: `UndoBar(visible: Boolean, message: String, action: String?, onUndo: () -> Unit)`,
        rules: ["For what cannot be undone, use a sheet that says what will be lost."],
      },
      {
        id: "floating-bar", name: "Floating bar",
        text: "Navigation on glass, with the main action of the screen beside it: the only red button.",
        thumb: `<div class="diode-bar" style="position:static"><nav class="diode-glass"><button class="diode-icon-button" aria-current="page"><diode-icon name="home"></diode-icon></button><button class="diode-icon-button"><diode-icon name="chart"></diode-icon></button></nav><button class="diode-icon-button"><diode-icon name="plus"></diode-icon></button></div>`,
        examples: [{ stage: 180,
          html: `<div class="diode-bar">
  <nav class="diode-glass" aria-label="Navigation">
    <button type="button" class="diode-icon-button" aria-label="Home" aria-current="page"><diode-icon name="home"></diode-icon></button>
    <button type="button" class="diode-icon-button" aria-label="History"><diode-icon name="chart"></diode-icon></button>
  </nav>
  <button type="button" class="diode-icon-button" aria-label="Add"><diode-icon name="plus"></diode-icon></button>
</div>`,
          android: `FloatingBar(
  items = listOf(
    BarItem(DiodeGlyph.Home, "Home", current = true, onHome),
    BarItem(DiodeGlyph.Chart, "History", onClick = onHistory),
  ),
  glyph = DiodeGlyph.Plus,
  label = "Add",
  onAction = onAdd,
)` }],
        api: [[".diode-bar", "class", "", "Fixed at the bottom. Holds a <nav> and one icon button."], ["aria-current", "attribute", "", "Goes on the button of the current page."]],
        android: `FloatingBar(items: List<BarItem>, glyph: DiodeGlyph, label: String, onAction: () -> Unit)
BarItem(glyph: DiodeGlyph, label: String, current: Boolean = false, onClick: () -> Unit)`,
        rules: ["Only for the gesture people make ten times a day. Without one, leave the red button out."],
      },
    ],
  },
];
