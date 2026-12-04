# Flappy Kiro – Design

## Overview

The game is a single-page browser application. `app/index.html` bootstraps the page, `app/config.js` holds every tuneable value, `app/game.js` contains all logic, and `app/style.css` handles page-level chrome. No build step, no bundler, no frameworks — only plain HTML5, CSS3, and ES2020 JavaScript.

```
app/
  index.html          ← page shell, loads style.css, then config.js, then game.js
  style.css           ← body/canvas centering, font, background colour
  config.js           ← CONFIG, CONFIG_PRESETS, DERIVED, validateConfig() — the only file to edit when tuning
  game.js             ← all game logic (see module breakdown below); reads CONFIG and DERIVED, defines no values
  assets/
    ghosty.png
    jump.wav
    game_over.wav
```

---

## Central Config Object

All tuneable values live in **one file, `app/config.js`**, loaded by `index.html` before `game.js`. To change how the game looks or plays, edit only this file: `game.js` contains logic, never values.

### Load order and build pipeline

`config.js` builds the final, frozen `CONFIG` in four steps, once at page load:

```
BASE_CONFIG  →  + preset (?preset=easy|normal|hard)  →  + URL overrides (?KEY=value)  →  validateConfig()  →  Object.freeze  →  CONFIG
```

1. **Base:** `BASE_CONFIG`, the defaults below.
2. **Preset:** if the URL has `?preset=<name>` and the name is a key of `CONFIG_PRESETS`, its values replace the matching base values. An unknown name logs a `console.warn` and is ignored.
3. **URL overrides:** each query parameter whose name is a **numeric** key of `BASE_CONFIG` (for example `?GRAVITY=0.4&PIPE_GAP=190`) replaces that value. Values that are not finite numbers, and keys that are not in `BASE_CONFIG`, log a `console.warn` and are ignored. Strings (colours included) and `CLOUD_LAYERS` cannot be overridden from the URL.
4. **Validate:** `validateConfig(cfg)` returns a list of problem messages (see below). If the list is not empty, each message is logged with `console.error` and the game uses the plain `BASE_CONFIG` instead, so a bad tweak never breaks the game.
5. **Freeze:** the result is deep-frozen (`CLOUD_LAYERS` and its entries included) and exposed as the global `CONFIG`. `DERIVED` is computed from the frozen `CONFIG` and frozen too.

Overrides are not saved anywhere: reloading without the query string restores the defaults.

### `BASE_CONFIG`: every key, grouped

Keys stay flat `UPPER_SNAKE_CASE` so code reads `CONFIG.PIPE_GAP`. Each key has a unit comment. Groups are marked by comments in this order:

