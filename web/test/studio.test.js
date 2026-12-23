import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { FORMATS, android, append, blank, center, create, layout, parse, place, problems, shift, stringify, svg, trim, word } from "../studio/drawing.js";

const DIR = new URL("../../drawings/", import.meta.url);
const logo = readFileSync(new URL("diode.txt", DIR), "utf8");

test("every drawing in the repository can be read", () => {
  for (const file of readdirSync(DIR)) assert.doesNotThrow(() => parse(readFileSync(new URL(file, DIR), "utf8")), file);
});
test("what is read back is what was written", () => {
  const drawing = parse(logo);
  assert.deepEqual(parse(stringify(drawing)), drawing);
});
test("an error names the row and what to do", () => {
  assert.throws(() => parse("format: icon\n\nww\nw"), /Row 2 is 1 dots wide instead of 2/);
  assert.throws(() => parse("wz"), /“z” is not an ink, row 1/);
  assert.throws(() => parse("format: icon\n\nwww"), /needs 9 × 9/);
  assert.throws(() => parse("format: poster\n\nw"), /Unknown format/);
  assert.throws(() => parse("format: constructor\n\nw"), /Unknown format/);
  assert.throws(() => parse(""), /empty/);
});
test("a dot in a corner is reported when the image is round", () => {
  const corner = (format) => problems({ format, grid: place(create(format).grid, ["w"], 0, 0) });
  assert.match(corner("icon")[0], /cropped to a circle/);
  assert.deepEqual(corner("x"), []);
});
test("no allowed dot leaves the circle Android guarantees", () => {
  for (const format of ["icon", "profile"]) {
    const { cols, rows } = FORMATS[format];
    const grid = blank(cols, rows).map((row, y) => [...row].map((_, x) => (problems({ format, grid: place(blank(cols, rows), ["w"], x, y) }).length ? "." : "w")).join(""));
    const { dots, radius } = layout({ format, grid }, 72, 72);
    assert.ok(dots.length > cols);
    for (const d of dots) assert.ok(Math.hypot(d.cx - 36, d.cy - 36) + radius <= 33.01, `${format} ${d.x},${d.y}`);
  }
});
test("dots fill the banners without overflowing", () => {
  for (const [format, f] of Object.entries(FORMATS).filter(([, f]) => f.width && !f.round)) {
    const { dots, radius } = layout({ format, grid: create(format).grid.map((r) => r.replaceAll(".", "w")) }, f.width, f.height);
    assert.equal(dots.length, f.cols * f.rows);
    for (const d of dots) assert.ok(d.cx >= radius && d.cy >= radius && d.cx <= f.width - radius && d.cy <= f.height - radius, format);
  }
});
test("exports have one circle per dot", () => {
  const drawing = parse(logo);
  const count = drawing.grid.join("").replaceAll(".", "").length;
  assert.equal(svg(drawing).match(/<circle/g).length, count);
  assert.equal(android(drawing).match(/M[\d.]/g).length, count);
  assert.match(android(drawing, { mono: true }), /fillAlpha="0.75"/);
});
test("shifting, centering and trimming", () => {
  const grid = ["w..", "...", "..."];
  assert.deepEqual(shift(grid, 1, 1), ["...", ".w.", "..."]);
  assert.deepEqual(shift(grid, -1, 0), blank(3, 3));
  assert.deepEqual(center(grid), ["...", ".w.", "..."]);
  assert.deepEqual(trim(grid), ["w"]);
  assert.equal(trim(blank(3, 3)), null);
});
test("a word goes beside the drawing, then below it, never over it", () => {
  assert.deepEqual(append(["w.......", "........"], ["rr"]), [".w...rr.", "........"]);
  assert.deepEqual(append(["ww", "..", "..", ".."], ["rr"]), ["ww", "..", "..", "rr"]);
  assert.equal(append(["ww", ".."], ["rr"]), null);
  assert.equal(append(["..", ".."], ["rrr"]), null);
});
test("writes a word, accents included", () => {
  assert.deepEqual(word("I"), [".www.", "..w..", "..w..", "..w..", "..w..", "..w..", ".www."]);
  assert.equal(word("Été").length, 9);
  assert.equal(new Set(word("Été").map((r) => r.length)).size, 1);
  assert.equal(word("漢"), null);
});
test("the exported logo is up to date with its drawing", () => {
  const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const res = "catalogue/src/main/res/drawable/";
  const drawing = parse(logo);
  assert.equal(read("web/icon.svg"), svg(drawing, { corner: 0.25 }));
  assert.equal(read(`${res}ic_foreground.xml`), android(drawing));
  assert.equal(read(`${res}ic_monochrome.xml`), android(drawing, { mono: true }));
});
