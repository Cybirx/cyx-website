// Option A. Code becomes software: the letters of a program rearrange themselves into the structure of a company,
// then into the app it runs on, and back into code.
import { freeSpace, moving, place, pointer } from "../backdrop";
import { shader } from "../shader";
import { company, parts } from "./samples";

const vertex = `
precision highp float;
attribute vec4 from, to; // x, y, size, tone; a tone under 0 is out of sight
attribute vec4 own; // letter, luck, delay, and 1 for a mark of the drawing
uniform vec2 size, centre, lean;
uniform vec4 words, name, note;
uniform vec3 mouse;
uniform float scale, step, letter;
uniform vec4 tones[5];
varying vec4 colour;
varying vec2 cell;

float outside(vec2 s, vec4 box) { return length(max(max(box.xy - s, s - box.zw), 0.0)); }
vec4 tone(float n) {
  if (n < 0.0) return vec4(tones[1].rgb, 0.0);
  if (n < 0.5) return tones[0];
  if (n < 1.5) return tones[1];
  if (n < 2.5) return tones[2];
  if (n < 3.5) return tones[3];
  return tones[4];
}

void main() {
  float t = clamp((step - own.z * 0.62) / 0.38, 0.0, 1.0);
  t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  float mid = sin(t * 3.14159);
  vec3 p = vec3(mix(from.xy, to.xy, t), 0.0);
  p.z = mid * (60.0 + own.y * 190.0);
  p.xy += mid * 34.0 * vec2(sin(own.y * 40.0 + t * 3.0), cos(own.y * 57.0 + t * 3.0));
  p.z += p.x * lean.x + p.y * lean.y;
  float close = 900.0 / (900.0 - p.z);
  vec2 s = centre + p.xy * close;
  vec2 d = s - mouse.xy;
  float push = mouse.z * exp(-dot(d, d) / 3600.0);
  s += d / (length(d) + 1.0) * 26.0 * push * (0.4 + own.y);
  // A letter at rest sits on whole pixels, so that it stays sharp.
  s = mix(floor(s * scale + 0.5) / scale, s, step(0.02, mid + push + abs(lean.x) + abs(lean.y)));
  colour = mix(tone(from.w), tone(to.w), t);
  colour.a *= smoothstep(own.w * 8.0, 14.0 + own.w * 20.0, outside(s, words)) * smoothstep(2.0, 12.0, min(outside(s, name), outside(s, note)));
  cell = vec2(mod(own.x, 16.0), floor(own.x / 16.0));
  gl_PointSize = floor(letter * scale * mix(from.z, to.z, t) * close + 0.5);
  gl_Position = vec4(s.x / size.x * 2.0 - 1.0, 1.0 - s.y / size.y * 2.0, 0.0, 1.0);
}`.replace("step(0.02,", "smoothstep(0.0, 0.02,");

const fragment = `
precision mediump float;
uniform sampler2D letters;
varying vec4 colour;
varying vec2 cell;
void main() {
  gl_FragColor = vec4(colour.rgb, colour.a * texture2D(letters, (cell + gl_PointCoord) / vec2(16.0, 6.0)).a);
}`;

type Point = [x: number, y: number, size: number, tone: number, letter?: number];
const code = (letter: string) => letter.charCodeAt(0) - 32;

/** The program, as large as the space allows. */
function program(w: number, h: number) {
  let lines = company.split("\n");
  if (h < 160) lines = lines.slice(6, 6 + Math.max(3, Math.floor(h / 17))); // a phone has space for a few lines
  const longest = Math.max(...lines.map((line) => line.length));
  const font = Math.min(14, w / longest / 0.6, h / lines.length / 1.45);
  const points: Point[] = [];
  lines.forEach((line, row) => {
    let column = 0;
    for (const { text, kind } of parts(line))
      for (const letter of text) {
        const x = (column++ - longest / 2) * font * 0.6;
        if (letter !== " ") points.push([x, (row - (lines.length - 1) / 2) * font * 1.45, 1, kind, code(letter)]);
      }
  });
  return { points, font };
}

