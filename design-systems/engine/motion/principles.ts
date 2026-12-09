import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MOTION } from "../tokens/motion";

// The 12 principles, as code. Each helper names the principle it serves so editors can
// reason about *why* a move looks right, not just tweak numbers.
//
//  1 Squash & stretch   squashStretch()
//  2 Anticipation       anticipate(), ANTICIPATE easing
//  3 Staging            one thing moves at a time; see GUIDELINES
//  4 Straight ahead / pose to pose   keyframes via interpolate(); boil for straight-ahead feel
//  5 Follow-through & overlapping    stagger(), spring presets with overshoot
//  6 Slow in & slow out SLOW_IN_OUT, EASE_OUT_HARD
//  7 Arcs               arcPoint()
//  8 Secondary action   handled per component (sparks, shadow, settle wobble)
//  9 Timing             MOTION.duration, hold frames (on twos)
// 10 Exaggeration       spring.pop overshoot, scale punch
// 11 Solid drawing      consistent light direction + shadow offsets in print/filters
// 12 Appeal             restraint: few moving parts, clear silhouettes

export const SLOW_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
export const EASE_OUT_HARD = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_HARD = Easing.bezier(0.7, 0, 0.84, 0);

/** Anticipation: dips below 0 before travelling to 1. */
export function anticipate(t: number, amount: number = MOTION.anticipation): number {
  const c = Math.max(0, Math.min(1, t));
  const back = amount * 10;
  // easeInOutBack-ish with tunable wind-up
  return c < 0.5
    ? (Math.pow(2 * c, 2) * ((back + 1) * 2 * c - back)) / 2
    : (Math.pow(2 * c - 2, 2) * ((back + 1) * (c * 2 - 2) + back) + 2) / 2;
}

/** Quantise a frame to holds (animate on twos/threes). */
export function hold(frame: number, n: number): number {
  return n <= 1 ? frame : Math.floor(frame / n) * n;
}

/** Progress 0..1 between two frames, eased, on holds. */
export function useProgress(start: number, duration: number, opts: { ease?: (t: number) => number; hold?: number } = {}) {
  const frame = hold(useCurrentFrame(), opts.hold ?? 1);
  return interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: opts.ease ?? SLOW_IN_OUT,
  });
}

export type SpringName = keyof typeof MOTION.spring;

/** Spring from `delay`, using a named preset. Can overshoot past 1 (that is the point). */
export function useSpring(delay = 0, preset: SpringName = "settle", opts: { hold?: number; durationInFrames?: number } = {}) {
  const frame = hold(useCurrentFrame(), opts.hold ?? 1);
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: MOTION.spring[preset], durationInFrames: opts.durationInFrames });
}

/** Non-hook spring for use inside loops. */
export function springAt(frame: number, fps: number, delay = 0, preset: SpringName = "settle") {
  return spring({ frame: frame - delay, fps, config: MOTION.spring[preset] });
}

/**
 * Squash & stretch from a spring value: when the value overshoots, the element
 * stretches along the motion axis and squashes across it, keeping its volume.
 */
export function squashStretch(value: number, intensity = 0.6): { sx: number; sy: number } {
  const over = value - 1;
  const s = 1 + over * intensity;
  return { sx: 1 / Math.sqrt(Math.max(0.2, s)), sy: Math.max(0.2, s) };
}

/** Follow-through: siblings start a little apart so motion overlaps. */
export function stagger(index: number, gap: number = MOTION.stagger.base) {
  return index * gap;
}

/** Arcs: living things move along curves. Quadratic arc between two points. */
export function arcPoint(from: [number, number], to: [number, number], t: number, lift = 0.25): [number, number] {
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const cx = mx;
  const cy = my - dist * lift;
  const u = 1 - t;
  return [u * u * from[0] + 2 * u * t * cx + t * t * to[0], u * u * from[1] + 2 * u * t * cy + t * t * to[1]];
}

/**
 * Number roll-up with a mechanical feel: fast at first, slowing into the final value,
 * and stepping on holds so digits tick rather than blur.
 */
export function useCountUp(to: number, start: number, duration: number, opts: { from?: number; hold?: number; decimals?: number } = {}) {
  const p = useProgress(start, duration, { ease: EASE_OUT_HARD, hold: opts.hold ?? 2 });
  const v = (opts.from ?? 0) + (to - (opts.from ?? 0)) * p;
  const d = opts.decimals ?? 0;
  return Number(v.toFixed(d));
}

export function formatNumber(n: number, opts: { decimals?: number; locale?: "en-US" | "en-IN" } = {}) {
  return n.toLocaleString(opts.locale ?? "en-US", { minimumFractionDigits: opts.decimals ?? 0, maximumFractionDigits: opts.decimals ?? 0 });
}

/** Cut-out animation wiggle: paper pieces settle with a tiny rotation, on holds. */
export function settleRotation(springValue: number, maxDeg = 4): number {
  return (1 - springValue) * maxDeg;
}
