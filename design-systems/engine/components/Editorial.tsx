import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useLook } from "../look";
import { EASE_IN_HARD, EASE_OUT_HARD, hold, springAt, squashStretch } from "../motion/principles";
import { useTextStyle } from "../type/Text";
import { Icon } from "../icons/Icon";
import { MorphIcon } from "../icons/Icon";
import type { IconName } from "../icons/library";
import { rng, seedOf } from "../core/random";
import { tornRectPair, pointsToPath } from "../print/Torn";
import { inkOn } from "../tokens/colors";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function useF() {
  const look = useLook();
  return hold(useCurrentFrame(), look.hold);
}

// ------------------------------------------------------------------ Lower thirds

/**
 * One lower third, three dialects:
 *   noir    • ROLE •  over a big condensed NAME, a spot rule wipes under it
 *   collage serif name on a torn paper strip, role on a highlighter label
 *   ledger  name in a slate block, role on a spot-colour tab, mono caps
 */
export const LowerThird: React.FC<{ name: string; role: string; start?: number; out?: number; x?: number; y?: number }> = ({ name, role, start = 0, out, x = 120, y = 820 }) => {
  const look = useLook();
  const f = useF();
  const { fps } = useVideoConfig();
  const p = look.palette;
  const inS = springAt(f, fps, start, "settle");
  const outT = out !== undefined ? EASE_IN_HARD(clamp((f - out) / 12)) : 0;
  const vis = inS * (1 - outT);
  const nameCss = useTextStyle({ role: look.direction === "collage" ? "display" : "display", size: look.direction === "noir" ? 92 : 64 });
  const roleCss = useTextStyle({ role: "label", size: 22, color: p.inkSoft });

  if (look.direction === "noir") {
    const rule = EASE_OUT_HARD(clamp((f - start - 6) / 18)) * (1 - outT);
    return (
      <div style={{ position: "absolute", left: x, top: y, opacity: vis > 0.01 ? 1 : 0 }}>
        <div style={{ ...roleCss, color: p.spot, letterSpacing: `${0.18 + 0.14 * inS}em`, opacity: vis }}>{`•  ${role}  •`}</div>
        <div style={{ overflow: "hidden", marginTop: 6 }}>
          <div style={{ ...nameCss, transform: `translateY(${(1 - vis) * 100}%)` }}>{name}</div>
        </div>
        <div style={{ height: 4, background: p.spot, width: `${rule * 100}%`, marginTop: 4 }} />
      </div>
    );
  }
  if (look.direction === "collage") {
    const rot = (1 - inS) * -6 - 1.2;
    return (
      <div style={{ position: "absolute", left: x, top: y, transform: `translateX(${(1 - vis) * -80}px) rotate(${rot}deg)`, opacity: clamp(vis * 3) }}>
        <TornStrip color={p.paper} seed={name}>
          <div style={{ padding: "22px 40px 18px" }}>
            <div style={{ ...nameCss, color: "#151515" }}>{name}</div>
            <div style={{ marginTop: 10, display: "inline-block", background: p.highlight, padding: "4px 10px 2px" }}>
              <div style={{ ...roleCss, color: "#151515", fontWeight: 800 }}>{role}</div>
            </div>
          </div>
        </TornStrip>
      </div>
    );
  }
  // ledger
  const tab = EASE_OUT_HARD(clamp((f - start - 8) / 12)) * (1 - outT);
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      <div style={{ background: p.spot2, padding: "10px 26px 4px", clipPath: `inset(0 ${(1 - vis) * 100}% 0 0)` }}>
        <div style={{ ...nameCss, color: p.mode === "dark" ? p.bg : "#FFFFFF", textTransform: "uppercase" }}>{name}</div>
      </div>
      <div style={{ background: p.spot, padding: "6px 18px 4px", clipPath: `inset(0 ${(1 - tab) * 100}% 0 0)` }}>
        <div style={{ ...roleCss, color: "#FFFFFF" }}>{role}</div>
      </div>
    </div>
  );
};

