/**
 * The outline of a box whose corners are 100% smooth, as in Figma: the curve starts at twice the radius and
 * has no round part. It is the same curve as `corner-shape` in global.css, for drawings. It starts in the
 * middle of the top and goes clockwise.
 */
export function smooth(x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius * 2, width / 2, height / 2);
  const [a, b, c] = [0.5286, 0.2929, 0.1464].map((part) => part * r); // measured from the corner
  const [right, bottom] = [x + width, y + height];
  const n = (value: number) => Math.round(value * 1000) / 1000;
  const to = (...points: number[]) => points.map(n).join(" ");
  const curve = (...points: number[]) => `C${to(...points)}`;
  return [
    `M${to(x + width / 2, y)}H${n(right - r)}`,
    curve(right - a, y, right - b, y, right - c, y + c) + curve(right, y + b, right, y + a, right, y + r),
    `V${n(bottom - r)}`,
    curve(right, bottom - a, right, bottom - b, right - c, bottom - c) + curve(right - b, bottom, right - a, bottom, right - r, bottom),
    `H${n(x + r)}`,
    curve(x + a, bottom, x + b, bottom, x + c, bottom - c) + curve(x, bottom - b, x, bottom - a, x, bottom - r),
    `V${n(y + r)}`,
    curve(x, y + a, x, y + b, x + c, y + c) + curve(x + b, y, x + a, y, x + r, y) + "Z",
  ].join("");
}
