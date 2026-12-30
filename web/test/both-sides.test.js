import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { groups } from "../components.js";
import { iconNames } from "../lib/diode.js";

// A component exists on both sides, or not at all: see “How Diode grows” in docs/design-system.md.

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const kotlin = ["design/src/main/kotlin/com/petouha/diode", "money/src/main/kotlin/com/petouha/diode/money"]
  .flatMap((folder) => readdirSync(new URL(`../../${folder}/`, import.meta.url)).filter((name) => name.endsWith(".kt")).map((name) => read(`../../${folder}/${name}`)))
  .join("\n");
// `@Composable fun Name(`, `fun BoxScope.Name(`, `fun <T> Name(`: those that start with a capital draw something.
const onAndroid = new Set([...kotlin.matchAll(/^@Composable\nfun (?:<T> )?(?:\w+\.)?([A-Z]\w*)\(/gm)].map(([, name]) => name));
const components = groups.flatMap((group) => group.components);
// The frame of an app, its colors and its plain text: on the web, that is the page itself and its classes.
const FRAME = ["DiodeTheme", "DiodeScaffold", "DiodePages", "DiodeText", "DiodeIcon"];

test("every component of the site has its Android code, and that code exists", () => {
  assert.ok(onAndroid.size > 30, `only ${onAndroid.size} found: has the code changed shape?`);
  for (const { id, android, examples } of components) {
    const named = android?.match(/\b[A-Z]\w*(?=\()/g) ?? [];
    assert.ok(named.some((name) => onAndroid.has(name)), `${id} is missing on Android`);
    // An example that has no Android code has `web` instead.
    for (const example of examples) assert.ok(example.android || example.web, `${id}, “${example.title ?? "first example"}”`);
  }
});

test("every Android component is on the site", () => {
  const shown = components.map(({ android }) => android).join("\n");
  const missing = [...onAndroid].filter((name) => !FRAME.includes(name) && !new RegExp(`\\b${name}\\(`).test(shown));
  assert.deepEqual(missing, []);
});

test("every icon of the web exists on Android", () => {
  const glyphs = read("../../design/src/main/kotlin/com/petouha/diode/Icons.kt").match(/enum class DiodeGlyph \{([^}]+)\}/)[1];
  const names = glyphs.split(",").map((name) => name.trim().replace(/(?!^)[A-Z]/g, "-$&").toLowerCase());
  assert.deepEqual(iconNames.filter((name) => !names.includes(name)), []);
});
