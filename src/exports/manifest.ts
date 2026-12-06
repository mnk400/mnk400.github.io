// Everything manik.cc publishes for other projects to load. One entry is one
// public URL, built from one source file at build time:
//
//   .scss       → compressed CSS
//   .ts / .js   → one self-running, minified script (IIFE): a plain
//                 <script src> with no module loader or build step
//
// A script's source is the site module itself, not an adapter: mount() runs
// on plain pages too (src/lib/lifecycle.ts), so a module that wires its
// elements through mount() is already exportable. If one needs a wrapper to
// work elsewhere, fix the module instead. Document each entry in
// public/assets/export-guide.txt.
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
    path: '/exports/highlighter.js',
    source: 'src/lib/interaction/index.ts',
    description: 'The hover highlighter: an accent box that glides between links, buttons and controls under a mouse, pen or keyboard focus. Touch draws nothing.',
    requires: ['/style/export.css'],
  },
  {
    path: '/exports/theme.js',
    source: 'src/lib/appearance.ts',
    description: 'The site\'s themes: applies the active one before first paint, and wires [data-theme-cycle] buttons.',
    requires: ['/style/export.css'],
  },
  {
    path: '/exports/selection-controls.js',
    source: 'src/lib/selection-controls.ts',
    description: 'Wires [data-selection-switch] chip rows and [data-selection-dropdown] menus, which emit selection:change.',
    requires: ['/style/export.css'],
  },
];

export function findExport(path: string): ExportEntry {
  const entry = exportsManifest.find((e) => e.path === path);
  if (!entry) throw new Error(`No export registered at ${path} (src/exports/manifest.ts)`);
  return entry;
}
