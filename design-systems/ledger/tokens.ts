import type { Look, Palette } from "../engine/look";

// LEDGER: the data desk. Warm archive paper, condensed numerals, one red that means
// "look here", Isotype pictograms, every number with a source line under it.

const archive: Palette = {
  id: "ledger-archive",
  label: "Archive",
  mode: "light",
  bg: "#E7E3D8",
  paper: "#F1EEE6",
  ink: "#1C1C1A",
  inkSoft: "#5B5B55",
  muted: "#C6C1B3",
  spot: "#CF4A2B", // data red
  spot2: "#4A5763", // slate blocks
  spot3: "#2F6DB5",
  highlight: "#F2E04A",
  series: ["#CF4A2B", "#2F6DB5", "#E9B935", "#5E8A5A", "#6B4A3A", "#4A5763"],
  rest: "#CFC8B6",
  duotone: ["#3E4852", "#F1EEE6"],
  grain: 0.3,
  vignette: 0.12,
};

const slate: Palette = {
  id: "ledger-slate",
  label: "Slate",
  mode: "dark",
  bg: "#1D2329",
  paper: "#262E35",
  ink: "#ECE8DE",
  inkSoft: "#9AA4AC",
  muted: "#3A454F",
  spot: "#F0643F",
  spot2: "#8796A3",
  spot3: "#5AA2E8",
  highlight: "#F2D64A",
  series: ["#F0643F", "#5AA2E8", "#F2C14A", "#7DB377", "#B48A70"],
  rest: "#39434C",
  duotone: ["#1D2329", "#ECE8DE"],
  grain: 0.35,
  vignette: 0.3,
};

const signal: Palette = {
  id: "ledger-signal",
  label: "Signal blue",
  mode: "light",
  bg: "#EDEFF1",
  paper: "#FFFFFF",
  ink: "#0F2A4A",
  inkSoft: "#5A6E85",
  muted: "#C9D3DE",
  spot: "#2B6FD6",
  spot2: "#0F2A4A",
  spot3: "#E2533A",
  highlight: "#F2E04A",
  series: ["#2B6FD6", "#E2533A", "#0F2A4A", "#7FB0F0"],
  rest: "#D6DDE5",
  duotone: ["#2B6FD6", "#EDEFF1"],
  grain: 0.25,
  vignette: 0.1,
};

const mono: Palette = {
  id: "ledger-mono",
  label: "Mono",
  mode: "light",
  bg: "#EFEDE8",
  paper: "#FAF9F6",
  ink: "#141414",
  inkSoft: "#5C5C5C",
  muted: "#CBC8C1",
  spot: "#141414",
  spot2: "#6B6B6B",
  spot3: "#A8A8A8",
  highlight: "#D9D6CF",
  series: ["#141414", "#6B6B6B", "#A8A8A8"],
  rest: "#D9D6CF",
  duotone: ["#141414", "#FAF9F6"],
  grain: 0.25,
  vignette: 0.1,
  monochrome: true,
};

export const LEDGER_PALETTES = { archive, slate, signal, mono };

export const LEDGER: Look = {
  direction: "ledger",
  name: "Ledger",
  palette: archive,
  type: {
    display: '"Oswald", "Bebas Neue", sans-serif',
    headline: '"Fraunces", Georgia, serif',
    body: '"Haffer", "Inter Tight", system-ui, sans-serif',
    label: '"IBM Plex Mono", monospace',
    numeral: '"Oswald", "Bebas Neue", sans-serif',
    hand: '"Caveat", cursive',
  },
  labelTracking: "0.22em",
  nib: "fineliner",
  texture: { paper: "smooth", dust: 0.25, scratches: false, halftone: false },
  hold: 1,
};
