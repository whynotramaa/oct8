import { getStroke } from "perfect-freehand";
import { svgPathProperties } from "svg-path-properties";
import { rng, seedOf } from "./random";

// The ink engine. Takes centre-line paths and turns them into filled outlines that look
// like a pen moved along them: variable width, tapered ends, and a hand that never draws
// the same line twice.

export type InkPoint = [number, number, number]; // x, y, pressure
export type Stroke = InkPoint[];

export type Nib = "fineliner" | "pen" | "marker" | "brush" | "chalk";

/** Nib presets on a 100-unit grid. `size` is the nib diameter. */
export const NIBS: Record<Nib, { size: number; thinning: number; smoothing: number; streamline: number; taperStart: number; taperEnd: number }> = {
  fineliner: { size: 4.2, thinning: 0.15, smoothing: 0.6, streamline: 0.35, taperStart: 2, taperEnd: 2 },
  pen: { size: 5.6, thinning: 0.45, smoothing: 0.6, streamline: 0.4, taperStart: 8, taperEnd: 10 },
  marker: { size: 8, thinning: 0.12, smoothing: 0.55, streamline: 0.35, taperStart: 0, taperEnd: 0 },
  brush: { size: 9, thinning: 0.7, smoothing: 0.62, streamline: 0.45, taperStart: 16, taperEnd: 24 },
  chalk: { size: 6.5, thinning: 0.25, smoothing: 0.4, streamline: 0.3, taperStart: 4, taperEnd: 4 },
};

const sampleCache = new Map<string, Array<[number, number]>>();

/** Evenly sample a path's centre-line. Cached: icons are sampled once per session. */
export function samplePath(d: string, spacing = 1.6): Array<[number, number]> {
  const key = `${spacing}:${d}`;
  const hit = sampleCache.get(key);
  if (hit) return hit;
  const props = new svgPathProperties(d);
  const len = props.getTotalLength();
  const n = Math.max(2, Math.ceil(len / spacing));
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= n; i++) {
    const p = props.getPointAtLength((len * i) / n);
    pts.push([p.x, p.y]);
  }
  sampleCache.set(key, pts);
  return pts;
}

/** Resample a polyline to exactly n points (needed so two shapes can morph). */
export function resample(pts: Array<[number, number]>, n: number): Array<[number, number]> {
  if (pts.length === 0) return Array.from({ length: n }, () => [50, 50]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const total = cum[cum.length - 1] || 1;
  const out: Array<[number, number]> = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const t = (total * i) / (n - 1);
    while (j < cum.length - 2 && cum[j + 1] < t) j++;
    const seg = cum[j + 1] - cum[j] || 1;
    const u = Math.min(1, Math.max(0, (t - cum[j]) / seg));
    out.push([pts[j][0] + (pts[j + 1]?.[0] - pts[j][0] || 0) * u, pts[j][1] + (pts[j + 1]?.[1] - pts[j][1] || 0) * u]);
  }
  return out;
}

export function polylineLength(pts: Array<[number, number]>): number {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
}

/**
 * Hand tremor. Each stroke gets a small whole-stroke shift (the hand landed in a
 * slightly different place) plus a low-frequency wave along its length (the line
 * drifts). High-frequency noise is avoided on purpose: it reads as vibration, not hand.
 */
export function jitter(pts: Array<[number, number]>, seed: number, amount = 1): Array<[number, number]> {
  if (amount === 0) return pts;
  const r = rng(seed);
  const shiftX = (r() * 2 - 1) * 0.9 * amount;
  const shiftY = (r() * 2 - 1) * 0.9 * amount;
  const f1 = 0.06 + r() * 0.05;
  const f2 = 0.15 + r() * 0.1;
  const p1 = r() * Math.PI * 2;
  const p2 = r() * Math.PI * 2;
  const a1 = (0.55 + r() * 0.5) * amount;
  const a2 = (0.2 + r() * 0.25) * amount;
  let s = 0;
  return pts.map((p, i) => {
    if (i > 0) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    const n1 = Math.sin(s * f1 + p1) * a1 + Math.sin(s * f2 + p2) * a2;
    const n2 = Math.cos(s * f1 * 0.9 + p2) * a1 + Math.cos(s * f2 * 1.1 + p1) * a2;
    return [p[0] + shiftX + n1, p[1] + shiftY + n2];
  });
}

/**
 * Pressure profile of a real pen stroke: lands light, presses through the middle,
 * lifts off. A little seeded variation keeps two strokes from matching.
 */
