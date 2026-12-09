import React from "react";
import { Composition, Folder } from "remotion";
import { loadStudioFonts } from "../design-systems/engine/type/fonts";
import { IconSheet, ICON_SHEET } from "../design-systems/engine/sheets/IconSheet";
import { DirectionBoard, BOARD } from "../design-systems/engine/sheets/DirectionBoard";
import { BOARDS } from "../design-systems/engine/sheets/boards";
import { COLLAGE, COLLAGE_PALETTES } from "../design-systems/collage/tokens";
import { NOIR, NOIR_PALETTES } from "../design-systems/noir/tokens";
import { LEDGER } from "../design-systems/ledger/tokens";
import { StudioDemo, STUDIO_DEMO_DURATION } from "../videos/studio-demo/StudioDemo";
import { Thumbnail } from "../videos/thumbnails/Thumbnail";
import { LEDGER_PALETTES } from "../design-systems/ledger/tokens";

loadStudioFonts();

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Videos">
      <Composition id="StudioDemo" component={StudioDemo} width={1920} height={1080} fps={30} durationInFrames={STUDIO_DEMO_DURATION} />
    </Folder>
    <Folder name="Thumbnails">
      <Composition id="Thumb-Noir" component={Thumbnail} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ look: NOIR, palette: NOIR_PALETTES.midnight, title: "WHO REALLY DECIDES", stat: "7 MEN", kicker: "Investigation", icon: "eye" as const }} />
      <Composition id="Thumb-Collage" component={Thumbnail} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ look: COLLAGE, palette: COLLAGE_PALETTES.newsprint, title: "Free isn't free", stat: "₹0 → ₹?", kicker: "Read the fine print", icon: "bank" as const }} />
      <Composition id="Thumb-Ledger" component={Thumbnail} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{ look: LEDGER, palette: LEDGER_PALETTES.archive, title: "Where the money went", stat: "73%", kicker: "Illustrative · the data desk", icon: "chartDown" as const }} />
    </Folder>
    <Folder name="Boards">
      {BOARDS.map((b) => (
        <Composition key={b.id} id={b.id} component={DirectionBoard} width={BOARD.width} height={BOARD.height} fps={30} durationInFrames={60} defaultProps={{ look: b.look, palette: b.palette, palettes: b.palettes, blurb: b.blurb, icons: b.icons }} />
      ))}
    </Folder>
    <Folder name="Icons">
      <Composition id="IconSheet-Collage" component={IconSheet} width={ICON_SHEET.width} height={ICON_SHEET.height} fps={30} durationInFrames={90} defaultProps={{ look: COLLAGE, spotEvery: 5 }} />
      <Composition id="IconSheet-Noir" component={IconSheet} width={ICON_SHEET.width} height={ICON_SHEET.height} fps={30} durationInFrames={90} defaultProps={{ look: NOIR, palette: NOIR_PALETTES.midnight, nib: "brush" }} />
      <Composition id="IconSheet-Ledger" component={IconSheet} width={ICON_SHEET.width} height={ICON_SHEET.height} fps={30} durationInFrames={90} defaultProps={{ look: LEDGER, nib: "fineliner" }} />
      <Composition id="IconSheet-Carbon" component={IconSheet} width={ICON_SHEET.width} height={ICON_SHEET.height} fps={30} durationInFrames={90} defaultProps={{ look: COLLAGE, palette: COLLAGE_PALETTES.carbon, spotEvery: 4 }} />
    </Folder>
  </>
);
