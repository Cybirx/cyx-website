// What every moving background shares: a canvas that draws only while it is on the screen, follows the
// mouse, takes its colours from the styles, and adapts to the computer it runs on.
export interface Moment {
  time: number; // in seconds
  passed: number; // since the last picture; 0 for a still one
  box: DOMRect;
}
interface Moving {
  sharp?: number; // how many points for each CSS pixel, at most
  recolour: (colour: (name: string) => string) => void; // reads a colour of the styles, such as "--violet"
  fit: (width: number, height: number, scale: number) => void;
  paint: (moment: Moment) => void;
}

const still = matchMedia("(prefers-reduced-motion: reduce)");
const changing = CSS.supports("selector(:active-view-transition)") && ":active-view-transition";

/** Where the mouse is on the screen. "there" is 0 when there is none. */
export const pointer = { x: 0, y: 0, there: 0 };
addEventListener("pointermove", (e) => e.pointerType === "mouse" && Object.assign(pointer, { x: e.clientX, y: e.clientY, there: 1 }), { passive: true });
document.documentElement.addEventListener("pointerleave", () => (pointer.there = 0));

// A computer that cannot keep up gets fewer pictures in a second and, if that is not enough, a still one.
const slowest = 6;

/** Keeps a picture moving while it is on the screen. */
export function moving(canvas: HTMLCanvasElement, { sharp = 2, recolour, fit, paint }: Moving) {
  let time = (Date.now() / 1000) % 3600; // by the clock, so that it carries on when the language changes
  let before = 0;
  let last = 0;
  let frame = 0;
  let rest = 1; // it draws once in this many frames
  let turn = 0;
  let pace = 16; // how long a frame takes at the moment, in milliseconds
  let seen = false;

  const colours = () => {
    const style = getComputedStyle(canvas);
    recolour((name) => style.getPropertyValue(name).trim());
  };
  const draw = (passed = 0) => canvas.clientWidth && paint({ time, passed, box: canvas.getBoundingClientRect() });
  const size = () => {
    if (!canvas.clientWidth) return;
    // No more than four million pixels, so that large screens stay smooth.
    const scale = Math.min(devicePixelRatio, sharp, Math.sqrt(4e6 / (canvas.clientWidth * canvas.clientHeight)));
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    fit(canvas.clientWidth, canvas.clientHeight, scale);
    draw();
  };
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    pace += (Math.min(200, now - (last || now)) - pace) * 0.05;
    last = now;
    if (++turn % rest) return;
    const passed = Math.min(0.1, (now - (before || now)) / 1000);
    before = now;
    if (pace > 34) {
      pace = 16;
      if (++rest > slowest) return run();
    }
    // It holds still while the theme changes, which leaves the whole computer to that animation.
    if (!changing || !document.documentElement.matches(changing)) {
      time += passed;
      draw(passed);
    }
  };
  const run = () => {
    cancelAnimationFrame(frame);
    before = last = 0;
    frame = seen && rest <= slowest && !still.matches ? requestAnimationFrame(tick) : 0;
  };

  canvas.classList.add("lit");
  colours();
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) draw();
    run();
  }).observe(canvas);
  still.addEventListener("change", run);
  // At once, so that the change of theme already shows the new colours.
  new MutationObserver(() => {
    colours();
    if (seen) draw();
  }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
}

export interface Area {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The place of an element or of words, counted from the corner of the canvas. */
export function place(what: Element | Range, box: DOMRect): Area {
  const at = what.getBoundingClientRect();
  return { left: at.left - box.left, top: at.top - box.top, right: at.right - box.left, bottom: at.bottom - box.top };
}
