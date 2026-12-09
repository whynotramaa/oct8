# Design systems

Three directions, one engine. Pick a direction per video (or per chapter of a
long video) and do not mix two directions inside one frame.

```
                      ┌──────────────────────────────────────┐
                      │                engine                │
                      │  ink · print · motion · icons · type │
                      └───────┬──────────────┬───────────────┘
                              │              │
            ┌─────────────────┼──────────────┼─────────────────┐
            ▼                 ▼              ▼                 │
      ┌───────────┐     ┌───────────┐  ┌───────────┐           │
      │   NOIR    │     │  COLLAGE  │  │  LEDGER   │           │
      │ cut-paper │     │  editorial│  │ data desk │  ◄── a Look = palette
      │ cinematic │     │  paper    │  │           │      + type roles
      └───────────┘     └───────────┘  └───────────┘      + texture
                                                          + motion flavour
```

| | Noir | Collage | Ledger |
|---|---|---|---|
| Use for | cold opens, tension, investigations, history | explainers, money and consumer topics, "here's the catch" | numbers, comparisons, rankings, anything with a source |
| Base | deep navy, crimson, ultramarine | newsprint cream, studio blue, carbon | archive paper, slate |
| Signature | one blazing spot slab, flat posterised silhouettes | torn colour paper behind a halftone cut-out, hand arrow | condensed numerals in red boxes, Isotype rows |
| Display type | Bebas Neue | DM Serif Display | Oswald |
| Body type | Space Grotesk | Matter (Figtree until licensed) | Haffer (Inter Tight until licensed) |
| Grain | heavy, animated | light, newsprint | light, clean |
| Motion | held poses on twos, hard cuts, shards | paper settles with a wobble, things are placed by hand | precise, smooth, numbers roll |

Every direction ships light, dark and mono palettes. See each folder's README
for its rules, and `renders/boards/` for the boards.

## What "hand-drawn" means here

The reference boards are not line doodles. They are *hand-made*: cut paper,
screen-print grain, torn edges, halftone, misregistered spot colour. The
literal hand-drawn layer (the ink engine) lives on top as annotation: the
arrow that points, the circle around the number, the underline, the
highlighter, the icons. One hand-drawn mark per idea, never a whole frame of
them.

## Adding a fourth direction

1. Copy `ledger/tokens.ts` to `<name>/tokens.ts`, define its palettes and a
   `Look` (type roles, label tracking, nib, texture, hold).
2. Add `<name>/README.md` with its rules.
3. Add a row to `engine/sheets/boards.ts` and render its boards.
4. Components that need a dialect of their own (like `LowerThird`) branch on
   `look.direction`; add your case there.