```js
const BASE_CONFIG = {
  // ── Canvas ──────────────────────────────────────────────
  CANVAS_WIDTH:          800,   // px
  CANVAS_HEIGHT:         600,   // px
  HUD_HEIGHT:             48,   // px — footer bar height

  // ── Timing ──────────────────────────────────────────────
  TARGET_FPS:             60,   // per-frame values below are tuned for this rate
  MAX_DELTA_MS:           50,   // ms — cap for frame delta

  // ── Difficulty (the values most worth tweaking) ─────────
  GRAVITY:               0.5,   // px/frame² — higher = falls faster
  JUMP_VELOCITY:        -9,     // px/frame — more negative = higher flap
  PIPE_SPEED:             3,    // px/frame — scroll speed
  PIPE_GAP:             160,    // px — vertical opening between top and bottom pipe
  PIPE_INTERVAL:        280,    // px — horizontal distance between pipe pairs
  PIPE_MIN_TOP_HEIGHT:   60,    // px — minimum height of the top pipe
  PIPE_MAX_TOP_HEIGHT:  320,    // px — maximum height of the top pipe
  GHOST_HITBOX_INSET:     6,    // px — larger = more forgiving collisions

  // ── Ghost ───────────────────────────────────────────────
  GHOST_X:              200,    // px — fixed horizontal position (~25 % of width)
  GHOST_WIDTH:           36,    // px
  GHOST_HEIGHT:          36,    // px
  GHOST_TILT_MAX_DOWN:   25,    // degrees — maximum nose-down angle
  GHOST_TILT_MAX_UP:    -20,    // degrees — maximum nose-up angle (jump)
  GHOST_TILT_SPEED:       3,    // degrees/frame interpolation rate
  GHOST_OUTLINE_COLOR: 'rgba(190,210,255,0.85)', // ghostly glow around the sprite
  GHOST_OUTLINE_BLUR:    14,    // px — glow softness

  // ── Pipe look ───────────────────────────────────────────
  PIPE_WIDTH:            70,    // px
  PIPE_CAP_WIDTH:        86,    // px — wider than shaft
  PIPE_CAP_HEIGHT:       24,    // px
  // Stone pillars. Shaft vs sky: 4.9:1 at the top, 4.0:1 at the bottom (REQ-11.3).
  PIPE_SHAFT_COLOR:    '#857dae',
  PIPE_HIGHLIGHT_COLOR:'#a59ecb',  // lit left edge
  PIPE_HIGHLIGHT_WIDTH:  10,    // px — width of the lit stripe
  PIPE_SHADOW_COLOR:   '#5f5886',  // shaded right edge
  PIPE_SHADOW_WIDTH:     14,    // px
  PIPE_BRICK_COLOR:    'rgba(21,18,31,0.35)', // mortar lines
  PIPE_BRICK_HEIGHT:     22,    // px between mortar lines
  PIPE_CAP_COLOR:      '#9b94c2',
  PIPE_OUTLINE_COLOR:  '#15121f', // dark edge keeps pillars distinct over mist
  PIPE_OUTLINE_WIDTH:     2,    // px
  PIPE_GLOW_COLOR:     '#ffc75a', // lantern glow on the gap-facing edge of each cap
  PIPE_GLOW_WIDTH:        3,    // px
  PIPE_GLOW_BLUR:        12,    // px

  // ── Mist clouds: three parallax layers (index 0 = back, 2 = front) ──
  // Soft elliptical puffs; alpha is the density at each puff's centre, fading to 0 at its edge.
  CLOUD_LAYERS: [
    { speed: 0.3, count: 4, minW: 220, maxW: 320, minH:  70, maxH: 100, alpha: 0.12 },
    { speed: 0.6, count: 3, minW: 170, maxW: 260, minH:  55, maxH:  80, alpha: 0.15 },
    { speed: 1.1, count: 3, minW: 130, maxW: 200, minH:  40, maxH:  60, alpha: 0.18 },
  ],
  CLOUD_RGB:           '190,180,235', // lavender mist
  CLOUD_MIN_Y:           60,    // px — highest a puff's top edge may sit
  CLOUD_MAX_Y:          470,    // px — lowest a puff's top edge may sit

  // ── Night sky ───────────────────────────────────────────
  SKY_COLOR:           '#0b1030', // top of the sky gradient (also the loading screen)
  SKY_BOTTOM_COLOR:    '#2b1d52', // bottom of the sky gradient
  MOON_X:               640,    // px — moon centre
  MOON_Y:               105,    // px
  MOON_RADIUS:           42,    // px
  MOON_COLOR:          '#f4ecc8',
  MOON_GLOW_RADIUS:     150,    // px — soft halo around the moon
  MOON_GLOW_COLOR:     'rgba(244,236,200,0.22)',
  MOON_GLOW_FADE:      'rgba(244,236,200,0)', // glow colour at its outer edge
  STAR_COUNT:            90,
  STAR_COLOR:          '255,250,235', // r,g,b; alpha comes from the twinkle
  STAR_MIN_SIZE:          1,    // px
  STAR_MAX_SIZE:          2.4,  // px
  STAR_MAX_Y:           380,    // px — stars only in the upper sky
  STAR_MIN_ALPHA:         0.25,
  STAR_MAX_ALPHA:         0.95,
  STAR_TWINKLE_SPEED:     0.0025, // radians/ms — how fast stars twinkle

  // ── HUD ─────────────────────────────────────────────────
  HUD_COLOR:           'rgba(6,8,22,0.92)',
  HUD_BORDER_COLOR:    'rgba(255,199,90,0.35)', // thin lantern line on top of the bar
  HUD_FONT:            'bold 20px "Trebuchet MS", ui-rounded, system-ui, sans-serif',
  HUD_TEXT_COLOR:      '#e8e4f5', // 15.7:1 on the bar

  // ── Overlays ────────────────────────────────────────────
  OVERLAY_BG:          'rgba(0,0,0,0.35)',  // full-screen dim; text contrast comes from the panel
  OVERLAY_TITLE_FONT:  'italic bold 48px Georgia, "Times New Roman", serif',
  OVERLAY_TITLE_COLOR: '#f4ecc8', // moonlight, 15.4:1 on the panel
  OVERLAY_BODY_FONT:   '20px "Trebuchet MS", ui-rounded, system-ui, sans-serif',
  OVERLAY_TEXT_COLOR:  '#e8e4f5', // 14.7:1 on the panel
  OVERLAY_LINE_SPACING:  36,    // px between overlay body lines
  OVERLAY_TITLE_GAP:     56,    // px — line height of the overlay title
  OVERLAY_SCORE_FONT:  'bold 64px "Trebuchet MS", ui-rounded, system-ui, sans-serif',
  OVERLAY_SCORE_LINE_HEIGHT: 76, // px — line height of the big final score
  OVERLAY_PANEL_COLOR: 'rgba(10,8,28,0.82)',
  OVERLAY_PANEL_BORDER_COLOR: 'rgba(255,199,90,0.35)',
  OVERLAY_PANEL_PADDING: 28,   // px around the overlay text
  OVERLAY_PANEL_RADIUS:  16,   // px — panel corner radius
  OVERLAY_CENTER_Y:     170,   // px — panel centre; above the ghost's start row so the ghost stays visible
  ACCENT_COLOR:        '#ffc75a', // lantern yellow, the single accent: "New best" (11.8:1 on the panel)

  // ── Text ────────────────────────────────────────────────
  TITLE_TEXT:          'Flappy Kiro',
  START_PROMPT:        'Click or press Space to start',
  GAMEOVER_TITLE:      'Game Over',
  RESTART_PROMPT:      'Click or press Space to restart',
  LOADING_TEXT:        'Loading…',
  NEW_BEST_TEXT:       'New best',
  BEST_LABEL:          'Best',  // shown as "Best: N"

  // ── Motion ──────────────────────────────────────────────
  OVERLAY_FADE_MS:      220,   // ms — overlay fade-in (0 = instant)
  SCORE_POP_MS:         160,   // ms — HUD score grow-and-settle (0 = off)
  SCORE_POP_SCALE:      1.3,   // peak size of the score pop (1 = no pop)
  REDUCED_MOTION_QUERY: '(prefers-reduced-motion: reduce)',

  // ── Storage and assets ──────────────────────────────────
  SCORE_STORAGE_KEY:   'flappyKiroHighScore',
  ASSET_GHOST:         'assets/ghosty.png',
  ASSET_JUMP:          'assets/jump.wav',
  ASSET_GAME_OVER:     'assets/game_over.wav',
};
```

