# Flappy Kiro ASCII: plan (hand-off for a fresh session)

Written 2026-12-04 at the end of a long session (context past the 200k ceiling). Build it in a new session,
spec first (requirements → design → tasks), then code, then a browser check per acceptance item, as before.

## Goal

A workshop demo: the same game as `app/`, redrawn as ASCII art, in **one self-contained file** that is as small
as possible. The point to show on stage: "the same game, 535 KB → under 10 KB".

## Measured starting point (4 Dec 2026, `du -b`)

| Part | Bytes |
|---|---|
| `assets/game_over.wav` | 396,366 |
| `assets/jump.wav` | 65,170 |
| `assets/ghosty.png` | 33,513 |
| `game.js` + `config.js` + `index.html` + `style.css` | 39,571 (11,393 gzipped) |
| **Total** | **534,620** |

92 % of the size is the two WAV files.

## Decisions (defaults; confirm or change at the start of the new session)

1. **Where:** a new folder `ascii/` with a single `index.html` (inline CSS + JS). `app/` stays as it is, so the
   workshop can show both side by side. `start.sh` gets an option or a second script for the ASCII version.
2. **Size budget:** `ascii/index.html` ≤ 10 KB raw and ≤ 4 KB gzipped, checked with `wc -c` and `gzip -9 | wc -c`.
   Readable source (no minifier, no build step); a hand-tidy pass at the end if over budget.
3. **No asset files.** Ghost = ASCII art. Sounds = Web Audio API beeps synthesized in code (a short rising chirp
   for jump, a falling tone for game over); still wrapped so autoplay blocks never throw.
4. **Rendering:** a `<pre>` grid of about 80 × 24 characters, rebuilt as one string and written once per frame
   (`textContent`), monospace font, scaled with CSS to fit the window. No per-character DOM nodes.
5. **Look: Night haunt in ASCII**, keeping the identity of the current game:
   - sky: dark navy page; stars `.` `*` `+` twinkling (swap characters), moon as a small `( )` block;
   - mist: `~` and `-` bands drifting at three speeds (parallax);
   - pillars: shaft `|##|`, cap `[====]`, the gap-facing cap edge in the lantern accent colour;
   - ghost: 2–3 line ASCII sprite with a tilt variant (e.g. leaning frames for up / down);
   - HUD: bottom line `Score: N | High: N`; overlays as a boxed panel drawn with `+---+` and `|`.
   Colour: at most 3 colours via a few `<span>`s per line (sky text, pillars, accent), or one colour per layer
   using stacked `<pre>`s. Pick the cheaper one after measuring frame time.
6. **Keep:** state machine (start → playing → game over), capped delta time and per-frame scaling, AABB
   collision on the character grid, scoring once per pair, high score in `localStorage`, Space / click / tap,
   reduced motion (no twinkle, no mist drift), "each fact once" on game over.
7. **Config:** one small `CONFIG` object at the top of the script (grid size, gravity, jump, speed, gap, interval,
   characters, colours). `?KEY=value` overrides only if they fit the budget; drop presets and the full validator
   (state that in the spec: it is a size trade-off).
8. **Brand:** "Flappy Kiro" as plain text only; original ASCII art; no third-party logos.

## Open questions for the user (ask once, at the start)

- Separate `ascii/` folder (default), or replace `app/`?
- Colour ASCII (default, night palette) or classic one-colour green/amber terminal?

## Acceptance (draft)

- `ascii/index.html` works opened directly and via a local server; no other files, no network requests.
- Size within budget, printed in the final report next to the 534,620-byte original.
- Plays the same: start, flap, score, collide, game over, restart, high score survives reload.
- Readable: overlay text contrast ≥ 4.5:1; the ghost stands out from mist; reduced motion respected.
- Screenshots of start, play, game over reviewed before reporting done.

## Brain rules that apply

- `playbooks/brand-and-motion.md` 23–25: each fact once; measure contrast against the densest stack; each frame
  repaints everything.
- Claims = real run: report sizes from `wc -c`, not estimates.
