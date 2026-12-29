# AGENTS.md

Guidance for AI agents working in this repository.

## Build Commands

```bash
npm install       # Install dependencies
npm run dev       # Dev server at localhost:4321
npm run build     # Build static site to dist/
npm run check     # astro check — typechecks .astro and .ts (run this; build does NOT typecheck)
npm run preview   # Serve the built site
```

`npm run check` must stay at 0 errors. `astro build` does not typecheck, so a type error will
build cleanly and ship — always run `check` before considering a change done.

Cloudflare Pages Functions in `functions/` and `lib/` are excluded from the root `tsconfig.json`
and have their own config: `npx tsc -p functions/tsconfig.json`.

## Architecture

Astro 7 static site (portfolio/blog/tools). No UI framework — vanilla TypeScript in `<script>`
blocks and `src/lib/` modules, SCSS for styling. View Transitions via `<ClientRouter />`, so the
site behaves like an SPA and **every page script must be lifecycle-aware** (see below).

### Key Directories

- `src/pages/` — file-based routes. `[year]/[month]/[day]/[slug].astro` renders blog posts.
- `src/layouts/` — `Default.astro` wraps everything (head, theme bootstrap, header/footer);
  `Post.astro` wraps content/tool pages and adds the title/date header.
- `src/components/` — reusable `.astro` components.
- `src/lib/` — shared TypeScript. Feature folders (`image-zoom/`, `image-gallery/`,
  `camera-modes/`, `posts/`) hold logic too big for a page's inline script.
- `src/data/` — typed site data. `more/` holds one file per category (see below).
- `src/styles/` — SCSS. `main.scss` is the site bundle; `export.scss` is the public design-system
  export (see "Exports"). Partials are `base/` → `layout/` → `components/` → `charms/` → `pages/` → `utilities/`.
- `src/integrations/` — build-time Astro integrations (`og-images.ts`, `redirects.ts`).
- `src/content/posts/` — Markdown blog posts, `YYYY-MM-DD-slug.md`.
- `public/assets/` — static files served at `/assets/*`. Not processed by Astro.
- `functions/` + `lib/` — Cloudflare Pages Functions (see below).
- `docs/` — `style-dna.md` (visual system) and `gallery-manifest.md` (gallery JSON format).

### The `/more/` Data Layer

`src/data/more/*.ts` is the source of truth for every tool, game, and archive page. One file per
family, each exporting a `MoreItemData[]`. They're aggregated in `src/data/more-items.ts` and
normalized into groups by `src/lib/more.ts`.

An item's `id` is its URL path: `id: 'games/colordle'` → `/games/colordle/`. The `id`'s parent
segments determine its group, so `archive/paintings/monet` groups under `archive/paintings`.

Category labels, chips, and sort order live in `src/data/categories.ts`, keyed by both top-level
(`games`) and full path (`archive/paintings`). Every group needs an entry at its full path; the
build fails without one (see `more-check.ts` below).

`redirectFrom` entries become 301s in `_redirects` via `src/integrations/redirects.ts`. Keep old
URLs listed there; the site has taken SEO damage from broken redirects before.

Adding a page means both a route in `src/pages/` and an entry in the matching `src/data/more/`
file. The route renders `<Page item="games/colordle">` and does **not** repeat title,
description or image: `Page` reads them from the entry, so the listing and the page's meta
can't drift. Families that need extra fields extend the base type
(`PaintingGalleryItemData extends MoreItemData` in `paintings.ts` is the pattern to copy).

Apps are an entry in `apps.ts` and a route rendering `<AppPage app={...}>`
(`src/components/AppPage.astro`), for Mac (`platform: 'macos'`, one window on the stage) and iPhone
(`platform: 'ios'`, up to three screens in frames) alike. Everything on the page comes from the
entry. A Mac shot is the real app in front of its painting, and can have a `video` that loops over it.
They're taken by `scripts/shots.sh` in each app's own repo, never edited here.
A feature gets a picture from its `shot`, or from the slot its `slot` names. Shots grow in place when
clicked (`<ZoomableImage zoom="inline">`, `src/lib/image-zoom/inline.ts`); `zoom: false` turns that off.
Command-line tools use `ProductPage.astro`, which wraps their README.

`src/integrations/more-check.ts` fails the build if an item has no built page, a listed item has
no description (its page would ship the site-wide meta description), or a group has no
`categories.ts` entry.

### Client Script Lifecycle

