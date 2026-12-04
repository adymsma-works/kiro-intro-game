'use strict';

/* =========================================================================
 * Flappy Kiro: every tuneable value lives in this file.
 * Spec: .kiro/specs/flappy-kiro/design.md → "Central Config Object" (REQ-10)
 *
 * To change how the game looks or plays, edit BASE_CONFIG below.
 * Try values without editing:  http://localhost:8080/?GRAVITY=0.4&PIPE_GAP=190
 * Pick a difficulty:           http://localhost:8080/?preset=hard
 * ========================================================================= */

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
  GHOST_OUTLINE_COLOR: '#0b3550', // halo around the sprite (REQ-11.2)
  GHOST_OUTLINE_BLUR:     3,    // px — halo softness

  // ── Pipe look ───────────────────────────────────────────
  PIPE_WIDTH:            70,    // px
  PIPE_CAP_WIDTH:        86,    // px — wider than shaft
  PIPE_CAP_HEIGHT:       24,    // px
  PIPE_SHAFT_COLOR:    '#2a721d', // 3.2:1 against the sky (REQ-11.3)
  PIPE_HIGHLIGHT_COLOR:'#4aad2a',
  PIPE_HIGHLIGHT_WIDTH:  10,    // px — width of inner highlight stripe
  PIPE_CAP_COLOR:      '#236316',
  PIPE_OUTLINE_COLOR:  '#174510',
  PIPE_OUTLINE_WIDTH:     2,    // px

  // ── Clouds: three parallax layers (index 0 = back, 2 = front) ──
  CLOUD_LAYERS: [
    { speed: 0.3, count: 4, minW: 110, maxW: 160, minH:  55, maxH:  75, alpha: 0.55 },
    { speed: 0.6, count: 3, minW:  85, maxW: 130, minH:  40, maxH:  60, alpha: 0.60 },
    { speed: 1.1, count: 3, minW:  65, maxW: 100, minH:  30, maxH:  48, alpha: 0.65 },
  ],
  CLOUD_CORNER_RADIUS:   18,    // px — arcTo radius for rounded rect
  CLOUD_RGB:           '255,255,255', // cloud colour; each layer's alpha is applied on top
  CLOUD_MIN_Y:           10,    // px — highest a cloud's top edge may sit
  CLOUD_MAX_Y:          420,    // px — lowest a cloud's top edge may sit

  // ── Sky and sketch texture ──────────────────────────────
  SKY_COLOR:           '#7ec8e3',
  SKETCH_ALPHA:          0.07,  // opacity of the sketch overlay pass
  SKETCH_COLOR:        '#0b3550',
  SKETCH_LINE_COUNT:    900,
  SKETCH_LINE_MIN_LEN:    6,    // px
  SKETCH_LINE_MAX_LEN:   34,    // px
  SKETCH_LINE_WIDTH:      1.2,  // px
  SKETCH_ANGLE_JITTER:    0.35, // radians either side of vertical

  // ── HUD ─────────────────────────────────────────────────
  HUD_COLOR:           'rgba(0,0,0,0.55)',
  HUD_FONT:            'bold 20px monospace',
  HUD_TEXT_COLOR:      '#ffffff',

  // ── Overlays ────────────────────────────────────────────
  OVERLAY_BG:          'rgba(0,0,0,0.30)',  // full-screen dim; text contrast comes from the panel
  OVERLAY_TITLE_FONT:  'bold 42px monospace',
  OVERLAY_BODY_FONT:   '20px monospace',
  OVERLAY_TEXT_COLOR:  '#ffffff',
  OVERLAY_LINE_SPACING:  36,    // px between overlay body lines
  OVERLAY_TITLE_GAP:     56,    // px — line height of the overlay title
  OVERLAY_SCORE_FONT:  'bold 64px monospace',
  OVERLAY_SCORE_LINE_HEIGHT: 76, // px — line height of the big final score
  OVERLAY_PANEL_COLOR: 'rgba(8,32,48,0.82)',
  OVERLAY_PANEL_PADDING: 28,   // px around the overlay text
  OVERLAY_PANEL_RADIUS:  16,   // px — panel corner radius
  OVERLAY_CENTER_Y:     170,   // px — panel centre; above the ghost's start row so the ghost stays visible
  ACCENT_COLOR:        '#ffd75e', // the single accent: used only for "New best"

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

