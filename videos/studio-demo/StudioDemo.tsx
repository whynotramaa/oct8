import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Stage } from "../../design-systems/engine/Stage";
import { NOIR, NOIR_PALETTES } from "../../design-systems/noir/tokens";
import { COLLAGE, COLLAGE_PALETTES } from "../../design-systems/collage/tokens";
import { LEDGER, LEDGER_PALETTES } from "../../design-systems/ledger/tokens";
import { Boardroom, Skyline } from "../../design-systems/noir/scenes";
import { Kicker, Reveal, T } from "../../design-systems/engine/type/Text";
import { BlockWipe, CtaButton, Cursor, HighlightLabel, LowerThird, NumberBlock, SpeedBurst, TearWipe } from "../../design-systems/engine/components/Editorial";
import { BlockBars, FadeBars, Hemicycle, IsotypeRow, Source, StatCallout, YearMarker } from "../../design-systems/engine/components/Data";
import { CircleMark, EqualsMark, HandArrow, Highlighter, Underline } from "../../design-systems/engine/annotate/Ink";
import { TornPaper } from "../../design-systems/engine/print/Torn";
import { Bank, Factory, Tower, Walker } from "../../design-systems/engine/illustrate/props";
import { MorphIcon } from "../../design-systems/engine/icons/Icon";
import type { IconName } from "../../design-systems/engine/icons/library";
import { springAt } from "../../design-systems/engine/motion/principles";

// The studio reel: one engine, three directions. Every number on screen is
// illustrative and labelled as such.

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const prog = (f: number, a: number, d: number) => clamp((f - a) / d);

// ---------------------------------------------------------------- scenes

const S1Boardroom: React.FC = () => (
  <Stage look={NOIR} palette={NOIR_PALETTES.midnight}>
    <Boardroom />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 110 }}>
      <Kicker text="A studio design system" bullets start={40} size={24} color={NOIR_PALETTES.midnight.spot} />
      <Reveal text="THE EDITING STATION" role="display" size={150} start={48} stagger={5} style={{ marginTop: 10 }} />
    </AbsoluteFill>
  </Stage>
);

const S2Burst: React.FC = () => {
  const f = useCurrentFrame();
  const fall = f * 1.4;
  return (
    <Stage look={NOIR} palette={NOIR_PALETTES.midnight}>
      <SpeedBurst cx={1120} cy={430} colors={[NOIR_PALETTES.midnight.muted, NOIR_PALETTES.midnight.spot2, NOIR_PALETTES.midnight.bg]} />
      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        <g transform={`translate(${1040 + fall * 0.3} ${300 + fall}) rotate(${-40 + f * 0.8})`}>
          <Walker color={NOIR_PALETTES.midnight.spot2} h={260} phase={f * 0.5} />
        </g>
      </svg>
      <CircleMark cx={1150 + fall * 0.3} cy={440 + fall} rx={220} ry={190} progress={prog(f, 26, 18)} color={NOIR_PALETTES.midnight.spot} nib="brush" weight={1.1} />
      <LowerThird name="CUT-PAPER NOIR" role="Direction 01" start={14} x={130} y={780} />
    </Stage>
  );
};