`<ClientRouter />` swaps the DOM on navigation without a full reload. Scripts run once per
session while `astro:page-load` fires on every navigation, so **page and component scripts
start with `mount()`** from `src/lib/lifecycle.ts`, never a raw `astro:page-load` listener:

```ts
import { mount } from '../../lib/lifecycle.ts';

mount('[data-mount="gradient"]', ({ root, ref, find, signal }) => {
  const color = ref<HTMLInputElement>('color');        // [data-ref="color"] inside root
  const toggle = find('#direction-toggle');             // components keep their id as a handle
  window.addEventListener('resize', redraw, { signal }); // document/window listeners take signal
  return () => stopLoop();                               // runs on swap
});
```

- Setup runs once per matching element per page, only on pages that have one, so no
  `dataset.initialized` guards and no null-check chains.
- `ref()` and `find()` throw on a missing element; `ref()` also throws on duplicates. A failing
  mount is logged as `mount(<selector>) failed` without breaking the rest of the page.
- **Anything attached to `document`, `window`, or an observer must be torn down**: pass `signal`
  or return a cleanup. Element-scoped listeners die with the element and need neither.
- A page marks its root with `data-mount="<name>"` and its elements with `data-ref`. Keep an
  `id` only where SCSS or a `<label for>` needs it.
- Shared libs that run outside a mount use the primitives `pageSignal()` / `untilSwap()`.
- Raw `astro:page-load` / `astro:before-swap` listeners are for document-level infrastructure
  only (header, appearance, highlighter, zoom, view transitions).

### Component Events

Custom events are declared once in `src/lib/events.ts` (`SiteEvents`) and registered on
`HTMLElementEventMap`, so listeners get a typed `detail` with no casts. Dispatch with
`emit(el, name, detail)`; site events always bubble. Names are `component:change`
(`selection:change`, `search:change`, `image-upload:change`), never a bare native name like
`change`. Adding an event means adding it to `SiteEvents`.

### Theme System

Nine themes defined in `src/styles/partials/base/_variables.scss`, toggled via `data-theme` on
`<html>`. State logic lives in `src/lib/theme.ts`; `src/lib/appearance.ts` applies it on every
navigation and wires the footer's `[data-theme-cycle]` button to `cycleTheme()`. `appearance.ts`
ships as `/exports/theme.js`, so the theme list reaches other projects from here.

`Default.astro` also contains an inline pre-paint script that applies the theme before first
paint to avoid a flash. It deliberately duplicates the resolution logic in ES5 but sources its
*data* from the same module via `define:vars`. **Changing theme resolution order means changing
both places.**

Typography is fixed, not user-switchable: one family (`--font-family`: SF on Apple, Inter
elsewhere) and a `--type-*` size scale, both in `_variables.scss`. See `docs/style-dna.md`.

### Content Collections

`src/content.config.ts` defines two:

- `posts` — glob loader over `src/content/posts/*.md`.
- `readmes` — custom loader that fetches product READMEs from GitHub at build time. A failed
  fetch **fails the build** unless `ALLOW_README_FALLBACK=true`, which exists only for
  intentionally building placeholder product pages.

### Hover and Press Feedback

`src/lib/interaction/` (loaded once from `Default.astro`) draws the hover highlight, and the same
box for keyboard focus. It is also exported as `/exports/highlighter.js`, so it must keep
working on plain pages with no Astro events. **Touch draws nothing**: no box, no accent, no hover fills. A press shows
through `:active` alone, which iOS only applies because `touch.ts` listens for touchstart; keep
that listener. Rules: `docs/style-dna.md` → "Interaction grammar".

**Adding hover to an element:**

1. Links, `<button>`s, `<select>`s and range/colour inputs are targets already. Anything else
   clickable (or a link wrapping an image) needs `data-highlight`; `data-highlight="off"` opts out.
2. Declare its kind with a mixin from `_mixins.scss` (undeclared targets are inferred):
   - `highlight-control`: the standard outlined translucent control. Most new controls want this.
   - `highlight-surface($fill, $hover, $tone, $radius, $pad)`: any other fill or outline. `$tone`
     is `solid` for filled buttons, `keep` when the fill is content, `tint` to paint over art
     (the music grid; content over the art takes `highlight-tint-layer`). A fill on a child
     takes `highlight-fill`.
   - `highlight-text`, or `highlight-row($inset)` with `highlight-rows` on the list.
