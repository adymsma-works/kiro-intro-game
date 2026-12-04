# Flappy Kiro

A small browser game built with Kiro for an AWS workshop: guide the Kiro ghost through gaps between ASCII stone
pillars on a haunted night. It comes in two versions of **the same game**, to show how much size is a choice.

| | `app/` before | `app/` now | `ascii/` (compressed showcase) |
|---|---|---|---|
| Look | Canvas, gradients, mixed fonts | Canvas with ASCII scenery, one monospace font, Kiro + AWS splash | ASCII art in one `<pre>` grid |
| Sound | Two WAV files (461 KB) | Synthesised in code (Web Audio) | Synthesised in code |
| Files | 7 | 7 (incl. Kiro and AWS logos) | **1** (`ascii/index.html`) |
| Size | 534,620 bytes | **95,770 bytes** | **4,983 bytes** (2,626 gzipped) |

Same game in every version: start screen, flap, pillars, scoring, game over, high score saved across reloads,
Space / click / tap, reduced-motion support. `app/` also has the polished Kiro hero (purple trail, squash and
stretch, blink) and a game-over splash with the official Kiro and AWS logos, used with permission at the workshop.

## What this repo shows, and why

This is a workshop entry for an AWS Kiro workshop. It makes three points with one small game:

1. **Spec first, then code.** Every change started as a spec in `.kiro/specs/` (requirements → design → tasks)
   and was checked in a real browser against it: start, flap, score, crash, high score, reduced motion.
2. **Size is a design choice.** The first version was 534,620 bytes, 92 % of it two WAV files. Swapping assets
   for code (synthesised sound, ASCII scenery, one system font) cut `app/` to 95,770 bytes, and the one-file
   ASCII edition to 4,983 bytes, with the same gameplay.
3. **Keep what carries the brand.** The Kiro ghost, its polish (purple trail, squash and stretch, blink) and the
   official Kiro and AWS logos on the game-over splash stay as real images; everything else became text.

## Example UI

`app/` playing, and its game-over splash:

![Flappy Kiro app UI](img/app-ui.png)

![Flappy Kiro game-over splash](img/app-splash.png)

ASCII edition (`ascii/`):

![Flappy Kiro ASCII UI](img/ascii-ui.png)

## Why it got smaller

92 % of the original's bytes were two WAV sound files. Both versions now synthesise their sounds in code, and draw
the sky, stars, mist and pillars as text characters instead of gradients. `app/` keeps the real images that matter,
the Kiro ghost and the two logos; the ASCII edition goes all the way: the ghost becomes three lines of text and
everything lives in one readable file, with no build step or minifier.

Sizes are measured, not estimated: `du -b` for `app/`, `wc -c` and `gzip -9 | wc -c` for the ASCII file.

## Run it

```bash
./start.sh          # original, http://localhost:8080
./start.sh ascii    # ASCII edition, http://localhost:8080
```

Or open `ascii/index.html` directly in a browser: it needs no server and makes no network requests.
Tweak it from the address bar, for example `?GAP=9` for a wider gap.

## Resources

- `app/` - the original game (Kiro creates the game files in this folder)
- `app/assets/` - the Kiro ghost sprite and the Kiro and AWS logos
- `ascii/` - the one-file ASCII edition
- `.kiro/specs/` - the specs both versions were built from (requirements, design, tasks)
- `img/` - screenshots (`example-ui.png` is the original look before the ASCII redesign)
