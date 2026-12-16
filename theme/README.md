# @tilesbuttons/theme

Color theming for tilesAndButtons: CSS custom-property tokens that follow the viewer's OS preference, an `inverse` theme that flips relative to its surroundings, and a `<tb-theme>` control. No build step, no dependencies.

## Install

```
npm i @tilesbuttons/theme
```

From npm the files are in `node_modules/@tilesbuttons/theme/`. Source and docs: https://github.com/tilesbuttons/tilesAndButtons/tree/main/theme

## Use

```html
<head>
  <!-- 1. No-flash snippet: inline, before stylesheets (contents of no-flash.js) -->
  <script>try{var t=localStorage.getItem('tb-theme');if(t==='light'||t==='dark'||t==='auto')document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
  <!-- 2. Tokens and rules -->
  <link rel="stylesheet" href="theme/theme.css" />
  <!-- 3. The control (defines <tb-theme>) -->
  <script type="module" src="theme/theme.js"></script>
</head>
<body>
  <tb-theme></tb-theme>
  <section data-theme="inverse">Dark on a light page, light on a dark page.</section>
</body>
```

## `data-theme` values

Set on any element; applies to its subtree.

| Value | Result |
|---|---|
| `auto`, empty, or no attribute on the root | Follows `prefers-color-scheme` (updates live when the OS changes) |
| `light` / `dark` | Fixed, ignores the OS |
| `inverse` | Opposite of the nearest themed ancestor's **resolved** scheme (including auto). Nests: inverse inside inverse flips back. |

Every themed element paints its own `color` and `background-color` from the tokens.

## Tokens

| Token | Light | Dark |
|---|---|---|
| `--tb-font-color` | `#1b1f24` | `#e8eaed` |
| `--tb-background-color` | `#fafafa` | `#111418` |
| `--tb-border-color` | `#c9ced6` | `#3a414b` |
| `--tb-hover-color` | `#1b1f24` | `#e8eaed` |
| `--tb-control-border-color` (borders of buttons, pills, fields) | `#6b7280` | `#9aa3b0` |
| `--tb-hover-background` | background + 12% font color | same formula |
| `--tb-hover-border-color` | `#1b1f24` | `#e8eaed` |
| `--tb-outline-color` (focus ring) | `#2f6fde` | `#7aa7ff` |
| `--tb-scheme` (read-only: resolved scheme) | `light` | `dark` |

Each color token is one `light-dark()` value; `data-theme` only sets `color-scheme`. Override a token anywhere with your own `light-dark(…)`.

### How `inverse` works

Each themed element sets `--tb-scheme` (registered with `@property`, inherited). `inverse` uses a container style query on its parent, `@container style(--tb-scheme: dark)`, so the nearest ancestor always decides. Browser support: Chrome 111+, Safari 18+, Firefox 151+ (May 2026); older browsers get a non-inverted subtree.

## Glass, gloss, and glow

| | How | Notes |
|---|---|---|
| **Glass surface** | `data-surface="glass"` (or class `glass`) on any element | Tint is the theme background at `--tb-glass-opacity` (60%) with `backdrop-filter: blur(--tb-glass-blur) saturate(1.5)` (12px), hairline border and top highlight. Follows light/dark and flips under `inverse`. Needs something behind it to frost (an image or a few soft gradients). |
| **Glossy buttons** | automatic for `<button>` inside a themed element | Highlight and shade are mixed from the surface token, so the gloss works in both schemes; hover and active move the base. Text keeps ≥ 4.5:1 on every gradient stop (tested). |
| **Glow focus ring** | automatic on `:focus-visible` | `--tb-glow-color` (green in light, neon in dark) plus the outline, which stays for high-contrast users. |

Viewers who ask for **more contrast** (`prefers-contrast: more`) or **less transparency** (`prefers-reduced-transparency: reduce`) get a solid surface with no blur. These are two separate `@media` rules on purpose: Firefox doesn't know `prefers-reduced-transparency` and drops a combined rule entirely, which would also lose the contrast fallback.

## States

One set for every control, from the tokens. Rules sit in `:where()`, so one class overrides them. A browser test checks each state in light and dark, plain and glass.

| State | Look |
|---|---|
| rest | 1px `--tb-control-border-color`, 3:1 against the surface |
| hover | tint step (font color into the background, 12%) and the stronger `--tb-hover-border-color`; pills and links use the accent (link hover only on devices that hover, at zero specificity, so one class overrides it). Checkboxes and radios get a halo |
| pressed | one more step (22%), and a stronger glow (`--tb-active-shadow`) on buttons and pills. An open trigger (`aria-expanded="true"`) looks pressed too, on `button`, `.pill` and `<tb-button>`; keyboard focus on it still shows the focus look |
| focus-visible | 2px ring in `--tb-outline-color`, 2px off the control, plus the full glow (`--tb-focus-shadow`) on links, buttons, pills and `<tb-button>`. Fields keep the ring and the accent border |
| selected | `aria-pressed="true"`, `aria-selected="true"` or `aria-current`: accent tint plus a 1px accent ring (the `<tb-theme>` style) |
| disabled | half opacity, default cursor, no hover or press |