3. No `:hover` styles: the highlight is the hover. A hover it doesn't cover goes through
   `hover-interactive` (or `@media (any-hover: hover)`), never a bare `:hover`, which iOS leaves
   stuck on after a tap. Change a surface's fill through
   `--surface-fill`, never `background-color`. Selected is ARIA plus the dark fill and
   `--highlight-tone: solid`.

The highlight paints inside the nearest scope (a frosted, filled or scrolling ancestor, or one
declared with `highlight-scope`) and is clipped by it; give a tight scope room the way
`.selection-switch-wrap` does.

### Cloudflare Pages Functions

`functions/{archive,art,photos}/_middleware.ts` are 2-line re-exports of the shared handler in
`lib/og-gallery.ts`, which injects per-image OG tags for gallery deep links. They're scoped by
directory so high-traffic static pages stay pure static. To cover a new gallery route, add
another directory with the same 2-line re-export.

### Patterns

- **SCSS**: compose CSS custom properties from `_variables.scss` and mixins from `_mixins.scss`.
  A raw px value for something a token covers is a bug. Read `docs/style-dna.md` before any
  visual change.
- **DOM access**: prefer `[data-*]` attribute selectors over `getElementById`. The codebase still
  has ~134 `getElementById` calls against string IDs that are also used as SCSS selectors —
  renaming one silently breaks JS and CSS with no build feedback. Don't add more.
- **Page scripts**: markup and config stay in the `.astro` file; anything substantial or reusable
  moves to `src/lib/<feature>/`.
- **Images**: `public/` is served unprocessed, so images there get no optimization. Prefer
  pre-generated derivatives (the paintings pipeline emits 1000px previews) over raw originals.
- **New tool/game**: entry in `src/data/more/<category>.ts` (with a description), route in
  `src/pages/<category>/<slug>.astro` rendering `<Page item="<category>/<slug>">`, script via
  `mount('[data-mount="<slug>"]', …)`, styles in `src/styles/partials/pages/`, category metadata
  in `src/data/categories.ts` if the category is new.

## Exports

This codebase publishes files that other projects load by URL: the design system plus a few
standalone behaviours.

- **`src/exports/manifest.ts`** — the single list of exports. Each entry maps a public path to
  one source file; the extension picks the build in `src/exports/build.ts` (`.scss` → compressed
  CSS via sass, `.ts`/`.js` → one minified IIFE script via rolldown). New exports live under
  `/exports/` and are served by `src/pages/exports/[file].ts`; the list itself is served at
  `/exports/manifest.json`. All of it is prerendered.
- **`src/styles/export.scss`** — the design system, served at `/style/export.css` (its original
  URL, kept by `src/pages/style/export.css.ts`). Deliberately narrower than `main.scss`: no
  header, footer, view transitions, page-specific styles, or JS assumptions.
- **`public/assets/export-guide.txt`** — plain-text reference for agents on other codebases,
  served at `/assets/export-guide.txt`.

**Adding an export:** add an entry to `src/exports/manifest.ts` whose `source` is the site module
itself, then document it in `export-guide.txt` under "More exports" and "Versioning notes". No
adapter files: `mount()` also runs on pages without `<ClientRouter />` (once, on DOM ready), so a
module that wires its elements through `mount()` already works elsewhere. If a module needs a
wrapper to work on a plain page, fix the module. Anything else it does on `astro:*` events must
do nothing harmlessly when those never fire. Styles for an exported script go in `export.scss`,
gated on an attribute the script sets, not in a separate stylesheet. Export paths are public:
renaming or removing one is a breaking change.

**When to update `export-guide.txt`:** any time you change something the export ships — design
tokens in `_variables.scss`, mixins, the component partials listed in `export.scss`
(`_buttons`, `_cards`, `_forms`, `_grids`, `_image-zoom`, `_icon`, `_info-grid`), utility classes
in `_helpers.scss`, or `layout/_wrapper.scss`. Adding, removing, or renaming a CSS class or
variable, or changing behavior, means updating the guide. So does changing anything else a
manifest entry builds from (its `source` and what that imports) — today `src/lib/interaction/`,
`_highlighter.scss`, `src/lib/appearance.ts`, `src/lib/theme.ts`, `src/lib/lifecycle.ts` and
`src/lib/selection-controls.ts`. Don't update it for changes to `partials/pages/`, `partials/charms/`,
header/footer, or site-specific scripts.

## Deployment

Push to `main` auto-deploys to Cloudflare Pages (project: `mnk400-github-io`).
Canonical domain: `manik.cc`.

Note: `master` is stale legacy history and is not deployed.
