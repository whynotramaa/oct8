import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useLook } from "../look";
import { rng, seedOf } from "../core/random";

// Print texture. All three directions are "printed" things: screen-printed posters,
// newsprint, archive paper. Flat vector colour only feels printed once it carries grain,
// fibre and the odd speck of dust. This layer sits on top of everything.

/** Animated film/print grain. Re-seeds every `step` frames, like real grain does. */
export const Grain: React.FC<{ amount?: number; step?: number; scale?: number; still?: boolean }> = ({
  amount,
  step = 2,
  scale = 0.9,
  still,
}) => {
  const frame = useCurrentFrame();
  const { palette } = useLook();
  const a = amount ?? palette.grain;
  const seed = still ? 7 : Math.floor(frame / step) % 97;
  const dark = palette.mode === "dark";
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: dark ? "screen" : "multiply", opacity: a * (dark ? 0.32 : 0.5) }}>
      <svg width="100%" height="100%">
        <filter id={`grain-${seed}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={scale} numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix
            type="matrix"
            values={dark ? "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 -0.55" : "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.05"}
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Slow, large-scale paper mottling. Static: paper does not move. */
export const PaperFiber: React.FC<{ kind?: "smooth" | "newsprint" | "fiber"; amount?: number }> = ({ kind = "smooth", amount = 1 }) => {
  const { palette } = useLook();
  const dark = palette.mode === "dark";
  const freq = kind === "fiber" ? "0.004 0.03" : kind === "newsprint" ? "0.012" : "0.006";
  const op = (kind === "fiber" ? 0.5 : kind === "newsprint" ? 0.4 : 0.28) * amount;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: dark ? "soft-light" : "multiply", opacity: op }}>
      <svg width="100%" height="100%">
        <filter id={`fiber-${kind}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={4} seed={3} />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.55" />
          </feComponentTransfer>
        </filter>
        <rect width="100%" height="100%" filter={`url(#fiber-${kind})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Dust specks and hairs. A few change every few frames, most stay (dirt on the plate). */
export const Dust: React.FC<{ density?: number; seed?: string; scratches?: boolean }> = ({ density = 1, seed = "dust", scratches }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { palette } = useLook();
  const dark = palette.mode === "dark";
  const colour = dark ? palette.ink : palette.ink;
  const flick = Math.floor(frame / 5);
  const specks = useMemo(() => {
    const r = rng(seedOf(seed, "static"));
    const n = Math.round(60 * density);
    return Array.from({ length: n }, () => ({ x: r() * width, y: r() * height, s: 0.6 + r() * r() * 3.2, o: 0.15 + r() * 0.4, rot: r() * 180, hair: r() < 0.12 }));
  }, [density, seed, width, height]);
  const live = useMemo(() => {
    const r = rng(seedOf(seed, flick));
    return Array.from({ length: Math.round(10 * density) }, () => ({ x: r() * width, y: r() * height, s: 0.8 + r() * 2.5, o: 0.2 + r() * 0.5 }));
  }, [density, seed, flick, width, height]);
  const scratch = useMemo(() => {
    const r = rng(seedOf(seed, "scr", Math.floor(frame / 3)));
    return r() < 0.35 ? { x: r() * width, o: 0.08 + r() * 0.12 } : null;
  }, [seed, frame, width]);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={width} height={height}>
        {specks.map((d, i) =>
          d.hair ? (
            <path
              key={i}
              d={`M${d.x},${d.y} q${6 * d.s},${-4 * d.s} ${10 * d.s},${2 * d.s}`}
              stroke={colour}
              strokeWidth={0.7}
              fill="none"
              opacity={d.o * 0.7}
            />
          ) : (
            <ellipse key={i} cx={d.x} cy={d.y} rx={d.s} ry={d.s * 0.7} transform={`rotate(${d.rot} ${d.x} ${d.y})`} fill={colour} opacity={d.o * 0.6} />
          )
        )}
        {live.map((d, i) => (
          <circle key={`l${i}`} cx={d.x} cy={d.y} r={d.s} fill={dark ? "#ffffff" : "#000000"} opacity={d.o * 0.5} />
        ))}
        {scratches && scratch && <rect x={scratch.x} y={0} width={1.2} height={height} fill={colour} opacity={scratch.o} />}
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ amount?: number }> = ({ amount }) => {
  const { palette } = useLook();
  const a = amount ?? palette.vignette;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,${0.75 * a}) 100%)`,
      }}
    />
  );
};

/** The full print finish, in the right order. Put it last inside a Stage. */
export const PrintFinish: React.FC<{ still?: boolean; grain?: number }> = ({ still, grain }) => {
  const look = useLook();
  return (
    <>
      {look.texture.paper !== "none" && <PaperFiber kind={look.texture.paper} />}
      <Vignette />
      <Dust density={look.texture.dust} scratches={look.texture.scratches} seed={look.direction} />
      <Grain still={still} amount={grain} />
    </>
  );
};
