import { closeOnBackdrop, closeOnPull } from "./lib/diode.js";
import { digits, format, withSymbol } from "./lib/money.js";
import { tokens } from "./lib/tokens.js";
import { clock } from "./screens/screen.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ---- one panel at the top of the page, four uses ----
// Each use only says what the parts show: the panel itself never changes.
const USES = {
  battery: {
    start: { charge: 37, lastHour: 4 },
    actions: [
      ["Use 5%", (s) => ({ charge: Math.max(0, s.charge - 5), lastHour: Math.min(5, s.charge) })],
      ["Charge 20%", (s) => ({ charge: Math.min(100, s.charge + 20), lastHour: 0 })],
    ],
    show({ charge, lastHour }) {
      const hours = Math.round(charge / 4);
      return {
        figure: `${charge}%`,
        note: charge ? `about ${hours} hours left` : "time to charge",
        grid: { total: 100, unlit: 100 - charge - lastHour, signal: lastHour },
        legend: [["", "Left"], ["signal", "Last hour"], ["unlit", "Used"]],
        dial: { value: 25 - hours, total: 25, figure: String(hours), text: "hrs", label: `${hours} hours left` },
        tile: ["Screen", "3 h 12", "since the last charge"],
      };
    },
  },
  timer: {
    start: { elapsed: 575 },
    run: "Start",
    ticks: ({ elapsed }) => (elapsed < 1500 ? { elapsed: elapsed + 1 } : null),
    actions: [["Skip a minute", ({ elapsed }) => ({ elapsed: Math.min(1500, elapsed + 60) })]],
    show({ elapsed }) {
      const left = 1500 - elapsed;
      return {
        figure: clock(left),
        note: "left out of 25 minutes",
        grid: { total: 1500, unlit: elapsed, signal: left ? 1 : 0 },
        legend: [["", "Left"], ["signal", "Now"], ["unlit", "Gone"]],
        dial: { value: elapsed % 60, total: 60, figure: String(left % 60), text: "sec", label: `${left % 60} seconds` },
        tile: ["Next", "5 min", "Break"],
      };
    },
  },
  player: {
    start: { position: 108 },
    run: "Play",
    ticks: ({ position }) => (position < 192 ? { position: position + 1 } : null),
    actions: [["Skip 10 seconds", ({ position }) => ({ position: Math.min(192, position + 10) })]],
    show({ position }) {
      return {
        figure: clock(position),
        note: "Low Tide, out of 3:12",
        grid: { total: 192, unlit: 192 - position, signal: Math.min(1, position) },
        legend: [["", "Played"], ["signal", "Now"], ["unlit", "Left"]],
        dial: { value: 4, total: 11, text: "of 11", label: "Track 4 of 11" },
        tile: ["Volume", "60%", "Headphones"],
      };
    },
  },
  budget: {
    start: { spent: 129965, latest: 1875 },
    actions: [["Coffee", 340], ["Groceries", 2760], ["Dinner", 5200]].map(([name, cents]) => [
      `${name}, ${format(cents)}`,
      ({ spent, latest }) => ({ spent: spent + latest, latest: cents }),
    ]),
    show({ spent, latest }) {
      const left = 240000 - 26500 - spent - latest;
      const over = left < 0;
      return {
        figure: digits(Math.abs(left)),
        note: `${over ? "over the budget of" : "left out of"} ${format(240000)}`,
        grid: { total: 240000, unlit: spent, signal: latest, dim: 26500 },
        legend: [["", "Free"], ["dim", "Reserved"], ["signal", "Last added"], ["unlit", "Spent"]],
        dial: { value: 22, total: 31, text: "Dec", label: "December 22" },
        tile: ["Savings", "$1,540", "+ $180 this month"],
        over,
      };
    },
  },
};
let use = USES.battery;
let state = use.start;
let ticking = 0;

function drawUse() {
  const { figure, note, grid, legend, dial, tile, over = false } = use.show(state);
  $("#figure").text = figure;
  $("#figure").classList.toggle("diode-over", over);
  $("#note").textContent = note;
  $("#banner").classList.toggle("diode-tile--now", ticking > 0);
  Object.assign($("#grid"), { dim: 0, label: `${figure} ${note}`, ...grid });
  $("#legend").style.display = over ? "none" : "";
  $("#legend").innerHTML = legend.map(([tone, name]) => `<li><i data-tone="${tone}"></i>${name}</li>`).join("");
  Object.assign($("#hero-dial"), { figure: null, ...dial });
  [$("#tile-label").text, $("#tile-value").text, $("#tile-note").textContent] = tile;
}

