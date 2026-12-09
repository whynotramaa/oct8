import React from "react";
import { AbsoluteFill } from "remotion";
import { LookContext, type Look, type Palette } from "./look";
import { PrintFilters } from "./print/filters";
import { PrintFinish } from "./print/Texture";

/**
 * Root of every frame. Provides the Look, paints the stage colour, mounts the print
 * filters, and lays the print finish (fibre, vignette, dust, grain) over the content.
 */
export const Stage: React.FC<{
  look: Look;
  palette?: Palette;
  still?: boolean;
  finish?: boolean;
  grain?: number;
  background?: string;
  children?: React.ReactNode;
}> = ({ look, palette, still, finish = true, grain, background, children }) => {
  const l = palette ? { ...look, palette } : look;
  const p = l.palette;
  return (
    <LookContext.Provider value={l}>
      <AbsoluteFill style={{ background: background ?? p.bg, color: p.ink, overflow: "hidden" }}>
        <PrintFilters duotones={[p.duotone]} />
        {children}
        {finish && <PrintFinish still={still} grain={grain} />}
      </AbsoluteFill>
    </LookContext.Provider>
  );
};

/** Swap the palette for a subtree (e.g. a light card inside a dark scene). */
export const WithPalette: React.FC<{ palette: Palette; children: React.ReactNode }> = ({ palette, children }) => (
  <LookContext.Consumer>{(look) => <LookContext.Provider value={{ ...(look as Look), palette }}>{children}</LookContext.Provider>}</LookContext.Consumer>
);
