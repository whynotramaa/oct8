# Noir · direction 01

Cinematic cut-paper. Flat, posterised shapes, one blazing spot colour against a
deep ground, heavy film grain. It should feel like a title sequence or a
documentary about something somebody wanted kept quiet.

![board](../../renders/boards/Board-Noir-Midnight.jpg)

## Palettes

| Palette | Mode | Use |
|---|---|---|
| Midnight | dark | default. navy ground, amber spot, teal and red-orange support |
| Ultramarine | dark | two-ink duotone (blue + bone). night, cities, loneliness, scale |
| Crimson | dark | red ground, cream ink. chapter cards, endings, danger |
| Bone | light | the same system printed on paper, for daytime or calm beats |
| Mono | dark | black and white only. archival, grief, restraint |

## Rules

- **One spot colour per frame.** The amber slab works because nothing else is
  amber. If two things are lit, neither is.
- **Silhouettes, not faces.** People are flat shapes in three tones: base,
  lit crescent, shadow crescent (`SeatedFigure`). Light always comes from the
  same side within a scene.
- **Grain is mandatory and it moves.** `Grain` re-seeds every 2 frames.
  A clean noir frame looks like a vector, not a print.
- **Type is condensed, tracked, and small.** Credits are `• ROLE •` in tracked
  caps over a big Bebas name. Never more than six words of display type.
- **Push, don't pan.** The camera creeps in (`scale 1 → 1.045` over 5 s).
  Lateral moves are parallax layers at different speeds (`Skyline`).

## Pieces

`Boardroom`, `Skyline` (scenes.tsx) · `LightSlab`, `LightCone`, `SpeedBurst`,
`LowerThird` (credit dialect), `BlockWipe` · photos through the `posterize`
and `duo-*` filters.

## Motion

Held poses on twos (`hold: 2`). Hard cuts or `BlockWipe`. Shards and bursts
accelerate out (`EASE_OUT_HARD`). The lamp in `LightCone` flickers once when
it turns on: that one beat of secondary action sells the whole room.
