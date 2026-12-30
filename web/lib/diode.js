import { DiodeElement } from "./element.js";
import { dotGlyphs, tokens } from "./tokens.js";

const SUPPORT_REM = tokens.type.support.size / 16;

const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Where the dots of a text go: `[x, y]` for each, and its width. */
function dotCells(text) {
  let x = 0;
  const cells = [];
  for (const char of String(text).toUpperCase()) {
    const rows = dotGlyphs[/\s/.test(char) ? " " : char] ?? dotGlyphs[" "];
    // An accent sticks out above the line, a cedilla below it.
    const lift = rows.length > 7 && char !== "Ç" ? 2 : 0;
    rows.forEach((row, y) => [...row].forEach((cell, i) => { if (cell === "#") cells.push([x + i, y - lift]); }));
    x += rows[0].length + 1;
  }
  return { cells, width: Math.max(1, x - 1) };
}

const dotCircle = ([x, y]) => `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".47"/>`;

function dotsSvg(text, attributes = "") {
  const { cells, width } = dotCells(text);
  return `<svg ${attributes} viewBox="0 0 ${width} 7" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${cells.map(dotCircle).join("")}</svg>`;
}

// The curve of every movement: starts fast, settles gently. The same as in DiodeMotion on Android.
const EASE = "cubic-bezier(.23, 1, .32, 1)";
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Brings an element in from the side it belongs to: `from` is 1 for the right, -1 for the left. */
function slideIn(element, from) {
  const translate = calm() ? "0" : `${from * 16}px`;
  element.animate([{ opacity: 0, translate }, { opacity: 1, translate: "0" }], { duration: 220, easing: EASE });
}

/**
 * `<diode-dots text="22 Dec">`: a dot label. Add `large` for the figure the screen exists for.
 * When the text changes, the dots the two texts share stay lit: only the others go dark or light up.
 */
export class DiodeDots extends DiodeElement {
  static props = { text: String, label: String };
  #lit = new Map();
  #text = null;

  draw() {
    const { text } = this;
    this.describe(this.label || text);
    if (text === this.#text) return;
    if (this.#text === null) {
      this.innerHTML = dotsSvg(text);
      const { cells } = dotCells(text);
      this.#lit = new Map(cells.map((cell, i) => [String(cell), this.firstElementChild.children[i]]));
    } else {
      this.#change(text);
    }
    this.#text = text;
  }

  #change(text) {
    const svg = this.firstElementChild;
    const { cells, width } = dotCells(text);
    const next = new Map();
    const still = calm();
    svg.setAttribute("viewBox", `0 0 ${width} 7`);
    for (const cell of cells) {
      const key = String(cell);
      let dot = this.#lit.get(key);
      if (!dot) {
        svg.insertAdjacentHTML("beforeend", dotCircle(cell));
        dot = svg.lastElementChild;
        // Left to right, the way we read.
        const delay = still ? 0 : (cell[0] / width) * 140;
        dot.animate([{ opacity: 0, scale: still ? 1 : 0.5 }, { opacity: 1, scale: 1 }], { duration: 220, delay, easing: EASE, fill: "backwards" });
      }
      next.set(key, dot);
    }
    for (const [key, dot] of this.#lit) {
      if (next.has(key)) continue;
      dot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: EASE, fill: "forwards" }).finished.then(() => dot.remove(), () => dot.remove());
    }
    this.#lit = next;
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

  #drawn = "";
  #turn = 0;

  draw() {
    const { value, text } = this;
    const total = this.total || 60;
    const at = (i, radius) => {
      const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
      return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)].map((n) => n.toFixed(2));
    };
    // Ticks stay in place and change state, so that the red dot can travel from one to the next.
    if (this.#drawn !== `${total} ${text}`) {
      const ticks = Array.from({ length: total }, (_, i) => {
        const [x, y] = at(i, 46);
        return `<line x2="${x}" y2="${y}"/>`;
      }).join("");
      this.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><g>${ticks}</g><g data-hand><circle data-now cx="50" cy="19" r="3.6"/></g><text x="49.5" y="58"></text>${dotsSvg(text, 'x="35" y="64" width="30" height="7"').replace("xMinYMid", "xMidYMid")}</svg>`;
      this.#drawn = `${total} ${text}`;
      this.#turn = 0;
    }
    const [ticks, hand, figure] = this.firstElementChild.children;
    [...ticks.children].forEach((tick, i) => {
      const [x, y] = at(i, i + 1 === value ? 39 : 42);
      tick.setAttribute("x1", x);
      tick.setAttribute("y1", y);
      tick.toggleAttribute("data-current", i + 1 === value);
      tick.toggleAttribute("data-past", i + 1 < value);
    });
    const started = value >= 1 && value <= total;
    hand.toggleAttribute("data-off", !started);
    // The shortest way round: from the last step to the first, it goes on forward.
    if (started) this.#turn += (((((value - 1) / total) * 360 - this.#turn) % 360) + 540) % 360 - 180;
    hand.style.rotate = `${this.#turn}deg`;
    figure.textContent = this.figure || value;
    this.describe(this.label || `${this.figure || value} ${text}`);
  }
}