// Each preset lists only the keys it changes; `normal` is the base values.
const CONFIG_PRESETS = {
  easy:   { GRAVITY: 0.4, PIPE_GAP: 190, PIPE_MAX_TOP_HEIGHT: 300, PIPE_SPEED: 2.5, GHOST_HITBOX_INSET: 8 },
  normal: {},
  hard:   { GRAVITY: 0.6, PIPE_GAP: 135, PIPE_SPEED: 3.5, PIPE_INTERVAL: 250 },
};

/** Returns one plain-language message per broken rule, or [] when the config is valid. */
function validateConfig(cfg) {
  const problems = [];
  const fail = (msg) => problems.push(msg);

  for (const [key, value] of Object.entries(BASE_CONFIG)) {
    if (typeof value === 'number' && !(typeof cfg[key] === 'number' && Number.isFinite(cfg[key]))) {
      fail(`${key} must be a number (got ${JSON.stringify(cfg[key])}).`);
    }
  }
  if (problems.length) return problems; // the rules below assume numbers

  for (const key of ['CANVAS_WIDTH', 'CANVAS_HEIGHT', 'HUD_HEIGHT', 'TARGET_FPS', 'MAX_DELTA_MS',
    'GRAVITY', 'PIPE_SPEED', 'PIPE_GAP', 'PIPE_INTERVAL', 'PIPE_WIDTH', 'GHOST_WIDTH', 'GHOST_HEIGHT']) {
    if (!(cfg[key] > 0)) fail(`${key} must be greater than 0 (got ${cfg[key]}).`);
  }
  if (!(cfg.JUMP_VELOCITY < 0)) {
    fail(`JUMP_VELOCITY must be negative so a jump goes up (got ${cfg.JUMP_VELOCITY}).`);
  }

  const playHeight = cfg.CANVAS_HEIGHT - cfg.HUD_HEIGHT;
  if (!(cfg.HUD_HEIGHT < cfg.CANVAS_HEIGHT)) {
    fail(`HUD_HEIGHT (${cfg.HUD_HEIGHT}) must be smaller than CANVAS_HEIGHT (${cfg.CANVAS_HEIGHT}).`);
  }
  if (!(cfg.PIPE_MIN_TOP_HEIGHT <= cfg.PIPE_MAX_TOP_HEIGHT)) {
    fail(`PIPE_MIN_TOP_HEIGHT (${cfg.PIPE_MIN_TOP_HEIGHT}) must not exceed PIPE_MAX_TOP_HEIGHT (${cfg.PIPE_MAX_TOP_HEIGHT}).`);
  }
  if (!(cfg.PIPE_MAX_TOP_HEIGHT + cfg.PIPE_GAP <= playHeight - cfg.PIPE_MIN_TOP_HEIGHT)) {
    fail(`PIPE_MAX_TOP_HEIGHT + PIPE_GAP (${cfg.PIPE_MAX_TOP_HEIGHT + cfg.PIPE_GAP}) must be at most ` +
      `${playHeight - cfg.PIPE_MIN_TOP_HEIGHT} so the bottom pipe is always visible.`);
  }
  if (!(cfg.PIPE_GAP > cfg.GHOST_HEIGHT + 2 * cfg.GHOST_HITBOX_INSET)) {
    fail(`PIPE_GAP (${cfg.PIPE_GAP}) must be larger than ${cfg.GHOST_HEIGHT + 2 * cfg.GHOST_HITBOX_INSET} ` +
      `(GHOST_HEIGHT + 2 × GHOST_HITBOX_INSET) so the ghost can fit through.`);
  }
  if (!(cfg.GHOST_HITBOX_INSET >= 0 &&
        2 * cfg.GHOST_HITBOX_INSET < Math.min(cfg.GHOST_WIDTH, cfg.GHOST_HEIGHT))) {
    fail(`GHOST_HITBOX_INSET (${cfg.GHOST_HITBOX_INSET}) must be 0 or more and leave a hitbox ` +
      `smaller than the sprite but not empty.`);
  }
  if (!(cfg.PIPE_CAP_WIDTH >= cfg.PIPE_WIDTH)) {
    fail(`PIPE_CAP_WIDTH (${cfg.PIPE_CAP_WIDTH}) must be at least PIPE_WIDTH (${cfg.PIPE_WIDTH}).`);
  }
  if (!(cfg.CANVAS_WIDTH / cfg.PIPE_INTERVAL >= 2)) {
    fail(`PIPE_INTERVAL (${cfg.PIPE_INTERVAL}) must be at most half of CANVAS_WIDTH ` +
      `(${cfg.CANVAS_WIDTH / 2}) so two pipe pairs are on screen.`);
  }
  if (!(cfg.SKETCH_LINE_MIN_LEN <= cfg.SKETCH_LINE_MAX_LEN)) {
    fail('SKETCH_LINE_MIN_LEN must not exceed SKETCH_LINE_MAX_LEN.');
  }
  if (!(cfg.CLOUD_MIN_Y <= cfg.CLOUD_MAX_Y)) fail('CLOUD_MIN_Y must not exceed CLOUD_MAX_Y.');
  if (!(cfg.SKETCH_ALPHA >= 0 && cfg.SKETCH_ALPHA <= 1)) {
    fail(`SKETCH_ALPHA must be between 0 and 1 (got ${cfg.SKETCH_ALPHA}).`);
  }
  cfg.CLOUD_LAYERS.forEach((layer, i) => {
    if (!(layer.minW <= layer.maxW)) fail(`CLOUD_LAYERS[${i}].minW must not exceed maxW.`);
    if (!(layer.minH <= layer.maxH)) fail(`CLOUD_LAYERS[${i}].minH must not exceed maxH.`);
    if (!(layer.alpha >= 0 && layer.alpha <= 1)) fail(`CLOUD_LAYERS[${i}].alpha must be between 0 and 1.`);
  });
  for (const key of ['OVERLAY_FADE_MS', 'SCORE_POP_MS', 'GHOST_OUTLINE_BLUR']) {
    if (!(cfg[key] >= 0)) fail(`${key} must be 0 or more (got ${cfg[key]}).`);
  }
  if (!(cfg.OVERLAY_CENTER_Y > 0 && cfg.OVERLAY_CENTER_Y < playHeight)) {
    fail(`OVERLAY_CENTER_Y (${cfg.OVERLAY_CENTER_Y}) must be inside the play area (0 to ${playHeight}).`);
  }
  if (!(cfg.SCORE_POP_SCALE >= 1)) fail(`SCORE_POP_SCALE must be 1 or more (got ${cfg.SCORE_POP_SCALE}).`);
  if (!(cfg.GHOST_TILT_MAX_UP <= 0 && cfg.GHOST_TILT_MAX_DOWN >= 0)) {
    fail('GHOST_TILT_MAX_UP must be 0 or less and GHOST_TILT_MAX_DOWN 0 or more.');
  }
  return problems;
}