/** Helpers to draw with letters instead of lines. */
function pen(gap: number) {
  const points: Point[] = [];
  const line = (x1: number, y1: number, x2: number, y2: number, tone = 1, size = 0.72) => {
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / gap));
    for (let i = 0; i < n; i++) points.push([x1 + ((x2 - x1) * (i + 0.5)) / n, y1 + ((y2 - y1) * (i + 0.5)) / n, size, tone]);
  };
  const frame = (x: number, y: number, w: number, h: number, tone = 1, size = 0.72) => {
    line(x, y, x + w, y, tone, size), line(x + w, y, x + w, y + h, tone, size);
    line(x + w, y + h, x, y + h, tone, size), line(x, y + h, x, y, tone, size);
  };
  const fill = (x: number, y: number, w: number, h: number, tone = 1, size = 0.72) => {
    const rows = Math.max(1, Math.round(h / gap));
    for (let i = 0; i < rows; i++) line(x, y + ((i + 0.5) * h) / rows, x + w, y + ((i + 0.5) * h) / rows, tone, size);
  };
  return { points, line, frame, fill };
}

/** One company: a head, its teams, and what each team looks after. */
function structure(w: number, h: number, gap: number) {
  const { points, line, frame, fill } = pen(gap);
  const box = (x: number, y: number, bw: number, bh: number, head = false) => {
    if (head) return fill(x - bw / 2, y - bh / 2, bw, bh, 1);
    frame(x - bw / 2, y - bh / 2, bw, bh, 4);
    line(x - bw * 0.3, y, x + bw * 0.25, y, 0);
  };
  if (h < 160) {
    const bw = w / 5.6;
    for (let i = 0; i < 4; i++) {
      const x = ((i - 1.5) * w) / 3.75;
      if (i < 3) line(x + bw / 2 + 4, 0, x + w / 3.75 - bw / 2 - 4, 0, 4);
      box(x, 0, bw, h * 0.52, i === 0);
    }
    return points;
  }
  const [top, middle, low] = [-h * 0.41, -h * 0.02, h * 0.38];
  const bh = h * 0.16;
  box(0, top, w * 0.3, bh, true);
  line(0, top + bh / 2 + gap, 0, (top + middle) / 2, 4);
  line(-w * 0.36, (top + middle) / 2, w * 0.36, (top + middle) / 2, 4);
  for (const side of [-1, 0, 1]) {
    const x = side * w * 0.36;
    line(x, (top + middle) / 2, x, middle - bh / 2 - gap / 2, 4);
    box(x, middle, w * 0.25, bh);
    line(x, middle + bh / 2 + gap / 2, x, (middle + low) / 2, 4);
    line(x - w * 0.075, (middle + low) / 2, x + w * 0.075, (middle + low) / 2, 4);
    for (const s of [-1, 1]) {
      line(x + s * w * 0.075, (middle + low) / 2, x + s * w * 0.075, low - bh / 2, 4);
      fill(x + s * w * 0.075 - w * 0.05, low - bh * 0.42, w * 0.1, bh * 0.84, side + s === 0 ? 1 : 2);
    }
  }
  return points;
}