const COLUMN_WIDE = 3;
const COLUMN_HIGH = 14;

/** How many of a column's dots are lit. Something, however small, always gets one. */
export function columnDots(share, dots = COLUMN_WIDE * COLUMN_HIGH) {
  return share > 0 ? Math.min(dots, Math.max(1, Math.round(share * dots))) : 0;
}

// An emoji or another alphabet has no dots, and would leave a blank: it stays in plain text.
const columnLabel = (text) =>
  [...text.toUpperCase()].every((char) => /\s/.test(char) || dotGlyphs[char]) ? dotsSvg(text) : `<span>${escape(text)}</span>`;

/**
 * `<diode-column share="0.6" label="Dec" caption="2026">`: one period among others, inside a `.diode-columns`.
 * `share` is its height, from 0 to 1, where 1 is the highest of them all. `caption` is for what several columns share, like a year.
 * `over`: it went past its limit. It turns red, with a "!" before its label for whoever does not see red.
 * Silent: the radio button beside it says the period and its figure.
 */
export class DiodeColumn extends DiodeElement {
  static props = { share: Number, label: String, caption: String, over: Boolean };

  connectedCallback() {
    super.connectedCallback();
    // The strip opens on the selected column, without moving the page.
    const choice = this.closest(".diode-columns > label");
    if (choice?.querySelector(":checked")) {
      const strip = choice.parentElement;
      strip.scrollLeft = choice.offsetLeft - (strip.clientWidth - choice.offsetWidth) / 2;
    }
  }

  draw() {
    // Dots stay in place and change state, so that a new height can be seen arriving.
    if (!this.firstElementChild) {
      const circles = Array.from({ length: COLUMN_WIDE * COLUMN_HIGH }, (_, i) =>
        // From the bottom up, like something that fills.
        `<circle cx="${(i % COLUMN_WIDE) + 0.5}" cy="${COLUMN_HIGH - Math.floor(i / COLUMN_WIDE) - 0.5}" r=".4" style="--i:${i}"/>`);
      this.innerHTML = `<svg viewBox="0 0 ${COLUMN_WIDE} ${COLUMN_HIGH}">${circles.join("")}</svg><div></div><div></div>`;
    }
    const [dots, label, caption] = this.children;
    const on = columnDots(this.share);
    [...dots.children].forEach((dot, i) => dot.toggleAttribute("data-on", i < on));
    label.innerHTML = columnLabel((this.over ? "!" : "") + this.label);
    caption.innerHTML = this.caption && columnLabel(this.caption);
    this.setAttribute("aria-hidden", "true");
  }
}

/**
 * `<diode-fit class="diode-title" text="1,209,840 km">`: a figure on one line. Too long for its width, it gets smaller
 * instead of being cut, down to the size of the support text.
 */
export class DiodeFit extends DiodeElement {
  static props = { text: String };

