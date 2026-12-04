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
let kiroLogo = null; // optional, CONFIG.ASSET_KIRO_LOGO
let awsLogo = null;  // optional, CONFIG.ASSET_AWS_LOGO
let audioCtx = null;      // created on the first input (browsers block audio before that)
let stars = [];          // fixed star positions and characters, computed once at boot
let asciiCharW = 0;      // px width of one ASCII_FONT character, measured at boot
let pipeFont = '';       // monospace font sized so PIPE_SHAFT_TEXT fills PIPE_WIDTH
let capText = '';        // '[=======]', as many characters as fit PIPE_CAP_WIDTH
let lastTimestamp = 0;
let reducedMotion = false; // follows the OS setting live (REQ-11.6)

// ---------------------------------------------------------------------------
// State (TASK-5)
// ---------------------------------------------------------------------------
const state = {
  phase:      'start',
  score:      0,
  highScore:  0,
  ghost:      { y: 0, vy: 0, tilt: 0, flapAt: -Infinity, trail: [], lastWisp: 0 },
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

// A square-wave note sliding from f1 to f2 Hz over `dur` seconds (no sound files).
function playSound([f1, f2, dur]) {
  // CP-8: audio problems (blocked, unsupported) are always silent, never an error.
  try {
    audioCtx = audioCtx || new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const t = audioCtx.currentTime;
    osc.type = 'square';
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
    gain.gain.setValueAtTime(CONFIG.SOUND_VOLUME, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + dur);
  } catch (_) { /* silently skip */ }
}

function unlockAudio() {
  try {
    audioCtx = audioCtx || new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (_) { /* no audio */ }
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

function initAssets() {
  return Promise.all([
    loadImage(CONFIG.ASSET_GHOST),
    CONFIG.ASSET_KIRO_LOGO ? loadImage(CONFIG.ASSET_KIRO_LOGO) : null,
    CONFIG.ASSET_AWS_LOGO ? loadImage(CONFIG.ASSET_AWS_LOGO) : null,
  ]).then(([img, kiro, aws]) => {
    ghostImg = img;
    kiroLogo = kiro;
    awsLogo = aws;
  });
}

// ---------------------------------------------------------------------------
// Night sky: flat navy, ASCII moon and twinkling ASCII stars (TASK-17)
// ---------------------------------------------------------------------------
function pick(chars) {
  return chars[Math.floor(Math.random() * chars.length)];
}

function buildSky() {
  // Measure the monospace font once; ASCII layout and pillar text are sized from it.
  ctx.font = CONFIG.ASCII_FONT;
  asciiCharW = ctx.measureText('#').width;
  const shaftChars = CONFIG.PIPE_SHAFT_TEXT.length;
  const size = 16 * CONFIG.PIPE_WIDTH / (shaftChars * asciiCharW);
  pipeFont = `bold ${size}px ${CONFIG.ASCII_FONT.replace(/^\S+\s/, '')}`;
  const capChars = Math.max(2, Math.round(CONFIG.PIPE_CAP_WIDTH / (CONFIG.PIPE_WIDTH / shaftChars)));
  capText = '[' + '='.repeat(capChars - 2) + ']';

  stars = [];
  for (let i = 0; i < CONFIG.STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * CONFIG.CANVAS_WIDTH,
      y: Math.random() * CONFIG.STAR_MAX_Y,
      ch: pick(CONFIG.STAR_CHARS),
      phase: Math.random() * Math.PI * DERIVED.TWO,
    });
  }
}

function drawNightSky(now) {
  // Paint the whole canvas: the HUD bar is translucent, so the previous frame must not show through.
  ctx.fillStyle = CONFIG.SKY_COLOR;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  ctx.font = CONFIG.ASCII_FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // ASCII moon.
  ctx.fillStyle = CONFIG.MOON_COLOR;
  const lineH = 18;
  const top = CONFIG.MOON_Y - (CONFIG.MOON_ART.length - 1) * lineH * DERIVED.HALF;
  CONFIG.MOON_ART.forEach((line, i) => ctx.fillText(line, CONFIG.MOON_X, top + i * lineH));

  // Stars twinkle (fade) unless reduced motion is on (CP-14).
  const range = CONFIG.STAR_MAX_ALPHA - CONFIG.STAR_MIN_ALPHA;
  for (const star of stars) {
    const wave = reducedMotion ? 1 : (Math.sin(now * CONFIG.STAR_TWINKLE_SPEED + star.phase) + 1) * DERIVED.HALF;
    ctx.fillStyle = `rgba(${CONFIG.STAR_COLOR},${CONFIG.STAR_MIN_ALPHA + range * wave})`;
    ctx.fillText(star.ch, star.x, star.y);
  }
}

// ---------------------------------------------------------------------------
// Mist (TASK-4): bands of '~' and '-' in three parallax layers
// ---------------------------------------------------------------------------
function makeCloud(layerIndex, x) {
  const layer = CONFIG.CLOUD_LAYERS[layerIndex];
  const n = Math.round(randRange(layer.minChars, layer.maxChars));
  let text = '';
  for (let i = 0; i < n; i++) text += pick(CONFIG.CLOUD_CHARS);
  return {
    x,
    y: randRange(CONFIG.CLOUD_MIN_Y, CONFIG.CLOUD_MAX_Y),
    text,
    w: n * asciiCharW,
    layer: layerIndex,
  };
}

function seedClouds() {
  const clouds = [];
  CONFIG.CLOUD_LAYERS.forEach((layer, layerIndex) => {
    // Stratified x positions: one random slot per band avoids clustering.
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
      // CP-9: wrap to the right edge with a fresh band and height.
      Object.assign(cloud, makeCloud(cloud.layer, CONFIG.CANVAS_WIDTH));
    }
  }
}

function drawCloud(cloud) {
  if (cloud.x > CONFIG.CANVAS_WIDTH || cloud.x + cloud.w < 0) return; // REQ-9.4
  ctx.font = CONFIG.ASCII_FONT;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = `rgba(${CONFIG.CLOUD_RGB},${CONFIG.CLOUD_LAYERS[cloud.layer].alpha})`;
  ctx.fillText(cloud.text, cloud.x, cloud.y);
}

// An ASCII +---+ box around (x, y, w, h), in the overlay body font.
function asciiBox(x, y, w, h, color) {
  ctx.font = CONFIG.OVERLAY_BODY_FONT;
  const cw = ctx.measureText('-').width;
  const cols = Math.max(2, Math.round(w / cw));
  const lineH = 20;
  const rows = Math.max(2, Math.round(h / lineH));
  const left = x + (w - cols * cw) * DERIVED.HALF;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const edge = '+' + '-'.repeat(cols - 2) + '+';
  ctx.fillText(edge, left, y);
  ctx.fillText(edge, left, y + (rows - 1) * lineH);
  for (let r = 1; r < rows - 1; r++) {
    ctx.fillText('|', left, y + r * lineH);
    ctx.fillText('|', left + (cols - 1) * cw, y + r * lineH);
  }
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
  state.ghost.trail = [];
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
  unlockAudio(); // a user gesture: lets the game-over tone play later

  switch (state.phase) {
    case 'start':
      startGame();
      break;
    case 'playing':
      state.ghost.vy = CONFIG.JUMP_VELOCITY;
      state.ghost.flapAt = lastTimestamp;
      playSound(CONFIG.SOUND_JUMP);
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
  playSound(CONFIG.SOUND_GAME_OVER);
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------
// One ASCII pillar segment: shaft rows of PIPE_SHAFT_TEXT, aligned to the gap edge, then the cap.
function drawPipeSegment(shaft, cap, rimY) {
  ctx.font = pipeFont;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const step = CONFIG.PIPE_ROW_HEIGHT;
  const cx = shaft.x + shaft.w * DERIVED.HALF;

  ctx.save();
  ctx.beginPath();
  ctx.rect(shaft.x, shaft.y, shaft.w, shaft.h);
  ctx.clip(); // rows never spill into the gap
  ctx.fillStyle = CONFIG.PIPE_COLOR;
  const first = shaft.y + ((rimY - shaft.y) % step + step) % step - step;
  for (let y = first; y < shaft.y + shaft.h + step; y += step) {
    ctx.fillText(CONFIG.PIPE_SHAFT_TEXT, cx, y + step * DERIVED.HALF);
  }
  ctx.restore();

  ctx.fillStyle = CONFIG.SKY_COLOR; // cap sits on a clean strip so it reads at a glance
  ctx.fillRect(cap.x, cap.y, cap.w, cap.h);
  ctx.fillStyle = CONFIG.PIPE_CAP_COLOR;
  ctx.fillText(capText, cap.x + cap.w * DERIVED.HALF, cap.y + cap.h * DERIVED.HALF);
}

function drawPipePair(pipe) {
  const capOverhang = DERIVED.PIPE_CAP_OVERHANG;
  if (pipe.x - capOverhang > CONFIG.CANVAS_WIDTH ||
      pipe.x + CONFIG.PIPE_WIDTH + capOverhang < 0) return; // REQ-9.4
  const r = pipeRects(pipe);
  drawPipeSegment(r.topShaft, r.topCap, pipe.gapY);
  drawPipeSegment(r.bottomShaft, r.bottomCap, pipe.gapY + CONFIG.PIPE_GAP);
}

// Eye centres and radii in the ghosty.png sprite, as fractions of its width/height (for blinking).
const GHOST_EYES = [[0.558, 0.354], [0.764, 0.354]];
const GHOST_EYE_R = [0.06, 0.079];

// Kiro-purple wisps behind the ghost: spawned while playing, drift left with the world, fade out.
function drawGhostTrail(now, cx, cy) {
  const g = state.ghost;
  if (reducedMotion) { g.trail = []; return; }
  if (state.phase === 'playing' && now - g.lastWisp >= CONFIG.GHOST_TRAIL_EVERY_MS) {
    g.trail.push({ y: cy + randRange(-4, 8), born: now });
    g.lastWisp = now;
  }
  g.trail = g.trail.filter((w) => now - w.born < CONFIG.GHOST_TRAIL_LIFE_MS);
  const drift = (CONFIG.PIPE_SPEED * CONFIG.TARGET_FPS) / DERIVED.MS_PER_SECOND; // px per ms
  for (const w of g.trail) {
    const t = (now - w.born) / CONFIG.GHOST_TRAIL_LIFE_MS; // 0 → 1
    ctx.fillStyle = `rgba(${CONFIG.GHOST_TRAIL_RGB},${0.45 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(cx - CONFIG.GHOST_WIDTH * 0.35 - (now - w.born) * drift, w.y, CONFIG.GHOST_TRAIL_SIZE * (1 - t * 0.7), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGhost(now) {
  const g = state.ghost;
  const cx = CONFIG.GHOST_X + CONFIG.GHOST_WIDTH * DERIVED.HALF;
  const bob = state.phase === 'start' && !reducedMotion ? Math.sin(now * 0.004) * CONFIG.GHOST_BOB_PX : 0;
  const cy = g.y + CONFIG.GHOST_HEIGHT * DERIVED.HALF + bob;
  drawGhostTrail(now, cx, cy);

  // Squash and stretch: tall and thin right after a flap, easing back to normal.
  const k = reducedMotion ? 0 : CONFIG.GHOST_SQUASH * (1 - animProgress(now, g.flapAt, CONFIG.GHOST_SQUASH_MS));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(g.tilt * DERIVED.DEG_TO_RAD);
  ctx.scale(1 - k * 0.6, 1 + k);
  ctx.shadowColor = CONFIG.GHOST_OUTLINE_COLOR; // halo keeps the ghost visible on clouds
  ctx.shadowBlur = CONFIG.GHOST_OUTLINE_BLUR;
  if (ghostImg) {
    // Fit the sprite inside the ghost box without distorting its aspect ratio.
    const scale = Math.min(CONFIG.GHOST_WIDTH / ghostImg.width, CONFIG.GHOST_HEIGHT / ghostImg.height);
    const w = ghostImg.width * scale;
    const h = ghostImg.height * scale;
    ctx.drawImage(ghostImg, -w * DERIVED.HALF, -h * DERIVED.HALF, w, h);
    // Blink: cover the eyes with body white, then draw closed lids.
    if (!reducedMotion && now % CONFIG.GHOST_BLINK_EVERY_MS < CONFIG.GHOST_BLINK_MS) {
      ctx.shadowBlur = 0;
      for (const [ex, ey] of GHOST_EYES) {
        const x = (ex - DERIVED.HALF) * w, y = (ey - DERIVED.HALF) * h;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(x, y, GHOST_EYE_R[0] * w * 1.3, GHOST_EYE_R[1] * h * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#000000';
        ctx.fillRect(x - GHOST_EYE_R[0] * w, y, GHOST_EYE_R[0] * w * 2, Math.max(1, h * 0.03));
      }
    }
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
  // ASCII +---+ frame like the panels: 3 text rows (top edge, score row, bottom edge) in the 48 px bar.
  asciiBox(6, DERIVED.PLAY_HEIGHT + 4, CONFIG.CANVAS_WIDTH - 12, 60, CONFIG.HUD_BORDER_COLOR);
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
    title: [CONFIG.OVERLAY_TITLE_FONT, CONFIG.OVERLAY_TITLE_GAP, CONFIG.OVERLAY_TITLE_COLOR],
    score: [CONFIG.OVERLAY_SCORE_FONT, CONFIG.OVERLAY_SCORE_LINE_HEIGHT],
    body:  [CONFIG.OVERLAY_BODY_FONT, CONFIG.OVERLAY_LINE_SPACING],
  };
  const [font, lineHeight, kindColor] = styles[kind];
  return { text, font, color: kindColor || color, lineHeight };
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
  ctx.fillRect(x, y, w, h);
  asciiBox(x, y, w, h, CONFIG.OVERLAY_PANEL_BORDER_COLOR);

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

// Draw an image centred at (cx, cy), fitted inside maxW × maxH without distortion.
function drawFitted(img, cx, cy, maxW, maxH) {
  const scale = Math.min(maxW / img.width, maxH / img.height);
  ctx.drawImage(img, cx - img.width * scale * DERIVED.HALF, cy - img.height * scale * DERIVED.HALF,
    img.width * scale, img.height * scale);
}

// Game-over splash: Kiro mark and "by AWS" on top, then the result (CP-15: each fact once).
function drawGameOverSplash(now, alpha) {
  const cx = CONFIG.CANVAS_WIDTH * DERIVED.HALF;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = CONFIG.SPLASH_BG;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  const halo = ctx.createRadialGradient(cx, 130, 0, cx, 130, 190);
  halo.addColorStop(0, CONFIG.SPLASH_GLOW);
  halo.addColorStop(1, 'rgba(195,155,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, 330);

  // Brand block: official logo files if configured, otherwise the Kiro ghost + text.
  const bob = reducedMotion ? 0 : Math.sin(now * 0.003) * 5;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = CONFIG.GHOST_OUTLINE_COLOR;
  ctx.shadowBlur = 24;
  const mark = kiroLogo || ghostImg;
  if (mark) drawFitted(mark, cx, 95 + bob, 96, 96);
  ctx.shadowBlur = 0;
  ctx.font = CONFIG.SPLASH_BRAND_FONT;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(CONFIG.SPLASH_BRAND_TEXT, cx, 178);
  if (awsLogo) drawFitted(awsLogo, cx, 232, 110, 58);
  else {
    ctx.font = CONFIG.OVERLAY_BODY_FONT;
    ctx.fillStyle = CONFIG.KIRO_COLOR;
    ctx.fillText(CONFIG.SPLASH_BY_TEXT, cx, 232);
  }

  // ASCII divider, then the result.
  ctx.font = CONFIG.OVERLAY_BODY_FONT;
  ctx.fillStyle = CONFIG.OVERLAY_PANEL_BORDER_COLOR;
  ctx.fillText('+' + '-'.repeat(26) + '+', cx, 280);
  const lines = [
    [CONFIG.GAMEOVER_TITLE, CONFIG.OVERLAY_TITLE_FONT, CONFIG.OVERLAY_TITLE_COLOR, 325],
    [String(state.score), CONFIG.OVERLAY_SCORE_FONT, CONFIG.OVERLAY_TEXT_COLOR, 392],
    state.newBest
      ? [CONFIG.NEW_BEST_TEXT, CONFIG.OVERLAY_BODY_FONT, CONFIG.ACCENT_COLOR, 447]
      : [`${CONFIG.BEST_LABEL}: ${state.highScore}`, CONFIG.OVERLAY_BODY_FONT, CONFIG.OVERLAY_TEXT_COLOR, 447],
    [CONFIG.RESTART_PROMPT, CONFIG.OVERLAY_BODY_FONT, CONFIG.OVERLAY_TEXT_COLOR, 505],
  ];
  for (const [text, font, color, y] of lines) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(text, cx, y);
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
// 7. render (CP-10: sky, moon, stars < mist < pipes < ghost < HUD < overlays)
// ---------------------------------------------------------------------------
function render(now) {
  drawNightSky(now);                                         // 1–2: gradient, moon, stars
  for (const cloud of state.clouds) drawCloud(cloud);        // 3: mist, sorted back → front
  for (const pipe of state.pipes) drawPipePair(pipe);        // 4
  drawGhost(now);                                            // 5
  drawHUD(now);                                              // 6
  if (state.phase === 'start') {                             // 7
    drawOverlay([
      overlayLine(CONFIG.TITLE_TEXT, 'title'),
      overlayLine(CONFIG.TAGLINE_TEXT, 'body', CONFIG.KIRO_COLOR),
      overlayLine(CONFIG.START_PROMPT, 'body'),
    ], overlayAlpha(now));
  } else if (state.phase === 'gameover') {                   // 8
    drawGameOverSplash(now, overlayAlpha(now));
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

    buildSky();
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
