// The part that the two moving backgrounds share: a small WebGL program that fills its canvas.

const whole = "attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }";

/** Undefined where WebGL is missing. "place" gives the address of a uniform. */
export function shader(canvas: HTMLCanvasElement, fragment: string, vertex = whole) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const part = gl.createShader(type)!;
    gl.shaderSource(part, source);
    gl.compileShader(part);
    gl.attachShader(program, part);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "at");
  if (at >= 0) {
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  }
  canvas.addEventListener("webglcontextlost", () => (canvas.hidden = true));
  return { gl, place: (name: string) => gl.getUniformLocation(program, name) };
}
