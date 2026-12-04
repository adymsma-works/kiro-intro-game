# Flappy Kiro ASCII – Design

## File
`ascii/index.html`: `<style>` (page, `<pre>`, three colour classes) + `<pre id="s">` + one `<script>`.

## Grid units
Physics runs in grid cells, converted from `app/` (800×600 px canvas → 80×24 cells: 10 px per column, 25 px per row).

| CONFIG | Value | From `app/` |
|---|---|---|
| `W`, `H` | 80, 24 | canvas; row 23 = HUD |
| `GRAVITY` | 0.02 rows/frame² | 0.5 px |
| `JUMP` | -0.36 rows/frame | -9 px |
| `SPEED` | 0.3 cols/frame | 3 px |
| `GAP` | 7 rows | 160 px |
| `INTERVAL` | 28 cols | 280 px |
| `GX` | 18 | ghost column (~25 %) |

Pillars are fixed at 6 columns (cap; shaft 4). The gap top is random in `2 … H-5-GAP`, so a `?GAP=` override
always leaves the gap above the HUD.

## Frame
`loop(now)`: `k = min(now - last, 50) / 16.67`; `update(k)`; `draw()`; `requestAnimationFrame(loop)`.

`draw()` fills one flat array `g` of 2-character cells, class + character (class `b` base, `p`, `a`, `h`, `k`), in layer
order: stars → moon → mist → pillars → ghost → HUD → overlay. `put()` takes multi-line art split on `\n`.
Each run of one class becomes a `<span class=x>`, and the whole string is written once with `innerHTML`.
Art uses no `<`, `>` or `&`.

## Colours (page `#0b1030`)
| Use | Class | Colour |
|---|---|---|
| stars, mist (base) | — | `#5d63a0` (dim, background) |
| pillars | `p` | `#9b94c2` |
| gap-facing caps | `a` | `#ffc75a` |
| moon, HUD, overlays | `h` | `#f4ecc8` (≈ 15:1 on the page) |
| ghost (Kiro purple) | `k` | `#c39bff` (8.4:1; mist is 3.3:1, so the ghost stands out) |

## State
`state ∈ {start, play, over}`, `y`, `vy`, `pipes[{x, top, scored}]`, `score`, `high`, `mist[]`, `stars[]`.

- `flap()`: start/over → `reset()` + play; play → `vy = JUMP`, chirp. Game over ignores input for 400 ms.
- `update(k)`: mist drifts (unless reduced motion); stars twinkle ~3×/s; in play: gravity, ceiling clamp,
  pillars move, spawn when the last is `INTERVAL` from the right edge, drop off-screen ones, score, collide.
- `hit()`: ghost rows `[⌊y⌋, ⌊y⌋+2]`, cols `[GX+1, GX+3]` vs pillar cols `[round(x), round(x)+5]` outside the gap;
  or bottom row ≥ `H-1`.
- `die()`: state over, falling tone, update `high` and `localStorage`.

## Sound
`beep(f1, f2, dur)`: one square oscillator with an exponential frequency and gain ramp, all inside `try`.
Flap 300→600 Hz 0.12 s; game over 400→80 Hz 0.6 s.

## Scaling
CSS only: `font: min(2vw, 3.3vh)/1.2 monospace` fits 80 × 24 cells (≈ 0.6 em wide, 1.2 em high) with a small
margin. No resize handler. Trade-off: a `?W=` or `?H=` override does not rescale.

## Trade-offs
No presets, no validator, no images, no WAVs: these are where the 534 KB went.