const S3Collage: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = COLLAGE_PALETTES.newsprint;
  const slide = springAt(f, fps, 0, "settle");
  const drop = springAt(f, fps, 10, "pop");
  return (
    <Stage look={COLLAGE} palette={p}>
      <div style={{ position: "absolute", left: 130 - (1 - slide) * 700, top: 230, transform: `rotate(${-3 + (1 - slide) * -8}deg)` }}>
        <TornPaper width={640} height={560} color={p.spot} seed="mint" />
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", overflow: "visible" }}>
        <g transform={`translate(190 ${300 - (1 - drop) * 300}) scale(1.32)`} filter="url(#cutout)" opacity={clamp(drop * 3)}>
          <Bank ink="#151515" paper="#F7F5EF" label="BANK" id="b1" />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 1000, top: 250 }}>
        <Reveal text="Free banking" role="display" size={104} start={20} />
      </div>
      <EqualsMark x={1008} y={400} width={84} gap={18} progress={prog(f, 40, 8)} color={p.spot2} weight={1.1} />
      <div style={{ position: "absolute", left: 1000, top: 450 }}>
        <Reveal text="You pay in [[data]]" role="display" size={104} start={52} accent={p.spot2} accentItalic />
      </div>
      <HandArrow from={[985, 560]} to={[790, 470]} bend={-0.35} loop progress={prog(f, 80, 22)} color={p.spot} nib="pen" weight={1.2} />
      <div style={{ position: "absolute", left: 1000, top: 660, display: "flex", gap: 34, alignItems: "flex-start" }}>
        <NumberBlock n={2} start={120} size={104} color={p.spot3} />
        <div>
          <Reveal text="Read the fine print" role="headline" size={70} start={128} />
          <HighlightLabel text="Before you sign" start={146} size={28} style={{ marginTop: 30 }} />
        </div>
      </div>
      <Underline x={1338} y={744} width={232} variant="wave" progress={prog(f, 165, 14)} color={p.spot3} />
      <LowerThird name="Paper collage" role="Direction 02" start={190} x={130} y={850} />
    </Stage>
  );
};

const S4Ledger: React.FC = () => {
  const p = LEDGER_PALETTES.archive;
  return (
    <Stage look={LEDGER} palette={p}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 40, display: "flex", justifyContent: "center" }}>
        <YearMarker year="2010" start={4} />
      </div>
      <div style={{ position: "absolute", left: 600, top: 330 }}>
        <BlockBars
          width={720}
          height={750}
          start={14}
          gap={0.32}
          data={[
            { label: "Typical salary", value: 1, prop: <svg width={240} height={180} viewBox="0 0 300 220"><Factory ink={p.spot2} paper={p.bg} /></svg> },
            { label: "Top 1%", value: 3.4, prop: <svg width={150} height={330} viewBox="0 0 160 400"><Tower ink={p.spot2} paper={p.paper} /></svg> },
          ]}
        />
      </div>
      <StatCallout label="Typical salary" value={360000} prefix="₹" locale="en-IN" start={40} size={66} style={{ position: "absolute", left: 230, top: 700 }} source="Illustrative numbers" />
      <StatCallout label="Top 1%" value={4200000} prefix="₹" locale="en-IN" start={62} size={66} style={{ position: "absolute", left: 1350, top: 300 }} source="Illustrative numbers" />
      <div style={{ position: "absolute", left: 120, top: 70 }}>
        <Kicker text="Direction 03 · Ledger" start={0} size={20} />
      </div>
    </Stage>
  );
};

const S5Hemicycle: React.FC = () => {
  const f = useCurrentFrame();
  const p = LEDGER_PALETTES.archive;
  const parties = [
    { seats: 311, color: p.spot },
    { seats: 72, color: p.rest },
    { seats: 160, color: p.spot3 },
  ];
  const line = (x1: number, y1: number, x2: number, y2: number, a: number) => (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, opacity: prog(f, a, 8) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={p.ink} strokeWidth={2} />
    </svg>
  );
  return (
    <Stage look={LEDGER} palette={p}>
      <Highlighter x={940} y={92} width={205} height={78} progress={prog(f, 30, 12)} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 80, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Reveal text="How the [[seats]] split" role="headline" size={84} start={4} accent={p.ink} accentItalic />
        <Source text="Illustrative chamber of 543 seats · design system demo" style={{ marginTop: 18 }} />
      </div>
      <div style={{ position: "absolute", left: 960 - 540, top: 1000 - 540 }}>
        <Hemicycle parties={parties} radius={520} rows={14} start={18} />
      </div>
      {line(560, 760, 380, 700, 70)}
      <T role="headline" size={40} style={{ position: "absolute", left: 160, top: 660, opacity: prog(f, 72, 8) }}>Party A · 311</T>
      {line(1000, 520, 1060, 420, 78)}
      <T role="headline" size={40} style={{ position: "absolute", left: 1040, top: 360, opacity: prog(f, 80, 8) }}>Others · 72</T>
      {line(1390, 760, 1520, 700, 86)}
      <T role="headline" size={40} style={{ position: "absolute", left: 1500, top: 650, opacity: prog(f, 88, 8) }}>Party B · 160</T>
    </Stage>
  );
};