  connectedCallback() {
    super.connectedCallback();
    let width = this.clientWidth;
    this.observer = new ResizeObserver(() => {
      // Fitting changes the height, which must not start it again.
      if (this.clientWidth === width) return;
      width = this.clientWidth;
      this.fit();
    });
    this.observer.observe(this);
    // Another typeface has other widths.
    document.fonts?.ready.then(() => this.fit());
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  draw() {
    this.textContent = this.text;
    this.fit();
  }

  fit() {
    this.style.fontSize = "";
    const width = this.clientWidth;
    const text = document.createRange();
    text.selectNodeContents(this);
    const needed = () => text.getBoundingClientRect().width;
    if (!width || needed() <= width) return;
    let size = parseFloat(getComputedStyle(this).fontSize);
    // `support` is the floor: nothing is written smaller.
    const floor = SUPPORT_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
    // Letters do not shrink exactly in proportion: measured again until it fits.
    for (let i = 0; i < 6 && size > floor && needed() > width; i++) {
      size = Math.max(floor, Math.floor((size * width * 10) / needed()) / 10 - 0.1);
      this.style.fontSize = `${size}px`;
    }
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
  edit: "M5 19l.5-4L15.5 5 19 8.5 9 18.5zM13.5 7L17 10.5",
  repeat: "M4.5 11V8H18M15 5l3 3-3 3M19.5 13v3H6M9 19l-3-3 3-3",
  menu: "M4 7h16M4 12h16M4 17h16",
  "chevron-down": "M5.5 9.5L12 16l6.5-6.5",
  "chevron-up": "M5.5 14.5L12 8l6.5 6.5",
  chart: "M6 18.5V13M12 18.5v-13M18 18.5v-9",
};
export const iconNames = Object.keys(ICONS);

// What an icon does when the button that holds it is pressed: only where a movement says something.
// An arrow leans the way it points, what goes round turns the way it is drawn. The others stay still.
const lean = (x, y = 0) => ({ frames: [{ translate: "0 0" }, { translate: `${x}px ${y}px`, offset: 0.35 }, { translate: "0 0" }], duration: 280 });
const turn = (degrees, duration) => ({ frames: [{ rotate: "0deg" }, { rotate: `${degrees}deg` }], duration });
const PRESSED = {
  "arrow-right": lean(4), "arrow-up": lean(0, -4), "chevron-left": lean(-4), "chevron-right": lean(4),
  previous: lean(-4), next: lean(4),
  plus: turn(90, 240), undo: turn(-360, 420), restart: turn(-360, 420), repeat: turn(180, 320),
};

// Two states of one button: each line of the first becomes a line of the second. The lines of a pair hold as many points.
const PAIRS = [
  {
    play: [[13.5, 8.5, 8, 5, 8, 19, 13.5, 15.5], [13.5, 8.5, 19, 12, 19, 12, 13.5, 15.5]],
    pause: [[9, 5.5, 9, 5.5, 9, 18.5, 9, 18.5], [15, 5.5, 15, 12, 15, 12, 15, 18.5]],
  },
  {
    menu: [[4, 7, 20, 7], [4, 12, 20, 12], [4, 17, 20, 17]],
    close: [[6.5, 6.5, 17.5, 17.5], [12, 12, 12, 12], [6.5, 17.5, 17.5, 6.5]],
  },
  {
    plus: [[5, 12, 19, 12], [12, 5, 12, 19]],
    minus: [[6, 12, 18, 12], [12, 12, 12, 12]],
  },
  {
    "chevron-down": [[5.5, 9.5, 12, 16, 18.5, 9.5]],
    "chevron-up": [[5.5, 14.5, 12, 8, 18.5, 14.5]],
  },
];
const linesPath = (lines) => lines.map((points) => `M${points.map((n) => n.toFixed(2)).join(" ")}`).join("");

/**
 * `<diode-icon name="plus">`. Decorative: the button that holds it says what it does.
 * Some icons move when their button is pressed, and change into one another when `name` changes, such as play and pause.
 * `still` keeps it from moving.
 */
export class DiodeIcon extends DiodeElement {
  static props = { name: String, still: Boolean };
  #name = null;
  #lines = null;
  #frame = 0;
  #button = null;

  connectedCallback() {
    super.connectedCallback();
    this.#button = this.closest("button, a, label, summary");
    this.#button?.addEventListener("click", this);
  }

  disconnectedCallback() {
    this.#button?.removeEventListener("click", this);
    this.#stop();
  }

  handleEvent(event) {
    // From the keyboard, a button is pressed too often and too fast.
    if (event.detail && !this.#frame) this.play();
  }

  /** Plays the movement of a press, if this icon has one. */
  play() {
    if (this.still || calm()) return;
    const svg = this.firstElementChild;
    const { frames, duration } = PRESSED[this.name] ?? {};
    if (frames) {
      this.#stop();
      svg.animate(frames, { duration, easing: EASE });
    } else if (this.name === "check") {
      this.#stop();
      this.#write();
    }
  }

  #stop() {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    for (const animation of this.getAnimations({ subtree: true })) animation.cancel();
  }

  /** The check draws itself, like a pen. */
  #write() {
    const path = this.firstElementChild.firstElementChild;
    path.setAttribute("pathLength", "1");
    path.animate([{ strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDasharray: "1 1", strokeDashoffset: 0 }], { duration: 260, easing: EASE });
  }

  draw() {
    const { name } = this;
    if (name === this.#name) return;
    const before = this.#name;
    this.#name = name;
    this.setAttribute("aria-hidden", "true");
    if (!this.firstElementChild) this.innerHTML = '<svg viewBox="0 0 24 24"><path/></svg>';
    const path = this.firstElementChild.firstElementChild;
    const pair = PAIRS.find((each) => name in each && before in each);
    // Pressed again on its way, it leaves from where it is.
    const from = pair && (this.#lines ?? pair[before]);
    this.#stop();
    this.#lines = null;
    path.setAttribute("d", ICONS[name] ?? "");
    if (before === null || this.still || calm()) return;
    if (pair) this.#become(path, from, pair[name]);
    else if (name === "check") this.#write();
    else this.firstElementChild.animate([{ opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1 }], { duration: 160, easing: EASE });
  }

  // By hand rather than with the CSS “d” property, which Safari does not animate.
  #become(path, from, to) {
    let start = null;
    const step = (now) => {
      start ??= now;
      const time = Math.min(1, (now - start) / 320);
      if (time === 1) {
        this.#frame = 0;
        this.#lines = null;
        path.setAttribute("d", ICONS[this.name]);
        return;
      }
      const done = 1 - (1 - time) ** 3;
      this.#lines = to.map((points, i) => points.map((n, j) => from[i][j] + (n - from[i][j]) * done));
      path.setAttribute("d", linesPath(this.#lines));
      this.#frame = requestAnimationFrame(step);
    };
    path.setAttribute("d", linesPath(from));
    this.#frame = requestAnimationFrame(step);
  }
}

DiodeDots.define("diode-dots");
DiodeGrid.define("diode-grid");
DiodeMeter.define("diode-meter");
DiodeDial.define("diode-dial");
DiodeColumn.define("diode-column");
DiodeFit.define("diode-fit");
DiodeIcon.define("diode-icon");

const SLIDER_DOTS = 25;

/**
 * `<diode-slider><input type="range"></diode-slider>`: a row of dots, lit up to the thumb.
 * The input is a real one: listen to it, not to this element. After setting its value from a script, call `draw()`.
 */
export class DiodeSlider extends DiodeElement {
  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("input", this);
  }

  disconnectedCallback() {
    this.removeEventListener("input", this);
  }

  handleEvent() {
    this.draw();
  }

  draw() {
    const input = this.querySelector("input");
    if (!input) return;
    let track = this.querySelector(":scope > span");
    if (!track) {
      track = document.createElement("span");
      track.setAttribute("aria-hidden", "true");
      track.innerHTML = "<i></i>".repeat(SLIDER_DOTS);
      this.prepend(track);
    }
    const [min, max] = [Number(input.min || 0), Number(input.max || 100)];
    const at = max > min ? (Number(input.value) - min) / (max - min) : 0;
    [...track.children].forEach((dot, i) => dot.toggleAttribute("data-on", i / (SLIDER_DOTS - 1) <= at));
  }
}

/**
 * `<diode-stepper>`: a number between two buttons. The first button takes one step away, the last adds one.
 * The steps and limits are those of the `<input type="number">`, which fires `input` and `change` as if it were typed in.
 */
export class DiodeStepper extends DiodeElement {
  connectedCallback() {
    super.connectedCallback();
    for (const type of ["click", "input"]) this.addEventListener(type, this);
  }

  disconnectedCallback() {
    for (const type of ["click", "input"]) this.removeEventListener(type, this);
  }

  handleEvent({ type, target }) {
    const button = target.closest?.("button");
    if (type === "click" && button) {
      const input = this.querySelector("input");
      const before = input.value;
      if (button === this.querySelector("button")) input.stepDown();
      else input.stepUp();
      if (input.value !== before) for (const name of ["input", "change"]) input.dispatchEvent(new Event(name, { bubbles: true }));
    }
    this.draw();
  }

  draw() {
    const input = this.querySelector("input");
    const [less, more] = this.querySelectorAll("button");
    if (!input || !more) return;
    // aria-disabled keeps the focus on a button that has just reached its limit.
    less.setAttribute("aria-disabled", input.min !== "" && Number(input.value) <= Number(input.min));
    more.setAttribute("aria-disabled", input.max !== "" && Number(input.value) >= Number(input.max));
  }
}

/**
 * `<diode-tabs>`: a `role="tablist"` of buttons, then one element per tab, in the same order.
 * It shows the panel of the chosen tab and handles the arrow keys. Fires `change`; `event.detail.index` is the tab.
 */
export class DiodeTabs extends DiodeElement {
  static #count = 0;
  #id = ++DiodeTabs.#count;

  get tabs() {
    return [...this.querySelectorAll(":scope > [role=tablist] > [role=tab]")];
  }

  get index() {
    return Math.max(0, this.tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true"));
  }

  set index(index) {
    this.tabs.forEach((tab, i) => tab.setAttribute("aria-selected", i === index));
    this.draw();
  }

  connectedCallback() {
    super.connectedCallback();
    for (const type of ["click", "keydown"]) this.addEventListener(type, this);
  }

  disconnectedCallback() {
    for (const type of ["click", "keydown"]) this.removeEventListener(type, this);
  }

  handleEvent(event) {
    const { tabs } = this;
    const from = tabs.indexOf(event.target.closest?.("[role=tab]"));
    if (from < 0) return;
    let to = from;
    if (event.type === "keydown") {
      const keys = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      to = (keys[event.key] + tabs.length) % tabs.length;
      tabs[to].focus();
    }
    const before = this.index;
    if (to === before) return;
    this.index = to;
    // With the keyboard, tabs go by fast: the panel is simply there.
    const panel = document.getElementById(tabs[to].getAttribute("aria-controls"));
    if (event.type === "click" && event.detail && panel) slideIn(panel, Math.sign(to - before));
    this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { index: to } }));
  }

  draw() {
    const { tabs, index } = this;
    const panels = [...this.children].filter((child) => child.getAttribute("role") !== "tablist");
    tabs.forEach((tab, i) => {
      tab.id ||= `diode-tab-${this.#id}-${i}`;
      tab.setAttribute("aria-selected", i === index);
      tab.tabIndex = i === index ? 0 : -1;
      const panel = panels[i];
      if (!panel) return;
      panel.id ||= `diode-panel-${this.#id}-${i}`;
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      panel.hidden = i !== index;
      tab.setAttribute("aria-controls", panel.id);
    });
  }
}

/**
 * `<diode-value text="7:45">`: a figure or a date that may change while you look at it. The new one takes the old one's place.
 */
export class DiodeValue extends DiodeElement {
  static props = { text: String };

