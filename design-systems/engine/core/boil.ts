import { useCurrentFrame } from "remotion";
import { MOTION } from "../tokens/motion";

/**
 * Line boil: in hand-drawn animation every drawing is traced again by hand, so even a
 * "still" line shimmers slightly from drawing to drawing. We fake it by re-seeding the
 * jitter every `step` frames. At 30fps a step of 3 gives 10 drawings per second, which
 * reads as alive without becoming noisy.
 *
 * Pass `still` to freeze the boil (thumbnails, print, or a deliberate calm moment).
 */
export function useBoil(opts: { step?: number; still?: boolean; offset?: number } = {}): number {
  const frame = useCurrentFrame();
  if (opts.still) return 0;
  const step = opts.step ?? MOTION.boilStep;
  return Math.floor((frame + (opts.offset ?? 0)) / step);
}

/**
 * Animate "on twos": hold each pose for n frames. Hand-drawn work is almost never animated
 * on ones; smooth 30/60fps interpolation is exactly what makes a drawing look digital.
 */
export function onTwos(frame: number, n = MOTION.holdFrames): number {
  return Math.floor(frame / n) * n;
}

export function useSteppedFrame(n = MOTION.holdFrames): number {
  return onTwos(useCurrentFrame(), n);
}