/** A strip of paper torn top and bottom. Children sit on it. */
export const TornStrip: React.FC<{ color: string; seed?: string; children: React.ReactNode; core?: string }> = ({ color, seed = "strip", children, core = "#FFFFFF" }) => {
  const ref = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState({ w: 600, h: 160 });
  // re-measure every render: web fonts can land after the first layout
  React.useLayoutEffect(() => {
    const el = ref.current?.firstElementChild?.nextElementSibling as HTMLElement | null;
    if (!el) return;
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    if (Math.abs(w - size.w) > 1 || Math.abs(h - size.h) > 1) setSize({ w, h });
  });
  const pair = useMemo(() => tornRectPair(size.w, size.h, { seed, rough: 7, edges: { left: false, right: true } }), [size.w, size.h, seed]);
  return (
    <div ref={ref} style={{ position: "relative", display: "inline-block" }}>
      <svg width={size.w + 40} height={size.h + 40} viewBox={`-20 -20 ${size.w + 40} ${size.h + 40}`} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
        <path d={pointsToPath(pair.outer)} fill={core} filter="url(#shadow-soft)" />
        <path d={pointsToPath(pair.inner)} fill={color} />
      </svg>
      <div style={{ position: "relative", display: "inline-block" }}>{children}</div>
    </div>
  );
};

// ------------------------------------------------------------------ Labels & badges

/** Caps text on a flat highlighter box ("UNDERSTAND YOUR"). Box wipes in, then text. */
export const HighlightLabel: React.FC<{ text: string; start?: number; size?: number; color?: string; textColor?: string; style?: React.CSSProperties }> = ({ text, start = 0, size = 30, color, textColor, style }) => {
  const look = useLook();
  const f = useF();
  const t = EASE_OUT_HARD(clamp((f - start) / 12));
  const css = useTextStyle({ role: "label", size, color: textColor ?? "#151515", weight: 800, tracking: "0.1em" });
  return (
    <div style={{ position: "relative", display: "inline-block", padding: `${size * 0.18}px ${size * 0.4}px ${size * 0.1}px`, ...style }}>
      <div style={{ position: "absolute", inset: 0, background: color ?? look.palette.highlight, transformOrigin: "left", transform: `scaleX(${t})` }} />
      <div style={{ ...css, position: "relative", opacity: clamp((f - start - 6) / 6) }}>{text}</div>
    </div>
  );
};

/** Extruded number block (the blue "2"): a cube face with a deep side, drops in with squash. */
export const NumberBlock: React.FC<{ n: number | string; start?: number; size?: number; color?: string; style?: React.CSSProperties }> = ({ n, start = 0, size = 110, color, style }) => {
  const look = useLook();
  const f = useF();
  const { fps } = useVideoConfig();
  const s = springAt(f, fps, start, "pop");
  const { sx, sy } = squashStretch(s, 0.5);
  const c = color ?? look.palette.spot3;
  const depth = size * 0.16;
  const css = useTextStyle({ role: "numeral", size: size * 0.62, color: c });
  return (
    <div style={{ width: size + depth, height: size + depth, position: "relative", transform: `translateY(${(1 - s) * -120}px) scale(${sx}, ${sy})`, transformOrigin: "bottom center", opacity: clamp(s * 3), ...style }}>
      <div style={{ position: "absolute", left: depth, top: depth, width: size, height: size, background: c, filter: "brightness(0.7)" }} />
      <div style={{ position: "absolute", left: depth * 0.5, top: depth * 0.5, width: size, height: size, background: c, filter: "brightness(0.85)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: size, height: size, background: "#FFFFFF", border: `${size * 0.05}px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
        <div style={css}>{n}</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ Noir lighting

/** A tall slab of spot colour behind a subject (the boardroom frame). Grows from the floor. */
export const LightSlab: React.FC<{ x: number; width: number; height: number; bottom?: number; start?: number; color?: string; glow?: boolean }> = ({ x, width, height, bottom = 0, start = 0, color, glow = true }) => {
  const look = useLook();
  const f = useF();
  const t = EASE_OUT_HARD(clamp((f - start) / 22));
  const c = color ?? look.palette.spot;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        bottom,
        width,
        height: height * t,
        background: `linear-gradient(180deg, ${c} 0%, ${c} 70%, ${c}EE 100%)`,
        boxShadow: glow ? `0 0 120px 10px ${c}55` : undefined,
      }}
    />
  );
};

/** Overhead lamp throwing a hard cone of light. Flickers once as it turns on. */
export const LightCone: React.FC<{ x: number; y: number; spread?: number; length?: number; start?: number; color?: string }> = ({ x, y, spread = 520, length = 900, start = 0, color }) => {
  const look = useLook();
  const f = useCurrentFrame();
  const local = f - start;
  const flicker = local < 0 ? 0 : local < 3 ? 1 : local < 5 ? 0.2 : local < 7 ? 0.9 : local < 8 ? 0.5 : 1;
  const c = color ?? look.palette.ink;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: flicker }}>
      <svg width="100%" height="100%">
        <defs>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c} stopOpacity={0.55} />
            <stop offset="1" stopColor={c} stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <path d={`M${x - 14},${y} L${x + 14},${y} L${x + spread / 2},${y + length} L${x - spread / 2},${y + length} Z`} fill="url(#cone)" />
        <ellipse cx={x} cy={y} rx={22} ry={16} fill={look.palette.highlight} />
      </svg>
    </AbsoluteFill>
  );
};

