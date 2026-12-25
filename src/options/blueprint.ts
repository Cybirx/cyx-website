// Option B. An engineering drawing of a software system: its layers, taken apart and drawn in perspective,
// with construction lines, measurements and the data that moves between them.
import { freeSpace, moving, place, pointer, type Area } from "../backdrop";

type Spot = [number, number];
type Solid = [number, number, number];

const smooth = (t: number) => {
  const n = Math.min(1, Math.max(0, t));
  return n * n * (3 - 2 * n);
};

export function blueprint(canvas: HTMLCanvasElement, scene: Element) {
  const pen = canvas.getContext("2d")!;
  const space = freeSpace(scene);
  const notes: string[] = JSON.parse(canvas.dataset.layers!);
  const labels = ["h2", "p"].map((s) => scene.querySelector(`.title ${s}`)!);
  const ink = { line: "", deep: "", soft: "", text: "", paper: "" };
  let family = "";
  let started = 0;
  let scale = 1;
  let grid: HTMLCanvasElement;
  const lean = [0, 0];

  function fit(width: number, height: number, by: number) {
    scale = by;
    // The paper: a fine grid with a stronger line every fifth square.
    grid = document.createElement("canvas");
    grid.width = canvas.width;
    grid.height = canvas.height;
    const p = grid.getContext("2d")!;
    p.scale(by, by);
    const step = 24;
    const middle = Math.round(width / 2);
    for (const strong of [false, true]) {
      p.strokeStyle = strong ? ink.line : ink.line;
      p.globalAlpha = strong ? 0.34 : 0.15;
      p.lineWidth = 1;
      p.beginPath();
      for (let i = -Math.ceil(middle / step); i <= middle / step; i++)
        if ((i % 5 === 0) === strong) p.moveTo(middle + i * step + 0.5, 0), p.lineTo(middle + i * step + 0.5, height);
      for (let i = 0; i <= height / step; i++) if ((i % 5 === 0) === strong) p.moveTo(0, i * step + 0.5), p.lineTo(width, i * step + 0.5);
      p.stroke();
    }
  }

  function paint({ time, passed, box }: { time: number; passed: number; box: DOMRect }) {
    started ||= time;
    const { free, text, beside } = space(box);
    const age = passed ? time - started : 99; // the drawing is made once, line by line
    const { width, height } = box;
    const rtl = document.dir === "rtl";
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = "source-over";
    pen.clearRect(0, 0, width, height);
    pen.drawImage(grid, 0, 0, width, height);
    pen.lineJoin = "round";

    // The layers of the system, from what people touch down to the servers.
    const w = free.right - free.left;
    const h = free.bottom - free.top;
    const flat = !beside;
    const near = Math.min(1, passed * 4);
    lean[0] += (pointer.there * ((pointer.x - box.left - (free.left + free.right) / 2) / width) - lean[0]) * near;
    lean[1] += (pointer.there * ((pointer.y - box.top - (free.top + free.bottom) / 2) / height) - lean[1]) * near;
    const turn = Math.PI / 4 + 0.10 * Math.sin(time * 0.22) + lean[0] * 0.35;
    const tilt = 0.44 + 0.03 * Math.sin(time * 0.17) + lean[1] * 0.14;
    const noteWidth = flat ? 0 : Math.min(150, w * 0.34);
    const half = flat ? Math.min(w * 0.13, h * 0.62) : Math.min((w - noteWidth) / 2 / 1.42, h * 0.47);
    const layers = 4;
    const cx = flat ? free.left + w / 2 : rtl ? free.right - (w - noteWidth) / 2 : free.left + (w - noteWidth) / 2;
    const cy = (free.top + free.bottom) / 2;
    const reach = half * 1.42 * tilt; // half of the height of one plate on the screen
    const gap = flat ? 0 : (h - reach * 2) / (layers - 1);
    const breathe = 1 + 0.035 * Math.sin(time * 0.6);

    const see = ([x, y, z]: Solid, n: number): Spot => {
      const a = x * Math.cos(turn) - y * Math.sin(turn);
      const b = x * Math.sin(turn) + y * Math.cos(turn);
      const side = flat ? (n - 1.5) * (w / 4) * (rtl ? -1 : 1) : 0;
      return [cx + side + a * half, cy + b * half * tilt + (flat ? 0 : (n - (layers - 1) / 2) * gap * breathe) - z * half * 0.8];
    };
    const path = (spots: Spot[], closed = true) => {
      pen.beginPath();
      spots.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
      if (closed) pen.closePath();
    };
    const stroke = (colour: string, alpha: number, thick = 1) => {
      pen.strokeStyle = colour;
      pen.globalAlpha = alpha;
      pen.lineWidth = thick;
      pen.stroke();
    };
    const fill = (colour: string, alpha: number) => {
      pen.fillStyle = colour;
      pen.globalAlpha = alpha;
      pen.fill();
    };
    const rect = (n: number, x: number, y: number, a: number, b: number, z = 0.07) =>
      path([see([x, y, z], n), see([x + a, y, z], n), see([x + a, y + b, z], n), see([x, y + b, z], n)]);
    /** A block that stands on a plate. */
    const block = (n: number, x: number, y: number, a: number, b: number, tall: number, colour: string, alpha: number) => {
      const z = 0.07;
      const faces: Solid[][] = [
        [[x, y + b, z], [x + a, y + b, z], [x + a, y + b, z + tall], [x, y + b, z + tall]],
        [[x + a, y, z], [x + a, y + b, z], [x + a, y + b, z + tall], [x + a, y, z + tall]],
        [[x, y, z + tall], [x + a, y, z + tall], [x + a, y + b, z + tall], [x, y + b, z + tall]],
      ];
      faces.forEach((face, i) => {
        path(face.map((p) => see(p, n)));
        fill(ink.paper, 1);
        fill(colour, alpha * [0.55, 0.35, 0.16][i]);
        stroke(ink.deep, alpha * 0.85);
      });
    };

    // Data goes down through the layers and comes back.
    const cycle = 5.2;
    const at = passed ? ((time - started) % cycle) / cycle : 0.12;
    const deep = at < 0.5 ? at * 2 : 2 - at * 2; // 0 at the top, 1 at the bottom
    const now = deep * (layers - 1);

    for (let n = layers - 1; n >= 0; n--) {
      const born = smooth((age - 0.25 - (layers - 1 - n) * 0.28) / 0.8);
      if (!born) continue;
      const warm = Math.max(0, 1 - Math.abs(now - n) * 2.2);
      const corners: Solid[] = [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]];
      pen.save();
      if (flat) pen.translate(0, (1 - born) * 10);
      else pen.translate(0, (1 - born) * -34);
      const plate = (z: number) => corners.map(([x, y]) => see([x, y, z], n));
      // The columns up to the layer above.
      if (n > 0 && !flat)
        for (const [x, y] of corners) {
          path([see([x * 0.86, y * 0.86, 0.07], n), see([x * 0.86, y * 0.86, 0], n - 1)], false);
          pen.setLineDash([3, 4]);
          stroke(ink.line, 0.7 * born);
          pen.setLineDash([]);
        }
      path(plate(0));
      fill(ink.paper, born);
      stroke(ink.line, 0.9 * born);
      const [, right, front, left] = plate(0);
      const [, right2, front2, left2] = plate(0.07);
      path([left, front, right, right2, front2, left2]);
      fill(ink.paper, born);
      fill(ink.deep, 0.14 * born);
      stroke(ink.line, born);
      path(plate(0.07));
      fill(ink.paper, 0.94 * born);
      fill(ink.deep, (0.05 + 0.22 * warm) * born);
      stroke(warm > 0.05 ? ink.deep : ink.line, (0.75 + 0.25 * warm) * born, 1 + warm * 0.7);

      if (n === 0) {
        // What people touch: a window with a chart, and a phone.
        rect(n, -0.82, -0.78, 1.02, 1.5), stroke(ink.deep, 0.9 * born);
        rect(n, -0.82, -0.78, 1.02, 0.22), fill(ink.deep, 0.22 * born), stroke(ink.deep, 0.9 * born);
        [0.34, 0.5, 0.42, 0.72].forEach((tall, i) => block(n, -0.68 + i * 0.2, 0.34 - 0.1, 0.12, 0.2, tall * (0.55 + 0.12 * Math.sin(time * 0.9 + i)), ink.deep, born));
        rect(n, 0.4, -0.5, 0.46, 1.02), fill(ink.deep, 0.16 * born), stroke(ink.deep, 0.95 * born);
        rect(n, 0.48, 0.28, 0.3, 0.14), fill(ink.deep, 0.9 * born);
      } else if (n === 1) {
        // The services, connected to each other.
        const put: Spot[] = [[-0.72, -0.72], [0.14, -0.72], [-0.72, 0.14], [0.14, 0.14]];
        for (const [a, b] of [[0, 1], [0, 2], [1, 3], [2, 3]]) {
          path([see([put[a][0] + 0.29, put[a][1] + 0.29, 0.07], n), see([put[b][0] + 0.29, put[b][1] + 0.29, 0.07], n)], false);
          stroke(ink.deep, 0.8 * born, 1.4);
        }
        put.forEach(([x, y], i) => block(n, x, y, 0.58, 0.58, 0.16 + 0.05 * Math.sin(time + i * 1.7), ink.deep, born * (0.7 + 0.3 * warm)));
      } else if (n === 2) {
        // The data, in ordered rows.
        for (let row = 0; row < 5; row++)
          for (let i = 0; i < 4; i++) {
            const lit = (Math.floor(time * 1.4) * 7 + 3) % 20 === row * 4 + i;
            rect(n, -0.8 + i * 0.41, -0.78 + row * 0.32, 0.36, 0.23);
            fill(ink.deep, (lit ? 0.75 : i === 0 ? 0.3 : 0.1) * born);
            stroke(ink.line, 0.9 * born);
          }
      } else {
        // The servers.
        for (let i = 0; i < 3; i++) block(n, -0.74, -0.74 + i * 0.52, 1.48, 0.4, 0.2, ink.deep, born * 0.85);
      }
      pen.restore();
    }

    // The data itself: a bright point on two of the columns.
    if (!flat && age > 2)
      for (const [x, y, late] of [[0.86, 0.86, 0], [-0.86, 0.86, 0.35]]) {
        const go = (((at - late) % 1) + 1) % 1;
        const depth = (go < 0.5 ? go * 2 : 2 - go * 2) * (layers - 1);
        const n = Math.min(layers - 2, Math.floor(depth));
        const [a, b] = [see([x, y, 0.07], n), see([x, y, 0.07], n + 1)];
        const y1 = a[1] + (b[1] - a[1]) * (depth - n);
        const back = go < 0.5 ? -1 : 1;
        const tail = pen.createLinearGradient(0, y1, 0, y1 + back * 26);
        tail.addColorStop(0, ink.deep);
        tail.addColorStop(1, ink.deep + "00");
        path([[a[0], y1], [a[0], y1 + back * 26]], false);
        stroke("", 1);
        pen.strokeStyle = tail;
        pen.lineWidth = 2;
        pen.stroke();
        pen.beginPath();
        pen.arc(a[0], y1, 3, 0, 7);
        fill(ink.deep, 1);
      }

    if (!flat) {
      // The notes of the engineer, each tied to its layer.
      const to = rtl ? -1 : 1;
      pen.font = `500 12px ${family}`;
      pen.textBaseline = "middle";
      pen.textAlign = rtl ? "right" : "left";
      pen.direction = rtl ? "rtl" : "ltr";
      const x = cx + to * (half * 1.42 + 20);
      for (let n = 0; n < layers; n++) {
        const shown = smooth((age - 1.3 - n * 0.16) / 0.6);
        const [px] = see([rtl ? -1 : 1, rtl ? 1 : -1, 0], n);
        const y = see([0, 0, 0], n)[1];
        const warm = Math.max(0, 1 - Math.abs(now - n) * 2.2);
        path([[px + to * 5, y], [px + to * 5 + (x - px - to * 5) * shown, y]], false);
        stroke(ink.line, shown);
        pen.beginPath();
        pen.arc(px + to * 5, y, 2, 0, 7);
        fill(ink.deep, shown);
        pen.globalAlpha = shown * (0.8 + 0.2 * warm);
        pen.fillStyle = warm > 0.4 ? ink.deep : ink.text;
        pen.fillText(notes[n], x + to * 8, y);
      }
      // Measurements, as on a technical drawing.
      const shown = smooth((age - 1.8) / 0.7);
      const away = cx - to * (half * 1.42 + 18);
      const [top, bottom] = [see([0, 0, 0], 0)[1], see([0, 0, 0], layers - 1)[1]];
      const middle = (top + bottom) / 2;
      const ends = [middle + (top - middle) * shown, middle + (bottom - middle) * shown];
      path([[away, ends[0]], [away, ends[1]]], false), stroke(ink.line, shown);
      for (const [y, way] of [[ends[0], 1], [ends[1], -1]]) {
        path([[away - 7, y], [away + 7, y]], false), stroke(ink.line, shown);
        path([[away, y], [away - 3, y + way * 8], [away + 3, y + way * 8]]), fill(ink.deep, shown * 0.8);
      }
    }

    // Construction lines from the drawing to the screens on the floor, and marks in the corners.
    const marks: Spot[] = [[free.left - 10, free.top - 12], [free.right + 10, free.top - 12], [free.left - 10, free.bottom + 10], [free.right + 10, free.bottom + 10]];
    if (!flat)
      marks.forEach(([x, y], i) => {
        const [a, b] = [i % 2 ? -1 : 1, i > 1 ? -1 : 1];
        path([[x + a * 12, y], [x, y], [x, y + b * 12]], false);
        stroke(ink.deep, 0.7 * smooth((age - 0.1) / 0.5));
      });

    // The drawing stays off the words.
    pen.globalCompositeOperation = "destination-out";
    const clear = (a: Area, soft: number, strength: number) => {
      pen.filter = `blur(${soft * scale * 0.5}px)`;
      pen.globalAlpha = strength;
      pen.fillStyle = "#000";
      pen.fillRect(a.left - soft * 0.6, a.top - soft * 0.6, a.right - a.left + soft * 1.2, a.bottom - a.top + soft * 1.2);
      pen.filter = "none";
    };
    clear(text, beside ? 44 : 60, 0.94);
    for (const label of labels) clear(place(label, box), 14, 0.8);
  }

  moving(canvas, {
    recolour(colour) {
      ink.line = colour("--plan-line");
      ink.deep = colour("--plan-deep");
      ink.text = colour("--text");
      ink.paper = colour("--floor");
      family = colour("--sans");
      if (grid) fit(canvas.clientWidth, canvas.clientHeight, scale);
    },
    fit,
    paint,
  });
}
