// Inline zoom — `data-zoomable="inline"`. The image grows where it is, over a
// dimmed page, to the size it was made to be seen at. For pictures too small to
// read in place but not worth the whole screen, which is the viewer's job.

import {
  createZoomImage,
  decodeImage,
  IDENTITY_TRANSFORM,
  setFlipTransform,
  setZoomRect,
  transitionDuration,
  type ZoomRect,
} from './motion.ts';

// Images are exported at twice the size they're meant to be seen at.
const EXPORT_SCALE = 2;
const MARGIN = 16;
// It perks up: rises this much as it grows.
const LIFT = 32;
// Growing by less than this isn't worth a click: a phone's full-width picture.
const MIN_GROWTH = 1.15;

interface InlineZoom {
  controller: AbortController;
  image: HTMLImageElement;
  dialog: HTMLDialogElement;
  clone: HTMLImageElement | null;
  box: ZoomRect;
  closing: boolean;
}

let active: InlineZoom | null = null;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** Where the image grows to: a little above where it was, kept inside the window. */
function grownRect(image: HTMLImageElement): ZoomRect | null {
  const from = image.getBoundingClientRect();
  const naturalWidth = image.naturalWidth || Number(image.getAttribute('width'));
  if (!from.width || !from.height || !naturalWidth) return null;

  const room = { width: document.documentElement.clientWidth - MARGIN * 2, height: window.innerHeight - MARGIN * 2 };
  const wanted = Number(image.dataset.zoomWidth) || naturalWidth / EXPORT_SCALE;
  const scale = Math.min(wanted / from.width, room.width / from.width, room.height / from.height);
  if (scale < MIN_GROWTH) return null;

  const width = from.width * scale;
  const height = from.height * scale;
  const spread = (height - from.height) / 2;
  return {
    left: clamp(from.left - (width - from.width) / 2, MARGIN, MARGIN + room.width - width),
    // Never higher than its own bottom edge, so it still covers the original.
    top: clamp(from.top - spread - Math.min(LIFT, spread), MARGIN, MARGIN + room.height - height),
    width,
    height,
  };
}

/** The corners it's seen with: its own, or those of the frame that clips it. */
function cornerRadius(image: HTMLImageElement): number {
  const frame = image.parentElement && getComputedStyle(image.parentElement);
  const clipped = frame && frame.overflow !== 'visible' ? parseFloat(frame.borderRadius) : 0;
  return Math.max(parseFloat(getComputedStyle(image).borderRadius) || 0, clipped || 0);
}

// The dialog is laid out in the page, not the window, so the image keeps its
// place if the page scrolls while it closes.
function pageRect(rect: ZoomRect): ZoomRect {
  const { left, top, width, height } = rect;   // by name: a DOMRect can't be spread
  return { left: left + window.scrollX, top: top + window.scrollY, width, height };
}

export async function openInlineZoom(image: HTMLImageElement) {
  if (active) return;
  const grown = grownRect(image);
  if (!grown) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'image-zoom-inline';
  dialog.setAttribute('aria-label', image.alt || 'Image');
  const backdrop = document.createElement('button');
  backdrop.type = 'button';
  backdrop.className = 'image-zoom-backdrop';
  backdrop.setAttribute('aria-label', 'Close zoomed image');
  backdrop.dataset.highlight = 'off';
  dialog.append(backdrop);

  const zoom: InlineZoom = { controller: new AbortController(), image, dialog, clone: null, box: grown, closing: false };
  active = zoom;
  const clone = createZoomImage({ id: image.src, thumbSrc: image.currentSrc || image.src, alt: image.alt });
  await decodeImage(clone);
  if (active !== zoom) return;

  // Measured again: the page may have moved while it decoded.
  const from = image.getBoundingClientRect();
  zoom.box = pageRect(grownRect(image) ?? grown);
  zoom.clone = clone;
  clone.style.position = 'absolute';
  // Scaled with the rest, so they match the picture's where it starts.
  clone.style.setProperty('border-radius', `${cornerRadius(image) * zoom.box.width / from.width}px`, 'important');
  setZoomRect(clone, zoom.box);
  setFlipTransform(clone, zoom.box, pageRect(from));
  dialog.append(clone);

  const { signal } = zoom.controller;
  dialog.addEventListener('click', () => closeInlineZoom(), { signal });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeInlineZoom();
  }, { signal });
  window.addEventListener('scroll', () => closeInlineZoom(), { passive: true, signal });
  window.addEventListener('resize', () => closeInlineZoom({ immediate: true }), { signal });

  document.body.append(dialog);
  dialog.showModal();
  void clone.offsetHeight;
  clone.style.transition = '';
  backdrop.classList.add('active');
  clone.style.transform = IDENTITY_TRANSFORM;
}

function finishClose(zoom: InlineZoom) {
  if (active !== zoom) return;
  active = null;
  zoom.controller.abort();
  zoom.dialog.close();
  zoom.dialog.remove();
  if (zoom.image.isConnected) zoom.image.focus({ preventScroll: true });
}

export function closeInlineZoom(options: { immediate?: boolean } = {}) {
  const zoom = active;
  if (!zoom) return;
  if (options.immediate || !zoom.clone) {
    finishClose(zoom);
    return;
  }
  if (zoom.closing) return;
  zoom.closing = true;
  // The original never left: the clone lands back on top of it.
  setFlipTransform(zoom.clone, zoom.box, pageRect(zoom.image.getBoundingClientRect()));
  zoom.dialog.querySelector('.image-zoom-backdrop')?.classList.remove('active');
  window.setTimeout(() => finishClose(zoom), transitionDuration());
}

/** Whether the image has room to grow, so it can say it's clickable or not. */
export function canZoomInline(image: HTMLImageElement): boolean {
  return grownRect(image) !== null;
}
