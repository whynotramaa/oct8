import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { useLook } from "../look";
import { EASE_OUT_HARD, hold, springAt } from "../motion/principles";
import { Ticker, useTextStyle } from "../type/Text";
import { Pictogram } from "../illustrate/props";

// Data components. Each takes `start` (frame the build begins) and draws itself in.
// Rules they all follow: the number arrives last, the source line is always present,
// and only one series wears the spot colour.

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function useT(start: number, dur: number) {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  return EASE_OUT_HARD(clamp((f - start) / dur));
}

export const Source: React.FC<{ text: string; color?: string; style?: React.CSSProperties }> = ({ text, color, style }) => {
  const css = useTextStyle({ role: "label", size: 15, color, tracking: "0.14em" });
  return <div style={{ ...css, opacity: 0.75, ...style }}>{text}</div>;
};

// ------------------------------------------------------------------ StatCallout

/** Label + boxed number (the "$47,361" block). Number rolls, box snaps in. */
export const StatCallout: React.FC<{
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  source?: string;
  start?: number;
  box?: string;
  size?: number;
  locale?: "en-US" | "en-IN";
  style?: React.CSSProperties;
}> = ({ label, value, prefix, suffix, decimals, source, start = 0, box, size = 64, locale, style }) => {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  const { fps } = useVideoConfig();
  const s = springAt(f, fps, start, "pop");
  const roll = EASE_OUT_HARD(clamp((f - start - 4) / 28));
  const labelCss = useTextStyle({ role: "display", size: size * 0.42, tracking: "0.04em", upper: true });
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", gap: 6, ...style }}>
      <div style={{ ...labelCss, opacity: clamp(s * 1.4) }}>{label}</div>
      <div
        style={{
          background: box ?? look.palette.spot,
          padding: `${size * 0.1}px ${size * 0.22}px ${size * 0.04}px`,
          transform: `scaleX(${Math.min(1.04, s)})`,
          transformOrigin: "left center",
          alignSelf: "flex-start",
        }}
      >
        <Ticker value={value * roll} decimals={decimals} prefix={prefix} suffix={suffix} size={size} color={look.palette.mode === "dark" && !box ? look.palette.bg : "#FFFFFF"} locale={locale} />
        <div style={{ height: 3, background: "#FFFFFF", opacity: 0.9, margin: `${size * 0.02}px 0 ${size * 0.08}px`, width: `${roll * 100}%` }} />
      </div>
      {source && <Source text={source} style={{ opacity: clamp((f - start - 20) / 10) * 0.75 }} />}
    </div>
  );
};

// ------------------------------------------------------------------ YearMarker

