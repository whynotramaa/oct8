// Motion tokens, built on the 12 principles of animation (Thomas & Johnston, the Disney
// and later Pixar canon). Values are in frames at 30fps.

export const FPS = 30;

export const MOTION = {
  /** Frames between boil re-draws (10 drawings per second). */
  boilStep: 3,
  /** Hold every pose this many frames when animating "on twos". */
  holdFrames: 2,

  duration: {
    blink: 4,
    quick: 8,
    base: 14,
    slow: 24,
    linger: 40,
  },

  /** How long writing takes. Handwriting has a speed; respect it or it looks typed. */
  writing: {
    framesPerChar: 1.6, // ~19 characters/second, a confident hand
    framesPerIconStroke: 7,
    minIcon: 14,
  },

  /** Remotion spring configs. Named by the principle they serve. */
  spring: {
    // squash & stretch + exaggeration: snappy with visible overshoot
    pop: { damping: 9, stiffness: 170, mass: 0.7 },
    // follow-through: settles with one soft bounce
    settle: { damping: 15, stiffness: 120, mass: 0.9 },
    // weight: big things move late and stop hard
    heavy: { damping: 20, stiffness: 90, mass: 1.6 },
    // appeal: loose, characterful
    wobbly: { damping: 6, stiffness: 140, mass: 0.6 },
    // staging: calm, no overshoot, for things that should not steal focus
    calm: { damping: 200, stiffness: 100, mass: 1 },
  },

  /** Stagger between siblings so motion overlaps instead of marching in lockstep. */
  stagger: { tight: 2, base: 4, loose: 7 },

  /** Anticipation: fraction of a move spent going the wrong way first. */
  anticipation: 0.12,
} as const;