function run(on) {
  clearInterval(ticking);
  ticking = on
    ? setInterval(() => {
        const next = use.ticks(state);
        if (!next) return run(false);
        state = next;
        drawUse();
      }, 1000)
    : 0;
  const button = $("[data-run]");
  if (button) button.textContent = ticking ? "Pause" : use.run;
  drawUse();
}

function choose(name) {
  use = USES[name];
  state = use.start;
  $("#actions").innerHTML =
    (use.ticks ? '<button type="button" class="diode-button" data-run></button>' : "") +
    use.actions.map(([label], i) => `<button type="button" class="diode-button" data-action="${i}">${label}</button>`).join("") +
    '<button type="button" class="diode-button diode-button--quiet" data-reset>Start over</button>';
  run(false);
}
$("#uses").addEventListener("change", ({ target }) => choose(target.value));
$("#actions").addEventListener("click", ({ target }) => {
  const { dataset } = target.closest("button") ?? {};
  if (!dataset) return;
  if ("run" in dataset) return run(!ticking);
  state = "reset" in dataset ? use.start : use.actions[dataset.action][1](state);
  drawUse();
});
// The browser may have kept another choice from the last visit.
choose($("#uses :checked").value);

// ---- code samples ----
const CODE = {
  install: {
    Web: `npm install github:Petouha/diode

import "@petouha/diode/fonts.css";
import "@petouha/diode/diode.css";
import "@petouha/diode";

<html class="diode">`,
    Android: `// settings.gradle.kts, with this repository
// cloned as "diode" next to your project
dependencyResolutionManagement {
  versionCatalogs {
    create("libs") {
      from(files("../diode/gradle/libs.versions.toml"))
    }
  }
}
include(":design")
project(":design").projectDir = file("../diode/design")

// your app's build.gradle.kts
implementation(project(":design"))`,
  },
  tiles: {
    Web: `<div class="diode-tiles">
  <div class="diode-tile diode-tile--square diode-tile--now">
    <diode-dots text="Outside"></diode-dots>
    <div>
      <p class="diode-title">18°</p>
      <p class="diode-support">Light rain</p>
    </div>
  </div>
  <div class="diode-tile diode-tile--dial">
    <diode-dial value="22" total="31" text="Dec"></diode-dial>
  </div>
  <button class="diode-tile diode-tile--round diode-tile--primary" aria-label="Add">
    <diode-icon name="plus"></diode-icon>
  </button>
</div>`,
    Android: `TileGrid {
  FigureTile("Outside", "18°", "Light rain", now = true)
  Tile(TileSpan.Square, shape = DiodeShapes.round) {
    Dial(22, 31, "Dec", "December 22")
  }
  RoundTile(DiodeGlyph.Plus, "Add", RoundTone.Filled, onClick)
}`,
  },
  lists: {
    Web: `<section class="diode-list">
  <div class="diode-group">
    <div><span>Photos</span><span>48 GB</span></div>
    <diode-meter progress="0.75"></diode-meter>
    <p class="diode-support">16 GB left of 64 GB</p>
  </div>
  <button class="diode-row">
    <span>Holidays</span><b>31 GB</b>
  </button>
</section>`,
    Android: `DiodeCard {
  GroupHeader("Photos", "48 GB",
    note = "16 GB left of 64 GB",
    progress = 0.75f, onClick = onOpen)
  ValueRow("Holidays", "31 GB", onClick = onOpen)
  ValueRow("Shared with me", "Not counted yet",
    muted = true, onClick = onOpen)
}`,
  },
  buttons: {
    Web: `<button class="diode-button diode-button--primary">
  Start the timer
</button>
<button class="diode-button">New alarm</button>
<button class="diode-button diode-button--danger">
  Remove
</button>`,
    Android: `DiodeButton("Start the timer", onClick,
  emphasis = Emphasis.Primary)
DiodeButton("New alarm", onClick)
DiodeDangerButton("Remove", onClick)`,
  },
  choices: {
    Web: `<fieldset class="diode-segmented">
  <label><input type="radio" name="p">Week</label>
  <label><input type="radio" name="p" checked>Month</label>
</fieldset>

<label class="diode-row">
  <span>Repeat on weekdays</span>
  <input type="checkbox" role="switch"
    class="diode-switch">
</label>`,
    Android: `SegmentedControl(listOf("Week", "Month"),
  selected, onSelect)
RoundChoice(options, selected, onSelect)
DiodeSwitchRow("Repeat on weekdays", on, onChange)`,
  },
  keypad: {
    Web: `import "@petouha/diode/money.css";
import "@petouha/diode/money";

<diode-keypad value="42.5"></diode-keypad>

keypad.addEventListener("input", (event) => {
  const { value, cents } = event.detail;
});`,
    Android: `// implementation(project(":money"))
import com.petouha.diode.money.*

AmountKeypad(
  onKey = { typed = typeAmount(typed, it) },
  onClear = { typed = "" },
)`,
  },
  inputs: {
    Web: `<div class="diode-field">
  <label for="name">Alarm name</label>
  <input id="name" class="diode-input"
    aria-invalid="true">
  <p class="diode-error">Give the alarm a name.</p>
</div>

<label class="diode-chip">
  <input type="radio" name="room">Bedroom
</label>`,
    Android: `DiodeTextField("Alarm name", name, onChange,
  error = "Give the alarm a name.")
DiodeChip("Bedroom", selected, onClick)
DiodeCheckRow("Passport", checked, onChange)`,
  },
  grid: {
    Web: `<!-- any unit, as long as it is the same -->
<diode-grid total="128" unlit="71" signal="3" dim="14"
  label="40 GB free out of 128"></diode-grid>

<ul class="diode-legend">
  <li><i></i>Free</li>
  <li><i data-tone="dim"></i>System</li>
  <li><i data-tone="signal"></i>Downloading</li>
  <li><i data-tone="unlit"></i>Used</li>
</ul>`,
    Android: `DotGrid(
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
))`,
  },
  fit: {
    Web: `<diode-fit class="diode-title"
  text="1,209,840.79 km"></diode-fit>`,
    Android: `FigureTile("Orbit", "1,209,840.79 km",
  "since the launch, on December 2")

// anywhere else
DiodeText(figure, Diode.type.title,
  maxLines = 1, shrinks = true)`,
  },
  columns: {
    Web: `<fieldset class="diode-columns" aria-label="Month">
  <label>
    <input type="radio" name="month"
      aria-label="November 2026, 11 GB, over the limit">
    <diode-column share="0.92" label="Nov" over></diode-column>
  </label>
  <label>
    <input type="radio" name="month" checked
      aria-label="December 2026, 7 GB">
    <diode-column share="0.58" label="Dec"></diode-column>
  </label>
</fieldset>`,
    Android: `DotColumns(
  columns = listOf(
    DotColumn("Nov", 0.92f,
      "November 2026, 11 GB, over the limit", over = true),
    DotColumn("Dec", 0.58f, "December 2026, 7 GB"),
  ),
  selected = selected,
  onSelect = onSelect,
)`,
  },
  sheet: {
    Web: `<dialog class="diode-sheet" id="sheet">
  <header>
    <span>Morning run</span>
    <button class="diode-icon-button" aria-label="Close">
      <diode-icon name="close"></diode-icon>
    </button>
  </header>
</dialog>
<div class="diode-undo diode-glass" role="status">
  <span>Morning run removed</span>
  <button>Undo</button>
</div>

import { closeOnBackdrop, closeOnPull } from "@petouha/diode";
closeOnBackdrop(sheet);
closeOnPull(sheet);
sheet.showModal();`,
    Android: `DiodeSheet(visible, "Morning run", onDismiss) {
  DiodeDangerButton("Remove the alarm", onRemove)
}
UndoBar(visible, "Morning run removed", "Undo", onUndo)

// without an action, it only says why
UndoBar(visible, "Keep at least one alarm.", null) {}`,
  },
  dial: {
    Web: `<diode-dial value="35" total="60" text="sec"></diode-dial>
<diode-meter progress="0.75"></diode-meter>`,
    Android: `Dial(35, 60, "sec", "35 seconds")
SegmentMeter(progress = 0.75f)`,
  },
};

