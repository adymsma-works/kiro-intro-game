'use strict';

/* =========================================================================
 * Flappy Kiro
 * Spec: .kiro/specs/flappy-kiro/ (requirements.md, design.md, tasks.md)
 * ========================================================================= */

// CONFIG and DERIVED come from config.js (loaded first). This file defines no values.

// ---------------------------------------------------------------------------
// Module-level handles
// ---------------------------------------------------------------------------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let ghostImg = null;
let jumpSound = null;
let gameOverSound = null;
let sketchLayer = null;   // offscreen canvas holding the pre-drawn sketch texture
let lastTimestamp = 0;
let reducedMotion = false; // follows the OS setting live (REQ-11.6)

// ---------------------------------------------------------------------------
// State (TASK-5)
// ---------------------------------------------------------------------------
const state = {
  phase:      'start',
  score:      0,
  highScore:  0,
  ghost:      { y: 0, vy: 0, tilt: 0 },
  pipes:      [],
  nextPipeX:  0,
  clouds:     [],
  frameCount: 0,
  overlayShownAt: 0,     // timestamp the current overlay appeared
  scorePopAt:     null,  // timestamp of the last point, null when none
  newBest:        false, // true when the last game beat the previous high score
};

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------
function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function playSound(sound) {
  // CP-8: never let an autoplay block surface as an unhandled rejection.
  if (!sound) return;
  try {
    sound.currentTime = 0;
    const p = sound.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (_) { /* silently skip */ }
}

function loadHighScore() {
  try {
    const stored = Number(localStorage.getItem(CONFIG.SCORE_STORAGE_KEY));
    return Number.isInteger(stored) && stored > 0 ? stored : 0;
  } catch (_) {
    return 0; // storage disabled (e.g. privacy mode)
  }
}

function saveHighScore(value) {
  try {
    localStorage.setItem(CONFIG.SCORE_STORAGE_KEY, String(value));
  } catch (_) { /* storage disabled */ }
}

// ---------------------------------------------------------------------------
// 1. initAssets (TASK-2, TASK-13)
// ---------------------------------------------------------------------------
function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null); // fall back to a drawn placeholder
    img.src = src;
  });
}

function loadAudio(src) {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = 'auto';
    const done = (ok) => {
      audio.removeEventListener('canplaythrough', onReady);
      audio.removeEventListener('error', onError);
      resolve(ok ? audio : null);
    };
    const onReady = () => done(true);
    const onError = () => done(false); // game stays playable without sound
    audio.addEventListener('canplaythrough', onReady);
    audio.addEventListener('error', onError);
    audio.src = src;
    audio.load();
  });
}

function initAssets() {
  return Promise.all([
    loadImage(CONFIG.ASSET_GHOST),
    loadAudio(CONFIG.ASSET_JUMP),
    loadAudio(CONFIG.ASSET_GAME_OVER),
  ]).then(([img, jump, over]) => {
    ghostImg = img;
    jumpSound = jump;
    gameOverSound = over;
  });
}

// ---------------------------------------------------------------------------
// Sketch texture (TASK-3) — computed once, drawn every frame.
// ---------------------------------------------------------------------------
function buildSketchLayer() {
  const layer = document.createElement('canvas');
  layer.width = CONFIG.CANVAS_WIDTH;
  layer.height = DERIVED.PLAY_HEIGHT;
  const g = layer.getContext('2d');
  g.strokeStyle = CONFIG.SKETCH_COLOR;
  g.lineWidth = CONFIG.SKETCH_LINE_WIDTH;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i < CONFIG.SKETCH_LINE_COUNT; i++) {
    const x = Math.random() * layer.width;
    const y = Math.random() * layer.height;
    const len = randRange(CONFIG.SKETCH_LINE_MIN_LEN, CONFIG.SKETCH_LINE_MAX_LEN);
    const angle = randRange(-CONFIG.SKETCH_ANGLE_JITTER, CONFIG.SKETCH_ANGLE_JITTER);
    g.moveTo(x, y);
    g.lineTo(x + Math.sin(angle) * len, y + Math.cos(angle) * len);
  }
  g.stroke();
  return layer;
}