Adding a new setting means adding one key here, with a unit comment, in the right group. Nothing else needs registering: URL overrides and validation of numeric keys pick it up automatically.

### `CONFIG_PRESETS`: difficulty presets

Each preset lists **only the keys it changes**; everything else comes from `BASE_CONFIG`. `normal` is empty, meaning the base values.

```js
const CONFIG_PRESETS = {
  easy:   { GRAVITY: 0.4, PIPE_GAP: 190, PIPE_MAX_TOP_HEIGHT: 300, PIPE_SPEED: 2.5, GHOST_HITBOX_INSET: 8 },
  normal: {},
  hard:   { GRAVITY: 0.6, PIPE_GAP: 135, PIPE_SPEED: 3.5, PIPE_INTERVAL: 250 },
};
```

### `DERIVED`: values computed from other settings

Values that follow from other settings are computed **once**, in `config.js`, from the final `CONFIG`. Game logic reads them from `DERIVED` and never recomputes them, so changing a base value updates everything that depends on it.

```js
const DERIVED = Object.freeze({
  PLAY_HEIGHT:        CONFIG.CANVAS_HEIGHT - CONFIG.HUD_HEIGHT,          // px — sky area above the HUD
  PIPE_CAP_OVERHANG: (CONFIG.PIPE_CAP_WIDTH - CONFIG.PIPE_WIDTH) / 2,    // px — cap overhang on each side
  GHOST_HITBOX_W:     CONFIG.GHOST_WIDTH  - 2 * CONFIG.GHOST_HITBOX_INSET,
  GHOST_HITBOX_H:     CONFIG.GHOST_HEIGHT - 2 * CONFIG.GHOST_HITBOX_INSET,
  GHOST_START_Y:     (CONFIG.CANVAS_HEIGHT - CONFIG.HUD_HEIGHT - CONFIG.GHOST_HEIGHT) / 2,
  DEG_TO_RAD:         Math.PI / 180,
  EASE_OUT:           (t) => 1 - (1 - t) ** 3,  // cubic ease-out, t in [0, 1]
  MS_PER_SECOND:      1000,
  HALF:               0.5,   // for centring text and sprites
  TWO:                2,     // full circle = Math.PI * TWO; diameter = radius * TWO
});
```