const S6Slate: React.FC = () => {
  const p = LEDGER_PALETTES.slate;
  return (
    <Stage look={LEDGER} palette={p}>
      <div style={{ position: "absolute", left: 120, top: 170, width: 600 }}>
        <Kicker text="Ledger · Slate" size={20} color={p.spot} />
        <Reveal text="What editors [[actually]] want" role="headline" size={84} start={6} accent={p.spot} accentItalic style={{ marginTop: 18 }} />
        <div style={{ marginTop: 60 }}>
          <IsotypeRow count={12} highlight={[{ from: 0, to: 7, color: p.spot }]} size={52} start={40} />
          <div style={{ height: 14 }} />
          <IsotypeRow count={12} highlight={[{ from: 0, to: 4, color: p.spot }]} size={52} start={52} />
        </div>
        <Source text="Each figure = 10 editors · illustrative" style={{ marginTop: 20 }} />
      </div>
      <div style={{ position: "absolute", left: 860, top: 220 }}>
        <FadeBars
          width={560}
          start={20}
          data={[
            { value: 55, label: "Fair pay, on time" },
            { value: 49, label: "Credit on screen" },
            { value: 43, label: "Time to finish" },
            { value: 41, label: "Clear briefs" },
            { value: 37, label: "Fewer revisions" },
          ]}
        />
      </div>
    </Stage>
  );
};

const S7Skyline: React.FC = () => (
  <Stage look={NOIR} palette={NOIR_PALETTES.ultramarine}>
    <Skyline />
    <div style={{ position: "absolute", left: 120, top: 120 }}>
      <Kicker text="Noir · Ultramarine" bullets size={22} color={NOIR_PALETTES.ultramarine.ink} start={6} />
      <Reveal text="AFTER HOURS" role="display" size={170} start={12} stagger={6} style={{ marginTop: 6 }} />
    </div>
  </Stage>
);

const MORPHS: Array<[IconName, IconName]> = [
  ["bell", "check"],
  ["heart", "thumbsUp"],
  ["play", "pause"],
  ["userPlus", "userCheck"],
  ["rupee", "chartUp"],
];

const S8Icons: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = COLLAGE_PALETTES.carbon;
  const presses = [118, 142, 166, 190];
  const btnX = [130, 610, 1000, 1450];
  const kinds = ["subscribe", "like", "comment", "follow"] as const;
  return (
    <Stage look={COLLAGE} palette={p}>
      <div style={{ position: "absolute", left: 150, top: 90 }}>
        <Reveal text="Icons that [[write]] themselves" role="display" size={92} start={0} accent={p.spot} accentItalic />
      </div>
      <div style={{ position: "absolute", left: 150, top: 280, display: "flex", gap: 120 }}>
        {MORPHS.map(([a, b], i) => {
          const s = springAt(f, fps, 30 + i * 8, "settle");
          const t = clamp((springAt(f, fps, 62 + i * 6, "pop") - 0) * 1);
          return (
            <div key={i} style={{ transform: `translateY(${(1 - s) * 40}px)`, opacity: clamp(s * 2) }}>
              <MorphIcon from={a} to={b} t={t} size={190} color={p.ink} spot={p.series[i % p.series.length]} nib="pen" weight={1.15} />
            </div>
          );
        })}
      </div>
      {kinds.map((k, i) => (
        <CtaButton key={k} kind={k} start={92 + i * 4} press={presses[i]} size={1.05} style={{ position: "absolute", left: btnX[i], top: 640 }} />
      ))}
      {kinds.map((k, i) => (
        <Cursor key={k} from={i === 0 ? [800, 1100] : [btnX[i - 1] + 120, 700]} to={[btnX[i] + 110, 690]} start={i === 0 ? 100 : presses[i - 1] + 2} press={presses[i]} />
      ))}
    </Stage>
  );
};

