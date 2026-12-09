import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useLook } from "../engine/look";
import { SeatedFigure, Walker } from "../engine/illustrate/props";
import { LightSlab } from "../engine/components/Editorial";
import { rng, seedOf } from "../engine/core/random";

// Noir set pieces. Built entirely from flat shapes so they recolour with the palette.

/** The boardroom: figures around a table, one lit in a slab of spot colour. */
export const Boardroom: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const { palette: p } = useLook();
  const f = useCurrentFrame();
  const push = 1 + Math.min(1, Math.max(0, (f - start) / 150)) * 0.045; // slow camera push
  const shade = (k: number) => [p.muted, p.inkSoft, p.bg][k];
  const seats = [
    { x: 40, y: 430, s: 1.55, flip: false, lean: 8 },
    { x: 330, y: 470, s: 1.25, flip: false, lean: 3 },
    { x: 560, y: 500, s: 1.05, flip: false, lean: 0 },
    { x: 1150, y: 500, s: 1.05, flip: true, lean: 0 },
    { x: 1330, y: 470, s: 1.25, flip: true, lean: -3 },
    { x: 1560, y: 400, s: 1.7, flip: true, lean: -9 },
  ];
  return (
    <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 55%" }}>
      <LightSlab x={830} width={260} height={1080} start={start} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {/* the lit figure at the head of the table */}
        <g transform="translate(870 450) scale(0.82)">
          <SeatedFigure base={p.ink} lit="#FFFFFF" shadow={p.inkSoft} seed="chair" />
        </g>
        {seats.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.s})`}>
            <SeatedFigure base={shade(1)} lit={p.ink} shadow={shade(0)} flip={s.flip} lean={s.lean} seed={`s${i}`} />
          </g>
        ))}
        {/* table: a dark lozenge in the foreground */}
        <path d="M-40,1080 L-40,760 C300,690 700,660 960,660 C1220,660 1620,690 1960,760 L1960,1080 Z" fill={p.paper} />
        <path d="M-40,760 C300,690 700,660 960,660 C1220,660 1620,690 1960,760" fill="none" stroke={p.muted} strokeWidth={4} />
        <ellipse cx={600} cy={700} rx={40} ry={12} fill={p.ink} opacity={0.85} />
        <path d="M1230,690 l0,-44 c0,-24 36,-24 36,0 l0,44 Z" fill={p.ink} opacity={0.8} />
      </svg>
    </AbsoluteFill>
  );
};

/** Duotone night skyline with a walker, in two parallax layers. */
export const Skyline: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const { palette: p } = useLook();
  const f = useCurrentFrame() - start;
  const towers = useMemo(() => {
    const r = rng(seedOf("skyline"));
    const make = (n: number, minH: number, maxH: number, y: number) =>
      Array.from({ length: n }, (_, i) => ({ x: i * (1920 / n) + r() * 40 - 40, w: 1920 / n - 10 - r() * 40, h: minH + r() * (maxH - minH), y, cols: 3 + Math.floor(r() * 4), seed: r() }));
    return { back: make(9, 380, 700, 0), front: make(6, 200, 420, 0) };
  }, []);
  const drift = (k: number) => -f * k;
  const Win: React.FC<{ t: (typeof towers.back)[number]; fill: string; win: string; layer: string }> = ({ t, fill, win, layer }) => {
    const r = rng(seedOf(layer, t.seed));
    const cw = (t.w - 24) / t.cols;
    const rows = Math.floor((t.h - 30) / 26);
    return (
      <g>
        <rect x={t.x} y={1080 - t.h} width={t.w} height={t.h} fill={fill} />
        {Array.from({ length: rows * t.cols }).map((_, i) => {
          const c = i % t.cols;
          const row = Math.floor(i / t.cols);
          return r() > 0.22 ? <rect key={i} x={t.x + 12 + c * cw + 3} y={1080 - t.h + 18 + row * 26} width={cw - 8} height={14} fill={win} /> : null;
        })}
      </g>
    );
  };
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080}>
        {/* the moon, halftoned */}
        <defs>
          <pattern id="moon-ht" width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <circle cx={5} cy={5} r={3.2} fill={p.bg} />
          </pattern>
        </defs>
        <circle cx={1380} cy={300} r={190} fill={p.ink} />
        <circle cx={1440} cy={330} r={170} fill="url(#moon-ht)" opacity={0.55} />
        <g transform={`translate(${drift(0.25)} 0)`} filter="url(#worn)">
          {towers.back.map((t, i) => (
            <Win key={i} t={t} fill={p.ink} win={p.bg} layer="b" />
          ))}
        </g>
        <g transform={`translate(${drift(0.7)} 0)`}>
          {towers.front.map((t, i) => (
            <Win key={i} t={{ ...t, h: t.h * 0.7 }} fill={p.spot3} win={p.inkSoft} layer="f" />
          ))}
        </g>
        {/* bridge + walker */}
        <rect x={0} y={1000} width={1920} height={80} fill={p.ink} />
        <Walker color={p.spot3} x={700 + f * 2.2} y={892} h={110} phase={f * 0.35} />
        {/* star */}
        <path d="M1000,130 L1008,164 L1042,172 L1008,180 L1000,214 L992,180 L958,172 L992,164 Z" fill={p.ink} transform={`rotate(${f * 0.6} 1000 172)`} />
      </svg>
    </AbsoluteFill>
  );
};