// Choosing a platform chooses it for every sample.
function showCode(platform) {
  for (const block of $$("[data-code]")) {
    const name = block.dataset.code;
    if (!block.childElementCount) {
      block.innerHTML = `<div><fieldset class="diode-segmented" aria-label="Platform">${["Web", "Android"]
        .map((p) => `<label><input type="radio" name="code-${name}" value="${p}">${p}</label>`)
        .join("")}</fieldset><button type="button">Copy</button></div><pre tabindex="0"><code></code></pre>`;
      $("fieldset", block).addEventListener("change", (event) => showCode(event.target.value));
      $("button", block).addEventListener("click", async ({ currentTarget }) => {
        try {
          await navigator.clipboard.writeText($("code", block).textContent);
          currentTarget.textContent = "Copied";
        } catch {
          currentTarget.textContent = "Copy refused";
        }
        setTimeout(() => { currentTarget.textContent = "Copy"; }, 1600);
      });
    }
    $(`input[value="${platform}"]`, block).checked = true;
    $("code", block).textContent = CODE[name][platform];
  }
}
showCode("Web");

// ---- demos ----
$("#pad").addEventListener("input", (event) => { $("#pad-text").textContent = withSymbol(event.detail.value || "0"); });
$("#silent").addEventListener("click", ({ currentTarget }) => {
  const on = currentTarget.classList.toggle("diode-tile--signal");
  currentTarget.setAttribute("aria-pressed", on);
});
$("#alarm").addEventListener("input", ({ target }) => {
  const missing = !target.value.trim();
  target.setAttribute("aria-invalid", missing);
  $("#alarm-error").hidden = !missing;
});
$("#step").addEventListener("input", ({ target }) => { $("#dial").value = target.value; });
function drawRange() {
  const used = Number($("#used").value);
  $("#range-text").textContent = used > 128 ? `${used - 128} GB too many` : `${used} GB used, ${128 - used} GB free`;
  Object.assign($("#range-grid"), { unlit: used, label: $("#range-text").textContent });
}
$("#used").addEventListener("input", drawRange);
drawRange();

