# Contributing

Read [docs/design-system.md](docs/design-system.md) first. It has the final say: if the code
disagrees with it, one of the two needs fixing.

## Run the tests

```bash
npm test                              # web library and studio, Node 22 or later
python3 tokens/generate.py --check    # generated files match the tokens
node scripts/draw.mjs check drawings/*.txt
./gradlew :design:testDebugUnitTest :money:testDebugUnitTest   # needs JDK 21 and the Android SDK
```

To see the result, open the site (`python3 -m http.server -d web`) or install the catalogue
(`./gradlew :catalogue:installDebug`).

## Change a token

1. Edit `tokens/diode.json`, or `tokens/dots.json` for a character.
2. Run `python3 tokens/generate.py`.
3. Commit the source and the generated files together.

Never edit `Tokens.kt`, `tokens.css` or `tokens.js` by hand: CI rejects them when they no longer
match the source. The tests also check contrast in both themes.

## Add a component

1. Make sure several kinds of apps could use it. Name it after what it
   looks like or does, not after what your app puts in it: `Dial`, not `MonthDial`.
2. Write it in `design/` for Android **and** in `web/lib/` for the web. No color outside the
   tokens, and no text the app cannot replace.
3. Show it in the catalogue, and on the site with an entry in `web/components.js`: its page, the menu
   and the search come from there. A test fails if it is missing on one side.
4. Add it to the table in the design system page, with its rule if it has one: what to do, and why.

Code taken from elsewhere keeps its notice in the file and its license in `docs/licenses/`. Code
without a license, or under the GPL, cannot come in.

## Change the logo

Edit `drawings/diode.txt`, then export it into a temporary folder:

```bash
node scripts/draw.mjs export drawings/diode.txt /tmp/diode
```

Copy `diode.svg` to `web/icon.svg`, and both `ic_*.xml` files to `catalogue/src/main/res/drawable/`.
A test fails if they no longer match the drawing.