function drawSketchOverlay() {
  ctx.save();
  ctx.globalAlpha = CONFIG.SKETCH_ALPHA;
  ctx.drawImage(sketchLayer, 0, 0);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Clouds (TASK-4)
// ---------------------------------------------------------------------------
function makeCloud(layerIndex, x) {
  const layer = CONFIG.CLOUD_LAYERS[layerIndex];
  return {
    x,
    y: randRange(CONFIG.CLOUD_MIN_Y, CONFIG.CLOUD_MAX_Y),
    w: randRange(layer.minW, layer.maxW),
    h: randRange(layer.minH, layer.maxH),
    layer: layerIndex,
  };
}

function seedClouds() {
  const clouds = [];
  CONFIG.CLOUD_LAYERS.forEach((layer, layerIndex) => {
    // Stratified x positions: one random slot per cloud avoids clustering.
    const slot = CONFIG.CANVAS_WIDTH / layer.count;
    for (let i = 0; i < layer.count; i++) {
      clouds.push(makeCloud(layerIndex, slot * i + Math.random() * slot));
    }
  });
  // Back layers first so draw order is back → front.
  return clouds.sort((a, b) => a.layer - b.layer);
}

function updateClouds(frames) {
  if (reducedMotion) return; // CP-14
  for (const cloud of state.clouds) {
    cloud.x -= CONFIG.CLOUD_LAYERS[cloud.layer].speed * frames;
    if (cloud.x + cloud.w < 0) {
      // CP-9: wrap to the right edge with a fresh shape and height.
      const fresh = makeCloud(cloud.layer, CONFIG.CANVAS_WIDTH);
      Object.assign(cloud, fresh);
    }
  }
}

function drawCloud(cloud) {
  if (cloud.x > CONFIG.CANVAS_WIDTH || cloud.x + cloud.w < 0) return; // REQ-9.4
  const { x, y, w, h } = cloud;
  const r = Math.min(CONFIG.CLOUD_CORNER_RADIUS, h * DERIVED.HALF, w * DERIVED.HALF);
  ctx.fillStyle = `rgba(${CONFIG.CLOUD_RGB},${CONFIG.CLOUD_LAYERS[cloud.layer].alpha})`;
  roundedRectPath(x, y, w, h, r);
  ctx.fill();
}

function roundedRectPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// 2. resetState / 4. startGame (TASK-5)
// ---------------------------------------------------------------------------
function resetState() {
  state.phase = 'start';
  state.score = 0;
  state.ghost.y = DERIVED.GHOST_START_Y;
  state.ghost.vy = 0;
  state.ghost.tilt = 0;
  state.pipes = [];
  state.nextPipeX = 0;
  state.clouds = seedClouds();
  state.frameCount = 0;
  state.overlayShownAt = lastTimestamp;
  state.scorePopAt = null;
  state.newBest = false;
}

function randomGapY() {
  return randRange(CONFIG.PIPE_MIN_TOP_HEIGHT, CONFIG.PIPE_MAX_TOP_HEIGHT);
}

function spawnPipe(x) {
  state.pipes.push({ x, gapY: randomGapY(), scored: false });
  state.nextPipeX = x + CONFIG.PIPE_INTERVAL;
}

function startGame() {
  state.phase = 'playing';
  spawnPipe(CONFIG.CANVAS_WIDTH + CONFIG.PIPE_WIDTH);
}

// ---------------------------------------------------------------------------
// 3. handleInput (TASK-5, TASK-6, TASK-13)
// ---------------------------------------------------------------------------
function handleInput(event) {
  if (event.type === 'keydown') {
    if (event.code !== 'Space') return;
    event.preventDefault();      // stop page scroll
    if (event.repeat) return;    // REQ-2.4: holding Space does not repeat
  }

  switch (state.phase) {
    case 'start':
      startGame();
      break;
    case 'playing':
      state.ghost.vy = CONFIG.JUMP_VELOCITY;
      playSound(jumpSound);
      break;
    case 'gameover':
      resetState();
      startGame();
      break;
    default:
      break;
  }
}

// ---------------------------------------------------------------------------
// Pipe geometry shared by collision and drawing
// ---------------------------------------------------------------------------
function pipeRects(pipe) {
  const capX = pipe.x - DERIVED.PIPE_CAP_OVERHANG;
  const bottomY = pipe.gapY + CONFIG.PIPE_GAP;
  return {
    topShaft:    { x: pipe.x, y: 0, w: CONFIG.PIPE_WIDTH, h: pipe.gapY },
    topCap:      { x: capX, y: pipe.gapY - CONFIG.PIPE_CAP_HEIGHT, w: CONFIG.PIPE_CAP_WIDTH, h: CONFIG.PIPE_CAP_HEIGHT },
    bottomShaft: { x: pipe.x, y: bottomY, w: CONFIG.PIPE_WIDTH, h: DERIVED.PLAY_HEIGHT - bottomY },
    bottomCap:   { x: capX, y: bottomY, w: CONFIG.PIPE_CAP_WIDTH, h: CONFIG.PIPE_CAP_HEIGHT },
  };
}

function ghostHitbox() {
  // CP-6
  const inset = CONFIG.GHOST_HITBOX_INSET;
  return {
    x: CONFIG.GHOST_X + inset,
    y: state.ghost.y + inset,
    w: DERIVED.GHOST_HITBOX_W,
    h: DERIVED.GHOST_HITBOX_H,
  };
}

// ---------------------------------------------------------------------------
// 5. update (TASK-6 … TASK-9)
// ---------------------------------------------------------------------------
function update(dt) {
  if (state.phase !== 'playing') return; // REQ-1.4, REQ-6.3: frozen otherwise

  // dt is seconds; physics constants are per frame at TARGET_FPS.
  const frames = dt * CONFIG.TARGET_FPS;
  state.frameCount += 1;

  // 1. Physics
  const ghost = state.ghost;
  ghost.vy += CONFIG.GRAVITY * frames;
  ghost.y += ghost.vy * frames;
  const leftTop = ghost.y < 0; // REQ-4.3: checked before the clamp
  ghost.y = Math.min(Math.max(ghost.y, 0), DERIVED.PLAY_HEIGHT - CONFIG.GHOST_HEIGHT);

  // 2. Tilt
  const target = ghost.vy < 0 ? CONFIG.GHOST_TILT_MAX_UP : CONFIG.GHOST_TILT_MAX_DOWN;
  const step = CONFIG.GHOST_TILT_SPEED * frames;
  if (ghost.tilt < target) ghost.tilt = Math.min(ghost.tilt + step, target);
  else ghost.tilt = Math.max(ghost.tilt - step, target);

  // 3. Pipes
  for (const pipe of state.pipes) pipe.x -= CONFIG.PIPE_SPEED * frames;
  state.nextPipeX -= CONFIG.PIPE_SPEED * frames;
  state.pipes = state.pipes.filter((p) => p.x + CONFIG.PIPE_WIDTH >= 0);
  const last = state.pipes[state.pipes.length - 1];
  if (!last || last.x <= CONFIG.CANVAS_WIDTH - CONFIG.PIPE_INTERVAL) {
    // Spawn at exactly one interval behind the last pair so spacing stays constant.
    spawnPipe(last ? last.x + CONFIG.PIPE_INTERVAL : CONFIG.CANVAS_WIDTH);
  }

  // 4. Score (CP-4)
  for (const pipe of state.pipes) {
    if (!pipe.scored && CONFIG.GHOST_X > pipe.x + CONFIG.PIPE_WIDTH * DERIVED.HALF) {
      pipe.scored = true;
      state.score += 1;
      state.scorePopAt = lastTimestamp;
    }
  }

  // 5. Clouds
  updateClouds(frames);

  // 6. Collision
  if (leftTop) {
    triggerGameOver();
    return;
  }
  const hitbox = ghostHitbox();
  for (const pipe of state.pipes) {
    const r = pipeRects(pipe);
    if (rectsOverlap(hitbox, r.topShaft) || rectsOverlap(hitbox, r.topCap) ||
        rectsOverlap(hitbox, r.bottomShaft) || rectsOverlap(hitbox, r.bottomCap)) {
      triggerGameOver();
      return;
    }
  }
}

// ---------------------------------------------------------------------------
// 6. triggerGameOver (TASK-8, TASK-9, TASK-13)
// ---------------------------------------------------------------------------
function triggerGameOver() {
  if (state.phase === 'gameover') return; // play the sound exactly once
  state.phase = 'gameover';
  state.overlayShownAt = lastTimestamp;
  state.newBest = state.score > state.highScore;
  if (state.newBest) {
    state.highScore = state.score;
    saveHighScore(state.highScore); // CP-5
  }
  playSound(gameOverSound);
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------
function drawRect(r, color) {
  ctx.fillStyle = color;
  ctx.fillRect(r.x, r.y, r.w, r.h);
}

function strokeRect(r) {
  ctx.strokeStyle = CONFIG.PIPE_OUTLINE_COLOR;
  ctx.lineWidth = CONFIG.PIPE_OUTLINE_WIDTH;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
}

function drawPipeSegment(shaft, cap) {
  drawRect(shaft, CONFIG.PIPE_SHAFT_COLOR);
  // Highlight stripe on the inner (left, light-facing) vertical edge of the shaft.
  drawRect({ x: shaft.x + CONFIG.PIPE_OUTLINE_WIDTH, y: shaft.y, w: CONFIG.PIPE_HIGHLIGHT_WIDTH, h: shaft.h },
    CONFIG.PIPE_HIGHLIGHT_COLOR);
  strokeRect(shaft);
  drawRect(cap, CONFIG.PIPE_CAP_COLOR);
  drawRect({ x: cap.x + CONFIG.PIPE_OUTLINE_WIDTH, y: cap.y, w: CONFIG.PIPE_HIGHLIGHT_WIDTH, h: cap.h },
    CONFIG.PIPE_SHAFT_COLOR);
  strokeRect(cap);
}

function drawPipePair(pipe) {
  const capOverhang = DERIVED.PIPE_CAP_OVERHANG;
  if (pipe.x - capOverhang > CONFIG.CANVAS_WIDTH ||
      pipe.x + CONFIG.PIPE_WIDTH + capOverhang < 0) return; // REQ-9.4
  const r = pipeRects(pipe);
  drawPipeSegment(r.topShaft, r.topCap);
  drawPipeSegment(r.bottomShaft, r.bottomCap);
}

function drawGhost() {
  const cx = CONFIG.GHOST_X + CONFIG.GHOST_WIDTH * DERIVED.HALF;
  const cy = state.ghost.y + CONFIG.GHOST_HEIGHT * DERIVED.HALF;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(state.ghost.tilt * DERIVED.DEG_TO_RAD);
  ctx.shadowColor = CONFIG.GHOST_OUTLINE_COLOR; // halo keeps the ghost visible on clouds
  ctx.shadowBlur = CONFIG.GHOST_OUTLINE_BLUR;
  if (ghostImg) {
    // Fit the sprite inside the ghost box without distorting its aspect ratio.
    const scale = Math.min(CONFIG.GHOST_WIDTH / ghostImg.width, CONFIG.GHOST_HEIGHT / ghostImg.height);
    const w = ghostImg.width * scale;
    const h = ghostImg.height * scale;
    ctx.drawImage(ghostImg, -w * DERIVED.HALF, -h * DERIVED.HALF, w, h);
  } else {
    ctx.fillStyle = CONFIG.OVERLAY_TEXT_COLOR;
    ctx.fillRect(-CONFIG.GHOST_WIDTH * DERIVED.HALF, -CONFIG.GHOST_HEIGHT * DERIVED.HALF, CONFIG.GHOST_WIDTH, CONFIG.GHOST_HEIGHT);
  }
  ctx.restore();
}

function animProgress(now, since, durationMs) {
  if (durationMs <= 0) return 1;
  return Math.min(Math.max((now - since) / durationMs, 0), 1);
}

function drawHUD(now) {
  ctx.fillStyle = CONFIG.HUD_COLOR;
  ctx.fillRect(0, DERIVED.PLAY_HEIGHT, CONFIG.CANVAS_WIDTH, CONFIG.HUD_HEIGHT);
  // Text only while playing: REQ-1.4 (start) and CP-15 (game over shows the score in the overlay).
  if (state.phase !== 'playing') return;

  let scale = 1;
  if (!reducedMotion && state.scorePopAt !== null) {
    const t = animProgress(now, state.scorePopAt, CONFIG.SCORE_POP_MS);
    scale = 1 + (CONFIG.SCORE_POP_SCALE - 1) * (1 - DERIVED.EASE_OUT(t));
  }
  ctx.save();
  ctx.translate(CONFIG.CANVAS_WIDTH * DERIVED.HALF, DERIVED.PLAY_HEIGHT + CONFIG.HUD_HEIGHT * DERIVED.HALF);
  ctx.scale(scale, scale);
  ctx.fillStyle = CONFIG.HUD_TEXT_COLOR;
  ctx.font = CONFIG.HUD_FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Score: ${state.score} | High: ${state.highScore}`, 0, 0);
  ctx.restore();
}

function overlayLine(text, kind, color = CONFIG.OVERLAY_TEXT_COLOR) {
  const styles = {
    title: [CONFIG.OVERLAY_TITLE_FONT, CONFIG.OVERLAY_TITLE_GAP],
    score: [CONFIG.OVERLAY_SCORE_FONT, CONFIG.OVERLAY_SCORE_LINE_HEIGHT],
    body:  [CONFIG.OVERLAY_BODY_FONT, CONFIG.OVERLAY_LINE_SPACING],
  };
  const [font, lineHeight] = styles[kind];
  return { text, font, color, lineHeight };
}

function drawOverlay(items, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = CONFIG.OVERLAY_BG;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, DERIVED.PLAY_HEIGHT);

  // Panel sized to its text, centred in the play area (CP-13: text never sits on the sky).
  const pad = CONFIG.OVERLAY_PANEL_PADDING;
  let textWidth = 0;
  let textHeight = 0;
  for (const item of items) {
    ctx.font = item.font;
    textWidth = Math.max(textWidth, ctx.measureText(item.text).width);
    textHeight += item.lineHeight;
  }
  const w = textWidth + pad + pad;
  const h = textHeight + pad + pad;
  const x = (CONFIG.CANVAS_WIDTH - w) * DERIVED.HALF;
  let y = CONFIG.OVERLAY_CENTER_Y - h * DERIVED.HALF;
  ctx.fillStyle = CONFIG.OVERLAY_PANEL_COLOR;
  roundedRectPath(x, y, w, h, CONFIG.OVERLAY_PANEL_RADIUS);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  y += pad;
  for (const item of items) {
    ctx.font = item.font;
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, CONFIG.CANVAS_WIDTH * DERIVED.HALF, y + item.lineHeight * DERIVED.HALF);
    y += item.lineHeight;
  }
  ctx.restore();
}

function overlayAlpha(now) {
  if (reducedMotion) return 1; // CP-14
  return DERIVED.EASE_OUT(animProgress(now, state.overlayShownAt, CONFIG.OVERLAY_FADE_MS));
}

function drawLoading() {
  ctx.fillStyle = CONFIG.SKY_COLOR;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  ctx.fillStyle = CONFIG.OVERLAY_TEXT_COLOR;
  ctx.font = CONFIG.OVERLAY_BODY_FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(CONFIG.LOADING_TEXT, CONFIG.CANVAS_WIDTH * DERIVED.HALF, CONFIG.CANVAS_HEIGHT * DERIVED.HALF);
}

// ---------------------------------------------------------------------------
// 7. render (CP-10: sky < sketch < clouds < pipes < ghost < HUD < overlays)
// ---------------------------------------------------------------------------
function render(now) {
  ctx.fillStyle = CONFIG.SKY_COLOR;                          // 1
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  drawSketchOverlay();                                       // 2
  for (const cloud of state.clouds) drawCloud(cloud);        // 3 (sorted back → front)
  for (const pipe of state.pipes) drawPipePair(pipe);        // 4
  drawGhost();                                               // 5
  drawHUD(now);                                              // 6
  if (state.phase === 'start') {                             // 7
    drawOverlay([
      overlayLine(CONFIG.TITLE_TEXT, 'title'),
      overlayLine(CONFIG.START_PROMPT, 'body'),
    ], overlayAlpha(now));
  } else if (state.phase === 'gameover') {                   // 8
    drawOverlay([
      overlayLine(CONFIG.GAMEOVER_TITLE, 'title'),
      overlayLine(String(state.score), 'score'),
      state.newBest                                          // CP-15: one or the other
        ? overlayLine(CONFIG.NEW_BEST_TEXT, 'body', CONFIG.ACCENT_COLOR)
        : overlayLine(`${CONFIG.BEST_LABEL}: ${state.highScore}`, 'body'),
      overlayLine(CONFIG.RESTART_PROMPT, 'body'),
    ], overlayAlpha(now));
  }
}

// ---------------------------------------------------------------------------
// 13. gameLoop (CP-7)
// ---------------------------------------------------------------------------
function gameLoop(timestamp) {
  const raw = Math.max(timestamp - lastTimestamp, 0);
  const dt = Math.min(raw, CONFIG.MAX_DELTA_MS) / DERIVED.MS_PER_SECOND; // seconds
  lastTimestamp = timestamp;

  update(dt);
  render(timestamp);
  requestAnimationFrame(gameLoop);
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
function boot() {
  canvas.width = CONFIG.CANVAS_WIDTH;
  canvas.height = CONFIG.CANVAS_HEIGHT;
  drawLoading();

  initAssets().then(() => {
    const loading = document.getElementById('loading');
    if (loading) loading.remove();

    sketchLayer = buildSketchLayer();
    const motionQuery = window.matchMedia(CONFIG.REDUCED_MOTION_QUERY);
    reducedMotion = motionQuery.matches;
    motionQuery.addEventListener('change', (e) => { reducedMotion = e.matches; });
    state.highScore = loadHighScore();
    resetState();

    canvas.addEventListener('click', handleInput);
    window.addEventListener('keydown', handleInput);

    requestAnimationFrame((timestamp) => {
      lastTimestamp = timestamp;
      state.overlayShownAt = timestamp; // start overlay fades in from the first frame
      gameLoop(timestamp);
    });
  });
}

boot();
