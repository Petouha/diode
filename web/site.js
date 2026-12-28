import { groups } from "./components.js";
import { closeOnBackdrop, iconNames } from "./lib/diode.js";
import { tokens } from "./lib/tokens.js";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escape = (text) => String(text).replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const root = document.documentElement;

// ---- code ----
// One choice of platform for the whole site, kept for the next visit.
let platform = "Web";
try { platform = localStorage.getItem("diode-platform") ?? platform; } catch {}

/** `code`: `{ Web, Android }`, either of which can be missing. */
const codeBlock = (code) => {
  const names = Object.keys(code).filter((name) => code[name]);
  const shown = names.includes(platform) ? platform : names[0];
  return `<div class="code"><div class="bar">${names
    .map((name) => (names.length > 1 ? `<button type="button" data-platform="${name}" aria-pressed="${name === shown}">${name}</button>` : `<span>${name}</span>`))
    .join("")}<button type="button" data-copy>Copy</button></div>${names
    .map((name) => `<pre tabindex="0" data-for="${name}" ${name === shown ? "" : "hidden"}><code>${escape(code[name]).replace(/"[^"\n]*"/g, "<i>$&</i>")}</code></pre>`)
    .join("")}</div>`;
};

/** The body of a function, as it is written in components.js. */
function source(run) {
  const lines = run.toString().split("\n").slice(1, -1);
  const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.search(/\S/)));
  return lines.map((line) => line.slice(indent)).join("\n");
}
const webCode = ({ html, imports, run }) =>
  html + (run ? `\n\n<script type="module">\n${imports ? `${imports}\n\n` : ""}${source(run)}\n</script>` : "");

const example = (e) => `<div class="example">
  <div class="preview${e.stage ? " stage" : ""}" ${e.stage ? `style="height:${e.stage}px"` : ""}><div class="${e.row ? "inline" : "stacked"}" style="max-width:${e.width ?? 420}px">${e.html}</div></div>
  ${codeBlock({ Web: webCode(e), Android: e.android })}
</div>`;

const table = (head, rows) => `<table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows
  .map((row) => `<tr>${row.map((cell, i) => `<td data-l="${head[i]}">${i === 0 || (i === 2 && cell) ? `<code>${escape(cell)}</code>` : escape(cell)}</td>`).join("")}</tr>`)
  .join("")}</tbody></table>`;

// ---- pages ----
const all = groups.flatMap((group) => group.components);
const card = (c) => `<a class="card" href="#${c.id}"><form inert>${c.thumb}</form><span>${c.name}${c.isNew ? "<em>New</em>" : ""}</span></a>`;

const componentPage = (c) => {
  const [main, ...others] = c.examples;
  return `<h1>${c.name}</h1><p class="lead">${escape(c.text)}</p>${example(main)}
  ${c.setup ? `<h2>Setup</h2>${codeBlock({ Web: c.setup })}` : ""}
  ${others.length ? `<h2>Examples</h2>${others.map((e) => `<h3>${e.title}</h3>${e.text ? `<p>${escape(e.text)}</p>` : ""}${example(e)}`).join("")}` : ""}
  ${c.rules ? `<h2>Guidelines</h2><ul>${c.rules.map((rule) => `<li>${escape(rule)}</li>`).join("")}</ul>` : ""}
  <h2>API reference</h2><h3>Web</h3>${table(["Name", "Type", "Default", "Description"], c.api)}
  ${c.android ? `<h3>Android</h3>${codeBlock({ Android: c.android })}` : ""}${c.webOnly ? "<h3>Android</h3><p>Not on Android yet.</p>" : ""}`;
};

const MOTION = {
  html: `<diode-dots large id="figure" text="37%"></diode-dots>
<diode-grid id="grid" total="100" unlit="63"></diode-grid>
<diode-meter id="meter" progress="0.37"></diode-meter>
<button type="button" class="diode-button" id="change">Change it</button>`,
  run() {
    const values = [82, 15, 64, 37];
    let turn = 0;
    document.querySelector("#change").addEventListener("click", () => {
      const value = values[turn++ % values.length];
      document.querySelector("#figure").text = `${value}%`;
      document.querySelector("#grid").unlit = 100 - value;
      document.querySelector("#meter").progress = value / 100;
    });
  },
};
const STATES = {
  row: true,
  html: `<button type="button" class="diode-icon-button" id="play" aria-label="Play">
  <diode-icon name="play"></diode-icon>