function deepFreeze(obj) {
  for (const value of Object.values(obj)) {
    if (value && typeof value === 'object') deepFreeze(value);
  }
  return Object.freeze(obj);
}

function cloneBase() {
  return { ...BASE_CONFIG, CLOUD_LAYERS: BASE_CONFIG.CLOUD_LAYERS.map((layer) => ({ ...layer })) };
}

/** base → preset → URL overrides → validate → deep-freeze */
function buildConfig(search) {
  const baseProblems = validateConfig(BASE_CONFIG);
  baseProblems.forEach((msg) => console.error(`[config] BASE_CONFIG is invalid: ${msg}`));

  const cfg = cloneBase();
  const params = new URLSearchParams(search);

  const presetName = params.get('preset');
  if (presetName !== null) {
    if (Object.prototype.hasOwnProperty.call(CONFIG_PRESETS, presetName)) {
      Object.assign(cfg, CONFIG_PRESETS[presetName]);
    } else {
      console.warn(`[config] Unknown preset "${presetName}"; using normal. ` +
        `Choose one of: ${Object.keys(CONFIG_PRESETS).join(', ')}.`);
    }
  }

  for (const [key, raw] of params) {
    if (key === 'preset') continue;
    if (!Object.prototype.hasOwnProperty.call(BASE_CONFIG, key)) {
      console.warn(`[config] Ignoring ?${key}: not a setting in BASE_CONFIG.`);
      continue;
    }
    if (typeof BASE_CONFIG[key] !== 'number') {
      console.warn(`[config] Ignoring ?${key}: only numeric settings can be changed from the URL.`);
      continue;
    }
    const value = raw.trim() === '' ? NaN : Number(raw);
    if (!Number.isFinite(value)) {
      console.warn(`[config] Ignoring ?${key}=${raw}: not a number.`);
      continue;
    }
    cfg[key] = value;
  }

  const problems = validateConfig(cfg);
  if (problems.length) {
    problems.forEach((msg) => console.error(`[config] ${msg}`));
    console.error('[config] Using the default settings instead.');
    return deepFreeze(cloneBase());
  }
  return deepFreeze(cfg);
}

const CONFIG = buildConfig(window.location.search);

// Values that follow from other settings: computed once, never recomputed in game.js.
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
});
