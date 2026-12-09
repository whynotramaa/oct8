import React, { useMemo } from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { inkPaths, type Nib } from "../core/ink";
import { useBoil } from "../core/boil";
import { useLook } from "../look";

export type Pts = Array<[number, number]>;

export type InkProps = {
  /** 0..1 write-on */
  progress?: number;
  color?: string;
  nib?: Nib;
  weight?: number;
  wobble?: number;
  seed?: string;
  still?: boolean;
  opacity?: number;
  blend?: React.CSSProperties["mixBlendMode"];
};

/** Renders centre-line strokes (frame pixel coordinates) as boiling ink. */
export const InkStrokes: React.FC<InkProps & { strokes: Pts[] }> = ({ strokes, progress = 1, color, nib, weight = 1, wobble = 1.2, seed = "ink", still, opacity = 1, blend }) => {
  const look = useLook();
  const boil = useBoil({ still });
  const { width, height } = useVideoConfig();
  const paths = useMemo(
    () => inkPaths(strokes, { nib: nib ?? look.nib, weight, wobble, seed, boil, progress }),
    [strokes, nib, look.nib, weight, wobble, seed, boil, progress]
  );
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: blend }}>
      <svg width={width} height={height} style={{ overflow: "visible" }}>
        <g fill={color ?? look.palette.ink} opacity={opacity}>
          {paths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- geometry helpers (pixel space) ----------

function quad(a: [number, number], c: [number, number], b: [number, number], n = 40): Pts {
  const out: Pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]);
  }
  return out;
}

/** Arrow from -> to. `bend` curves it (fraction of length, sign = side). `loop` adds a flourish. */
export function arrowStrokes(from: [number, number], to: [number, number], opts: { bend?: number; head?: number; loop?: boolean } = {}): Pts[] {
  const bend = opts.bend ?? 0.25;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const ctrl: [number, number] = [(from[0] + to[0]) / 2 + nx * len * bend, (from[1] + to[1]) / 2 + ny * len * bend];
  let shaft = quad(from, ctrl, to, 48);
  if (opts.loop) {
    // a hand flourish: a small loop a third of the way along
    const k = Math.floor(shaft.length * 0.32);
    const [lx, ly] = shaft[k];
    const r = len * 0.07;
    const tx = shaft[k + 1][0] - shaft[k - 1][0];
    const ty = shaft[k + 1][1] - shaft[k - 1][1];
    const ang = Math.atan2(ty, tx);
    const loopPts: Pts = [];
    for (let i = 0; i <= 24; i++) {
      const a = ang - Math.PI / 2 - (i / 24) * Math.PI * 2;
      loopPts.push([lx + Math.cos(ang) * r * 0.2 + Math.cos(a) * r + nx * r * (bend >= 0 ? 1 : -1), ly + Math.sin(ang) * r * 0.2 + Math.sin(a) * r + ny * r * (bend >= 0 ? 1 : -1)]);
    }
    shaft = [...shaft.slice(0, k), ...loopPts, ...shaft.slice(k)];
  }
  const n = shaft.length;
  const tip = shaft[n - 1];
  const prev = shaft[n - 6];
  const a = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  const h = opts.head ?? Math.min(34, len * 0.16);
  const spread = 0.5;
  const left: Pts = [
    [tip[0] - Math.cos(a - spread) * h, tip[1] - Math.sin(a - spread) * h],
    tip,
  ];
  const right: Pts = [tip, [tip[0] - Math.cos(a + spread) * h * 0.95, tip[1] - Math.sin(a + spread) * h * 0.95]];
  return [shaft, left, right];
}

export function underlineStrokes(x: number, y: number, w: number, style: "straight" | "wave" | "double" | "scribble" = "straight"): Pts[] {
  const n = 40;
  const line = (yy: number, amp = 0, freq = 0, slope = -0.012): Pts =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [x + w * t, yy + Math.sin(t * Math.PI * freq) * amp + w * slope * t];
    });
  switch (style) {
    case "wave":
      return [line(y, 7, 7)];
    case "double":
      return [line(y, 0, 0, -0.01), line(y + 14, 0, 0, -0.018).map(([px, py]) => [px + w * 0.04, py] as [number, number])];
    case "scribble": {
      const pts: Pts = [];
      const passes = 3;
      for (let p = 0; p < passes; p++) {
        for (let i = 0; i <= n; i++) {
          const t = p % 2 === 0 ? i / n : 1 - i / n;
          pts.push([x + w * t, y + p * 5 + Math.sin(t * 20) * 1.5]);
        }
      }
      return [pts];
    }
    default:
      return [line(y)];
  }
}

