/**
 * WebGL fluid simulation — compact stable-fluids solver tuned for a
 * pure white canvas (premultiplied dye, alpha-composited — never the
 * black-background additive look).
 *
 * Passes: advect velocity/dye → curl → vorticity confinement →
 * divergence → Jacobi pressure → gradient subtract → splats.
 * Returns null when WebGL is unavailable (caller uses the 2D fallback).
 */

import {
  advectionShader,
  baseVertexShader,
  clearShader,
  copyShader,
  curlShader,
  displayShader,
  divergenceShader,
  dyeSplatShader,
  gradientSubtractShader,
  pressureShader,
  splatShader,
  vorticityShader,
} from "./fluid-shaders";

const SIM_RESOLUTION = 160;
const DYE_RESOLUTION = 720;
const PRESSURE_ITERATIONS = 18;
/** Strong vorticity so different hues twist and ribbon like liquid marble. */
const CURL_STRENGTH = 34;
const VELOCITY_DISSIPATION = 0.35;
/** Dye lingers ~4–5s (exp(-0.75·t) ≈ 3% at t=4.6s) before dissolving to white. */
const DYE_DISSIPATION = 0.75;
const PRESSURE_DECAY = 0.8;
/** Large splat radii — rich tapestry coverage on the white canvas. */
const VELOCITY_SPLAT_RADIUS = 0.0009;
const DYE_SPLAT_RADIUS = 0.0026;

