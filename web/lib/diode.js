import { DiodeElement } from "./element.js";
import { dotGlyphs } from "./tokens.js";

const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function dotsSvg(text, attributes = "") {
  let x = 0;
  let circles = "";
  for (const char of String(text).toUpperCase()) {
    const rows = dotGlyphs[/\s/.test(char) ? " " : char] ?? dotGlyphs[" "];
    // An accent sticks out above the line, a cedilla below it.
    const lift = rows.length > 7 && char !== "Ç" ? 2 : 0;
    rows.forEach((row, y) => {
      [...row].forEach((cell, i) => {
        if (cell === "#") circles += `<circle cx="${x + i + 0.5}" cy="${y - lift + 0.5}" r=".47"/>`;
      });
    });
    x += rows[0].length + 1;
  }
  return `<svg ${attributes} viewBox="0 0 ${Math.max(1, x - 1)} 7" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${circles}</svg>`;
}

/** `<diode-dots text="22 Dec">`: a dot label. Add `large` for the figure the screen exists for. */
export class DiodeDots extends DiodeElement {
  static props = { text: String, label: String };

  draw() {
    this.innerHTML = dotsSvg(this.text);
    this.describe(this.label || this.text);
  }
}

/**
 * Spreads parts [tone, value] over dots, in order; whatever is left is lit.
 * A part above zero always gets at least one dot, otherwise a small change would not show.
 * When the parts exceed `total`, every dot turns to "signal".
 */
export function allocateDots(parts, total, count = 100) {
  const used = parts.reduce((sum, [, value]) => sum + value, 0);
  if (total <= 0 || used > total) return Array(count).fill("signal");
  const out = [];
  let sum = 0;
  for (const [tone, value] of parts) {
    if (value <= 0) continue;
    sum += value;
    const end = Math.min(count, Math.max(out.length + 1, Math.round((sum / total) * count)));
    while (out.length < end) out.push(tone);
  }
  while (out.length < count) out.push("lit");
  return out;
}

const GRID_COLUMNS = 20;
const GRID_DOTS = 100;

/**
 * `<diode-grid total="100" unlit="59" signal="4">`: a whole in a hundred dots, in any unit.
 * `unlit`, `signal` and `dim` are laid from the end, in that order, and the rest of `total` is lit.
 * `label` is what a screen reader says. Without it, the share that is lit, in percent.
 */
export class DiodeGrid extends DiodeElement {
  static props = { total: Number, unlit: Number, signal: Number, dim: Number, label: String };

  draw() {
    // Dots stay in place and change state: this is what lets the wave through.
    if (!this.firstElementChild) {
      const circles = Array.from({ length: GRID_DOTS }, (_, i) => {
        const x = (i % GRID_COLUMNS) + 0.5;
        const y = Math.floor(i / GRID_COLUMNS) + 0.5;
        return `<circle cx="${x}" cy="${y}" r=".4" style="--i:${i}"/>`;
      });
      this.innerHTML = `<svg viewBox="0 0 ${GRID_COLUMNS} ${GRID_DOTS / GRID_COLUMNS}" aria-hidden="true">${circles.join("")}</svg>`;
    }
    const { total, unlit, signal, dim } = this;
    const tones = allocateDots([["unlit", unlit], ["signal", signal], ["dim", dim]], total, GRID_DOTS).reverse();
    [...this.firstElementChild.children].forEach((dot, i) => { dot.dataset.tone = tones[i]; });
    this.describe(this.label || `${total > 0 ? Math.round(((total - unlit - signal - dim) / total) * 100) : 0}%`);
  }
}

/**
 * `<diode-meter progress="0.78">`: how full something is, from 0 to 1. Above 1, the whole meter turns red.
 * Silent: the text beside it says the figure.
 */
export class DiodeMeter extends DiodeElement {
  static props = { progress: Number };