Because derivation lives in `config.js`, literals such as `2`, `180`, `1000` and `0.5` are allowed there; CP-1 applies to `game.js`, which uses `DERIVED.MS_PER_SECOND` and `DERIVED.HALF` instead.

### `validateConfig(cfg)` → `string[]`

Returns one plain-language message per broken rule, or an empty array. Rules:

| Rule | Why |
|---|---|
| Every numeric key is a finite number | catches typos like `GRAVITY: '0.5'` or `NaN` from the URL |
| `CANVAS_WIDTH`, `CANVAS_HEIGHT`, `HUD_HEIGHT`, `TARGET_FPS`, `MAX_DELTA_MS`, `GRAVITY`, `PIPE_SPEED`, `PIPE_GAP`, `PIPE_INTERVAL`, `PIPE_WIDTH`, `GHOST_WIDTH`, `GHOST_HEIGHT` are `> 0` | zero or negative values freeze or break the game |
| `JUMP_VELOCITY < 0` | a jump must go up |
| `HUD_HEIGHT < CANVAS_HEIGHT` | there must be a play area |
| `PIPE_MIN_TOP_HEIGHT <= PIPE_MAX_TOP_HEIGHT` | the random gap range must not be empty |
| `PIPE_MAX_TOP_HEIGHT + PIPE_GAP <= PLAY_HEIGHT - PIPE_MIN_TOP_HEIGHT` | CP-3: both pipes always visible |
| `PIPE_GAP > GHOST_HEIGHT + 2 * GHOST_HITBOX_INSET` | CP-3: the ghost always fits |
| `0 <= GHOST_HITBOX_INSET` and `2 * GHOST_HITBOX_INSET < min(GHOST_WIDTH, GHOST_HEIGHT)` | CP-6: hitbox smaller than the sprite but not empty |
| `PIPE_CAP_WIDTH >= PIPE_WIDTH` | the cap is wider than the shaft |
| `CANVAS_WIDTH / PIPE_INTERVAL >= 2` | REQ-3.6: at least two pipe pairs on screen |
| `STAR_MIN_SIZE <= STAR_MAX_SIZE`, `CLOUD_MIN_Y <= CLOUD_MAX_Y`, and each cloud layer's `minW <= maxW`, `minH <= maxH` | random ranges must not be empty |
| `0 <= STAR_MIN_ALPHA <= STAR_MAX_ALPHA <= 1`, `STAR_COUNT >= 0`, and every cloud layer `alpha` within `[0, 1]` | valid opacity and counts |
| `GHOST_TILT_MAX_UP <= 0 <= GHOST_TILT_MAX_DOWN` | tilt directions are not swapped |
| `0 < OVERLAY_CENTER_Y < PLAY_HEIGHT` | the overlay panel stays in the play area |
| `OVERLAY_FADE_MS >= 0`, `SCORE_POP_MS >= 0`, `GHOST_OUTLINE_BLUR >= 0`, `SCORE_POP_SCALE >= 1` | motion and halo values make sense |

