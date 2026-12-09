import { NOIR, NOIR_PALETTES } from "../../noir/tokens";
import { COLLAGE, COLLAGE_PALETTES } from "../../collage/tokens";
import { LEDGER, LEDGER_PALETTES } from "../../ledger/tokens";
import type { Look, Palette } from "../look";
import type { IconName } from "../icons/library";

export type BoardDef = { id: string; look: Look; palette: Palette; palettes: Palette[]; blurb: string; icons: IconName[] };

const noirP = Object.values(NOIR_PALETTES);
const colP = Object.values(COLLAGE_PALETTES);
const ledP = Object.values(LEDGER_PALETTES);

const blurbs = {
  noir: "Cinematic cut-paper. Flat posterised silhouettes, one blazing spot ink against deep navy, heavy film grain. For cold opens, investigations, tension.",
  collage: "Editorial paper collage. Torn colour shapes, halftone cut-outs with a white sticker edge, serif statements, a hand-drawn arrow doing the pointing.",
  ledger: "The data desk. Archive paper, condensed numerals, one red that means look here, Isotype pictograms. Every number carries its source.",
};

const icons: Record<string, IconName[]> = {
  noir: ["eye", "lock", "fire", "target", "globe", "megaphone"],
  collage: ["bank", "rupee", "lightbulb", "book", "cart", "heart"],
  ledger: ["chartUp", "barChart", "pie", "percent", "factory", "users"],
};

export const BOARDS: BoardDef[] = [
  { id: "Board-Noir-Midnight", look: NOIR, palette: NOIR_PALETTES.midnight, palettes: noirP, blurb: blurbs.noir, icons: icons.noir },
  { id: "Board-Noir-Bone", look: NOIR, palette: NOIR_PALETTES.bone, palettes: noirP, blurb: blurbs.noir, icons: icons.noir },
  { id: "Board-Collage-Newsprint", look: COLLAGE, palette: COLLAGE_PALETTES.newsprint, palettes: colP, blurb: blurbs.collage, icons: icons.collage },
  { id: "Board-Collage-Carbon", look: COLLAGE, palette: COLLAGE_PALETTES.carbon, palettes: colP, blurb: blurbs.collage, icons: icons.collage },
  { id: "Board-Ledger-Archive", look: LEDGER, palette: LEDGER_PALETTES.archive, palettes: ledP, blurb: blurbs.ledger, icons: icons.ledger },
  { id: "Board-Ledger-Slate", look: LEDGER, palette: LEDGER_PALETTES.slate, palettes: ledP, blurb: blurbs.ledger, icons: icons.ledger },
];
