# Flappy Kiro

A small browser game built with Kiro for a workshop: guide a ghost through gaps between stone pillars on a
haunted night. It comes in two versions of **the same game**, to show how much size is a choice.

| | `app/` (original) | `ascii/` (compressed showcase) |
|---|---|---|
| Look | Canvas, PNG sprite, gradients | ASCII art in one `<pre>` grid |
| Sound | Two WAV files | Beeps made in code (Web Audio) |
| Files | 7 | **1** (`ascii/index.html`) |
| Size | **534,620 bytes** | **4,946 bytes** (2,599 gzipped) |

**About 108× smaller, same game:** start screen, flap, pillars, scoring, game over, high score saved across reloads,
Space / click / tap, reduced-motion support.

## Example UI

Original (`app/`):

![Flappy Kiro UI](img/example-ui.png)

ASCII edition (`ascii/`):

![Flappy Kiro ASCII UI](img/ascii-ui.png)

## Why the ASCII version

92 % of the original's bytes were two WAV sound files; the ghost PNG was another 33 KB. The ASCII edition swaps
each asset for code: sounds become synthesised beeps, the ghost becomes three lines of text, the night sky becomes
`.` `*` `+` stars and `~` mist. Everything lives in one readable file, with no build step or minifier, so the
workshop can open it and read it end to end.

Sizes are measured, not estimated: `du -b` for the original, `wc -c` and `gzip -9 | wc -c` for the ASCII file.

## Run it

```bash
./start.sh          # original, http://localhost:8080
./start.sh ascii    # ASCII edition, http://localhost:8080
```

Or open `ascii/index.html` directly in a browser: it needs no server and makes no network requests.
Tweak it from the address bar, for example `?GAP=9` for a wider gap.

## Resources

- `app/` - the original game (Kiro creates the game files in this folder)
- `app/assets/` - game audio and sprites
- `ascii/` - the one-file ASCII edition
- `.kiro/specs/` - the specs both versions were built from (requirements, design, tasks)
- `img/` - screenshots
