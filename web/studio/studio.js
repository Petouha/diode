import { closeOnBackdrop, closeOnPull } from "../lib/diode.js";
import { BACKGROUND, EMPTY, FORMATS, INKS, MAX_SIDE, android, append, center, create, isCut, mirror, parse, place, problems, shift, size, stringify, svg, trim, word } from "./drawing.js";

const $ = (id) => document.getElementById(id);
const KEY = "diode-studio-1";
const HISTORY = 200;

// One drawing per format: going from the icon to the banner loses nothing.
let state = { format: "icon", name: "drawing", drawings: {} };
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved && Object.hasOwn(FORMATS, saved.format)) {
    const drawings = Object.entries(saved.drawings).filter(([, d]) => Object.hasOwn(FORMATS, d.format) && !problems(d).some((p) => !p.startsWith("A dot")));
    state = { format: saved.format, name: String(saved.name), drawings: Object.fromEntries(drawings) };
  }
} catch { /* Without storage the page still works, it just remembers nothing. */ }

let ink = "w";
let past = [];
let future = [];
let cursor = null;
let stroke = null;

const drawing = () => (state.drawings[state.format] ??= create(state.format));
const cols = () => drawing().grid[0].length;
const rows = () => drawing().grid.length;
const cut = (x, y) => isCut(state.format, cols(), rows(), x, y);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* see above */ } };

function remember() {
  past = [...past.slice(1 - HISTORY), { format: state.format, drawing: drawing() }];
  future = [];
}
function setGrid(grid) {
  state.drawings[state.format] = { format: state.format, grid };
  draw();
}
function change(grid) {
  remember();
  setGrid(grid);
}
function travel(from, to) {
  const step = from.pop();
  if (!step) return;
  to.push({ format: step.format, drawing: state.drawings[step.format] });
  state.format = step.format;
  state.drawings[step.format] = step.drawing;
  draw();
}

// ---- painting ----
function paint(x, y, value) {
  if (x < 0 || y < 0 || x >= cols() || y >= rows() || cut(x, y)) return;
  const { grid } = drawing();
  if (grid[y][x] === value) return;
  setGrid(grid.map((row, i) => (i === y ? row.slice(0, x) + value + row.slice(x + 1) : row)));
}
function cellAt(event) {
  const box = $("grid").querySelector("svg").getScreenCTM();
  return { x: Math.floor((event.clientX - box.e) / box.a), y: Math.floor((event.clientY - box.f) / box.d) };
}
function strokeTo(to) {
  // A quick stroke skips dots: connect the last two.
  const { x, y, value } = stroke;
  const steps = Math.max(1, Math.abs(to.x - x), Math.abs(to.y - y));
  for (let i = 1; i <= steps; i++) paint(Math.round(x + ((to.x - x) * i) / steps), Math.round(y + ((to.y - y) * i) / steps), value);
  Object.assign(stroke, to);
}
$("grid").addEventListener("pointerdown", (event) => {
  if (event.button) return;
  const at = cellAt(event);
  const old = drawing().grid[at.y]?.[at.x];
  if (old === undefined) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  cursor = null;
  remember();
  // Going over a dot with the same ink erases it: no need to switch tools to fix a mistake.
  stroke = { ...at, value: old === ink ? EMPTY : ink };
  paint(at.x, at.y, stroke.value);
});
$("grid").addEventListener("pointermove", (event) => { if (stroke) strokeTo(cellAt(event)); });
for (const end of ["pointerup", "pointercancel"]) $("grid").addEventListener(end, () => { stroke = null; });

$("grid").addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey) return;
  const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  const value = { 0: EMPTY, Backspace: EMPTY, Delete: EMPTY, " ": ink, 1: "w", 2: "g", 3: "r", 4: "d" }[event.key];
  if (!move && value === undefined) return;
  event.preventDefault();
  cursor ??= { x: Math.floor(cols() / 2), y: Math.floor(rows() / 2) };
  if (move) {
    cursor = { x: Math.min(cols() - 1, Math.max(0, cursor.x + move[0])), y: Math.min(rows() - 1, Math.max(0, cursor.y + move[1])) };
    draw();
  } else {
    remember();
    paint(cursor.x, cursor.y, value);
  }
});
document.addEventListener("keydown", (event) => {
  if (!(event.ctrlKey || event.metaKey) || event.target.matches("input, textarea")) return;
  const key = event.key.toLowerCase();
  if (key === "z") { event.preventDefault(); event.shiftKey ? travel(future, past) : travel(past, future); }
  if (key === "y") { event.preventDefault(); travel(future, past); }
});

