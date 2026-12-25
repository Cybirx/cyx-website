// Option A. A fine grid on the floor under the screens, with light running along its lines.
import { backdrop, floorWords, measure } from "../backdrop";

const fragment = `
precision highp float;
uniform vec2 size, eye, turn; // eye: where the camera looks from; turn: cosine and sine of the tilt
uniform vec4 words, name, note; // boxes of text: the light stays low behind them
uniform float scale, time, deepness, drop, cell, reach, dark;
uniform vec3 base, light, deep;

float outside(vec2 s, vec4 box) { return length(max(max(box.xy - s, s - box.zw), 0.0)); }
float chance(float n) { return fract(sin(n * 91.345) * 47453.5453); }

// The point of the floor that is seen at a point of the screen: the same camera as in Hero.astro.
vec2 floorAt(vec2 s) {
  vec2 a = s - eye;
  float y = (a.y - drop) / (turn.x + a.y * turn.y / deepness);
  return vec2(a.x * (1.0 - y * turn.y / deepness), y) / cell;
}

// One light on every other line: a long tail and a bright head.
vec2 run(float line, float along) {
  float luck = chance(line);
  float way = luck > 0.5 ? 1.0 : -1.0;
  float t = fract((along * way - time * (3.4 + 2.6 * chance(line + 7.0))) / 34.0 + luck * 9.0);
  float tail = smoothstep(0.62, 1.0, t);
  return vec2(tail * tail, smoothstep(0.982, 0.994, t)) * smoothstep(1.0, 0.997, t) * step(0.5, chance(line + 3.0));
}

void main() {
  vec2 s = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  vec2 g = floorAt(s);
  vec2 px = max(abs(floorAt(s + vec2(1.0, 0.0)) - g), abs(floorAt(s + vec2(0.0, 1.0)) - g)); // cells in one pixel
  vec2 line = floor(g + 0.5);
  vec2 off = abs(g - line) / px; // how many pixels to the nearest line

  float clear = mix(0.02, 1.0, smoothstep(0.0, 150.0, outside(s, words)));
  clear *= mix(0.25, 1.0, smoothstep(0.0, 26.0, outside(s, name))) * mix(0.25, 1.0, smoothstep(0.0, 26.0, outside(s, note)));
  float near = 1.0 - smoothstep(reach * 0.35, reach, length(g * vec2(0.8, 1.0)));
  float pool = exp(-dot(g, g) / (reach * reach * 0.16));

  vec2 thin = 1.0 - smoothstep(0.35, 1.25, off);
  float grid = max(thin.x, thin.y);
  float dots = 1.0 - smoothstep(1.4, 2.4, length(off));

  vec2 thick = clamp(0.012 / px, 0.35, 1.0); // lights further away are thinner
  vec2 soft = off / thick;
  vec2 a = run(line.x, g.y), b = run(line.y + 40.0, g.x);
  float beam = a.x * exp(-soft.x * soft.x / 1.8) + b.x * exp(-soft.y * soft.y / 1.8);
  float halo = a.x * exp(-soft.x * soft.x / 60.0) + b.x * exp(-soft.y * soft.y / 60.0);
  float head = a.y * exp(-soft.x * soft.x / 9.0) + b.y * exp(-soft.y * soft.y / 9.0);
  float far = 1.0 - smoothstep(reach * 0.55, reach * 1.25, length(g * vec2(0.7, 1.0)));

  vec3 colour = mix(base, light, pool * 0.55 * clear);
  colour = mix(colour, mix(light, deep, 0.35), max(grid * 0.6, dots * 0.95) * near * clear);
  colour = mix(colour, deep, min(1.0, beam * 1.2 + halo * 0.34 + head * 0.7) * far * clear);
  colour += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 128.0;
  gl_FragColor = vec4(colour, 1.0);
}`;

export function floor(canvas: HTMLCanvasElement, scene: Element) {
  const [title, text, stage, view, ground] = ["h1", ".hero p", ".stage", ".view", ".ground"].map((s) => scene.querySelector<HTMLElement>(s)!);
  const words = measure(title, text);
  const onFloor = floorWords(scene);
  backdrop(canvas, {
    fragment,
    colours: ["base", "light", "deep"],
    draw(set, { box }) {
      const flat = !stage.classList.contains("moving");
      const at = view.getBoundingClientRect();
      const tilt = flat ? 0 : (parseFloat(view.style.getPropertyValue("--tilt")) * Math.PI) / 180;
      const y = flat ? 0 : parseFloat(view.style.getPropertyValue("--y"));
      const up = at.height * 0.3;
      const w = words(box);
      set("eye", at.left - box.left + at.width / 2, at.top - box.top + up);
      set("turn", Math.cos(tilt), Math.sin(tilt));
      set("deepness", 1880);
      set("drop", ground.offsetHeight / 2 + y - up);
      set("cell", ground.offsetWidth / (innerWidth > 760 ? 20 : 8));
      set("reach", innerWidth > 760 ? 22 : 13);
      set("words", w.left, w.top, w.right, w.bottom);
      onFloor(set, box);
    },
  });
}
