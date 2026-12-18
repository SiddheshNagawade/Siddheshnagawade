// @ts-nocheck
/* eslint-disable */
/**
 * The footer playground: a slingshot, a little castle and the social links as
 * targets, all drawn onto a fixed character grid. Ported from the standalone
 * footer file and re-coloured for the site. The same live grid can be drawn
 * four ways (ascii, pixel, halftone, hatch).
 *
 * mountPlayground(root, config) expects these inside root:
 *   [data-af=canvas] [data-af=toast] [data-af=toast-text] [data-af=toast-close]
 *   [data-af=banner] [data-af=banner-eyebrow] [data-af=banner-title] [data-af=banner-sub]
 */
import Matter from "matter-js";

export function mountPlayground(root, FOOTER_CONFIG) {
  // the site's accent colour (green or blue, see src/theme.ts)
  const ACC = FOOTER_CONFIG.accent || '#C6F432';
  const ACC2 = FOOTER_CONFIG.accentLight || '#E9FF9A';
  const ACC_RGB = [1, 3, 5].map((k) => parseInt(ACC.slice(k, k + 2), 16)).join(', ');
  const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";

  // DOM Elements
  const footerEl = root;
  const canvas = root.querySelector('[data-af="canvas"]');
  const ctx = canvas.getContext('2d');

  const toastEl = root.querySelector('[data-af="toast"]');
  const toastLinkEl = root.querySelector('[data-af="toast-link"]');
  const toastTextEl = root.querySelector('[data-af="toast-text"]');
  const toastCloseBtn = root.querySelector('[data-af="toast-close"]');
  const bossBannerEl = root.querySelector('[data-af="banner"]');
  const bossEyebrowEl = root.querySelector('[data-af="banner-eyebrow"]');
  const bossTitleEl = root.querySelector('[data-af="banner-title"]');
  const bossSubEl = root.querySelector('[data-af="banner-sub"]');


  const { Engine, World, Bodies, Body, Events } = Matter;

  // every listener goes through here so destroy() can take them all off
  const listeners = new AbortController();
  const on = (el, type, fn, opts) => el.addEventListener(type, fn, { ...(opts || {}), signal: listeners.signal });

  // Offscreen Rasterizer Canvas (1 pixel = 1 fixed ASCII grid cell)
  const rasterCanvas = document.createElement('canvas');
  const rasterCtx = rasterCanvas.getContext('2d', { willReadFrequently: true });

  // Material IDs encoded into the offscreen buffer's Green/Blue channels?
  // Even cleaner: draw each material with a distinct pure RGB signature on the
  // offscreen canvas, so antialiasing naturally gives fractional alpha = density!
  // Material R-channel encoding via distinct hues:
  //   Stone block:  rgb(160, 175, 200) -> cool slate/silver
  //   Wood plank:   rgb(215, 165, 95)  -> warm muted ochre
  //   Castle roof:  rgb(230, 232, 240) -> bright silver
  //   Slingshot:    rgb(180, 105, 30)  -> warm sepia/brown
  //   Rubber band:  rgb(245, 160, 15)  -> bright amber
  //   Stone shot:   rgb(255, 255, 255) -> crisp white/silver
  //   Trajectory:   rgb(190, 210, 235) -> soft luminous dotted arc

  // Character ramps sorted from sparse edge -> dense core
  const RAMP_STONE = ['.', ':', ';', '+', '=', '[', ']', 'I', 'H', 'N', '%', '#'];
  const RAMP_WOOD  = ['.', ':', '-', '~', '=', '/', '+', 'H', '#', '='];
  const RAMP_ROOF  = ['.', ':', '/', '\\', '^', '+', '=', 'A', 'H', '#'];
  const RAMP_SLING = ['.', ':', '|', '/', '\\', '(', ')', '#', 'H'];
  const RAMP_BAND  = ['~', '-', '=', '+', '='];
  const RAMP_SHOT  = ['.', '*', 'o', 'O', '@', '#'];

  // Ambient living background strata characters (inspired by retro terminal ASCII shaders)
  const BG_SKY_CHARS = [' ', ' ', ' ', '.', ':', '-', ';', ',', '~', '+'];
  const BG_HORIZON_CHARS = ['<', '>', '=', '+', '~', ';', ':', '-'];
  const BG_GROUND_TOP = ['^', '_', '=', '#', '_', '=', '^', '='];
  const BG_GROUND_DEEP = ['#', '=', ':', ';', '<', '>', '+', '='];

  // Audio Synthesizer (Web Audio API — zero external assets)
  let audioCtx = null;
  let sfxEnabled = FOOTER_CONFIG.sound !== false;

  function ensureAudio() {
    if (!sfxEnabled) return null;
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) audioCtx = new Ctor();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.08) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playLaunchSfx(powerRatio) {
    playTone(170 + powerRatio * 90, 420 + powerRatio * 140, 0.14, 'triangle', 0.09);
  }

  function playClackSfx(intensity) {
    const vol = Math.min(0.065, 0.015 + intensity * 0.005);
    playTone(140 + Math.random() * 60, 55, 0.06, 'square', vol);
  }

  function playShatterSfx(isWood) {
    playTone(isWood ? 240 : 165, 48, 0.13, 'sawtooth', 0.085);
    setTimeout(() => playTone(isWood ? 310 : 120, 42, 0.09, 'square', 0.055), 35);
  }

  function playImpactChargeSfx() {
    playTone(130, 390, 0.28, 'sawtooth', 0.075);
    playTone(210, 520, 0.26, 'triangle', 0.065);
  }

  function playBurstSfx() {
    playTone(320, 960, 0.14, 'sine', 0.12);
    setTimeout(() => playTone(580, 1420, 0.2, 'triangle', 0.1), 50);
  }

  function playBossFanfareSfx() {
    playTone(196, 220, 0.18, 'sawtooth', 0.07);
    setTimeout(() => playTone(261, 293, 0.18, 'sawtooth', 0.07), 130);
    setTimeout(() => playTone(392, 523, 0.34, 'triangle', 0.09), 260);
  }

  function playCannonEmergeSfx() {
    playTone(90, 220, 0.45, 'sawtooth', 0.05);
  }

  function playCannonFireSfx() {
    playTone(280, 75, 0.16, 'sawtooth', 0.095);
    playTone(120, 45, 0.18, 'square', 0.06);
  }

  function playInterceptSfx() {
    playTone(420, 90, 0.15, 'sawtooth', 0.09);
    playTone(680, 160, 0.12, 'triangle', 0.07);
  }

  // Responsive Dimensions & Fixed-Grid Metrics
  let width = 1000;
  let height = 420;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cellW = 8;
  let cellH = 13;
  let cols = 125;
  let rows = 33;
  let groundY = 368;
  let groundRow = 28;
  let slingAnchor = { x: 150, y: 278 };
  let slingForkLeft = { x: 136, y: 274 };
  let slingForkRight = { x: 164, y: 274 };
  let effectiveMaxPull = FOOTER_CONFIG.physics.maxPull;
  let worldScale = 1;
  // Phones: the world is drawn mirrored so the sling sits bottom right under the
  // right thumb and the stone flies left. Physics runs in unmirrored "logical"
  // coordinates, so every direction check in the game stays valid.
  let mirror = false;
  const toLogicalX = (x) => (mirror ? width - x : x);

  // Physics World & Entities
  const engine = Engine.create({
    gravity: { x: 0, y: FOOTER_CONFIG.physics.gravityY, scale: 0.001 },
    positionIterations: 8,
    velocityIterations: 6
  });
  const world = engine.world;

  let gameMode = 'socials'; // 'socials' | 'boss_intro' | 'boss' | 'boss_win'
  // What the player sees as LEVEL 1 is the 'socials' stage (static towers).
  // The arena levels below show as LEVEL 2, 3 and 4 (bossLevel + 1):
  //   1 floaters: slow, small late dodges that often misjudge, no cannon
  //   2 return fire: sharper dodges, rare misjudges, a slow cannon
  //   3 final: the socials ride the platforms, dodge where the stone will
  //     not be, react at staggered times, and the cannon fires faster
  // misjudge: chance a platform flinches the wrong way for a given stone.
  // stagger: max frames a platform waits before reacting.
  // missR: how close a stone's line must pass before a platform reacts.
  let bossLevel = 1;
  const LEVELS = {
    1: { speed: 0.75, amp: 0.8, dodge: 52, react: 0.07, look: 30, missR: 80, misjudge: 0.22, stagger: 8, predict: false, cannon: 0, socials: false },
    2: { speed: 0.95, amp: 0.95, dodge: 82, react: 0.12, look: 40, missR: 90, misjudge: 0.06, stagger: 5, predict: true, cannon: 0, formation: true, socials: false },
    3: { speed: 1.25, amp: 1.0, dodge: 96, react: 0.14, look: 44, missR: 95, misjudge: 0, stagger: 7, predict: true, cannon: 1750, aimHit: 0.6, aimErr: 0.11, socials: true }
  };
  const LAST_LEVEL = 3;
  let staticWalls = [];
  let castleBlocks = [];
  let socialBadges = [];
  let enemyChars = [];      // Boss mode character targets riding moving hover platforms
  let movingPlatforms = []; // Dynamic moving ASCII hover-platforms in Boss Mode
  let enemyCannon = null;   // Emerging enemy defense cannon with exact ballistic interception
  let enemyShells = [];     // Active interceptor shells fired by the enemy cannon
  let utilityTargets = []; // Vertically stacked Reset & Sound targets in top-left corner
  let activeStones = []; // { body, radius, alpha, fading, launchedAt }
  let loadedStone = null; // { x, y, radius, angle }
  let respawnTimer = null;
  let buildTimestamp = performance.now();

  // Interaction & Visual Hint State
  let isDragging = false;
  let hasUserDragged = false; // Drives Angry Birds-style pull-and-return idle demo until first drag
  let idleHintPullRatio = 0;
  let dragPointerId = null;
  let pullPos = { x: 150, y: 278 };
  let hoveredBadgeId = null;
  let hoveredUtilityId = null;
  let downOnBadgeId = null;
  let downOnUtilityId = null;
  let downPoint = { x: 0, y: 0 };

  // Visual FX State
  let particles = []; // Spark particles that light up fixed grid cells!
  let shockwaves = []; // Expanding ASCII shockwave rings on impact & pop
  let floatingLabels = []; // Angry Birds-style rising ASCII hit callouts
  let pendingTimers = []; // Tracked timers cleared cleanly on rebuild
  let particleCellMap = new Map(); // cellIdx -> { char, color, alpha }
  let shakeEndTime = 0;
  let toastTimer = null;
  let lastClackTime = 0;
  let rafId = null;
  let lastFrameTime = performance.now();
  let accumulator = 0;
  const FIXED_DT = 1000 / 60;

  // Brand SVG Path2D Icons (24x24 viewBox normalized)
  const ICON_PATHS = Object.fromEntries(FOOTER_CONFIG.socials.map((s) => [s.id, new Path2D(s.icon)]));

  /* -----------------------------------------------------------------------
     SCENE CONSTRUCTION: FIXED GRID, BOUNDARIES, SLINGSHOT, CASTLE & BADGES
     ----------------------------------------------------------------------- */
  function computeLayoutMetrics() {
    const rect = footerEl.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width));
    height = typeof FOOTER_CONFIG.height === 'function' ? FOOTER_CONFIG.height(width) : (FOOTER_CONFIG.height || 420);
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    // High-definition fixed monospace character cell grid for razor-sharp object silhouettes
    cellW = width < 560 ? 5.5 : 6.2;
    cellH = width < 560 ? 8.5 : 9.6;
    cols = Math.ceil(width / cellW);
    rows = Math.ceil(height / cellH);

    rasterCanvas.width = cols;
    rasterCanvas.height = rows;

    groundRow = Math.floor((height - 48) / cellH);
    groundY = groundRow * cellH;

    worldScale = Math.min(1, Math.max(0.52, width / 960));
    mirror = width < 768;

    // In Boss Mode, pull the slingshot farther left to increase distance to the enemy castle!
    const isBossArena = gameMode === 'boss' || gameMode === 'boss_intro' || gameMode === 'boss_win';
    const slingX = isBossArena
      ? (width < 680 ? Math.max(92, width * 0.17) : Math.max(122, Math.min(width * 0.145, 175)))
      : (width < 680 ? Math.max(108, Math.min(width * 0.24, 170)) : Math.max(165, Math.min(width * 0.21, 250)));
    const slingHeight = 104 * Math.max(0.84, worldScale);
    const fScale = Math.max(0.78, worldScale);
    slingAnchor = { x: slingX, y: groundY - slingHeight };
    // Asymmetric, forward-tilted 3/4-view Y-fork arms so the Y shape reads clearly
    slingForkLeft = { x: slingX - 24 * fScale, y: slingAnchor.y - 10 * fScale };
    slingForkRight = { x: slingX + 22 * fScale, y: slingAnchor.y - 3 * fScale };

    effectiveMaxPull = Math.min(
      FOOTER_CONFIG.physics.maxPull,
      Math.max(60, slingX - 24)
    );
  }

  function clearWorld() {
    if (respawnTimer) {
      clearTimeout(respawnTimer);
      respawnTimer = null;
    }
    for (const t of pendingTimers) clearTimeout(t);
    pendingTimers = [];
    World.clear(world, false);
    staticWalls = [];
    castleBlocks = [];
    socialBadges = [];
    enemyChars = [];
    movingPlatforms = [];
    enemyCannon = null;
    enemyShells = [];
    utilityTargets = [];
    activeStones = [];
    particles = [];
    shockwaves = [];
    floatingLabels = [];
    loadedStone = null;
    isDragging = false;
    dragPointerId = null;
    touchAim = false;
    canvas.style.touchAction = '';
    hoveredBadgeId = null;
    hoveredUtilityId = null;
    downOnBadgeId = null;
    downOnUtilityId = null;
  }

  function createBoundaries() {
    const wallThick = 80;
    const ground = Bodies.rectangle(
      width / 2,
      groundY + wallThick / 2,
      width + 400,
      wallThick,
      { isStatic: true, friction: 0.85, restitution: 0.2, label: 'ground' }
    );
    const rightWall = Bodies.rectangle(
      width + wallThick / 2 + 20,
      height / 2,
      wallThick,
      height * 3,
      { isStatic: true, restitution: 0.35, label: 'wall' }
    );
    const leftWall = Bodies.rectangle(
      -wallThick / 2 - 40,
      height / 2,
      wallThick,
      height * 3,
      { isStatic: true, restitution: 0.35, label: 'wall' }
    );
    staticWalls = [ground, rightWall, leftWall];
    World.add(world, staticWalls);

    // Reset & Sound buttons: plain UI in screen coordinates, not physics bodies,
    // so stones fly straight past them. Phones: small, side by side, top left.
    const utilR = mirror ? 14 : Math.max(15, Math.round(18 * Math.max(0.84, worldScale)));
    const utilX = mirror ? 26 : Math.max(utilR + 18, Math.min(54, width * 0.048));
    const resetY = mirror ? 26 : 44;
    const sfxY = mirror ? 26 : 122;
    const sfxX = mirror ? utilX + 44 : utilX;

    const makeUtilityTarget = (id, x, y, borderColor, particleColors) => {
      return {
        id,
        body: null,
        x,
        y,
        radius: utilR,
        borderColor,
        particleColors,
        state: 'idle', // 'idle' | 'impacting' | 'burst' | 'respawning'
        impactStartTime: 0,
        respawnStartTime: 0,
        hoverScale: 1,
        spinAngle: 0
      };
    };

    utilityTargets = [
      makeUtilityTarget('reset', utilX, resetY, '#F4F4F1', ['#F4F4F1', '#D8D8D3', '#BCBCB6', '#FFFFFF']),
      makeUtilityTarget('sfx', sfxX, sfxY, ACC, [ACC, ACC2, '#F4F4F1', '#FFFFFF'])
    ];
  }

  function addBlock(x, y, w, h, material, extraOpts = {}) {
    const isWood = material === 'wood';
    const body = Bodies.rectangle(x, y, w, h, {
      friction: isWood ? 0.78 : 0.92,
      frictionStatic: isWood ? 0.88 : 0.98,
      restitution: isWood ? 0.06 : 0.04,
      density: isWood ? 0.0024 : 0.0044,
      label: `block_${material}`,
      ...extraOpts
    });
    const maxHp = isWood ? 2.0 : 2.5;
    body.asciiMeta = { kind: 'rect', material, w, h, hp: maxHp, maxHp, lastHitTime: 0 };
    castleBlocks.push(body);
    World.add(world, body);
    return body;
  }

  function addRoofTriangle(cx, baseY, baseW, triH) {
    const verts = [
      { x: 0, y: (-2 * triH) / 3 },
      { x: baseW / 2, y: triH / 3 },
      { x: -baseW / 2, y: triH / 3 }
    ];
    const body = Bodies.fromVertices(cx, baseY - triH / 3, [verts], {
      friction: 0.84,
      restitution: 0.06,
      density: 0.0026,
      label: 'block_roof'
    });
    body.asciiMeta = { kind: 'triangle', material: 'roof', w: baseW, h: triH, hp: 1.8, maxHp: 1.8, lastHitTime: 0 };
    castleBlocks.push(body);
    World.add(world, body);
    return body;
  }

  function addSocialBadge(x, y, radius, socialCfg) {
    const body = Bodies.circle(x, y, radius, {
      friction: 0.65,
      restitution: 0.22,
      density: 0.0018,
      label: `social_${socialCfg.id}`
    });
    const badgeObj = {
      id: socialCfg.id,
      config: socialCfg,
      body,
      radius,
      alive: true,
      state: 'idle', // 'idle' | 'impacting' | 'burst'
      impactStartTime: 0,
      impactPos: { x, y },
      hoverScale: 1
    };
    socialBadges.push(badgeObj);
    World.add(world, body);
    return badgeObj;
  }

  function buildCastle() {
    const s = worldScale;
    const pillarW = 20 * s;
    const beamH = 14 * s;
    const badgeR = Math.max(mirror ? 15 : 13, Math.round(17 * s));
    const socials = FOOTER_CONFIG.socials;

    // Spread 3 independent fortified towers across the right half so each social badge
    // requires its own deliberate shot instead of collapsing everything at once!
    const leftBound = Math.max(slingAnchor.x + 150 * s, width * 0.46);
    const rightBound = width - 48 * s;
    const span = Math.max(190 * s, rightBound - leftBound);

    const tower1X = leftBound + span * 0.14; // Front Watchtower (GitHub)
    const tower2X = leftBound + span * 0.52; // Central Armored Keep (LinkedIn lower + X upper)
    const tower3X = leftBound + span * 0.88; // Back Sniper Spire (Dribbble)

    // --- TOWER 1: Front Fortified Stone Bunker (GitHub) ---
    const t1Span = 68 * s;
    const t1H = 58 * s;
    // Outer stone shield pillar + inner pillar
    addBlock(tower1X - t1Span / 2, groundY - t1H / 2, pillarW, t1H, 'stone');
    addBlock(tower1X + t1Span / 2, groundY - t1H / 2, pillarW, t1H, 'stone');
    // Heavy stone lintel + protective front parapet
    addBlock(tower1X, groundY - t1H - beamH / 2, t1Span + pillarW * 1.1, beamH, 'stone');
    addRoofTriangle(tower1X, groundY - t1H - beamH, t1Span + 10 * s, 28 * s);
    if (socials[0]) {
      addSocialBadge(tower1X, groundY - badgeR - 1, badgeR, socials[0]);
    }

    // --- TOWER 2: Central 2-Story Armored Keep (LinkedIn lower, X upper) ---
    const t2Span = 74 * s;
    const t2H1 = 62 * s;
    const t2H2 = 58 * s;
    // Ground-floor thick stone walls
    addBlock(tower2X - t2Span / 2, groundY - t2H1 / 2, pillarW, t2H1, 'stone');
    addBlock(tower2X + t2Span / 2, groundY - t2H1 / 2, pillarW, t2H1, 'stone');
    // Heavy stone floor slab separating lower & upper chambers (prevents 1 shot popping both!)
    const t2FloorY = groundY - t2H1 - beamH / 2;
    addBlock(tower2X, t2FloorY, t2Span + pillarW * 1.25, beamH, 'stone');

    if (socials[2]) {
      addSocialBadge(tower2X, groundY - badgeR - 1, badgeR, socials[2]);
    }

    // Upper-floor wood & stone chamber for X (Twitter)
    const t2UpperBaseY = groundY - t2H1 - beamH;
    addBlock(tower2X - t2Span * 0.44, t2UpperBaseY - t2H2 / 2, 16 * s, t2H2, 'wood');
    addBlock(tower2X + t2Span * 0.44, t2UpperBaseY - t2H2 / 2, 16 * s, t2H2, 'wood');
    addBlock(tower2X, t2UpperBaseY - t2H2 - beamH / 2, t2Span + 10 * s, beamH, 'wood');
    addRoofTriangle(tower2X, t2UpperBaseY - t2H2 - beamH, t2Span + 6 * s, 32 * s);

    if (socials[1]) {
      addSocialBadge(tower2X, t2UpperBaseY - badgeR - 1, badgeR, socials[1]);
    }

    // --- TOWER 3: Far-Right High Sniper Spire (Dribbble) ---
    const t3Span = 64 * s;
    const t3BaseH = 74 * s;
    const t3TopH = 52 * s;
    // Solid stone pedestal raising Dribbble high up for a skilled high-arc lob
    addBlock(tower3X - t3Span * 0.34, groundY - t3BaseH / 2, pillarW, t3BaseH, 'stone');
    addBlock(tower3X + t3Span * 0.34, groundY - t3BaseH / 2, pillarW, t3BaseH, 'stone');
    addBlock(tower3X, groundY - t3BaseH - beamH / 2, t3Span + pillarW * 0.9, beamH, 'stone');

    const t3UpperBaseY = groundY - t3BaseH - beamH;
    addBlock(tower3X - t3Span * 0.44, t3UpperBaseY - t3TopH / 2, 15 * s, t3TopH, 'wood');
    addBlock(tower3X + t3Span * 0.44, t3UpperBaseY - t3TopH / 2, 15 * s, t3TopH, 'wood');
    addBlock(tower3X, t3UpperBaseY - t3TopH - beamH / 2, t3Span + 8 * s, beamH, 'wood');
    addRoofTriangle(tower3X, t3UpperBaseY - t3TopH - beamH, t3Span + 6 * s, 30 * s);

    if (socials[3]) {
      addSocialBadge(tower3X, t3UpperBaseY - badgeR - 1, badgeR, socials[3]);
    }
  }

  function showBossBanner(eyebrow, title, sub, durationMs = 3100) {
    bossEyebrowEl.textContent = eyebrow;
    bossTitleEl.textContent = title;
    bossSubEl.textContent = sub;
    bossBannerEl.classList.add('is-visible');
    if (durationMs > 0) {
      scheduleTimer(() => {
        bossBannerEl.classList.remove('is-visible');
      }, durationMs);
    }
  }

  function addMovingPlatform(opts) {
    const platBody = Bodies.rectangle(opts.baseX, opts.baseY, opts.platW, opts.platH, {
      isStatic: true,
      friction: 0.85,
      restitution: 0.35,
      label: `hover_plat_${opts.palette.id}`
    });
    World.add(world, platBody);

    const platObj = {
      id: opts.palette.id,
      body: platBody,
      w: opts.platW,
      h: opts.platH,
      baseX: opts.baseX,
      baseY: opts.baseY,
      x: opts.baseX,
      y: opts.baseY,
      ampX: opts.ampX,
      ampY: opts.ampY,
      speedX: opts.speedX,
      speedY: opts.speedY,
      phase: opts.phase,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
      reactMul: 0.7 + Math.random() * 0.6, // so not every platform dodges alike
      judgedId: -1,
      fooled: false,
      wait: 0,
      accentColor: opts.palette.color,
      alive: true
    };
    movingPlatforms.push(platObj);
    return platObj;
  }

  function addMovingHoverTarget(opts) {
    const platObj = addMovingPlatform(opts);
    const ey = opts.baseY - opts.platH / 2 - opts.enemyR - 1;
    const enemyBody = Bodies.circle(opts.baseX, ey, opts.enemyR, {
      isStatic: true, // Rides kinematic hover-platform cleanly with zero jitter!
      restitution: 0.3,
      label: `enemy_${opts.palette.id}`
    });
    World.add(world, enemyBody);

    const enemyObj = {
      id: opts.palette.id,
      body: enemyBody,
      platform: platObj,
      radius: opts.enemyR,
      color: opts.palette.color,
      coreColor: opts.palette.coreColor,
      particleColors: opts.palette.particleColors,
      alive: true,
      state: 'idle', // 'idle' | 'impacting' | 'burst'
      impactStartTime: 0,
      impactPos: { x: opts.baseX, y: ey },
      blinkPhase: Math.random() * Math.PI * 2
    };
    enemyChars.push(enemyObj);
    return enemyObj;
  }

  function spawnEnemyCannon(x) {
    const s = worldScale;
    const r = Math.max(15, Math.round(18 * s));
    const restY = groundY - r + 2;
    const startY = groundY + r + 14; // Emerges smoothly from underground hatch!
    const body = Bodies.circle(x, startY, r, {
      isStatic: true,
      restitution: 0.4,
      label: 'enemy_cannon'
    });
    World.add(world, body);
    enemyCannon = {
      body,
      x,
      y: startY,
      restY,
      startY,
      radius: r,
      barrelAngle: -Math.PI * 0.78, // Aimed up-left toward the player's slingshot
      state: 'emerging', // 'emerging' | 'active' | 'impacting' | 'destroyed'
      stateStartTime: performance.now(),
      emergeDuration: 1000, // 1 full second smooth rise from the ground!
      lastFireTime: performance.now() - 1800,
      fireCooldownMs: (LEVELS[bossLevel] && LEVELS[bossLevel].cannon) || 2150, // Sniper-accurate on single shots; rapid double-shot beats its reload!
      recoil: 0,
      chargeGlow: 0,
      muzzleFlashEnd: 0,
      lockPoint: null // Visual crimson laser-lock target point
    };
    playCannonEmergeSfx();
  }

  function buildBossArena() {
    const s = worldScale;
    const L = LEVELS[bossLevel];
    const enemyR = Math.max(mirror ? 15 : 13, Math.round(16 * s));
    const platW = Math.round(64 * s);
    const platH = Math.round(13 * s);

    // Push enemy hover zone far right to maximize aiming challenge!
    const zoneLeft = Math.max(slingAnchor.x + 275 * s, width * 0.62);
    const zoneRight = width - 48 * s;
    const zSpan = Math.max(150 * s, zoneRight - zoneLeft);

    // Place emerging Enemy Defense Cannon right in front of the hover zone, facing the slingshot
    const cannonX = Math.max(slingAnchor.x + 150 * s, zoneLeft - 72 * s);
    if (L.cannon) spawnEnemyCannon(cannonX);

    const palettes = [
      { id: 'grunt', color: '#F43F5E', coreColor: '#2A0A14', particleColors: ['#F43F5E', '#FB7185', '#FDA4AF', '#FFFFFF'] },
      { id: 'cyber', color: '#A855F7', coreColor: '#1E0B2E', particleColors: ['#A855F7', '#C084FC', '#E9D5FF', '#FFFFFF'] },
      { id: 'boss',  color: '#F59E0B', coreColor: '#271705', particleColors: ['#F59E0B', '#FBBF24', '#FDE68A', '#FFFFFF'] }
    ];

    // the final level: the socials themselves ride the platforms (still clickable)
    if (L.socials) {
      const r = Math.max(12, Math.round(15 * s));
      const paths = [
        { fx: 0.12, y: 122, ax: 10 * s, ay: 74, sx: 0.0012, sy: 0.0022, ph: 0.0 },
        { fx: 0.62, y: 205, ax: Math.min(68 * s, zSpan * 0.28), ay: 42, sx: 0.0021, sy: 0.0034, ph: 1.4 },
        { fx: 0.8, y: 110, ax: Math.min(54 * s, zSpan * 0.2), ay: 62, sx: 0.0019, sy: 0.0031, ph: 3.1 },
        { fx: 0.38, y: 165, ax: Math.min(40 * s, zSpan * 0.18), ay: 58, sx: 0.0018, sy: 0.003, ph: 4.6 }
      ];
      FOOTER_CONFIG.socials.forEach((cfg, i) => {
        const q = paths[i % paths.length];
        const plat = addMovingPlatform({
          baseX: zoneLeft + zSpan * q.fx,
          baseY: groundY - q.y,
          platW,
          platH,
          ampX: L.amp * q.ax,
          ampY: L.amp * q.ay,
          speedX: L.speed * q.sx,
          speedY: L.speed * q.sy,
          phase: q.ph,
          palette: { id: `social_${cfg.id}`, color: cfg.borderColor }
        });
        const b = addSocialBadge(plat.x, plat.y - platH / 2 - r - 1, r, cfg);
        Body.setStatic(b.body, true);
        b.platform = plat;
      });
      return;
    }

    // 1. Vertical Elevator Hover-Platform (Front-Mid, Crimson Grunt)
    addMovingHoverTarget({
      baseX: zoneLeft + zSpan * 0.16,
      baseY: groundY - 122,
      platW,
      platH,
      enemyR,
      ampX: L.amp * (10 * s),
      ampY: L.amp * 74,
      speedX: L.speed * 0.0012,
      speedY: L.speed * 0.0022,
      phase: 0.0,
      palette: palettes[0]
    });

    // 2. High Horizontal Patrol Shuttle (Upper-Right, Violet Cyber)
    addMovingHoverTarget({
      baseX: zoneLeft + zSpan * 0.66,
      baseY: groundY - 210,
      platW: Math.round(68 * s),
      platH,
      enemyR,
      ampX: L.amp * (Math.min(68 * s, zSpan * 0.28)),
      ampY: L.amp * 16,
      speedX: L.speed * 0.0021,
      speedY: L.speed * 0.003,
      phase: 1.4,
      palette: palettes[1]
    });

    // 3. Weaving Figure-8 Hover Deck (Lower-Right, Golden Boss)
    addMovingHoverTarget({
      baseX: zoneLeft + zSpan * 0.72,
      baseY: groundY - 96,
      platW: Math.round(68 * s),
      platH,
      enemyR,
      ampX: L.amp * (Math.min(54 * s, zSpan * 0.22)),
      ampY: L.amp * 46,
      speedX: L.speed * 0.0016,
      speedY: L.speed * 0.0028,
      phase: 3.1,
      palette: palettes[2]
    });

    // level 3: they fly as a squad, in step, and cover for each other
    if (L.formation) {
      movingPlatforms.forEach((p, i) => {
        p.speedX = L.speed * 0.0019;
        p.speedY = L.speed * 0.0029;
        p.phase = i * 0.5;
      });
    }
  }

  function startBossChallenge() {
    if (gameMode !== 'socials') return;
    gameMode = 'boss_intro';
    toastEl.classList.remove('is-visible');
    playBossFanfareSfx();
    showBossBanner(
      '// LEVEL 1 CLEARED //',
      'LEVEL 2: THE FLOATERS',
      'THEY DODGE. MOSTLY.',
      3100
    );
    enterArena(1);
  }

  // Swap the scene for a level's arena, half-way through its banner.
  function enterArena(level) {
    scheduleTimer(() => {
      bossLevel = level;
      gameMode = 'boss';
      clearWorld();
      computeLayoutMetrics();
      createBoundaries();
      buildBossArena();
      spawnLoadedStone();
      buildTimestamp = performance.now();
    }, 1250);
  }

  function spawnLoadedStone() {
    const stoneR = Math.max(14, Math.round(16 * Math.max(0.86, worldScale)));
    loadedStone = {
      x: slingAnchor.x,
      y: slingAnchor.y,
      radius: stoneR,
      angle: 0
    };
    pullPos = { x: slingAnchor.x, y: slingAnchor.y };
  }

  function rebuildScene() {
    gameMode = 'socials';
    bossLevel = 1;
    bossBannerEl.classList.remove('is-visible');
    clearWorld();
    computeLayoutMetrics();
    createBoundaries();
    buildCastle();
    spawnLoadedStone();
    buildTimestamp = performance.now();
  }

  function setStatus() {}

  /* -----------------------------------------------------------------------
     PROJECTILE LAUNCH & MULTI-SHOT MANAGEMENT
     ----------------------------------------------------------------------- */
  function computeLaunchVelocity(fromX, fromY) {
    const dx = slingAnchor.x - fromX;
    const dy = slingAnchor.y - fromY;
    const bossBoost = gameMode === 'boss' ? 1.1 : 1.0;
    const power = FOOTER_CONFIG.physics.launchPower * (0.86 + 0.14 * worldScale) * bossBoost;
    return { x: dx * power, y: dy * power };
  }

  function launchStone() {
    if (!loadedStone) return;
    const vel = computeLaunchVelocity(pullPos.x, pullPos.y);
    const pullDist = Math.hypot(slingAnchor.x - pullPos.x, slingAnchor.y - pullPos.y);

    if (pullDist < 12) {
      pullPos = { x: slingAnchor.x, y: slingAnchor.y };
      loadedStone.x = slingAnchor.x;
      loadedStone.y = slingAnchor.y;
      return;
    }

    const stoneBody = Bodies.circle(pullPos.x, pullPos.y, loadedStone.radius, {
      density: 0.0042,
      friction: 0.58,
      frictionAir: 0.006,
      restitution: 0.38,
      label: 'stone'
    });

    World.add(world, stoneBody);
    Body.setVelocity(stoneBody, vel);
    Body.setAngularVelocity(stoneBody, (vel.x > 0 ? 1 : -1) * 0.18);

    activeStones.push({
      body: stoneBody,
      radius: loadedStone.radius,
      alpha: 1,
      fading: false,
      launchedAt: performance.now()
    });

    const nonFading = activeStones.filter(s => !s.fading);
    if (nonFading.length > FOOTER_CONFIG.physics.maxActiveStones) {
      nonFading[0].fading = true;
    }

    playLaunchSfx(Math.min(1, pullDist / effectiveMaxPull));
    loadedStone = null;
    setStatus('PROJECTILE AIRBORNE', 'RELOADING SLINGSHOT...');

    if (respawnTimer) clearTimeout(respawnTimer);
    const reloadMs = gameMode === 'boss' ? 880 : FOOTER_CONFIG.physics.respawnDelayMs;
    respawnTimer = setTimeout(() => {
      spawnLoadedStone();
    }, reloadMs);
  }

  /* -----------------------------------------------------------------------
     CELEBRATION EFFECTS: SCREEN SHAKE, GRID SPARKS & SMART TOAST BANNER
     ----------------------------------------------------------------------- */
  function triggerScreenShake() {
    shakeEndTime = performance.now() + 200;
  }

  function scheduleTimer(fn, ms) {
    const id = setTimeout(() => {
      pendingTimers = pendingTimers.filter(t => t !== id);
      fn();
    }, ms);
    pendingTimers.push(id);
    return id;
  }

  function spawnBurstParticles(x, y, colors) {
    const glyphs = ['*', '+', '@', '#', '!'];
    const count = 42;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 2.6 + Math.random() * 7.4;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        char: glyphs[i % glyphs.length],
        color: colors[i % colors.length],
        alpha: 1,
        decay: 0.011 + Math.random() * 0.011
      });
    }
  }

  function shatterBlock(body) {
    const idx = castleBlocks.indexOf(body);
    if (idx === -1) return;
    castleBlocks.splice(idx, 1);
    World.remove(world, body);

    const meta = body.asciiMeta;
    const isWood = meta && meta.material === 'wood';
    const { x, y } = body.position;
    const glyphs = isWood ? ['=', '-', '/', '+', '*'] : ['#', '%', '+', ':', '*'];
    const colors = isWood
      ? ['#E3C38F', '#C9AB7C', '#A88A5E', ACC]
      : ['#F4F4F1', '#D8D8D3', '#BCBCB6', '#8A8A84'];

    const count = 16;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const speed = 1.6 + Math.random() * 4.8;
      particles.push({
        x: x + (Math.random() - 0.5) * (meta ? meta.w * 0.5 : 12),
        y: y + (Math.random() - 0.5) * (meta ? meta.h * 0.5 : 12),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        char: glyphs[i % glyphs.length],
        color: colors[i % colors.length],
        alpha: 0.95,
        decay: 0.018 + Math.random() * 0.014
      });
    }
    playShatterSfx(isWood);
  }

  function damageBlock(body, amount, now) {
    const meta = body.asciiMeta;
    if (!meta || meta.hp <= 0) return;
    if (now - meta.lastHitTime < 120) return;
    meta.lastHitTime = now;
    meta.hp -= amount;

    if (meta.hp <= 0) {
      shatterBlock(body);
    } else {
      // Small chip burst to visually signal the block cracked!
      const isWood = meta.material === 'wood';
      const chipColors = isWood ? ['#E3C38F', '#A88A5E'] : ['#F4F4F1', '#BCBCB6'];
      const chipGlyphs = isWood ? ['-', '/', '.'] : [':', '+', '.'];
      for (let i = 0; i < 6; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.2 + Math.random() * 2.8;
        particles.push({
          x: body.position.x + (Math.random() - 0.5) * 10,
          y: body.position.y + (Math.random() - 0.5) * 10,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.2,
          char: chipGlyphs[i % chipGlyphs.length],
          color: chipColors[i % chipColors.length],
          alpha: 0.85,
          decay: 0.025 + Math.random() * 0.015
        });
      }
    }
  }

  function spawnShockwave(x, y, startR, maxR, color) {
    shockwaves.push({
      x,
      y,
      radius: startR,
      maxRadius: maxR,
      color,
      alpha: 1
    });
  }

  function showHitToast(socialCfg) {
    toastLinkEl.href = socialCfg.url;
    toastLinkEl.setAttribute('aria-label', `Open ${socialCfg.label}`);
    toastEl.style.setProperty('--toast-accent', socialCfg.borderColor);
    toastTextEl.textContent = `${socialCfg.label} ↗`;
    toastEl.classList.add('is-visible');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 6500);
  }

  // Staged Angry Birds-style burst for top-left Utility Targets (Reset & Sound)
  function triggerUtilityTarget(targetObj, hittingStoneBody = null) {
    if (!targetObj || targetObj.state !== 'idle') return;
    targetObj.state = 'impacting';
    targetObj.impactStartTime = performance.now();

    const { radius } = targetObj;
    const x = toLogicalX(targetObj.x);
    const y = targetObj.y;
    const accentColor = targetObj.id === 'sfx'
      ? (sfxEnabled ? '#85857F' : ACC)
      : targetObj.borderColor;
    const burstColors = targetObj.id === 'sfx' && sfxEnabled
      ? ['#A8A8A2', '#85857F', '#F4F4F1', '#F87171']
      : targetObj.particleColors;

    // Pull & submerge hitting stone into the target icon just like social badges
    let absorbedStone = null;
    if (hittingStoneBody) {
      absorbedStone = activeStones.find(s => s.body === hittingStoneBody);
      if (absorbedStone) {
        absorbedStone.submerging = {
          startX: hittingStoneBody.position.x,
          startY: hittingStoneBody.position.y,
          targetX: x,
          targetY: y,
          startTime: performance.now(),
          duration: 280
        };
        World.remove(world, hittingStoneBody);
      }
    }

    // Phase 1: Immediate swell, flash & mini ASCII shockwave
    if (targetObj.id === 'reset' || sfxEnabled) {
      playImpactChargeSfx();
    }
    spawnShockwave(x, y, radius * 0.7, radius * 2.3, accentColor);

    // Phase 2: Pop & Burst (at 280ms)
    scheduleTimer(() => {
      if (targetObj.state !== 'impacting') return;
      targetObj.state = 'burst';

      if (absorbedStone) {
        const idx = activeStones.indexOf(absorbedStone);
        if (idx !== -1) activeStones.splice(idx, 1);
      }

      triggerScreenShake();
      spawnShockwave(x, y, radius * 0.9, radius * 4.4, accentColor);
      spawnBurstParticles(x, y, burstColors);

      if (targetObj.id === 'reset') {
        playBurstSfx();
        toastEl.classList.remove('is-visible');
        // Let user enjoy the burst before smoothly rebuilding the castle
        scheduleTimer(() => {
          rebuildScene();
        }, 420);
      } else if (targetObj.id === 'sfx') {
        sfxEnabled = !sfxEnabled;
        if (sfxEnabled) {
          ensureAudio();
          playBurstSfx();
        }
        // Spring the Sound icon back in with its new ON/OFF state
        scheduleTimer(() => {
          targetObj.state = 'respawning';
          targetObj.respawnStartTime = performance.now();
          scheduleTimer(() => {
            if (targetObj.state === 'respawning') {
              targetObj.state = 'idle';
            }
          }, 260);
        }, 380);
      }
    }, 280);
  }

  // Staged Angry Birds-style hit sequence:
  // 1) Ball submerges into logo + logo swells & shakes (340ms)
  // 2) Logo pops with ASCII shockwave, confetti burst & rising callout
  // 3) Opens URL ~1.15s after impact so user clearly sees what they hit first
  function triggerBadgeBurst(badgeObj, hittingStoneBody = null) {
    if (!badgeObj.alive || badgeObj.state !== 'idle') return;
    badgeObj.state = 'impacting';
    badgeObj.impactStartTime = performance.now();

    const x = badgeObj.body.position.x;
    const y = badgeObj.body.position.y;
    badgeObj.impactPos = { x, y };

    // Freeze badge in place for dramatic swell-and-pop beat
    World.remove(world, badgeObj.body);

    // Visually pull & submerge the hitting stone straight into the badge center
    let absorbedStone = null;
    if (hittingStoneBody) {
      absorbedStone = activeStones.find(s => s.body === hittingStoneBody);
      if (absorbedStone) {
        absorbedStone.submerging = {
          startX: hittingStoneBody.position.x,
          startY: hittingStoneBody.position.y,
          targetX: x,
          targetY: y,
          startTime: performance.now(),
          duration: FOOTER_CONFIG.physics.impactSwellMs
        };
        World.remove(world, hittingStoneBody);
      }
    }

    // Phase 1: Immediate tactile impact feedback (charge SFX + mini shockwave + status)
    playImpactChargeSfx();
    spawnShockwave(x, y, badgeObj.radius * 0.7, badgeObj.radius * 2.4, badgeObj.config.borderColor);
    setStatus(`★ IMPACT: ${badgeObj.config.label}`, 'LOCKING TARGET...');

    // Phase 2: Angry Birds POP! (after swell beat)
    scheduleTimer(() => {
      if (badgeObj.state !== 'impacting') return;
      badgeObj.state = 'burst';
      badgeObj.alive = false;
      if (badgeObj.platform && badgeObj.platform.alive) {
        badgeObj.platform.alive = false;
        World.remove(world, badgeObj.platform.body);
      }

      if (absorbedStone) {
        const idx = activeStones.indexOf(absorbedStone);
        if (idx !== -1) activeStones.splice(idx, 1);
      }

      triggerScreenShake();
      spawnShockwave(x, y, badgeObj.radius * 0.9, badgeObj.radius * 4.8, badgeObj.config.borderColor);
      spawnBurstParticles(x, y, badgeObj.config.particleColors);

      playBurstSfx();
      showHitToast(badgeObj.config);
      setStatus(`★ ${badgeObj.config.label} POPPED!`, 'OPENING LINK IN 1s...');
    }, FOOTER_CONFIG.physics.impactSwellMs);

    // Phase 3: Open URL after user has clearly seen the impact & burst
    scheduleTimer(() => {
      showHitToast(badgeObj.config);

      // If all 4 social targets have now been cleared, launch the Secret Boss Challenge!
      if (gameMode === 'socials' && socialBadges.length > 0 && socialBadges.every(b => !b.alive)) {
        scheduleTimer(() => {
          startBossChallenge();
        }, 650);
      } else if (gameMode === 'boss' && LEVELS[bossLevel].socials && socialBadges.length > 0 && socialBadges.every(b => !b.alive)) {
        gameMode = 'boss_win';
        if (enemyCannon && enemyCannon.state !== 'destroyed') triggerCannonBurst(null, false);
        scheduleTimer(() => {
          playBossFanfareSfx();
          showBossBanner('// LEVEL 4 CLEARED //', 'SKILL VERIFIED. GG!', 'HIT ↻ TO PLAY AGAIN', 4200);
        }, 300);
      }
    }, FOOTER_CONFIG.physics.openDelayMs);
  }

  function triggerEnemyBurst(enemyObj, hittingStoneBody = null) {
    if (!enemyObj.alive || enemyObj.state !== 'idle') return;
    enemyObj.state = 'impacting';
    enemyObj.impactStartTime = performance.now();
    const x = enemyObj.body.position.x;
    const y = enemyObj.body.position.y;
    enemyObj.impactPos = { x, y };
    World.remove(world, enemyObj.body);

    let absorbedStone = null;
    if (hittingStoneBody) {
      absorbedStone = activeStones.find(s => s.body === hittingStoneBody);
      if (absorbedStone) {
        absorbedStone.submerging = {
          startX: hittingStoneBody.position.x,
          startY: hittingStoneBody.position.y,
          targetX: x,
          targetY: y,
          startTime: performance.now(),
          duration: 280
        };
        World.remove(world, hittingStoneBody);
      }
    }

    playImpactChargeSfx();
    spawnShockwave(x, y, enemyObj.radius * 0.7, enemyObj.radius * 2.4, enemyObj.color);

    scheduleTimer(() => {
      if (enemyObj.state !== 'impacting') return;
      enemyObj.state = 'burst';
      enemyObj.alive = false;

      if (enemyObj.platform && enemyObj.platform.alive) {
        enemyObj.platform.alive = false;
        World.remove(world, enemyObj.platform.body);
      }

      if (absorbedStone) {
        const idx = activeStones.indexOf(absorbedStone);
        if (idx !== -1) activeStones.splice(idx, 1);
      }

      triggerScreenShake();
      spawnShockwave(x, y, enemyObj.radius * 0.9, enemyObj.radius * 4.6, enemyObj.color);
      spawnBurstParticles(x, y, enemyObj.particleColors);
      playBurstSfx();

      // Check if all Boss Arena enemy characters are defeated!
      if (gameMode === 'boss' && bossLevel < LAST_LEVEL && enemyChars.length > 0 && enemyChars.every(e => !e.alive)) {
        gameMode = 'boss_intro';
        const next = bossLevel + 1;
        if (enemyCannon && enemyCannon.state !== 'destroyed') triggerCannonBurst(null, false);
        scheduleTimer(() => {
          playBossFanfareSfx();
          if (next === LAST_LEVEL) {
            showBossBanner('// LEVEL 3 CLEARED //', 'LEVEL 4: FINAL LEVEL', 'YOUR SOCIALS TAKE FLIGHT. AND A CANNON SHOOTS BACK.', 3100);
          } else {
            showBossBanner('// LEVEL 2 CLEARED //', 'LEVEL 3: THE SQUAD', 'THEY MOVE AS ONE. AND READ YOUR AIM.', 3100);
          }
          enterArena(next);
        }, 500);
      } else if (gameMode === 'boss' && enemyChars.length > 0 && enemyChars.every(e => !e.alive)) {
        gameMode = 'boss_win';
        if (enemyCannon && enemyCannon.state !== 'destroyed') {
          triggerCannonBurst(null, false);
        }
        scheduleTimer(() => {
          playBossFanfareSfx();
          showBossBanner(
            '// ENEMY FORTRESS DEFEATED //',
            'SKILL VERIFIED. GG!',
            'HIT ↻ TO PLAY AGAIN',
            4200
          );
        }, 500);
      }
    }, 280);
  }

  function triggerCannonBurst(hittingStoneBody = null, shouldRespawn = true) {
    if (!enemyCannon || (enemyCannon.state !== 'active' && enemyCannon.state !== 'emerging')) return;
    const cannon = enemyCannon;
    const respawnX = cannon.x;
    cannon.state = 'impacting';
    cannon.stateStartTime = performance.now();
    World.remove(world, cannon.body);

    let absorbedStone = null;
    if (hittingStoneBody) {
      absorbedStone = activeStones.find(s => s.body === hittingStoneBody);
      if (absorbedStone) {
        absorbedStone.submerging = {
          startX: hittingStoneBody.position.x,
          startY: hittingStoneBody.position.y,
          targetX: cannon.x,
          targetY: cannon.y,
          startTime: performance.now(),
          duration: 240
        };
        World.remove(world, hittingStoneBody);
      }
    }

    playImpactChargeSfx();
    spawnShockwave(cannon.x, cannon.y, cannon.radius * 0.8, cannon.radius * 2.4, '#F43F5E');

    scheduleTimer(() => {
      if (enemyCannon !== cannon) return;
      cannon.state = 'destroyed';

      if (absorbedStone) {
        const idx = activeStones.indexOf(absorbedStone);
        if (idx !== -1) activeStones.splice(idx, 1);
      }

      triggerScreenShake();
      spawnShockwave(cannon.x, cannon.y, cannon.radius, cannon.radius * 5.0, '#F43F5E');
      spawnBurstParticles(cannon.x, cannon.y, ['#F43F5E', '#F97316', '#FDE68A', '#FFFFFF']);
      playBurstSfx();

      // Re-emerge a fresh enemy cannon from the exact same spot after 1 second!
      if (shouldRespawn && gameMode === 'boss') {
        scheduleTimer(() => {
          if (gameMode === 'boss') {
            spawnEnemyCannon(respawnX);
          }
        }, 1000);
      }
    }, 240);
  }

  // A monster sees a stone coming and leans out of its way: a little, late
  // and often wrong on the floaters (a good shot still lands), sharper with
  // the cannon, and on the final level further, sooner and predictive.
  function dodge(p) {
    const L = LEVELS[bossLevel] || LEVELS[1];
    // on the final level a platform judges the threat from where its own
    // path is carrying it, so it steps to where the stone will not be
    let ex = p.x;
    let ey = p.y - 20;
    let tx = 0;
    let ty = 0;
    let threat = false;
    for (const st of activeStones) {
      if (st.submerging || st.fading) continue;
      const b = st.body;
      const vx = b.velocity.x;
      const vy = b.velocity.y;
      const v2 = vx * vx + vy * vy;
      if (v2 < 4) continue;
      let rx = ex - b.position.x;
      let ry = ey - b.position.y;
      let t = (rx * vx + ry * vy) / v2; // steps until the stone is closest
      if (t <= 0 || t > L.look) continue;
      if (L.predict) {
        rx += p.vx * t;
        ry += p.vy * t;
        t = Math.max(0.01, (rx * vx + ry * vy) / v2);
      }
      const px = rx - vx * t; // how far it would pass from the monster
      const py = ry - vy * t;
      const miss = Math.hypot(px, py);
      if (miss > L.missR * worldScale + 20) continue;
      // a new stone: decide once how late this platform reacts and whether it reads it wrong
      if (p.judgedId !== b.id) {
        p.judgedId = b.id;
        p.fooled = Math.random() < L.misjudge;
        p.wait = Math.floor(Math.random() * (L.stagger + 1));
      }
      if (p.wait > 0) { p.wait--; break; }
      const k = miss > 0.5 ? 1 / miss : 0;
      const dir = p.fooled ? -0.35 : 1; // fooled: a small flinch the wrong way
      tx = (k ? px * k : 0) * L.dodge * worldScale * dir;
      ty = (k ? py * k : -1) * L.dodge * worldScale * dir;
      threat = true;
      break;
    }
    const ease = threat ? L.react * p.reactMul : 0.02;
    p.dx += (tx - p.dx) * ease;
    p.dy += (ty - p.dy) * ease;
  }

  function updateEnemyCannonAndShells(now) {
    // 0. Update Moving ASCII Hover-Platforms & their riding cyber-critters
    const elapsed = now - buildTimestamp;
    for (const p of movingPlatforms) {
      if (!p.alive) continue;
      const prevX = p.x;
      const prevY = p.y;
      dodge(p);
      p.x = p.baseX + Math.sin(elapsed * p.speedX + p.phase) * p.ampX + p.dx;
      p.y = p.baseY + Math.sin(elapsed * p.speedY + p.phase) * p.ampY + p.dy;
      p.x = Math.max(p.w / 2 + 8, Math.min(width - p.w / 2 - 8, p.x));
      p.y = Math.max(96, Math.min(groundY - 30, p.y));
      p.vx = p.x - prevX;
      p.vy = p.y - prevY;
      Body.setPosition(p.body, { x: p.x, y: p.y });
      Body.setVelocity(p.body, { x: p.x - prevX, y: p.y - prevY });

      // Subtle glowing ASCII hover-thruster exhaust beneath platform
      if (Math.random() < 0.28) {
        particles.push({
          x: p.x + (Math.random() - 0.5) * p.w * 0.55,
          y: p.y + p.h * 0.5 + 3,
          vx: (Math.random() - 0.5) * 0.4,
          vy: 1.1 + Math.random() * 1.1,
          char: Math.random() < 0.5 ? 'v' : ':',
          color: p.accentColor,
          alpha: 0.65,
          decay: 0.055
        });
      }
    }

    for (const b of socialBadges) {
      if (!b.alive || b.state !== 'idle' || !b.platform || !b.platform.alive) continue;
      Body.setPosition(b.body, { x: b.platform.x, y: b.platform.y - b.platform.h / 2 - b.radius - 1 });
    }

    for (const e of enemyChars) {
      if (!e.alive || e.state !== 'idle' || !e.platform || !e.platform.alive) continue;
      const targetX = e.platform.x;
      const targetY = e.platform.y - e.platform.h / 2 - e.radius - 1;
      Body.setPosition(e.body, { x: targetX, y: targetY });
    }

    // Update enemy shells
    for (let i = enemyShells.length - 1; i >= 0; i--) {
      const sh = enemyShells[i];
      if (
        now - sh.spawnedAt > 2800 ||
        sh.body.position.x < -60 ||
        sh.body.position.x > width + 60 ||
        sh.body.position.y > height + 60 ||
        sh.body.position.y < -120
      ) {
        World.remove(world, sh.body);
        enemyShells.splice(i, 1);
      }
    }

    if (!enemyCannon || gameMode !== 'boss') return;
    const c = enemyCannon;
    c.lockPoint = null;

    // 1. Smooth 1-second emergence from underground hatch
    if (c.state === 'emerging') {
      const t = Math.min(1, (now - c.stateStartTime) / c.emergeDuration);
      const ease = 1 - Math.pow(1 - t, 3);
      c.y = c.startY + (c.restY - c.startY) * ease;
      Body.setPosition(c.body, { x: c.x, y: c.y });

      if (Math.random() < 0.35) {
        particles.push({
          x: c.x + (Math.random() - 0.5) * c.radius * 2.2,
          y: groundY - 2,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -0.8 - Math.random() * 1.5,
          char: Math.random() < 0.5 ? ':' : '^',
          color: '#BCBCB6',
          alpha: 0.7,
          decay: 0.03
        });
      }

      if (t >= 1) {
        c.state = 'active';
        c.y = c.restY;
        Body.setPosition(c.body, { x: c.x, y: c.y });
      }
      return;
    }

    if (c.state !== 'active') return;

    c.recoil *= 0.82;

    // 2. EXACT Ballistic Intercept Solver (matches Matter.js air-drag & gravity step-for-step!)
    //    Sniper-accurate against single shots; rapid double-shots beat its reload window!
    const threat = activeStones.find(s =>
      !s.fading &&
      !s.submerging &&
      s.body.velocity.x > 1.8 &&
      s.body.position.x > slingAnchor.x + 18 &&
      s.body.position.x < c.x - 16 &&
      s.body.position.y < groundY - 6
    );

    let desiredAngle = -Math.PI * 0.78;
    if (threat) {
      const air = 1 - 0.006; // Identical air drag for both stone & enemy shell!
      const gStep = engine.gravity.y * engine.gravity.scale * (FIXED_DT * FIXED_DT);
      const barrelLen = c.radius * 1.6;
      const shellMaxSpeed = 20.5;

      // Step-by-step exact simulation of stone's future trajectory + matching shell displacement
      let spx = threat.body.position.x;
      let spy = threat.body.position.y;
      let svx = threat.body.velocity.x;
      let svy = threat.body.velocity.y;
      let sumAir = 0;
      let airPow = 1;
      let gravDisp = 0;
      let gravVel = 0;

      let bestSolution = null;
      for (let step = 1; step <= 26; step++) {
        // Advance stone 1 exact Matter.js step
        svx *= air;
        svy = svy * air + gStep;
        spx += svx;
        spy += svy;

        // Accumulate exact shell displacement factors for `step` ticks
        airPow *= air;
        sumAir += airPow;
        gravVel = gravVel * air + gStep;
        gravDisp += gravVel;

        if (spy > groundY - 4 || spx > c.x + 12) break;

        // Approximate muzzle position pointing at predicted point
        const approxAng = Math.atan2(spy - c.y, spx - c.x);
        const mx = c.x + Math.cos(approxAng) * barrelLen;
        const my = c.y + Math.sin(approxAng) * barrelLen;

        // Exact initial shell velocity (v0x, v0y) that lands on (spx, spy) at exact tick `step`!
        const v0x = (spx - mx) / sumAir;
        const v0y = (spy - my - gravDisp) / sumAir;
        const reqSpeed = Math.hypot(v0x, v0y);

        if (reqSpeed <= shellMaxSpeed && step >= 4) {
          bestSolution = {
            vx: v0x,
            vy: v0y,
            angle: Math.atan2(v0y, v0x),
            mx,
            my,
            interceptX: spx,
            interceptY: spy
          };
          break; // Earliest guaranteed mid-air intercept!
        }
      }

      const readyRatio = Math.min(1, (now - c.lastFireTime) / c.fireCooldownMs);
      c.chargeGlow = readyRatio;

      if (bestSolution) {
        desiredAngle = bestSolution.angle;
        c.lockPoint = { x: bestSolution.interceptX, y: bestSolution.interceptY };

        // Snap barrel quickly toward exact intercept angle when threat is airborne
        c.barrelAngle = desiredAngle;

        if (readyRatio >= 1 && threat.body.position.x > slingAnchor.x + 36) {
          c.lastFireTime = now;
          c.recoil = 7;
          c.muzzleFlashEnd = now + 110;

          const shellBody = Bodies.circle(bestSolution.mx, bestSolution.my, 9, {
            density: 0.0055,
            frictionAir: 0.006, // Exact same air drag as player stone!
            restitution: 0.3,
            label: 'enemy_shell'
          });
          World.add(world, shellBody);
          // not a perfect sniper: some shots go wide, so a good stone can get through
          const LC = LEVELS[bossLevel] || {}
          const sure = Math.random() < (LC.aimHit ?? 1)
          const off = (LC.aimErr ?? 0) * (sure ? 0.25 : 1 + Math.random()) * (Math.random() < 0.5 ? -1 : 1)
          const cs = Math.cos(off), sn = Math.sin(off)
          Body.setVelocity(shellBody, { x: bestSolution.vx * cs - bestSolution.vy * sn, y: bestSolution.vx * sn + bestSolution.vy * cs });
          enemyShells.push({ body: shellBody, radius: 9, spawnedAt: now });
          playCannonFireSfx();
        }
      }
    } else {
      c.chargeGlow *= 0.92;
      let diff = desiredAngle - c.barrelAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      c.barrelAngle += diff * 0.16;
    }
  }

  /* -----------------------------------------------------------------------
     PHYSICS COLLISION DETECTION
     ----------------------------------------------------------------------- */
  Events.on(engine, 'collisionStart', (event) => {
    const now = performance.now();
    const inGrace = now - buildTimestamp < FOOTER_CONFIG.physics.gracePeriodMs;

    for (const pair of event.pairs) {
      const { bodyA, bodyB } = pair;
      const relVx = bodyA.velocity.x - bodyB.velocity.x;
      const relVy = bodyA.velocity.y - bodyB.velocity.y;
      const relSpeed = Math.hypot(relVx, relVy);

      if (!inGrace && relSpeed > 2.6 && now - lastClackTime > 65) {
        playClackSfx(relSpeed);
        lastClackTime = now;
      }

      if (inGrace) continue;

      // Apply impact damage to castle blocks so pillars & beams crack and shatter after ~2 hits
      const isBlockA = bodyA.label && bodyA.label.startsWith('block_');
      const isBlockB = bodyB.label && bodyB.label.startsWith('block_');
      if (isBlockA || isBlockB) {
        const hitByStoneA = isBlockA && bodyB.label === 'stone';
        const hitByStoneB = isBlockB && bodyA.label === 'stone';
        if (hitByStoneA && relSpeed >= 2.0) {
          const dmg = relSpeed >= 8.2 ? 2.1 : (relSpeed >= 4.2 ? 1.4 : 0.95);
          damageBlock(bodyA, dmg, now);
        } else if (hitByStoneB && relSpeed >= 2.0) {
          const dmg = relSpeed >= 8.2 ? 2.1 : (relSpeed >= 4.2 ? 1.4 : 0.95);
          damageBlock(bodyB, dmg, now);
        } else if (relSpeed >= 5.2) {
          if (isBlockA) damageBlock(bodyA, 0.75, now);
          if (isBlockB) damageBlock(bodyB, 0.75, now);
        }
      }

      // Boss Mode: Mid-air interception (Enemy Shell shoots down Player Stone!)
      const isShellStone =
        (bodyA.label === 'enemy_shell' && bodyB.label === 'stone') ||
        (bodyB.label === 'enemy_shell' && bodyA.label === 'stone');
      if (isShellStone) {
        const shellBody = bodyA.label === 'enemy_shell' ? bodyA : bodyB;
        const stoneBody = bodyA.label === 'stone' ? bodyA : bodyB;
        const mx = (shellBody.position.x + stoneBody.position.x) * 0.5;
        const my = (shellBody.position.y + stoneBody.position.y) * 0.5;

        const shIdx = enemyShells.findIndex(s => s.body === shellBody);
        if (shIdx !== -1) enemyShells.splice(shIdx, 1);
        World.remove(world, shellBody);

        const stIdx = activeStones.findIndex(s => s.body === stoneBody);
        if (stIdx !== -1) activeStones.splice(stIdx, 1);
        World.remove(world, stoneBody);

        triggerScreenShake();
        spawnShockwave(mx, my, 10, 56, '#F97316');
        spawnBurstParticles(mx, my, ['#FFFFFF', '#FDE68A', '#F97316', '#F43F5E']);
        playInterceptSfx();
        continue;
      }

      // Boss Mode: Enemy Shell hitting ground/walls pops cleanly
      if (bodyA.label === 'enemy_shell' || bodyB.label === 'enemy_shell') {
        const shellBody = bodyA.label === 'enemy_shell' ? bodyA : bodyB;
        const other = shellBody === bodyA ? bodyB : bodyA;
        if (other.label !== 'enemy_cannon') {
          const shIdx = enemyShells.findIndex(s => s.body === shellBody);
          if (shIdx !== -1) enemyShells.splice(shIdx, 1);
          World.remove(world, shellBody);
          spawnBurstParticles(shellBody.position.x, shellBody.position.y, ['#F43F5E', '#F97316', '#FDE68A']);
        }
        continue;
      }

      // Boss Mode: Player Stone hits Enemy Defense Cannon -> BURST & re-emerge in 1s!
      if (enemyCannon && (enemyCannon.state === 'active' || enemyCannon.state === 'emerging')) {
        const hitCannonA = bodyA === enemyCannon.body && bodyB.label === 'stone';
        const hitCannonB = bodyB === enemyCannon.body && bodyA.label === 'stone';
        if ((hitCannonA || hitCannonB) && relSpeed >= 1.8) {
          triggerCannonBurst(hitCannonA ? bodyB : bodyA, true);
          continue;
        }
      }

      // Boss Mode: Player Stone or heavy debris hits Enemy Characters
      const enemyA = enemyChars.find(e => e.alive && e.state === 'idle' && e.body === bodyA);
      const enemyB = enemyChars.find(e => e.alive && e.state === 'idle' && e.body === bodyB);
      const hitEnemy = enemyA || enemyB;
      if (hitEnemy) {
        const other = hitEnemy === enemyA ? bodyB : bodyA;
        const isStone = other.label === 'stone';
        const isDebris = other.label.startsWith('block_') || other.label === 'ground';
        if (isStone && relSpeed >= 2.6) {
          triggerEnemyBurst(hitEnemy, other);
          continue;
        } else if (isDebris && relSpeed >= 4.8) {
          triggerEnemyBurst(hitEnemy, null);
          continue;
        }
      }

      // Check if a launched stone hit either top-left Utility Target (Reset or Sound)
      const utilA = utilityTargets.find(u => u.state === 'idle' && u.body === bodyA);
      const utilB = utilityTargets.find(u => u.state === 'idle' && u.body === bodyB);
      const hitUtil = utilA || utilB;
      if (hitUtil) {
        const other = hitUtil === utilA ? bodyB : bodyA;
        if (other.label === 'stone' && relSpeed >= 1.4) {
          triggerUtilityTarget(hitUtil, other);
          continue;
        }
      }

      const badgeA = socialBadges.find(b => b.alive && b.state === 'idle' && b.body === bodyA);
      const badgeB = socialBadges.find(b => b.alive && b.state === 'idle' && b.body === bodyB);
      const hitBadge = badgeA || badgeB;
      if (!hitBadge) continue;

      const other = hitBadge === badgeA ? bodyB : bodyA;
      const isStone = other.label === 'stone';
      const isDebris = other.label.startsWith('block_') || other.label === 'ground';

      if (isStone && relSpeed >= FOOTER_CONFIG.physics.stoneHitThreshold) {
        triggerBadgeBurst(hitBadge, other);
      } else if (isDebris && relSpeed >= FOOTER_CONFIG.physics.debrisHitThreshold) {
        triggerBadgeBurst(hitBadge, null);
      }
    }
  });

  /* -----------------------------------------------------------------------
     POINTER & TOUCH INTERACTION (SLINGSHOT DRAG + DIRECT BADGE CLICK)
     ----------------------------------------------------------------------- */
  // Screen point (for the Reset / Sound buttons, which live in screen space)
  function getScreenPoint(evt) {
    const rect = canvas.getBoundingClientRect();
    return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
  }
  // Logical world point (unmirrored)
  function getCanvasPoint(evt) {
    const p = getScreenPoint(evt);
    return { x: toLogicalX(p.x), y: p.y };
  }

  // Touch: big grab area. Any touch near the stone, or anywhere in the zone
  // around the sling (the bottom corner under the thumb), starts aiming.
  const TOUCH_GAIN = 1.7; // a short thumb drag reaches full power
  let touchAim = false;
  let aimStart = { x: 0, y: 0 };
  function canStartAim(x, y, isTouch) {
    if (!loadedStone) return false;
    const dStone = Math.hypot(x - loadedStone.x, y - loadedStone.y);
    const dAnchor = Math.hypot(x - slingAnchor.x, y - slingAnchor.y);
    if (!isTouch) return dStone <= loadedStone.radius + 36 || dAnchor <= 56;
    if (dStone <= loadedStone.radius + 64 || dAnchor <= 70) return true;
    return x < slingAnchor.x + Math.max(110, width * 0.22) && y > slingAnchor.y - 60;
  }
  function setAimTouchAction(on) {
    canvas.style.touchAction = on ? 'none' : '';
  }

  function findBadgeAt(x, y) {
    for (let i = socialBadges.length - 1; i >= 0; i--) {
      const b = socialBadges[i];
      if (!b.alive || b.state !== 'idle') continue;
      const dist = Math.hypot(x - b.body.position.x, y - b.body.position.y);
      if (dist <= b.radius + 6) return b;
    }
    return null;
  }

  function findUtilityTargetAt(x, y) {
    for (const u of utilityTargets) {
      if (u.state !== 'idle') continue;
      if (Math.hypot(x - u.x, y - u.y) <= u.radius + 8) return u;
    }
    return null;
  }

  function clampPullPosition(x, y) {
    const dx = x - slingAnchor.x;
    const dy = y - slingAnchor.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= effectiveMaxPull) {
      return { x, y: Math.min(groundY - 14, y) };
    }
    const ratio = effectiveMaxPull / dist;
    return {
      x: slingAnchor.x + dx * ratio,
      y: Math.min(groundY - 14, slingAnchor.y + dy * ratio)
    };
  }

  on(canvas, 'pointerdown', (evt) => {
    ensureAudio();
    const pt = getCanvasPoint(evt);
    downPoint = pt;
    if (isDragging) return; // ignore a second finger while aiming

    const sp = getScreenPoint(evt);
    const hitUtil = findUtilityTargetAt(sp.x, sp.y);
    if (hitUtil) {
      downOnUtilityId = hitUtil.id;
      return;
    }

    const hitBadge = findBadgeAt(pt.x, pt.y);
    if (hitBadge) {
      downOnBadgeId = hitBadge.id;
      return;
    }

    if (loadedStone) {
      const isTouch = evt.pointerType !== 'mouse';
      if (canStartAim(pt.x, pt.y, isTouch)) {
        touchAim = isTouch;
        aimStart = pt;
        if (isTouch) setAimTouchAction(true);
        hasUserDragged = true;
        idleHintPullRatio = 0;
        bossBannerEl.classList.remove('is-visible');
        isDragging = true;
        dragPointerId = evt.pointerId;
        try { canvas.setPointerCapture(evt.pointerId); } catch (_) {}
        pullPos = touchAim ? clampPullPosition(slingAnchor.x, slingAnchor.y) : clampPullPosition(pt.x, pt.y);
        loadedStone.x = pullPos.x;
        loadedStone.y = pullPos.y;
        canvas.style.cursor = 'grabbing';
        setStatus('AIMING...', 'RELEASE TO LAUNCH STONE');
      }
    }
  });

  on(canvas, 'pointermove', (evt) => {
    const pt = getCanvasPoint(evt);

    if (isDragging && evt.pointerId === dragPointerId && loadedStone) {
      pullPos = touchAim
        ? clampPullPosition(
            slingAnchor.x + (pt.x - aimStart.x) * TOUCH_GAIN,
            slingAnchor.y + (pt.y - aimStart.y) * TOUCH_GAIN
          )
        : clampPullPosition(pt.x, pt.y);
      loadedStone.x = pullPos.x;
      loadedStone.y = pullPos.y;
      return;
    }

    const hoverBadge = findBadgeAt(pt.x, pt.y);
    hoveredBadgeId = hoverBadge ? hoverBadge.id : null;
    const sp = getScreenPoint(evt);
    const hoverUtil = findUtilityTargetAt(sp.x, sp.y);
    hoveredUtilityId = hoverUtil ? hoverUtil.id : null;

    if (hoverBadge || hoverUtil) {
      canvas.style.cursor = 'pointer';
    } else if (
      loadedStone &&
      Math.hypot(pt.x - loadedStone.x, pt.y - loadedStone.y) <= loadedStone.radius + 32
    ) {
      canvas.style.cursor = 'grab';
    } else {
      canvas.style.cursor = 'default';
    }
  });

  function endDragOrClick(evt) {
    const pt = getCanvasPoint(evt);

    if (isDragging && evt.pointerId !== dragPointerId) return;

    if (downOnUtilityId) {
      const u = utilityTargets.find(t => t.id === downOnUtilityId && t.state === 'idle');
      const moved = Math.hypot(pt.x - downPoint.x, pt.y - downPoint.y);
      downOnUtilityId = null;
      if (u && moved < 14) {
        triggerUtilityTarget(u, null);
      }
      return;
    }

    if (downOnBadgeId) {
      const badge = socialBadges.find(b => b.alive && b.id === downOnBadgeId);
      const moved = Math.hypot(pt.x - downPoint.x, pt.y - downPoint.y);
      downOnBadgeId = null;
      if (badge && moved < 14) {
        playBurstSfx();
        showHitToast(badge.config);
        try {
          window.open(badge.config.url, '_blank', 'noopener,noreferrer');
        } catch (_) {}
      }
      return;
    }

    if (isDragging && evt.pointerId === dragPointerId) {
      isDragging = false;
      dragPointerId = null;
      try { canvas.releasePointerCapture(evt.pointerId); } catch (_) {}
      canvas.style.cursor = 'default';
      touchAim = false;
      setAimTouchAction(false);
      if (evt.type === 'pointercancel') {
        // aborted (e.g. the browser took the gesture): put the stone back
        pullPos = { x: slingAnchor.x, y: slingAnchor.y };
        if (loadedStone) { loadedStone.x = slingAnchor.x; loadedStone.y = slingAnchor.y; }
        return;
      }
      launchStone();
    }
  }

  on(canvas, 'pointerup', endDragOrClick);
  on(canvas, 'pointercancel', endDragOrClick);
  on(canvas, 'pointerleave', () => {
    if (!isDragging) {
      hoveredBadgeId = null;
      hoveredUtilityId = null;
      canvas.style.cursor = 'default';
    }
  });

  on(toastCloseBtn, 'click', (evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    toastEl.classList.remove('is-visible');
  });

  let resizeTimer = null;

  // on phones the page keeps scrolling, unless the finger lands on something to play with
  on(canvas, 'touchstart', (evt) => {
    const t = evt.touches[0];
    if (!t) return;
    const rect = canvas.getBoundingClientRect();
    const sx = t.clientX - rect.left;
    const y = t.clientY - rect.top;
    const x = toLogicalX(sx);
    if (canStartAim(x, y, true) || findBadgeAt(x, y) || findUtilityTargetAt(sx, y)) evt.preventDefault();
  }, { passive: false });
  // never let the page scroll while the sling is pulled
  on(canvas, 'touchmove', (evt) => {
    if (isDragging) evt.preventDefault();
  }, { passive: false });

  /* -----------------------------------------------------------------------
     STEP 1 OF RENDER PIPELINE: RASTERIZE PHYSICS SCENE TO CELL-RES BUFFER
     (Never displayed directly — only sampled by the fixed ASCII matrix!)
     ----------------------------------------------------------------------- */
  function rasterizeSceneToGridBuffer() {
    rasterCtx.setTransform(1, 0, 0, 1, 0, 0);
    rasterCtx.clearRect(0, 0, cols, rows);

    // Scale world coordinates directly into grid-cell coordinates (1px = 1 cell)
    rasterCtx.save();
    rasterCtx.scale(1 / cellW, 1 / cellH);

    // 1. Tilted, Wide Y-Shaped Wooden Slingshot (distinct Y-crotch so it never looks like a lollipop!)
    const fScale = Math.max(0.78, worldScale);
    const baseX = slingAnchor.x - 14 * fScale;
    const crotchX = slingAnchor.x - 2 * fScale;
    const crotchY = slingAnchor.y + 40 * fScale;

    rasterCtx.lineCap = 'round';
    rasterCtx.lineJoin = 'round';

    // Back/Left Y-prong (deeper sepia)
    rasterCtx.strokeStyle = 'rgb(162, 88, 26)';
    rasterCtx.lineWidth = 10 * fScale;
    rasterCtx.beginPath();
    rasterCtx.moveTo(crotchX, crotchY);
    rasterCtx.quadraticCurveTo(
      crotchX - 18 * fScale, crotchY - 18 * fScale,
      slingForkLeft.x, slingForkLeft.y
    );
    rasterCtx.stroke();

    // Back Elastic Rubber Band (drawn behind the stone)
    if (loadedStone) {
      rasterCtx.strokeStyle = 'rgb(245, 160, 15)';
      rasterCtx.lineWidth = 6;
      rasterCtx.beginPath();
      rasterCtx.moveTo(slingForkLeft.x, slingForkLeft.y);
      rasterCtx.lineTo(loadedStone.x, loadedStone.y);
      rasterCtx.stroke();
    }

    // Main Tilted Wooden Trunk + Flared Ground Base + Front/Right Y-prong
    rasterCtx.strokeStyle = 'rgb(185, 108, 32)';
    rasterCtx.lineWidth = 12 * fScale;
    rasterCtx.beginPath();
    // Flared root base
    rasterCtx.moveTo(baseX - 14 * fScale, groundY);
    rasterCtx.lineTo(baseX + 14 * fScale, groundY);
    // Forward-leaning trunk up to Y-crotch
    rasterCtx.moveTo(baseX, groundY);
    rasterCtx.lineTo(crotchX, crotchY);
    // Wide curved front/right Y-prong
    rasterCtx.quadraticCurveTo(
      crotchX + 19 * fScale, crotchY - 14 * fScale,
      slingForkRight.x, slingForkRight.y
    );
    rasterCtx.stroke();

    // Front Elastic Rubber Band
    if (loadedStone) {
      rasterCtx.strokeStyle = 'rgb(245, 160, 15)';
      rasterCtx.lineWidth = 6;
      rasterCtx.beginPath();
      rasterCtx.moveTo(slingForkRight.x, slingForkRight.y);
      rasterCtx.lineTo(loadedStone.x, loadedStone.y);
      rasterCtx.stroke();
    }

    // 3. Real-Time Parabolic Trajectory Preview (active drag OR subtle idle pull-back demo)
    const showGhostArc = !isDragging && loadedStone && idleHintPullRatio > 0.25;
    if ((isDragging || showGhostArc) && loadedStone) {
      const fromX = isDragging ? pullPos.x : loadedStone.x;
      const fromY = isDragging ? pullPos.y : loadedStone.y;
      const pullDist = Math.hypot(slingAnchor.x - fromX, slingAnchor.y - fromY);
      if (pullDist >= 12) {
        const vel = computeLaunchVelocity(fromX, fromY);
        let px = fromX;
        let py = fromY;
        let vx = vel.x;
        let vy = vel.y;
        const air = 1 - 0.006;
        const gStep = engine.gravity.y * engine.gravity.scale * (FIXED_DT * FIXED_DT);
        const maxSteps = isDragging ? 44 : 24;
        const alphaMult = isDragging ? 1 : idleHintPullRatio * 0.55;

        for (let step = 1; step <= maxSteps; step++) {
          vx *= air;
          vy = vy * air + gStep;
          px += vx;
          py += vy;
          if (py > groundY || px > width + 20 || px < -20) break;
          if (step % 3 === 0) {
            const idx = Math.floor(step / 3);
            const alpha = Math.max(0.16, (0.95 - idx * 0.055) * alphaMult);
            rasterCtx.fillStyle = `rgba(190, 210, 235, ${alpha.toFixed(2)})`;
            rasterCtx.beginPath();
            rasterCtx.arc(px, py, idx < 6 ? 5.2 : 3.8, 0, Math.PI * 2);
            rasterCtx.fill();
          }
        }
      }
    }

    // 4. Castle Physics Bodies with crisp per-body dark separation seams & beveled rims
    //    so stacked or collapsed pieces stay clearly distinct instead of merging into a blob!
    for (const body of castleBlocks) {
      const meta = body.asciiMeta;
      if (!meta) continue;

      rasterCtx.save();
      rasterCtx.translate(body.position.x, body.position.y);
      rasterCtx.rotate(body.angle);

      const isCracked = meta.hp < meta.maxHp;

      if (meta.kind === 'triangle') {
        const hw = meta.w / 2;
        const topY = (-2 * meta.h) / 3;
        const botY = meta.h / 3;
        rasterCtx.beginPath();
        rasterCtx.moveTo(0, topY);
        rasterCtx.lineTo(hw, botY);
        rasterCtx.lineTo(-hw, botY);
        rasterCtx.closePath();
        rasterCtx.strokeStyle = 'rgba(0, 0, 0, 1)';
        rasterCtx.lineWidth = 4;
        rasterCtx.stroke();
        rasterCtx.fillStyle = 'rgb(200, 206, 222)';
        rasterCtx.fill();
        rasterCtx.strokeStyle = 'rgb(236, 240, 250)';
        rasterCtx.lineWidth = 2.2;
        rasterCtx.stroke();

        if (isCracked) {
          rasterCtx.strokeStyle = 'rgba(0, 0, 0, 1)';
          rasterCtx.lineWidth = 3.2;
          rasterCtx.beginPath();
          rasterCtx.moveTo(-hw * 0.25, 0);
          rasterCtx.lineTo(hw * 0.15, botY * 0.8);
          rasterCtx.stroke();
        }
      } else {
        const hw = meta.w / 2;
        const hh = meta.h / 2;
        // Carve dark separation seam around every individual block
        rasterCtx.fillStyle = 'rgba(0, 0, 0, 1)';
        rasterCtx.fillRect(-hw - 1.5, -hh - 1.5, meta.w + 3, meta.h + 3);

        const inset = 1.6;
        const iw = Math.max(2, meta.w - inset * 2);
        const ih = Math.max(2, meta.h - inset * 2);

        if (meta.material === 'wood') {
          rasterCtx.fillStyle = 'rgb(198, 146, 82)';
          rasterCtx.fillRect(-hw + inset, -hh + inset, iw, ih);
          rasterCtx.strokeStyle = 'rgb(232, 186, 118)';
          rasterCtx.lineWidth = 2.0;
          rasterCtx.strokeRect(-hw + inset + 0.5, -hh + inset + 0.5, iw - 1, ih - 1);
        } else {
          rasterCtx.fillStyle = 'rgb(138, 152, 178)';
          rasterCtx.fillRect(-hw + inset, -hh + inset, iw, ih);
          rasterCtx.strokeStyle = 'rgb(208, 218, 236)';
          rasterCtx.lineWidth = 2.2;
          rasterCtx.strokeRect(-hw + inset + 0.5, -hh + inset + 0.5, iw - 1, ih - 1);
        }

        // Carve a visible dark ASCII fracture line across cracked blocks
        if (isCracked) {
          rasterCtx.strokeStyle = 'rgba(0, 0, 0, 1)';
          rasterCtx.lineWidth = 3.4;
          rasterCtx.beginPath();
          rasterCtx.moveTo(-hw * 0.45, -hh * 0.4);
          rasterCtx.lineTo(0, 0);
          rasterCtx.lineTo(hw * 0.45, hh * 0.4);
          rasterCtx.stroke();
        }
      }
      rasterCtx.restore();
    }

    // Helper to rasterize a crisp, unmistakable 3D spherical ASCII ball with a dark halo cutout
    // so it NEVER blends into castle rubble even when resting inside a pile!
    const drawRasterBall = (bx, by, br, alpha) => {
      // 1. Dark separation halo around the ball (carves clean negative space from any blocks behind it)
      rasterCtx.save();
      rasterCtx.globalCompositeOperation = 'destination-out';
      rasterCtx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, alpha * 1.15).toFixed(2)})`;
      rasterCtx.beginPath();
      rasterCtx.arc(bx, by, br + 5.2, 0, Math.PI * 2);
      rasterCtx.fill();
      rasterCtx.restore();

      // 2. Spherical radial shading (bright luminous top-left specular highlight -> defined rim)
      const grad = rasterCtx.createRadialGradient(
        bx - br * 0.3, by - br * 0.3, br * 0.12,
        bx, by, br
      );
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(2)})`);
      grad.addColorStop(0.55, `rgba(252, 245, 215, ${alpha.toFixed(2)})`);
      grad.addColorStop(1, `rgba(248, 224, 155, ${(alpha * 0.92).toFixed(2)})`);

      rasterCtx.fillStyle = grad;
      rasterCtx.beginPath();
      rasterCtx.arc(bx, by, br, 0, Math.PI * 2);
      rasterCtx.fill();

      // 3. Sharp outer contour ring so the ball's circular silhouette stays razor-crisp
      rasterCtx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      rasterCtx.lineWidth = 2.4;
      rasterCtx.stroke();
    };

    // 4a. Boss Mode: Moving Glowing ASCII Hover-Platforms
    for (const p of movingPlatforms) {
      if (!p.alive) continue;
      const hw = p.w / 2;
      const hh = p.h / 2;
      rasterCtx.save();
      rasterCtx.translate(p.x, p.y);
      rasterCtx.fillStyle = 'rgba(0, 0, 0, 1)';
      rasterCtx.fillRect(-hw - 1.5, -hh - 1.5, p.w + 3, p.h + 3);
      rasterCtx.fillStyle = 'rgb(165, 222, 245)'; // Bright cyber-cyan ASCII hover deck
      rasterCtx.fillRect(-hw + 1, -hh + 1, p.w - 2, p.h - 2);
      rasterCtx.restore();
    }

    // 4b. Boss Mode: Enemy Interceptor Shells (fiery crimson-orange ASCII orbs!)
    for (const sh of enemyShells) {
      rasterCtx.fillStyle = 'rgb(255, 72, 96)';
      rasterCtx.beginPath();
      rasterCtx.arc(sh.body.position.x, sh.body.position.y, sh.radius + 2.5, 0, Math.PI * 2);
      rasterCtx.fill();
    }

    // 5. Loaded Stone & Active Flying Stones
    if (loadedStone) {
      drawRasterBall(loadedStone.x, loadedStone.y, loadedStone.radius, 1);
    }

    const nowRaster = performance.now();
    for (const s of activeStones) {
      let sx = s.body.position.x;
      let sy = s.body.position.y;
      let sr = s.radius;
      let sa = s.alpha;
      if (s.submerging) {
        const t = Math.min(1, (nowRaster - s.submerging.startTime) / s.submerging.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        sx = s.submerging.startX + (s.submerging.targetX - s.submerging.startX) * ease;
        sy = s.submerging.startY + (s.submerging.targetY - s.submerging.startY) * ease;
        sr = Math.max(2, s.radius * (1 - ease * 0.72));
        sa = Math.max(0.1, 1 - ease * 0.65);
      }
      drawRasterBall(sx, sy, sr, Math.max(0, sa));
    }

    rasterCtx.restore();
  }

  /* -----------------------------------------------------------------------
     STEP 2 OF RENDER PIPELINE: RENDER LOCKED ASCII CHARACTER MATRIX
     Every character sits at its fixed (col * cellW, row * cellH) slot and
     morphs dynamically in place as physics bodies pass through!
     ----------------------------------------------------------------------- */
  /* -----------------------------------------------------------------------
     THE GRID, DRAWN FOUR WAYS
     Every cell is worked out once (what is here, what colour, how much ink),
     then drawn as a character, a pixel, a halftone dot or a hatch stroke.
     Switching style wipes down the grid from the top.
     ----------------------------------------------------------------------- */
  const COLORS = { bg: '#0F0F0E', lime: ACC };
  let renderMode = FOOTER_CONFIG.mode || 'ascii';
  let prevMode = renderMode;
  let modeSwitchAt = 0;
  const MODE_WIPE_MS = 560;
  const TAU = Math.PI * 2;
  const batches = new Map();
  let lastFill = '';
  let hw = 3;
  let hh = 5;
  let dotMax = 3;

  function emit(mode, ch, color, w, px, py, alpha) {
    if (mode === 'ascii') {
      if (alpha < 1) ctx.globalAlpha = alpha;
      if (color !== lastFill) {
        ctx.fillStyle = color;
        lastFill = color;
      }
      ctx.fillText(ch, mirror ? width - px : px, py);
      if (alpha < 1) ctx.globalAlpha = 1;
      return;
    }
    if (mirror) px = width - px;
    const a = alpha < 1 ? Math.round(alpha * 10) / 10 : 1;
    const key = mode + color + a;
    let b = batches.get(key);
    if (!b) {
      b = { mode, color, alpha: a, path: new Path2D() };
      batches.set(key, b);
    }
    const p = b.path;
    if (mode === 'pixel') {
      // little lit squares with a hairline gap, like an LED board
      p.rect(px - hw + 0.6, py - hh + 0.6, hw * 2 - 1.2, hh * 2 - 1.2);
    } else if (mode === 'halftone') {
      const rad = Math.max(0.7, dotMax * Math.sqrt(w));
      p.moveTo(px + rad, py);
      p.arc(px, py, rad, 0, TAU);
    } else {
      // engraving: one stroke for light, cross-hatch for dense, three for solid
      if (w < 0.22) {
        p.moveTo(px - hw * 0.5, py + hh * 0.5);
        p.lineTo(px + hw * 0.5, py - hh * 0.5);
        return;
      }
      p.moveTo(px - hw, py + hh);
      p.lineTo(px + hw, py - hh);
      if (w > 0.45) {
        p.moveTo(px - hw, py - hh);
        p.lineTo(px + hw, py + hh);
      }
      if (w > 0.8) {
        p.moveTo(px - hw, py);
        p.lineTo(px + hw, py);
      }
    }
  }

  function flush() {
    for (const b of batches.values()) {
      ctx.globalAlpha = b.alpha;
      if (b.mode === 'hatch') {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 1;
        ctx.stroke(b.path);
      } else {
        ctx.fillStyle = b.color;
        ctx.fill(b.path);
      }
    }
    ctx.globalAlpha = 1;
    batches.clear();
    lastFill = '';
  }

  function renderFixedAsciiMatrix(now) {
    const imgData = rasterCtx.getImageData(0, 0, cols, rows).data;
    const timeStep = Math.floor(now / 110);
    const wavePhase = now * 0.0014;
    hw = cellW / 2;
    hh = cellH / 2;
    dotMax = Math.min(cellW, cellH) * 0.62;
    lastFill = '';

    // a style switch wipes down from the top
    let cutRow = rows + 1;
    if (modeSwitchAt) {
      const k = Math.min(1, (now - modeSwitchAt) / MODE_WIPE_MS);
      if (k >= 1) modeSwitchAt = 0;
      else cutRow = Math.floor((1 - Math.pow(1 - k, 3)) * (rows + 1));
    }

    // shockwave rings and sparks claim cells first
    particleCellMap.clear();
    const ringGlyphs = ['*', '+', 'o', '@', '(', ')'];
    for (const sw of shockwaves) {
      const steps = Math.max(18, Math.floor((TAU * sw.radius) / cellW));
      for (let i = 0; i < steps; i++) {
        const ang = (TAU * i) / steps;
        const wc = Math.floor((sw.x + Math.cos(ang) * sw.radius) / cellW);
        const wr = Math.floor((sw.y + Math.sin(ang) * sw.radius) / cellH);
        if (wc >= 0 && wc < cols && wr >= 0 && wr < rows) {
          particleCellMap.set(wr * cols + wc, {
            char: ringGlyphs[(i + timeStep) % ringGlyphs.length],
            color: sw.color,
            alpha: sw.alpha
          });
        }
      }
    }
    for (const p of particles) {
      const pc = Math.floor(p.x / cellW);
      const pr = Math.floor(p.y / cellH);
      if (pc >= 0 && pc < cols && pr >= 0 && pr < rows) particleCellMap.set(pr * cols + pc, p);
    }

    const fontSize = width < 560 ? 8.5 : 9.6;
    ctx.font = `bold ${fontSize}px ${MONO_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let r = 0; r < rows; r++) {
      const m = r < cutRow ? renderMode : prevMode;
      const py = r * cellH + cellH * 0.5;
      const rowOffset = r * cols;

      for (let c = 0; c < cols; c++) {
        const cellIdx = rowOffset + c;
        const px = c * cellW + cellW * 0.5;

        const spark = particleCellMap.get(cellIdx);
        if (spark) {
          emit(m, spark.char, spark.color, 0.85, px, py, Math.max(0.15, Math.min(1, spark.alpha)));
          continue;
        }

        const pIdx = cellIdx * 4;
        const R = imgData[pIdx];
        const G = imgData[pIdx + 1];
        const B = imgData[pIdx + 2];
        const A = imgData[pIdx + 3];

        if (A > 28) {
          // the dark seam between touching blocks stays empty
          if (R < 28 && G < 28 && B < 28) continue;

          const coverage = A / 255;
          const luma = (0.299 * R + 0.587 * G + 0.114 * B) / 255;
          const density = Math.min(0.999, coverage * (0.4 + 0.6 * luma));
          const cellHash = ((c * 17 + r * 31) ^ (c >> 1)) & 3;
          const w = Math.min(1, 0.25 + coverage * 0.8);

          let ch = '#';
          let color = '#F4F4F1';

          if (R > 240 && G < 100 && B < 120) {
            // the enemy cannon's shells
            ch = coverage > 0.72 ? '@' : (coverage > 0.45 ? '*' : '+');
            color = coverage > 0.72 ? '#FB7185' : '#F43F5E';
          } else if (R > 240 && G > 218 && B > 140) {
            // the stone in flight
            if (R > 250 && G > 250 && B > 240 && coverage > 0.8) {
              ch = '@';
              color = '#FFFFFF';
            } else if (coverage > 0.68) {
              ch = cellHash === 0 ? '@' : 'O';
              color = ACC2;
            } else {
              ch = coverage > 0.42 ? '*' : '.';
              color = COLORS.lime;
            }
          } else if (R > 230 && G > 140 && B < 45) {
            // the rubber band
            const idx = Math.min(RAMP_BAND.length - 1, Math.floor(density * RAMP_BAND.length));
            ch = RAMP_BAND[(idx + (timeStep & 1)) % RAMP_BAND.length];
            color = coverage > 0.65 ? COLORS.lime : '#8FB320';
          } else if (R > 155 && G < 130 && B < 55) {
            // the slingshot's wooden Y
            const idx = Math.min(RAMP_SLING.length - 1, Math.floor(density * RAMP_SLING.length));
            ch = RAMP_SLING[idx];
            color = coverage > 0.75 ? '#A1683A' : '#6B4423';
          } else if (R > 180 && G > 130 && B < 130) {
            // wooden planks
            const isRim = R > 218;
            const idx = Math.min(RAMP_WOOD.length - 1, Math.floor(density * RAMP_WOOD.length));
            ch = isRim ? (cellHash === 0 ? '+' : '=') : RAMP_WOOD[idx];
            color = isRim ? '#E3C38F' : '#A88A5E';
          } else if (B > 238 && G > 212 && R < 180) {
            // the floating platforms of the bonus round
            ch = coverage > 0.72 ? '=' : (cellHash === 0 ? '[' : ']');
            color = coverage > 0.72 ? '#38BDF8' : '#0284C7';
          } else if (B > R + 18 && R > 165) {
            // where the stone will fly
            ch = coverage > 0.65 ? 'o' : (coverage > 0.4 ? '•' : '·');
            color = coverage > 0.6 ? '#F4F4F1' : '#85857F';
          } else if (R > 218 && G > 224 && B > 234) {
            // roofs
            const idx = Math.min(RAMP_ROOF.length - 1, Math.floor(density * RAMP_ROOF.length));
            ch = RAMP_ROOF[idx];
            color = '#FBFAF5';
          } else {
            // stone blocks: a bright rim around a darker core
            const isRim = luma > 0.76 && coverage > 0.7;
            const idx = Math.min(RAMP_STONE.length - 1, Math.floor(density * RAMP_STONE.length));
            ch = isRim ? (cellHash === 0 ? '#' : (cellHash === 1 ? '+' : '[')) : RAMP_STONE[idx];
            color = isRim ? '#F4F4F1' : (coverage > 0.6 ? '#BCBCB6' : '#8A8A84');
          }

          emit(m, ch, color, w, px, py, 1);
          continue;
        }

        // the ground and a slowly moving sky
        if (r >= groundRow) {
          if (r === groundRow) {
            emit(m, BG_GROUND_TOP[(c + (c >> 2)) % BG_GROUND_TOP.length], '#85857F', 0.8, px, py, 1);
          } else if (r === groundRow + 1) {
            const wave = Math.floor(Math.sin(c * 0.25 + wavePhase * 0.6) * 2 + 2);
            emit(m, BG_GROUND_DEEP[(c + wave) % BG_GROUND_DEEP.length], '#3D4030', 0.55, px, py, 1);
          } else {
            emit(m, BG_GROUND_DEEP[(c * 3 + r) % BG_GROUND_DEEP.length], '#2A2D20', 0.4, px, py, 1);
          }
        } else {
          const horizonDist = groundRow - r;
          if (horizonDist <= 5) {
            const waveVal = Math.sin(c * 0.14 - wavePhase + r * 0.7) + Math.cos(c * 0.08 + r * 0.4);
            if (waveVal > -0.15) {
              const idx = Math.abs(Math.floor((waveVal + 2) * 3 + c)) % BG_HORIZON_CHARS.length;
              emit(m, BG_HORIZON_CHARS[idx], horizonDist <= 2 ? '#2A2E1F' : '#1F2217', 0.3, px, py, 1);
            }
          } else {
            const n = Math.sin(c * 0.23 + r * 0.91 + wavePhase * 0.45) * Math.cos(c * 0.11 - r * 0.53);
            if (n > 0.48) {
              const ch = BG_SKY_CHARS[Math.abs(Math.floor(n * 17 + c + r)) % BG_SKY_CHARS.length];
              if (ch !== ' ') emit(m, ch, n > 0.76 ? '#2A2A27' : '#1D1D1B', n > 0.76 ? 0.3 : 0.18, px, py, 1);
            }
          }
        }
      }
    }

    flush();

    // the wipe line
    if (cutRow <= rows) {
      ctx.fillStyle = COLORS.lime;
      ctx.fillRect(0, cutRow * cellH - 1, width, 2);
    }
  }

  /* -----------------------------------------------------------------------
     STEP 3 OF RENDER PIPELINE: FULL-COLOR GLOWING SOCIAL MEDIA BADGES
     ----------------------------------------------------------------------- */
  function drawSocialBadges(now) {
    for (const badge of socialBadges) {
      if (!badge.alive) continue;

      const isImpacting = badge.state === 'impacting';
      const isHovered = !isImpacting && hoveredBadgeId === badge.id;
      const cfg = badge.config;
      const r = badge.radius;

      let x = isImpacting ? badge.impactPos.x : badge.body.position.x;
      let y = isImpacting ? badge.impactPos.y : badge.body.position.y;
      let drawScale = badge.hoverScale;
      let drawAngle = isImpacting ? 0 : badge.body.angle;
      let impactProgress = 0;

      if (isImpacting) {
        impactProgress = Math.min(1, (now - badge.impactStartTime) / FOOTER_CONFIG.physics.impactSwellMs);
        // Angry Birds-style tense swell (1.0x -> 1.58x) + rapid wobble right before popping
        drawScale = 1 + Math.sin(impactProgress * Math.PI * 0.62) * 0.58;
        x += (Math.random() - 0.5) * (4 + impactProgress * 5);
        y += (Math.random() - 0.5) * (4 + impactProgress * 5);
        drawAngle = Math.sin(impactProgress * 28) * 0.16;
      } else {
        const targetScale = isHovered ? 1.1 : 1.0;
        badge.hoverScale += (targetScale - badge.hoverScale) * 0.22;
        drawScale = badge.hoverScale;
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(drawScale, drawScale);
      ctx.rotate(drawAngle);

      // Vibrant brand-colored outer glow (intensifies dramatically on impact)
      ctx.save();
      ctx.shadowColor = isImpacting ? '#FFFFFF' : cfg.borderColor;
      ctx.shadowBlur = isImpacting ? 34 : (isHovered ? 24 : 14);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = isImpacting && Math.floor(now / 45) % 2 === 0 ? cfg.borderColor : cfg.fillColor;
      ctx.fill();
      ctx.lineWidth = isImpacting ? 3.5 : (isHovered ? 2.8 : 2.2);
      ctx.strokeStyle = isImpacting ? '#FFFFFF' : cfg.borderColor;
      ctx.stroke();
      ctx.restore();

      // Crisp SVG Path2D Brand Icon centered inside badge
      const iconPath = ICON_PATHS[cfg.id];
      if (iconPath) {
        const iconSize = r * 1.12;
        const scaleFactor = iconSize / 24;
        ctx.save();
        if (mirror) ctx.scale(-1, 1);
        ctx.translate(-iconSize / 2, -iconSize / 2);
        ctx.scale(scaleFactor, scaleFactor);
        ctx.fillStyle = cfg.iconColor;
        ctx.fill(iconPath);
        ctx.restore();
      }

      ctx.restore();

      // Subtle hover cursor-label only when directly hovering with mouse
      if (isHovered) {
        ctx.save();
        if (mirror) {
          ctx.translate(width, 0);
          ctx.scale(-1, 1);
        }
        const x = mirror ? width - badge.body.position.x : badge.body.position.x;
        ctx.font = `bold 10px ${MONO_FONT}`;
        const label = `${cfg.label} ↗`;
        const textW = ctx.measureText(label).width + 12;
        const pillX = Math.max(8, Math.min(width - textW - 8, x - textW / 2));
        const pillY = Math.max(16, y - r * drawScale - 24);

        ctx.fillStyle = 'rgba(15, 15, 14, 0.94)';
        ctx.strokeStyle = cfg.borderColor;
        ctx.lineWidth = 1;
        ctx.fillRect(pillX, pillY, textW, 18);
        ctx.strokeRect(pillX, pillY, textW, 18);

        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, pillX + textW / 2, pillY + 9.5);
        ctx.restore();
      }
    }

    // Render Boss Mode: Animated Enemy Critter Targets
    for (const e of enemyChars) {
      if (!e.alive) continue;
      const isImpacting = e.state === 'impacting';
      let ex = isImpacting ? e.impactPos.x : e.body.position.x;
      let ey = isImpacting ? e.impactPos.y : e.body.position.y;
      let drawScale = 1;
      let drawAngle = isImpacting ? 0 : e.body.angle;

      if (isImpacting) {
        const prog = Math.min(1, (now - e.impactStartTime) / 280);
        drawScale = 1 + Math.sin(prog * Math.PI * 0.62) * 0.56;
        ex += (Math.random() - 0.5) * (4 + prog * 5);
        ey += (Math.random() - 0.5) * (4 + prog * 5);
        drawAngle = Math.sin(prog * 28) * 0.18;
      }

      ctx.save();
      ctx.translate(ex, ey);
      ctx.scale(drawScale, drawScale);
      ctx.rotate(drawAngle);

      // Glowing cyber-critter orb body
      ctx.save();
      ctx.shadowColor = isImpacting ? '#FFFFFF' : e.color;
      ctx.shadowBlur = isImpacting ? 32 : 16;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
      ctx.fillStyle = isImpacting && Math.floor(now / 45) % 2 === 0 ? e.color : e.coreColor;
      ctx.fill();
      ctx.lineWidth = isImpacting ? 3.2 : 2.2;
      ctx.strokeStyle = isImpacting ? '#FFFFFF' : e.color;
      ctx.stroke();
      ctx.restore();

      // Little cyber horns / ears
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.moveTo(-e.radius * 0.65, -e.radius * 0.55);
      ctx.lineTo(-e.radius * 0.95, -e.radius * 1.12);
      ctx.lineTo(-e.radius * 0.25, -e.radius * 0.82);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(e.radius * 0.65, -e.radius * 0.55);
      ctx.lineTo(e.radius * 0.95, -e.radius * 1.12);
      ctx.lineTo(e.radius * 0.25, -e.radius * 0.82);
      ctx.closePath();
      ctx.fill();

      // Expressive blinking angry eyes looking left toward the player
      const blink = Math.sin(now * 0.003 + e.blinkPhase) > 0.96;
      ctx.fillStyle = '#FFFFFF';
      if (blink && !isImpacting) {
        ctx.fillRect(-6, -2, 4, 1.5);
        ctx.fillRect(1, -2, 4, 1.5);
      } else {
        ctx.beginPath();
        ctx.arc(-4.5, -2, 2.5, 0, Math.PI * 2);
        ctx.arc(3.5, -2, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(-5.2, -2, 1.1, 0, Math.PI * 2);
        ctx.arc(2.8, -2, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Angry angled brows
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-8, -6.5);
      ctx.lineTo(-2, -4.2);
      ctx.moveTo(7, -6.5);
      ctx.lineTo(1, -4.2);
      ctx.stroke();

      ctx.restore();
    }

    // Render Boss Mode: Emerging Enemy Defense Cannon (clipped cleanly at ground hatch!)
    if (enemyCannon && enemyCannon.state !== 'destroyed') {
      const c = enemyCannon;
      const isImpacting = c.state === 'impacting';

      // Subtle crimson laser-lock reticle when cannon has computed an intercept!
      if (c.state === 'active' && c.lockPoint && c.chargeGlow > 0.55) {
        ctx.save();
        ctx.strokeStyle = `rgba(244, 63, 94, ${(c.chargeGlow * 0.45).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.lockPoint.x, c.lockPoint.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(c.lockPoint.x, c.lockPoint.y, 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Glowing underground hatch rim on the ground line
      ctx.save();
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 2.4;
      ctx.shadowColor = '#F43F5E';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(c.x - c.radius * 1.35, groundY + 1);
      ctx.lineTo(c.x + c.radius * 1.35, groundY + 1);
      ctx.stroke();
      ctx.restore();

      // Clip cannon strictly above groundY so it visibly rises out of the floor!
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, width, groundY + 2);
      ctx.clip();

      let cx = c.x;
      let cy = c.y;
      let drawScale = 1;
      if (isImpacting) {
        const prog = Math.min(1, (now - c.stateStartTime) / 240);
        drawScale = 1 + Math.sin(prog * Math.PI * 0.65) * 0.45;
        cx += (Math.random() - 0.5) * 6;
        cy += (Math.random() - 0.5) * 6;
      }

      ctx.translate(cx, cy);
      ctx.scale(drawScale, drawScale);

      // Swiveling armored cannon barrel with recoil kickback
      ctx.save();
      ctx.rotate(c.barrelAngle);
      const bLen = c.radius * 1.6 - c.recoil;
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = isImpacting ? '#FFFFFF' : '#F43F5E';
      ctx.lineWidth = 2;
      ctx.fillRect(0, -6.5, bLen, 13);
      ctx.strokeRect(0, -6.5, bLen, 13);
      // Muzzle collar
      ctx.fillStyle = '#F43F5E';
      ctx.fillRect(bLen - 4, -8, 5, 16);

      // Muzzle flash on fire
      if (now < c.muzzleFlashEnd) {
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(bLen + 6, 0, 8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Armored turret dome body
      ctx.save();
      ctx.shadowColor = isImpacting ? '#FFFFFF' : '#F43F5E';
      ctx.shadowBlur = isImpacting ? 28 : (10 + c.chargeGlow * 14);
      ctx.beginPath();
      ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
      ctx.fillStyle = isImpacting && Math.floor(now / 40) % 2 === 0 ? '#F43F5E' : '#111118';
      ctx.fill();
      ctx.lineWidth = isImpacting ? 3.2 : 2.4;
      ctx.strokeStyle = isImpacting ? '#FFFFFF' : '#F43F5E';
      ctx.stroke();
      ctx.restore();

      // Glowing sensor core eye (brightens as cannon reloads & locks onto incoming stone)
      ctx.beginPath();
      ctx.arc(0, 0, 5.5 + c.chargeGlow * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = c.chargeGlow > 0.85 ? '#FDE68A' : '#F43F5E';
      ctx.fill();

      ctx.restore();
    }

    // Render Vertically Stacked Top-Left Utility Targets (Reset & Sound) with full burst animations
    // they live in screen space, so undo the mirror while drawing them
    if (mirror) {
      ctx.save();
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    for (const u of utilityTargets) {
      if (u.state === 'burst') continue;

      const isImpacting = u.state === 'impacting';
      const isRespawning = u.state === 'respawning';
      const isHovered = u.state === 'idle' && hoveredUtilityId === u.id;

      let ux = u.x;
      let uy = u.y;
      let drawScale = u.hoverScale;

      if (isImpacting) {
        const prog = Math.min(1, (now - u.impactStartTime) / 280);
        drawScale = 1 + Math.sin(prog * Math.PI * 0.62) * 0.55;
        ux += (Math.random() - 0.5) * (4 + prog * 5);
        uy += (Math.random() - 0.5) * (4 + prog * 5);
        if (u.id === 'reset') u.spinAngle += 0.34;
      } else if (isRespawning) {
        const prog = Math.min(1, (now - u.respawnStartTime) / 260);
        // Spring overshoot pop-in
        drawScale = prog < 0.7 ? (prog / 0.7) * 1.15 : 1.15 - ((prog - 0.7) / 0.3) * 0.15;
      } else {
        const targetScale = isHovered ? 1.14 : 1.0;
        u.hoverScale += (targetScale - u.hoverScale) * 0.22;
        drawScale = u.hoverScale;
        if (u.id === 'reset') {
          u.spinAngle += ((isHovered ? 0.55 : 0) - u.spinAngle) * 0.14;
        }
      }

      const activeAccent = u.id === 'sfx'
        ? (sfxEnabled ? ACC : '#85857F')
        : u.borderColor;

      ctx.save();
      ctx.translate(ux, uy);
      ctx.scale(drawScale, drawScale);

      // Glowing circular border matching social badges
      ctx.save();
      ctx.shadowColor = isImpacting ? '#FFFFFF' : activeAccent;
      ctx.shadowBlur = isImpacting ? 30 : (isHovered ? 20 : 10);
      ctx.beginPath();
      ctx.arc(0, 0, u.radius, 0, Math.PI * 2);
      ctx.fillStyle = isImpacting && Math.floor(now / 45) % 2 === 0
        ? activeAccent
        : 'rgba(29, 29, 27, 0.94)';
      ctx.fill();
      ctx.lineWidth = isImpacting ? 3.2 : (isHovered ? 2.4 : 1.8);
      ctx.strokeStyle = isImpacting ? '#FFFFFF' : activeAccent;
      ctx.stroke();
      ctx.restore();

      if (u.id === 'reset') {
        // Crisp circular reset arrow icon (↻)
        ctx.rotate(u.spinAngle);
        const ar = u.radius * 0.46;
        ctx.strokeStyle = isHovered || isImpacting ? '#FFFFFF' : '#F4F4F1';
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, ar, -Math.PI * 0.72, Math.PI * 0.82);
        ctx.stroke();

        const tipAngle = -Math.PI * 0.72;
        const tx = Math.cos(tipAngle) * ar;
        const ty = Math.sin(tipAngle) * ar;
        ctx.beginPath();
        ctx.moveTo(tx - 1, ty - 4.5);
        ctx.lineTo(tx, ty + 0.5);
        ctx.lineTo(tx + 5, ty - 0.5);
        ctx.stroke();
      } else if (u.id === 'sfx') {
        // Crisp Speaker ON / OFF icon
        const sc = u.radius / 18;
        ctx.scale(sc, sc);
        ctx.strokeStyle = isImpacting ? '#FFFFFF' : (sfxEnabled ? '#FFFFFF' : '#A8A8A2');
        ctx.fillStyle = isImpacting ? '#FFFFFF' : (sfxEnabled ? '#FFFFFF' : '#A8A8A2');
        ctx.lineWidth = 1.9;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Speaker body
        ctx.beginPath();
        ctx.moveTo(-7, -3);
        ctx.lineTo(-3.5, -3);
        ctx.lineTo(1, -6.5);
        ctx.lineTo(1, 6.5);
        ctx.lineTo(-3.5, 3);
        ctx.lineTo(-7, 3);
        ctx.closePath();
        ctx.fill();

        if (sfxEnabled) {
          // Sound waves
          ctx.strokeStyle = isImpacting ? '#FFFFFF' : ACC;
          ctx.beginPath();
          ctx.arc(2, 0, 3.6, -Math.PI * 0.35, Math.PI * 0.35);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(2, 0, 6.6, -Math.PI * 0.38, Math.PI * 0.38);
          ctx.stroke();
        } else {
          // Muted X
          ctx.strokeStyle = '#F87171';
          ctx.beginPath();
          ctx.moveTo(4, -3.5);
          ctx.lineTo(9, 3.5);
          ctx.moveTo(9, -3.5);
          ctx.lineTo(4, 3.5);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
    if (mirror) ctx.restore();

    // Subtle pulsing grab ring around the stone during the idle Angry Birds pull-back hint
    if (!hasUserDragged && !isDragging && loadedStone && idleHintPullRatio > 0.05) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(
        loadedStone.x,
        loadedStone.y,
        loadedStone.radius + 5 + idleHintPullRatio * 5,
        0,
        Math.PI * 2
      );
      ctx.strokeStyle = `rgba(${ACC_RGB}, ${(idleHintPullRatio * 0.55).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.restore();
    }
  }

  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 0.22;
      p.vx *= 0.985;
      p.x += p.vx;
      p.y += p.vy;

      if (p.y > groundY - 4) {
        p.y = groundY - 4;
        p.vy *= -0.45;
        p.vx *= 0.8;
      }

      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
      }
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * 0.16 + 1.4;
      sw.alpha -= 0.045;
      if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) {
        shockwaves.splice(i, 1);
      }
    }

    for (let i = floatingLabels.length - 1; i >= 0; i--) {
      const fl = floatingLabels[i];
      fl.y += fl.vy;
      fl.alpha -= 0.013;
      if (fl.alpha <= 0) {
        floatingLabels.splice(i, 1);
      }
    }
  }

  function updateActiveStones() {
    for (let i = activeStones.length - 1; i >= 0; i--) {
      const s = activeStones[i];
      if (s.submerging) continue;
      if (s.body.position.x > width + 80 || s.body.position.x < -80 || s.body.position.y > height + 80) {
        s.fading = true;
      }
      if (s.fading) {
        s.alpha -= 0.04;
        if (s.alpha <= 0) {
          World.remove(world, s.body);
          activeStones.splice(i, 1);
        }
      }
    }
  }

  /* -----------------------------------------------------------------------
     MAIN ANIMATION LOOP
     ----------------------------------------------------------------------- */
  function tick(now) {
    const rawDt = Math.min(48, now - lastFrameTime);
    lastFrameTime = now;
    accumulator += rawDt;

    while (accumulator >= FIXED_DT) {
      Engine.update(engine, FIXED_DT);
      accumulator -= FIXED_DT;
    }

    // Angry Birds-style visual-only idle hint: gently stretch the stone back & return it until user drags
    if (!hasUserDragged && !isDragging && loadedStone) {
      const cycle = ((now - buildTimestamp) % 3200) / 3200;
      let pull = 0;
      if (cycle >= 0.2 && cycle < 0.58) {
        // Smooth pull back
        const u = (cycle - 0.2) / 0.38;
        pull = Math.sin(u * Math.PI * 0.5);
      } else if (cycle >= 0.58 && cycle < 0.7) {
        // Brief hold at stretched position
        pull = 1;
      } else if (cycle >= 0.7 && cycle < 0.92) {
        // Smooth elastic return back into slingshot pouch
        const u = (cycle - 0.7) / 0.22;
        pull = Math.cos(u * Math.PI * 0.5);
      }
      idleHintPullRatio = pull;
      const hintDx = -Math.min(36, effectiveMaxPull * 0.42) * pull;
      const hintDy = Math.min(18, effectiveMaxPull * 0.22) * pull;
      loadedStone.x = slingAnchor.x + hintDx;
      loadedStone.y = slingAnchor.y + hintDy;
    } else {
      idleHintPullRatio = 0;
    }

    updateActiveStones();
    updateEnemyCannonAndShells(now);
    updateParticles();

    // 1. Rasterize all physics bodies into the hidden cell-resolution buffer
    rasterizeSceneToGridBuffer();

    // 2. Render the locked ASCII matrix + vibrant social badges onto Retina canvas
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, width, height);

    // Micro Screen-Shake (4px jitter for 200ms)
    if (now < shakeEndTime) {
      const ox = (Math.random() - 0.5) * 8;
      const oy = (Math.random() - 0.5) * 8;
      ctx.translate(ox, oy);
    }

    renderFixedAsciiMatrix(now);
    // the matrix mirrors per glyph (text stays readable); the rest flips whole
    if (mirror) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    drawSocialBadges(now);

    ctx.restore();
    rafId = visible && !destroyed ? requestAnimationFrame(tick) : null;
  }

  let visible = false;
  let destroyed = false;
  const startLoop = () => {
    if (rafId || destroyed) return;
    lastFrameTime = performance.now();
    accumulator = 0;
    rafId = requestAnimationFrame(tick);
  };
  const stopLoop = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  };

  rebuildScene();

  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) startLoop();
    else stopLoop();
  }, { rootMargin: '160px 0px' });
  io.observe(root);

  // rebuild only when the width changes (phones change height while scrolling)
  let lastWidth = Math.round(root.getBoundingClientRect().width);
  const ro = new ResizeObserver(() => {
    const w = Math.round(root.getBoundingClientRect().width);
    if (w === lastWidth) return;
    lastWidth = w;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(rebuildScene, 140);
  });
  ro.observe(root);

  return {
    setMode(mode) {
      if (mode === renderMode) return;
      prevMode = renderMode;
      renderMode = mode;
      modeSwitchAt = performance.now();
      if (sfxEnabled && audioCtx) playTone(520, 880, 0.08, 'triangle', 0.04);
    },
    destroy() {
      destroyed = true;
      stopLoop();
      io.disconnect();
      ro.disconnect();
      listeners.abort();
      clearTimeout(resizeTimer);
      clearTimeout(toastTimer);
      clearWorld();
      Engine.clear(engine);
      if (audioCtx) audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };
}
