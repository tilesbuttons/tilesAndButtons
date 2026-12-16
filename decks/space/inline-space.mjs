// Generates 00-curve.md and 03-demo.md: each template with ../../space/space.css, space.js and the
// components bundle (rollup, global tbComponents) inlined where the template asks for them.
// Why: tilesDeck copies only the theme assets into a built deck, so the live demo
// carries its own copy of the space module. Remove this once tilesDeck can copy it.
//
//   node inline-space.mjs           write the generated slides
//   node inline-space.mjs --check   fail if one is out of date
//
// Build the deck with tilesDeck (https://github.com/tilesbuttons/tilesDeck). From the
// tilesDeck folder, with this repository next to it:
//   node bin/build.js ../tilesAndButtons/decks/space ../tilesAndButtons/decks/space/dist --title "Space model"
import {readFileSync, writeFileSync} from 'node:fs';
import process from 'node:process';
import {rollup} from 'rollup';

const here = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(here(p), 'utf8').replace(/\r\n/g, '\n').trimEnd();

// markdown-it ends an HTML block at any line containing a closing style tag, so the one
// closing style tag inside space.js (in a template string) is written as <\/style> (same string at run time).
const js = read('../../space/space.js').replaceAll('</style>', '<\\/style>');
const css = read('../../space/space.css');
// The components as one classic script (global tbComponents), for slides that use tb-button.
const bundle = await rollup({input: new URL('../../components/index.js', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')});
const {output} = await bundle.generate({format: 'iife', name: 'tbComponents', inlineDynamicImports: true});
const components = output[0].code.replace(/\r\n/g, '\n').trimEnd().replaceAll('</script>', '<\\/script>').replaceAll('</style>', '<\\/style>');
const SLIDES = ['00-curve', '03-demo', '04-density'];
let stale = false;
for (const name of SLIDES) {
  const out = read(`${name}.md.tpl`)
    .replace('/*SPACE_CSS*/', () => css)
    .replace('/*SPACE_JS*/', () => js)
    .replace('/*COMPONENTS_JS*/', () => components) + '\n';
  if (process.argv.includes('--check')) {
    let current = '';
    try {
      current = readFileSync(here(`${name}.md`), 'utf8').replace(/\r\n/g, '\n');
    } catch { /* missing counts as out of date */ }
    if (current !== out) {
      console.error(`${name}.md is out of date: run node inline-space.mjs`);
      stale = true;
    }
  } else {
    writeFileSync(here(`${name}.md`), out);
  }
}
if (stale) process.exit(1);
