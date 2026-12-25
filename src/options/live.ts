// Option C. Live code: three files are being written behind the section, on the grid of an engineer's paper.
import { freeSpace, moving, place, type Area } from "../backdrop";
import { files, parts } from "./samples";

const speed = 46; // letters in a second
const step = 24; // the height of a line, which is also the grid

export function live(canvas: HTMLCanvasElement, scene: Element) {
  const pen = canvas.getContext("2d")!;
  const space = freeSpace(scene);
  const labels = ["h2", "p"].map((s) => scene.querySelector(`.title ${s}`)!);
  const inks: [string, number][] = [];
  let deep = "";
  let line = "";
  let mono = "";
  let scale = 1;
  let font = 13;
  let sheets: { paper: HTMLCanvasElement; lines: string[]; ends: number[]; total: number }[] = [];
  let mask: HTMLCanvasElement;
  let masked = "";
  let floor = 0; // on a phone, where the space under the buttons ends

  // Every file is drawn once; the pictures only show how far it has been written.
  function write(text: string) {
    const lines = text.split("\n");
    const paper = document.createElement("canvas");
    paper.width = Math.ceil(font * 0.6 * 56 * scale);
    paper.height = lines.length * step * scale;
    const p = paper.getContext("2d")!;
    p.scale(scale, scale);
    p.font = `500 ${font}px ${mono}`;
    p.textBaseline = "middle";
    const ends: number[] = [];
    let total = 0;
    lines.forEach((row, i) => {
      let x = 0;
      for (const part of parts(row)) {
        [p.fillStyle, p.globalAlpha] = inks[part.kind];
        p.fillText(part.text, x, (i + 0.5) * step);
        x += part.text.length * font * 0.6;
      }
      total += row.trim().length + 7; // a short rest at the end of each line
      ends.push(total);
    });
    return { paper, lines, ends, total };
  }

  function cover(box: DOMRect) {
    const { text, free, beside } = space(box);
    const areas = labels.map((label) => place(label, box));
    const now = [text, ...areas].map((a) => [a.left, a.top, a.right, a.bottom].map(Math.round)).join() + box.width;
    if (now === masked) return;
    masked = now;
    const small = 0.25;
    mask = document.createElement("canvas");
    mask.width = Math.ceil(box.width * small);
    mask.height = Math.ceil(box.height * small);
    const p = mask.getContext("2d")!;
    p.scale(small, small);
    p.globalAlpha = beside ? 0.6 : 0.7;
    p.fillRect(0, 0, box.width, box.height);
    const spot = (a: Area, soft: number, strength: number) => {
      p.filter = `blur(${soft * small}px)`;
      p.globalAlpha = strength;
      p.fillRect(a.left, a.top, a.right - a.left, a.bottom - a.top);
    };
    if (beside) spot({ ...free, top: 0 }, 40, 0.95);
    p.globalCompositeOperation = "destination-out";
    spot({ left: text.left - 34, top: text.top - 26, right: text.right + 34, bottom: text.bottom + 26 }, 20, 0.97);
    for (const a of areas) spot({ left: a.left - 10, top: a.top - 8, right: a.right + 10, bottom: a.bottom + 8 }, 5, 0.86);
  }

  document.fonts.load('500 13px "Geist Mono Variable"').finally(() =>
    moving(canvas, {
      recolour(colour) {
        inks.length = 0;
        for (const name of ["plain", "key", "text", "note", "name"]) {
          const [hex, strength] = colour(`--code-${name}`).split(" ");
          inks.push([hex, Number(strength)]);
        }
        deep = colour("--plan-deep");
        line = colour("--plan-line");
        mono = colour("--mono");
        if (sheets.length) sheets = files.map(write);
      },
      fit(width, _, by) {
        scale = by;
        font = width > 700 ? 13.5 : 12;
        masked = "";
        floor = width > 700 ? 0 : place(scene.querySelector(".title")!, scene.getBoundingClientRect()).top;
        sheets = files.map(write);
      },
      paint({ time, passed, box }) {
        const { width, height } = box;
        cover(box);
        pen.setTransform(scale, 0, 0, scale, 0, 0);
        pen.globalCompositeOperation = "source-over";
        pen.clearRect(0, 0, width, height);
        const column = Math.max(width > 700 ? 430 : 400, width / Math.ceil(width / 520));
        const count = Math.ceil(width / column);
        const rtl = document.dir === "rtl";
        // The paper.
        pen.strokeStyle = line;
        pen.lineWidth = 1;
        pen.globalAlpha = 0.28;
        pen.beginPath();
        for (let y = step * 1.5; y < height; y += step) pen.moveTo(0, Math.round(y) + 0.5), pen.lineTo(width, Math.round(y) + 0.5);
        for (let i = 0; i <= count; i++) pen.moveTo(Math.round(i * column) + 0.5, 0), pen.lineTo(Math.round(i * column) + 0.5, height);
        pen.stroke();

        const rows = Math.ceil(height / step);
        for (let i = 0; i < count; i++) {
          // The file with the most space is always the one that describes the bookings.
          const sheet = sheets[(rtl ? i : count - 1 - i) % sheets.length];
          const x = Math.round(i * column) + (width > 700 ? 52 : 40);
          const written = passed || time ? time * speed * (1 - i * 0.12) + i * 400 + sheet.total : 0;
          const inRound = written % sheet.total;
          const row = sheet.ends.findIndex((end) => inRound < end);
          const start = row ? sheet.ends[row - 1] : 0;
          const text = sheet.lines[row];
          const indent = text.length - text.trimStart().length;
          const letters = Math.min(text.length, indent + Math.floor(inRound - start));
          // The line being written stays at the same height, and the lines before it move up.
          const move = Math.min(1, (inRound - start) / 5);
          const now = floor ? Math.floor((floor - 8) / step) - 2 : Math.min(rows - 3, Math.round((height * (0.5 + 0.13 * ((i * 2) % 3))) / step));
          const y = (n: number) => step + (now + n + 1 - move) * step - step / 2;
          pen.globalAlpha = 0.09;
          pen.fillStyle = deep;
          pen.fillRect(Math.round(i * column) + 1, y(0), column - 1, step);
          const ratio = scale;
          const w = sheet.paper.width;
          for (let n = 0; n <= now + 1; n++) {
            const k = (((row - n) % sheet.lines.length) + sheet.lines.length) % sheet.lines.length;
            const part = n ? w : Math.max(0, Math.round(letters * font * 0.6 * ratio));
            pen.globalAlpha = 1;
            if (part) pen.drawImage(sheet.paper, 0, k * step * ratio, part, step * ratio, x, y(-n), part / ratio, step);
            pen.globalAlpha = 0.5;
            pen.fillStyle = inks[3][0];
            pen.font = `400 ${font - 2}px ${mono}`;
            pen.textAlign = "right";
            pen.textBaseline = "middle";
            pen.fillText(String(k + 1), x - 16, y(-n) + step / 2);
          }
          if (letters < text.length || Math.floor(time * 2) % 2) {
            pen.globalAlpha = 1;
            pen.fillStyle = deep;
            pen.fillRect(x + letters * font * 0.6 + 1, y(0) + 4, 2, step - 8);
          }
        }
        pen.globalAlpha = 1;
        pen.globalCompositeOperation = "destination-in";
        pen.drawImage(mask, 0, 0, width, height);
      },
    }),
  );
}
