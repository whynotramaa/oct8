import React, { useMemo } from "react";
import { rng, seedOf } from "../core/random";

// Flat cut-paper props. These stand in for the photo cut-outs and silhouettes in the
// reference boards until real footage/photos are dropped in (see <PrintImage/>).
// Every prop is drawn in its own coordinate box and scaled by the caller.

type Tone = { ink: string; paper: string; shade?: string; id?: string };

/** Isotype pictogram person (Neurath/Arntz style). Box 20x44. */
export const Pictogram: React.FC<{ x?: number; y?: number; h?: number; color: string }> = ({ x = 0, y = 0, h = 44, color }) => {
  const s = h / 44;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <circle cx={10} cy={4.6} r={4.4} />
      <path d="M3.2,11 H16.8 Q19,11 19,13.4 V27 H16.2 V44 H11.2 V30 H8.8 V44 H3.8 V27 H1 V13.4 Q1,11 3.2,11 Z" />
    </g>
  );
};

/** Classical bank facade, halftone-shaded like a newspaper photo. Box 400x320. */
export const Bank: React.FC<Tone & { label?: string }> = ({ ink, paper, id = "bank", label = "BANK" }) => {
  const cols = [70, 130, 190, 250, 310];
  return (
    <g>
      <defs>
        <pattern id={`${id}-ht`} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx={3.5} cy={3.5} r={1.7} fill={ink} />
        </pattern>
        <pattern id={`${id}-ht2`} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <circle cx={3.5} cy={3.5} r={2.6} fill={ink} />
        </pattern>
      </defs>
      {/* pediment */}
      <path d="M20,96 L200,18 L380,96 Z" fill={paper} stroke={ink} strokeWidth={4} />
      <path d="M60,90 L200,32 L340,90 Z" fill={`url(#${id}-ht)`} />
      <rect x={140} y={64} width={120} height={22} fill={paper} />
      <text x={200} y={83} textAnchor="middle" fontFamily='"Oswald", sans-serif' fontSize={22} fill={ink} letterSpacing={4}>
        {label}
      </text>
      <rect x={24} y={96} width={352} height={22} fill={paper} stroke={ink} strokeWidth={4} />
      <rect x={24} y={110} width={352} height={8} fill={`url(#${id}-ht2)`} />
      {/* inner wall in shadow */}
      <rect x={44} y={118} width={312} height={160} fill={`url(#${id}-ht2)`} />
      {cols.map((cx) => (
        <g key={cx}>
          <rect x={cx - 17} y={118} width={34} height={160} fill={paper} stroke={ink} strokeWidth={3} />
          <rect x={cx + 3} y={118} width={14} height={160} fill={`url(#${id}-ht)`} />
          <rect x={cx - 22} y={118} width={44} height={9} fill={paper} stroke={ink} strokeWidth={3} />
          <rect x={cx - 22} y={270} width={44} height={9} fill={paper} stroke={ink} strokeWidth={3} />
        </g>
      ))}
      {/* steps */}
      <rect x={16} y={279} width={368} height={14} fill={paper} stroke={ink} strokeWidth={3} />
      <rect x={8} y={293} width={384} height={14} fill={paper} stroke={ink} strokeWidth={3} />
      <rect x={8} y={300} width={384} height={7} fill={`url(#${id}-ht)`} />
    </g>
  );
};

/** Stack of banknotes with a paper band. Box 360x260. */
export const CashStack: React.FC<Tone & { band?: string; count?: number }> = ({ ink, paper, band = "#3FA97C", count = 7, id = "cash" }) => (
  <g>
    <defs>
      <pattern id={`${id}-ht`} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <circle cx={3} cy={3} r={1.4} fill={ink} />
      </pattern>
    </defs>
    {Array.from({ length: count }).map((_, i) => {
      const y = 200 - i * 22;
      const dx = (i % 2 ? 6 : -4) + i * 1.5;
      return (
        <g key={i} transform={`translate(${dx} ${y}) skewX(-18)`}>
          <rect x={60} y={0} width={260} height={30} fill={paper} stroke={ink} strokeWidth={3} />
          <rect x={60} y={20} width={260} height={10} fill={`url(#${id}-ht)`} />
          <rect x={160} y={-2} width={46} height={34} fill={band} stroke={ink} strokeWidth={2} />
        </g>
      );
    })}
  </g>
);

/** Factory with chimney smoke, flat. Box 300x220. */
export const Factory: React.FC<Tone> = ({ ink, paper, shade }) => (
  <g>
    <path d="M0,220 V120 L60,150 V120 L120,150 V120 L180,150 V40 H214 V150 H300 V220 Z" fill={ink} />
    <rect x={226} y={70} width={26} height={80} fill={ink} />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={20 + i * 52} y={175} width={22} height={18} fill={shade ?? paper} />
    ))}
    <path d="M196,34 C190,18 206,8 220,14 C232,0 256,6 254,20 C270,22 270,40 254,42" fill="none" stroke={ink} strokeWidth={5} opacity={0.5} />
  </g>
);

