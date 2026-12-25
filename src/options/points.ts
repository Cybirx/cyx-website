// Option B. The X made of thousands of points. It turns slowly, a wave runs through it, and the mouse stirs it.
import { backdrop, floorWords, measure, pointer } from "../backdrop";

const vertex = `
precision highp float;
attribute vec4 at; // where the point belongs in the X, one X tall; the last number is its own chance, 1 to 2 for a loose point
uniform vec2 size, centre;
uniform vec4 words, name, note;
uniform vec3 mouse;
uniform float scale, time, tall, dark;
varying float shine, strength;

float outside(vec2 s, vec4 box) { return length(max(max(box.xy - s, s - box.zw), 0.0)); }

void main() {
  bool loose = at.w > 1.0;
  float luck = fract(at.w);
  vec3 p = at.xyz;
  float beat = time * 0.9 + luck * 40.0;
  p += (loose ? 0.05 : 0.007) * vec3(sin(beat), cos(beat * 1.13), sin(beat * 0.87));
  // A wave crosses the X from one corner to the other and lifts the points as it passes.
  float wave = fract(time * 0.16) * 3.4 - 1.7;
  float hit = exp(-pow((p.x + p.y * 0.6 - wave) * 5.0, 2.0));
  p.z += hit * 0.12 * (0.4 + luck);
  float a = 0.75 * sin(time * 0.5), b = 0.16 * sin(time * 0.37 + 1.0);
  if (loose) a *= 0.5;
  p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
  p.yz = mat2(cos(b), -sin(b), sin(b), cos(b)) * p.yz;
  float close = 1.0 / (1.0 - p.z * 0.45);
  vec2 s = centre + p.xy * tall * close;
  vec2 d = s - mouse.xy;
  s += d / (length(d) + 1.0) * 46.0 * mouse.z * exp(-dot(d, d) / 9000.0) * (0.5 + luck);
  float clear = smoothstep(0.0, 90.0, outside(s, words)) * smoothstep(3.0, 14.0, min(outside(s, name), outside(s, note)));
  shine = clamp(0.35 + p.z * 1.9 + hit * 0.7, 0.0, 1.0);
  strength = (loose ? 0.45 * (0.4 + luck) : 0.55 + 0.45 * luck) * clear;
  gl_PointSize = scale * (loose ? 1.4 + luck * 1.6 : 1.5 + luck * 0.9 + hit * 0.8) * close * clamp(tall / 330.0, 0.8, 1.15);
  gl_Position = vec4(s.x / size.x * 2.0 - 1.0, 1.0 - s.y / size.y * 2.0, 0.0, 1.0);
}`;

const fragment = `
precision mediump float;
uniform vec3 light, deep;
varying float shine, strength;
void main() {
  float edge = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(mix(light, deep, shine), strength * smoothstep(0.5, 0.32, edge));
}`;

// Half of the X in Mark.astro; the other half is its mirror.
const half = new Path2D("M0 0H146C177.500 0 207.500 14.600 229.500 34.600L406.300 194.800C442 226.400 455 280 455 326S442 425.600 406.300 457.200L229.500 617.400C207.500 637.400 177.500 652 146 652H0L361 326Z");

function scatter(count: number, loose: number) {
  const pen = document.createElement("canvas").getContext("2d");
  const points: number[] = [];
  while (pen && points.length < count * 4) {
    const [x, y] = [Math.random() * 455, Math.random() * 652];
    if (!pen.isPointInPath(half, x, y)) continue;
    // Most points lie on the front and on the back, so that the X has a body when it turns.
    const z = Math.random() < 0.7 ? Math.sign(Math.random() - 0.5) * 0.085 : (Math.random() - 0.5) * 0.17;
    const side = Math.random() < 0.5 ? 1 : -1;
    points.push(((x - 455) / 652) * side, (y - 326) / 652, z, Math.random() * 0.999);
  }
  for (let i = 0; i < loose; i++) {
    const turn = Math.random() * 7;
    const far = 0.45 + Math.random() ** 1.6 * 1.9;
    points.push(Math.cos(turn) * far * 1.5, Math.sin(turn) * far * 0.8, (Math.random() - 0.5) * 0.9, 1.0005 + Math.random() * 0.999);
  }
  return new Float32Array(points);
}

export function points(canvas: HTMLCanvasElement, scene: Element) {
  const words = measure(scene.querySelector("h1")!, scene.querySelector(".hero p")!);
  const name = scene.querySelector(".title")!;
  const onFloor = floorWords(scene);
  const buttons = scene.querySelector(".actions")!;
  const all = innerWidth > 760 ? scatter(15000, 1700) : scatter(3600, 900);
  let base = [0, 0, 0];
  const mouse = [0, 0, 0];
  backdrop(canvas, {
    vertex,
    fragment,
    colours: ["light", "deep"],
    sharp: 2,
    start(gl) {
      const at = gl.getAttribLocation(gl.getParameter(gl.CURRENT_PROGRAM), "at");
      gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
      gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    },
    draw(set, { box, passed }, gl) {
      const w = words(box);
      const side = document.dir === "rtl" ? w.left / 2 : (w.right + box.width) / 2;
      const row = buttons.getBoundingClientRect();
      const free = row.top - box.top; // the space above the buttons
      const gap = name.getBoundingClientRect().top - row.bottom; // on a phone, the space under them
      const room = document.dir === "rtl" ? w.left : box.width - w.right;
      const wide = room > 200;
      set("centre", wide ? side : box.width / 2, wide ? (24 + free) / 2 : row.bottom - box.top + gap / 2);
      set("tall", wide ? Math.min(360, (free - 40) * 0.94, room * 0.66) : gap * 0.86);
      set("words", w.left, w.top, w.right, w.bottom);
      onFloor(set, box);
      const near = Math.min(1, passed * 7);
      mouse[0] += (pointer.x - box.left - mouse[0]) * (mouse[2] > 0.01 ? near : 1);
      mouse[1] += (pointer.y - box.top - mouse[1]) * (mouse[2] > 0.01 ? near : 1);
      mouse[2] += (pointer.there - mouse[2]) * near;
      set("mouse", mouse[0], mouse[1], mouse[2]);
      const hex = getComputedStyle(canvas).getPropertyValue("--glass-base").trim();
      base = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      gl.clearColor(base[0], base[1], base[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, all.length / 4);
    },
  });
}
