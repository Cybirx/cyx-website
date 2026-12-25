// The moving colours behind the work library: soft patches that drift and blend into each other.
// A small WebGL program draws them at a quarter of the size, because they are too soft to show the difference.
// Where WebGL is missing, the still colours in Library.astro are shown instead.

const vertex = "attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }";

const fragment = `
precision highp float;
uniform vec2 size, spot;
uniform float time, done; // done: how far the change of colours has come, 0 to 1
uniform vec2 side; // where the new colours come from
uniform vec3 before[5], after[5]; // in OKLab, so that the blends stay clean

float near(vec2 p, vec2 c) {
  vec2 d = p - c;
  float close = 1.0 / (dot(d, d) + 0.035);
  return close * close;
}

void main() {
  vec2 uv = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size;
  float wide = size.x / size.y;
  vec2 p = vec2(uv.x * wide, uv.y);

  // Bend the space a little, so that the patches are never round.
  vec2 q = p;
  q += 0.13 * sin(q.yx * 2.6 + time * vec2(0.53, 0.41));
  q += 0.07 * sin(q.yx * 5.3 + time * vec2(-0.37, 0.47) + 1.7);

  float a = near(q, vec2(wide * (0.20 + 0.20 * sin(time * 0.43)), 0.30 + 0.34 * cos(time * 0.37)));
  float b = near(q, vec2(wide * (0.78 + 0.22 * cos(time * 0.33 + 1.0)), 0.12 + 0.30 * sin(time * 0.47)));
  float c = near(q, vec2(wide * (0.30 + 0.28 * sin(time * 0.31 + 2.0)), 0.92 + 0.26 * cos(time * 0.41 + 0.5)));
  float d = near(q, vec2(wide * (0.88 + 0.20 * cos(time * 0.37 + 4.0)), 0.86 + 0.30 * sin(time * 0.35 + 3.0)));
  vec2 s = (q - vec2(spot.x * wide, spot.y)) / min(1.0, wide * 1.6); // smaller on a tall, narrow section
  float glow = 0.82 * exp(-dot(s, s) * (8.0 + 2.0 * sin(time * 0.6)));
  float all = a + b + c + d;
  vec3 old = mix((a * before[0] + b * before[1] + c * before[2] + d * before[3]) / all, before[4], glow);
  vec3 lab = mix((a * after[0] + b * after[1] + c * after[2] + d * after[3]) / all, after[4], glow);

  // The new colours come in from one side, behind a soft and uneven edge.
  float ahead = 0.5 - dot(uv - 0.5, side) + 0.09 * sin(dot(q, side.yx) * 4.0 + time);
  lab = mix(old, lab, smoothstep(0.0, 0.5, mix(-0.1, 1.6, done) - ahead));

  vec3 lms = mat3(1.0, 1.0, 1.0, 0.3963377774, -0.1055613458, -0.0894841775, 0.2158037573, -0.0638541728, -1.2914855480) * lab;
  lms = lms * lms * lms;
  vec3 rgb = mat3(4.0767416621, -1.2684380046, -0.0041960863, -3.3077115913, 2.6097574011, -0.7034186147, 0.2309699292, -0.3413193965, 1.7076147010) * lms;
  rgb = clamp(rgb, 0.0, 1.0);
  rgb = mix(12.92 * rgb, 1.055 * pow(rgb, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, rgb));
  // A grain too fine to see, which hides the steps between colours.
  rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;
  gl_FragColor = vec4(rgb, 1.0);
}`;

const lab = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

const change = 1300; // how long new colours take to come in, in milliseconds
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

export function flow(canvas: HTMLCanvasElement, first: readonly string[], time = 0) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "at");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const place = (name: string) => gl.getUniformLocation(program, name);
  const [size, spot, clock, done, side, before, after] = ["size", "spot", "time", "done", "side", "before", "after"].map(place);

  type Change = { to: number[]; side: [number, number] };
  let from = first.flatMap(lab);
  let now: Change = { to: from, side: [0, 1] };
  let waiting: Change | undefined; // chosen while the colours were still changing
  let since = change;
  let centre = [0.5, 0.5];
  let frame = 0;
  let last = 0;

  const begin = (next: Change) => {
    from = now.to;
    now = next;
    since = 0;
    waiting = undefined;
  };
  const draw = () => {
    gl.uniform3fv(before, from);
    gl.uniform3fv(after, now.to);
    gl.uniform2f(side, ...now.side);
    gl.uniform1f(done, ease(Math.min(1, since / change)));
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform2f(spot, centre[0], centre[1]);
    gl.uniform1f(clock, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (at: number) => {
    const passed = Math.min(50, at - (last || at));
    last = at;
    since += waiting ? passed * 3 : passed;
    if (waiting && since >= change) begin(waiting);
    // While the colours change, they also move faster.
    const rush = since < change ? Math.sin((since / change) * Math.PI) ** 2 : 0;
    time += (passed / 1000) * (1 + 5 * rush);
    draw();
    frame = requestAnimationFrame(tick);
  };

  return {
    get time() {
      return time;
    },
    /** The size of the section, and where the phones are in it (0 to 1). */
    fit(width: number, height: number, x: number, y: number) {
      canvas.width = Math.ceil(width / 4);
      canvas.height = Math.ceil(height / 4);
      gl.viewport(0, 0, canvas.width, canvas.height);
      centre = [x, y];
      draw();
    },
    /** Changes the colours. The new ones come in from "side": [0, 1] is below, [1, 0] is the end of the line. */
    show(colours: readonly string[], side: [number, number], atOnce: boolean) {
      const next = { to: colours.flatMap(lab), side };
      if (atOnce || !frame) {
        begin(next);
        since = change;
        draw();
      } else if (since < change) waiting = next;
      else begin(next);
    },
    run(on: boolean) {
      cancelAnimationFrame(frame);
      last = 0;
      frame = on ? requestAnimationFrame(tick) : 0;
    },
  };
}
