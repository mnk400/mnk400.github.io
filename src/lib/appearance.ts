import { applyTheme, cycleTheme, getActiveTheme } from './theme';
import { mount } from './lifecycle.ts';

// Session-wide lifecycle: every route needs appearance state, even when it
// doesn't render the homepage's theme button. No page DOM is retained.
// Also published as /exports/theme.js, so it must work on plain pages too.
function applyAppearance(doc: Document = document) {
  applyTheme(getActiveTheme(), doc);
}

// On the site this repeats the pre-paint script in Default.astro; on a plain
// page, loaded in <head>, it is the pre-paint apply.
applyAppearance();

document.addEventListener('astro:before-swap', (event: Event) => {
  const newDoc = (event as Event & { newDocument: Document }).newDocument;
  applyAppearance(newDoc);
});

document.addEventListener('astro:page-load', () => applyAppearance());

// [data-theme-cycle] steps through the themes in order; the visible name is
// left to CSS. The click is delegated, so a button another site renders after
// load works too, and every button on the page is relabelled after it.
function label(button: Element) {
  button.setAttribute('aria-label', `Theme: ${document.documentElement.dataset.theme}. Next theme`);
}

mount('[data-theme-cycle]', ({ root }) => label(root));

document.addEventListener('click', (event) => {
  if (!(event.target as Element | null)?.closest?.('[data-theme-cycle]')) return;
  cycleTheme();
  document.querySelectorAll('[data-theme-cycle]').forEach(label);
});
