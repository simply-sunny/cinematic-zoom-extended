// What every wiki demo does around its drawing: start when scrolled to, respect reduced motion, size the canvas so
// each GUI pixel is a whole number of screen pixels, and say when the display is too small. Shared by every wiki's
// demos; edit it in the templates (templates/_shared/kit) and run sync-kit.py. See docs/WEBSITES.md.

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const touch = () => matchMedia('(pointer: coarse)').matches;

/** An element, with its text and classes; a button is type=button. */
export function el(tag, text = '', className = '') {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (className) e.className = className;
  if (tag === 'button') e.type = 'button';
  return e;
}

/** Calls {@code change(visible)} as {@code target} scrolls in and out of view. */
export function whenVisible(target, change, options = {}) {
  const io = new IntersectionObserver(es => change(es.at(-1).isIntersecting), options);
  io.observe(target);
  return io;
}

/** Calls {@code start} once, the first time {@code target} comes near the screen. */
export function onFirstView(target, start, margin = '200px') {
  const io = new IntersectionObserver(es => {
    if (!es.at(-1).isIntersecting) return;
    io.disconnect();
    start();
  }, { rootMargin: margin });
  io.observe(target);
}

/** A demo's height in CSS pixels for a column {@code cssW} wide: 16:9, on the 24-pixel grid every wiki's demos share. */
export const boxHeight = cssW => Math.max(24, Math.floor(cssW * 9 / 16 / 24) * 24);

/**
 * The game's way of picking a GUI scale, in screen pixels per GUI pixel: the whole number that makes the GUI about
 * {@code guiWidth} wide, and never under one CSS pixel, so a phone shows a narrower GUI rather than tiny text.
 */
export function guiScale(cssW, guiWidth, dpr = window.devicePixelRatio || 1) {
  return Math.max(1, Math.round(Math.round(cssW * dpr) / guiWidth), Math.round(dpr));
}

/**
 * Sizes {@code canvas} to {@code w}×{@code h} GUI pixels at {@code scale} screen pixels each, one canvas pixel per
 * screen pixel, so no pixel is dropped or doubled. {@code hang} GUI pixels on each side sit outside the column.
 */
export function sizeCanvas(canvas, w, h, scale, { dpr = window.devicePixelRatio || 1, hang = 0 } = {}) {
  canvas.width = w * scale;
  canvas.height = h * scale;
  canvas.style.width = canvas.width / dpr + 'px';
  canvas.style.height = canvas.height / dpr + 'px';
  canvas.style.marginLeft = hang ? -hang * scale / dpr + 'px' : '';
}

/** Shows {@code text} instead of the demo when the display can't fit it; returns whether it can. */
export function fits(root, notice, ok, text = 'Not shown on this display. This demo needs a wider window.') {
  root.classList.toggle('is-too-small', !ok);
  if (!ok && notice.textContent !== text) notice.textContent = text;
  return ok;
}
