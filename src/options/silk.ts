// Option C. A wide ribbon of soft colour that folds and flows behind the whole section.
import { backdrop, floorWords, measure } from "../backdrop";

const fragment = `
precision highp float;
uniform vec2 size;
uniform vec4 words, name, note;
uniform float scale, time, mirror, dark;
uniform vec3 base, light, deep, cool, warm;

float outside(vec2 s, vec4 box) { return length(max(max(box.xy - s, s - box.zw), 0.0)); }

// One fold: sharp on its upper edge, melting away below.
vec4 fold(vec2 p, float n) {
  float t = time * 0.42;
  float x = p.x + n * 0.37;
  float middle = 0.10 * sin(x * 2.1 + t * (0.9 + n * 0.13) + n * 2.1) + 0.055 * sin(x * 4.3 - t * 1.2 + n);
  float wide = 0.20 + 0.085 * sin(x * 1.7 - t * 0.8 + n * 1.7) + 0.03 * sin(x * 5.0 + t);
  float v = (p.y - middle - n * 0.045 + 0.06) / wide;
  float shape = smoothstep(0.0, 0.035, v) * pow(clamp(1.0 - v, 0.0, 1.0), 1.35);
  float along = 0.5 + 0.5 * sin(x * 1.9 + t * 0.9 + n * 1.3);
  vec3 colour = mix(mix(deep, cool, along), warm, smoothstep(0.35, 1.0, 0.5 + 0.5 * sin(x * 2.7 - t * 0.7 + n * 2.6)) * 0.75);
  colour = mix(colour, light, smoothstep(0.1, 0.9, v) * 0.6);
  float rim = smoothstep(0.0, 0.03, v) * (1.0 - smoothstep(0.03, 0.16, v)); // light on the edge of the fold
  colour += rim * mix(0.10, 0.16, dark);
  return vec4(colour, shape);
}

void main() {
  vec2 s = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
  float clear = mix(0.05, 1.0, smoothstep(0.0, 170.0, outside(s, words)));
  clear *= mix(0.55, 1.0, smoothstep(0.0, 70.0, outside(s, name))) * mix(0.3, 1.0, smoothstep(0.0, 70.0, outside(s, note)));
  vec2 p = s / size.y;
  float wide = size.x / size.y;
  p.x = mix(p.x, wide - p.x, mirror);
  // It comes in at the upper end of the line and flows down to the other side.
  float tall = step(wide, 1.0);
  p.y -= mix(mix(0.70, 0.20, smoothstep(0.15, 1.0, p.x / wide)), mix(0.80, 0.52, p.x / wide), tall);
  p.x *= mix(1.0, 1.7, tall);
  vec3 colour = base;
  for (int i = 0; i < 4; i++) {
    vec4 one = fold(p, float(3 - i));
    colour = mix(colour, one.rgb, one.a * clear * mix(0.80, 0.85, dark));
  }
  colour += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 110.0;
  gl_FragColor = vec4(colour, 1.0);
}`;

export function silk(canvas: HTMLCanvasElement, scene: Element) {
  const onFloor = floorWords(scene);
  const words = measure(scene.querySelector("h1")!, scene.querySelector(".hero p")!);
  backdrop(canvas, {
    fragment,
    colours: ["base", "light", "deep", "cool", "warm"],
    sharp: 1,
    draw(set, { box }) {
      const w = words(box);
      set("words", w.left, w.top, w.right, w.bottom);
      onFloor(set, box);
      set("mirror", document.dir === "rtl" ? 1 : 0);
    },
  });
}
