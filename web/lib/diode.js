import { allocateDots, decimalSeparator, digits, format, parse, setStyle, typeAmount, withSymbol } from "./money.js";
import { dotGlyphs } from "./tokens.js";

export { allocateDots, digits, format, parse, typeAmount, withSymbol };

// On the server (Astro, SvelteKit, Nuxt), HTMLElement does not exist: the module still has to import.
const Base = globalThis.HTMLElement ?? class {};

const escape = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** An element whose attributes are also properties, and which redraws when one of them changes. */
class DiodeElement extends Base {
  static props = {};

  static get observedAttributes() {
    return Object.keys(this.props);
  }

  static define(tag) {
    for (const [name, type] of Object.entries(this.props)) {
      Object.defineProperty(this.prototype, name, {
        configurable: true,
        enumerable: true,
        get() {
          const raw = this.getAttribute(name);
          return type === Number ? Number(raw ?? 0) : (raw ?? "");
        },
        set(value) {
          if (value == null) this.removeAttribute(name);
          else this.setAttribute(name, value);
        },
      });
    }
    if (globalThis.customElements && !customElements.get(tag)) customElements.define(tag, this);
  }

  connectedCallback() {
    // A framework may have set a property before the element was defined: it would hide the accessor.
    for (const name of Object.keys(this.constructor.props)) {
      if (Object.hasOwn(this, name)) {
        const value = this[name];
        delete this[name];
        this[name] = value;
      }
    }
    this.draw();
  }

  attributeChangedCallback(_name, before, after) {
    if (this.isConnected && before !== after) this.draw();
  }

  describe(label) {
    this.setAttribute("role", "img");
    this.setAttribute("aria-label", label);
  }

  draw() {}
}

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

/** `<diode-dots text="22 Dec">`: a dot label. Add `large` for what is left to spend. */
export class DiodeDots extends DiodeElement {
  static props = { text: String, label: String };

  draw() {
    this.innerHTML = dotsSvg(this.text);
    this.describe(this.label || this.text);
  }
}

const GRID_COLUMNS = 20;
const GRID_DOTS = 100;

/**
 * `<diode-grid total="240000" spent="129965" latest="1875" reserved="26500">`: amounts in cents.
 * A hundred dots: what is left is lit, what is spent goes dark, starting from the end.
 * `label` replaces what a screen reader says.
 */
export class DiodeGrid extends DiodeElement {
  static props = { total: Number, spent: Number, latest: Number, reserved: Number, label: String };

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
    const { total, spent, latest, reserved } = this;
    const tones = allocateDots([["spent", spent], ["latest", latest], ["reserved", reserved]], total, GRID_DOTS).reverse();
    [...this.firstElementChild.children].forEach((dot, i) => { dot.dataset.tone = tones[i]; });
    this.describe(
      this.label || `${format(spent + latest)} spent, ${format(reserved)} reserved, out of ${format(total)}`,
    );
  }
}

/** `<diode-meter used="93500" limit="120000">`. Silent: the text beside it says how much is left. */
export class DiodeMeter extends DiodeElement {
  static props = { used: Number, limit: Number };

  draw() {
    const { used, limit } = this;
    const over = used > limit;
    const lit = over ? 10 : Math.max(used > 0 ? 1 : 0, limit > 0 ? Math.round((used / limit) * 10) : 0);
    if (this.childElementCount !== 10) this.innerHTML = "<i></i>".repeat(10);
    [...this.children].forEach((segment, i) => segment.toggleAttribute("data-on", i < lit));
    this.toggleAttribute("data-over", over);
    this.setAttribute("aria-hidden", "true");
  }
}

/**
 * `<diode-dial day="22" days="31" text="Dec">`: one tick per day, a red dot for today.
 * `figure` replaces the number in the middle, for example to count the days left.
 */
export class DiodeDial extends DiodeElement {
  static props = { day: Number, days: Number, figure: String, text: String, label: String };

  draw() {
    const { day, text } = this;
    const days = this.days || 31;
    const at = (i, radius) => {
      const angle = (i / days) * 2 * Math.PI - Math.PI / 2;
      return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)].map((n) => n.toFixed(2));
    };
    const ticks = Array.from({ length: days }, (_, i) => {
      const today = i + 1 === day;
      const [x1, y1] = at(i, today ? 39 : 42);
      const [x2, y2] = at(i, 46);
      return `<line ${today ? "data-today" : i + 1 < day ? "data-past" : ""} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }).join("");
    const [cx, cy] = at(day - 1, 31);
    this.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${ticks}<circle data-now cx="${cx}" cy="${cy}" r="3.6"/><text x="49.5" y="58">${escape(this.figure || day)}</text>${dotsSvg(text, 'x="35" y="64" width="30" height="7"').replace("xMinYMid", "xMidYMid")}</svg>`;
    this.describe(this.label || `${this.figure || day} ${text}`);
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

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "decimal", "0", "erase"];

/**
 * `<diode-keypad value="42.5">`: keypad for amounts.
 * Fires `input` on every key; `event.detail` holds `{ value, cents }`. A long press on erase clears everything.
 * `erase` and `decimal` are the names a screen reader gives these two keys.
 */
export class DiodeKeypad extends DiodeElement {
  static props = { value: String, erase: String, decimal: String };
  #held = 0;
  #cleared = false;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("click", this);
    for (const type of ["pointerdown", "pointerup", "pointercancel", "pointerleave"]) this.addEventListener(type, this);
  }

  disconnectedCallback() {
    clearTimeout(this.#held);
    this.removeEventListener("click", this);
    for (const type of ["pointerdown", "pointerup", "pointercancel", "pointerleave"]) this.removeEventListener(type, this);
  }

  handleEvent(event) {
    const key = event.target.closest?.("button")?.dataset.key;
    if (event.type === "click") {
      if (key && !this.#cleared) this.#type(typeAmount(this.value, key));
      this.#cleared = false;
      return;
    }
    clearTimeout(this.#held);
    if (event.type === "pointerdown") this.#cleared = false;
    if (event.type === "pointerdown" && key === "erase") {
      this.#held = setTimeout(() => {
        this.#cleared = true;
        this.#type("");
      }, 500);
    }
  }

  #type(value) {
    this.value = value;
    this.dispatchEvent(new CustomEvent("input", { bubbles: true, detail: { value, cents: parse(value) ?? 0 } }));
  }

  draw() {
    if (!this.childElementCount) {
      const icon = '<diode-icon name="backspace"></diode-icon>';
      this.innerHTML = KEYS.map((key) => `<button type="button" data-key="${key}">${key === "erase" ? icon : key}</button>`).join("");
    }
    const [erase, decimal] = ["erase", "decimal"].map((key) => this.querySelector(`[data-key="${key}"]`));
    erase.setAttribute("aria-label", this.erase || "Erase");
    decimal.setAttribute("aria-label", this.decimal || "Decimal separator");
    decimal.textContent = decimalSeparator();
  }
}

DiodeDots.define("diode-dots");
DiodeGrid.define("diode-grid");
DiodeMeter.define("diode-meter");
DiodeDial.define("diode-dial");
DiodeIcon.define("diode-icon");
DiodeKeypad.define("diode-keypad");

/**
 * Changes how amounts are written, for the whole page. Call it once, before formatting anything.
 * `setMoneyStyle({ prefix: "", suffix: "\u00a0€", group: "\u00a0", decimal: "," })` writes “1 032,30 €”.
 */
export function setMoneyStyle(style) {
  setStyle(style);
  // Elements already on the page were drawn in the previous style.
  globalThis.document?.querySelectorAll("diode-grid, diode-keypad").forEach((element) => element.draw());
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
