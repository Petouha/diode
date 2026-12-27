import { DiodeElement } from "./element.js";
import { dotGlyphs, tokens } from "./tokens.js";

const SUPPORT_REM = tokens.type.support.size / 16;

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
        `<circle cx="${(i % COLUMN_WIDE) + 0.5}" cy="${COLUMN_HIGH - Math.floor(i / COLUMN_WIDE) - 0.5}" r=".4"/>`);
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
    const [needed, width] = [this.scrollWidth, this.clientWidth];
    if (!width || needed <= width) return;
    const full = parseFloat(getComputedStyle(this).fontSize);
    // `support` is the floor: nothing is written smaller.
    const floor = SUPPORT_REM * parseFloat(getComputedStyle(document.documentElement).fontSize);
    this.style.fontSize = `${Math.max(floor, Math.floor((full * width * 10) / needed) / 10)}px`;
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
  "chevron-down": "M5.5 9.5L12 16l6.5-6.5",
  chart: "M6 18.5V13M12 18.5v-13M18 18.5v-9",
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
    if (to === this.index) return;
    this.index = to;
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

DiodeSlider.define("diode-slider");
DiodeStepper.define("diode-stepper");
DiodeTabs.define("diode-tabs");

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