</button>`,
  run() {
    const play = document.querySelector("#play");
    play.addEventListener("click", () => {
      const icon = play.querySelector("diode-icon");
      const playing = icon.name === "play";
      icon.name = playing ? "pause" : "play";
      play.setAttribute("aria-label", playing ? "Pause" : "Play");
    });
  },
};
let charged = false;
const INSTALL_WEB = `npm install github:Petouha/diode`;
const start = [
  {
    id: "introduction", name: "Introduction", wide: true,
    html: () => `<div class="hero"><h1>Components for anything you can count</h1>
      <p class="lead">Diode is a dot-matrix component library for the web and Android, inspired by Nothing OS. Plain HTML and CSS, so it works with every framework.</p>
      <div class="inline"><a class="diode-button diode-button--primary" href="#components">Browse components</a><a class="diode-button" href="#installation">Install</a></div></div>
      <form class="show">
        <div class="diode-tiles">
          <section class="diode-tile diode-tile--banner" id="site-hero"><diode-dots large text="37%"></diode-dots><p class="diode-body">about 9 hours left</p><diode-grid total="100" unlit="59" signal="4" label="37% left"></diode-grid><ul class="diode-legend"><li><i></i>Left</li><li><i data-tone="signal"></i>Last hour</li><li><i data-tone="unlit"></i>Used</li></ul></section>
          <div class="diode-tile diode-tile--dial"><diode-dial value="22" total="31" text="Dec" label="December 22"></diode-dial></div>
          <div class="diode-tile diode-tile--square diode-tile--now"><diode-dots text="Outside"></diode-dots><div><p class="diode-title">18°</p><p class="diode-support">Light rain</p></div></div>
        </div>
        <div class="stacked">
          <fieldset class="diode-segmented" aria-label="Period"><label><input type="radio" name="p">Week</label><label><input type="radio" name="p" checked>Month</label><label><input type="radio" name="p">Year</label></fieldset>
          <section class="diode-list"><div class="diode-group"><div><span>Photos</span><span>48 GB</span></div><diode-meter progress="0.75"></diode-meter><p class="diode-support">16 GB left of 64 GB</p></div><button type="button" class="diode-row"><span>Holidays</span><b>31 GB</b></button><label class="diode-row"><span>Back up at night</span><input type="checkbox" role="switch" class="diode-switch" checked></label></section>
          <fieldset class="diode-rounds" aria-label="Repeat"><label><input type="radio" name="r"><diode-icon name="restart"></diode-icon>Every day</label><label><input type="radio" name="r" checked><diode-icon name="check"></diode-icon>Only once</label><label><input type="radio" name="r"><diode-icon name="arrow-right"></diode-icon>Next days</label></fieldset>
          <button type="button" class="diode-button diode-button--primary">Start the timer</button>
        </div>
      </form>`,
    // Once per visit: the battery charges up, dot after dot.
    run() {
      if (charged || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      charged = true;
      const [figure, , grid] = $("#site-hero").children;
      figure.text = "0%";
      Object.assign(grid, { unlit: 100, signal: 0 });
      setTimeout(() => {
        figure.text = "37%";
        Object.assign(grid, { unlit: 59, signal: 4 });
      }, 250);
    },
  },
  {
    id: "installation", name: "Installation",
    html: () => `<h1>Installation</h1><p class="lead">One style sheet and a few HTML elements. No build step.</p>
      <h2>Web</h2><h3>1. Add the package</h3>${codeBlock({ Terminal: INSTALL_WEB })}
      <h3>2. Import it once</h3>${codeBlock({ JavaScript: `import "@petouha/diode/fonts.css"; // Geist, from Google Fonts\nimport "@petouha/diode/diode.css";\nimport "@petouha/diode";` })}
      <h3>3. Turn it on</h3><p>The class sets the background, the text and both themes. It goes on the page, or on the area concerned.</p>${codeBlock({ HTML: `<html class="diode">` })}
      <h2>With a framework</h2><p>Svelte and Astro need nothing more. Tell Vue that these tags are not its own components:</p>${codeBlock({ "vite.config.js": `vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("diode-") } } })` })}
      <h2>Android</h2><p>Clone the repository next to your project, as <code>diode</code>.</p>${codeBlock({ "settings.gradle.kts": `dependencyResolutionManagement {
  versionCatalogs {
    create("libs") { from(files("../diode/gradle/libs.versions.toml")) }
  }
}
include(":design")
project(":design").projectDir = file("../diode/design")` })}${codeBlock({ "build.gradle.kts": `implementation(project(":design"))` })}
      <h2>Money</h2><p>How amounts are written, and a keypad to type them. A module of its own: leave it out if your app has none. See the <a href="#keypad">amount keypad</a>.</p>`,
  },
  {
    id: "theming", name: "Theming",
    html: () => `<h1>Theming</h1><p class="lead">Every color, size and radius is a CSS variable. Change one, and all the components follow.</p>
      <h2>Dark and light</h2><p>Diode follows the system. To force a theme:</p>${codeBlock({ HTML: `<html class="diode" data-theme="dark">` })}
      <h2>Change a color</h2><p>After the Diode style sheet. The first value is for the light theme, the second for the dark one.</p>${codeBlock({ CSS: `:root {\n  --diode-signal: light-dark(#0057FF, #3D7BFF);\n}` })}
      <h2>Colors</h2><div class="swatches">${Object.entries(tokens.color).map(([name, c]) => `<div><i style="background:light-dark(${c.light}, ${c.dark})"></i><div><code>--diode-${name.replace(/[A-Z]/g, (l) => `-${l.toLowerCase()}`)}</code><p>${escape(c.description)}</p></div></div>`).join("")}</div>
      <h2>Radii</h2>${table(["Name", "Value", "Description"], Object.entries(tokens.radius).map(([name, r]) => [`--diode-radius-${name}`, `${r.value} px`, r.description]))}`,
  },
  {
    id: "typography", name: "Typography",
    html: () => `<h1>Typography</h1><p class="lead">Geist to read. Dots for the figure of the screen and for small labels.</p>
      <div class="types">${Object.entries(tokens.type).map(([name, t]) => `<div><p class="diode-${name}">${{ display: "18°", title: "Battery", heading: "Photos", body: "Power saver", support: "16 GB left of 64 GB", mono: "New alarm" }[name]}</p><p><code>.diode-${name}</code> ${t.size}/${t.line}. ${escape(t.description)}</p></div>`).join("")}</div>`,
  },
  {
    id: "motion", name: "Motion",
    html: () => `<h1>Motion</h1><p class="lead">A movement answers a gesture, or shows what changed. Dots light up and go dark: they do not fly around.</p>
      ${example(MOTION)}
      <h2>What moves</h2>${table(["What", "How", "Time"], [
        ["Dot text", "Only the dots that differ go dark or light up, from left to right.", "220 ms"],
        ["Dot grid, curve, columns", "The change spreads from dot to dot.", "300 ms"],
        ["Dial", "The red dot travels to its new step.", "280 ms"],
        ["Segmented control", "The pill slides to the chosen segment.", "220 ms"],
        ["Tabs, calendar", "The next page comes from the side it is on.", "220 ms"],
        ["Buttons, tiles", "They shrink a little under the finger. No bounce.", "160 ms"],
        ["Sheet", "It rises, and follows the finger that pulls it down.", "350 ms"],
        ["Countdown", "At zero only, a wave of light crosses the grid.", "once"],
      ])}
      <h2>What does not</h2><ul><li>Anything people type in.</li><li>What the keyboard triggers in tabs: it goes by too fast.</li><li>A screen that opens: it arrives already filled in.</li></ul>
      <h2>Reduced motion</h2><p>When the system asks for less motion, nothing slides or shrinks any more. Changes stay visible, without the movement.</p>`,
    run: () => MOTION.run(),
  },
  {
    id: "icons", name: "Icons",
    html: () => `<h1>Icons</h1><p class="lead">Outlines that take the color of the text. Tap one to copy its tag.</p>
      <div class="icons">${iconNames.map((name) => `<button type="button" data-tag='<diode-icon name="${name}"></diode-icon>'><diode-icon name="${name}"></diode-icon><span>${name}</span></button>`).join("")}</div>
      <h2>Usage</h2>${codeBlock({ Web: `<diode-icon name="plus"></diode-icon>`, Android: `DiodeIcon(DiodeGlyph.Plus)` })}<p>An icon is silent: the button that holds it says what it does.</p>
      <h2>Two states of one button</h2><p>Change its name: the lines of the first icon become those of the second. It works between play and pause, menu and close, plus and minus.</p>${example(STATES)}
      <h2>When pressed</h2><p>Arrows lean the way they point, plus and the loops turn, the check draws itself. The others stay still, and so do all of them when the system asks for less motion. The still attribute turns it off for one icon.</p>`,
    run: () => STATES.run(),
  },
];
const overview = {
  id: "components", name: "All components", wide: true,
  html: () => `<h1>Components</h1><p class="lead">${all.length} components. Each has a live preview, the code to copy, and its API.</p>${groups
    .map((group) => `<h2>${group.name}</h2><div class="cards">${group.components.map(card).join("")}</div>`)
    .join("")}`,
};
const SCREENS = { battery: "Battery", timer: "Timer", player: "Music", budget: "Budget" };
const more = [
  {
    id: "screens", name: "Full screens",
    html: () => `<h1>Full screens</h1><p class="lead">Four small apps made only of these components. You can use them. The data is made up.</p>
      <fieldset class="diode-segmented" aria-label="Screen" id="site-screens">${Object.entries(SCREENS).map(([id, name], i) => `<label><input type="radio" name="site-screen" value="${id}" ${i ? "" : "checked"}>${name}</label>`).join("")}</fieldset>
      <div class="phone"><iframe id="site-screen" src="screens/battery.html" title="Example screen"></iframe></div>`,
    run() {
      $("#site-screens").addEventListener("change", ({ target }) => { $("#site-screen").src = `screens/${target.value}.html`; });
    },
  },
];
const menu = [
  ["Get started", start],
  ["Components", [overview]],
  ...groups.map((group) => [group.name, group.components]),
  ["Examples", more],
];
const pages = menu.flatMap(([, list]) => list);

$$(".side").forEach((side) => {
  side.innerHTML = menu.map(([name, list]) => `<div><p>${name}</p>${list.map((p) => `<a href="#${p.id}">${p.name}${p.isNew ? "<em>New</em>" : ""}</a>`).join("")}</div>`).join("") +
    '<div><p>Tools</p><a href="https://petouha.github.io/diode/studio/">Studio, to draw in dots</a></div>';
});

// ---- navigation ----
// #button is a page, #button--quiet a heading in it.
let current = null;
function show() {
  const [id, part] = location.hash.slice(1).split("--");
  if (id === "site-main") return $("#site-main").focus();
  const page = pages.find((p) => p.id === id) ?? pages[0];
  const main = $("#site-main");
  if (page !== current) {
    const first = !current;
    current = page;
    const at = pages.indexOf(page);
    const link = (p, side) => (p ? `<a class="${side}" href="#${p.id}"><small>${side === "before" ? "Previous" : "Next"}</small>${p.name}</a>` : "<span></span>");
    main.className = page.wide ? "wide" : "";
    main.innerHTML = `${page.examples ? componentPage(page) : page.html()}<footer>${link(pages[at - 1], "before")}${link(pages[at + 1], "after")}</footer>`;
    page.run?.();
    page.examples?.forEach((e) => e.run?.());
    const heads = page.wide ? [] : $$("h2, .example ~ h3", main);
    for (const head of heads) head.id = `${page.id}--${slug(head.textContent)}`;
    $("#site-toc").innerHTML = heads.length > 1 ? `<p>On this page</p>${heads.map((h) => `<a class="${h.localName}" href="#${h.id}">${h.textContent}</a>`).join("")}` : "";
    document.title = `${page.name} · Diode`;
    for (const a of $$(".side a")) {
      if (a.getAttribute("href") === `#${page.id}`) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    const here = $("#site-side [aria-current]");
    if (here) $("#site-side").scrollTop = here.offsetTop - $("#site-side").clientHeight / 2;
    if (!first) main.focus({ preventScroll: true });
  }
  const target = part && document.getElementById(`${page.id}--${part}`);
  if (target) target.scrollIntoView();
  else scrollTo(0, 0);
}
addEventListener("hashchange", show);