const S9Outro: React.FC = () => {
  const f = useCurrentFrame();
  const p = NOIR_PALETTES.crimson;
  return (
    <Stage look={NOIR} palette={p}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Kicker text="Three directions · one engine" bullets start={4} size={26} color={p.ink} />
        <Reveal text="OCT8 STUDIO" role="display" size={240} start={10} stagger={6} style={{ marginTop: 6 }} />
      </AbsoluteFill>
      <Underline x={700} y={700} width={520} variant="double" progress={prog(f, 34, 14)} color={p.spot2} nib="brush" />
    </Stage>
  );
};

// ---------------------------------------------------------------- timeline

type Cut = { c: React.FC; from: number; to: number };
const SCENES: Cut[] = [
  { c: S1Boardroom, from: 0, to: 170 },
  { c: S2Burst, from: 170, to: 290 },
  { c: S3Collage, from: 290, to: 580 },
  { c: S4Ledger, from: 580, to: 800 },
  { c: S5Hemicycle, from: 800, to: 960 },
  { c: S6Slate, from: 960, to: 1140 },
  { c: S7Skyline, from: 1140, to: 1290 },
  { c: S8Icons, from: 1290, to: 1530 },
  { c: S9Outro, from: 1530, to: 1650 },
];
export const STUDIO_DEMO_DURATION = 1650;

/** A transition centred on a cut; renders on top of both scenes. */
const Transition: React.FC<{ at: number; len: number; kind: "block" | "tear"; look: typeof NOIR; palette: typeof NOIR.palette; colors?: string[] }> = ({ at, len, kind, look, palette, colors }) => {
  const f = useCurrentFrame();
  return (
    <Stage look={look} palette={palette} finish={false} background="transparent">
      {kind === "block" ? <BlockWipe progress={(f / len) * 2} colors={colors} /> : <TearWipe progress={f / len} color={colors?.[0]} seed={`t${at}`} />}
    </Stage>
  );
};

export const StudioDemo: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SCENES.map(({ c: C, from, to }, i) => (
      <Sequence key={i} from={from} durationInFrames={to - from}>
        <C />
      </Sequence>
    ))}
    <Sequence from={290 - 15} durationInFrames={30}>
      <Transition at={290} len={30} kind="block" look={NOIR} palette={NOIR_PALETTES.midnight} colors={["#F4A21C", "#0E1522", "#E5472B"]} />
    </Sequence>
    <Sequence from={580 - 16} durationInFrames={32}>
      <Transition at={580} len={32} kind="tear" look={COLLAGE} palette={COLLAGE_PALETTES.newsprint} colors={[LEDGER_PALETTES.archive.bg]} />
    </Sequence>
    <Sequence from={960 - 15} durationInFrames={30}>
      <Transition at={960} len={30} kind="block" look={LEDGER} palette={LEDGER_PALETTES.archive} colors={["#CF4A2B", "#1D2329", "#4A5763"]} />
    </Sequence>
    <Sequence from={1290 - 16} durationInFrames={32}>
      <Transition at={1290} len={32} kind="tear" look={COLLAGE} palette={COLLAGE_PALETTES.carbon} colors={[COLLAGE_PALETTES.carbon.bg]} />
    </Sequence>
    <Sequence from={1530 - 15} durationInFrames={30}>
      <Transition at={1530} len={30} kind="block" look={NOIR} palette={NOIR_PALETTES.crimson} colors={["#9E2A20", "#F1E6D0", "#1F2A2E"]} />
    </Sequence>
  </AbsoluteFill>
);
