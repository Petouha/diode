#!/usr/bin/env node
// Diode Studio on the command line. See “Diode Studio” in README.md.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { FORMATS, INKS, BACKGROUND, android, layout, parse, size, svg, word } from "../web/studio/drawing.js";
import { Image } from "./png.mjs";

const HELP = `node scripts/draw.mjs check <drawing.txt…>
node scripts/draw.mjs view <drawing.txt…> [-o sheet.png]     compares them large, small and in monochrome
node scripts/draw.mjs export <drawing.txt> <folder>
node scripts/draw.mjs word <TEXT>                            writes it in Diode's characters`;

const nameOf = (path) => basename(path, extname(path));
const load = (path) => {
  try {
    return { name: nameOf(path), drawing: parse(readFileSync(path, "utf8")) };
  } catch (error) {
    throw new Error(`${path}: ${error.message}`);
  }
};

/** Draws into `image`, starting at (left, top). `mono`: [ink, background]. */
function paint(image, drawing, left, top, width, height, mono) {
  const { radius, dots } = layout(drawing, width, height);
  if (FORMATS[drawing.format].round) image.circle(left + width / 2, top + height / 2, width / 2, mono ? mono[1] : BACKGROUND);
  for (const d of dots) image.circle(left + d.cx, top + d.cy, radius, mono ? mono[0] : INKS[d.ink].color, mono ? INKS[d.ink].mono : 1);
}

function render(drawing) {
  const { width, height } = size(drawing);
  const image = new Image(width, height, BACKGROUND);
  const { radius, dots } = layout(drawing, width, height);
  for (const d of dots) image.circle(d.cx, d.cy, radius, INKS[d.ink].color);
  return image.png();
}

/** One column per drawing: large, then at the sizes where it will really be seen. */
function sheet(items) {
  const GAP = 32, BIG = 320;
  const cells = items.map(({ drawing }) => {
    const { width, height } = size(drawing);
    const scale = BIG / Math.max(width, height);
    return { drawing, round: FORMATS[drawing.format].round, w: width * scale, h: height * scale };
  });
  const top = Math.max(...cells.map((c) => c.h));
  const image = new Image(GAP + cells.length * (BIG + GAP), Math.round(GAP * 3 + top + 96), "#5A5A5A");
  cells.forEach(({ drawing, round, w, h }, i) => {
    const left = GAP + i * (BIG + GAP);
    const tile = (x, y, tw, th, mono) => {
      if (!round) for (let py = Math.round(y); py < Math.round(y + th); py++) for (let px = Math.round(x); px < Math.round(x + tw); px++) image.data.fill(0, (py * image.width + px) * 3, (py * image.width + px) * 3 + 3);
      paint(image, drawing, x, y, tw, th, mono);
    };
    tile(left, GAP, w, h);
    const y = GAP * 2 + top;
    if (round) {
      tile(left, y, 96, 96);
      tile(left + 112, y, 96, 96, ["#1B1B1B", "#DCDCDC"]);
      tile(left + 224, y, 48, 48);
    } else tile(left, y, w * 0.3, h * 0.3);
  });
  return image.png();
}

function run([command, ...args]) {
  if (command === "check" && args.length) {
    for (const path of args) {
      const { drawing } = load(path);
      console.log(`${path}: ${FORMATS[drawing.format].name}, ${drawing.grid[0].length} × ${drawing.grid.length}, good`);
    }
  } else if (command === "view" && args.length) {
    const at = args.indexOf("-o");
    const [, out = "sheet.png"] = at < 0 ? [] : args.splice(at, 2);
    writeFileSync(out, sheet(args.map(load)));
    console.log(out);
  } else if (command === "export" && args.length === 2) {
    const { name, drawing } = load(args[0]);
    const files = { [`${name}.svg`]: svg(drawing, { corner: FORMATS[drawing.format].round ? 0.25 : 0 }), [`${name}.png`]: render(drawing) };
    if (FORMATS[drawing.format].android) Object.assign(files, { "ic_foreground.xml": android(drawing), "ic_monochrome.xml": android(drawing, { mono: true }) });
    mkdirSync(args[1], { recursive: true });
    for (const [file, content] of Object.entries(files)) {
      writeFileSync(join(args[1], file), content);
      console.log(join(args[1], file));
    }
  } else if (command === "word" && args.length === 1) {
    const rows = word(args[0]);
    if (!rows) throw new Error("One of these letters does not exist in tokens/dots.json.");
    console.log(rows.join("\n"));
  } else {
    console.log(HELP);
    process.exitCode = 1;
  }
}

try {
  run(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