// ---- menu and search ----
const list = $("#site-pages");
closeOnBackdrop(list);
$("#site-menu").addEventListener("click", () => {
  list.showModal();
  // It opens where the reader is, rather than at the top of a long list.
  $("[aria-current]", list)?.scrollIntoView({ block: "center" });
});
list.addEventListener("click", ({ target }) => { if (target.closest("a, button")) list.close(); });
// The window got wide enough for the side menu.
matchMedia("(min-width: 900px)").addEventListener("change", () => list.close());

const search = $("#site-search");
const results = $("#site-results");
closeOnBackdrop(search);
const words = (p) => [p.name, p.text, p.id, ...(p.api ?? []).map(([name]) => name), ...(p.android?.match(/\b[A-Z]\w+(?=\()/g) ?? [])].join(" ").toLowerCase();
function find() {
  const query = $("#site-query").value.trim().toLowerCase();
  const found = pages
    .filter((p) => words(p).includes(query))
    .sort((a, b) => b.name.toLowerCase().includes(query) - a.name.toLowerCase().includes(query));
  results.innerHTML = found.map((p) => `<a href="#${p.id}">${p.name}<small>${escape(p.text ?? "")}</small></a>`).join("") || "<p>Nothing by that name. Try “dots” or “button”.</p>";
}
function openSearch() {
  if (search.open) return;
  $("#site-query").value = "";
  find();
  search.showModal();
}
$("#site-find").addEventListener("click", openSearch);
$("#site-query").addEventListener("input", find);
search.addEventListener("click", ({ target }) => { if (target.closest("a")) search.close(); });
search.addEventListener("keydown", (event) => {
  const links = $$("a", results);
  const at = links.indexOf(document.activeElement);
  if (event.key === "Enter" && at < 0 && links[0]) { event.preventDefault(); links[0].click(); }
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  (links[at + (event.key === "ArrowDown" ? 1 : -1)] ?? $("#site-query")).focus();
});
addEventListener("keydown", (event) => {
  const typing = event.target.closest?.("input:not([type=radio], [type=checkbox]), textarea");
  if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing && !$("dialog[open]"))) {
    event.preventDefault();
    openSearch();
  }
});

