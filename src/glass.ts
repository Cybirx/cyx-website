// Ribbed glass with the X pressed into it, and violet light moving behind it.
// The ribs run along the arms of the X, one inside the other, and travel slowly outwards. Each rib bends the
// light a little, as real ribbed glass does, so the ribs show only where there is light.
// Where WebGL is missing, the plain background stays.
import { shader } from "./shader";

const fragment = `
precision highp float;
uniform vec2 centre, a, b; // the middle of the X and the two lights, in CSS pixels
uniform vec4 words, more; // left, top, right, bottom: the light is low behind these words
uniform float height, scale, rib, reach, time, shade;
uniform vec3 base, light, deep;

float bow(float v) { return sqrt(v * v + rib * rib * 0.06); } // turns the corners of the ribs round

// How far a point is from the arms of the X. The arms lean as they do in Mark.astro.
float arms(vec2 p) {
  return abs(bow(p.x) * 0.67 - bow(p.y) * 0.742);
}

float glow(vec2 p, vec2 at, float wide) {
  vec2 d = (p - at) / wide;
  return exp(-dot(d, d));
}

float away(vec2 p, vec4 box) {
  return length(max(max(box.xy - p, p - box.zw), 0.0));
}

vec3 seen(vec2 p, float clear) {
  float first = glow(p, a, reach) * clear;
  float second = glow(p, b, reach * 0.62) * clear;
  float all = min(1.0, first + second * 0.8);
  vec3 colour = mix(base, light, smoothstep(0.0, 0.78, all));
  return mix(colour, deep, smoothstep(0.5, 1.5, first + second));
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, height - gl_FragCoord.y) / scale;
  vec2 q = p - centre;
  float far = arms(q);
  vec2 way = vec2(arms(q + vec2(1.0, 0.0)) - far, arms(q + vec2(0.0, 1.0)) - far);
  float at = fract((far - time * 13.0) / rib);
  float bend = (at * 2.0 - 1.0) * smoothstep(0.0, 1.6 / rib, min(at, 1.0 - at)); // no jagged edges between ribs
  vec2 push = way * bend * rib * 1.9;
  float clear = mix(0.1, 1.0, smoothstep(0.0, reach * 0.5, away(p, words)) * smoothstep(-reach * 0.15, reach * 0.4, away(p, more)));
  vec3 colour = vec3(seen(p + push * 1.12, clear).r, seen(p + push, clear).g, seen(p + push * 0.88, clear).b);
  float lit = clamp(distance(colour, base) * 3.0, 0.0, 1.0);
  float line = pow(at, 9.0) - pow(1.0 - at, 14.0);
  colour += line * shade * mix(0.25, 1.0, lit);
  colour += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 90.0;
  gl_FragColor = vec4(colour, 1.0);
}`;

/** The edges of the words, measured from the canvas, in CSS pixels. */
interface Words {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
/** The middle of the X on the canvas, the width of a rib and how far a light reaches, in CSS pixels. */
interface Glass {
  centre: [number, number];
  rib: number;
  reach: number;
}

const still = matchMedia("(prefers-reduced-motion: reduce)");
const pointer = { x: 0, y: 0, there: 0 };
addEventListener("pointermove", (e) => e.pointerType === "mouse" && Object.assign(pointer, { x: e.clientX, y: e.clientY, there: 1 }), { passive: true });
document.documentElement.addEventListener("pointerleave", () => (pointer.there = 0));

const changing = CSS.supports("selector(:active-view-transition)") && ":active-view-transition";

// A computer that cannot keep up gets a smaller picture and, if that is not enough, a still one.
let quality = 1;
let pace = 16; // how long a frame takes at the moment, in milliseconds

/** The light is low behind the words from "title" to "last", and behind "more". */
export function glass(
  canvas: HTMLCanvasElement,
  [title, last, more]: Element[],
  look: (words: Words, box: DOMRect) => Glass,
) {
  const made = shader(canvas, fragment);
  if (!made) return;
  const { gl, place } = made;
  const at = Object.fromEntries(
    ["centre", "a", "b", "words", "more", "height", "scale", "rib", "reach", "time", "shade", "base", "light", "deep"].map((name) => [name, place(name)]),
  );
  canvas.classList.add("lit");
  const lines = [...title.childNodes, last].map((line) => {
    const range = document.createRange();
    range.selectNodeContents(line);
    return range;
  });

  let time = (Date.now() / 1000) % 1000; // by the clock, so that it carries on when the language changes
  let before = 0;
  let frame = 0;
  let b = [0, 0];
  let near = 0; // 1 when the second light has gone to the pointer

  const colours = () => {
    const style = getComputedStyle(canvas);
    for (const name of ["base", "light", "deep"]) {
      const hex = style.getPropertyValue(`--glass-${name}`).trim();
      gl.uniform3fv(at[name], [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));
    }
    gl.uniform1f(at.shade, Number(style.getPropertyValue("--glass-shade")));
  };
  const draw = (passed = 0) => {
    const box = canvas.getBoundingClientRect();
    const boxes = lines.map((line) => line.getBoundingClientRect());
    const words = {
      left: Math.min(...boxes.map((line) => line.left)) - box.left,
      top: boxes[0].top - box.top,
      right: Math.max(...boxes.map((line) => line.right)) - box.left,
      bottom: boxes[boxes.length - 1].bottom - box.top,
    };
    const { centre, rib, reach } = look(words, box);
    // Both lights wander round the X. The second one goes to the pointer when there is one.
    const a = [centre[0] + reach * 0.95 * Math.sin(time * 0.55), centre[1] + reach * 0.6 * Math.sin(time * 0.77 + 1.2)];
    const free = [centre[0] + reach * 1.4 * Math.cos(time * 0.47 + 2), centre[1] + reach * 0.9 * Math.cos(time * 0.63)];
    near += (pointer.there - near) * Math.min(1, passed * 2);
    const to = [pointer.x - box.left, pointer.y - box.top].map((v, i) => free[i] + (v - free[i]) * near);
    b = b.map((v, i) => (passed ? v + (to[i] - v) * Math.min(1, passed * 2.6) : free[i]));
    gl.uniform2f(at.centre, ...centre);
    gl.uniform2f(at.a, a[0], a[1]);
    gl.uniform2f(at.b, b[0], b[1]);
    gl.uniform4f(at.words, words.left, words.top, words.right, words.bottom);
    if (more) {
      const { left, top, right, bottom } = more.getBoundingClientRect();
      gl.uniform4f(at.more, left - box.left, top - box.top, right - box.left, bottom - box.top);
    } else gl.uniform4f(at.more, -9999, -9999, -9999, -9999);
    gl.uniform1f(at.rib, rib);
    gl.uniform1f(at.reach, reach);
    gl.uniform1f(at.time, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const fit = () => {
    // No more than three million pixels, so that large screens stay smooth.
    const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(3e6 / (canvas.clientWidth * canvas.clientHeight))) * (quality || 1);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(at.height, canvas.height);
    gl.uniform1f(at.scale, scale);
    draw();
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
      draw(passed);
    }
    frame = requestAnimationFrame(tick);
  };

  let seen = false;
  const run = () => {
    cancelAnimationFrame(frame);
    before = 0;
    frame = seen && quality && !still.matches ? requestAnimationFrame(tick) : 0;
  };
  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    if (seen) draw();
    run();
  }).observe(canvas);
  still.addEventListener("change", run);
  new ResizeObserver(fit).observe(canvas);
  // At once, so that the change of theme already shows the new colours.
  new MutationObserver(() => {
    colours();
    if (seen) draw();
  }).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  colours();
}