  draw() {
    const { progress } = this;
    const over = progress > 1;
    const lit = over ? 10 : Math.max(progress > 0 ? 1 : 0, Math.round(progress * 10));
    if (this.childElementCount !== 10) this.innerHTML = "<i></i>".repeat(10);
    [...this.children].forEach((segment, i) => segment.toggleAttribute("data-on", i < lit));
    this.toggleAttribute("data-over", over);
    this.setAttribute("aria-hidden", "true");
  }
}

/**
 * `<diode-dial value="22" total="31" text="Dec">`: one tick per step, and a red dot on the current one.
 * Days, hours, seconds, tracks. At 0, nothing has started and there is no red dot. Beyond 60 ticks, they merge.
 * `figure` replaces the number in the middle, for example to count what is left.
 */
export class DiodeDial extends DiodeElement {
  static props = { value: Number, total: Number, figure: String, text: String, label: String };

  draw() {
    const { value, text } = this;
    const total = this.total || 60;
    const at = (i, radius) => {
      const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
      return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)].map((n) => n.toFixed(2));
    };
    const ticks = Array.from({ length: total }, (_, i) => {
      const current = i + 1 === value;
      const [x1, y1] = at(i, current ? 39 : 42);
      const [x2, y2] = at(i, 46);
      return `<line ${current ? "data-current" : i + 1 < value ? "data-past" : ""} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }).join("");
    const [cx, cy] = at(value - 1, 31);
    const dot = value >= 1 && value <= total ? `<circle data-now cx="${cx}" cy="${cy}" r="3.6"/>` : "";
    this.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ticks}${dot}<text x="49.5" y="58">${escape(this.figure || value)}</text>${dotsSvg(text, 'x="35" y="64" width="30" height="7"').replace("xMinYMid", "xMidYMid")}</svg>`;
    this.describe(this.label || `${this.figure || value} ${text}`);
  }
}

const ICONS = {
  plus: "M12 5v14M5 12h14",
  minus: "M6 12h12",
  close: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  check: "M5 12.5l5 5L19 7",
  backspace: "M9 6h11v12H9L3.5 12zM12 9.5l4.5 5M16.5 9.5l-4.5 5",
  "chevron-left": "M14.5 5.5L8 12l6.5 6.5",
  "chevron-right": "M9.5 5.5L16 12l-6.5 6.5",
  "arrow-up": "M12 19V5M6 11l6-6 6 6",
  "arrow-right": "M4 12h14M12.5 6l6 6-6 6",
  home: "M4 11.5L12 5l8 6.5V19H4z",
  undo: "M8 5L4 9l4 4M4 9h10a5.5 5.5 0 010 11h-3",
  restart: "M12 5a7 7 0 107 7M12 5l4-2.5M12 5l3 3.5",
  settings: "M4 8h9M17 8h3M4 16h3M11 16h9M15 5.5v5M9 13.5v5",
  box: "M5 8h14v11H5zM8 8V5h8v3M12 11.5v4",
  play: "M8 5l11 7-11 7z",
  pause: "M9 5.5v13M15 5.5v13",
  previous: "M18 6l-9 6 9 6zM6 6v12",
  next: "M6 6l9 6-9 6zM18 6v12",
};
export const iconNames = Object.keys(ICONS);

/** `<diode-icon name="plus">`. Decorative: the button that holds it says what it does. */
export class DiodeIcon extends DiodeElement {
  static props = { name: String };

  draw() {
    this.innerHTML = `<svg viewBox="0 0 24 24"><path d="${ICONS[this.name] ?? ""}"/></svg>`;
    this.setAttribute("aria-hidden", "true");
  }
}

DiodeDots.define("diode-dots");
DiodeGrid.define("diode-grid");
DiodeMeter.define("diode-meter");
DiodeDial.define("diode-dial");
DiodeIcon.define("diode-icon");

/** Closes a `<dialog class="diode-sheet">` when the scrim is tapped. Call it once per sheet. */
export function closeOnBackdrop(dialog) {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) dialog.close();
  });
}