export function withPressure(pts: Array<[number, number]>, seed: number): Stroke {
  const r = rng(seed);
  const peak = 0.62 + r() * 0.18;
  const n = pts.length;
  return pts.map(([x, y], i) => {
    const t = n <= 1 ? 1 : i / (n - 1);
    const land = Math.min(1, t / 0.12);
    const lift = Math.min(1, (1 - t) / 0.18);
    const swell = 0.85 + 0.15 * Math.sin(t * Math.PI);
    return [x, y, Math.max(0.18, peak * Math.min(land, lift) * swell + 0.15)];
  });
}

/** Cut a set of strokes to `progress` (0..1) of their combined length, in drawing order. */
export function truncate(strokes: Array<Array<[number, number]>>, progress: number): Array<Array<[number, number]>> {
  if (progress >= 1) return strokes;
  if (progress <= 0) return [];
  const lengths = strokes.map(polylineLength);
  // short strokes (dots, ticks) still need time to draw; give each a floor
  const weights = lengths.map((l) => Math.max(l, 14));
  const total = weights.reduce((a, b) => a + b, 0);
  let budget = total * progress;
  const out: Array<Array<[number, number]>> = [];
  for (let i = 0; i < strokes.length; i++) {
    if (budget <= 0) break;
    if (budget >= weights[i]) {
      out.push(strokes[i]);
      budget -= weights[i];
    } else {
      const frac = budget / weights[i];
      const k = Math.max(2, Math.ceil(strokes[i].length * frac));
      out.push(strokes[i].slice(0, k));
      budget = 0;
    }
  }
  return out;
}

/** Where the pen tip is at `progress`, for drawing a nib or cursor that follows the ink. */
export function penTip(strokes: Array<Array<[number, number]>>, progress: number): [number, number] | null {
  const cut = truncate(strokes, progress);
  const last = cut[cut.length - 1];
  return last ? last[last.length - 1] : null;
}

const avg = (a: number, b: number) => (a + b) / 2;

/** perfect-freehand outline -> SVG path data (quadratic smoothing between outline points). */
export function outlineToPath(points: number[][]): string {
  const len = points.length;
  if (len < 4) return "";
  let a = points[0];
  let b = points[1];
  const c = points[2];
  let d = `M${a[0].toFixed(2)},${a[1].toFixed(2)} Q${b[0].toFixed(2)},${b[1].toFixed(2)} ${avg(b[0], c[0]).toFixed(2)},${avg(b[1], c[1]).toFixed(2)} T`;
  for (let i = 2, max = len - 1; i < max; i++) {
    a = points[i];
    b = points[i + 1];
    d += `${avg(a[0], b[0]).toFixed(2)},${avg(a[1], b[1]).toFixed(2)} `;
  }
  return d + "Z";
}

export type InkOptions = {
  nib?: Nib;
  /** multiplies the nib size */
  weight?: number;
  /** boil index from useBoil(); changes the hand-drawn jitter */
  boil?: number;
  /** stable identity so different drawings boil differently */
  seed?: string | number;
  /** tremor amount; 0 = perfect vector */
  wobble?: number;
  /** 0..1 write-on progress */
  progress?: number;
};

/** Centre-lines in, SVG path data (one per stroke) out. */
export function inkPaths(strokes: Array<Array<[number, number]>>, opts: InkOptions = {}): string[] {
  const nib = NIBS[opts.nib ?? "pen"];
  const weight = opts.weight ?? 1;
  const boil = opts.boil ?? 0;
  const wobble = opts.wobble ?? 1;
  const base = opts.seed ?? "ink";
  const jittered = strokes.map((s, i) => jitter(s, seedOf(base, i, boil), wobble));
  const visible = truncate(jittered, opts.progress ?? 1);
  return visible
    .map((pts, i) => {
      const complete = pts.length === jittered[i].length;
      const stroke = getStroke(withPressure(pts, seedOf(base, "p", i)), {
        size: nib.size * weight,
        thinning: nib.thinning,
        smoothing: nib.smoothing,
        streamline: nib.streamline,
        simulatePressure: false,
        start: { taper: nib.taperStart * weight, cap: true },
        // a stroke still being written has a round wet tip, not a taper
        end: { taper: complete ? nib.taperEnd * weight : 0, cap: true },
        last: complete,
      });
      return outlineToPath(stroke);
    })
    .filter(Boolean);
}