/** Radial shards bursting from a point (the falling-figure frame). */
export const SpeedBurst: React.FC<{ cx: number; cy: number; start?: number; count?: number; colors?: string[]; seed?: string }> = ({ cx, cy, start = 0, count = 26, colors, seed = "burst" }) => {
  const look = useLook();
  const f = useF();
  const { width, height } = useVideoConfig();
  const t = EASE_OUT_HARD(clamp((f - start) / 18));
  const shards = useMemo(() => {
    const r = rng(seedOf(seed));
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + r() * 0.12;
      const w = 0.03 + r() * 0.07;
      const near = 120 + r() * 220;
      return { a, w, near, c: r() };
    });
  }, [count, seed]);
  const pal = colors ?? [look.palette.muted, look.palette.spot2, look.palette.bg];
  const far = Math.hypot(width, height);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {shards.map((s, i) => {
          const n = s.near * (2 - t);
          const fr = far * t;
          const p = (a: number, d: number) => `${cx + Math.cos(a) * d},${cy + Math.sin(a) * d}`;
          const col = s.c < 0.22 ? pal[1] : s.c < 0.6 ? pal[0] : pal[2];
          return <path key={i} d={`M${p(s.a - s.w * 0.3, n)} L${p(s.a - s.w, fr)} L${p(s.a + s.w, fr)} L${p(s.a + s.w * 0.3, n)} Z`} fill={col} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ CTA buttons

export type CtaKind = "subscribe" | "like" | "comment" | "share" | "follow";

const CTA: Record<CtaKind, { icon: IconName; after?: IconName; label: string; done: string }> = {
  subscribe: { icon: "bell", label: "Subscribe", done: "Subscribed" },
  like: { icon: "thumbsUp", label: "Like", done: "Liked" },
  comment: { icon: "comment", label: "Comment", done: "Comment" },
  share: { icon: "share", label: "Share", done: "Shared" },
  follow: { icon: "userPlus", after: "userCheck", label: "Follow", done: "Following" },
};

/**
 * Call-to-action button with a press. Timeline (relative to `press`):
 *   -8..0  anticipation: button rises slightly, cursor arrives on an arc
 *    0..3  squash on click
 *    3..   stretch + settle into the "done" state; icon morphs or wiggles (secondary action)
 */
export const CtaButton: React.FC<{ kind: CtaKind; start?: number; press?: number; size?: number; style?: React.CSSProperties }> = ({ kind, start = 0, press, size = 1, style }) => {
  const look = useLook();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = look.palette;
  const def = CTA[kind];
  const enter = springAt(f, fps, start, "pop");
  const pressed = press !== undefined && f >= press;
  const k = press !== undefined ? f - press : -99;
  const squash = k >= 0 && k < 4 ? 1 - 0.12 * Math.sin((k / 4) * Math.PI) : 1;
  const settle = press !== undefined ? springAt(f, fps, press + 3, "wobbly") : 0;
  const stretch = pressed ? 1 + (1 - settle) * 0.08 : 1;
  const sx = (1 / squash) * (1 / stretch) * enter;
  const sy = squash * stretch * enter;

  const doneBg = kind === "subscribe" ? p.muted : p.spot;
  const bg = pressed ? doneBg : kind === "subscribe" ? (p.monochrome ? p.ink : look.direction === "noir" ? p.spot : p.spot2) : p.paper;
  const fg = inkOn(bg);
  const font = useTextStyle({
    role: look.direction === "collage" ? "label" : "display",
    size: 40 * size,
    color: fg,
    weight: look.direction === "collage" ? 800 : 400,
    tracking: look.direction === "collage" ? "0.06em" : "0.04em",
    upper: true,
  });
  const radius = look.direction === "collage" ? 999 : look.direction === "noir" ? 0 : 4;
  const iconT = kind === "follow" && pressed ? clamp(k / 10) : 0;
  const wiggle = pressed && kind !== "follow" ? Math.sin(k * 1.4) * 14 * Math.exp(-k / 8) : 0;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 16 * size,
        padding: `${16 * size}px ${30 * size}px ${14 * size}px ${22 * size}px`,
        background: bg,
        borderRadius: radius,
        border: look.direction === "collage" ? `${3 * size}px solid ${p.ink}` : undefined,
        boxShadow: look.direction === "collage" ? `${5 * size}px ${6 * size}px 0 ${p.ink}` : look.direction === "noir" ? `0 0 50px ${bg}55` : undefined,
        clipPath: look.direction === "noir" ? `polygon(0 0, 100% 0, 100% 70%, calc(100% - ${18 * size}px) 100%, 0 100%)` : undefined,
        transform: `scale(${sx}, ${sy})`,
        transformOrigin: "center bottom",
        ...style,
      }}
    >
      <div style={{ transform: `rotate(${wiggle}deg)`, display: "flex" }}>
        {kind === "follow" ? (
          <MorphIcon from={def.icon} to={def.after!} t={iconT} size={50 * size} color={fg} nib="pen" weight={1.2} />
        ) : (
          <Icon name={def.icon} size={50 * size} color={fg} nib="pen" weight={1.2} />
        )}
      </div>
      <div style={font}>{pressed ? def.done : def.label}</div>
    </div>
  );
};