/** The software: a dashboard, and the app in front of it. */
function software(w: number, h: number, gap: number) {
  const { points, line, frame, fill } = pen(gap);
  const short = h < 160;
  const pw = short ? w * 0.16 : w * 0.24;
  const dw = w - pw * 0.72;
  const left = -w / 2;
  const top = -h / 2;
  const dh = h * (short ? 1 : 0.88);
  frame(left, top, dw, dh, 4);
  line(left, top + dh * 0.13, left + dw, top + dh * 0.13, 4);
  if (!short) fill(left + gap, top + dh * 0.045, dw * 0.16, 1, 1);
  const side = left + dw * 0.22;
  line(side, top + dh * 0.13, side, top + dh, 4);
  for (let i = 0; i < (short ? 3 : 5); i++) line(left + dw * 0.04, top + dh * (0.25 + i * (short ? 0.22 : 0.13)), side - dw * 0.05, top + dh * (0.25 + i * (short ? 0.22 : 0.13)), i ? 0 : 1);
  const space = left + dw - pw * 0.42 - side;
  [0.3, 0.42, 0.36, 0.55, 0.68, 0.94].forEach((tall, i) => {
    const bw = space / 9.5;
    const bh = dh * (short ? 0.62 : 0.4) * tall;
    fill(side + space * 0.07 + (i * space * 0.88) / 6, top + dh * (short ? 0.88 : 0.64) - bh, bw, bh, i === 5 ? 1 : 2);
  });
  if (!short) for (const y of [0.75, 0.86]) line(side + space * 0.07, top + dh * y, side + space * 0.9, top + dh * y, 0);
  // The app hides what is behind it.
  const x = w / 2 - pw;
  const y = short ? top : top + h * 0.12;
  const ph = short ? h : h * 0.88;
  const seen = points.filter((p) => p[0] < x - gap || p[1] < y - gap);
  const app = pen(gap);
  app.frame(x, y, pw, ph, 1, 0.8);
  app.fill(x + pw * 0.16, y + ph * 0.13, pw * 0.68, ph * 0.26, 2);
  for (const at of [0.5, 0.6]) app.line(x + pw * 0.16, y + ph * at, x + pw * 0.8, y + ph * at, 0);
  app.fill(x + pw * 0.16, y + ph * 0.77, pw * 0.68, ph * 0.1, 1);
  return [...seen, ...app.points];
}

const hold = 3.2; // how long a picture stays, in seconds
const change = 2.4; // how long the letters travel