// Mobile data, month by month, with a limit of 10 GB.
const DATA_LIMIT = 10;
const MONTHS = [
  ["October", 2025, 6], ["November", 2025, 5], ["December", 2025, 9], ["January", 2026, 4], ["February", 2026, 5],
  ["March", 2026, 7], ["April", 2026, 6], ["May", 2026, 8], ["June", 2026, 6], ["July", 2026, 12], ["August", 2026, 10],
  ["September", 2026, 3], ["October", 2026, 6], ["November", 2026, 11], ["December", 2026, 7],
];
const highest = Math.max(...MONTHS.map(([, , used]) => used));
$("#months").innerHTML = MONTHS.map(([name, year, used], i) => {
  const over = used > DATA_LIMIT;
  const caption = i === 0 || MONTHS[i - 1][1] !== year ? year : "";
  return `<label><input type="radio" name="month" value="${i}" ${i === MONTHS.length - 1 ? "checked" : ""} aria-label="${name} ${year}, ${used} GB${over ? ", over the limit" : ""}"><diode-column share="${used / highest}" label="${name.slice(0, 3)}" caption="${caption}" ${over ? "over" : ""}></diode-column></label>`;
}).join("");
function drawMonth() {
  const [name, year, used] = MONTHS[$("#months :checked").value];
  const over = used - DATA_LIMIT;
  $("#month-figure").text = `${used} GB`;
  $("#month-figure").classList.toggle("diode-over", over > 0);
  $("#month-note").textContent = over > 0 ? `${over} GB over the limit in ${name} ${year}` : `of mobile data in ${name} ${year}, out of ${DATA_LIMIT}`;
}
$("#months").addEventListener("change", drawMonth);
drawMonth();

const ALARMS = [["Morning run", "6:30"], ["Work", "7:45"], ["Medication", "21:00"]];
let alarms = ALARMS;
let opened = null;
let hiding = 0;
function drawAlarms() {
  $("#alarms").innerHTML = alarms.map(([name, time], i) => `<button type="button" class="diode-row" data-alarm="${i}"><span>${name}</span><b>${time}</b></button>`).join("");
}
/** `undo`: what puts things back. Without it, the bar only says why nothing happened. */
function say(text, undo) {
  clearTimeout(hiding);
  $("#undo span").textContent = text;
  $("#undo button").hidden = !undo;
  $("#undo button").onclick = () => { undo(); drawAlarms(); $("#undo").hidden = true; };
  $("#undo").hidden = false;
  hiding = setTimeout(() => { $("#undo").hidden = true; }, 6000);
}
closeOnBackdrop($("#alarm-sheet"));
closeOnPull($("#alarm-sheet"));
$("#alarm-close").addEventListener("click", () => $("#alarm-sheet").close());
$("#alarms").addEventListener("click", ({ target }) => {
  const row = target.closest("[data-alarm]");
  if (!row) return;
  opened = alarms[row.dataset.alarm];
  [$("#alarm-title").textContent, $("#alarm-time").textContent] = opened;
  $("#undo").hidden = true;
  $("#alarm-sheet").showModal();
});
$("#alarm-remove").addEventListener("click", () => {
  $("#alarm-sheet").close();
  if (alarms.length === 1) return say("Keep at least one alarm.");
  const before = alarms;
  alarms = alarms.filter((alarm) => alarm !== opened);
  drawAlarms();
  say(`${opened[0]} removed`, () => { alarms = before; });
});
$("#alarms-reset").addEventListener("click", () => { alarms = ALARMS; $("#undo").hidden = true; drawAlarms(); });
drawAlarms();

