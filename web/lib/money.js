// Optional: money, and nothing else in Diode depends on it.
// Amounts are whole cents: a floating point number would lose cents along the way.
// Same rules as Money.kt, and same test cases.
import "./diode.js"; // <diode-icon>, on the erase key
import { DiodeElement } from "./element.js";

let style = { prefix: "$", suffix: "", group: ",", decimal: "." };

/**
 * Changes how amounts are written, for the whole page. Call it once, before formatting anything.
 * `setMoneyStyle({ prefix: "", suffix: "\u00a0€", group: "\u00a0", decimal: "," })` writes “1 032,30 €”.
 */
export function setMoneyStyle(next) {
  style = { ...style, ...next };
  // Keypads already on the page were drawn in the previous style.
  globalThis.document?.querySelectorAll("diode-keypad").forEach((element) => element.draw());
}

/** 103230 becomes “1,032.30”, 60000 becomes “600”. */
export function digits(cents) {
  const n = Math.abs(cents);
  const whole = String(Math.floor(n / 100)).replace(/\B(?=(\d{3})+$)/g, () => style.group);
  const rest = n % 100;
  return (cents < 0 ? "-" : "") + whole + (rest ? style.decimal + String(rest).padStart(2, "0") : "");
}

export function format(cents) {
  return (cents < 0 ? "-" : "") + withSymbol(digits(Math.abs(cents)));
}

/** Puts the currency symbol around an amount that is still being typed. */
export function withSymbol(typed) {
  return style.prefix + typed + style.suffix;
}

/**
 * Reads an input (“23.5”, “1,200”) as cents, or null if it is not an amount.
 * A dot also reads as the decimal separator, unless it separates thousands.
 */
export function parse(input) {
  const bare = (text) => String(text).replace(/\s/g, "");
  const group = bare(style.group);
  let text = bare(input);
  for (const symbol of [style.prefix, style.suffix].map(bare)) if (symbol) text = text.replaceAll(symbol, "");
  if (group !== ".") text = text.replaceAll(".", style.decimal);
  const [head, rest = "", ...extra] = text.split(style.decimal);
  // “1,200” is grouped, “23,5” is not: refused rather than read as 235.
  const groups = group ? head.split(group) : [head];
  const whole = groups.join("");
  const valid = !extra.length && groups[0] && groups.slice(1).every((g) => g.length === 3) && /^\d{1,7}$/.test(whole) && /^\d{0,2}$/.test(rest);
  return valid ? Number(whole) * 100 + Number(rest.padEnd(2, "0")) : null;
}

/** Applies a key (“0” to “9”, “decimal” or “erase”) without ever producing an invalid amount. */
export function typeAmount(current, key) {
  const at = current.indexOf(style.decimal);
  if (key === "erase") return current.slice(0, -1);
  if (key === "decimal") return at >= 0 ? current : (current || "0") + style.decimal;
  if (at >= 0 ? current.length - at > 2 : current.length >= 7) return current;
  return current === "0" ? key : current + key;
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
    decimal.textContent = style.decimal;
  }
}

DiodeKeypad.define("diode-keypad");
