import { digits, format, withSymbol } from "./lib/diode.js";
import { tokens } from "./lib/tokens.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ---- budget at the top of the page ----
const TOTAL = 240000;
const RESERVED = 26500;
const START = { spent: 129965, latest: 1875 };
let budget = { ...START };

function drawBudget() {
  const left = TOTAL - RESERVED - budget.spent - budget.latest;
  const over = left < 0;
  $("#left").text = digits(Math.abs(left));
  $("#left").classList.toggle("diode-over", over);
  $("#left-label").textContent = (over ? "over the budget of " : "left out of ") + format(TOTAL);
  $("#budget").classList.toggle("diode-tile--now", !over);
  $("#legend").style.display = over ? "none" : "";
  Object.assign($("#grid"), budget);
}
$("#quick").innerHTML =
  [["Coffee", 340], ["Groceries", 2760], ["Dinner", 5200]]
    .map(([name, cents]) => `<button type="button" class="diode-button" data-cents="${cents}">${name}, ${format(cents)}</button>`)
    .join("") + '<button type="button" class="diode-button diode-button--quiet" data-reset>Start over</button>';
$("#quick").addEventListener("click", ({ target }) => {
  const button = target.closest("button");
  if (!button) return;
  budget = "reset" in button.dataset ? { ...START } : { spent: budget.spent + budget.latest, latest: Number(button.dataset.cents) };
  drawBudget();
});
drawBudget();

// ---- code samples ----
const CODE = {
  install: {
    Web: `npm install github:Petouha/diode-public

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
    <diode-dots text="Today"></diode-dots>
    <div>
      <p class="diode-title">$18.75</p>
      <p class="diode-support">Groceries</p>
    </div>
  </div>
  <div class="diode-tile diode-tile--dial">
    <diode-dial day="22" days="31" text="Dec"></diode-dial>
  </div>
  <button class="diode-tile diode-tile--round diode-tile--primary" aria-label="Add">
    <diode-icon name="plus"></diode-icon>
  </button>
</div>`,
    Android: `TileGrid {
  FigureTile("Today", "$18.75", "Groceries", now = true)
  Tile(TileSpan.Square, shape = DiodeShapes.round) {
    MonthDial(22, 31, "Dec", "December 22")
  }
  RoundTile(DiodeGlyph.Plus, "Add", RoundTone.Filled, onClick)
}`,
  },
  lists: {
    Web: `<section class="diode-list">
  <div class="diode-group">
    <div><span>Bills</span><span>$935</span></div>
    <diode-meter used="93500" limit="120000"></diode-meter>
    <p class="diode-support">$265 left of $1,200</p>
  </div>
  <button class="diode-row">
    <span>Rent</span><b>$850</b>
  </button>
</section>`,
    Android: `DiodeCard {
  GroupHeader("Bills", used = 935_00,
    limit = 1_200_00, onClick = onOpen)
  LineRow("Rent", 850_00, onOpen)
  LineRow("Gifts", null, onOpen)
}`,
  },
  buttons: {
    Web: `<button class="diode-button diode-button--primary">
  Add an expense
</button>
<button class="diode-button">New group</button>
<button class="diode-button diode-button--danger">
  Remove
</button>`,
    Android: `DiodeButton("Add an expense", onClick,
  emphasis = Emphasis.Primary)
DiodeButton("New group", onClick)
DiodeDangerButton("Remove", onClick)`,
  },
  choices: {
    Web: `<fieldset class="diode-segmented">
  <label><input type="radio" name="p">Week</label>
  <label><input type="radio" name="p" checked>Month</label>
</fieldset>

<label class="diode-row">
  <span>Repeats every month</span>
  <input type="checkbox" role="switch"
    class="diode-switch">
</label>`,
    Android: `SegmentedControl(listOf("Week", "Month"),
  selected, onSelect)
RoundChoice(options, selected, onSelect)
DiodeSwitchRow("Repeats every month", on, onChange)`,
  },
  keypad: {
    Web: `<diode-keypad value="42.5"></diode-keypad>

keypad.addEventListener("input", (event) => {
  const { value, cents } = event.detail;
});`,
    Android: `AmountKeypad(
  onKey = { typed = typeAmount(typed, it) },
  onClear = { typed = "" },
)`,
  },
  inputs: {
    Web: `<div class="diode-field">
  <label for="name">Group name</label>
  <input id="name" class="diode-input"
    aria-invalid="true">
  <p class="diode-error">Give the group a name.</p>
</div>

<label class="diode-chip">
  <input type="radio" name="line">Groceries
</label>`,
    Android: `DiodeTextField("Group name", name, onChange,
  error = "Give the group a name.")
DiodeChip("Groceries", selected, onClick)
DiodeCheckRow("Rent", checked, onChange)`,
  },
  grid: {
    Web: `<!-- amounts in cents -->
<diode-grid total="240000" spent="129965"
  latest="1875" reserved="26500"></diode-grid>`,
    Android: `DotGrid(
  parts = listOf(
    DotPart(DotTone.Spent, 1_299_65),
    DotPart(DotTone.Latest, 18_75),
    DotPart(DotTone.Reserved, 265_00),
  ),
  total = 2_400_00,
  description = "$1,318.40 spent",
)`,
  },
  dial: {
    Web: `<diode-dial day="22" days="31" text="Dec"></diode-dial>
<diode-meter used="93500" limit="120000"></diode-meter>`,
    Android: `MonthDial(22, 31, "Dec", "December 22")
SegmentMeter(used = 935_00, limit = 1_200_00)`,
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
$("#pause").addEventListener("click", ({ currentTarget }) => {
  const on = currentTarget.classList.toggle("diode-tile--signal");
  currentTarget.setAttribute("aria-pressed", on);
});
$("#group").addEventListener("input", ({ target }) => {
  const missing = !target.value.trim();
  target.setAttribute("aria-invalid", missing);
  $("#group-error").hidden = !missing;
});
$("#day").addEventListener("input", ({ target }) => { $("#dial").day = target.value; });
function drawRange() {
  const cents = Number($("#spent").value) * 100;
  $("#range-grid").spent = cents;
  $("#range-text").textContent =
    cents > TOTAL ? `${format(cents - TOTAL)} over` : `${format(cents)} spent, ${format(TOTAL - cents)} free`;
}
$("#spent").addEventListener("input", drawRange);
drawRange();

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
const SAMPLE = { display: "$1,540", title: "December", heading: "Daily life", body: "Add an expense", support: "$265 left of $1,200", mono: "Add an expense" };
$("#types").innerHTML = Object.entries(tokens.type)
  .map(([name, t]) => `<div><p class="diode-${name}">${SAMPLE[name]}</p><p class="diode-support">${name}, ${t.size}/${t.line}, weight ${t.weight}. ${escape(t.description)}</p></div>`)
  .join("");

$("#rules").innerHTML = [
  ["Two voices, two roles", "Geist to read. Dots for what is left to spend, and for small labels."],
  ["Only one large figure in dots", "What is left to spend. Elsewhere, dots stay small and never make a sentence."],
  ["One tile, one idea", "If it shows two, it is two tiles."],
  ["Red means “now”", "Today, the last expense, going over, a mode that is on, and the floating +."],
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
