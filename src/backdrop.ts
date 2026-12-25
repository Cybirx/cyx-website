// What every moving background shares: a WebGL canvas that draws only while it is on the screen, follows the
// mouse, takes its colours from the styles, and adapts to the computer it runs on.
// Where WebGL is missing, the plain background stays.
import { shader } from "./shader";

export interface Moment {
  time: number; // in seconds
  passed: number; // since the last picture; 0 for a still one
  box: DOMRect;
}
export type Set = (name: string, ...values: number[]) => void;

interface Picture {
  fragment: string;
  vertex?: string;
  colours: string[]; // "light" is the style --glass-light, written as #rrggbb
  sharp?: number; // how many points for each CSS pixel, at most
  start?: (gl: WebGLRenderingContext, set: Set) => void;
  draw: (set: Set, moment: Moment, gl: WebGLRenderingContext) => void; // a picture without "vertex" is then drawn for it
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

export function backdrop(canvas: HTMLCanvasElement, { fragment, vertex, colours, sharp = 1.5, start, draw }: Picture) {
  const made = shader(canvas, fragment, vertex);
  if (!made) return;
  const { gl, place } = made;
  const at: Record<string, WebGLUniformLocation | null> = {};
  const set: Set = (name, ...v) => {
    const to = (at[name] ??= place(name));
    if (v.length === 1) gl.uniform1f(to, v[0]);
    else if (v.length === 2) gl.uniform2f(to, v[0], v[1]);
    else if (v.length === 3) gl.uniform3f(to, v[0], v[1], v[2]);
    else gl.uniform4f(to, v[0], v[1], v[2], v[3]);
  };
  canvas.classList.add("lit");
  start?.(gl, set);

  let time = (Date.now() / 1000) % 1000; // by the clock, so that it carries on when the language changes
  let before = 0;
  let frame = 0;
  let seen = false;

  const recolour = () => {
    const style = getComputedStyle(canvas);
    for (const name of colours) {
      const hex = style.getPropertyValue(`--glass-${name}`).trim();
      set(name, ...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
    }
    set("dark", document.documentElement.dataset.theme === "dark" ? 1 : 0);
  };
  const paint = (passed = 0) => {
    set("time", time);
    draw(set, { time, passed, box: canvas.getBoundingClientRect() }, gl);
    if (!vertex) gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const fit = () => {
    if (!canvas.clientWidth) return;
    // No more than three million pixels, so that large screens stay smooth.
    const scale = Math.min(devicePixelRatio, sharp, Math.sqrt(3e6 / (canvas.clientWidth * canvas.clientHeight))) * (quality || 1);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    set("size", canvas.clientWidth, canvas.clientHeight);
    set("scale", scale);
    paint();
  };
  const tick = (now: number) => {
    const passed = Math.min(0.05, (now - (before || now)) / 1000);
    before = now;
    if (passed) pace += (passed * 1000 - pace) * 0.06;
    if (pace > 42) {
      pace = 16;
      quality = quality > 0.4 ? quality * 0.7 : 0;
      fit();
      if (!quality) return run();
    }
    // It holds still while the theme changes, which leaves the whole computer to that animation.
    if (!changing || !document.documentElement.matches(changing)) {
      time += passed;
      paint(passed);
    }
    frame = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    before = 0;
    frame = seen && quality && !still.matches ? requestAnimationFrame(tick) : 0;
  };

  recolour();
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) paint();
    run();
  }).observe(canvas);
  still.addEventListener("change", run);
  // At once, so that the change of theme already shows the new colours.
  new MutationObserver(() => {
    recolour();
    if (seen) paint();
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

/** Tells a picture where the words on the floor are, as "name" and "note", so that they stay easy to read. */
export function floorWords(scene: Element) {
  const all = ["h2", "p"].map((s) => scene.querySelector(`.title ${s}`)!);
  return (set: Set, box: DOMRect) =>
    all.forEach((words, i) => {
      const at = words.getBoundingClientRect();
      set(i ? "note" : "name", at.left - box.left, at.top - box.top, at.right - box.left, at.bottom - box.top);
    });
}
