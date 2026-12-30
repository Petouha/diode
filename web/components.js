// The documentation of each component. Adding an entry is all it takes: its page, its card, the menu,
// the search and the previous and next links all come from here.
//
// `html` is both what the page renders and the code it shows, and `run` is both what it executes and
// the script it shows: an example cannot differ from its code.
import { closeOnBackdrop, closeOnPull, toast } from "./lib/diode.js";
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
        id: "button", name: "Button", keywords: "cta submit loading spinner",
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
          { title: "Sizes", text: "Small for a secondary place, like the end of a row. It still answers 48 px high. Large when the button is alone on the screen.", row: true,
            html: `<button type="button" class="diode-button diode-button--small">Small</button>
<button type="button" class="diode-button">Default</button>
<button type="button" class="diode-button diode-button--large">Large</button>`,
            android: `DiodeButton("Small", onClick, size = ButtonSize.Small)
DiodeButton("Default", onClick)
DiodeButton("Large", onClick, size = ButtonSize.Large)` },
          { title: "Loading", text: "Three dots replace the label, and the button keeps its width. Disabled, so that it cannot be pressed twice.", row: true,
            android: `DiodeButton("Save the alarm", onSave, emphasis = Emphasis.Primary, busy = saving)`,
            html: `<button type="button" class="diode-button diode-button--primary" id="save">Save the alarm</button>
<button type="button" class="diode-button" aria-busy="true" disabled>Save the alarm</button>`,
            run() {
              const save = document.querySelector("#save");
              const busy = (on) => {
                save.disabled = on;
                save.setAttribute("aria-busy", on);
              };
              save.addEventListener("click", () => {
                busy(true);
                setTimeout(() => busy(false), 2000);
              });
            } },
          { title: "Full width", html: `<button type="button" class="diode-button diode-button--primary diode-button--wide">Save</button>`,
            android: `DiodeButton("Save", onSave, Modifier.fillMaxWidth(), Emphasis.Primary)` },
          { title: "Disabled", row: true, html: `<button type="button" class="diode-button diode-button--primary" disabled>Save</button>`,
            android: `DiodeButton("Save", onSave, emphasis = Emphasis.Primary, enabled = false)` },
          { title: "As a link", text: "The same classes work on a link.", row: true, web: true,
            html: `<a class="diode-button" href="#list">See the lists</a>` },
        ],
        api: [
          [".diode-button", "class", "", "The secondary button, on a <button> or an <a>."],
          ["--primary", "modifier", "", "Filled. At most one per screen or sheet."],
          ["--quiet", "modifier", "", "Outline only."],
          ["--danger", "modifier", "", "Outline, with red text."],
          ["--small", "modifier", "", "40 px high."],
          ["--large", "modifier", "", "64 px high."],
          ["--wide", "modifier", "", "Takes the whole width."],
          ["aria-busy", "attribute", "false", "Set to true, shows the three dots. Set disabled with it."],
        ],
        android: `DiodeButton(
  text: String,
  onClick: () -> Unit,
  modifier: Modifier = Modifier,
  emphasis: Emphasis = Emphasis.Secondary,
  enabled: Boolean = true,
  glyph: DiodeGlyph? = null,
  size: ButtonSize = ButtonSize.Default,
  busy: Boolean = false,
)

DiodeDangerButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier)`,
        rules: ["Say a verb and its object: “Start the timer”, not “OK”.", "Never put dots in a button.", "A destructive action is never filled."],
      },
      {
        id: "icon-button", name: "Icon button", keywords: "round",
        text: "A round button with an icon alone, and a name for screen readers.",
        thumb: `<button class="diode-icon-button"><diode-icon name="settings"></diode-icon></button><button class="diode-icon-button"><diode-icon name="close"></diode-icon></button>`,
        examples: [
          { row: true, html: `<button type="button" class="diode-icon-button" aria-label="Settings"><diode-icon name="settings"></diode-icon></button>`,
            android: `DiodeIconButton(DiodeGlyph.Settings, "Settings", onOpen)` },
          { title: "Quiet", text: "No background until the pointer is on it.", row: true,
            html: `<button type="button" class="diode-icon-button diode-icon-button--quiet" aria-label="Close"><diode-icon name="close"></diode-icon></button>`,
            android: `DiodeIconButton(DiodeGlyph.Close, "Close", onClose, quiet = true)` },
          { title: "Small", row: true, html: `<button type="button" class="diode-icon-button diode-icon-button--small" aria-label="Edit"><diode-icon name="edit"></diode-icon></button>`,
            android: `DiodeIconButton(DiodeGlyph.Edit, "Edit", onEdit, small = true)` },
        ],
        api: [[".diode-icon-button", "class", "", "48 px across. Holds one <diode-icon>."], ["--quiet", "modifier", "", "Transparent, with a muted icon."], ["--small", "modifier", "", "40 px across. It still answers on 48 px."], ["aria-label", "attribute", "required", "What the button does."]],
        android: `DiodeIconButton(
  glyph: DiodeGlyph,
  label: String,
  onClick: () -> Unit,
  modifier: Modifier = Modifier,
  quiet: Boolean = false,
  small: Boolean = false,
  enabled: Boolean = true,
)`,
        rules: ["Always give it a name: the icon says nothing to a screen reader."],
      },
      {
        id: "glyph-button", name: "Glyph button", keywords: "choice tile dots menu", isNew: true,
        text: "A choice with its own drawing in dots. They go two to a row, in a sheet.",
        thumb: `<div class="diode-glyphs" style="width:100%"><button class="diode-glyph-button"><diode-dots text="☼"></diode-dots>Outside</button><button class="diode-glyph-button"><diode-dots text="⌂"></diode-dots>Home</button></div>`,
        examples: [{ html: `<div class="diode-glyphs">
  <button type="button" class="diode-glyph-button"><diode-dots text="☼" aria-hidden="true"></diode-dots>Outside</button>
  <button type="button" class="diode-glyph-button"><diode-dots text="⌂" aria-hidden="true"></diode-dots>At home</button>
</div>`,
          android: `Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
  GlyphButton("☼", "Outside", onOutside, Modifier.weight(1f))
  GlyphButton("⌂", "At home", onHome, Modifier.weight(1f))
}` }],
        api: [[".diode-glyphs", "class", "", "Two columns, for the group."], [".diode-glyph-button", "class", "", "On a <button>. Holds one <diode-dots>, then its text."]],
        android: `GlyphButton(glyph: String, text: String, onClick: () -> Unit, modifier: Modifier = Modifier)`,
        rules: ["Its text says what it does: hide the drawing from screen readers."],
      },
    ],
  },
  {
    name: "Choices",
    components: [
      {
        id: "segmented", name: "Segmented control", keywords: "radio toggle group picker",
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
        id: "rounds", name: "Round choice", keywords: "radio icon",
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
        id: "chip", name: "Chip", keywords: "tag pill filter badge",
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
        id: "switch", name: "Switch", keywords: "toggle on off",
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
        id: "checkbox", name: "Checkbox", keywords: "check tick todo",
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
        id: "field", name: "Text field", keywords: "input form text error validation",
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
        id: "textarea", name: "Text area", keywords: "multiline input form",
        text: "For a longer text. It grows with what is typed.",
        thumb: `<textarea class="diode-input">Bring the blue notebook.</textarea>`,
        examples: [{ html: `<div class="diode-field">
  <label for="notes">Notes</label>
  <textarea id="notes" class="diode-input" placeholder="What to remember"></textarea>
</div>`,
          android: `DiodeTextField("Notes", notes, onNotes, placeholder = "What to remember", lines = 3)` }],
        api: [[".diode-input", "class", "", "The same as a text field, on a <textarea>."], ["rows", "attribute", "2", "Its height before anything is typed, from 120 px up."]],
        android: `DiodeTextField(label, value, onValueChange, lines = 3)`,
        rules: ["A browser that cannot grow it shows a scroll bar instead."],
      },
      {
        id: "select", name: "Select", keywords: "dropdown menu combobox picker list",
        text: "Picks one in a longer list. A real select, so phones and the keyboard handle it as usual.",
        thumb: `<div class="diode-select" style="width:100%"><select><option>Paris</option></select><diode-icon name="chevron-down"></diode-icon></div>`,
        examples: [{ html: `<div class="diode-field">
  <label for="city">City</label>
  <div class="diode-select">
    <select id="city">
      <option>Lisbon</option>
      <option selected>Paris</option>
      <option>Seoul</option>
      <option>Tunis</option>
      <option>Vancouver</option>
    </select>
    <diode-icon name="chevron-down"></diode-icon>
  </div>
</div>`,
          android: `DiodeSelect("City", listOf("Lisbon", "Paris", "Seoul", "Tunis", "Vancouver"), selected, onSelect)` }],
        api: [[".diode-select", "class", "", "Wraps a <select> and its icon."]],
        android: `DiodeSelect(
  label: String,
  options: List<String>,
  selected: Int?,
  onSelect: (Int) -> Unit,
  modifier: Modifier = Modifier,
  placeholder: String = "",
)`,
        rules: ["Up to four short choices, a segmented control or chips show them all at once."],
      },
      {
        id: "slider", name: "Slider", keywords: "range volume",
        text: "Sets a value by feel, on a row of dots that light up to the thumb.",
        thumb: `<diode-slider style="width:100%"><input type="range" value="60"></diode-slider>`,
        examples: [
          { html: `<div class="diode-field">
  <label for="volume">Volume</label>
  <diode-slider><input type="range" id="volume" value="60"></diode-slider>
</div>
<p class="diode-support" id="volume-text">60%</p>`,
            run() {
              document.querySelector("#volume").addEventListener("input", (event) => {
                document.querySelector("#volume-text").textContent = `${event.target.value}%`;
              });
            },
            android: `DiodeSlider("Volume", volume, onVolume)
DiodeText("${"$"}{volume.toInt()}%", Diode.type.support)` },
          { title: "With steps", text: "min, max and step are those of the input.", html: `<diode-slider><input type="range" min="1" max="5" step="1" value="3" aria-label="Brightness"></diode-slider>`,
            android: `DiodeSlider("Brightness", brightness, onBrightness, range = 1f..5f, step = 1f)` },
          { title: "Disabled", html: `<diode-slider><input type="range" value="30" aria-label="Volume" disabled></diode-slider>`,
            android: `DiodeSlider("Volume", 30f, onVolume, enabled = false)` },
        ],
        api: [["<input type=\"range\">", "child", "", "Goes inside. It carries the value, the limits and the events."], ["draw()", "method", "", "Call it after setting the value from a script."]],
        android: `DiodeSlider(
  label: String,
  value: Float,
  onValueChange: (Float) -> Unit,
  modifier: Modifier = Modifier,
  range: ClosedFloatingPointRange<Float> = 0f..100f,
  step: Float = 1f,
  enabled: Boolean = true,
)`,
        rules: ["Always write the value beside it.", "For an exact number, use a stepper."],
      },
      {
        id: "stepper", name: "Stepper", keywords: "number quantity counter spinner",
        text: "A small number, one step at a time. It can also be typed.",
        thumb: `<diode-stepper><button class="diode-icon-button"><diode-icon name="minus"></diode-icon></button><input type="number" value="2"><button class="diode-icon-button"><diode-icon name="plus"></diode-icon></button></diode-stepper>`,
        examples: [
          { row: true, html: `<diode-stepper>
  <button type="button" class="diode-icon-button" aria-label="One less"><diode-icon name="minus"></diode-icon></button>
  <input type="number" min="1" max="8" value="2" aria-label="Guests">
  <button type="button" class="diode-icon-button" aria-label="One more"><diode-icon name="plus"></diode-icon></button>
</diode-stepper>`,
            android: `DiodeStepper("Guests", guests, onGuests, range = 1..8)` },
          { title: "In a row", html: `<div class="diode-list">
  <div class="diode-row">
    <span>Rounds</span>
    <diode-stepper>
      <button type="button" class="diode-icon-button" aria-label="One less"><diode-icon name="minus"></diode-icon></button>
      <input type="number" min="1" max="12" value="4" aria-label="Rounds">
      <button type="button" class="diode-icon-button" aria-label="One more"><diode-icon name="plus"></diode-icon></button>
    </diode-stepper>
  </div>
</div>`,
            android: `DiodeCard {
  DiodeStepperRow("Rounds", rounds, onRounds, range = 1..12)
}` },
        ],
        api: [["<input type=\"number\">", "child", "", "Between the two buttons. Its min, max and step apply."], ["input, change", "event", "", "Fired by the input, whether it was typed or stepped."], ["draw()", "method", "", "Call it after setting the value from a script."]],
        android: `DiodeStepper(
  label: String,
  value: Int,
  onValueChange: (Int) -> Unit,
  modifier: Modifier = Modifier,
  range: IntRange = 0..Int.MAX_VALUE,
  step: Int = 1,
)

DiodeStepperRow(label: String, value: Int, onValueChange: (Int) -> Unit, range: IntRange = 0..Int.MAX_VALUE, step: Int = 1)`,
      },
      {
        id: "calendar", name: "Dot calendar", keywords: "date picker datepicker month day", isNew: true,
        text: "A month, one dot per day. The chosen day is lit, today is red.",
        thumb: `<diode-calendar value="2026-12-22" marks="2026-12-03 2026-12-10 2026-12-17" style="width:270px"></diode-calendar>`,
        examples: [
          { width: 330, html: `<diode-calendar id="day" value="2026-12-22" marks="2026-12-03 2026-12-10 2026-12-17" marked="rehearsal"></diode-calendar>
<ul class="diode-legend">
  <li><i data-tone="dim"></i>Rehearsal</li>
  <li><i data-tone="signal"></i>Today</li>
</ul>
<p class="diode-support" id="day-text" role="status">2026-12-22</p>`,
            run() {
              document.querySelector("#day").addEventListener("change", (event) => {
                document.querySelector("#day-text").textContent = event.detail.value;
              });
            },
            android: `DiodeMonth(day, onPick = { day = it }, marks = rehearsals)
DotLegend(listOf(DotTone.Dim to "Rehearsal", DotTone.Signal to "Today"))` },
          { title: "How much each day weighs", text: "Three steps, from a little to a lot. The chosen day has a ring. On Android, the days can start and end on any date.", width: 330,
            html: `<diode-calendar month="2026-11" value="2026-11-12" shades="2026-11-01:unlit 2026-11-03:dim 2026-11-04:lit 2026-11-05:unlit 2026-11-07:lit 2026-11-08:dim 2026-11-10:unlit 2026-11-11:dim 2026-11-12:lit 2026-11-14:unlit 2026-11-15:dim 2026-11-17:dim 2026-11-21:lit 2026-11-24:unlit 2026-11-28:dim"></diode-calendar>
<ul class="diode-legend">
  <li><i data-tone="unlit"></i>Under 4 km</li>
  <li><i data-tone="dim"></i>Under 8 km</li>
  <li><i></i>8 km or more</li>
</ul>`,
            android: `DiodeCalendar(
  days = walks.map { CalendarDay("${"$"}{it.day}", it.spoken, tone = it.tone, now = it.isToday) },
  lead = 6,
  week = listOf("M", "T", "W", "T", "F", "S", "S"),
  selected = selected,
  onSelect = onSelect,
)` },
          { title: "With limits", text: "Days outside them cannot be chosen, and the arrows stop there.", width: 330,
            html: `<diode-calendar value="2026-12-22" min="2026-12-14" max="2027-01-15"></diode-calendar>`,
            android: `DiodeMonth(day, onPick, min = LocalDate.of(2026, 12, 14), max = LocalDate.of(2027, 1, 15))` },
          { title: "In another language", text: "The names of days and months follow the lang of the page, or of any parent. On Android, they follow the language of the app.", width: 330, web: true,
            html: `<div lang="fr">
  <diode-calendar month="2027-02" previous="Mois précédent" next="Mois suivant"></diode-calendar>
</div>` },
        ],
        api: [["value", "attribute", "\"\"", "The chosen day, as 2026-12-22."], ["month", "attribute", "that of the value, or today", "The month it shows, as 2026-12."], ["marks", "attribute", "\"\"", "Days that hold something, separated by spaces."], ["shades", "attribute", "\"\"", "How much days weigh, as 2026-12-22:dim, separated by spaces: unlit, dim or lit."], ["min, max", "attribute", "\"\"", "The first and last days that can be chosen."], ["start", "attribute", "1", "The first day of the week: 1 for Monday, 0 for Sunday."], ["previous, next", "attribute", "in English", "The spoken names of the two arrows."], ["marked", "attribute", "\"marked\"", "What a screen reader adds to a marked day."], ["change", "event", "", "Its detail holds { value }."]],
        android: `DiodeMonth(
  value: LocalDate?,
  onPick: (LocalDate) -> Unit,
  modifier: Modifier = Modifier,
  marks: Set<LocalDate> = emptySet(),
  min: LocalDate? = null,
  max: LocalDate? = null,
  today: LocalDate = LocalDate.now(),
)

DiodeCalendar(
  days: List<CalendarDay>,
  lead: Int,
  week: List<String>,
  selected: Int?,
  onSelect: (Int) -> Unit,
  modifier: Modifier = Modifier,
)
CalendarDay(label: String, description: String, tone: DotTone? = null, now: Boolean = false, enabled: Boolean = true)`,
        rules: ["Say what the marks stand for, near the calendar.", "The arrow keys move by a day or a week, Page Up and Page Down by a month."],
      },
      {
        id: "keypad", name: "Amount keypad", keywords: "money currency amount price",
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
        android: `AmountKeypad(onKey: (AmountKey) -> Unit, onClear: () -> Unit, modifier: Modifier = Modifier)`,
        rules: ["Amounts are whole cents: a floating point number loses some.", "A long press on the erase key clears everything."],
      },
    ],
  },
  {
    name: "Measures",
    components: [
      {
        id: "dot-text", name: "Dot text", keywords: "font matrix figure number label",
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
        id: "dot-grid", name: "Dot grid", keywords: "chart graph progress percentage waffle",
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
<ul class="diode-legend"><li><i></i>Left</li><li><i data-tone="unlit"></i>Used</li></ul>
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
        id: "dot-columns", name: "Dot columns", keywords: "chart graph bar histogram",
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
        id: "curve", name: "Dot curve", keywords: "chart graph line sparkline", isNew: true,
        text: "How something went: one column of dots per value, from the oldest to the latest.",
        thumb: `<diode-curve now values="2 3 3 5 6 5 7 8 7 5 4 5 6 8 9 8" style="width:210px"></diode-curve>`,
        examples: [
          { html: `<p class="diode-title">18°</p>
<diode-curve now values="9 8 8 7 7 8 10 12 14 16 17 19 20 21 21 20 19 18" label="From 9° at midnight to 21° at 2 pm, 18° now"></diode-curve>
<p class="diode-support">Since midnight, one column per hour</p>`,
            android: `DotCurve(temperatures, "From 9° at midnight to 21° at 2 pm, 18° now", now = true)` },
          { title: "When the values change", text: "The new curve arrives from left to right.", web: true, html: `<diode-curve id="pulse" max="10" values="2 4 3 6 8 7 5 6 9 7 4 3 5 6 8 6"></diode-curve>
<button type="button" class="diode-button" id="other">Another day</button>`,
            run() {
              const days = ["6 7 5 4 2 3 5 8 9 9 7 6 4 5 3 2", "2 4 3 6 8 7 5 6 9 7 4 3 5 6 8 6"];
              let day = 0;
              document.querySelector("#other").addEventListener("click", () => {
                document.querySelector("#pulse").values = days[day++ % 2];
              });
            } },
        ],
        api: [["values", "attribute", "\"\"", "Numbers separated by spaces, up to about 30."], ["now", "attribute", "", "Turns the last one red."], ["min", "attribute", "0", "The value at the bottom."], ["max", "attribute", "the highest", "The value at the top."], ["rows", "attribute", "9", "How many dots high."], ["label", "attribute", "the values", "What a screen reader says."]],
        android: `DotCurve(
  values: List<Float>,
  description: String,
  modifier: Modifier = Modifier,
  min: Float = 0f,
  max: Float? = null,
  rows: Int = 9,
  now: Boolean = false,
)`,
        rules: ["It shows a shape, not exact values: write the one that matters beside it.", "To pick a period, use dot columns."],
      },
      {
        id: "countdown", name: "Countdown", keywords: "timer clock time", isNew: true,
        text: "The time left, in large dots and on a grid. At zero, a wave of light crosses it.",
        thumb: `<diode-dots text="24:59" style="height:44px"></diode-dots>`,
        examples: [
          { html: `<diode-countdown id="focus" total="1500" left="925"></diode-countdown>
<button type="button" class="diode-button diode-button--primary" id="focus-run">Start</button>`,
            run() {
              const focus = document.querySelector("#focus");
              const button = document.querySelector("#focus-run");
              button.addEventListener("click", () => {
                focus.running = !focus.running;
                button.textContent = focus.running ? "Pause" : "Start";
              });
            },
            android: `DiodeCountdown(total = 1500, left = left, running = running, onTick = { left = it }, onEnd = { running = false })
DiodeButton(if (running) "Pause" else "Start", { running = !running }, emphasis = Emphasis.Primary)` },
          { title: "At zero", text: "Five seconds, to see the end.", web: true,
            html: `<diode-countdown id="short" total="5"></diode-countdown>
<button type="button" class="diode-button" id="short-run">Start</button>`,
            run() {
              const short = document.querySelector("#short");
              document.querySelector("#short-run").addEventListener("click", () => {
                short.left = short.total;
                short.running = true;
              });
            } },
        ],
        api: [["total", "attribute", "0", "The whole duration, in seconds."], ["left", "attribute", "the total", "What is left. Can be set at any time."], ["running", "attribute", "", "Present, it counts. Remove it to pause."], ["label", "attribute", "\"\"", "Spoken before the time left."], ["tick", "event", "", "Every second. Its detail holds { left }."], ["end", "event", "", "At zero."]],
        android: `DiodeCountdown(
  total: Int,
  left: Int,
  running: Boolean,
  onTick: (Int) -> Unit,
  modifier: Modifier = Modifier,
  label: String = "",
  onEnd: () -> Unit = {},
)`,
        rules: ["It follows the clock: a tab or an app left in the background stays right.", "Say in words what happens at zero."],
      },
      {
        id: "dial", name: "Dial", keywords: "gauge clock circle radial",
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
        id: "meter", name: "Meter", keywords: "progress bar",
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
        id: "value", name: "Changing value", keywords: "number date animate counter", isNew: true,
        text: "A figure or a date that may change while you look at it. The new one takes the old one's place.",
        thumb: `<diode-value class="diode-title" text="7:45"></diode-value>`,
        examples: [{ row: true, html: `<diode-value class="diode-title" id="wake" text="7:45"></diode-value>
<button type="button" class="diode-button" id="later">Later</button>`,
          run() {
            const wake = document.querySelector("#wake");
            document.querySelector("#later").addEventListener("click", () => { wake.text = wake.text === "7:45" ? "8:15" : "7:45"; });
          },
          android: `DiodeValue(wakeUp, Diode.type.title)` }],
        api: [["text", "attribute", "\"\"", "What it says. Set it again to change it."]],
        android: `DiodeValue(
  text: String,
  style: TextStyle = Diode.type.body,
  modifier: Modifier = Modifier,
  color: Color = Diode.colors.text,
  maxLines: Int = Int.MAX_VALUE,
  alignment: Alignment = Alignment.CenterStart,
  shrinks: Boolean = false,
)`,
        rules: ["For the figure of the screen, use dot text: only the dots that change are animated."],
      },
      {
        id: "fit", name: "Fitted figure", keywords: "shrink autosize text",
        text: "A figure on one line that gets smaller when it is too long, instead of being cut.",
        thumb: `<diode-fit class="diode-title" text="1,209,840 km" style="width:100%"></diode-fit>`,
        examples: [{ width: 200,
          html: `<diode-fit class="diode-title" text="42 km"></diode-fit>
<diode-fit class="diode-title" text="1,209,840.79 km"></diode-fit>`,
          android: `DiodeText("1,209,840.79 km", Diode.type.title, maxLines = 1, shrinks = true)` }],
        api: [["text", "attribute", "\"\"", "The figure."], ["class", "attribute", "", "Its size when it fits: diode-title or diode-display."]],
        android: `DiodeText(text: String, style: TextStyle, maxLines = 1, shrinks = true)`,
        rules: ["It never gets smaller than the support text."],
      },
    ],
  },
  {
    name: "Layout",
    components: [
      {
        id: "tiles", name: "Tiles", keywords: "card grid bento widget layout",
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
    <ul class="diode-legend">
      <li><i></i>Left</li>
      <li><i data-tone="signal"></i>Last hour</li>
      <li><i data-tone="unlit"></i>Used</li>
    </ul>
  </section>
</div>`,
            android: `TileGrid {
  Tile(TileSpan.Banner) {
    Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
      DotText("37%", maxPitch = 9.dp)
      DiodeText("about 9 hours left")
      DotGrid(parts, total = 100, description = "37% left")
      DotLegend(listOf(DotTone.Lit to "Left", DotTone.Signal to "Last hour", DotTone.Unlit to "Used"))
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
        id: "tabs", name: "Tabs", keywords: "navigation panel",
        text: "Several views in the same place. A dot marks the current one.",
        thumb: `<diode-tabs><div role="tablist"><button role="tab" aria-selected="true">Today</button><button role="tab">Week</button></div></diode-tabs>`,
        examples: [{ html: `<diode-tabs>
  <div role="tablist" aria-label="Alarms">
    <button type="button" role="tab" aria-selected="true">Today</button>
    <button type="button" role="tab">Week</button>
    <button type="button" role="tab">Off</button>
  </div>
  <div class="diode-list">
    <div class="diode-row"><span>Morning run</span><b>6:30</b></div>
    <div class="diode-row"><span>Work</span><b>7:45</b></div>
  </div>
  <div class="diode-list">
    <div class="diode-row"><span>Swimming</span><b>Thu 18:00</b></div>
  </div>
  <p class="diode-support">Every alarm is on.</p>
</diode-tabs>`,
          android: `DiodeTabs(listOf("Today", "Week", "Off"), tab, onTab) { shown ->
  when (shown) {
    0 -> DiodeCard {
      ValueRow("Morning run", "6:30", onClick = onRun)
      ValueRow("Work", "7:45", onClick = onWork)
    }
    1 -> DiodeCard { ValueRow("Swimming", "Thu 18:00", onClick = onSwim) }
    else -> DiodeText("Every alarm is on.", Diode.type.support)
  }
}` }],
        api: [["role=\"tablist\"", "child", "", "Comes first, and holds the buttons with role=\"tab\"."], ["the next children", "child", "", "One per tab, in the same order."], ["index", "property", "0", "The current tab. Can be set."], ["change", "event", "", "Its detail holds { index }."]],
        android: `DiodeTabs(
  tabs: List<String>,
  selected: Int,
  onSelect: (Int) -> Unit,
  modifier: Modifier = Modifier,
  content: ColumnScope.(Int) -> Unit,
)`,
        rules: ["Tabs change what is shown. To choose a value, use a segmented control."],
      },
      {
        id: "list", name: "List", keywords: "rows table settings group",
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
          { title: "Adding a row", text: "The last row of the group, in muted text.",
            html: `<div class="diode-list">
  <div class="diode-row"><span>Morning run</span><b>6:30</b></div>
  <button type="button" class="diode-row diode-row--add"><diode-icon name="plus"></diode-icon><span>Add an alarm</span></button>
</div>`,
            android: `DiodeCard {
  ValueRow("Morning run", "6:30", onClick = onRun)
  AddRow("Add an alarm", onAdd)
}` },
        ],
        api: [[".diode-list", "class", "", "The group: gaps and corners."], [".diode-row", "class", "", "On a <button>, <a>, <label> or <div>. A <b> holds the value."], ["--todo", "modifier", "", "The value steps back."], ["--add", "modifier", "", "The row that adds one, at the foot of the group."], [".diode-group", "class", "", "The header of the group."]],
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
        id: "sheet", name: "Sheet", keywords: "modal dialog drawer bottom popup",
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
        id: "steps", name: "Steps", keywords: "wizard form stepper flow", isNew: true,
        text: "The steps of a sheet, sliding from one to the next while its height follows.",
        thumb: `<button class="diode-button">Next step</button>`,
        examples: [{ html: `<diode-steps id="setup">
  <div class="diode-field">
    <label for="setup-name">Alarm name</label>
    <input id="setup-name" class="diode-input" placeholder="Morning run">
    <button type="button" class="diode-button" data-to="1">Next</button>
  </div>
  <div class="diode-list">
    <button type="button" class="diode-row" data-to="0"><span>Every day</span></button>
    <button type="button" class="diode-row" data-to="0"><span>Only once</span></button>
  </div>
</diode-steps>`,
          run() {
            const setup = document.querySelector("#setup");
            setup.addEventListener("click", ({ target }) => {
              const button = target.closest("[data-to]");
              if (button) setup.index = button.dataset.to;
            });
          },
          android: `DiodeSteps(step, key = { it }, depth = { it }) { shown ->
  when (shown) {
    0 -> {
      DiodeTextField("Alarm name", name, onName, placeholder = "Morning run")
      DiodeButton("Next", { step = 1 })
    }
    else -> DiodeCard {
      ValueRow("Every day", "", onClick = { step = 0 })
      ValueRow("Only once", "", onClick = { step = 0 })
    }
  }
}` }],
        api: [["children", "child", "", "One per step, in order."], ["index", "attribute", "0", "The step it shows. Set it to slide to another."]],
        android: `DiodeSteps(step: T, key: (T) -> Any?, depth: (T) -> Int, content: ColumnScope.(T) -> Unit)`,
        rules: ["Going forward comes from the right, going back comes from the left.", "Three steps at most: beyond that, it is a screen."],
      },
      {
        id: "undo-bar", name: "Undo bar", keywords: "snackbar notification",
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
        id: "toast", name: "Toast", keywords: "snackbar notification alert message",
        text: "Says briefly what just happened, from one line of script. It looks like the undo bar, and handles its own time.",
        thumb: `<div class="diode-undo diode-glass" style="position:static;width:100%"><span>Alarm saved</span></div>`,
        examples: [
          { row: true, html: `<button type="button" class="diode-button" id="show">Save</button>`,
            imports: `import { toast } from "@petouha/diode";`,
            run() {
              document.querySelector("#show").addEventListener("click", () => toast("Alarm saved"));
            },
            android: `val toast = rememberToast()

DiodeScaffold(overlay = { DiodeToast(toast) }) {
  DiodeButton("Save", { toast.show("Alarm saved") })
}` },
          { title: "With an action", row: true, html: `<button type="button" class="diode-button diode-button--danger" id="remove">Remove</button>`,
            imports: `import { toast } from "@petouha/diode";`,
            run() {
              document.querySelector("#remove").addEventListener("click", () => {
                toast("Morning run removed", {
                  action: "Undo",
                  onAction: () => toast("Morning run is back"),
                });
              });
            },
            android: `toast.show("Morning run removed", action = "Undo") { toast.show("Morning run is back") }` },
        ],
        api: [["toast(message, options)", "function", "", "Shows it, in place of the previous one. Returns a function that hides it."], ["action", "option", "\"\"", "The label of a button."], ["onAction", "option", "", "What that button does."], ["seconds", "option", "5", "How long it stays. It waits while the pointer or the focus is on it."]],
        android: `rememberToast(): ToastState
ToastState.show(text: String, action: String? = null, seconds: Int = 5, onAction: () -> Unit = {}): () -> Unit
ToastState.hide()

// In the overlay of a DiodeScaffold
DiodeToast(state: ToastState)`,
        rules: ["Never for an error that needs an answer: it leaves by itself.", "One at a time."],
      },
      {
        id: "floating-bar", name: "Floating bar", keywords: "navigation navbar tab bar fab menu",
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
      {
        id: "bottom-bar", name: "Bottom bar", keywords: "footer action sticky", isNew: true,
        text: "For a screen that expects a single action: it is spelled out, on glass, under the thumb.",
        thumb: `<div class="diode-bottom-bar diode-glass" style="position:static;width:100%"><button class="diode-button diode-button--primary">Save</button></div>`,
        examples: [{ stage: 180, html: `<div class="diode-bottom-bar diode-glass">
  <button type="button" class="diode-button diode-button--primary">Save the alarm</button>
</div>`,
          android: `DiodeScaffold(bottomBar = {
  DiodeBottomBar { DiodeButton("Save the alarm", onSave, Modifier.fillMaxWidth(), Emphasis.Primary) }
}) { … }` }],
        api: [[".diode-bottom-bar", "class", "", "Fixed at the bottom. Holds one button, which takes its width."], [".diode-glass", "class", "", "The frosted background, for what floats above scrolling content."]],
        android: `DiodeBottomBar(content: () -> Unit)`,
        rules: ["People browse the screen? Use the floating bar."],
      },
    ],
  },
];
