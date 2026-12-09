import React from "react";
import { AbsoluteFill } from "remotion";
import { Stage } from "../Stage";
import type { Look, Palette, TypeRoles } from "../look";
import { Kicker, T } from "../type/Text";
import { CtaButton, HighlightLabel, LowerThird, NumberBlock } from "../components/Editorial";
import { IsotypeRow, StatCallout } from "../components/Data";
import { Icon } from "../icons/Icon";
import { CircleMark, HandArrow, Underline } from "../annotate/Ink";
import type { IconName } from "../icons/library";
import { inkOn } from "../tokens/colors";

export const BOARD = { width: 2400, height: 1500 };

const ROLES: Array<[keyof TypeRoles, string]> = [
  ["display", "Display"],
  ["headline", "Headline"],
  ["body", "Body"],
  ["label", "Label"],
  ["numeral", "Numeral"],
  ["hand", "Hand"],
];

const SAMPLE: Record<keyof TypeRoles, string> = {
  display: "THE BIG STORY",
  headline: "Where the money went",
  body: "Explain once, clearly, then show it.",
  label: "Source · 2024 survey",
  numeral: "₹42,00,000  73%",
  hand: "look here →",
};

const Swatch: React.FC<{ p: Palette; active: boolean; look: Look }> = ({ p, active, look }) => (
  <div style={{ width: 236 }}>
    <div style={{ height: 210, background: p.bg, position: "relative", outline: active ? `4px solid ${p.mode === "dark" ? "#fff" : "#111"}` : undefined, outlineOffset: 6 }}>
      <div style={{ position: "absolute", left: 18, top: 14, fontFamily: look.type.display, fontSize: 72, color: p.ink }}>Aa</div>
      <div style={{ position: "absolute", left: 18, top: 112, width: 120, height: 44, background: p.paper, display: "flex", alignItems: "center", paddingLeft: 10, fontFamily: look.type.label, fontSize: 14, letterSpacing: "0.1em", color: inkOn(p.paper) }}>PAPER</div>
      <div style={{ position: "absolute", right: 16, top: 18, display: "flex", flexDirection: "column", gap: 8 }}>
        {[p.spot, p.spot2, p.spot3, p.highlight].map((c, i) => (
          <div key={i} style={{ width: 40, height: 40, borderRadius: 20, background: c, border: "2px solid rgba(127,127,127,0.35)" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 18, bottom: 16, right: 16, display: "flex", height: 22 }}>
        {p.series.map((c, i) => (
          <div key={i} style={{ flex: 1, background: c }} />
        ))}
      </div>
    </div>
    <div style={{ fontFamily: look.type.label, fontSize: 17, letterSpacing: "0.14em", textTransform: "uppercase", marginTop: 14, color: "inherit" }}>
      {p.label} · {p.mode}
    </div>
    <div style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: 14, opacity: 0.7, marginTop: 4 }}>
      {p.bg} {p.spot}
    </div>
  </div>
);

export const DirectionBoard: React.FC<{ look: Look; palette: Palette; palettes: Palette[]; blurb: string; icons: IconName[] }> = ({ look, palette, palettes, blurb, icons }) => {
  const p = palette;
  return (
    <Stage look={look} palette={p}>
      <AbsoluteFill style={{ padding: "70px 90px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 36 }}>
          <T role="display" size={124}>{look.name}</T>
          <Kicker text={`Direction · ${p.label} palette`} size={22} color={p.spot} />
        </div>
        <T role="body" size={30} color={p.inkSoft} style={{ maxWidth: 1250, marginTop: 10 }}>{blurb}</T>

        {/* palettes */}
        <Kicker text="Palettes" size={18} style={{ marginTop: 56 }} />
        <div style={{ display: "flex", gap: 26, marginTop: 20, color: p.ink }}>
          {palettes.map((q) => (
            <Swatch key={q.id} p={q} active={q.id === p.id} look={look} />
          ))}
        </div>

        {/* type */}
        <Kicker text="Type roles" size={18} style={{ marginTop: 70 }} />
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 8, width: 1150 }}>
          {ROLES.map(([role, name]) => (
            <div key={role} style={{ display: "flex", alignItems: "baseline", gap: 26, borderTop: `1px solid ${p.muted}`, paddingTop: 10 }}>
              <div style={{ width: 160, fontFamily: '"IBM Plex Mono", monospace', fontSize: 16, color: p.inkSoft, textTransform: "uppercase", letterSpacing: "0.1em" }}>{name}</div>
              <T role={role} size={role === "display" ? 62 : role === "label" ? 22 : role === "body" ? 30 : 46}>{SAMPLE[role]}</T>
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* components column */}
      <div style={{ position: "absolute", left: 1400, top: 300, width: 920 }}>
        <Kicker text="Components" size={18} />
      </div>
      <LowerThird name={look.direction === "collage" ? "Asha Verma" : "ASHA VERMA"} role="Field reporter" x={1400} y={360} />
      <StatCallout label="Average cost" value={128450} prefix="₹" locale="en-IN" size={58} source="Illustrative" style={{ position: "absolute", left: 1400, top: 590 }} />
      <div style={{ position: "absolute", left: 1940, top: 600 }}>
        <NumberBlock n={3} size={96} />
      </div>
      <div style={{ position: "absolute", left: 1400, top: 820, display: "flex", gap: 30, alignItems: "center" }}>
        <HighlightLabel text="Read this twice" size={28} />
        <T role="hand" size={52} color={p.spot}>
          nice!
        </T>
      </div>
      <div style={{ position: "absolute", left: 1400, top: 930, display: "flex", gap: 26 }}>
        <CtaButton kind="subscribe" size={0.9} />
        <CtaButton kind="like" size={0.9} />
        <CtaButton kind="follow" size={0.9} />
      </div>
      <div style={{ position: "absolute", left: 1400, top: 1070, display: "flex", gap: 34 }}>
        {icons.map((n, i) => (
          <Icon key={n} name={n} size={96} color={p.ink} spot={i % 2 === 0 ? p.series[i % p.series.length] : undefined} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 1400, top: 1230 }}>
        <IsotypeRow count={20} highlight={[{ from: 0, to: 6, color: p.spot }, { from: 6, to: 9, color: p.spot3 }]} size={60} />
      </div>
      <CircleMark cx={2210} cy={650} rx={130} ry={80} color={p.spot} still />
      <HandArrow from={[2250, 820]} to={[2130, 700]} bend={0.3} color={p.spot} still />
      <Underline x={1400} y={1340} width={600} variant="wave" color={p.spot3} still />
    </Stage>
  );
};