  draw() {
    const { text } = this;
    if (this.textContent === text) return;
    const first = !this.textContent;
    this.textContent = text;
    if (first) return;
    this.animate([{ opacity: 0, translate: calm() ? "0" : "0 33%" }, { opacity: 1, translate: "0" }], { duration: 220, easing: EASE });
  }
}

/**
 * `<diode-steps index="0">`: the steps of a sheet, one child each. Set `index` to slide to another, while the height follows.
 * Going forward comes from the right, going back comes from the left.
 */
export class DiodeSteps extends DiodeElement {
  static props = { index: Number };
  #shown = null;

  draw() {
    const steps = [...this.children];
    if (!steps.length) return;
    const index = Math.min(steps.length - 1, Math.max(0, this.index));
    const before = this.#shown;
    if (before === index && steps.every((step, i) => step.hidden === (i !== index))) return;
    const height = this.offsetHeight;
    // The step that leaves may hold the focus, which would then be lost.
    const held = this.contains(document.activeElement);
    steps.forEach((step, i) => { step.hidden = i !== index; });
    this.#shown = index;
    if (before === null || before === index) return;
    slideIn(steps[index], Math.sign(index - before));
    if (!calm()) this.animate([{ height: `${height}px`, overflow: "clip" }, { height: `${this.offsetHeight}px`, overflow: "clip" }], { duration: 220, easing: EASE });
    if (held) {
      steps[index].tabIndex = -1;
      steps[index].focus({ preventScroll: true });
    }
  }
}

const isoDate = (year, month, day) => new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
const today = () => {
  const now = new Date();
  return isoDate(now.getFullYear(), now.getMonth(), now.getDate());
};

/** The 42 days that a page of the calendar holds, as “2026-12-22”. `month` goes from 1 to 12, `start` is 1 for Monday, 0 for Sunday. */
export function monthDays(year, month, start = 1) {
  const before = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() - start + 7) % 7;
  return Array.from({ length: 42 }, (_, i) => isoDate(year, month - 1, 1 - before + i));
}

