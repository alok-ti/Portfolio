/**
 * Canvas 2D fluid-look fallback — soft drifting colour blobs with the
 * same pastel palette, fading back to pure white. Used when WebGL is
 * unavailable; keeps the experience graceful instead of dead.
 */

export interface Fallback2D {
  splat: (
    x: number,
    y: number,
    dx: number,
    dy: number,
    color: [number, number, number],
    alpha: number,
    radiusScale?: number,
  ) => void;
  setTurbulence: (value: number) => void;
  setTint: (color: [number, number, number]) => void;
  step: (dt: number) => void;
  render: () => void;
  resize: () => void;
  dispose: () => void;
}

interface Blob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: [number, number, number];
  alpha: number;
}

const MAX_BLOBS = 48;

export function create2DFallback(canvas: HTMLCanvasElement): Fallback2D | null {
  const context = canvas.getContext("2d");
  if (!context) return null;

  const blobs: Blob[] = [];
  let tint: [number, number, number] = [1, 1, 1];

  function resize(): void {
    canvas.width = Math.floor(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
    canvas.height = Math.floor(canvas.clientHeight * Math.min(window.devicePixelRatio || 1, 2));
    context!.fillStyle = "#ffffff";
    context!.fillRect(0, 0, canvas.width, canvas.height);
  }
  resize();

  return {
    splat(x, y, dx, dy, color, alpha, radiusScale = 1) {
      if (blobs.length >= MAX_BLOBS) blobs.shift();
      blobs.push({
        x: x * canvas.width,
        y: (1 - y) * canvas.height,
        vx: dx * canvas.width * 0.02,
        vy: -dy * canvas.height * 0.02,
        radius: Math.min(canvas.width, canvas.height) * 0.06 * radiusScale,
        color,
        alpha: alpha * 0.9,
      });
    },
    setTurbulence() {
      // 2D fallback has no solver — velocity drift is already decorative.
    },
    setTint(color) {
      tint = color;
    },
    step(dt) {
      for (const blob of blobs) {
        blob.x += blob.vx * dt;
        blob.y += blob.vy * dt;
        blob.vx *= 0.985;
        blob.vy *= 0.985;
        blob.radius *= 1 + 0.25 * dt;
        blob.alpha *= Math.exp(-0.95 * dt);
      }
      while (blobs.length > 0 && (blobs[0]?.alpha ?? 0) < 0.01) blobs.shift();
    },
    render() {
      // Fade toward the canvas tint, then paint soft radial blobs (alpha compositing).
      const [tr, tg, tb] = tint;
      const tintRgb = `${Math.round(tr * 255)}, ${Math.round(tg * 255)}, ${Math.round(tb * 255)}`;
      context!.globalCompositeOperation = "source-over";
      context!.fillStyle = `rgba(${tintRgb}, 0.12)`;
      context!.fillRect(0, 0, canvas.width, canvas.height);
      for (const blob of blobs) {
        const gradient = context!.createRadialGradient(
          blob.x, blob.y, 0,
          blob.x, blob.y, blob.radius,
        );
        const [r, g, b] = blob.color;
        const rgb = `${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}`;
        gradient.addColorStop(0, `rgba(${rgb}, ${blob.alpha})`);
        gradient.addColorStop(1, `rgba(${rgb}, 0)`);
        context!.fillStyle = gradient;
        context!.fillRect(
          blob.x - blob.radius,
          blob.y - blob.radius,
          blob.radius * 2,
          blob.radius * 2,
        );
      }
    },
    resize,
    dispose() {
      blobs.length = 0;
    },
  };
}
