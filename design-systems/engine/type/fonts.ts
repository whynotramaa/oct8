import { loadFont } from "@remotion/fonts";
import { continueRender, delayRender, staticFile } from "remotion";

type Face = { family: string; file: string; weight?: string; style?: string; format?: "woff2" | "opentype" };

const FACES: Face[] = [
  { family: "Pecita", file: "Pecita.otf", format: "opentype" },
  { family: "Caveat", file: "caveat-latin-400-normal.woff2", weight: "400" },
  { family: "Caveat", file: "caveat-latin-700-normal.woff2", weight: "700" },
  { family: "Permanent Marker", file: "permanent-marker-latin-400-normal.woff2" },
  { family: "Kalam", file: "kalam-latin-400-normal.woff2", weight: "400" },
  { family: "Kalam", file: "kalam-latin-700-normal.woff2", weight: "700" },
  { family: "Gochi Hand", file: "gochi-hand-latin-400-normal.woff2" },
  { family: "Architects Daughter", file: "architects-daughter-latin-400-normal.woff2" },
  { family: "Patrick Hand", file: "patrick-hand-latin-400-normal.woff2" },
  { family: "Fraunces", file: "fraunces-latin-600-normal.woff2", weight: "600" },
  { family: "Fraunces", file: "fraunces-latin-900-normal.woff2", weight: "900" },
  { family: "Figtree", file: "figtree-latin-400-normal.woff2", weight: "400" },
  { family: "Figtree", file: "figtree-latin-600-normal.woff2", weight: "600" },
  { family: "Figtree", file: "figtree-latin-800-normal.woff2", weight: "800" },
  { family: "Inter Tight", file: "inter-tight-latin-400-normal.woff2", weight: "400" },
  { family: "Inter Tight", file: "inter-tight-latin-600-normal.woff2", weight: "600" },
  { family: "Inter Tight", file: "inter-tight-latin-800-normal.woff2", weight: "800" },
  { family: "Oswald", file: "oswald-latin-400-normal.woff2", weight: "400" },
  { family: "Oswald", file: "oswald-latin-500-normal.woff2", weight: "500" },
  { family: "Oswald", file: "oswald-latin-700-normal.woff2", weight: "700" },
  { family: "Bebas Neue", file: "bebas-neue-latin-400-normal.woff2" },
  { family: "IBM Plex Mono", file: "ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
  { family: "IBM Plex Mono", file: "ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
  { family: "DM Serif Display", file: "dm-serif-display-latin-400-normal.woff2" },
  { family: "DM Serif Display", file: "dm-serif-display-latin-400-italic.woff2", style: "italic" },
  { family: "Instrument Serif", file: "instrument-serif-latin-400-normal.woff2" },
  { family: "Instrument Serif", file: "instrument-serif-latin-400-italic.woff2", style: "italic" },
  { family: "Space Grotesk", file: "space-grotesk-latin-400-normal.woff2", weight: "400" },
  { family: "Space Grotesk", file: "space-grotesk-latin-500-normal.woff2", weight: "500" },
  { family: "Space Grotesk", file: "space-grotesk-latin-700-normal.woff2", weight: "700" },
  // Licensed faces. Add the files to public/fonts, then uncomment:
  // { family: "Matter", file: "Matter-Regular.woff2", weight: "400" },
  // { family: "Matter", file: "Matter-SemiBold.woff2", weight: "600" },
  // { family: "Haffer", file: "Haffer-Regular.woff2", weight: "400" },
  // { family: "Haffer", file: "Haffer-Bold.woff2", weight: "700" },
];

let loaded = false;

/** Call once at module scope in the Root. Blocks rendering until every face is ready. */
export function loadStudioFonts() {
  if (loaded) return;
  loaded = true;
  const handle = delayRender("Loading studio fonts");
  Promise.all(
    FACES.map((f) =>
      loadFont({
        family: f.family,
        url: staticFile(`fonts/${f.file}`),
        weight: f.weight ?? "400",
        style: f.style ?? "normal",
        format: f.format ?? "woff2",
      })
    )
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error(err);
      continueRender(handle);
    });
}
