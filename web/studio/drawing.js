// A dot drawing: read it, check it, export it. No browser and no files here, so that
// the page and the command give exactly the same result.
import { dotGlyphs, tokens } from "../lib/tokens.js";

const color = (name) => tokens.color[name].dark;

/** One letter per ink. `mono`: its opacity in a themed icon, where color disappears. */
export const INKS = {
  w: { name: "White", color: color("text"), mono: 1 },
  g: { name: "Gray", color: color("outline"), mono: 0.5 },
  r: { name: "Red", color: color("signal"), mono: 0.75 },
  d: { name: "Unlit", color: color("control"), mono: 0.25 },
};
export const EMPTY = ".";
export const BACKGROUND = color("page");

/** `round`: the image is shown in a circle. Banners share 48 columns or 16 rows, so a drawing can move from one to another. */
export const FORMATS = {
  icon: { name: "Android icon", cols: 9, rows: 9, width: 512, height: 512, round: true, android: true },
  profile: { name: "Profile picture", cols: 11, rows: 11, width: 1024, height: 1024, round: true },
  repo: { name: "Repository image", cols: 48, rows: 24, width: 1280, height: 640 },
  x: { name: "X banner", cols: 48, rows: 16, width: 1500, height: 500 },
  linkedin: { name: "LinkedIn banner", cols: 64, rows: 16, width: 1584, height: 396 },
  glyph: { name: "Glyph", cols: 7, rows: 7, width: 512, height: 512 },
  free: { name: "Free size", cols: 16, rows: 16 },
};
export const MAX_SIDE = 96;

const RADIUS = 0.42;
const FREE_PITCH = 40;

export const blank = (cols, rows) => Array.from({ length: rows }, () => EMPTY.repeat(cols));

export function create(format, cols, rows) {
  const f = FORMATS[format];
  const free = format === "free";
  return { format, grid: blank(free && cols ? cols : f.cols, free && rows ? rows : f.rows) };
}

/** True if this dot disappears when the image is cropped to a circle. */
export function isCut(format, cols, rows, x, y) {
  return !!FORMATS[format].round && Math.hypot(x - (cols - 1) / 2, y - (rows - 1) / 2) > Math.max(cols, rows) / 2;
}

/** Reads “format: icon”, an empty line, then the grid. */
export function parse(text) {
  const lines = text.replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);
  const head = {};
  while (/^[a-z]+\s*:/.test(lines[0] ?? "")) {
    const [key, ...rest] = lines.shift().split(":");
    head[key.trim()] = rest.join(":").trim();
  }
  const format = head.format ?? "free";
  if (!Object.hasOwn(FORMATS, format)) throw new Error(`Unknown format: ${format}. Choose from ${Object.keys(FORMATS).join(", ")}.`);
  // “#” is how Diode's own characters are written, with a single ink.
  const drawing = { format, grid: lines.map((l) => l.replaceAll("#", "w")) };
  const [problem] = problems(drawing);
  if (problem) throw new Error(problem);
  return drawing;
}

export const stringify = ({ format, grid }) => `format: ${format}\n\n${grid.join("\n")}\n`;

export function problems({ format, grid }) {
  const f = FORMATS[format];
  const out = [];
  const cols = grid[0]?.length ?? 0;
  if (!cols) return ["The drawing is empty."];
  if (Math.max(cols, grid.length) > MAX_SIDE) return [`The grid is more than ${MAX_SIDE} dots on a side.`];
  grid.forEach((row, y) => {
    if (row.length !== cols) out.push(`Row ${y + 1} is ${row.length} dots wide instead of ${cols}.`);
    const unknown = [...row].find((k) => k !== EMPTY && !Object.hasOwn(INKS, k));
    if (unknown) out.push(`“${unknown}” is not an ink, row ${y + 1}. Choose from ${Object.keys(INKS).join(", ")}, or a period for empty.`);
  });
  if (out.length) return out;
  if (format !== "free" && (cols !== f.cols || grid.length !== f.rows)) {
    out.push(`${f.name} needs ${f.cols} × ${f.rows} dots, not ${cols} × ${grid.length}.`);
  } else if (dots({ format, grid }).some((d) => isCut(format, cols, grid.length, d.x, d.y))) {
    out.push("A dot sits in a corner: it will disappear when the image is cropped to a circle.");
  }
  return out;
}

function dots({ grid }) {
  return grid.flatMap((row, y) => [...row].flatMap((ink, x) => (ink === EMPTY ? [] : [{ x, y, ink }])));
}

/** Places the dots in a `width` × `height` image. The pitch depends only on the format, never on the drawing. */
export function layout(drawing, width, height) {
  const f = FORMATS[drawing.format];
  const cols = drawing.grid[0].length, rows = drawing.grid.length;
  // Android guarantees a circle of 66 out of the 72 visible. A profile picture keeps the same margin.
  const pitch = f.round
    ? ((Math.min(width, height) / 2) * (33 / 36)) / (Math.max(cols, rows) / 2 + RADIUS)
    : Math.min(width / cols, height / rows);
  return {
    pitch,
    radius: pitch * RADIUS,
    dots: dots(drawing).map((d) => ({ ...d, cx: width / 2 + (d.x - (cols - 1) / 2) * pitch, cy: height / 2 + (d.y - (rows - 1) / 2) * pitch })),
  };
}