export function letters(canvas: HTMLCanvasElement, scene: Element) {
  const made = shader(canvas, fragment, vertex);
  if (!made) return;
  const { gl, place: at } = made;
  const space = freeSpace(scene);
  const labels = ["h2", "p"].map((s) => scene.querySelector(`.title ${s}`)!);
  const program_ = gl.getParameter(gl.CURRENT_PROGRAM);
  const [from, to, own] = ["from", "to", "own"].map((name) => gl.getAttribLocation(program_, name));
  const buffer = gl.createBuffer();
  const mouse = [0, 0, 0];
  let count = 0;
  let font = 12;
  let base = [0, 0, 0];

  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const area = (name: string, a: { left: number; top: number; right: number; bottom: number }) => gl.uniform4f(at(name), a.left, a.top, a.right, a.bottom);

  function sheet(scale: number) {
    const cell = Math.ceil(font * 1.5 * scale);
    const paper = document.createElement("canvas");
    paper.width = cell * 16;
    paper.height = cell * 6;
    const ink = paper.getContext("2d")!;
    ink.font = `500 ${font * scale}px ${getComputedStyle(canvas).getPropertyValue("--mono")}`;
    ink.textAlign = "center";
    ink.textBaseline = "middle";
    for (let i = 1; i < 95; i++) ink.fillText(String.fromCharCode(32 + i), ((i % 16) + 0.5) * cell, (Math.floor(i / 16) + 0.5) * cell);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
      gl.texParameteri(gl.TEXTURE_2D, name, value);
    gl.uniform1f(at("letter"), cell / scale);
  }

  function arrange(width: number, height: number) {
    const { free, beside } = space(canvas.getBoundingClientRect());
    const w = free.right - free.left;
    const h = Math.max(50, free.bottom - free.top);
    const first = program(w, h);
    font = first.font;
    const gap = Math.max(5, font * 0.62);
    const pictures = [first.points, structure(w, h, gap), software(w, h, gap)];
    const most = Math.max(...pictures.map((p) => p.length));
    const signs = [...company.replace(/\s/g, "")].map(code);
    // Every picture gets the same number of letters. The ones left over wait out of sight.
    const full = pictures.map((points) => {
      const all = points.map((p) => [...p] as Point);
      while (all.length < most) {
        const p = points[Math.floor(Math.random() * points.length)];
        all.push([p[0], p[1], 0.7, -1, signs[Math.floor(Math.random() * signs.length)]]);
      }
      // Neighbours stay together on the way to the next picture.
      return all.map((p) => ({ p, order: p[0] + Math.random() * w * 0.16 })).sort((a, b) => a.order - b.order).map(({ p }) => p);
    });
    // The marks of an engineer's drawing: a cross on every corner of a wide grid, and the measure of the drawing.
    const middle = [(free.left + free.right) / 2, (free.top + free.bottom) / 2];
    const marks: Point[] = [];
    const every = 96;
    for (let x = (middle[0] - w / 2 - 14) % every; x < width; x += every)
      for (let y = (middle[1] - h / 2 - 8) % every; y < height; y += every) marks.push([x - middle[0], y - middle[1], 0.9, 3, code("+")]);
    if (beside) {
      const measure = `|<${"-".repeat(Math.floor(w / font / 1.2 / 0.72) - 7)}  ${Math.round(w)} x ${Math.round(h)}  `;
      const line = `${measure}${"-".repeat(measure.length - 14)}>|`;
      [...line].forEach((letter, i) => letter !== " " && marks.push([(i - (line.length - 1) / 2) * font * 0.6 * 0.86, h / 2 + 11, 0.86, 3, code(letter)]));
    }
    count = most + marks.length;
    const data = new Float32Array(count * 24);
    for (let i = 0; i < most; i++) {
      const luck = Math.random();
      full.forEach((points, n) => {
        const [x, y, size, tone] = points[i];
        data.set([x, y, size, tone], (n * count + i) * 4);
        // The code is written from the top; the other pictures are built from one side to the other.
        const order = n === 0 ? (y / h + 0.5) * 0.85 + (x / w + 0.5) * 0.15 : x / w + 0.5;
        data.set([full[0][i][4] ?? 0, luck, Math.min(1, Math.max(0, order * 0.85 + luck * 0.15)), 0], ((n + 3) * count + i) * 4);
      });
    }
    marks.forEach(([x, y, size, tone, letter], i) => {
      for (let n = 0; n < 3; n++) {
        data.set([x, y, size, tone], (n * count + most + i) * 4);
        data.set([letter ?? 0, Math.random(), 0, 1], ((n + 3) * count + most + i) * 4);
      }
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  }

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  for (const place of [from, to, own]) gl.enableVertexAttribArray(place);

  document.fonts.load('500 12px "Geist Mono Variable"').finally(() =>
    moving(canvas, {
      recolour(colour) {
        base = rgb(colour("--floor"));
        ["--code-plain", "--code-key", "--code-text", "--code-note", "--code-name"].forEach((name, i) => {
          const [hex, strength] = colour(name).split(" ");
          const [r, g, b] = rgb(hex);
          gl.uniform4f(at(`tones[${i}]`), r, g, b, Number(strength));
        });
      },
      fit(width, height, scale) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(at("size"), width, height);
        gl.uniform1f(at("scale"), scale);
        arrange(width, height);
        sheet(scale);
      },
      paint({ time, passed, box }) {
        const { free, text } = space(box);
        const round = time / (hold + change);
        const n = Math.floor(round) % 3;
        const next = (n + 1) % 3;
        gl.uniform1f(at("step"), passed ? Math.max(0, ((round % 1) * (hold + change) - hold) / change) : 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.vertexAttribPointer(from, 4, gl.FLOAT, false, 0, n * count * 16);
        gl.vertexAttribPointer(to, 4, gl.FLOAT, false, 0, next * count * 16);
        gl.vertexAttribPointer(own, 4, gl.FLOAT, false, 0, (next + 3) * count * 16);
        const near = Math.min(1, passed * 6);
        const jump = mouse[2] > 0.01 ? near : 1;
        mouse[0] += (pointer.x - box.left - mouse[0]) * jump;
        mouse[1] += (pointer.y - box.top - mouse[1]) * jump;
        mouse[2] += (pointer.there - mouse[2]) * near;
        gl.uniform3f(at("mouse"), mouse[0], mouse[1], mouse[2]);
        const [x, y] = [(free.left + free.right) / 2, (free.top + free.bottom) / 2];
        gl.uniform2f(at("centre"), x, y);
        gl.uniform2f(at("lean"), ((mouse[0] - x) / box.width) * 0.45 * mouse[2], ((mouse[1] - y) / box.height) * 0.3 * mouse[2]);
        area("words", text);
        labels.forEach((label, i) => area(i ? "note" : "name", place(label, box)));
        gl.clearColor(base[0], base[1], base[2], 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.POINTS, 0, count);
      },
    }),
  );
}
