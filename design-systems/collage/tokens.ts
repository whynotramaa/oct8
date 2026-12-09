import type { Look, Palette } from "../engine/look";

// COLLAGE: editorial paper collage. Torn colour shapes, halftone cut-outs with a white
// sticker edge, serif statements, caps kickers, a hand-drawn arrow doing the pointing.
// The Think School register, made calmer.

const newsprint: Palette = {
  id: "collage-newsprint",
  label: "Newsprint",
  mode: "light",
  bg: "#EDEAE2",
  paper: "#F7F5EF",
  ink: "#151515",
  inkSoft: "#4A4A4A",
  muted: "#CFCABD",
  spot: "#3FA97C", // mint
  spot2: "#EE6F61", // coral
  spot3: "#2D6BE4", // ballpoint blue
  highlight: "#F3E45A",
  series: ["#3FA97C", "#EE6F61", "#2D6BE4", "#C9B3E0", "#F3E45A"],
  rest: "#D9D5CA",
  duotone: ["#1A1A1A", "#F7F5EF"],
  grain: 0.35,
  vignette: 0.12,
};

const studioBlue: Palette = {
  id: "collage-blue",
  label: "Studio blue",
  mode: "dark",
  bg: "#2F7BD6",
  paper: "#F4F1EA",
  ink: "#FFFFFF",
  inkSoft: "#D3E4F8",
  muted: "#5A97E0",
  spot: "#F28B30",
  spot2: "#FFFFFF",
  spot3: "#174E9A",
  highlight: "#F3E45A",
  series: ["#F28B30", "#FFFFFF", "#174E9A", "#9CC7F0"],
  rest: "#5A97E0",
  duotone: ["#1B1B1B", "#F4F1EA"],
  grain: 0.4,
  vignette: 0.15,
};

const carbon: Palette = {
  id: "collage-carbon",
  label: "Carbon",
  mode: "dark",
  bg: "#1A1917",
  paper: "#EFEBE1",
  ink: "#F2EEE4",
  inkSoft: "#A8A396",
  muted: "#34322E",
  spot: "#58C493",
  spot2: "#F2857A",
  spot3: "#6E9BF2",
  highlight: "#F3E45A",
  series: ["#58C493", "#F2857A", "#6E9BF2", "#D8C6EC"],
  rest: "#3A3833",
  duotone: ["#1A1917", "#EFEBE1"],
  grain: 0.45,
  vignette: 0.3,
};

const mono: Palette = {
  id: "collage-mono",
  label: "Mono",
  mode: "light",
  bg: "#F2F1ED",
  paper: "#FFFFFF",
  ink: "#111111",
  inkSoft: "#555555",
  muted: "#D4D4D0",
  spot: "#111111",
  spot2: "#777777",
  spot3: "#B5B5B0",
  highlight: "#DADAD5",
  series: ["#111111", "#777777", "#B5B5B0"],
  rest: "#E2E2DE",
  duotone: ["#111111", "#FFFFFF"],
  grain: 0.3,
  vignette: 0.1,
  monochrome: true,
};

export const COLLAGE_PALETTES = { newsprint, studioBlue, carbon, mono };

export const COLLAGE: Look = {
  direction: "collage",
  name: "Collage",
  palette: newsprint,
  type: {
    display: '"DM Serif Display", "Instrument Serif", Georgia, serif',
    headline: '"Instrument Serif", "DM Serif Display", Georgia, serif',
    body: '"Matter", "Figtree", system-ui, sans-serif',
    label: '"Matter", "Figtree", system-ui, sans-serif',
    numeral: '"Space Grotesk", "Figtree", sans-serif',
    hand: '"Caveat", "Pecita", cursive',
  },
  labelTracking: "0.12em",
  nib: "pen",
  texture: { paper: "newsprint", dust: 0.4, scratches: false, halftone: true },
  hold: 2,
};
