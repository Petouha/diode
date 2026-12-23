// Amounts are whole cents: a floating point number would lose cents along the way.
// Same rules as Money.kt, and same test cases.

let style = { prefix: "$", suffix: "", group: ",", decimal: "." };
export const setStyle = (next) => { style = { ...style, ...next }; };
export const decimalSeparator = () => style.decimal;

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

/**
 * Spreads parts [name, cents] over dots, in order; whatever is left is free.
 * A part above zero always gets at least one dot, otherwise a small expense would not show.
 */
export function allocateDots(parts, total, count = 100) {
  const used = parts.reduce((sum, [, amount]) => sum + amount, 0);
  if (total <= 0 || used > total) return Array(count).fill("over");
  const out = [];
  let sum = 0;
  for (const [tone, amount] of parts) {
    if (amount <= 0) continue;
    sum += amount;
    const end = Math.min(count, Math.max(out.length + 1, Math.round((sum / total) * count)));
    while (out.length < end) out.push(tone);
  }
  while (out.length < count) out.push("free");
  return out;
}
