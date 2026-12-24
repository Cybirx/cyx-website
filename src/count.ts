import { formatPrice } from "./data/site";

const DURATION = 700;
const frames = new WeakMap<Element, number>();

/** The amount a price is showing right now, even halfway through a count. */
export const shownPrice = (el: Element) => Number(el.textContent!.replace(/\D/g, ""));

/** Shows a price at once, and stops any count in progress. */
export function setPrice(el: Element, price: number) {
  cancelAnimationFrame(frames.get(el) ?? 0);
  el.textContent = formatPrice(price);
}

/** Counts a price up or down to its new value. Jumps there for people who prefer reduced motion. */
export function countPrice(el: Element, from: number, to: number) {
  setPrice(el, to);
  if (from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const start = performance.now();
  const step = (now: number) => {
    const time = Math.min(Math.max(now - start, 0) / DURATION, 1);
    const eased = 1 - (1 - time) ** 4;
    el.textContent = formatPrice(Math.round(from + (to - from) * eased));
    if (time < 1) frames.set(el, requestAnimationFrame(step));
  };
  step(start);
}