/**
 * `<diode-calendar value="2026-12-22" marks="2026-12-03 2026-12-24">`: a month, one dot per day.
 * The chosen day is lit, today is red, the `marks` are dim. `min` and `max` are the first and last days that can be chosen.
 * `month` ("2026-12") is the one it shows. `start="0"` begins weeks on Sunday. Names of days and months follow the `lang` of the page.
 * `shades` shows how much each day weighs instead: "2026-12-03:unlit 2026-12-04:dim 2026-12-05:lit". Days without one have no round.
 * `previous` and `next` are what a screen reader says for the two arrows, `marked` what it adds to a marked day. Fires `change`; `event.detail.value` is the day.
 */
export class DiodeCalendar extends DiodeElement {
  static props = { value: String, month: String, marks: String, shades: String, min: String, max: String, start: String, previous: String, next: String, marked: String };
  #focused = "";

  connectedCallback() {
    super.connectedCallback();
    for (const type of ["click", "keydown"]) this.addEventListener(type, this);
  }

  disconnectedCallback() {
    for (const type of ["click", "keydown"]) this.removeEventListener(type, this);
  }

  get #shown() {
    return this.month || (this.value || today()).slice(0, 7);
  }

  #turn(by) {
    const [year, month] = this.#shown.split("-").map(Number);
    this.month = isoDate(year, month - 1 + by, 1).slice(0, 7);
  }

  handleEvent(event) {
    const button = event.target.closest?.("button");
    if (!button) return;
    const { day, turn } = button.dataset;
    if (event.type === "click") {
      if (turn) {
        this.#turn(Number(turn));
        slideIn(this.querySelector("[data-days]"), Number(turn));
      } else if (day) {
        this.#focused = day;
        this.value = day;
        this.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { value: day } }));
      }
      return;
    }
    if (!day) return;
    const [year, month, date] = day.split("-").map(Number);
    const to = {
      ArrowLeft: () => isoDate(year, month - 1, date - 1),
      ArrowRight: () => isoDate(year, month - 1, date + 1),
      ArrowUp: () => isoDate(year, month - 1, date - 7),
      ArrowDown: () => isoDate(year, month - 1, date + 7),
      // The 31st goes to the last day of a shorter month.
      PageUp: () => isoDate(year, month - 2, Math.min(date, new Date(Date.UTC(year, month - 1, 0)).getUTCDate())),
      PageDown: () => isoDate(year, month, Math.min(date, new Date(Date.UTC(year, month + 1, 0)).getUTCDate())),
    }[event.key]?.();
    if (!to) return;
    event.preventDefault();
    if ((this.min && to < this.min) || (this.max && to > this.max)) return;
    this.#focused = to;
    this.month = to.slice(0, 7);
    this.draw();
    this.querySelector(`[data-day="${to}"]:not(:disabled)`)?.focus();
  }

  draw() {
    const start = Number(this.start || 1);
    const shown = this.#shown;
    const [year, month] = shown.split("-").map(Number);
    const days = monthDays(year, month, start);
    const lang = this.closest("[lang]")?.lang || undefined;
    const write = (day, options) => new Intl.DateTimeFormat(lang, { timeZone: "UTC", ...options }).format(new Date(day));
    // Days stay in place and change state: this is what lets the wave through.
    if (!this.firstElementChild) {
      const arrow = (turn, icon) => `<button type="button" class="diode-icon-button diode-icon-button--quiet" data-turn="${turn}"><diode-icon name="${icon}"></diode-icon></button>`;
      this.innerHTML = `<header><div aria-live="polite"><span></span><div aria-hidden="true"></div></div>${arrow(-1, "chevron-left")}${arrow(1, "chevron-right")}</header><div data-week aria-hidden="true">${"<span></span>".repeat(7)}</div><div data-days>${days.map((_, i) => `<button type="button" style="--i:${i}"></button>`).join("")}</div>`;
    }
    const [header, week, grid] = this.children;
    const [title, previous, next] = header.children;
    title.firstElementChild.textContent = write(`${shown}-01`, { month: "long", year: "numeric" });
    title.lastElementChild.innerHTML = columnLabel(write(`${shown}-01`, { month: "short", year: "numeric" }));
    previous.setAttribute("aria-label", this.previous || "Previous month");
    next.setAttribute("aria-label", this.next || "Next month");
    previous.disabled = Boolean(this.min) && isoDate(year, month - 1, 0) < this.min;
    next.disabled = Boolean(this.max) && isoDate(year, month, 1) > this.max;
    [...week.children].forEach((name, i) => { name.textContent = write(days[i], { weekday: "narrow" }); });
    const inside = (day) => day.startsWith(shown);
    const open = (day) => inside(day) && !(this.min && day < this.min) && !(this.max && day > this.max);
    const marks = new Set(this.marks.split(/\s+/));
    const shades = new Map(this.shades.split(/\s+/).filter(Boolean).map((shade) => shade.split(":")));
    this.toggleAttribute("data-shaded", shades.size > 0);
    const now = today();
    const reachable = [this.#focused, this.value, now, days.find(open)].find((day) => day && open(day));
    [...grid.children].forEach((button, i) => {
      const day = days[i];
      button.dataset.day = day;
      button.textContent = Number(day.slice(8));
      button.toggleAttribute("data-out", !inside(day));
      button.toggleAttribute("data-now", day === now);
      button.toggleAttribute("data-mark", marks.has(day));
      if (shades.has(day)) button.dataset.shade = shades.get(day);
      else delete button.dataset.shade;
      button.disabled = !open(day);
      button.tabIndex = day === reachable ? 0 : -1;
      button.setAttribute("aria-pressed", day === this.value);
      button.setAttribute("aria-label", write(day, { weekday: "long", day: "numeric", month: "long" }) + (marks.has(day) ? `, ${this.marked || "marked"}` : ""));
      if (day === now) button.setAttribute("aria-current", "date");
      else button.removeAttribute("aria-current");
    });
  }
}

