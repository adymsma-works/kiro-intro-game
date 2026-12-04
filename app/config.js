'use strict';

/* =========================================================================
 * Flappy Kiro: every tuneable value lives in this file.
 * Spec: .kiro/specs/flappy-kiro/design.md → "Central Config Object" (REQ-10)
 *
 * To change how the game looks or plays, edit BASE_CONFIG below.
 * Try values without editing:  http://localhost:8080/?GRAVITY=0.4&PIPE_GAP=190
 * Pick a difficulty:           http://localhost:8080/?preset=hard
 * ========================================================================= */

// One monospace stack for every piece of text: system fonts only, nothing to download.
const MONO = 'ui-monospace, "Cascadia Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';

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
  GHOST_OUTLINE_COLOR: 'rgba(195,155,255,0.9)', // Kiro-purple glow around the sprite
  GHOST_OUTLINE_BLUR:    14,    // px — glow softness
  // Hero polish: purely visual, the hitbox never changes.
  GHOST_TRAIL_RGB:     '195,155,255', // Kiro-purple wisps left behind while flying
  GHOST_TRAIL_EVERY_MS:  35,    // ms between wisps
  GHOST_TRAIL_LIFE_MS:  450,    // ms a wisp lives (fades and shrinks)
  GHOST_TRAIL_SIZE:       8,    // px — radius of a new wisp
  GHOST_SQUASH:        0.18,    // stretch on a flap (0 = off)
  GHOST_SQUASH_MS:      200,    // ms to settle back to normal shape
  GHOST_BOB_PX:           6,    // px — idle float on the start screen
  GHOST_BLINK_EVERY_MS: 3200,   // ms between blinks
  GHOST_BLINK_MS:       130,    // ms a blink lasts

  // ── Pipe look: ASCII stone pillars ──────────────────────
  PIPE_WIDTH:            70,    // px — the shaft text '|#####|' is scaled to fill this
  PIPE_CAP_WIDTH:        86,    // px — wider than shaft
  PIPE_CAP_HEIGHT:       24,    // px
  PIPE_SHAFT_TEXT:     '|#####|', // one row of the shaft; every row uses the same characters
  PIPE_ROW_HEIGHT:       20,    // px between shaft rows
  PIPE_COLOR:          '#9b94c2', // shaft text (6.6:1 on the sky)
  PIPE_CAP_COLOR:      '#ffc75a', // lantern-yellow cap '[=======]' marks the gap edge

  // ── Mist: three parallax layers of '~' and '-' (index 0 = back, 2 = front) ──
  CLOUD_LAYERS: [
    { speed: 0.3, count: 4, minChars: 18, maxChars: 28, alpha: 0.35 },
    { speed: 0.6, count: 3, minChars: 12, maxChars: 20, alpha: 0.45 },
    { speed: 1.1, count: 3, minChars:  8, maxChars: 14, alpha: 0.55 },
  ],
  CLOUD_CHARS:         '~~-~',  // mist strings are random picks from these
  CLOUD_RGB:           '190,180,235', // lavender mist
  CLOUD_MIN_Y:           60,    // px — highest a mist band may sit
  CLOUD_MAX_Y:          500,    // px — lowest a mist band may sit
  ASCII_FONT:          `16px ${MONO}`, // stars, mist, moon

  // ── Night sky: flat navy, ASCII moon and stars ─────────
  SKY_COLOR:           '#0b1030', // the whole sky (also the loading screen)
  MOON_X:               640,    // px — centre of the moon art
  MOON_Y:               105,    // px
  MOON_ART:            ['  .-""-.  ', ' /      \\ ', '|        |', ' \\      / ', "  '-..-'  "],
  MOON_COLOR:          '#f4ecc8',
  STAR_COUNT:            60,
  STAR_CHARS:          '..*+',  // twinkle = fade; picks are weighted toward '.'
  STAR_COLOR:          '255,250,235', // r,g,b; alpha comes from the twinkle
  STAR_MAX_Y:           380,    // px — stars only in the upper sky
  STAR_MIN_ALPHA:         0.25,
  STAR_MAX_ALPHA:         0.95,
  STAR_TWINKLE_SPEED:     0.0025, // radians/ms — how fast stars twinkle

  // ── HUD ─────────────────────────────────────────────────
  HUD_COLOR:           'rgba(6,8,22,0.92)',
  HUD_BORDER_COLOR:    'rgba(255,199,90,0.6)', // ASCII +---+ frame around the score bar
  HUD_FONT:            `bold 20px ${MONO}`,
  HUD_TEXT_COLOR:      '#e8e4f5', // 15.7:1 on the bar

  // ── Overlays ────────────────────────────────────────────
  OVERLAY_BG:          'rgba(0,0,0,0.35)',  // full-screen dim; text contrast comes from the panel
  OVERLAY_TITLE_FONT:  `bold 44px ${MONO}`,
  OVERLAY_TITLE_COLOR: '#f4ecc8', // moonlight, 15.4:1 on the panel
  OVERLAY_BODY_FONT:   `18px ${MONO}`,
  OVERLAY_TEXT_COLOR:  '#e8e4f5', // 14.7:1 on the panel
  OVERLAY_LINE_SPACING:  36,    // px between overlay body lines
  OVERLAY_TITLE_GAP:     56,    // px — line height of the overlay title
  OVERLAY_SCORE_FONT:  `bold 64px ${MONO}`,
  OVERLAY_SCORE_LINE_HEIGHT: 76, // px — line height of the big final score
  OVERLAY_PANEL_COLOR: 'rgba(10,8,28,0.82)',
  OVERLAY_PANEL_BORDER_COLOR: 'rgba(255,199,90,0.6)', // ASCII +---+ border
  OVERLAY_PANEL_PADDING: 28,   // px around the overlay text
  OVERLAY_CENTER_Y:     155,   // px — panel centre; above the ghost's start row so the ghost stays visible
  ACCENT_COLOR:        '#ffc75a', // lantern yellow, the single accent: "New best" (11.8:1 on the panel)

  // ── Text ────────────────────────────────────────────────
  TITLE_TEXT:          'Flappy Kiro',
  TAGLINE_TEXT:        'Built with Kiro by AWS', // start + game-over credit, plain text (no logos)
  KIRO_COLOR:          '#c39bff', // Kiro purple for the credit line
  SPLASH_BG:           'rgba(14,8,34,0.94)', // game-over splash backdrop (covers the whole canvas)
  SPLASH_GLOW:         'rgba(195,155,255,0.28)', // purple halo behind the Kiro mark
  SPLASH_BRAND_TEXT:   'Kiro',
  SPLASH_BRAND_FONT:   `bold 48px ${MONO}`,
  SPLASH_BY_TEXT:      'by AWS',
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
  // Sounds are synthesised (Web Audio), no files: [start Hz, end Hz, seconds].
  SOUND_JUMP:          [300, 600, 0.12],  // rising chirp
  SOUND_GAME_OVER:     [400, 80, 0.6],    // falling tone
  SOUND_VOLUME:          0.06,
  // Official logos for the game-over splash (used with permission at the AWS workshop).
  // kiro-logo.svg = kiro.dev/icon.svg; aws-logo.png = AWS logo cropped to white on transparent.
  // Empty = the splash falls back to the Kiro ghost and "by AWS" as text.
  ASSET_KIRO_LOGO:     'assets/kiro-logo.svg',
  ASSET_AWS_LOGO:      'assets/aws-logo.png',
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
  if (!(cfg.STAR_MIN_ALPHA >= 0 && cfg.STAR_MIN_ALPHA <= cfg.STAR_MAX_ALPHA && cfg.STAR_MAX_ALPHA <= 1)) {
    fail('Star alphas must satisfy 0 <= STAR_MIN_ALPHA <= STAR_MAX_ALPHA <= 1.');
  }
  if (!(cfg.STAR_COUNT >= 0)) fail(`STAR_COUNT must be 0 or more (got ${cfg.STAR_COUNT}).`);
  if (!(cfg.CLOUD_MIN_Y <= cfg.CLOUD_MAX_Y)) fail('CLOUD_MIN_Y must not exceed CLOUD_MAX_Y.');
  cfg.CLOUD_LAYERS.forEach((layer, i) => {
    if (!(layer.minChars <= layer.maxChars)) fail(`CLOUD_LAYERS[${i}].minChars must not exceed maxChars.`);
    if (!(layer.alpha >= 0 && layer.alpha <= 1)) fail(`CLOUD_LAYERS[${i}].alpha must be between 0 and 1.`);
  });
  for (const key of ['OVERLAY_FADE_MS', 'SCORE_POP_MS', 'GHOST_OUTLINE_BLUR']) {
    if (!(cfg[key] >= 0)) fail(`${key} must be 0 or more (got ${cfg[key]}).`);
  }
  if (!(cfg.OVERLAY_CENTER_Y > 0 && cfg.OVERLAY_CENTER_Y < playHeight)) {
    fail(`OVERLAY_CENTER_Y (${cfg.OVERLAY_CENTER_Y}) must be inside the play area (0 to ${playHeight}).`);
  }
  if (!(cfg.SOUND_VOLUME >= 0 && cfg.SOUND_VOLUME <= 1)) fail('SOUND_VOLUME must be between 0 and 1.');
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