/** Office tower with lit windows. Box 160x400. */
export const Tower: React.FC<Tone & { seed?: string }> = ({ ink, paper, seed = "tower" }) => {
  const r = rng(seedOf(seed));
  const wins: Array<[number, number, boolean]> = [];
  for (let row = 0; row < 16; row++) for (let col = 0; col < 5; col++) wins.push([16 + col * 27, 30 + row * 22, r() > 0.35]);
  return (
    <g>
      <rect x={0} y={10} width={160} height={390} fill={ink} />
      <rect x={60} y={0} width={40} height={12} fill={ink} />
      {wins.map(([x, y, lit], i) => (
        <rect key={i} x={x} y={y} width={16} height={12} fill={lit ? paper : "none"} opacity={0.85} />
      ))}
    </g>
  );
};

/** Walking figure in silhouette, carrying a bag. Box 40x110. */
export const Walker: React.FC<{ color: string; x?: number; y?: number; h?: number; phase?: number }> = ({ color, x = 0, y = 0, h = 110, phase = 0 }) => {
  const s = h / 110;
  const swing = Math.sin(phase) * 7;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={color}>
      <ellipse cx={20} cy={9} rx={7.5} ry={8.5} />
      <path d="M9,21 Q20,16 31,21 L33,58 L27,58 L26,66 L14,66 L13,58 L7,58 Z" />
      <path d={`M14,64 L${12 - swing},108 L${18 - swing},108 L20,70 L${22 + swing},108 L${28 + swing},108 L26,64 Z`} />
      <rect x={30} y={50} width={10} height={16} rx={2} />
    </g>
  );
};

/**
 * Seated figure, head and shoulders, in flat posterised tones: a lit crescent on one
 * side, a shadow crescent on the other, like a frame from a cut-paper documentary.
 * Box 220x260.
 */
export const SeatedFigure: React.FC<{ base: string; lit: string; shadow: string; flip?: boolean; lean?: number; seed?: string }> = ({ base, lit, shadow, flip, lean = 0, seed = "fig" }) => {
  const r = useMemo(() => rng(seedOf(seed)), [seed]);
  const hw = 25 + r() * 5;
  const hh = hw * 1.28;
  const shoulder = 104 + r() * 14;
  const hx = 110 + (r() - 0.5) * 8;
  const hy = 96;
  const id = `fig-${seed}`;
  return (
    <g transform={`${flip ? "translate(220 0) scale(-1 1)" : ""} rotate(${lean} 110 260)`}>
      <defs>
        <clipPath id={`${id}-head`}>
          <ellipse cx={hx} cy={hy} rx={hw} ry={hh} />
        </clipPath>
        <clipPath id={`${id}-body`}>
          <path d={`M${110 - shoulder},262 C${110 - shoulder},196 ${110 - shoulder * 0.82},160 110,152 C${110 + shoulder * 0.82},160 ${110 + shoulder},196 ${110 + shoulder},262 Z`} />
        </clipPath>
      </defs>
      {/* neck */}
      <path d={`M${hx - hw * 0.5},${hy + hh * 0.6} L${hx - hw * 0.55},160 L${hx + hw * 0.55},160 L${hx + hw * 0.5},${hy + hh * 0.6} Z`} fill={shadow} />
      {/* body: shadow, then base offset, then lit rim on the left */}
      <g clipPath={`url(#${id}-body)`}>
        <rect x={0} y={140} width={220} height={130} fill={shadow} />
        <ellipse cx={110 - shoulder * 0.12} cy={262} rx={shoulder * 0.98} ry={112} fill={base} />
        <ellipse cx={110 - shoulder * 0.55} cy={262} rx={shoulder * 0.5} ry={104} fill={lit} />
        <ellipse cx={110 - shoulder * 0.42} cy={268} rx={shoulder * 0.46} ry={104} fill={base} />
        {/* collar V */}
        <path d={`M${hx - 18},156 L${hx},196 L${hx + 18},156 Z`} fill={lit} opacity={0.9} />
      </g>
      {/* head */}
      <g clipPath={`url(#${id}-head)`}>
        <rect x={hx - hw - 2} y={hy - hh - 2} width={hw * 2 + 4} height={hh * 2 + 4} fill={shadow} />
        <ellipse cx={hx - hw * 0.18} cy={hy + 2} rx={hw * 0.98} ry={hh} fill={lit} />
        <ellipse cx={hx + hw * 0.12} cy={hy + 4} rx={hw * 0.9} ry={hh * 0.98} fill={base} />
        {/* hair cap */}
        <ellipse cx={hx + hw * 0.1} cy={hy - hh * 0.95} rx={hw * 1.1} ry={hh * 0.42} fill={shadow} />
      </g>
    </g>
  );
};