/**
 * `<diode-curve values="3 5 4 8 6">`: how something went, one column of dots per value, from the oldest to the latest.
 * `now` turns the last one red. The curve goes from `min`, 0 by default, to `max`, the highest value by default, over `rows` dots.
 * `label` is what a screen reader says. Without it, the values.
 */
export class DiodeCurve extends DiodeElement {
  static props = { values: String, min: Number, max: Number, rows: Number, now: Boolean, label: String };

  draw() {
    const values = this.values.split(/[\s,]+/).filter(Boolean).map(Number);
    const rows = this.rows || 9;
    const { min } = this;
    const max = this.max || Math.max(...values, min + 1e-9);
    const box = `0 0 ${Math.max(1, values.length)} ${rows}`;
    if (this.firstElementChild?.getAttribute("viewBox") !== box) {
      const circles = values.flatMap((_, x) => Array.from({ length: rows }, (_, y) => `<circle cx="${x + 0.5}" cy="${rows - y - 0.5}" r=".36" style="--i:${x}"/>`));
      this.innerHTML = `<svg viewBox="${box}" aria-hidden="true">${circles.join("")}</svg>`;
    }
    [...this.firstElementChild.children].forEach((dot, i) => {
      const [x, y] = [Math.floor(i / rows), i % rows];
      const top = Math.round(Math.min(1, Math.max(0, (values[x] - min) / (max - min))) * (rows - 1));
      const lit = this.now && x === values.length - 1 ? "signal" : "lit";
      dot.dataset.tone = y === top ? lit : y < top ? "dim" : "unlit";
    });
    this.describe(this.label || values.join(", "));
  }
}

