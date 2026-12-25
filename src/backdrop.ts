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

// A computer that cannot keep up gets a smaller picture and, if that is not enough, a still one.
let quality = 1;
let pace = 16; // how long a frame takes at the moment, in milliseconds

/** Keeps a picture moving while it is on the screen. */
export function moving(canvas: HTMLCanvasElement, { sharp = 2, recolour, fit, paint }: Moving) {
  let time = (Date.now() / 1000) % 3600; // by the clock, so that it carries on when the language changes
  let before = 0;
  let frame = 0;
  let seen = false;

  const colours = () => {
    const style = getComputedStyle(canvas);
    recolour((name) => style.getPropertyValue(name).trim());
  };
  const draw = (passed = 0) => canvas.clientWidth && paint({ time, passed, box: canvas.getBoundingClientRect() });
  const size = () => {
    if (!canvas.clientWidth) return;
    // No more than four million pixels, so that large screens stay smooth.
    const scale = Math.min(devicePixelRatio, sharp, Math.sqrt(4e6 / (canvas.clientWidth * canvas.clientHeight))) * (quality || 1);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    fit(canvas.clientWidth, canvas.clientHeight, scale);
    draw();
  };
  const tick = (now: number) => {
    const passed = Math.min(0.05, (now - (before || now)) / 1000);
    before = now;
    if (passed) pace += (passed * 1000 - pace) * 0.06;
    if (pace > 42) {
      pace = 16;
      quality = quality > 0.4 ? quality * 0.7 : 0;
      size();
      if (!quality) return run();
    }
    // It holds still while the theme changes, which leaves the whole computer to that animation.
    if (!changing || !document.documentElement.matches(changing)) {
      time += passed;
      draw(passed);
    }
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    before = 0;
    frame = seen && quality && !still.matches ? requestAnimationFrame(tick) : 0;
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

/** Measures the words from "title" to "last". The answer is counted from the corner of the canvas. */
export function measure(title: Element, last: Element) {
  const lines = [...title.childNodes, last].map((line) => {
    const range = document.createRange();
    range.selectNodeContents(line);
    return range;
  });
  return (box: DOMRect) => {
    const boxes = lines.map((line) => line.getBoundingClientRect());
    return {
      left: Math.min(...boxes.map((line) => line.left)) - box.left,
      top: boxes[0].top - box.top,
      right: Math.max(...boxes.map((line) => line.right)) - box.left,
      bottom: boxes[boxes.length - 1].bottom - box.top,
    };
  };
}

export interface Area {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** The place of an element, counted from the corner of the canvas. */
export function place(element: Element, box: DOMRect): Area {
  const at = element.getBoundingClientRect();
  return { left: at.left - box.left, top: at.top - box.top, right: at.right - box.left, bottom: at.bottom - box.top };
}

/** Finds the free space of the first section: beside the headline, or under the buttons on a phone. */
export function freeSpace(scene: Element) {
  const words = measure(scene.querySelector("h1")!, scene.querySelector(".hero p")!);
  const [buttons, name] = [".actions", ".title"].map((s) => scene.querySelector(s)!);
  return (box: DOMRect) => {
    const text = words(box);
    const row = place(buttons, box);
    const rising = parseFloat(getComputedStyle(buttons).translate.split(" ")[1]) || 0; // while the page opens
    row.top -= rising;
    row.bottom -= rising;
    const rtl = document.dir === "rtl";
    const room = rtl ? text.left : box.width - text.right;
    const beside = room > 230;
    const wide = Math.min(room - 72, 580);
    const middle = rtl ? text.left - 48 - wide / 2 : text.right + 48 + wide / 2;
    const free: Area = beside
      ? { left: middle - wide / 2, right: middle + wide / 2, top: 26, bottom: row.top - 24 }
      : { left: 20, right: box.width - 20, top: row.bottom + 12, bottom: place(name, box).top - 10 };
    return { beside, text, free };
  };
}