interface Program {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

interface FBO {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
}

interface DoubleFBO {
  read: FBO;
  write: FBO;
  swap: () => void;
}

export interface FluidSimulation {
  splat: (
    x: number,
    y: number,
    dx: number,
    dy: number,
    color: [number, number, number],
    alpha: number,
    radiusScale?: number,
  ) => void;
  /** Extra vorticity confinement for fast gestures (0..~1.2). */
  setTurbulence: (value: number) => void;
  /** Canvas background colour the dye composites over (white or dark). */
  setTint: (color: [number, number, number]) => void;
  step: (dt: number) => void;
  render: () => void;
  resize: () => void;
  dispose: () => void;
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  vertexSource: string,
  fragmentSource: string,
): Program | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!vertexShader || !fragmentShader) return null;

  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i += 1) {
    const info = gl.getActiveUniform(program, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  return { program, uniforms };
}

function getResolution(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  target: number,
): { width: number; height: number } {
  const width = gl.drawingBufferWidth;
  const height = gl.drawingBufferHeight;
  const aspect = width / Math.max(height, 1);
  if (aspect >= 1) {
    return { width: Math.round(target * aspect), height: target };
  }
  return { width: target, height: Math.round(target / aspect) };
}

export function createFluidSimulation(
  canvas: HTMLCanvasElement,
): FluidSimulation | null {
  const contextAttributes: WebGLContextAttributes = {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    preserveDrawingBuffer: false,
    premultipliedAlpha: true,
  };

  const gl2 = canvas.getContext("webgl2", contextAttributes) as WebGL2RenderingContext | null;
  const isWebGL2 = gl2 !== null;
  const gl: WebGLRenderingContext | WebGL2RenderingContext | null =
    gl2 ?? (canvas.getContext("webgl", contextAttributes) as WebGLRenderingContext | null);
  if (!gl) return null;

  // Half-float (or float) render targets with linear filtering.
  let halfFloatType: number | null = null;
  if (isWebGL2) {
    gl.getExtension("EXT_color_buffer_float");
    gl.getExtension("EXT_float_blend");
    halfFloatType = (gl as WebGL2RenderingContext).HALF_FLOAT;
  } else {
    const halfFloat = gl.getExtension("OES_texture_half_float");
    gl.getExtension("OES_texture_half_float_linear");
    gl.getExtension("EXT_color_buffer_half_float");
    halfFloatType = halfFloat ? (halfFloat.HALF_FLOAT_OES as number) : null;
  }

  const rgbaInternal = isWebGL2 ? (gl as WebGL2RenderingContext).RGBA16F : gl.RGBA;
  const rgba = gl.RGBA;

  function supportsRenderTexture(internalFormat: number, format: number, type: number | null): boolean {
    if (type === null) return false;
    const texture = gl!.createTexture();
    if (!texture) return false;
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.NEAREST);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.NEAREST);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
    const framebuffer = gl!.createFramebuffer();
    if (!framebuffer) return false;
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, framebuffer);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, texture, 0);
    const complete = gl!.checkFramebufferStatus(gl!.FRAMEBUFFER) === gl!.FRAMEBUFFER_COMPLETE;
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.deleteFramebuffer(framebuffer);
    gl!.deleteTexture(texture);
    return complete;
  }

  // Probe: half-float → 8-bit fallback → give up (caller uses 2D canvas).
  let internalFormat = rgbaInternal;
  let texType = halfFloatType;
  if (!supportsRenderTexture(internalFormat, rgba, texType)) {
    internalFormat = rgba;
    texType = gl.UNSIGNED_BYTE;
    if (!supportsRenderTexture(internalFormat, rgba, texType)) {
      return null;
    }
  }

  // ---- Shader programs ----
  const copyProgram = createProgram(gl, baseVertexShader, copyShader);
  const clearProgram = createProgram(gl, baseVertexShader, clearShader);
  const splatProgram = createProgram(gl, baseVertexShader, splatShader);
  const dyeSplatProgram = createProgram(gl, baseVertexShader, dyeSplatShader);
  const advectionProgram = createProgram(gl, baseVertexShader, advectionShader);
  const divergenceProgram = createProgram(gl, baseVertexShader, divergenceShader);
  const curlProgram = createProgram(gl, baseVertexShader, curlShader);
  const vorticityProgram = createProgram(gl, baseVertexShader, vorticityShader);
  const pressureProgram = createProgram(gl, baseVertexShader, pressureShader);
  const gradientProgram = createProgram(gl, baseVertexShader, gradientSubtractShader);
  const displayProgram = createProgram(gl, baseVertexShader, displayShader);

  const programs = [
    copyProgram, clearProgram, splatProgram, dyeSplatProgram, advectionProgram,
    divergenceProgram, curlProgram, vorticityProgram, pressureProgram,
    gradientProgram, displayProgram,
  ];
  if (programs.some((program) => program === null)) return null;

  // ---- Fullscreen quad ----
  const buffer = gl.createBuffer();
  if (!buffer) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
    gl.STATIC_DRAW,
  );
  const elementBuffer = gl.createBuffer();
  if (!elementBuffer) return null;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuffer);
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array([0, 1, 2, 0, 2, 3]),
    gl.STATIC_DRAW,
  );
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  // ---- FBO helpers ----
  function createFBO(width: number, height: number, filter: number): FBO {
    const texture = gl!.createTexture()!;
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, filter);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, filter);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, internalFormat, width, height, 0, rgba, texType!, null);

    const framebuffer = gl!.createFramebuffer()!;
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, framebuffer);
    gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, texture, 0);
    gl!.viewport(0, 0, width, height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);

    return {
      texture,
      framebuffer,
      width,
      height,
      texelSizeX: 1 / width,
      texelSizeY: 1 / height,
    };
  }

  function createDoubleFBO(width: number, height: number, filter: number): DoubleFBO {
    let fbo1 = createFBO(width, height, filter);
    let fbo2 = createFBO(width, height, filter);
    return {
      get read() {
        return fbo1;
      },
      get write() {
        return fbo2;
      },
      swap() {
        const temp = fbo1;
        fbo1 = fbo2;
        fbo2 = temp;
      },
    };
  }

  function blit(target: FBO | null): void {
    if (target) {
      gl!.viewport(0, 0, target.width, target.height);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, target.framebuffer);
    } else {
      gl!.viewport(0, 0, gl!.drawingBufferWidth, gl!.drawingBufferHeight);
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    }
    gl!.drawElements(gl!.TRIANGLES, 6, gl!.UNSIGNED_SHORT, 0);
  }

  // ---- Simulation targets ----
  let dye: DoubleFBO;
  let velocity: DoubleFBO;
  let divergence: FBO;
  let curl: FBO;
  let pressure: DoubleFBO;

  function initFramebuffers(): void {
    const simSize = getResolution(gl!, SIM_RESOLUTION);
    const dyeSize = getResolution(gl!, DYE_RESOLUTION);
    const linear = gl!.LINEAR;
    dye = createDoubleFBO(dyeSize.width, dyeSize.height, linear);
    velocity = createDoubleFBO(simSize.width, simSize.height, linear);
    divergence = createFBO(simSize.width, simSize.height, gl!.NEAREST);
    curl = createFBO(simSize.width, simSize.height, gl!.NEAREST);
    pressure = createDoubleFBO(simSize.width, simSize.height, gl!.NEAREST);
  }
  initFramebuffers();

  function useProgram(program: Program): void {
    gl!.useProgram(program.program);
    gl!.uniform2f(
      program.uniforms["texelSize"] ?? null,
      1 / gl!.drawingBufferWidth,
      1 / gl!.drawingBufferHeight,
    );
  }

  // ---- Public API ----

  let turbulence = 0;
  let tint: [number, number, number] = [1, 1, 1];

  function splat(
    x: number,
    y: number,
    dx: number,
    dy: number,
    color: [number, number, number],
    alpha: number,
    radiusScale = 1,
  ): void {
    // Velocity splat (additive force)
    useProgram(splatProgram!);
    gl!.uniform1i(splatProgram!.uniforms["uTarget"] ?? null, 0);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, velocity.read.texture);
    gl!.uniform1f(splatProgram!.uniforms["aspectRatio"] ?? null, canvas.width / Math.max(canvas.height, 1));
    gl!.uniform2f(splatProgram!.uniforms["point"] ?? null, x, y);
    gl!.uniform4f(splatProgram!.uniforms["color"] ?? null, dx, dy, 0, 0);
    gl!.uniform1f(
      splatProgram!.uniforms["radius"] ?? null,
      VELOCITY_SPLAT_RADIUS * radiusScale,
    );
    blit(velocity.write);
    velocity.swap();

    // Dye splat — pigment source-over (straight hue + density). New paint
    // covers old paint so overlapping hues never average into grey.
    useProgram(dyeSplatProgram!);
    gl!.uniform1i(dyeSplatProgram!.uniforms["uTarget"] ?? null, 0);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, dye.read.texture);
    gl!.uniform1f(dyeSplatProgram!.uniforms["aspectRatio"] ?? null, canvas.width / Math.max(canvas.height, 1));
    gl!.uniform2f(dyeSplatProgram!.uniforms["point"] ?? null, x, y);
    gl!.uniform3f(
      dyeSplatProgram!.uniforms["color"] ?? null,
      color[0],
      color[1],
      color[2],
    );
    gl!.uniform1f(dyeSplatProgram!.uniforms["density"] ?? null, alpha);
    gl!.uniform1f(
      dyeSplatProgram!.uniforms["radius"] ?? null,
      DYE_SPLAT_RADIUS * radiusScale,
    );
    blit(dye.write);
    dye.swap();
  }

  function setTurbulence(value: number): void {
    turbulence = Math.max(0, Math.min(value, 1.2));
  }

  function setTint(color: [number, number, number]): void {
    tint = color;
  }

  function step(dt: number): void {
    gl!.disable(gl!.BLEND);

    useProgram(curlProgram!);
    gl!.uniform2f(curlProgram!.uniforms["texelSize"] ?? null, velocity.read.texelSizeX, velocity.read.texelSizeY);
    gl!.uniform1i(curlProgram!.uniforms["uVelocity"] ?? null, 0);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, velocity.read.texture);
    blit(curl);

    useProgram(vorticityProgram!);
    gl!.uniform2f(vorticityProgram!.uniforms["texelSize"] ?? null, velocity.read.texelSizeX, velocity.read.texelSizeY);
    gl!.uniform1i(vorticityProgram!.uniforms["uVelocity"] ?? null, 0);
    gl!.uniform1i(vorticityProgram!.uniforms["uCurl"] ?? null, 1);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, velocity.read.texture);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, curl.texture);
    gl!.uniform1f(
      vorticityProgram!.uniforms["curl"] ?? null,
      CURL_STRENGTH * (1 + turbulence),
    );
    gl!.uniform1f(vorticityProgram!.uniforms["dt"] ?? null, dt);
    blit(velocity.write);
    velocity.swap();

    useProgram(divergenceProgram!);
    gl!.uniform2f(divergenceProgram!.uniforms["texelSize"] ?? null, velocity.read.texelSizeX, velocity.read.texelSizeY);
    gl!.uniform1i(divergenceProgram!.uniforms["uVelocity"] ?? null, 0);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, velocity.read.texture);
    blit(divergence);

    useProgram(clearProgram!);
    gl!.uniform1i(clearProgram!.uniforms["uTexture"] ?? null, 0);
    gl!.uniform1f(clearProgram!.uniforms["value"] ?? null, PRESSURE_DECAY);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, pressure.read.texture);
    blit(pressure.write);
    pressure.swap();

    useProgram(pressureProgram!);
    gl!.uniform2f(pressureProgram!.uniforms["texelSize"] ?? null, velocity.read.texelSizeX, velocity.read.texelSizeY);
    gl!.uniform1i(pressureProgram!.uniforms["uDivergence"] ?? null, 0);
    gl!.uniform1i(pressureProgram!.uniforms["uPressure"] ?? null, 1);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, divergence.texture);
    for (let i = 0; i < PRESSURE_ITERATIONS; i += 1) {
      gl!.activeTexture(gl!.TEXTURE1);
      gl!.bindTexture(gl!.TEXTURE_2D, pressure.read.texture);
      blit(pressure.write);
      pressure.swap();
    }

    useProgram(gradientProgram!);
    gl!.uniform2f(gradientProgram!.uniforms["texelSize"] ?? null, velocity.read.texelSizeX, velocity.read.texelSizeY);
    gl!.uniform1i(gradientProgram!.uniforms["uPressure"] ?? null, 0);
    gl!.uniform1i(gradientProgram!.uniforms["uVelocity"] ?? null, 1);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, pressure.read.texture);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, velocity.read.texture);
    blit(velocity.write);
    velocity.swap();

    useProgram(advectionProgram!);
    gl!.uniform2f(advectionProgram!.uniforms["texelSize"] ?? null, velocity.read.texelSizeX, velocity.read.texelSizeY);
    gl!.uniform1i(advectionProgram!.uniforms["uVelocity"] ?? null, 0);
    gl!.uniform1i(advectionProgram!.uniforms["uSource"] ?? null, 1);
    gl!.uniform1f(advectionProgram!.uniforms["dt"] ?? null, dt);
    gl!.uniform1f(advectionProgram!.uniforms["dissipation"] ?? null, VELOCITY_DISSIPATION);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, velocity.read.texture);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, velocity.read.texture);
    blit(velocity.write);
    velocity.swap();

    gl!.uniform1f(advectionProgram!.uniforms["dissipation"] ?? null, DYE_DISSIPATION);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, velocity.read.texture);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, dye.read.texture);
    blit(dye.write);
    dye.swap();
  }

  function render(): void {
    gl!.disable(gl!.BLEND);
    gl!.viewport(0, 0, gl!.drawingBufferWidth, gl!.drawingBufferHeight);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    useProgram(displayProgram!);
    gl!.uniform1i(displayProgram!.uniforms["uTexture"] ?? null, 0);
    gl!.uniform3f(
      displayProgram!.uniforms["uBg"] ?? null,
      tint[0],
      tint[1],
      tint[2],
    );
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, dye.read.texture);
    blit(null);
  }

  function resize(): void {
    canvas.width = Math.floor(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    canvas.height = Math.floor(canvas.clientHeight * Math.min(window.devicePixelRatio || 1, 2));
    initFramebuffers();
  }

  function dispose(): void {
    gl!.getExtension("WEBGL_lose_context")?.loseContext();
  }

  return { splat, setTurbulence, setTint, step, render, resize, dispose };
}