`BASE_CONFIG` itself must pass validation (asserted at load; a failure here is a programming error and is logged with `console.error`).

---

## Architecture

The game uses a **state-machine loop**. All mutable state lives in a single `state` object; `CONFIG` and `DERIVED` are frozen. The `requestAnimationFrame` loop reads `state.phase` and dispatches to the appropriate update and render functions.

### State Machine

```
         ┌──────────┐
  load ──►  START   │◄─── restart input (game-over phase)
         └────┬─────┘
       input  │ (click / Space)
         ┌────▼─────┐
         │ PLAYING  │
         └────┬─────┘
    collision │ / out-of-bounds
         ┌────▼─────┐
         │ GAME_OVER│
         └──────────┘
```

Phases: `'start'` | `'playing'` | `'gameover'`

### Game State Object

```js
// Initialised / reset by resetState()
const state = {
  phase:        'start',
  score:        0,
  highScore:    0,          // loaded from localStorage on init

  ghost: {
    y:          0,          // vertical centre position
    vy:         0,          // vertical velocity (px/frame)
    tilt:       0,          // current rotation in degrees
  },

  pipes: [],                // array of PipePair objects (see below)
  nextPipeX:    0,          // x at which the next pair spawns

  clouds: [],               // array of Cloud objects per layer

  frameCount:   0,          // frames played this game
};
```

---

## Components

### 1. `initAssets()` → `Promise<void>`

Loads `ghosty.png`, `jump.wav`, and `game_over.wav` into module-level variables (`ghostImg`, `jumpSound`, `gameOverSound`) before the first frame renders. The `<canvas>` shows a "Loading…" message until the promise resolves.

### 2. `resetState()`

Sets `state.phase = 'start'`, clears `pipes`, resets ghost position to vertical centre, sets `vy = 0`, seeds `clouds` with randomised starting positions across the full canvas width, and resets `score` to 0 without touching `highScore`.

### 3. `handleInput(event)`

Registered for `'click'` on the canvas and `'keydown'` (Space) on `window`.

- Phase `'start'` → calls `startGame()`.
- Phase `'playing'` → applies jump impulse: `state.ghost.vy = CONFIG.JUMP_VELOCITY`; plays `jumpSound`.
- Phase `'gameover'` → calls `resetState()` then `startGame()`.

### 4. `startGame()`

Sets `state.phase = 'playing'`, places the first pipe pair at `CONFIG.CANVAS_WIDTH + CONFIG.PIPE_WIDTH`, sets `state.nextPipeX`.

### 5. `update(dt)`

Called each frame with a capped delta (seconds). Runs only when `state.phase === 'playing'`.

**Sub-steps in order:**

1. **Physics** — apply gravity: `vy += CONFIG.GRAVITY`; update `ghost.y += vy`; clamp `ghost.y` to `[0, CANVAS_HEIGHT - HUD_HEIGHT - GHOST_HEIGHT]`.
2. **Tilt** — interpolate `ghost.tilt` toward `GHOST_TILT_MAX_DOWN` (falling) or `GHOST_TILT_MAX_UP` (vy < 0).
3. **Pipes** — move each pipe left by `CONFIG.PIPE_SPEED`; remove pipes whose right edge < 0; spawn new pair when the last pipe's x ≤ `CANVAS_WIDTH - PIPE_INTERVAL`.
4. **Score** — for each pipe pair not yet scored, check if `GHOST_X > pipe.x + PIPE_WIDTH / 2`; if so, increment `state.score` and mark pair as scored.
5. **Clouds** — move each cloud left by its layer speed; wrap to right side when it exits left.
6. **Collision** — AABB test ghost hitbox against each pipe rect; top-of-canvas test; if hit, call `triggerGameOver()`.

