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
  if (!(cfg.STAR_MIN_SIZE <= cfg.STAR_MAX_SIZE)) fail('STAR_MIN_SIZE must not exceed STAR_MAX_SIZE.');
  if (!(cfg.STAR_MIN_ALPHA >= 0 && cfg.STAR_MIN_ALPHA <= cfg.STAR_MAX_ALPHA && cfg.STAR_MAX_ALPHA <= 1)) {
    fail('Star alphas must satisfy 0 <= STAR_MIN_ALPHA <= STAR_MAX_ALPHA <= 1.');
  }
  if (!(cfg.STAR_COUNT >= 0)) fail(`STAR_COUNT must be 0 or more (got ${cfg.STAR_COUNT}).`);
  if (!(cfg.CLOUD_MIN_Y <= cfg.CLOUD_MAX_Y)) fail('CLOUD_MIN_Y must not exceed CLOUD_MAX_Y.');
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
  TWO:                2,     // full circle = Math.PI * TWO; diameter = radius * TWO
});