const SCREENS = {
  battery: "Turn on the power saver: the dial and the text follow. There is no main action here, so no red button.",
  timer: "Start it: a dot goes out every 15 seconds, and the dial counts them one by one.",
  player: "The same grid, read the other way round: here, the lit dots are what has already played.",
  budget: "Add an expense, open a row to remove it, then undo. The sheet is the browser's own <dialog>.",
};
function showScreen(name) {
  if (!$("#screen").src.endsWith(`${name}.html`)) $("#screen").src = `screens/${name}.html`;
  $("#screen").title = `${name} screen you can use`;
  $("#screen-text").textContent = SCREENS[name];
}
$("#screens").addEventListener("change", ({ target }) => showScreen(target.value));
showScreen($("#screens :checked").value);

// ---- tokens ----
const luminance = (hex) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const inkOn = (hex) => (hex.length > 7 ? "var(--diode-text)" : luminance(hex) > 0.18 ? "#000" : "#fff");
$("#swatches").innerHTML = Object.entries(tokens.color)
  .map(([name, color]) => {
    const halves = ["dark", "light"]
      .map((theme) => `<button type="button" data-hex="${color[theme]}" aria-label="Copy ${name}, ${theme} theme, ${color[theme]}" style="background:${color[theme]};color:${inkOn(color[theme])}">${color[theme]}</button>`)
      .join("");
    return `<div><div class="pair">${halves}</div><h3>${name}</h3><p class="diode-support">${escape(color.description)}</p></div>`;
  })
  .join("");
$("#swatches").addEventListener("click", async ({ target }) => {
  const hex = target.closest("[data-hex]")?.dataset.hex;
  if (!hex) return;
  try {
    await navigator.clipboard.writeText(hex);
    $("#copied").textContent = `${hex} copied`;
  } catch {
    $("#copied").textContent = `The browser refused to copy: ${hex}`;
  }
});
const SAMPLE = { display: "18°", title: "Battery", heading: "Photos", body: "Power saver", support: "16 GB left of 64 GB", mono: "New alarm" };
$("#types").innerHTML = Object.entries(tokens.type)
  .map(([name, t]) => `<div><p class="diode-${name}">${SAMPLE[name]}</p><p class="diode-support">${name}, ${t.size}/${t.line}, weight ${t.weight}. ${escape(t.description)}</p></div>`)
  .join("");

$("#rules").innerHTML = [
  ["Two voices, two roles", "Geist to read. Dots for the figure of the screen, and for small labels."],
  ["Only one large figure in dots", "The one the screen exists for. Elsewhere, dots stay small and never make a sentence."],
  ["One tile, one idea", "If it shows two, it is two tiles."],
  ["Red means “now”", "The current moment, the latest change, going over, a mode that is on, and the floating button."],
  ["One filled button per context", "The screen or the sheet. A tile is not a context."],
  ["Hierarchy comes from grays", "100%, then 60%. Not from bold, not from color."],
  ["No lines, no shadows", "Gaps separate rows, tone separates layers."],
  ["Glass floats", "Only above scrolling content. Everything else is opaque."],
  ["Removing can be undone", "No confirmation: the row goes away, and you can undo."],
].map(([title, text]) => `<div><h3>${title}</h3><p>${text}</p></div>`).join("");

// ---- theme, also passed on to the demo screen ----
const root = document.documentElement;
const theme = () => (root.dataset.theme === "light" ? "light" : "dark");
function syncTheme() {
  if (!root.dataset.theme) root.dataset.theme = "dark";
  $("#theme").textContent = theme() === "light" ? "Dark theme" : "Light theme";
  $("#screen").contentWindow?.postMessage({ theme: theme() }, "*");
}
$("#theme").addEventListener("click", () => { root.dataset.theme = theme() === "light" ? "dark" : "light"; });
new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
addEventListener("message", ({ data }) => { if (data === "ready") syncTheme(); });
syncTheme();
