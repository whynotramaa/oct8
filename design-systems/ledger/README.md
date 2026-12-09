# Ledger · direction 03

The data desk. Archive paper, condensed numerals, one red that means "look
here", Isotype pictograms. Every number on screen has a source line under it.

![board](../../renders/boards/Board-Ledger-Archive.jpg)

## Palettes

| Palette | Mode | Use |
|---|---|---|
| Archive | light | default. warm grey paper, data red, slate blocks |
| Slate | dark | the same desk at night. orange-red spot, blue second series |
| Signal blue | light | cooler, for tech, science, government data |
| Mono | light | ink only, for print or when the chart is the whole story |

## Rules

- **One series wears the spot colour.** Everything else is `rest` (the
  Isotype grey). If you need two highlights, the second is `spot3`.
- **The number arrives last.** Bars grow, then the boxed number rolls up
  (`StatCallout`), then the source fades in.
- **Always a source.** `Source` under every figure. If the data is made up for
  a demo, say "Illustrative".
- **Big objects are heavy.** Bars use the `heavy` spring: they start late and
  stop hard. Small labels use `pop`.
- **Indian numbering where it fits.** `locale="en-IN"` gives 42,00,000.

## Pieces

`StatCallout`, `YearMarker`, `BlockBars` (props stand on top: `Factory`,
`Tower`), `FadeBars`, `Hemicycle`, `IsotypeRow`, `SplitArea`, `SlicedBar`,
`LowerThird` (block dialect), `BlockWipe`.

## Motion

Smooth (`hold: 1`), precise, no wobble. Numbers tick on twos so digits read as
mechanical, not blurred.