### 6. `triggerGameOver()`

Sets `state.phase = 'gameover'`. Updates `highScore` if `score > highScore` and writes to `localStorage`. Plays `gameOverSound`.

### 7. `render()`

Called every frame regardless of phase. All drawing is on the single `<canvas>` context.

**Draw order (back to front):**

1. Clear canvas with `CONFIG.SKY_COLOR`.
2. Draw the moon, its glow and the stars (part of `drawNightSky()`).
3. Draw mist layers (back → front) using `drawCloud()`.
4. Draw all pipe pairs using `drawPipePair()`.
5. Draw ghost sprite using `drawGhost()`.
6. Draw HUD footer using `drawHUD()`.
7. If `state.phase === 'start'` → draw start overlay.
8. If `state.phase === 'gameover'` → draw game-over overlay.

### 8. `drawPipePair(pipe)`

Draws two stone pillars (top and bottom) with `drawPipeSegment(shaft, cap, rimY)`. Each segment:
- Shaft: `PIPE_SHAFT_COLOR`, a lit stripe (`PIPE_HIGHLIGHT_COLOR`) on the left edge, a shaded stripe (`PIPE_SHADOW_COLOR`) on the right edge, horizontal mortar lines every `PIPE_BRICK_HEIGHT` px aligned to the gap-facing end, and a `PIPE_OUTLINE_COLOR` outline.
- Cap: wider rectangle at the inner end in `PIPE_CAP_COLOR` with a lit stripe and outline.
- Lantern rim: a `PIPE_GLOW_WIDTH` line in `PIPE_GLOW_COLOR` along the cap's gap-facing edge (`rimY`), with `shadowBlur = PIPE_GLOW_BLUR`.

### 9. `drawCloud(cloud)`

