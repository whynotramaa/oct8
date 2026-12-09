# oct8 studio

The editing station. Design systems for video and image work, and a code-driven
pipeline that turns them into finished frames. Everything renders with
[Remotion](https://www.remotion.dev): React components in, MP4/PNG out.

```
 design-systems/            the look of things
 ├── engine/                shared machinery every direction uses
 │   ├── core/              ink engine, seeded randomness, boil, geometry
 │   ├── print/             grain, paper fibre, dust, torn paper, print filters
 │   ├── annotate/          hand-drawn arrows, circles, underlines, highlighter
 │   ├── icons/             78 hand-drawn icons + morphing
 │   ├── illustrate/        flat cut-paper props (bank, towers, figures, cash)
 │   ├── components/        lower thirds, CTAs, charts, transitions
 │   ├── motion/            the 12 animation principles as helpers
 │   ├── type/              font loading, reveals, tickers
 │   └── sheets/            boards and icon sheets (rendered to renders/boards)
 ├── noir/                  direction 01: cinematic cut-paper
 ├── collage/               direction 02: editorial paper collage
 └── ledger/                direction 03: the data desk
 videos/                    actual productions
 ├── studio-demo/           the reel that shows all three directions
 └── thumbnails/            1280x720 thumbnail templates
 renders/                   committed outputs (demo MP4, boards, thumbnails)
 public/fonts/              every font file, bundled so renders are reproducible
```

## Run it

```bash
npm install
npm run studio          # Remotion Studio: scrub every composition live
npm run render:demo     # renders/studio-demo.mp4
npm run render:sheets   # every board, icon sheet and thumbnail as PNG
npm run typecheck
```

Remotion downloads its own headless Chrome the first time you render. In a
locked-down environment, point it at an existing one:
`REMOTION_BROWSER=/path/to/chrome npm run render:sheets` (or
`--browser-executable` for `remotion render`).

## Making a new video

1. Create `videos/<project>/<Name>.tsx`.
2. Wrap every scene in `<Stage look={NOIR | COLLAGE | LEDGER} palette={...}>`.
   Stage paints the background, mounts the print filters and lays the grain,
   dust and paper texture over your scene.
3. Build with components from `design-systems/engine/components` and the
   direction folder. Never hard-code colours or fonts: read them from the Look.
4. Register it in `src/Root.tsx`.

`videos/studio-demo/StudioDemo.tsx` is the worked example: nine scenes, three
directions, five transitions.

## Fonts

All free faces ship in `public/fonts` (OFL). Pecita (the hero handwriting)
is © Philippe Cochy, OFL 1.1, licence in `public/fonts/Pecita-OFL.txt`.

**Matter** (collage body) and **Haffer** (ledger body) are commercial faces
and are not in this repo. Their slots are wired: drop the `.woff2` files into
`public/fonts/` and uncomment the lines at the bottom of
`design-systems/engine/type/fonts.ts`. Until then the stacks fall back to
Figtree and Inter Tight.
