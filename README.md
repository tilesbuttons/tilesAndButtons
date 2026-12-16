Using an agent? Read [AGENTS.md](AGENTS.md).

# tilesAndButtons

Themeable web components for tile-based pages and decks. Plain CSS and native custom elements. No build step to use them, no framework.

| Package | What it does | npm |
|---------|--------------|-----|
| [`theme/`](theme/README.md) | Color tokens that follow the viewer's OS setting, an `inverse` theme and a `<tb-theme>` control | `@tilesbuttons/theme` |
| [`components/`](components/README.md) | Buttons and the swipe gesture | `@tilesbuttons/components` |
| [`space/`](space/README.md) | A relative space model (`data-space` levels and steps, spacing tokens in `em`) and a `<tb-space>` control | `@tilesbuttons/space` |

## Quick start

```sh
npm i @tilesbuttons/theme @tilesbuttons/components
```

Then load the theme CSS and the components script on your page. Each package README has the exact lines.

## No-build setup

A page needs no bundler. Copy this head into a folder that has `node_modules` from the command above.

```html
<link rel="stylesheet" href="./node_modules/@tilesbuttons/theme/theme.css">
<script type="importmap">
{"imports": {"@tilesbuttons/components/": "./node_modules/@tilesbuttons/components/"}}
</script>
<link rel="modulepreload" href="./node_modules/@tilesbuttons/components/withHandleEvent.js">
<script type="module">
import {withHandleEvent} from '@tilesbuttons/components/withHandleEvent.js';
</script>
```

The theme CSS is linked by path. CSS can't go through an import map.

The import map covers the components package. Import single files with the `.js` name.

`modulepreload` lists the modules the page uses, so the browser fetches them in parallel. Add one line per module. Without it the browser finds them one import at a time.

To skip `node_modules`, use a CDN that serves npm files. Replace `./node_modules/` with `https://cdn.jsdelivr.net/npm/` and pin a version. For example `@tilesbuttons/components@0.1.0/withHandleEvent.js`. Check the version on npm first.

The TodoMVC bench app uses this setup. See [`bench/todomvc/tilesandbuttons/index.html`](bench/todomvc/tilesandbuttons/index.html).

## Demo

Live demo: https://tilesbuttons.github.io/tilesAndButtons/

## Develop

Requires Node 22+. In a package folder (`theme/`, `components/` or `space/`):

```sh
npm install
npm test
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the packages fit together, [CONTRIBUTING.md](CONTRIBUTING.md) to propose a change, and [SECURITY.md](SECURITY.md) to report a vulnerability. MIT license, see [LICENSE](LICENSE).

## Decks

Philosophy decks live in `decks/<name>/` and are built with [tilesDeck](https://github.com/tilesbuttons/tilesDeck). Clone tilesDeck next to this repository and run `npm install` there. Then build the theming deck from the tilesDeck folder. The output goes to a git-ignored `dist/`.

```sh
node bin/build.js ../tilesAndButtons/decks/theming ../tilesAndButtons/decks/theming/dist --title "Theming"
node bin/serve.js ../tilesAndButtons/decks/theming/dist 8080
```