export function ellipseStrokes(cx: number, cy: number, rx: number, ry: number, turns = 1.15, start = -150): Pts[] {
  const n = Math.round(64 * turns);
  const pts: Pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = ((start + 360 * turns * t) * Math.PI) / 180;
    const grow = 1 + 0.07 * t;
    pts.push([cx + Math.cos(a) * rx * grow, cy + Math.sin(a) * ry * grow]);
  }
  return [pts];
}

// ---------- components ----------

export const HandArrow: React.FC<InkProps & { from: [number, number]; to: [number, number]; bend?: number; head?: number; loop?: boolean }> = ({ from, to, bend, head, loop, ...ink }) => {
  const strokes = useMemo(() => arrowStrokes(from, to, { bend, head, loop }), [from[0], from[1], to[0], to[1], bend, head, loop]);
  return <InkStrokes strokes={strokes} {...ink} seed={ink.seed ?? `arrow${from}${to}`} />;
};

export const Underline: React.FC<InkProps & { x: number; y: number; width: number; variant?: "straight" | "wave" | "double" | "scribble" }> = ({ x, y, width, variant, ...ink }) => {
  const strokes = useMemo(() => underlineStrokes(x, y, width, variant), [x, y, width, variant]);
  return <InkStrokes strokes={strokes} {...ink} seed={ink.seed ?? `ul${x}${y}`} />;
};

export const CircleMark: React.FC<InkProps & { cx: number; cy: number; rx: number; ry?: number; turns?: number }> = ({ cx, cy, rx, ry, turns, ...ink }) => {
  const strokes = useMemo(() => ellipseStrokes(cx, cy, rx, ry ?? rx * 0.6, turns), [cx, cy, rx, ry, turns]);
  return <InkStrokes strokes={strokes} {...ink} seed={ink.seed ?? `circ${cx}${cy}`} />;
};

/** The double-line "=" from the collage references: two quick parallel strokes. */
export const EqualsMark: React.FC<InkProps & { x: number; y: number; width?: number; gap?: number }> = ({ x, y, width = 60, gap = 16, ...ink }) => {
  const strokes = useMemo<Pts[]>(
    () => [
      [
        [x, y],
        [x + width, y - 2],
      ],
      [
        [x + 4, y + gap],
        [x + width + 3, y + gap - 1],
      ],
    ],
    [x, y, width, gap]
  );
  return <InkStrokes strokes={strokes} {...ink} seed={ink.seed ?? `eq${x}${y}`} />;
};

/** Highlighter swipe behind text. Height = marker width. Multiply on paper, screen on dark. */
export const Highlighter: React.FC<InkProps & { x: number; y: number; width: number; height: number }> = ({ x, y, width, height, progress = 1, color, still, seed }) => {
  const look = useLook();
  const boil = useBoil({ still, step: 6 });
  const { width: W, height: H } = useVideoConfig();
  const d = useMemo(() => {
    const p = Math.max(0, Math.min(1, progress));
    if (p <= 0) return "";
    const tilt = -height * 0.06;
    const n = 30;
    const top: Pts = [];
    const bot: Pts = [];
    const j = (i: number, k: number) => Math.sin(i * 1.7 + boil * 2.3 + k) * 1.6;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * p;
      top.push([x + width * t, y + tilt * t + j(i, 0)]);
      bot.push([x + width * t + 4, y + height + tilt * t + j(i, 3)]);
    }
    // chisel ends: slanted cut where the marker started and where it is now
    const pts = [...top, ...bot.reverse()];
    return `M${pts.map((pt) => pt.join(",")).join(" L")} Z`;
  }, [x, y, width, height, progress, boil]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: look.palette.mode === "dark" ? "normal" : "multiply" }}>
      <svg width={W} height={H}>
        <path d={d} fill={color ?? look.palette.highlight} opacity={0.92} filter="url(#ink-bleed)" />
      </svg>
    </AbsoluteFill>
  );
};
