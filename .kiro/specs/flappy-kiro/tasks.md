# Flappy Kiro – Tasks

Each task is a self-contained unit of implementation work. Tasks are ordered so that each one builds on the previous. Requirements references are written as `REQ-N` and design components as the function/section names from `design.md`.

---

## TASK-1 · Project scaffold

**Requirements:** REQ-9  
**Design refs:** File structure

Create the directory layout and stub files:

- `app/index.html` — valid HTML5 document that loads `style.css` and `game.js`; contains a single `<canvas id="game">` element and a `<p>Loading…</p>` fallback.
- `app/style.css` — centres the canvas horizontally, sets `body` background to `CONFIG.SKY_COLOR`, removes default margin/padding, and sets `cursor: pointer` on the canvas.
- `app/game.js` — empty module with `'use strict';` and a `// TODO` comment.

**Acceptance:** Opening `app/index.html` in a browser shows a blank centred canvas with no console errors.

---

## TASK-2 · Central config and asset loading

**Requirements:** REQ-7, REQ-8, REQ-9  
**Design refs:** `CONFIG`, `initAssets()`

- Declare the full `CONFIG` constant at the top of `game.js` with all keys from the design spec.
- Implement `initAssets()`: loads `ghosty.png` into an `Image`, and `jump.wav` / `game_over.wav` into `Audio` objects; returns a `Promise` that resolves when all three are ready.
- Call `initAssets()` on page load; remove the "Loading…" fallback and start the game loop only after the promise resolves.

**Acceptance (CP-1):** No magic number literals appear in game logic outside `CONFIG`. Both audio files and the image are referenced by their `app/assets/` paths.

---

## TASK-3 · Canvas setup and sky background

**Requirements:** REQ-8  
**Design refs:** `render()` steps 1–2, `drawSketchOverlay()`

- Size the `<canvas>` to `CONFIG.CANVAS_WIDTH × CONFIG.CANVAS_HEIGHT`.
- Implement the first two draw steps in `render()`: fill sky with `CONFIG.SKY_COLOR`, then call `drawSketchOverlay()`.
- `drawSketchOverlay()` draws a fixed set of short random line segments (positions computed once at startup) at `CONFIG.SKETCH_ALPHA` opacity to produce the hand-drawn texture.

**Acceptance (CP-10):** Sketch lines are always drawn after the sky fill and before any other element.

---

## TASK-4 · Cloud parallax system

**Requirements:** REQ-8  
**Design refs:** `Cloud` data structure, `drawCloud()`, `update()` step 5, `CONFIG.CLOUD_LAYERS`

- Implement `resetState()` cloud seeding: for each layer in `CONFIG.CLOUD_LAYERS`, create `count` clouds with random `x` distributed across `[0, CANVAS_WIDTH]`, random `y` within the sky region, and random `w`/`h` within the layer's min/max.
- Implement `drawCloud()`: draw a rounded rectangle filled `rgba(255,255,255, layer.alpha)`.
- In `update()`, scroll each cloud left by its layer speed and wrap to `CANVAS_WIDTH` when it exits left.

**Acceptance (CP-9):** Clouds form a continuous scrolling field with no visible gaps or clustering at any point during a 60-second run. Three distinct perceived depths are visible.

---

## TASK-5 · State machine, game loop, and input handling

**Requirements:** REQ-1, REQ-6  
**Design refs:** State machine, `handleInput()`, `startGame()`, `resetState()`, `gameLoop()`

- Implement the `state` object with all fields from the design spec.
- Implement `gameLoop(timestamp)` with the capped delta calculation.
- Implement `handleInput()` for all three phases.
- Implement `startGame()`.
- Register event listeners for `click` on canvas and `keydown` (Space) on `window`.

**Acceptance (CP-7):** Tabbing away and back does not cause the ghost to teleport. Phase transitions follow the state diagram exactly.

---

## TASK-6 · Ghost physics and rendering

**Requirements:** REQ-2  
**Design refs:** `update()` step 1–2, `drawGhost()`

- In `update()`, apply `CONFIG.GRAVITY` to `state.ghost.vy` each frame, update `ghost.y`, and clamp to canvas bounds.
- Interpolate `ghost.tilt` toward the target angle based on the sign of `vy`.
- Implement `drawGhost()`: save/translate/rotate/drawImage/restore using `ghostImg`.
- Apply the jump impulse in `handleInput()` when phase is `'playing'`.

**Acceptance (REQ-2.3–2.6):** The ghost arcs naturally under gravity, responds instantly to input, cannot travel above y=0, and visibly tilts with velocity direction.

---

## TASK-7 · Pipe generation and scrolling

**Requirements:** REQ-3  
**Design refs:** `PipePair` data structure, `update()` step 3, `drawPipePair()`

