import { createContext, useContext } from "react";
import type { Nib } from "./core/ink";

// A Look is everything a component needs to know to belong to a design direction:
// palette, type roles, print texture and the default annotation pen. Components never
// hard-code colours or fonts; they read the Look.

export type DirectionId = "noir" | "collage" | "ledger";

export type Palette = {
  id: string;
  label: string;
  mode: "light" | "dark";
  bg: string; // the stage
  paper: string; // cards, cut-outs, tiles
  ink: string; // primary text and line
  inkSoft: string; // secondary text
  muted: string; // de-emphasised data, rules
  spot: string; // the one loud ink
  spot2: string;
  spot3: string;
  highlight: string; // highlighter / label box
  /** Ordered chart series; first is the hero. */
  series: string[];
  /** The "everything else" colour in a chart (Isotype grey, others, rest of the world). */
  rest: string;
  /** Duotone pair for photos/illustrations: [shadow, light]. */
  duotone: [string, string];
  /** Print texture strength 0..1. */
  grain: number;
  vignette: number;
  monochrome?: boolean;
};

export type TypeRoles = {
  /** Biggest moments: titles, chapter cards. */
  display: string;
  /** Headlines and statements. */
  headline: string;
  /** Running text, explanations. */
  body: string;
  /** Small caps labels, kickers, credits, sources. */
  label: string;
  /** Numbers that are the story. */
  numeral: string;
  /** Handwritten notes and annotations. */
  hand: string;
};

export type Look = {
  direction: DirectionId;
  name: string;
  palette: Palette;
  type: TypeRoles;
  /** Letter spacing for label role (tracked caps are a signature of all three). */
  labelTracking: string;
  /** Default pen for hand annotations. */
  nib: Nib;
  /** Texture recipe. */
  texture: {
    paper: "smooth" | "newsprint" | "fiber" | "none";
    dust: number; // specks per megapixel-ish
    scratches: boolean;
    halftone: boolean;
  };
  /** Motion flavour: how many frames each pose is held (1 = smooth, 2-3 = cut-out). */
  hold: number;
};

export const LookContext = createContext<Look | null>(null);

export function useLook(): Look {
  const look = useContext(LookContext);
  if (!look) throw new Error("Wrap compositions in <Stage look={...}> or <LookContext.Provider>.");
  return look;
}

export function withPalette(look: Look, palette: Palette): Look {
  return { ...look, palette };
}
