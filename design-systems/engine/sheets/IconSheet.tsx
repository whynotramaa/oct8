import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Stage } from "../Stage";
import type { Look, Palette } from "../look";
import { Icon } from "../icons/Icon";
import { ICON_NAMES } from "../icons/library";
import type { Nib } from "../core/ink";

export const ICON_SHEET = { width: 2400, height: 1500, cols: 13 };

/** Every icon, written on in a diagonal wave. Last frame doubles as the print sheet. */
export const IconSheet: React.FC<{ look: Look; palette?: Palette; nib?: Nib; title?: string; spotEvery?: number }> = ({ look, palette, nib, title = "Hand-drawn icons", spotEvery = 0 }) => {
  const frame = useCurrentFrame();
  const p = palette ?? look.palette;
  const { cols } = ICON_SHEET;
  const cell = 170;
  const left = (ICON_SHEET.width - cols * cell) / 2;
  return (
    <Stage look={look} palette={p}>
      <AbsoluteFill style={{ padding: "70px 0 0 0" }}>
        <div style={{ marginLeft: left, display: "flex", alignItems: "baseline", gap: 28 }}>
          <div style={{ fontFamily: look.type.display, fontSize: 84, lineHeight: 1, color: p.ink }}>{title}</div>
          <div style={{ fontFamily: look.type.label, fontSize: 22, letterSpacing: look.labelTracking, textTransform: "uppercase", color: p.inkSoft }}>
            {ICON_NAMES.length} icons · 100-unit grid · nib: {nib ?? look.nib}
          </div>
        </div>
        <div style={{ position: "absolute", left, top: 210, display: "grid", gridTemplateColumns: `repeat(${cols}, ${cell}px)`, rowGap: 16 }}>
          {ICON_NAMES.map((name, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const start = (col + row) * 3;
            const progress = Math.max(0, Math.min(1, (frame - start) / 22));
            const spot = spotEvery && i % spotEvery === 0 ? p.series[(i / spotEvery) % p.series.length] : undefined;
            return (
              <div key={name} style={{ height: 190, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <Icon name={name} size={112} nib={nib} progress={progress} color={p.ink} spot={spot} />
                <div style={{ fontFamily: look.type.label, fontSize: 17, letterSpacing: "0.08em", color: p.inkSoft, opacity: progress }}>{name}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </Stage>
  );
};