Draws one mist puff: a unit-circle radial gradient (built once per layer at boot, from `CLOUD_RGB` at the layer's `alpha` to fully transparent) scaled to the puff's `w × h` box, so it fades to nothing at its edge.

### 10. `drawGhost()`

Saves canvas state, translates to ghost centre, rotates by `state.ghost.tilt` degrees, draws `ghostImg` centred, restores.

### 11. `drawHUD()`

Fills the footer bar, then draws "Score: N | High: N" in `HUD_FONT` centred horizontally.

### 12. `drawNightSky(now)`

Replaces the sketch overlay. Paints the **whole canvas** with the sky gradient (`SKY_COLOR` → `SKY_BOTTOM_COLOR`, built once at boot); painting under the HUD too matters, because the HUD bar is translucent and would otherwise show the previous frame. Then draws the moon glow and moon (`MOON_*`), then `STAR_COUNT` stars at positions computed once at boot. Each star's alpha moves between `STAR_MIN_ALPHA` and `STAR_MAX_ALPHA` on a sine wave (`STAR_TWINKLE_SPEED`, random phase per star); with reduced motion on, stars stay at `STAR_MAX_ALPHA`.

### 13. Game Loop — `gameLoop(timestamp)`

```js
function gameLoop(timestamp) {
  const raw = timestamp - lastTimestamp;
  const dt  = Math.min(raw, CONFIG.MAX_DELTA_MS) / 1000; // seconds
  lastTimestamp = timestamp;

  update(dt);
  render();
  requestAnimationFrame(gameLoop);
}
```

---

## Data Structures

### PipePair

```js
{
  x:       Number,   // left edge of pipe shaft
  gapY:    Number,   // y of the top of the gap
  scored:  Boolean,  // true once ghost has passed this pair
}
```

Top pipe occupies `[0, gapY]` vertically.  
Bottom pipe occupies `[gapY + PIPE_GAP, CANVAS_HEIGHT - HUD_HEIGHT]` vertically.

### Cloud

```js
{
  x:       Number,   // left edge
  y:       Number,   // top edge
  w:       Number,   // width
  h:       Number,   // height
  layer:   Number,   // 0, 1, or 2 — determines scroll speed
}
```

---

## Correctness Properties

The following invariants must hold at all times and can be asserted in tests or debug builds:

**CP-1 · Config completeness** — Every constant referenced in `game.js` is a named key in `CONFIG` or `DERIVED`. No numeric literal other than `0`, `1`, or array indices appears in `game.js`; no string that is shown to the player, a colour, a font or an asset path appears in `game.js`.

**CP-2 · State isolation** — `resetState()` produces a game state equivalent to initial load. After `resetState()`, `state.score === 0`, `state.pipes.length === 0`, and `state.ghost.vy === 0`.

**CP-3 · Pipe gap safety** — For every spawned pipe pair, `gapY >= PIPE_MIN_TOP_HEIGHT` and `gapY + PIPE_GAP <= CANVAS_HEIGHT - HUD_HEIGHT - PIPE_MIN_TOP_HEIGHT`. The ghost can always fit through the gap: `PIPE_GAP > GHOST_HEIGHT + 2 * GHOST_HITBOX_INSET`.

**CP-4 · Score monotonicity** — `state.score` never decreases during a single game session. Each pipe pair is scored at most once (enforced by the `scored` flag).

**CP-5 · High-score persistence** — `highScore` after `triggerGameOver()` equals `Math.max(priorHighScore, finalScore)`. The value written to `localStorage` matches `state.highScore`.

**CP-6 · Collision hitbox inset** — The ghost's effective hitbox is `{ x: GHOST_X + HITBOX_INSET, y: ghost.y + HITBOX_INSET, w: GHOST_WIDTH - 2*HITBOX_INSET, h: GHOST_HEIGHT - 2*HITBOX_INSET }`. It is always strictly smaller than the sprite bounding box.

**CP-7 · Frame delta cap** — `dt` passed to `update()` is never greater than `CONFIG.MAX_DELTA_MS / 1000`. Physics values (velocity, position) therefore have bounded per-frame change.

**CP-8 · Audio resilience** — All `sound.play()` calls are wrapped in a try/catch or `.catch(() => {})` so a browser autoplay block never throws an unhandled rejection.

**CP-9 · No out-of-bounds cloud wrap** — After each cloud update, every cloud satisfies `cloud.x > -cloud.w` (not off-left without wrapping) and `cloud.x < CONFIG.CANVAS_WIDTH + cloud.w` (not spawned off-right beyond one width). The wrap repositions the cloud to `CANVAS_WIDTH` when `cloud.x + cloud.w < 0`.

**CP-10 · Render layer order** — The draw order specified in `render()` is never violated: sky gradient < moon and stars < mist < pipes < ghost < HUD < overlays. No component draws outside its designated layer.

**CP-11 · Config safety** — The `CONFIG` the game runs with always passes `validateConfig()`. If a preset or URL override produces an invalid config, every problem is logged with `console.error` and the game runs with `BASE_CONFIG`. `CONFIG`, its `CLOUD_LAYERS` entries, and `DERIVED` are frozen: assigning to any of them has no effect (and throws in strict mode).

**CP-12 · Override isolation** — URL overrides and presets only change keys that exist in `BASE_CONFIG`, and URL overrides only change numeric keys. They are never written to `localStorage`, so loading the page without a query string always runs the defaults (or the chosen preset).

---

## Visual Polish (REQ-11)

Desktop browser only. All values below are `CONFIG` keys; nothing new is hard-coded in `game.js`.

### Overlay panel

`drawOverlay(items, alpha)` replaces `drawOverlay(title, lines)`. `items` is a list of `{ text, font, color, lineHeight }`.

1. Dim the play area with `OVERLAY_BG` (lighter than before: the panel now carries the contrast).
2. Measure every item with `ctx.measureText`; the panel is the widest item plus `2 × OVERLAY_PANEL_PADDING` wide, and the sum of `lineHeight`s plus `2 × OVERLAY_PANEL_PADDING` tall, centred horizontally with its vertical centre at `OVERLAY_CENTER_Y`, which sits above the ghost's start row so the ghost stays visible on the start screen (REQ-1.3).
3. Fill a rounded rectangle (`OVERLAY_PANEL_RADIUS`) with `OVERLAY_PANEL_COLOR`. The path comes from the helper `roundedRectPath(x, y, w, h, r)`. A 1 px `OVERLAY_PANEL_BORDER_COLOR` line outlines the panel.
4. Draw each item centred in its own line box.
5. The whole overlay is drawn at `ctx.globalAlpha = alpha` (see Motion).

Measured worst case (panel over the densest mist): title 15.4:1, body text 14.7:1, accent 11.8:1. The title uses `OVERLAY_TITLE_COLOR`.

**Start overlay:** title (`OVERLAY_TITLE_FONT`, line height `OVERLAY_TITLE_GAP`), then `START_PROMPT`.

**Game-over overlay:** `GAMEOVER_TITLE`; the final score as a bare number in `OVERLAY_SCORE_FONT` (line height `OVERLAY_SCORE_LINE_HEIGHT`); then either `NEW_BEST_TEXT` in `ACCENT_COLOR` (when this game set a new high score) or `"BEST_LABEL: N"` in `OVERLAY_TEXT_COLOR`; then `RESTART_PROMPT`. `triggerGameOver()` records `state.newBest = score > previous highScore` so the overlay knows which line to show.

### HUD

- `'playing'`: `"Score: N | High: N"` as before.
- `'start'` and `'gameover'`: the bar is drawn with no text, so each fact appears once (the overlay owns the score on game over).

### Ghost halo

`drawGhost()` sets `ctx.shadowColor = GHOST_OUTLINE_COLOR`, `ctx.shadowBlur = GHOST_OUTLINE_BLUR`, zero offsets, before `drawImage`, inside the existing `save()/restore()`. Here the halo is a soft pale glow rather than a dark edge: on a night sky the white sprite itself carries the contrast (15:1 on the sky, 5.7:1 on the densest mist).

### Motion

New state fields, set by `resetState()`: `overlayShownAt` (timestamp the current overlay appeared), `scorePopAt` (timestamp of the last point, `null` when none), `newBest` (boolean).

- `render(now)` receives the frame timestamp from `gameLoop`.
- **Overlay fade:** `alpha = EASE_OUT(min((now - overlayShownAt) / OVERLAY_FADE_MS, 1))`. `overlayShownAt` is set when the start overlay first appears (boot and `resetState()`) and in `triggerGameOver()`.
- **Score pop:** while `now - scorePopAt < SCORE_POP_MS`, the HUD text is drawn scaled about its centre by `1 + (SCORE_POP_SCALE - 1) × (1 - EASE_OUT(progress))`.
- **Input is never blocked by animation:** `handleInput()` ignores fade state.

### Reduced motion

`reducedMotion` is a module-level boolean read from `window.matchMedia(CONFIG.REDUCED_MOTION_QUERY).matches` at boot and updated by the query's `change` event. When true:

- `updateClouds()` does not move clouds;
- the overlay alpha is `1` and the score pop is skipped.

Pipes, the ghost and its tilt still move: they are the game itself.

### Brand

No logo, mark or lookalike shape of Kiro or any other company. "Kiro" appears only as plain text in `TITLE_TEXT`.

**CP-13 · Readable at all times** — Overlay text is drawn only on `OVERLAY_PANEL_COLOR`, never directly on the sky, and the measured worst-case contrast is at least 4.5:1 (text) and 3:1 (ghost against mist, pillar shaft against sky, pillar outline against the densest mist: measured 3.26:1). A colour change in `CONFIG` must be re-measured.

**CP-14 · Motion is optional** — With reduced motion on, every cloud's `x` is unchanged between frames, stars do not twinkle, overlay alpha is `1` and the HUD is never scaled. No input is ever ignored because an animation is running.

**CP-15 · Each fact once** — In the `'gameover'` phase the score appears once (overlay) and the HUD bar has no text; "New best" and "Best: N" are never shown together.