// ---- copy, and choice of platform ----
async function copy(text, button, label) {
  const before = label.textContent;
  try {
    await navigator.clipboard.writeText(text);
    label.textContent = "Copied";
  } catch {
    label.textContent = "Not allowed";
  }
  button.disabled = true;
  setTimeout(() => { label.textContent = before; button.disabled = false; }, 1400);
}
$("#site-main").addEventListener("submit", (event) => event.preventDefault());
$("#site-main").addEventListener("click", ({ target }) => {
  const button = target.closest("button");
  if (!button) return;
  if ("copy" in button.dataset) copy($("pre:not([hidden])", button.closest(".code")).textContent, button, button);
  if (button.dataset.tag) copy(button.dataset.tag, button, $("span", button));
  if (!button.dataset.platform) return;
  const top = button.getBoundingClientRect().top;
  platform = button.dataset.platform;
  try { localStorage.setItem("diode-platform", platform); } catch {}
  for (const code of $$(".code")) {
    if (!$(`[data-platform="${platform}"]`, code)) continue;
    for (const b of $$("[data-platform]", code)) b.setAttribute("aria-pressed", b.dataset.platform === platform);
    for (const pre of $$("pre", code)) pre.hidden = pre.dataset.for !== platform;
  }
  // The blocks above changed height too: the one being read stays in place.
  scrollBy({ top: button.getBoundingClientRect().top - top, behavior: "instant" });
});

// ---- theme, also passed on to the example screen ----
const light = matchMedia("(prefers-color-scheme: light)");
const theme = () => root.dataset.theme || (light.matches ? "light" : "dark");
function syncTheme() {
  $("#site-theme").textContent = theme() === "light" ? "Dark" : "Light";
  $("#site-theme").setAttribute("aria-label", `Switch to the ${theme() === "light" ? "dark" : "light"} theme`);
  $("#site-screen")?.contentWindow?.postMessage({ theme: theme() }, "*");
}
$("#site-theme").addEventListener("click", () => { root.dataset.theme = theme() === "light" ? "dark" : "light"; });
new MutationObserver(syncTheme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
light.addEventListener("change", syncTheme);
addEventListener("message", ({ data }) => { if (data === "ready") syncTheme(); });
syncTheme();
show();
