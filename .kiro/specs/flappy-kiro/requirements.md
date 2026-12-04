# Flappy Kiro – Requirements

## Overview

Flappy Kiro is a browser-based endless scroller. The player guides a ghost character through a gauntlet of pipes by tapping or clicking to make it rise. The game runs entirely in a single HTML file with no build step or external dependencies.

---

## User Stories and Acceptance Criteria

### REQ-1 · Game Entry and Start Screen

**As a player, I want to see a start prompt when the page loads so I know how to begin.**

1. On load the canvas renders the full game background (sky, clouds, pipes) in a paused state.
2. A centred overlay displays the game title and the instruction "Click or press Space to start".
3. The ghost is visible and stationary in its starting position.
4. No pipes are moving and no score is shown until the game starts.
5. Clicking the canvas or pressing Space dismisses the overlay and begins gameplay.

---

### REQ-2 · Player Character

**As a player, I want to control a ghost character so the game has a distinct identity.**

1. The player character renders using `app/assets/ghosty.png` at a fixed horizontal position approximately 25 % from the left edge.
2. The ghost falls under constant simulated gravity each frame when the game is running.
3. Each jump input (mouse click or Space key) applies an upward velocity impulse to the ghost, interrupting any current downward movement.
4. Only one jump impulse fires per discrete input event (holding Space or holding the mouse button does not repeat).
5. The ghost's vertical position is clamped so it cannot travel above the top edge of the canvas.
6. The ghost rotates slightly nose-down as it falls and returns to level when jumping, giving a visual arc cue.

---

### REQ-3 · Pipes

**As a player, I want an obstacle course of pipes so the game presents a challenge.**

1. Pipes spawn off the right edge of the canvas at a fixed horizontal interval defined in the central config.
2. Each pipe pair consists of one pipe extending downward from the top edge and one extending upward from the bottom edge, with a gap between them.
3. The gap size is constant (defined in config) and the vertical position of each gap is chosen at random within safe margins so both top and bottom pipes are always visible.
4. Pipes scroll left at the speed defined in config and are removed from memory once they pass the left edge.
5. Each pipe segment is drawn as a filled rectangle (the shaft) with a wider cap rectangle on the inner end, matching the green retro style in the reference image.
6. The game draws at least two pipe pairs on screen at all times once gameplay begins.

---

### REQ-4 · Collision Detection

**As a player, I want the game to end when I hit a pipe so my skill is tested fairly.**

1. The game tests axis-aligned bounding-box (AABB) overlap between the ghost sprite and every visible pipe rectangle each frame.
2. A collision with any pipe shaft or pipe cap triggers game-over.
3. Exiting through the top of the canvas (ghost y < 0) also triggers game-over.
4. The game-over state freezes all movement immediately.
5. The collision hitbox for the ghost is inset by a small margin (defined in config) relative to the sprite's bounding box to allow visually close passes.

---

### REQ-5 · Scoring

**As a player, I want to see my score increase as I pass pipes so I have a sense of progress.**

1. The score increments by 1 each time the ghost's leading edge passes the trailing edge of a pipe pair's horizontal centre.
2. The current score is displayed in the HUD at all times during gameplay.
3. The all-time high score is stored in `localStorage` and displayed in the HUD alongside the current score.
4. If the current score at game-over exceeds the stored high score, the stored value is updated before displaying the game-over screen.
5. The HUD renders in a dark semi-transparent footer bar at the bottom of the canvas in the format "Score: N | High: N".

---

### REQ-6 · Game-Over Screen

**As a player, I want a clear game-over state so I know when to retry.**

1. When a collision or out-of-bounds event occurs, `game_over.wav` plays once.
2. A centred overlay displays "Game Over", the final score, and the instruction "Click or press Space to restart".
3. The ghost, pipes, and clouds are frozen (no movement) while the overlay is visible.
4. Clicking or pressing Space resets all game state and begins a new game immediately (no reload required).
5. The high score persists across restarts within the same browser session and across page reloads.

---

### REQ-7 · Audio

**As a player, I want audio feedback so the game feels responsive.**

1. `app/assets/jump.wav` plays each time the player applies a jump impulse.
2. `app/assets/game_over.wav` plays once when the game-over state is entered.
3. Audio does not play during the start screen.
4. If the browser blocks autoplay before first user interaction, audio is silently skipped rather than throwing an error.
5. Audio files are loaded at startup; playback re-triggers by resetting `currentTime` to 0 so rapid re-use does not clip.

---

