// Colour tokens. Hand-drawn work lives on paper, so nothing here is pure white or pure
// black except the monochrome themes, which exist precisely for that stark look.

export type Hex = `#${string}`;

function toRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
function toHex([r, g, b]: number[]): Hex {
  return `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}` as Hex;
}
/** Linear-light mix: blends look like layered ink, not muddy sRGB averages. */
export function mix(a: string, b: string, t: number): Hex {
  const lin = (c: number) => Math.pow(c / 255, 2.2);
  const out = (c: number) => Math.pow(c, 1 / 2.2) * 255;
  const A = toRgb(a).map(lin);
  const B = toRgb(b).map(lin);
  return toHex(A.map((v, i) => out(v + (B[i] - v) * t)));
}
export function alpha(hex: string, a: number): string {
  const [r, g, b] = toRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

const PAPER_WHITE = "#FBF8F1";
const INK_BLACK = "#191714";

/** 9-step scale: 50 is a whisper of tint on paper, 900 is the colour soaked into ink. */
function scale(base: string) {
  return {
    50: mix(base, PAPER_WHITE, 0.9),
    100: mix(base, PAPER_WHITE, 0.78),
    200: mix(base, PAPER_WHITE, 0.6),
    300: mix(base, PAPER_WHITE, 0.4),
    400: mix(base, PAPER_WHITE, 0.2),
    500: base as Hex,
    600: mix(base, INK_BLACK, 0.18),
    700: mix(base, INK_BLACK, 0.36),
    800: mix(base, INK_BLACK, 0.54),
    900: mix(base, INK_BLACK, 0.7),
  } as const;
}

/** Named after the tool that would make the mark on paper. */
export const BASE = {
  highlighter: "#FFD23F", // yellow marker, the signature
  redPen: "#E2463B", // corrections, CTAs, "this matters"
  ballpoint: "#2C62D6", // annotations, links, the second voice
  leaf: "#2E9E64", // growth, correct, positive deltas
  tangerine: "#F2862B", // warnings, energy
  bubblegum: "#EE5FA0", // reactions, likes
  grape: "#7357E8", // ideas, magic, premium
  teal: "#16A39A", // calm data series
  graphite: "#6B6760", // neutral pencil
} as const;

export type Swatch = keyof typeof BASE;
export const PALETTE = Object.fromEntries(
  Object.entries(BASE).map(([k, v]) => [k, scale(v)])
) as { [K in Swatch]: ReturnType<typeof scale> };

/** Order used for chart series so adjacent bars never share a hue family. */
export const SERIES: Swatch[] = ["ballpoint", "redPen", "leaf", "tangerine", "grape", "teal", "bubblegum"];

export const NEUTRALS = {
  paper: "#F4EEE1",
  paperDeep: "#EBE3D1",
  paperWhite: PAPER_WHITE,
  ink: INK_BLACK,
  inkSoft: "#4E4942",
  pencil: "#8D877C",
  rule: "#B9CBE3", // notebook ruling
  margin: "#E59C97", // notebook margin line
  slate: "#1E2321", // chalkboard
  slateDeep: "#161A18",
  chalk: "#F2EFE6",
  chalkSoft: "#B8B4AA",
  night: "#14120F",
  nightSurface: "#211E1A",
} as const;

/** Relative luminance check; used to pick readable ink on any surface. */
export function isLight(hex: string): boolean {
  const [r, g, b] = toRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

/** Near-black or near-white, whichever reads on `bg`. */
export function inkOn(bg: string, dark = "#151515", light = "#F6F3EC"): string {
  return isLight(bg) ? dark : light;
}
