// The drawing behind the first section: a software system taken apart, layer by layer, the way an engineer draws
// a machine. Each layer opens in turn, and the data moves between them.
import { moving, place, pointer, type Area, type Moment } from "./backdrop";

type Spot = [number, number];
type Solid = [number, number, number];
interface Words {
  front: string;
  back: string;
  layers: [name: string, text: string][];
  services: string[];
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t));

const thick = 0.05; // of a layer, whose sides run from -1 to 1
const hold = 2.5; // how long a layer stays open, in seconds
const move = 1; // how long the next one takes to open
const corners: Spot[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

const code: [text: string, kind: number][][] = [
  [["async function ", 1], ["book", 2], ["(trip) {", 0]],
  [["  const ", 1], ["user = ", 0], ["await ", 1], ["signIn(trip);", 0]],
  [["  const ", 1], ["order = ", 0], ["await ", 1], ["api.create({", 0]],
  [["    flight: trip.flight,", 0]],
  [["    hotel: trip.hotel,", 0]],
  [["  });", 0]],
  [["  await ", 1], ["payments.charge(order);", 0]],
  [["  return ", 1], ["order;", 0]],
  [["}", 0]],
];
const calls = ["GET  /flights", "GET  /hotels", "POST /bookings", "POST /payments"];

export function blueprint(canvas: HTMLCanvasElement, scene: Element) {
  const pen = canvas.getContext("2d")!;
  const words: Words = JSON.parse(canvas.dataset.words!);
  const count = words.layers.length;
  const [title, text, hero, buttons] = ["h1", ".hero p", ".hero", ".actions"].map((s) => scene.querySelector(s)!);
  const stage = scene.querySelector(".stage")!;
  const onFloor = [...scene.querySelectorAll(".title > *")];
  const ink = { line: "", deep: "", text: "", strong: "", paper: "" };
  const lean = [0, 0];
  let sans = "";
  let mono = "";
  let started = 0;
  let scale = 1;
  let grid = document.createElement("canvas");
  let mask = document.createElement("canvas");
  let masked = "";

  /** The paper: a fine grid with a stronger line at every fifth square. */
  function fit(width: number, height: number, by: number) {
    scale = by;
    masked = "";
    grid = document.createElement("canvas");
    grid.width = canvas.width;
    grid.height = canvas.height;
    const p = grid.getContext("2d")!;
    p.scale(by, by);
    p.strokeStyle = ink.line;
    const step = 24;
    const middle = Math.round(width / 2);
    for (const strong of [false, true]) {
      p.globalAlpha = strong ? 0.32 : 0.14;
      p.beginPath();
      for (let i = -Math.ceil(middle / step); i <= middle / step; i++)
        if ((i % 5 === 0) === strong) p.moveTo(middle + i * step + 0.5, 0), p.lineTo(middle + i * step + 0.5, height);
      for (let i = 0; i <= height / step; i++) if ((i % 5 === 0) === strong) p.moveTo(0, i * step + 0.5), p.lineTo(width, i * step + 0.5);
      p.stroke();
    }
  }

  /** Keeps the grid off the words. It is made small, and only again when the words have moved. */
  function clear(box: DOMRect) {
    const lines = [...title.childNodes, text].map((line) => {
      const range = document.createRange();
      range.selectNodeContents(line);
      return place(range, box);
    });
    const areas = [...lines, ...onFloor.map((e) => place(e, box))];
    const now = areas.map((a) => [a.left, a.top, a.right, a.bottom].map(Math.round)).join() + box.width;
    if (now !== masked) {
      masked = now;
      const small = 0.25;
      mask = document.createElement("canvas");
      mask.width = Math.ceil(box.width * small);
      mask.height = Math.ceil(box.height * small);
      const p = mask.getContext("2d")!;
      const away = 9999; // only the soft shadow of each box falls on the canvas
      p.shadowColor = "#000";
      p.shadowOffsetX = away;
      areas.forEach((a, i) => {
        const edge = i < lines.length ? 16 : 5;
        p.shadowBlur = edge * 2 * small;
        p.fillRect((a.left - edge) * small - away, (a.top - edge) * small, (a.right - a.left + edge * 2) * small, (a.bottom - a.top + edge * 2) * small);
      });
    }
    pen.globalCompositeOperation = "destination-out";
    pen.globalAlpha = 0.95;
    pen.drawImage(mask, 0, 0, box.width, box.height);
    pen.globalCompositeOperation = "source-over";
  }

  /** The space for the drawing: beside the words, or under the buttons on a phone. */
  function space(box: DOMRect): Area & { beside: boolean } {
    const at = place(hero, box);
    const row = place(buttons, box);
    const rtl = document.dir === "rtl";
    const edges = [...title.childNodes].map((line) => {
      const range = document.createRange();
      range.selectNodeContents(line);
      return place(range, box);
    });
    const end = rtl ? Math.min(...edges.map((e) => e.left)) : Math.max(...edges.map((e) => e.right));
    const room = rtl ? end : box.width - end;
    if (box.width <= 760 || room < 200) return { beside: false, left: 16, right: box.width - 16, top: at.bottom - 306, bottom: at.bottom + 62 };
    const wide = Math.min(room - 44, 720);
    const middle = rtl ? end - 26 - wide / 2 : end + 26 + wide / 2;
    return { beside: true, left: middle - wide / 2, right: middle + wide / 2, top: at.top + 12, bottom: at.bottom + (stage.classList.contains("moving") ? 112 : 56) };
  }

  function paint({ time, passed, box }: Moment) {
    started ||= time;
    const age = passed ? time - started : 99; // the drawing is made once, line by line
    const free = space(box);
    const rtl = document.dir === "rtl";
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.globalAlpha = 1;
    pen.clearRect(0, 0, box.width, box.height);
    pen.drawImage(grid, 0, 0, box.width, box.height);
    clear(box);
    if (free.bottom < 0) return;

    const [w, h] = [free.right - free.left, free.bottom - free.top];
    const near = Math.min(1, passed * 4);
    lean[0] += (pointer.there * ((pointer.x - box.left - (free.left + free.right) / 2) / box.width) - lean[0]) * near;
    lean[1] += (pointer.there * ((pointer.y - box.top - (free.top + free.bottom) / 2) / box.height) - lean[1]) * near;
    const turn = Math.PI / 4 + 0.05 * Math.sin(time * 0.23) + lean[0] * 0.3;
    const tilt = 0.55 + 0.02 * Math.sin(time * 0.17) + lean[1] * 0.12;
    const side = 30; // for the names beside the drawing
    const reach = Math.min((w - side) / 2 - 4, h * 0.45); // half of the width of a layer on the screen
    const half = reach / 1.42;
    const cx = (free.left + free.right) / 2 + (rtl ? -side : side) / 2;
    const top = free.top + reach * 0.56 + half * 0.2;
    const total = free.bottom - reach * 0.56 - 6 - top;

    // Which layer is open: 0 is the first. In between, two are open in part.
    const round = passed ? Math.max(0, age - 2.4) / (hold + move) : 0;
    const now = Math.floor(round) % count;
    const next = (now + 1) % count;
    const step = smooth(((round % 1) * (hold + move) - hold) / move);
    const open = words.layers.map((_, n) => (n === now ? 1 - step : 0) + (n === next ? step : 0));
    const parts = open.map((o, n) => (n ? 1 + o * 5.6 : 0));
    const all = parts.reduce((a, b) => a + b);
    let sum = 0;
    const level = parts.map((part) => top + ((sum += part) / all) * total);

    const see = ([x, y, z]: Solid, n: number): Spot => {
      const a = x * Math.cos(turn) - y * Math.sin(turn);
      const b = x * Math.sin(turn) + y * Math.cos(turn);
      return [cx + a * half, level[n] + b * half * tilt - z * half * 0.82];
    };
    const path = (spots: Spot[], closed = true) => {
      pen.beginPath();
      spots.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
      if (closed) pen.closePath();
    };
    let born = 1;
    const stroke = (colour: string, strength = 1, width = 1) => {
      pen.strokeStyle = colour;
      pen.globalAlpha = strength * born;
      pen.lineWidth = width;
      pen.stroke();
    };
    const fill = (colour: string, strength = 1) => {
      pen.fillStyle = colour;
      pen.globalAlpha = strength * born;
      pen.fill();
    };
    const rect = (n: number, x: number, y: number, a: number, b: number, z = thick) =>
      path([see([x, y, z], n), see([x + a, y, z], n), see([x + a, y + b, z], n), see([x, y + b, z], n)]);
    /** A box that stands on a layer. */
    const block = (n: number, x: number, y: number, a: number, b: number, tall: number, strength = 1, from = thick) => {
      const z = from + tall;
      const faces: Solid[][] = [
        [[x, y + b, from], [x + a, y + b, from], [x + a, y + b, z], [x, y + b, z]],
        [[x + a, y, from], [x + a, y + b, from], [x + a, y + b, z], [x + a, y, z]],
        [[x, y, z], [x + a, y, z], [x + a, y + b, z], [x, y + b, z]],
      ];
      faces.forEach((face, i) => {
        path(face.map((p) => see(p, n)));
        fill(ink.paper);
        fill(ink.deep, strength * [0.5, 0.3, 0.12][i]);
        stroke(ink.deep, 0.35 + strength * 0.5);
      });
    };
    /** Words that lie on a layer. They run along its left edge, or along its right one. */
    const write = (n: number, words: string, x: number, y: number, size: number, colour: string, strength: number, { z = thick, right = false, font = sans, weight = 500, align = "start" as CanvasTextAlign } = {}) => {
      const o = see([x, y, z], n);
      const a = see(right ? [x, y - 1, z] : [x + 1, y, z], n);
      const b = see(right ? [x + 1, y, z] : [x, y + 1, z], n);
      pen.save();
      pen.transform((a[0] - o[0]) / half, (a[1] - o[1]) / half, (b[0] - o[0]) / half, (b[1] - o[1]) / half, o[0], o[1]);
      pen.font = `${weight} ${size * half}px ${font}`;
      pen.textBaseline = "alphabetic";
      pen.textAlign = align === "center" ? "center" : "left";
      pen.direction = font === mono ? "ltr" : "inherit";
      pen.fillStyle = colour;
      pen.globalAlpha = strength * born;
      pen.fillText(words, 0, 0);
      pen.restore();
    };
    const ring = (n: number, x: number, y: number, r: number, z: number) =>
      path(Array.from({ length: 30 }, (_, i) => see([x + r * Math.cos((i / 30) * Math.PI * 2), y + r * Math.sin((i / 30) * Math.PI * 2), z], n)));

    const draw = [
      // The interface: a website, and the app beside it.
      (n: number) => {
        rect(n, -0.86, -0.84, 1.12, 1.44), fill(ink.paper), stroke(ink.deep, 0.9);
        rect(n, -0.86, -0.84, 1.12, 0.16), fill(ink.deep, 0.2), stroke(ink.deep, 0.9);
        for (const i of [0, 1, 2]) ring(n, -0.78 + i * 0.075, -0.76, 0.022, thick), fill(ink.deep, 0.8);
        rect(n, -0.46, -0.8, 0.58, 0.08), fill(ink.paper, 0.9);
        rect(n, -0.76, -0.58, 0.5, 0.07), fill(ink.deep, 0.85);
        rect(n, -0.76, -0.46, 0.38, 0.045), fill(ink.deep, 0.3);
        rect(n, -0.76, -0.36, 0.2, 0.09), fill(ink.deep, 0.95);
        [0.2, 0.34, 0.27, 0.46, 0.4].forEach((tall, i) => block(n, -0.12 + i * 0.07, -0.42, 0.045, 0.14, tall * (0.42 + 0.08 * Math.sin(time * 0.9 + i)), 0.9));
        for (const i of [0, 1, 2]) {
          rect(n, -0.76 + i * 0.32, -0.12, 0.28, 0.4), fill(ink.deep, 0.07), stroke(ink.line);
          rect(n, -0.76 + i * 0.32, -0.12, 0.28, 0.2), fill(ink.deep, 0.16 + 0.1 * i);
          rect(n, -0.73 + i * 0.32, 0.13, 0.17, 0.035), fill(ink.deep, 0.6);
          rect(n, -0.73 + i * 0.32, 0.2, 0.12, 0.03), fill(ink.deep, 0.25);
        }
        rect(n, -0.76, 0.38, 0.92, 0.12), fill(ink.deep, 0.06), stroke(ink.line);
        block(n, 0.32, -0.7, 0.42, 1.0, 0.05, 0.5);
        const z = thick + 0.05;
        rect(n, 0.35, -0.66, 0.36, 0.92, z), fill(ink.paper), stroke(ink.deep, 0.9);
        rect(n, 0.39, -0.56, 0.28, 0.28, z), fill(ink.deep, 0.24);
        rect(n, 0.39, -0.22, 0.24, 0.035, z), fill(ink.deep, 0.6);
        rect(n, 0.39, -0.14, 0.28, 0.03, z), fill(ink.deep, 0.25);
        rect(n, 0.39, -0.07, 0.2, 0.03, z), fill(ink.deep, 0.25);
        rect(n, 0.39, 0.08, 0.28, 0.1, z), fill(ink.deep);
      },
      // The code, which can be read.
      (n: number) => {
        rect(n, -0.88, -0.88, 1.72, 1.56), fill(ink.deep, 0.05), stroke(ink.line);
        const size = 0.08;
        code.forEach((line, i) => {
          const y = -0.6 + i * 0.145;
          let x = -0.8;
          for (const [text, kind] of line) {
            write(n, text, x, y, size, kind === 1 ? ink.deep : kind === 2 ? ink.strong : ink.text, 1, { font: mono, weight: kind ? 600 : 500 });
            x += text.length * size * 0.6;
          }
        });
        if (Math.floor(time * 2) % 2) rect(n, -0.72, 0.48, 0.012, 0.1), fill(ink.deep);
      },
      // The API: the doors between the two halves.
      (n: number) =>
        calls.forEach((call, i) => {
          const lit = Math.floor(time * 0.9) % calls.length === i ? 1 : 0;
          const y = -0.78 + i * 0.37;
          rect(n, -0.82, y, 1.5, 0.29), fill(ink.paper), fill(ink.deep, 0.07 + lit * 0.2), stroke(lit ? ink.deep : ink.line, 1, 1 + lit * 0.4);
          rect(n, -0.82, y, 0.36, 0.29), fill(ink.deep, 0.2 + lit * 0.7);
          const [verb, address] = call.split(/ +/);
          write(n, verb, -0.75, y + 0.185, 0.105, lit ? ink.paper : ink.strong, 1, { font: mono, weight: 600 });
          write(n, address, -0.36, y + 0.185, 0.115, ink.strong, 1, { font: mono });
          write(n, "200", 0.4, y + 0.185, 0.105, ink.deep, 0.5 + lit * 0.5, { font: mono });
        }),
      // The services, connected to each other.
      (n: number) => {
        const put: Spot[] = [[-0.84, -0.74], [0.04, -0.74], [-0.84, 0], [0.04, 0]];
        const [a, b] = [0.7, 0.58];
        for (const [from, to] of [[0, 1], [0, 2], [1, 3], [2, 3]]) {
          const [p, q] = [put[from], put[to]].map(([x, y]) => see([x + a / 2, y + b / 2, thick], n));
          path([p, q], false), stroke(ink.deep, 0.9, 1.6);
        }
        put.forEach(([x, y], i) => {
          const tall = 0.13 + 0.03 * Math.sin(time * 1.1 + i * 1.7);
          block(n, x, y, a, b, tall, 0.9);
          write(n, words.services[i], x + a / 2, y + b / 2 + 0.045, 0.125, ink.strong, 1, { z: thick + tall, align: "center", weight: 600 });
        });
      },
      // The data: two databases, and the rows in them.
      (n: number) => {
        for (let row = 0; row < 7; row++)
          for (let i = 0; i < 3; i++) {
            const lit = (Math.floor(time * 1.5) * 8 + 3) % 21 === row * 3 + i;
            rect(n, -0.86 + i * 0.31, -0.84 + row * 0.21, 0.28, 0.16);
            fill(ink.paper), fill(ink.deep, lit ? 0.8 : row === 0 ? 0.36 : i === 0 ? 0.2 : 0.08), stroke(ink.line);
          }
        for (const y of [-0.5, 0.26]) {
          const r = 0.29;
          for (let k = 0; k < 3; k++) {
            const [low, high] = [thick + k * 0.1, thick + k * 0.1 + 0.085];
            const wall = Array.from({ length: 31 }, (_, i) => (i / 30) * Math.PI * 2);
            path(wall.map((g) => see([0.46 + r * Math.cos(g), y + r * Math.sin(g), low], n))), fill(ink.paper), fill(ink.deep, 0.5), stroke(ink.deep, 0.8);
            const a = -turn; // the two sides of the round wall, as seen from the front
            const front = Array.from({ length: 16 }, (_, i) => a + (i / 15) * Math.PI);
            path([...front.map((g) => see([0.46 + r * Math.cos(g), y + r * Math.sin(g), low], n)), ...front.reverse().map((g) => see([0.46 + r * Math.cos(g), y + r * Math.sin(g), high], n))]);
            fill(ink.paper), fill(ink.deep, 0.36), stroke(ink.deep, 0.8);
            ring(n, 0.46, y, r, high), fill(ink.paper), fill(ink.deep, 0.12), stroke(ink.deep, 0.85);
          }
        }
      },
      // The servers, with their lights.
      (n: number) => {
        for (let i = 0; i < 4; i++) {
          const y = -0.86 + i * 0.39;
          block(n, -0.86, y, 1.62, 0.3, 0.17, 0.85);
          const z = thick + 0.17;
          for (let k = 0; k < 9; k++) rect(n, -0.78 + k * 0.1, y + 0.07, 0.05, 0.16, z), fill(ink.deep, 0.35);
          for (let k = 0; k < 4; k++) {
            const lit = Math.sin(time * (2.1 + k * 0.7) + i * 2.3 + k) > 0;
            ring(n, 0.36 + k * 0.1, y + 0.15, 0.026, z), fill(ink.deep, lit ? 1 : 0.25);
          }
        }
      },
    ];

    for (let n = count - 1; n >= 0; n--) {
      born = smooth((age - 0.2 - (count - 1 - n) * 0.2) / 0.7);
      if (!born) continue;
      const warm = open[n];
      const fall = (1 - born) * 36;
      level[n] -= fall;
      const plate = (z: number) => corners.map(([x, y]) => see([x, y, z], n));
      const [, right, front, left] = plate(0);
      const [, right2, front2, left2] = plate(thick);
      path([left, front, right, right2, front2, left2]);
      fill(ink.paper), fill(ink.deep, 0.2 + 0.4 * warm), stroke(ink.deep, 0.5 + 0.5 * warm);
      path(plate(thick));
      fill(ink.paper), fill(ink.deep, 0.03 + 0.05 * warm), stroke(ink.deep, 0.5 + 0.5 * warm, 1 + warm * 0.5);
      draw[n](n);
      const [name, about] = words.layers[n];
      const size = Math.min(0.13, 15 / half + 0.02);
      write(n, name, -0.9, 0.945, size, warm > 0.5 ? ink.deep : ink.strong, 1, { weight: 600 });
      write(n, about, 0.945, 0.86, size * 0.8, ink.text, 0.75 + 0.25 * warm, { right: true });
      // The columns up to the layer above, in front of what stands on this one.
      if (n > 0)
        for (const [x, y] of [corners[1], corners[2], corners[3]]) {
          path([see([x, y, thick], n), see([x, y, 0], n - 1)], false);
          pen.setLineDash([3, 4]), stroke(ink.deep, 0.45), pen.setLineDash([]);
        }
      level[n] += fall;
    }

    // The data on its way: down one side and up the other.
    born = 1;
    if (age > 2.6)
      for (const [x, y, late] of [[-1, 1, 0], [1, -1, 0.5]]) {
        const go = (((time / 5.5 + late) % 1) + 1) % 1;
        const deep = (go < 0.5 ? go * 2 : 2 - go * 2) * (count - 1);
        const n = Math.min(count - 2, Math.floor(deep));
        const [[px, from], [, to]] = [see([x, y, thick], n), see([x, y, thick], n + 1)];
        const py = from + (to - from) * (deep - n);
        const back = go < 0.5 ? -28 : 28;
        const tail = pen.createLinearGradient(0, py, 0, py + back);
        tail.addColorStop(0, ink.deep);
        tail.addColorStop(1, `${ink.deep}00`);
        path([[px, py], [px, py + back]], false);
        pen.globalAlpha = 1;
        pen.strokeStyle = tail;
        pen.lineWidth = 2.5;
        pen.stroke();
        pen.beginPath();
        pen.arc(px, py, 3.5, 0, 7);
        fill(ink.deep);
      }

    // The two halves of the system, measured as on a technical drawing.
    born = smooth((age - 1.7) / 0.7);
    const way = rtl ? 1 : -1;
    const away = cx + way * (reach + 14);
    const edge = (n: number) => see([rtl ? 1 : -1, rtl ? -1 : 1, 0], n)[1];
    const halves: [string, number, number][] = [
      [words.front, edge(0) - 6, edge(1) + 6],
      [words.back, edge(2) - 6, edge(count - 1) + 6],
    ];
    for (const [name, from, to] of halves) {
      path([[away, from], [away, to]], false), stroke(ink.deep, 0.7);
      for (const [y, d] of [[from, 1], [to, -1]]) {
        path([[away - 5, y], [away + 5, y]], false), stroke(ink.deep, 0.7);
        path([[away, y], [away - 3, y + d * 7], [away + 3, y + d * 7]]), fill(ink.deep, 0.9);
      }
      pen.save();
      pen.translate(away + way * 9, (from + to) / 2);
      pen.rotate((way * Math.PI) / 2);
      pen.font = `600 13px ${sans}`;
      pen.textAlign = "center";
      pen.textBaseline = "alphabetic";
      pen.fillStyle = ink.strong;
      pen.globalAlpha = born;
      pen.fillText(name, 0, 0);
      pen.restore();
    }
  }

  moving(canvas, {
    recolour(colour) {
      ink.line = colour("--plan-line");
      ink.deep = colour("--plan-deep");
      ink.text = colour("--text");
      ink.strong = colour("--ink");
      ink.paper = colour("--floor");
      sans = colour("--sans");
      mono = colour("--mono");
      if (grid.width) fit(canvas.clientWidth, canvas.clientHeight, scale);
    },
    fit,
    paint,
  });
}