/** Hand cursor that travels on an arc to `to` and clicks at `press`. */
export const Cursor: React.FC<{ from: [number, number]; to: [number, number]; start: number; press: number; color?: string }> = ({ from, to, start, press, color }) => {
  const look = useLook();
  const f = useCurrentFrame();
  const t = EASE_OUT_HARD(clamp((f - start) / Math.max(1, press - start - 2)));
  const mx = (from[0] + to[0]) / 2;
  const my = Math.min(from[1], to[1]) - 120;
  const u = 1 - t;
  const x = u * u * from[0] + 2 * u * t * mx + t * t * to[0];
  const y = u * u * from[1] + 2 * u * t * my + t * t * to[1];
  const k = f - press;
  const click = k >= 0 && k < 5 ? 0.85 : 1;
  const fade = clamp((f - start) / 4) * (1 - clamp((f - press - 3) / 3));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${click})`, transformOrigin: "top left", opacity: fade, filter: "drop-shadow(3px 5px 0 rgba(0,0,0,0.25))" }}>
      <svg width={54} height={64} viewBox="0 0 54 64">
        <path d="M4,2 L4,50 L16,39 L25,60 L34,56 L25,36 L42,36 Z" fill={color ?? "#FFFFFF"} stroke={look.palette.mode === "dark" ? "#000" : "#111"} strokeWidth={3.5} strokeLinejoin="round" />
      </svg>
      {k >= 0 && k < 10 && (
        <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ position: "absolute", left: -60, top: -60 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            const r0 = 16 + k * 3;
            const r1 = r0 + 12;
            return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={look.palette.spot} strokeWidth={4} strokeLinecap="round" opacity={1 - k / 10} />;
          })}
        </svg>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ Transitions

/** Collage transition: a sheet of paper is torn across the frame. progress 0..1. */
export const TearWipe: React.FC<{ progress: number; color?: string; seed?: string }> = ({ progress, color, seed = "tear" }) => {
  const look = useLook();
  const { width, height } = useVideoConfig();
  const pair = useMemo(() => tornRectPair(width + 200, height + 200, { seed, rough: 14, step: 6, core: 6, edges: { top: false, bottom: false, left: true, right: true } }), [width, height, seed]);
  const x = -width - 200 + (width * 2 + 400) * EASE_OUT_HARD(clamp(progress));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height} style={{ overflow: "visible" }}>
        <g transform={`translate(${x} -100) rotate(2 ${width / 2} ${height / 2})`}>
          <path d={pointsToPath(pair.outer)} fill="#FBFAF5" filter="url(#shadow-soft)" />
          <path d={pointsToPath(pair.inner)} fill={color ?? look.palette.spot} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Ledger/noir transition: hard blocks slide across, staggered. progress 0..1 covers, 1..2 reveals. */
export const BlockWipe: React.FC<{ progress: number; colors?: string[]; rows?: number }> = ({ progress, colors, rows = 5 }) => {
  const look = useLook();
  const { width, height } = useVideoConfig();
  const cs = colors ?? [look.palette.spot, look.palette.ink, look.palette.spot2];
  const h = height / rows;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: rows }).map((_, i) => {
        const p = progress - i * 0.06;
        const cover = EASE_OUT_HARD(clamp(p));
        const reveal = EASE_IN_HARD(clamp(p - 1));
        const left = reveal * width;
        const w = cover * width - left;
        return <div key={i} style={{ position: "absolute", top: i * h - 1, height: h + 2, left, width: Math.max(0, w), background: cs[i % cs.length] }} />;
      })}
    </AbsoluteFill>
  );
};