const clock = (seconds) => {
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  const two = (n) => String(n).padStart(2, "0");
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
};

/**
 * `<diode-countdown total="1500" running>`: the time left, in seconds, in large dots and on a grid.
 * `left` is where it stands, `total` by default. Set or remove `running` to start or pause it.
 * It follows the clock, so it stays right in a tab left in the background. Fires `tick` every second and `end` at zero.
 */
export class DiodeCountdown extends DiodeElement {
  static props = { total: Number, left: Number, running: Boolean, label: String };
  #timer = 0;
  #zero = 0;
  #own = false;

  connectedCallback() {
    super.connectedCallback();
    this.#follow();
  }

  disconnectedCallback() {
    clearTimeout(this.#timer);
  }

  attributeChangedCallback(name, before, after) {
    super.attributeChangedCallback(name, before, after);
    if (this.isConnected && before !== after && !this.#own && name !== "label") this.#follow();
  }

  get #left() {
    return this.hasAttribute("left") ? Math.max(0, this.left) : this.total;
  }

  #follow() {
    clearTimeout(this.#timer);
    if (!this.running) return;
    this.#zero = Date.now() + this.#left * 1000;
    this.#wait();
  }

  #wait() {
    this.#timer = setTimeout(() => this.#tick(), ((this.#zero - Date.now()) % 1000) || 1000);
  }