Form controls are native elements, no wrappers: the theme styles `input` (text-like types, checkbox, radio), `textarea`, `select` and `button` from the tokens. Fields take the page font, a `--tb-control-border-color` border, `--tb-border-radius`, a muted placeholder (the font color 30% into the background, 4.5:1), the accent border and ring on focus, and half opacity when disabled. Checkboxes and radios take `accent-color: var(--tb-outline-color)`. All rules sit in `:where()`, so one class overrides them. Try them on the [playground](playground.html#form-controls).

Covered: `button`, `.pill` (button or link), links, text inputs, `select`, `textarea`, checkboxes, radios, `<tb-theme>`, `<tb-space>`. Glow: buttons, pills and `<tb-button>` glow on hover (soft, `--tb-hover-shadow`), press (stronger) and focus (full, with the outline ring; focus plus hover shows focus). Dark is a green glow from `--tb-glow-color`: a crisp ring (85%), a soft tight layer (45%) and a faint wide one (16%), from `--tb-glow-ring`, `--tb-glow-soft` and `--tb-glow-wide`; light is a crisp 0.2em halo ring in the outline blue at 20% (hover), 40% (press) and 30% (focus), with no blur. Hover glow and the hover tint of buttons and pills apply only on devices that hover (`@media (hover: hover)`), so a tap on a phone does not leave a button looking hovered; press and focus always apply. The native Android tap box is turned off (`-webkit-tap-highlight-color: transparent`), since the press glow shows the tap in the control's own shape. Plain text links, fields and checkboxes keep their own hover. Icons inside a button, pill or `<tb-button>` (`svg`, `[aria-hidden='true']`, `[slot='icon']`, `.icon`) glow with the control, the text does not: on press, focus-visible and open (`aria-expanded="true"`) the icon takes `--tb-icon-on` (the glow color mixed 55% into the font color in dark, the control color in light) plus a faint `drop-shadow` halo (`--tb-icon-halo`, 20%, dark only; light has no filter). Hover recolors the icon only, on devices that hover. Same 300ms fade and zero specificity: `.x svg { filter: none }` overrides it. A selected control keeps its 1px ring under the glow, and disabled controls get none. Press shows at once and the shadow fades out over 300ms, so a quick tap still shows; off under `prefers-reduced-motion`. The glow rules only set `--tb-glow-state` at zero specificity, and every shadow ends with it, so one class (`.my { box-shadow: none }`) overrides the glow. Change the look with the tokens `--tb-focus-halo`, `--tb-glow-ring`, `--tb-glow-soft`, `--tb-glow-wide`, `--tb-focus-shadow`, `--tb-hover-shadow` and `--tb-active-shadow`. Checked boxes and radios fill with `--tb-outline-color`. A disabled pill link uses `aria-disabled="true"`. Ring, selected ring and border are at least 3:1 (WCAG 1.4.11).

## Pill look

The default palette is the tilesDeck look. Add the class `pill` to a button or link for the deck button: a 1px border, round ends, accent color and tint on hover and focus. A plain `button` keeps the glossy look. Add `glass` to a pill for a frosted one. `pill-nav` makes a wrapping, centered row of pills.

```html
<nav class="pill-nav glass"><a class="pill" href="#a">One</a> <button class="pill">Two</button></nav>
```

## Tones, status pill and media slot

Blocks for cards and tiles. The class says what a block is. The attribute `data-tone` says how it reads: `accent`, `success`, `warning` or `danger`. Each tone is one token (`--tb-tone-accent`, `--tb-tone-success`, `--tb-tone-warning`, `--tb-tone-danger`), light and dark. Text on a tone is at least 4.5:1.

- **Primary pill.** `<button class="pill" data-tone="accent">Add</button>` is a filled pill for the main action. Text is `--tb-on-tone`. Hover, press and focus keep it readable.
- **Status pill.** `<span class="status" data-tone="success">In stock</span>` is a small pill that does not click. A tinted fill, a border in the tone, text in the page color. Without `data-tone` it is neutral (a price, for example).
- **Media slot.** `<div class="media"><svg aria-hidden="true">…</svg></div>` is the top area of a card for an image, a video or an icon. The ratio comes from `--tb-media-ratio` (default `16 / 9`). `img` and `video` fill it, an `svg` takes 45% of its height in the accent color.

All three use `em`, so they scale with `data-space`, and they sit on a glass card.

## `<tb-theme>`

| | |
|---|---|
| Choices | Auto / Light / Dark, a native radio group (Tab to focus, arrow keys to change). With `compact`, three icon buttons (Tab between them, Enter or Space to pick). |
| `value` attribute/property | `auto` \| `light` \| `dark` (invalid → `auto`), reflected |
| `compact` attribute | Shows one icon button per theme (`aria-pressed` on the active one, a name and a tooltip each) instead of the labelled group. For headers and phones. |
| `for` attribute | id of the element to theme; default the document root |
| Storage | `localStorage` key `tb-theme` (or `tb-theme:<for>`); restored on load; works without storage. Only viewer choices are saved, not programmatic `value` sets. |
| Event | `tb-theme-change`, `detail: {value, scheme}`, `bubbles` + `composed`. Also fires in auto when the OS preference changes. |
| Styling | `::part(group)`, `::part(option)` |

## Try it

From this folder: `npm run serve`, then open http://localhost:8090/playground.html. Click boxes to cycle their theme; switch Auto / Light / Dark or your OS mode.

## Test

From this folder:
```bat
npm install
npx playwright install chromium firefox webkit
npm test
set "BROWSERS=chromium" && npm test
```

Tests run in real browsers (web-test-runner + Playwright) and drive the OS preference with `emulateMedia`.
## Releasing

Releases are made from the maintainers' main repository. Open a PR here. Maintainers handle changesets and versions.
