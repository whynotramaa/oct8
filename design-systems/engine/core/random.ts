// Deterministic randomness. Video frames must render identically on every machine and
// every re-render, so nothing in this system may call Math.random().

export function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: tiny, fast, good enough for jitter. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Combine any mix of strings and numbers into one seed. */
export function seedOf(...parts: Array<string | number>): number {
  return hashString(parts.join("|"));
}

/** Random value in [-1, 1] for a given seed. */
export function signed(seed: number): number {
  return rng(seed)() * 2 - 1;
}