export const YearMarker: React.FC<{ year: string; start?: number; color?: string; size?: number; style?: React.CSSProperties }> = ({ year, start = 0, color, size = 88, style }) => {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  const { fps } = useVideoConfig();
  const s = springAt(f, fps, start, "pop");
  const css = useTextStyle({ role: "numeral", size, color: color ?? look.palette.spot });
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - s) * -60}px)`, opacity: clamp(s * 2), ...style }}>
      <div style={{ background: look.palette.muted, padding: `${size * 0.08}px ${size * 0.25}px 0` }}>
        <div style={css}>{year}</div>
      </div>
      <div style={{ width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: `12px solid ${look.palette.ink}`, marginTop: 6 }} />
    </div>
  );
};

// ------------------------------------------------------------------ BlockBars

export type Block = { label: string; value: number; display?: string; color?: string; prop?: React.ReactNode };

/** Solid columns that rise like buildings (the 1980 board). Props stand on top. */
export const BlockBars: React.FC<{ data: Block[]; width: number; height: number; start?: number; gap?: number; max?: number; stagger?: number }> = ({
  data,
  width,
  height,
  start = 0,
  gap = 0.25,
  max,
  stagger = 10,
}) => {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  const { fps } = useVideoConfig();
  const m = max ?? Math.max(...data.map((d) => d.value));
  const bw = width / (data.length + (data.length - 1) * gap);
  return (
    <div style={{ position: "relative", width, height }}>
      {data.map((d, i) => {
        const s = springAt(f, fps, start + i * stagger, "heavy");
        const h = (d.value / m) * height * 0.82 * s;
        const x = i * bw * (1 + gap);
        return (
          <div key={i} style={{ position: "absolute", left: x, bottom: 0, width: bw, height: h, background: d.color ?? look.palette.spot2 }}>
            {d.prop && <div style={{ position: "absolute", left: 0, right: 0, bottom: "100%", display: "flex", justifyContent: "center", opacity: clamp((s - 0.7) * 4) }}>{d.prop}</div>}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ FadeBars

/** Horizontal bars with a soft, inky right edge and the value on the left. */
export const FadeBars: React.FC<{ data: Array<{ value: number; label: string }>; width: number; rowHeight?: number; start?: number; color?: string; suffix?: string }> = ({
  data,
  width,
  rowHeight = 92,
  start = 0,
  color,
  suffix = "%",
}) => {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  const c = color ?? look.palette.spot;
  const max = Math.max(...data.map((d) => d.value));
  const num = useTextStyle({ role: "numeral", size: 40 });
  const lab = useTextStyle({ role: "body", size: 24, color: look.palette.inkSoft, lineHeight: 1.15 });
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {data.map((d, i) => {
        const t = EASE_OUT_HARD(clamp((f - start - i * 5) / 26));
        const w = (d.value / max) * width * t;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", height: rowHeight, gap: 24 }}>
            <div style={{ ...num, width: 110, textAlign: "right" }}>
              {Math.round(d.value * t)}
              <span style={{ fontSize: "0.5em", verticalAlign: "super" }}>{suffix}</span>
            </div>
            <div style={{ width, height: rowHeight, position: "relative" }}>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  width: w,
                  background: `linear-gradient(90deg, ${c} 0%, ${c} 62%, ${c}00 100%)`,
                  maskImage: "linear-gradient(180deg, transparent 0, #000 6%, #000 94%, transparent 100%)",
                  filter: "url(#roughen)",
                }}
              />
            </div>
            <div style={{ ...lab, width: 300, opacity: t }}>{d.label}</div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ Hemicycle

/** Parliament-style dot hemicycle. Seats fill row by row, party by party. */
export const Hemicycle: React.FC<{ parties: Array<{ seats: number; color: string }>; radius: number; rows?: number; start?: number; dot?: number }> = ({
  parties,
  radius,
  rows = 12,
  start = 0,
  dot,
}) => {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  const total = parties.reduce((a, p) => a + p.seats, 0);
  const seats = useMemo(() => {
    const inner = radius * 0.38;
    const rowR = Array.from({ length: rows }, (_, i) => inner + ((radius - inner) * i) / (rows - 1));
    const circ = rowR.reduce((a, r) => a + r, 0);
    const pts: Array<{ x: number; y: number; a: number }> = [];
    rowR.forEach((r) => {
      const n = Math.round((total * r) / circ);
      for (let k = 0; k < n; k++) {
        const a = Math.PI - (Math.PI * (k + 0.5)) / n;
        pts.push({ x: Math.cos(a) * r, y: -Math.sin(a) * r, a });
      }
    });
    pts.sort((p, q) => q.a - p.a);
    return pts.slice(0, total);
  }, [radius, rows, total]);
  const colorOf: string[] = [];
  parties.forEach((p) => {
    for (let i = 0; i < p.seats; i++) colorOf.push(p.color);
  });
  const d = dot ?? (radius / rows) * 0.36;
  return (
    <svg width={radius * 2 + d * 4} height={radius + d * 4} viewBox={`${-radius - d * 2} ${-radius - d * 2} ${radius * 2 + d * 4} ${radius + d * 4}`} style={{ overflow: "visible" }}>
      {seats.map((s, i) => {
        const t = clamp((f - start - (i / seats.length) * 40) / 6);
        return <circle key={i} cx={s.x} cy={s.y} r={d * (0.4 + 0.6 * t)} fill={colorOf[i] ?? look.palette.rest} opacity={t} />;
      })}
    </svg>
  );
};

// ------------------------------------------------------------------ IsotypeRows

/** Rows of pictograms. `highlight` ranges get colour; the rest are the "rest" ink. */
export const IsotypeRow: React.FC<{ count: number; highlight?: Array<{ from: number; to: number; color: string }>; size?: number; gap?: number; start?: number; per?: number }> = ({
  count,
  highlight = [],
  size = 44,
  gap = 6,
  start = 0,
  per = 1.2,
}) => {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  const w = (size / 44) * 20;
  return (
    <svg width={count * (w + gap)} height={size + 4} style={{ overflow: "visible" }}>
      {Array.from({ length: count }).map((_, i) => {
        const h = highlight.find((r) => i >= r.from && i < r.to);
        const t = clamp((f - start - i * per) / 5);
        return (
          <g key={i} opacity={t} transform={`translate(0 ${(1 - t) * 10})`}>
            <Pictogram x={i * (w + gap)} y={0} h={size} color={h?.color ?? look.palette.rest} />
          </g>
        );
      })}
    </svg>
  );
};

// ------------------------------------------------------------------ SplitArea

/**
 * Area chart split into eras, each era its own colour block (the "trust in the Fed"
 * board). Line draws first, then the eras flood in under it.
 */
export const SplitArea: React.FC<{
  values: number[];
  eras: Array<{ from: number; to: number; color: string }>;
  width: number;
  height: number;
  min?: number;
  max?: number;
  start?: number;
  peaks?: number[];
}> = ({ values, eras, width, height, min, max, start = 0, peaks = [] }) => {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  const lo = min ?? Math.min(...values) * 0.9;
  const hi = max ?? Math.max(...values) * 1.05;
  const X = (i: number) => (i / (values.length - 1)) * width;
  const Y = (v: number) => height - ((v - lo) / (hi - lo)) * height;
  const lineT = EASE_OUT_HARD(clamp((f - start) / 40));
  const visibleN = Math.max(2, Math.ceil(values.length * lineT));
  const linePts = values.slice(0, visibleN).map((v, i) => `${X(i)},${Y(v)}`);
  const num = useTextStyle({ role: "numeral", size: 30 });
  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      {eras.map((e, k) => {
        const t = clamp((f - start - 30 - k * 6) / 14);
        const pts = values.slice(e.from, e.to + 1).map((v, j) => `${X(e.from + j)},${Y(v)}`);
        const d = `M${X(e.from)},${height} L${pts.join(" L")} L${X(e.to)},${height} Z`;
        return <path key={k} d={d} fill={e.color} opacity={t} transform={`translate(0 ${(1 - t) * 30})`} />;
      })}
      <polyline points={linePts.join(" ")} fill="none" stroke={look.palette.ink} strokeWidth={2} opacity={0.5} />
      {peaks.map((i, k) => {
        const t = clamp((f - start - 50 - k * 5) / 10);
        return (
          <g key={k} opacity={t}>
            <rect x={X(i) - 9} y={Y(values[i]) - 120} width={18} height={120} fill={look.palette.highlight} opacity={0.75} style={{ mixBlendMode: "multiply" }} />
            <text x={X(i)} y={Y(values[i]) - 16} textAnchor="middle" style={{ ...num, fill: look.palette.ink } as React.CSSProperties}>
              {values[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

// ------------------------------------------------------------------ SlicedBar

/** One object sliced into proportional chunks with leader lines (the whale board). */
export const SlicedBar: React.FC<{ data: Array<{ label: string; value: number }>; width: number; height?: number; start?: number; color?: string; cut?: string }> = ({
  data,
  width,
  height = 120,
  start = 0,
  color,
  cut,
}) => {
  const look = useLook();
  const f = hold(useCurrentFrame(), look.hold);
  const total = data.reduce((a, d) => a + d.value, 0);
  const gap = 26;
  const usable = width - gap * (data.length - 1);
  const lab = useTextStyle({ role: "body", size: 20 });
  const num = useTextStyle({ role: "numeral", size: 34 });
  let x = 0;
  return (
    <div style={{ position: "relative", width, height: height + 220 }}>
      {data.map((d, i) => {
        const w = Math.max(10, (d.value / total) * usable);
        const h = Math.max(14, height * Math.sqrt(d.value / data[0].value));
        const t = EASE_OUT_HARD(clamp((f - start - i * 6) / 18));
        const left = x;
        x += w + gap;
        return (
          <div key={i} style={{ position: "absolute", left, top: 110 + (height - h) / 2, width: w, height: h, transform: `translateX(${(1 - t) * -40}px)`, opacity: t }}>
            <div style={{ position: "absolute", inset: 0, background: color ?? look.palette.ink, borderRadius: i === 0 ? `${h / 2}px 6px 6px ${h / 2}px` : 6, filter: "url(#roughen)" }} />
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: Math.min(14, w * 0.3), background: cut ?? look.palette.spot, borderRadius: "50%" }} />
            <div style={{ position: "absolute", left: w / 2, top: -(110 - 40 + (height - h) / 2), height: 110 - 46 + (height - h) / 2, width: 2, background: look.palette.spot }} />
            <div style={{ ...lab, position: "absolute", left: w / 2, top: -(110 - 6 + (height - h) / 2), transform: "translateX(-50%)", whiteSpace: "nowrap" }}>{d.label}</div>
            <div style={{ position: "absolute", left: w / 2, top: h, height: 60 + (height - h) / 2, width: 2, background: look.palette.spot }} />
            <div style={{ ...num, position: "absolute", left: w / 2, top: h + 62 + (height - h) / 2, transform: "translateX(-50%)" }}>{Math.round(d.value * t)}</div>
          </div>
        );
      })}
    </div>
  );
};