### REQ-8 · Visual Style: Night Haunt

**As a player, I want a moody night-time look that suits the ghost, so the game has a distinct, consistent identity.**

1. The sky is a vertical gradient from deep navy at the top to violet at the bottom (colours in config), filling the full canvas width, with height fixed by config.
2. A pale moon with a soft glow sits in the upper sky, and a fixed field of small stars twinkles gently (star positions are computed once, not per frame).
3. Clouds are soft lavender mist puffs: elliptical radial gradients that fade to transparent at their edges, at low opacity (at most 0.2 at their centre).
4. Three mist layers scroll at different speeds (slowest at back, fastest at front) to create a parallax depth effect; layer speeds are defined in config.
5. Pipes are drawn as stone pillars: a grey-violet shaft with a lit left edge, a shaded right edge, horizontal mortar lines and a dark outline, topped by a wider cap whose gap-facing edge glows lantern-yellow so the opening reads at a glance.
6. The HUD footer is a near-opaque dark bar spanning the full canvas width, with a thin lantern-yellow line along its top and light text.
7. Lantern yellow is the single accent colour. It is used only for the cap glow, the thin HUD and panel borders, and "New best".
8. All rendering uses the HTML5 Canvas 2D API; no external image or font files are needed beyond `ghosty.png` (fonts are system fonts).
9. This is an original look: it does not copy the art, colours or layout of any existing game.

---

### REQ-9 · Responsiveness and Performance

**As a player, I want the game to run smoothly so the experience is not frustrating.**

1. The game loop runs via `requestAnimationFrame` and caps delta-time to a maximum of 50 ms to prevent large jumps after tab switches.
2. The canvas element is centred horizontally in the page and does not overflow the viewport.
3. The game renders at a stable 60 fps on a mid-range laptop under normal conditions (no layout thrashing, no per-frame DOM queries).
4. All game objects outside the visible canvas area are skipped during rendering.
5. The page requires no network requests after initial load (all assets are local).

---

### REQ-10 · Tuneable Configuration

**As a developer, I want every constant and parameter in one place so I can change how the game looks and plays without reading game logic.**

1. Every tuneable value (sizes, physics, speeds, colours, fonts, displayed text, timings, storage key and asset paths) is defined in a single file, `app/config.js`. `app/game.js` contains no such values.
2. Each setting has a descriptive name and a comment giving its unit, and settings are grouped by topic, with the difficulty settings grouped together.
3. Values that depend on other settings (for example the play-area height) are computed from them, so changing one setting never requires editing another to match.
4. The player can choose a difficulty preset (`easy`, `normal`, `hard`) with the URL query `?preset=<name>`; `normal` is the default.
5. A developer can try a different value for any numeric setting without editing files, using the URL query `?SETTING_NAME=value` (for example `?GRAVITY=0.4`).
6. At startup the configuration is checked for impossible values (such as a pipe gap too small for the ghost). If any are found, each problem is reported in the browser console in plain language and the game runs with the default values.
7. Presets and URL overrides are not remembered: loading the page without a query string runs the default configuration.

---

### REQ-11 · Readability and Motion Polish (desktop browser)

**As a player on a desktop browser, I want every piece of text and the ghost to stand out clearly, and the screens to feel smooth, so the game is easy to read and pleasant to play.**

Scope: desktop browsers at the default page size. Phone layout is out of scope.

1. All overlay text has a contrast ratio of at least 4.5:1 against whatever is behind it, including mist (WCAG 2.2, 1.4.3). It sits on a dark rounded panel rather than directly on the sky.
2. The ghost is always distinguishable from the sky and mist: it has a contrast of at least 3:1 against both (WCAG 2.2, 1.4.11).
3. Pillar edges have a contrast of at least 3:1 against what is behind them: the shaft against the sky, and the dark outline against the densest mist.
4. Each fact appears once on screen. On the game-over screen the final score is shown large in the overlay and the HUD shows no text; the overlay shows "New best" (in the single accent colour) when the score beat the previous best, or "Best: N" otherwise, but never both.
5. Overlays fade in with an ease-out curve, and the HUD score briefly grows and settles each time it goes up. Input works immediately, even while an overlay is still fading in.
6. When the operating system asks for reduced motion (`prefers-reduced-motion: reduce`), the clouds stay still and overlays and the score appear without animation. Pipes and the ghost still move, because they are the game. The setting is followed live if it changes while the page is open.
7. Brand: the game uses no third-party logo or lookalike mark; "Kiro" appears as plain text in the title only.