// ---- drawing the page ----
function board() {
  const { grid } = drawing();
  const cells = grid.flatMap((row, y) => [...row].map((k, x) => {
    if (k !== EMPTY) return `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".42" fill="${INKS[k].color}"/>`;
    return cut(x, y) ? `<circle class="cut" cx="${x + 0.5}" cy="${y + 0.5}" r=".12"/>` : `<circle class="cell" cx="${x + 0.5}" cy="${y + 0.5}" r=".4"/>`;
  }));
  const at = cursor ? `<rect class="cursor" x="${cursor.x}" y="${cursor.y}" width="1" height="1" rx=".2"/>` : "";
  return `<svg viewBox="0 0 ${cols()} ${rows()}" aria-hidden="true">${cells.join("")}${at}</svg>`;
}
function preview() {
  const d = drawing(), f = FORMATS[state.format];
  const image = (side, name, options) => svg(d, options).replace("<svg", `<svg class="${name}" ${side ? `width="${side}" height="${side}"` : ""} aria-hidden="true"`);
  if (!f.round) return image(0, "wide") + (state.format === "glyph" ? image(48, "") + image(24, "") : "");
  const mono = f.android ? image(56, "round light", { mono: "#1B1B1B", background: null }) : "";
  return image(140, "round") + image(56, "round") + mono + image(28, "round");
}
function draw() {
  const d = drawing(), f = FORMATS[state.format], { width, height } = size(d);
  $("grid").innerHTML = board();
  $("preview").innerHTML = preview();
  $("info").textContent = `${cols()} × ${rows()} dots, image of ${width} × ${height}`;
  $("problem").textContent = problems(d)[0] ?? "";
  $("size").hidden = state.format !== "free";
  $("cols").value = cols();
  $("rows").value = rows();
  $("formats").querySelector(`[value="${state.format}"]`).checked = true;
  for (const button of $("exports").querySelectorAll("[data-only]")) button.hidden = button.dataset.only === "android" ? !f.android : button.dataset.only !== state.format;
  $("moves").querySelector('[data-do="undo"]').disabled = !past.length;
  $("moves").querySelector('[data-do="redo"]').disabled = !future.length;
  $("done").textContent = "";
  save();
}

$("formats").innerHTML = Object.entries(FORMATS).map(([id, f]) => `<label class="diode-chip"><input type="radio" name="format" value="${id}">${f.name}</label>`).join("");
$("inks").innerHTML = [...Object.entries(INKS), [EMPTY, { name: "Eraser", color: "transparent" }]]
  .map(([k, i]) => `<label class="diode-chip"><input type="radio" name="ink" value="${k}" ${k === ink ? "checked" : ""}><i class="${k === EMPTY ? "none" : ""}" style="--ink:${i.color}"></i>${i.name}</label>`).join("");
const tool = (action, label, icon, turn = "") => `<button type="button" class="diode-icon-button" data-do="${action}" aria-label="${label}" title="${label}"><diode-icon name="${icon}" class="${turn}"></diode-icon></button>`;
$("moves").innerHTML = tool("undo", "Undo", "undo") + tool("redo", "Redo", "restart") + tool("left", "Move left", "chevron-left") + tool("up", "Move up", "chevron-left", "up")
  + tool("down", "Move down", "chevron-left", "down") + tool("right", "Move right", "chevron-right")
  + '<button type="button" class="diode-button diode-button--quiet" data-do="center">Center</button><button type="button" class="diode-button diode-button--quiet" data-do="mirror">Mirror</button><button type="button" class="diode-button diode-button--quiet" data-do="clear">Clear</button>';
$("exports").innerHTML = `<button type="button" class="diode-button diode-button--primary" data-do="png">Download the PNG</button>
  <button type="button" class="diode-button" data-do="svg">SVG</button>
  <button type="button" class="diode-button" data-do="text">Text</button>
  <button type="button" class="diode-button" data-do="icon" data-only="android">Icon</button>
  <button type="button" class="diode-button" data-do="mono" data-only="android">Monochrome</button>
  <button type="button" class="diode-button" data-do="glyph" data-only="glyph">For Diode</button>`;

