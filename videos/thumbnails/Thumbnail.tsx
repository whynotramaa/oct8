import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage } from "../../design-systems/engine/Stage";
import type { Look, Palette } from "../../design-systems/engine/look";
import { T, Kicker } from "../../design-systems/engine/type/Text";
import { HighlightLabel, LightSlab } from "../../design-systems/engine/components/Editorial";
import { TornPaper } from "../../design-systems/engine/print/Torn";
import { HandArrow } from "../../design-systems/engine/annotate/Ink";
import { Icon } from "../../design-systems/engine/icons/Icon";
import type { IconName } from "../../design-systems/engine/icons/library";
import { inkOn } from "../../design-systems/engine/tokens/colors";

// 1280x720 YouTube thumbnail, one layout per direction. Rendered as a still.
// Rule for all three: max 4 words of headline, one number, one pointer.

export type ThumbProps = { look: Look; palette: Palette; title: string; stat: string; kicker: string; icon: IconName };

export const Thumbnail: React.FC<ThumbProps> = ({ look, palette: p, title, stat, kicker, icon }) => (
  <Stage look={look} palette={p} still>
    {look.direction === "noir" && (
      <>
        <LightSlab x={820} width={240} height={720} start={-60} />
        <div style={{ position: "absolute", left: 850, top: 230 }}>
          <Icon name={icon} size={180} color={inkOn(p.spot)} nib="marker" still />
        </div>
        <AbsoluteFill style={{ padding: "70px 60px", justifyContent: "flex-end" }}>
          <Kicker text={kicker} bullets size={22} color={p.spot} start={-60} />
          <T role="display" size={150} style={{ maxWidth: 760, lineHeight: 0.9, marginTop: 8 }}>{title}</T>
          <T role="numeral" size={96} color={p.spot} style={{ position: "absolute", left: 60, top: 50 }}>{stat}</T>
        </AbsoluteFill>
      </>
    )}
    {look.direction === "collage" && (
      <>
        <div style={{ position: "absolute", left: 60, top: 90, transform: "rotate(-3deg)" }}>
          <TornPaper width={500} height={540} color={p.spot} seed="thumb" />
        </div>
        <div style={{ position: "absolute", left: 150, top: 190 }}>
          <Icon name={icon} size={320} color="#151515" spot={p.highlight} still />
        </div>
        <div style={{ position: "absolute", left: 640, top: 120, width: 600 }}>
          <HighlightLabel text={kicker} size={28} start={-60} />
          <T role="display" size={112} style={{ marginTop: 18, lineHeight: 0.95 }}>{title}</T>
          <T role="numeral" size={84} color={p.spot2} style={{ marginTop: 20 }}>{stat}</T>
        </div>
        <HandArrow from={[700, 620]} to={[560, 520]} bend={-0.4} loop color={p.spot3} still />
      </>
    )}
    {look.direction === "ledger" && (
      <AbsoluteFill style={{ padding: 70 }}>
        <Kicker text={kicker} size={22} color={p.inkSoft} start={-60} />
        <div style={{ display: "flex", alignItems: "flex-end", gap: 40, marginTop: 30 }}>
          <div style={{ background: p.spot, padding: "10px 30px 0" }}>
            <T role="numeral" size={230} color="#FFFFFF">{stat}</T>
          </div>
          <Icon name={icon} size={200} color={p.ink} still />
        </div>
        <T role="headline" size={84} style={{ marginTop: 40, maxWidth: 1100 }}>{title}</T>
      </AbsoluteFill>
    )}
  </Stage>
);
