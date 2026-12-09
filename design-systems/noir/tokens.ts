import type { Look, Palette } from "../engine/look";

// NOIR: cinematic cut-paper. Flat silhouettes, one blazing spot colour against deep
// navy, heavy grain. Think title sequences and investigative long-form.

const midnight: Palette = {
  id: "noir-midnight",
  label: "Midnight",
  mode: "dark",
  bg: "#0E1522",
  paper: "#1A2636",
  ink: "#E8E2D2",
  inkSoft: "#8FA3AE",
  muted: "#2E4150",
  spot: "#F4A21C",
  spot2: "#E5472B",
  spot3: "#2AA3B8",
  highlight: "#F4A21C",
  series: ["#F4A21C", "#2AA3B8", "#E5472B", "#8FA3AE", "#E8E2D2"],
  rest: "#2E4150",
  duotone: ["#0E1522", "#9FC2C8"],
  grain: 0.55,
  vignette: 0.55,
};

const ultramarine: Palette = {
  id: "noir-ultramarine",
  label: "Ultramarine",
  mode: "dark",
  bg: "#1B38C9",
  paper: "#E6DCC4",
  ink: "#EDE4CC",
  inkSoft: "#B9C2EC",
  muted: "#3150D6",
  spot: "#EDE4CC",
  spot2: "#FFFFFF",
  spot3: "#0B1A6E",
  highlight: "#EDE4CC",
  series: ["#EDE4CC", "#0B1A6E", "#8FA0F0", "#FFFFFF"],
  rest: "#3150D6",
  duotone: ["#1B38C9", "#EDE4CC"],
  grain: 0.7,
  vignette: 0.25,
};

const crimson: Palette = {
  id: "noir-crimson",
  label: "Crimson",
  mode: "dark",
  bg: "#9E2A20",
  paper: "#E7D7B8",
  ink: "#F1E6D0",
  inkSoft: "#E3B9A4",
  muted: "#7E2018",
  spot: "#F1E6D0",
  spot2: "#1F2A2E",
  spot3: "#2D4A55",
  highlight: "#F1E6D0",
  series: ["#F1E6D0", "#1F2A2E", "#2D4A55", "#E3B9A4"],
  rest: "#7E2018",
  duotone: ["#5C150F", "#E7D7B8"],
  grain: 0.75,
  vignette: 0.45,
};

const bone: Palette = {
  id: "noir-bone",
  label: "Bone",
  mode: "light",
  bg: "#E9E3D3",
  paper: "#F4EFE3",
  ink: "#14202C",
  inkSoft: "#4D5E69",
  muted: "#C9C0AC",
  spot: "#E0861A",
  spot2: "#D2412A",
  spot3: "#1E7F92",
  highlight: "#F4A21C",
  series: ["#E0861A", "#1E7F92", "#D2412A", "#4D5E69"],
  rest: "#C9C0AC",
  duotone: ["#14202C", "#E9E3D3"],
  grain: 0.5,
  vignette: 0.2,
};

const mono: Palette = {
  id: "noir-mono",
  label: "Mono",
  mode: "dark",
  bg: "#101010",
  paper: "#1C1C1C",
  ink: "#EDEDED",
  inkSoft: "#9A9A9A",
  muted: "#333333",
  spot: "#FFFFFF",
  spot2: "#BDBDBD",
  spot3: "#6E6E6E",
  highlight: "#FFFFFF",
  series: ["#FFFFFF", "#9A9A9A", "#5A5A5A"],
  rest: "#333333",
  duotone: ["#101010", "#EDEDED"],
  grain: 0.6,
  vignette: 0.5,
  monochrome: true,
};

export const NOIR_PALETTES = { midnight, ultramarine, crimson, bone, mono };

export const NOIR: Look = {
  direction: "noir",
  name: "Noir",
  palette: midnight,
  type: {
    display: '"Bebas Neue", "Oswald", sans-serif',
    headline: '"Oswald", sans-serif',
    body: '"Space Grotesk", system-ui, sans-serif',
    label: '"Oswald", sans-serif',
    numeral: '"Bebas Neue", "Oswald", sans-serif',
    hand: '"Pecita", "Caveat", cursive',
  },
  labelTracking: "0.32em",
  nib: "brush",
  texture: { paper: "fiber", dust: 1, scratches: true, halftone: false },
  hold: 2,
};
