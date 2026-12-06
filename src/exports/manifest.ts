// Everything manik.cc publishes for other projects to load. One entry is one
// public URL, built from one source file at build time:
//
//   .scss       → compressed CSS
//   .ts / .js   → one self-running, minified script (IIFE): a plain
//                 <script src> with no module loader or build step
//
// To export something new, add an entry here. A stylesheet gets its own SCSS
// entry file under src/styles/exports/ that `@use`s the partials it ships; a
// script points at its module, or at a small entry under src/exports/scripts/
// that adapts site code for plain pages. Then document it in
// public/assets/export-guide.txt. The full list is served at
// /exports/manifest.json.
//
// Paths are a public contract: other projects load them by URL, so rename or
// remove one only as a breaking change, recorded in the guide's versioning
// notes.

export interface ExportEntry {
  /** Public path. New exports live directly under /exports/ (no subfolders). */
  path: string;
  /** Source file relative to the repo root; its extension picks the build. */
  source: string;
  description: string;
  /** Paths of other exports this one expects on the same page. */
  requires?: string[];
}

export const exportsManifest: ExportEntry[] = [
  {
    path: '/style/export.css',
    source: 'src/styles/export.scss',
    description: 'The design system: theme tokens, reset, typography, layout, components and utilities.',
  },
  {
    path: '/exports/highlighter.css',
    source: 'src/styles/exports/highlighter.scss',
    description: 'Styles for the hover highlighter: the gliding box and its per-target tuning properties.',
    requires: ['/style/export.css'],
  },
  {
    path: '/exports/highlighter.js',
    source: 'src/lib/interaction/index.ts',
    description: 'The hover highlighter: an accent box that glides between links, buttons and controls under a mouse, pen or keyboard focus. Touch draws nothing.',
    requires: ['/style/export.css', '/exports/highlighter.css'],
  },
  {
    path: '/exports/theme.js',
    source: 'src/exports/scripts/theme.ts',
    description: 'The site\'s themes: applies the active one before first paint, and wires [data-theme-cycle] buttons and [data-theme-label] text.',
    requires: ['/style/export.css'],
  },
  {
    path: '/exports/selection-switch.js',
    source: 'src/exports/scripts/selection-switch.ts',
    description: 'Turns <select data-selection-switch> into a row of selection chips, keeping the select as the form value and change-event source.',
    requires: ['/style/export.css'],
  },
];

/** The one path that predates /exports/ and stays where it is. */
export const LEGACY_PATHS = ['/style/export.css'];

export function findExport(path: string): ExportEntry {
  const entry = exportsManifest.find((e) => e.path === path);
  if (!entry) throw new Error(`No export registered at ${path} (src/exports/manifest.ts)`);
  return entry;
}
