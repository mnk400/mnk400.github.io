// Public export: /exports/selection-switch.js. Turns any
// <select data-selection-switch> into the site's selection switch (a row of
// chips), built by the same code as SelectionSwitch.astro.
//
// The <select> stays in the page, hidden, as the source of truth: forms still
// submit it, and scripts that read select.value or listen for `change` keep
// working. Picking a chip sets the select and fires `change` on it; a `change`
// fired on the select (or a form reset) moves the chip.
//
// Load it with defer, so it runs after the page's own scripts have set the
// select's starting value. Disabled options and <optgroup> are not carried over.

import { createSelectionSwitch, setSwitchValue } from '../../lib/selection-controls.ts';

function labelFor(select: HTMLSelectElement): string | undefined {
  return (
    select.getAttribute('aria-label') ??
    select.labels?.[0]?.textContent?.trim() ??
    (select.title || undefined)
  );
}

function enhance(select: HTMLSelectElement): void {
  const options = Array.from(select.options, (option) => ({
    value: option.value,
    label: option.textContent?.trim() || option.value,
  }));

  // Returns the switch, or the overflow wrap around it.
  const root = createSelectionSwitch({ options, active: select.value, ariaLabel: labelFor(select) });
  const sw = root.matches('[data-selection-switch]')
    ? root
    : root.querySelector<HTMLElement>('[data-selection-switch]')!;

  select.hidden = true;
  select.after(root);

  sw.addEventListener('selection:change', (event) => {
    select.value = event.detail.value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });

  select.addEventListener('change', () => setSwitchValue(sw, select.value));
  // reset() restores the select without firing `change`.
  select.form?.addEventListener('reset', () => {
    setTimeout(() => setSwitchValue(sw, select.value));
  });
}

function enhanceAll(): void {
  document.querySelectorAll<HTMLSelectElement>('select[data-selection-switch]').forEach(enhance);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', enhanceAll);
} else {
  enhanceAll();
}
