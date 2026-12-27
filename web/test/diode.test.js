import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, test } from "node:test";
import { allocateDots, columnDots, iconNames, monthDays } from "../lib/diode.js";
import { digits, format, parse, setMoneyStyle, typeAmount } from "../lib/money.js";
import { dotGlyphs, tokens } from "../lib/tokens.js";

const NBSP = "\u00a0";
const ENGLISH = { prefix: "$", suffix: "", group: ",", decimal: "." };
const FRENCH = { prefix: "", suffix: `${NBSP}€`, group: NBSP, decimal: "," };
const type = (...keys) => keys.reduce((typed, key) => typeAmount(typed, key), "");
afterEach(() => setMoneyStyle(ENGLISH));

const count = (parts, total) => {
  const out = {};
  for (const tone of allocateDots(parts, total)) out[tone] = (out[tone] ?? 0) + 1;
  return out;
};

test("the module imports without a browser", () => {
  assert.equal(globalThis.HTMLElement, undefined);
  assert.ok(iconNames.includes("plus"));
});

test("every icon of Android exists on the web", () => {
  const kotlin = readFileSync(new URL("../../design/src/main/kotlin/com/petouha/diode/Icons.kt", import.meta.url), "utf8");
  for (const name of kotlin.match(/enum class DiodeGlyph \{([^}]+)\}/)[1].split(",")) {
    const web = name.trim().replace(/(?!^)[A-Z]/g, "-$&").toLowerCase();
    assert.ok(iconNames.includes(web), web);
  }
});

test("a month starts on the right day of the week", () => {
  assert.equal(monthDays(2026, 12)[0], "2026-11-30");
  assert.equal(monthDays(2026, 12, 0)[0], "2026-11-29");
  // February 2027 starts on a Monday, and January follows December.
  assert.equal(monthDays(2027, 2)[0], "2027-02-01");
  assert.equal(monthDays(2026, 12)[41], "2027-01-10");
  assert.equal(monthDays(2028, 2).filter((day) => day.startsWith("2028-02")).length, 29);
});

test("shows cents only when there are some", () => {
  assert.equal(format(60000), "$600");
  assert.equal(format(2350), "$23.50");
  assert.equal(format(5), "$0.05");
  assert.equal(format(103230), "$1,032.30");
  assert.equal(format(123456700), "$1,234,567");
  assert.equal(format(-58030), "-$580.30");
  assert.equal(digits(-58030), "-580.30");
});

test("reads an input", () => {
  assert.equal(parse("23.5"), 2350);
  assert.equal(parse("$ 23.50"), 2350);
  assert.equal(parse("1,200"), 120000);
  assert.equal(parse("1,234,567.89"), 123456789);
  assert.equal(parse("12."), 1200);
  for (const bad of ["", "abc", "12.345", "1.2.3", "23,5", ",200", "-5"]) assert.equal(parse(bad), null, bad);
});

test("the keypad only produces readable amounts", () => {
  assert.equal(type("decimal"), "0.");
  assert.equal(type("0", "5"), "5");
  assert.equal(type("4", "decimal", "2", "decimal", "5", "9"), "4.25");
  assert.equal(type("4", "2", "erase"), "4");
  assert.equal(type("erase"), "");
  assert.equal(typeAmount("9999999", "9"), "9999999");
});

test("writes and reads French euros", () => {
  setMoneyStyle(FRENCH);
  assert.equal(format(60000), `600${NBSP}€`);
  assert.equal(format(2350), `23,50${NBSP}€`);
  assert.equal(format(5), `0,05${NBSP}€`);
  assert.equal(format(103230), `1${NBSP}032,30${NBSP}€`);
  assert.equal(format(123456700), `1${NBSP}234${NBSP}567${NBSP}€`);
  assert.equal(format(-58030), `-580,30${NBSP}€`);
  assert.equal(parse(format(103230)), 103230);
  assert.equal(parse("23,5"), 2350);
  assert.equal(parse("23.50 €"), 2350);
  assert.equal(parse("1 200"), 120000);
  assert.equal(parse("12,"), 1200);
  for (const bad of ["", "abc", "12,345"]) assert.equal(parse(bad), null);
  assert.equal(type("4", "decimal", "2", "decimal", "5", "9"), "4,25");
});

test("a dot that separates thousands is not a decimal separator", () => {
  setMoneyStyle({ prefix: "", suffix: " €", group: ".", decimal: "," });
  assert.equal(format(103230), "1.032,30 €");
  assert.equal(parse("1.200"), 120000);
  assert.equal(parse("23.50"), null);
});

test("one dot is one percent of the total", () => {
  assert.deepEqual(count([["unlit", 1010], ["signal", 20], ["dim", 300]], 2000), { unlit: 51, signal: 1, dim: 15, lit: 33 });
});

test("a small part always gets its dot, going over turns everything red", () => {
  assert.equal(count([["unlit", 500], ["signal", 1]], 2000).signal, 1);
  assert.deepEqual(count([["unlit", 2001]], 2000), { signal: 100 });
});

test("a column fills with its share, something small still shows, and nothing overflows", () => {
  assert.deepEqual([0, 0.5, 1].map((share) => columnDots(share)), [0, 21, 42]);
  assert.equal(columnDots(0.001), 1);
  assert.equal(columnDots(1.4), 42);
});

test("every displayed amount has its dot characters", () => {
  for (const char of digits(-123456789)) assert.ok(dotGlyphs[char], char);
});

const sheets = () => ["diode.css", "money.css"].map((name) => readFileSync(new URL(`../lib/${name}`, import.meta.url), "utf8")).join("\n");

test("nothing depends on money", () => {
  for (const name of ["diode.js", "element.js", "diode.css", "diode.d.ts"]) {
    assert.doesNotMatch(readFileSync(new URL(`../lib/${name}`, import.meta.url), "utf8"), /money|keypad/i, name);
  }
});

test("no hardcoded color in the style sheets", () => {
  const css = sheets();
  assert.deepEqual(css.match(/#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(|\b(?:white|black)\b(?!-)/gi), null);
});

test("every token in use exists", () => {
  const css = sheets();
  const declared = readFileSync(new URL("../lib/tokens.css", import.meta.url), "utf8");
  for (const name of new Set(css.match(/--diode-[\w-]+/g))) assert.ok(declared.includes(`${name}:`), name);
  assert.ok(Object.keys(tokens.color).length > 10);
});