// ---- actions ----
const fileName = () => $("name").value.trim().toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "drawing";
function download(name, blob) {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  $("done").textContent = `${name} downloaded.`;
}
const xml = (name, content) => download(name, new Blob([content], { type: "application/xml" }));
async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    $("done").textContent = message;
  } catch {
    $("done").textContent = "The browser refused to copy. Select the text and copy it yourself.";
  }
}
async function png() {
  const { width, height } = size(drawing());
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(svg(drawing()).replace("<svg", `<svg width="${width}" height="${height}"`))}`;
  await image.decode();
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  canvas.getContext("2d").drawImage(image, 0, 0);
  canvas.toBlob((blob) => download(`${fileName()}.png`, blob), "image/png");
}
const actions = {
  undo: () => travel(past, future),
  redo: () => travel(future, past),
  left: () => change(shift(drawing().grid, -1, 0)),
  right: () => change(shift(drawing().grid, 1, 0)),
  up: () => change(shift(drawing().grid, 0, -1)),
  down: () => change(shift(drawing().grid, 0, 1)),
  center: () => change(center(drawing().grid)),
  mirror: () => change(mirror(drawing().grid)),
  clear: () => change(create(state.format, cols(), rows()).grid),
  png,
  svg: () => xml(`${fileName()}.svg`, svg(drawing(), { corner: FORMATS[state.format].round ? 0.25 : 0 })),
  icon: () => xml("ic_foreground.xml", android(drawing())),
  mono: () => xml("ic_monochrome.xml", android(drawing(), { mono: true })),
  glyph: () => copy(`[${drawing().grid.map((r) => `"${r.replace(/[^.]/g, "#")}"`).join(", ")}]`, "Copied, ready to paste into tokens/dots.json."),
  text() {
    $("text").value = stringify(drawing());
    $("text-error").textContent = "";
    $("sheet").showModal();
  },
};
document.addEventListener("click", ({ target }) => {
  const button = target.closest("[data-do]");
  if (button) actions[button.dataset.do]();
});
$("inks").addEventListener("change", ({ target }) => { ink = target.value; });
$("formats").addEventListener("change", ({ target }) => {
  const from = trim(drawing().grid);
  state.format = target.value;
  cursor = null;
  // A format that is still empty takes over the current drawing, if it fits.
  if (from && !trim(drawing().grid) && from[0].length <= cols() && from.length <= rows()) {
    const next = { format: state.format, grid: center(from, cols(), rows()) };
    if (!problems(next).length) state.drawings[state.format] = next;
  }
  draw();
});
$("size").addEventListener("change", () => {
  const clamp = (id) => Math.min(MAX_SIDE, Math.max(1, Math.round(Number($(id).value)) || 1));
  const [w, h] = [clamp("cols"), clamp("rows")];
  cursor = null;
  change(place(create("free", w, h).grid, drawing().grid, 0, 0));
});
$("size").addEventListener("submit", (event) => event.preventDefault());
$("writing").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("word").value.trim();
  if (!text) return;
  const stamp = word(text, ink === EMPTY ? "w" : ink);
  const next = stamp && append(drawing().grid, stamp);
  $("word-error").textContent = !stamp ? "One of these letters does not exist in dots." : !next ? `No room: this word takes ${stamp[0].length} × ${stamp.length} dots.` : "";
  if (next) change(next);
});
$("name").value = state.name;
$("name").addEventListener("input", () => { state.name = $("name").value; save(); });
$("apply").addEventListener("click", () => {
  try {
    const next = parse($("text").value);
    state.format = next.format;
    cursor = null;
    remember();
    state.drawings[next.format] = next;
    $("sheet").close();
    draw();
  } catch (error) {
    $("text-error").textContent = error.message;
  }
});
$("copy").addEventListener("click", () => copy($("text").value, "Text copied.").then(() => $("sheet").close()));
closeOnBackdrop($("sheet"));
closeOnPull($("sheet"));
$("grid").style.background = BACKGROUND;
draw();