export function size(drawing) {
  const { width, height } = FORMATS[drawing.format];
  return width ? { width, height } : { width: drawing.grid[0].length * FREE_PITCH, height: drawing.grid.length * FREE_PITCH };
}

const n = (value) => String(Math.round(value * 100) / 100);
const byInk = (list) => Object.keys(INKS).map((ink) => [ink, list.filter((d) => d.ink === ink)]).filter(([, l]) => l.length);

/** `mono`: a single color, like a themed icon. `background`: null for a transparent one. */
export function svg(drawing, { mono = null, background = BACKGROUND, corner = 0 } = {}) {
  const { width, height } = size(drawing);
  const { radius, dots: placed } = layout(drawing, width, height);
  const back = background ? `<rect width="${width}" height="${height}"${corner ? ` rx="${n(width * corner)}"` : ""} fill="${background}"/>` : "";
  const groups = byInk(placed).map(([ink, list]) => {
    const paint = mono ? `fill="${mono}" opacity="${INKS[ink].mono}"` : `fill="${INKS[ink].color}"`;
    return `<g ${paint}>${list.map((d) => `<circle cx="${n(d.cx)}" cy="${n(d.cy)}" r="${n(radius)}"/>`).join("")}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${back}${groups.join("")}</svg>`;
}

/** The Android icon: 108 on a side, of which the middle 72 are visible. */
export function android(drawing, { mono = false } = {}) {
  const { radius, dots: placed } = layout(drawing, 72, 72);
  const r = n(radius), wide = n(2 * Number(r));
  const paths = byInk(placed).map(([ink, list]) => {
    const paint = mono ? `android:fillColor="#FFFFFF" android:fillAlpha="${INKS[ink].mono}"` : `android:fillColor="${INKS[ink].color}"`;
    const d = list.map((p) => `M${n(p.cx + 18 - radius)},${n(p.cy + 18)}a${r},${r} 0,1 1,${wide} 0a${r},${r} 0,1 1,-${wide} 0`).join("");
    return `    <path ${paint} android:pathData="${d}" />`;
  });
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- Drawn with Diode Studio: change the drawing, not this file. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
${paths.join("\n")}
</vector>
`;
}

/** A word in Diode's characters, as grid rows. Null if a letter does not exist. */
export function word(text, ink = "w") {
  const glyphs = [...text.toUpperCase()].map((c) => (Object.hasOwn(dotGlyphs, c) ? dotGlyphs[c] : null));
  if (!glyphs.length || glyphs.includes(null)) return null;
  // An accented letter has two more rows at the top, a cedilla at the bottom.
  const isLow = (i) => glyphs[i].length > 7 && [...text.toUpperCase()][i] === "Ç";
  const above = glyphs.map((g, i) => (g.length > 7 && !isLow(i) ? 2 : 0));
  const top = Math.max(...above);
  const height = Math.max(...glyphs.map((g, i) => top - above[i] + g.length));
  return Array.from({ length: height }, (_, y) =>
    glyphs.map((g, i) => g[y - top + above[i]] ?? EMPTY.repeat(g[0].length)).join(EMPTY).replaceAll("#", ink));
}

/** Puts `stamp` on the grid, its corner at (left, top). What sticks out is cut, empty dots erase nothing. */
export function place(grid, stamp, left, top) {
  return grid.map((row, y) => [...row].map((old, x) => {
    const ink = stamp[y - top]?.[x - left];
    return ink && ink !== EMPTY ? ink : old;
  }).join(""));
}

/** Adds `stamp` beside the drawing, or below it, and centers the whole. Null if there is no room. */
export function append(grid, stamp) {
  const cols = grid[0].length, rows = grid.length;
  const core = trim(grid);
  const fits = (w, h) => w <= cols && h <= rows;
  const [w, h] = [stamp[0].length, stamp.length];
  if (!core) return fits(w, h) ? center(place(blank(cols, rows), stamp, 0, 0)) : null;
  const [cw, ch] = [core[0].length, core.length];
  const beside = [cw + 3 + w, Math.max(ch, h)], below = [Math.max(cw, w), ch + 2 + h];
  if (fits(...beside)) {
    const both = place(place(blank(...beside), core, 0, Math.floor((beside[1] - ch) / 2)), stamp, cw + 3, Math.floor((beside[1] - h) / 2));
    return center(both, cols, rows);
  }
  if (fits(...below)) {
    const both = place(place(blank(...below), core, Math.floor((below[0] - cw) / 2), 0), stamp, Math.floor((below[0] - w) / 2), ch + 2);
    return center(both, cols, rows);
  }
  return null;
}

export function shift(grid, dx, dy) {
  return place(blank(grid[0].length, grid.length), grid, dx, dy);
}

export const mirror = (grid) => grid.map((row) => [...row].reverse().join(""));

/** The drawing without the empty space around it, or null if there is nothing. */
export function trim(grid) {
  const lit = dots({ grid });
  if (!lit.length) return null;
  const xs = lit.map((d) => d.x), ys = lit.map((d) => d.y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  return grid.slice(Math.min(...ys), Math.max(...ys) + 1).map((row) => row.slice(left, right + 1));
}

/** The drawing in the middle of a grid of this size. */
export function center(grid, cols = grid[0].length, rows = grid.length) {
  const core = trim(grid);
  const empty = blank(cols, rows);
  return core ? place(empty, core, Math.floor((cols - core[0].length) / 2), Math.floor((rows - core.length) / 2)) : empty;
}
