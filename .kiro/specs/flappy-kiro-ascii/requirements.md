# Flappy Kiro ASCII – Requirements

## Overview

The same game as `app/`, redrawn as ASCII art in **one self-contained file**, `ascii/index.html`, as small as
possible. Workshop point: "the same game, 534,620 bytes → under 10 KB". `app/` stays unchanged.
Decisions taken from `PLAN.md` defaults: separate `ascii/` folder, colour night palette.

## Requirements

### REQ-1 · One small file
1. Everything (HTML, CSS, JS, art, sound) lives in `ascii/index.html`; no other files, no network requests.
2. Size ≤ 10,240 bytes raw (`wc -c`) and ≤ 4,096 bytes gzipped (`gzip -9 | wc -c`).
3. Readable source, no build step, no minifier.
4. Works opened directly (`file://`) and via `./start.sh ascii`.

### REQ-2 · Screen
1. A single `<pre>` grid of 80 × 24 characters, rebuilt as one string and written once per frame.
2. Scaled with CSS font size to fit the window, centred, dark navy page.
3. One base colour plus four span colours (pillar, accent, bright text, Kiro-purple ghost).

### REQ-3 · Night haunt look
1. Stars `.` `*` `+` that twinkle (swap characters); a small ASCII moon.
2. Mist bands of `~` and `-` drifting left at three speeds (parallax).
3. Pillars: shaft `|##|`, cap `[====]`; the gap-facing cap in the lantern accent colour.
4. Ghost: a 3-line ASCII sprite with an "up" frame while rising and a "down" frame while falling.
5. The ghost (bright) stands out from the mist (dim base colour).
6. Original ASCII art; "Flappy Kiro" as plain text only; no third-party logos.

### REQ-4 · Play (same as `app/`)
1. States: start → playing → game over → playing.
2. Space, click and tap flap; one flap per input (key repeat ignored).
3. Gravity and flap impulse; ghost cannot leave the top; touching the HUD line ends the run.
4. Pillar pairs spawn from the right at a fixed interval with a random gap position, scroll left, and are removed off-screen.
5. AABB collision on the character grid (ghost box inset by one column each side).
6. Score +1 once per pair passed.
7. Delta time capped at 50 ms; per-frame values scaled to 60 fps.

### REQ-5 · HUD and overlays
1. Bottom line: start `High: N`; playing `Score: N | High: N`; game over: the restart instruction.
2. Overlays are boxed panels drawn with `+---+` and `|`, cleared behind so text sits on plain navy.
3. Start panel: title, "built with Kiro by AWS" (plain text, no logos) and "Space / click / tap to start".
4. Game-over panel: "GAME OVER", the score, and either the high score or "New high score!". Each fact appears once on screen.
5. Overlay text contrast ≥ 4.5:1 against the page.

### REQ-6 · Sound
1. Synthesised Web Audio beeps: a rising chirp on flap, a falling tone on game over.
2. Created on first input; any audio failure is silent (never throws).

### REQ-7 · Persistence and accessibility
1. High score stored in `localStorage`; survives reload; storage failure is silent.
2. `prefers-reduced-motion: reduce` → no twinkle, no mist drift.

### REQ-8 · Config
1. One `CONFIG` object at the top of the script (grid size, physics, pillar sizes).
2. `?KEY=value` overrides numeric keys. Presets and the full validator of `app/` are dropped as a size trade-off.
