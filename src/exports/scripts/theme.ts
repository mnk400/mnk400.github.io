// Public export: /exports/theme.js. The site's themes for pages that aren't
// this site, from the same module the site uses (src/lib/theme.ts), so a new
// or renamed theme reaches every consumer with no copied lists.
//
// Load it without defer or async, in <head>: it applies the theme as it runs,
// before first paint. Then:
//   [data-theme-cycle]   a button that steps to the next theme
//   [data-theme-label]   text that shows the current theme's name
//
// Resolution matches the site: ?theme= link → stored choice → linen.

import { applyTheme, cycleTheme, getActiveTheme } from '../../lib/theme.ts';

applyTheme(getActiveTheme());

function sync(): void {
  const theme = document.documentElement.dataset.theme ?? '';
  document.querySelectorAll('[data-theme-label]').forEach((el) => {
    el.textContent = theme;
  });
  document.querySelectorAll('[data-theme-cycle]').forEach((el) => {
    el.setAttribute('aria-label', `Theme: ${theme}. Next theme`);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', sync);
} else {
  sync();
}

// Delegated, so cycle buttons added later work too.
document.addEventListener('click', (event) => {
  if (!(event.target as Element).closest('[data-theme-cycle]')) return;
  cycleTheme();
  sync();
});
