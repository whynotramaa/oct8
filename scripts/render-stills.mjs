// Render stills from one bundle (much faster than calling `remotion still` per frame).
// Usage: node scripts/render-stills.mjs <compositionId> <outDir> <frame> [frame...]
//        node scripts/render-stills.mjs --sheets          (renders every *Sheet/Board/Thumb composition)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition, getCompositions } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const browserExecutable = process.env.REMOTION_BROWSER || undefined;
const args = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });

async function still(id, frame, output, scale = 1) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  const jpeg = output.endsWith(".jpg");
  await renderStill({ composition, serveUrl, output, frame, browserExecutable, scale, imageFormat: jpeg ? "jpeg" : "png", jpegQuality: 92 });
  console.log("wrote", output);
}

if (args[0] === "--sheets") {
  const comps = await getCompositions(serveUrl, { browserExecutable });
  const outDir = args[1] ?? "renders/boards";
  fs.mkdirSync(outDir, { recursive: true });
  for (const c of comps.filter((c) => /Sheet|Board|Thumb/.test(c.id))) {
    // thumbnails go next to the boards, in their own folder
    const isThumb = c.id.startsWith("Thumb-");
    const dir = isThumb ? path.join(outDir, "..", "thumbnails") : outDir;
    fs.mkdirSync(dir, { recursive: true });
    const name = isThumb ? `thumb-${c.id.slice(6).toLowerCase()}` : c.id;
    await still(c.id, c.durationInFrames - 1, path.join(dir, `${name}.jpg`));
  }
} else {
  const [id, outDir, ...frames] = args;
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of frames) await still(id, Number(f), path.join(outDir, `${id}-${f}.png`));
}
