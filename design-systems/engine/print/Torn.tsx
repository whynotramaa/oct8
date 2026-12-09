import React, { useMemo } from "react";
import { rng, seedOf } from "../core/random";

// Torn paper. A torn edge has two scales of irregularity: the slow wander of the tear
// and the fine fibres. And coloured paper tears to show its white core along the edge,
// which is the detail that makes it read as paper rather than a jagged vector.

type Pt = [number, number];

function tornEdge(a: Pt, b: Pt, r: () => number, rough: number, step: number, core: number): { outer: Pt[]; inner: Pt[] } {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(2, Math.round(len / step));
  // inward normal (polygon is clockwise in screen space)
  const nx = -(b[1] - a[1]) / len;
  const ny = (b[0] - a[0]) / len;
  const outer: Pt[] = [];
  const inner: Pt[] = [];
  let wander = 0;
  let band = core;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    wander += (r() - 0.5) * rough * 0.55;
    wander *= 0.9;
    const fibre = (r() - 0.5) * rough * 0.18;
    // the white core band varies in width along the tear, sometimes vanishing
    band += (r() - 0.5) * core * 0.9;
    band = Math.max(0, Math.min(core * 2.4, band * 0.92 + core * 0.08));
    const bx = a[0] + (b[0] - a[0]) * t;
    const by = a[1] + (b[1] - a[1]) * t;
    const o = wander + fibre;
    outer.push([bx + nx * o, by + ny * o]);
    inner.push([bx + nx * (o + band), by + ny * (o + band)]);
  }
  return { outer, inner };
}

/** Outer (paper core) and inner (coloured face) polygons for a torn rectangle. */
export function tornRectPair(
  w: number,
  h: number,
  opts: { seed?: string | number; rough?: number; step?: number; core?: number; edges?: { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean } } = {}
): { outer: Pt[]; inner: Pt[] } {
  const r = rng(seedOf(opts.seed ?? "torn"));
  const rough = opts.rough ?? 9;
  const step = opts.step ?? 5;
  const core = opts.core ?? 4;
  const e = { top: true, right: true, bottom: true, left: true, ...opts.edges };
  const corners: Pt[] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const flags = [e.top, e.right, e.bottom, e.left];
  const outer: Pt[] = [];
  const inner: Pt[] = [];
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    if (flags[i]) {
      const t = tornEdge(a, b, r, rough, step, core);
      outer.push(...t.outer);
      inner.push(...t.inner);
    } else {
      outer.push(a);
      inner.push(a);
    }
  }
  return { outer, inner };
}

export function tornRect(w: number, h: number, opts: Parameters<typeof tornRectPair>[2] = {}): Pt[] {
  return tornRectPair(w, h, opts).outer;
}

/** Irregular blob for torn colour shapes behind a subject. */
export function tornBlob(cx: number, cy: number, rx: number, ry: number, seed: string | number, rough = 10): Pt[] {
  const r = rng(seedOf(seed, "blob"));
  const n = Math.round((rx + ry) / 3.2);
  const pts: Pt[] = [];
  let wander = 0;
  const lobes = 2 + Math.floor(r() * 3);
  const phase = r() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    wander += (r() - 0.5) * rough * 0.5;
    wander *= 0.85;
    const shape = 1 + 0.12 * Math.sin(a * lobes + phase);
    const fibre = (r() - 0.5) * rough * 0.2;
    pts.push([cx + Math.cos(a) * (rx * shape + wander + fibre), cy + Math.sin(a) * (ry * shape + wander + fibre)]);
  }
  return pts;
}

const toD = (pts: Pt[]) => `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")} Z`;

export const TornPaper: React.FC<{
  width: number;
  height: number;
  color: string;
  core?: string; // the white fibre edge
  seed?: string | number;
  rough?: number;
  edges?: { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean };
  shadow?: boolean;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ width, height, color, core = "#FBFAF5", seed = "paper", rough = 9, edges, shadow = true, style, children }) => {
  const pair = useMemo(() => tornRectPair(width, height, { seed, rough, edges }), [width, height, seed, rough, edges]);
  const pad = rough * 3;
  return (
    <div style={{ position: "relative", width, height, ...style }}>
      <svg
        width={width + pad * 2}
        height={height + pad * 2}
        viewBox={`${-pad} ${-pad} ${width + pad * 2} ${height + pad * 2}`}
        style={{ position: "absolute", left: -pad, top: -pad, overflow: "visible" }}
      >
        <path d={toD(pair.outer)} fill={core} filter={shadow ? "url(#shadow-soft)" : undefined} />
        <path d={toD(pair.inner)} fill={color} />
      </svg>
      <div style={{ position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
};

export const TornBlob: React.FC<{ cx: number; cy: number; rx: number; ry: number; color: string; core?: string; seed: string | number; rough?: number; scale?: number }> = ({
  cx,
  cy,
  rx,
  ry,
  color,
  core = "#FBFAF5",
  seed,
  rough = 10,
  scale = 1,
}) => {
  const outer = useMemo(() => tornBlob(cx, cy, rx, ry, seed, rough), [cx, cy, rx, ry, seed, rough]);
  const inner = useMemo(() => tornBlob(cx, cy, rx - 4, ry - 4, seed, rough), [cx, cy, rx, ry, seed, rough]);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
      <path d={toD(outer)} fill={core} />
      <path d={toD(inner)} fill={color} />
    </g>
  );
};

export { toD as pointsToPath };