- In `update()`, spawn a new `PipePair` when the rightmost pipe's x ≤ `CANVAS_WIDTH - CONFIG.PIPE_INTERVAL`, with `gapY` chosen randomly within `[PIPE_MIN_TOP_HEIGHT, PIPE_MAX_TOP_HEIGHT]`.
- Scroll all pipes left by `CONFIG.PIPE_SPEED` and remove those whose right edge < 0.
- Implement `drawPipePair()` with shaft, highlight stripe, and cap rectangles for both top and bottom segments.

**Acceptance (CP-3, REQ-3.5–3.6):** At least two pipe pairs are on screen at all times after the first spawn. The gap is always clear of the top and bottom edges. Pipes look green with visible inner shading.

---

## TASK-8 · Collision detection and game-over trigger

**Requirements:** REQ-4, REQ-6  
**Design refs:** `update()` step 6, `triggerGameOver()`, `CP-6`

- Implement AABB collision between the inset ghost hitbox and each pipe rect (shaft and cap treated separately).
- Add the top-of-canvas out-of-bounds check.
- Implement `triggerGameOver()`: set phase, play `gameOverSound`.

**Acceptance (CP-6, REQ-4.1–4.5):** Visually close passes through the gap do not register as collisions. Hitting any part of a pipe shaft or cap immediately freezes movement. The hitbox inset is `CONFIG.GHOST_HITBOX_INSET` on each side.

---

## TASK-9 · Scoring and high score persistence

**Requirements:** REQ-5  
**Design refs:** `update()` step 4, `triggerGameOver()`, `CP-4`, `CP-5`

- In `update()`, check each un-scored pipe pair; if `GHOST_X > pipe.x + PIPE_WIDTH / 2`, increment `state.score` and set `pipe.scored = true`.
- Load `highScore` from `localStorage` using `CONFIG.SCORE_STORAGE_KEY` on startup.
- In `triggerGameOver()`, update `highScore` and write back to `localStorage` if `state.score > state.highScore`.

**Acceptance (CP-4, CP-5):** Score only increases. High score survives a page reload. High score updates correctly when the current score exceeds it.

---

## TASK-10 · HUD rendering

**Requirements:** REQ-5  
**Design refs:** `drawHUD()`

- Draw the dark footer bar of height `CONFIG.HUD_HEIGHT` at the bottom of the canvas.
- Render "Score: N | High: N" centred in the bar using `CONFIG.HUD_FONT` and `CONFIG.HUD_TEXT_COLOR`.

**Acceptance (REQ-5.5):** The HUD is readable against both light and dark pipe colours at all score values up to 999.

---

## TASK-11 · Start screen overlay

**Requirements:** REQ-1  
**Design refs:** `render()` step 7

- When `state.phase === 'start'`, draw a semi-transparent overlay with the game title and "Click or press Space to start".
- Background, clouds, and pipes must be visible beneath the overlay.
- The ghost must be visible and stationary.

**Acceptance (REQ-1.1–1.5):** No movement occurs on the start screen. All visual elements render beneath the overlay. Input dismisses the overlay and starts the game.

---

## TASK-12 · Game-over screen overlay

**Requirements:** REQ-6  
**Design refs:** `render()` step 8

- When `state.phase === 'gameover'`, draw the overlay with "Game Over", the final score, and "Click or press Space to restart".
- All game objects remain frozen.

**Acceptance (REQ-6.1–6.4):** `game_over.wav` plays exactly once per game-over. The overlay disappears and a fresh game starts immediately on input.

---

## TASK-13 · Audio integration

**Requirements:** REQ-7  
**Design refs:** `initAssets()`, `handleInput()`, `triggerGameOver()`, `CP-8`

- In `handleInput()` (playing phase), reset `jumpSound.currentTime = 0` and call `jumpSound.play().catch(() => {})`.
- In `triggerGameOver()`, reset `gameOverSound.currentTime = 0` and call `gameOverSound.play().catch(() => {})`.
- Confirm audio objects are loaded before the game loop starts.

**Acceptance (CP-8, REQ-7.4–7.5):** Rapid repeated jumps do not clip or queue duplicate audio. A browser that blocks autoplay shows no uncaught errors in the console.

---

## TASK-14 · End-to-end polish and validation

**Requirements:** REQ-8, REQ-9  
**Design refs:** All Correctness Properties (CP-1 through CP-10)

- Audit `game.js` for any numeric literal outside `CONFIG` and move each to the config object.
- Verify render layer order matches CP-10 by reading through `render()` top to bottom.
- Confirm that `resetState()` fully resets all mutable state (CP-2) by playing through two complete games in the browser without reloading.
- Check that the canvas does not overflow the viewport at the browser's default zoom level.
- Confirm no network requests are made after page load by inspecting the browser DevTools Network tab.

**Acceptance:** All 10 Correctness Properties hold. The game is playable end-to-end with no console errors, no visual glitches, and stable 60 fps on a mid-range device.

---

## TASK-15 · Central config file, presets, overrides and validation

