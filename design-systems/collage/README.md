# Collage · direction 02

Editorial paper collage. A torn piece of coloured paper, a halftone cut-out
sitting on it with a white sticker edge, a serif statement beside it, and one
hand-drawn mark doing the pointing. Calm, smart, a little playful. The Think
School register, with more air.

![board](../../renders/boards/Board-Collage-Newsprint.jpg)

## Palettes

| Palette | Mode | Use |
|---|---|---|
| Newsprint | light | default. cream paper, mint, coral, ballpoint blue, highlighter |
| Studio blue | dark | blue ground, white type, orange accent. history and dates |
| Carbon | dark | black paper with cream cut-outs. evenings, icons, CTAs |
| Mono | light | ink on white, for print or when footage carries the colour |

## Rules

- **Composition is two halves.** Object on torn paper on one side, words on
  the other. The hand arrow crosses the gap between them.
- **Torn paper shows its white core.** `TornPaper` draws a thin, uneven white
  band along every tear. Never use a clean rectangle of colour behind a subject.
- **Cut-outs get the sticker edge.** Wrap subjects in `filter="url(#cutout)"`:
  white dilated edge, slightly rough, soft drop shadow.
- **Serif says it, caps label it.** Statements in DM Serif / Instrument Serif.
  Kickers in tracked caps on a `HighlightLabel`. Italic + coral for the one word
  that carries the twist (`[[word]]` in `Reveal`).
- **One hand mark per idea.** An arrow, an underline, a circle, or an `=`.
  Not two.

## Pieces

`TornPaper`, `TornStrip`, `TornBlob`, `HighlightLabel`, `NumberBlock`,
`LowerThird` (paper strip dialect), `HandArrow`, `EqualsMark`, `Underline`,
`Bank`, `CashStack`, `TearWipe`.

## Motion

Things are *placed*, as if by a hand: paper slides in and settles with a small
rotation (`settle` spring), cut-outs drop with squash (`pop`), hand marks write
on at handwriting speed. Transition with `TearWipe`.