  #tick() {
    const left = Math.max(0, Math.round((this.#zero - Date.now()) / 1000));
    this.#own = true;
    this.left = left;
    if (!left) this.running = false;
    this.#own = false;
    this.dispatchEvent(new CustomEvent("tick", { bubbles: true, detail: { left } }));
    // A listener may have paused it, or started it again.
    if (!left) this.dispatchEvent(new CustomEvent("end", { bubbles: true }));
    else if (this.running && this.isConnected) {
      clearTimeout(this.#timer);
      this.#wait();
    }
  }

  draw() {
    if (!this.firstElementChild) this.innerHTML = "<diode-dots large></diode-dots><diode-grid></diode-grid>";
    const [figure, grid] = this.children;
    const left = this.#left;
    figure.text = clock(left);
    Object.assign(grid, { total: this.total, unlit: this.total - left, signal: left ? 1 : 0 });
    for (const part of this.children) part.setAttribute("aria-hidden", "true");
    // The rare moment: a wave of light crosses the grid when it reaches zero.
    this.toggleAttribute("data-done", !left && this.total > 0);
    this.setAttribute("role", "timer");
    this.setAttribute("aria-label", `${this.label} ${clock(left)}`.trim());
  }
}

DiodeCalendar.define("diode-calendar");
DiodeCurve.define("diode-curve");
DiodeCountdown.define("diode-countdown");
DiodeSlider.define("diode-slider");
DiodeStepper.define("diode-stepper");
DiodeTabs.define("diode-tabs");
DiodeValue.define("diode-value");
DiodeSteps.define("diode-steps");

let toastBar = null;
let toastTimer = 0;

/**
 * `toast("Alarm saved")`: says briefly what just happened. A new one replaces the previous one.
 * `action` and `onAction` add a button, such as “Undo”. It leaves after `seconds`, unless the pointer or the focus is on it.
 * Returns a function that hides it.
 */
export function toast(message, { action = "", onAction, seconds = 5 } = {}) {
  if (!toastBar?.isConnected) {
    toastBar = document.createElement("div");
    toastBar.className = "diode-undo diode-glass";
    toastBar.setAttribute("role", "status");
    toastBar.innerHTML = '<span></span><button type="button"></button>';
    toastBar.hidden = true;
    document.body.append(toastBar);
  }
  const bar = toastBar;
  const [text, button] = bar.children;
  const hide = () => {
    clearTimeout(toastTimer);
    bar.hidden = true;
  };
  const wait = () => {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (bar.matches(":hover, :focus-within") ? wait() : hide()), seconds * 1000);
  };
  bar.hidden = false;
  text.textContent = message;
  button.textContent = action;
  button.hidden = !action;
  button.onclick = () => {
    hide();
    onAction?.();
  };
  wait();
  // Only hides its own message, not the one that replaced it.
  const own = toastTimer;
  return () => { if (toastTimer === own) hide(); };
}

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

// Past a third of its height, or thrown faster than this (px per ms), a sheet closes. Slower, it comes back up.
const CLOSING_SHARE = 1 / 3;
const CLOSING_SPEED = 0.5;

/**
 * Closes a `<dialog class="diode-sheet">` when it is pulled down: by a finger anywhere, or by the mouse on its header.
 * Content that was scrolled goes back to its top first. Call it once per sheet.
 */
export function closeOnPull(dialog) {
  let start = null;
  let pulling = false;
  let pulled = 0;
  let speed = 0;
  let last = null;
  dialog.toggleAttribute("data-pulls", true);

  // Times are those of the gesture: on a busy page, its events are handled late.
  const point = ({ clientX, clientY }) => ({ x: clientX, y: clientY });
  const begin = ({ x, y }, time) => {
    start = { x, y };
    last = { y, time };
    pulling = false;
    pulled = speed = 0;
  };
  /** Whether the gesture belongs to the sheet. Upwards or sideways, it is left to the content. */
  const move = ({ x, y }, time) => {
    if (!start) return false;
    const down = y - start.y;
    if (!pulling) {
      if (down === 0 && x === start.x) return false;
      if (down <= Math.abs(x - start.x)) {
        start = null;
        return false;
      }
      pulling = true;
    }
    if (time > last.time) speed = (y - last.y) / (time - last.time);
    last = { y, time };
    pulled = Math.max(0, down);
    dialog.style.transition = "none";
    dialog.style.translate = `0 ${pulled}px`;
    dialog.style.setProperty("--pull", Math.min(1, pulled / dialog.offsetHeight));
    return true;
  };
  // The sheet leaves, or comes back, from where it was let go.
  const letGo = () => {
    start = null;
    pulling = false;
    dialog.style.transition = dialog.style.translate = "";
    dialog.style.removeProperty("--pull");
  };
  const end = (time) => {
    if (!pulling) return letGo();
    // Held still before being let go, it was not thrown.
    if (time - last.time > 60) speed = 0;
    const closes = speed > CLOSING_SPEED || (pulled > dialog.offsetHeight * CLOSING_SHARE && speed > -CLOSING_SPEED);
    letGo();
    if (closes) dialog.close();
  };

  const scrolled = (element) => {
    for (let at = element; at; at = at === dialog ? null : at.parentElement) if (at.scrollTop > 0) return true;
    return false;
  };
  dialog.addEventListener("touchstart", ({ touches, target, timeStamp }) => {
    if (touches.length > 1) return letGo();
    if (!target.closest("input[type=range], textarea") && !scrolled(target)) begin(point(touches[0]), timeStamp);
  }, { passive: true });
  dialog.addEventListener("touchmove", (event) => {
    if (move(point(event.touches[0]), event.timeStamp) && event.cancelable) event.preventDefault();
  }, { passive: false });
  dialog.addEventListener("touchend", (event) => end(event.timeStamp));
  dialog.addEventListener("touchcancel", letGo);

  const header = dialog.querySelector("header");
  header?.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("button, a, input")) return;
    header.setPointerCapture(event.pointerId);
    begin(point(event), event.timeStamp);
  });
  header?.addEventListener("pointermove", (event) => { if (event.pointerType === "mouse") move(point(event), event.timeStamp); });
  header?.addEventListener("pointerup", (event) => { if (event.pointerType === "mouse") end(event.timeStamp); });
  dialog.addEventListener("close", letGo);
}