**Requirements:** REQ-10, REQ-3, REQ-4
**Design refs:** Central Config Object (load order, `BASE_CONFIG`, `CONFIG_PRESETS`, `DERIVED`, `validateConfig()`), CP-1, CP-3, CP-6, CP-11, CP-12

- Create `app/config.js` containing `BASE_CONFIG`, `CONFIG_PRESETS`, `validateConfig()`, the build pipeline (base → preset → URL overrides → validate → deep-freeze) and `DERIVED`. It defines the globals `CONFIG` and `DERIVED`.
- Load `config.js` in `app/index.html` before `game.js`.
- Remove the `CONFIG` object and the local geometry helpers (`HALF`, `DEG_TO_RAD`, `PLAY_HEIGHT`) from `game.js`; replace their uses with `CONFIG.*` and `DERIVED.*` (play height, cap overhang, hitbox size, ghost start position, degree conversion).
- Keep `CP-1` true for `game.js`: no numeric literals other than `0`, `1` or array indices, and no colours, fonts, displayed text or asset paths.

**Acceptance (CP-11, CP-12, REQ-10):**
- With no query string, the game behaves exactly as before this task.
- `?preset=easy` and `?preset=hard` visibly change gap size and speed; `?preset=nonsense` logs one warning and runs `normal`.
- `?GRAVITY=0.3` makes the ghost fall noticeably slower; `?GRAVITY=abc` and `?NOT_A_KEY=1` each log one warning and are ignored.
- `?PIPE_GAP=20` logs a plain-language error naming the broken rule and the game runs with the defaults.
- Reloading without a query string restores the defaults.
- In the console, `CONFIG.GRAVITY = 99` has no effect on the game.

---

## TASK-16 · Readability and motion polish (desktop)

**Requirements:** REQ-11, REQ-5, REQ-6
**Design refs:** Visual Polish (overlay panel, HUD, ghost halo, motion, reduced motion), CP-13, CP-14, CP-15

- Add the new `CONFIG` keys to `app/config.js` (overlay panel, score font, accent, ghost halo, pipe shaft colour, motion, reduced-motion query) and the `EASE_OUT` curve to `DERIVED`; extend `validateConfig()` with the new rule row.
- Add `roundedRectPath()` and use it for clouds and the overlay panel.
- Rewrite `drawOverlay()` to take `items` and `alpha`; build the start and game-over item lists as the design describes.
- `drawHUD()`: text only in `'playing'`; apply the score pop.
- `drawGhost()`: add the halo.
- Add `overlayShownAt`, `scorePopAt`, `newBest` to `state` and `resetState()`; pass the timestamp into `render()`.
- Read and follow `prefers-reduced-motion` live.

**Acceptance:**
- Screenshots of the start screen, play and game over show text on a dark panel, a visible ghost edge on clouds, and greener-darker pipes; the layout is otherwise unchanged.
- Game over after beating the best shows "New best" and no "Best: N"; otherwise "Best: N" and no "New best". The HUD bar shows no text on the start and game-over screens.
- With reduced motion emulated, cloud positions are identical across frames, overlays appear at full opacity at once, and pipes still move.
- Pressing Space during the game-over fade restarts the game immediately.
- Contrast values in the design are re-measured from the final colours and still pass.
- No console errors; the TASK-15 acceptance checks still pass.

---

## TASK-17 · Night haunt redesign

**Requirements:** REQ-8 (rewritten), REQ-11
**Design refs:** `BASE_CONFIG` (night sky, mist, pillars, HUD, overlays), `drawNightSky()`, `drawCloud()`, `drawPipePair()`, Visual Polish, CP-10, CP-13, CP-14

Supersedes the visual parts of TASK-3 (sketch overlay), TASK-4 (cloud look; movement and wrapping are unchanged) and TASK-7 (pipe look; geometry and collision are unchanged).

- Replace the sketch texture with `drawNightSky()`: full-canvas gradient, moon with glow, twinkling stars.
- Draw clouds as soft mist puffs using per-layer radial gradients built once at boot.
- Draw pipes as stone pillars with mortar lines, outline and a lantern-glow rim on each cap.
- Restyle the HUD (dark bar, thin accent line) and overlays (serif moonlight title, panel border); system fonts only.
- Ghost halo becomes a soft pale glow.
- Change the page background in `style.css` to the new top sky colour.
- Regenerate the `BASE_CONFIG` and `DERIVED` blocks in this design from `config.js`.

**Acceptance:**
- Start, play and game-over screenshots show the night look; the ghost is visible on the start screen; no smeared HUD text during the score pop.
- Measured contrast: overlay text >= 4.5:1, ghost >= 3:1 on the densest mist, pillar shaft >= 3:1 on the sky, pillar outline >= 3:1 on the densest mist.
- With reduced motion: no star twinkle, no mist movement, overlays at full opacity; pipes still move.
- All TASK-15 and TASK-16 acceptance checks still pass; no console errors.

