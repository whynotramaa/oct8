# Engine

The shared machinery. Directions only supply tokens; everything that draws
lives here.

## The ink engine (`core/ink.ts`)

The pipeline behind the hand-drawn icons and annotations:

```
 centre-line path ──► sample evenly ──► jitter (seeded by boil) ──► pressure profile
   (SVG "d")          (1.4 units)        shift + slow wave           land, press, lift
                                                                          │
                     filled SVG path ◄── perfect-freehand outline ◄──────┘
                                          nib: fineliner/pen/marker/brush/chalk
```

- **Write-on** cuts the strokes to `progress` of their combined length, in
  authoring order. A stroke being written ends in a round wet tip; a finished
  one tapers.
- **Boil** re-seeds the jitter every 3 frames (10 drawings a second), so a
  still drawing shimmers like traced animation. Pass `still` to freeze it for
  thumbnails.
- **Jitter is low-frequency on purpose.** High-frequency noise reads as
  vibration. A hand drifts; it does not buzz.

## Icons (`icons/`)

78 icons on a 100-unit grid, drawn in the order a person would draw them.
`<Icon name progress spot nib />` writes one on; `spot` prints a flat colour
disc behind it, slightly off-register. `<MorphIcon from to t />` pairs strokes
by length and interpolates, squashing through the middle of the change.
`renders/boards/IconSheet-*.jpg` shows them all.

## Print (`print/`)

| Piece | What it does |
|---|---|
| `Grain` | animated fractal noise, multiply on light, screen on dark |
| `PaperFiber` | static mottling; `fiber` (noir), `newsprint` (collage), `smooth` (ledger) |
| `Dust` | specks and hairs that stay, plus a few that flicker; optional scratches |
| `Vignette` | radial falloff |
| `TornPaper` / `TornBlob` | torn shapes with a white core band along the tear |
| `filters.tsx` | `cutout` sticker edge, `posterize`, `duo-*` duotone, `roughen`, `worn`, `ink-bleed` |

`Stage` mounts all of this. Put your scene inside it and the finish is applied
on top in the right order.

**Using real photos and footage:** wrap an `<Img>` or `<OffthreadVideo>` in a
div with `filter: url(#posterize)` (noir silhouettes) or
`url(#duo-<shadow>-<light>)` (duotone, ids come from the palette's `duotone`
pair), then `url(#cutout)` for collage stickers. This is the fastest way to
get the reference look from stock footage without an illustrator.

## Motion (`motion/principles.ts`)

The 12 principles, as helpers:

| Principle | Helper |
|---|---|
| Squash & stretch | `squashStretch(springValue)` keeps volume: wider when shorter |
| Anticipation | `anticipate(t)` dips backwards before moving; CTA buttons rise before a click |
| Staging | one moving thing at a time; stagger, don't sync |
| Straight ahead / pose to pose | `interpolate` keyframes for poses, boil for straight-ahead life |
| Follow-through | `settle` and `wobbly` springs overshoot and come back |
| Slow in / slow out | `SLOW_IN_OUT`, `EASE_OUT_HARD`, `EASE_IN_HARD` |
| Arcs | `arcPoint(from, to, t)`; the cursor travels on one |
| Secondary action | click sparks, lamp flicker, icon wiggle after a press |
| Timing | `MOTION.duration`, and `hold` (animate on twos) per direction |
| Exaggeration | `pop` spring: visible overshoot on anything that should land |
| Solid drawing | one light direction per scene; shadows always offset down-right |
| Appeal | restraint: few parts, clear silhouettes |

**Animate on twos.** Noir and collage hold every pose for 2 frames
(`look.hold`). Smooth 30 fps interpolation is exactly what makes paper look
digital. Ledger stays smooth because data should feel precise.

## Components

`components/Editorial.tsx`: `LowerThird` (three dialects), `TornStrip`,
`HighlightLabel`, `NumberBlock`, `LightSlab`, `LightCone`, `SpeedBurst`,
`CtaButton` (subscribe, like, comment, share, follow), `Cursor`, `TearWipe`,
`BlockWipe`.

`components/Data.tsx`: `StatCallout`, `YearMarker`, `BlockBars`, `FadeBars`,
`Hemicycle`, `IsotypeRow`, `SplitArea`, `SlicedBar`, `Source`.

`type/Text.tsx`: `Reveal` (words rise out of a mask; `[[word]]` takes the spot
colour), `Kicker` (tracked caps that open up), `Ticker`, `T`.

## Determinism

Nothing calls `Math.random()`. Every jitter, speck and tear comes from
`core/random.ts` seeded by name, so a frame renders identically every time and
on every machine.
