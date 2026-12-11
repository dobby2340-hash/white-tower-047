// Hybrid HiDPI Canvas 2D Painted Artwork + Nano Banana 3 Pixel-Registered State-Diff Patch Renderer
// Uses soft-feathered offscreen alpha compositing to swap individual taken/opened objects seamlessly
// without any smears, pole-cutting, or seams, layered with live 60FPS lighting & atmospheric FX.

import { getSceneHotspots } from './hotspots.js';

export const LOGICAL_W = 540;
export const LOGICAL_H = 960;

const SCENE_IMAGES = {
  r01: 'assets/scenes/r01_ward307.webp',
  r01_after: 'assets/scenes/r01_ward307_after.webp',
  r01_transom: 'assets/scenes/r01_transom.webp',
  r01_transom_after: 'assets/scenes/r01_transom_after.webp',
  r02: 'assets/scenes/r02_corridor.webp',
  r02_locker: 'assets/scenes/r02_locker.webp',
  r03: 'assets/scenes/r03_ward308.webp',
  r03_after: 'assets/scenes/r03_ward308_after.webp',
  r03_drawer: 'assets/scenes/r03_drawer_full.webp',
  r03_drawer_empty: 'assets/scenes/r03_drawer_empty.webp',
  r04: 'assets/scenes/r04_nurse_station.webp',
  r04_after: 'assets/scenes/r04_nurse_station_after.webp',
  r04_drawer: 'assets/scenes/r04_drawer_full.webp',
  r04_drawer_empty: 'assets/scenes/r04_drawer_empty.webp',
  // Act 2 Assets
  r05: 'assets/scenes/r05_lobby2f.webp',
  r06: 'assets/scenes/r06_pharmacy.webp',
  r06_after: 'assets/scenes/r06_pharmacy_after.webp',
  r06_cabinet: 'assets/scenes/r06_cabinet_full.webp',
  r06_cabinet_empty: 'assets/scenes/r06_cabinet_empty.webp',
  r08: 'assets/scenes/r08_xray.webp',
  r08_after: 'assets/scenes/r08_xray_after.webp',
  r08_archive: 'assets/scenes/r08_archive_full.webp',
  r08_archive_empty: 'assets/scenes/r08_archive_empty.webp',
  r09: 'assets/scenes/r09_power.webp',
  r07: 'assets/scenes/r07_lab.webp',
  r07_after: 'assets/scenes/r07_lab_after.webp',
  r07_fridge_view: 'assets/scenes/r07_fridge_full.webp',
  r07_fridge_empty: 'assets/scenes/r07_fridge_empty.webp',
  // Act 3 Assets
  r10_hall: 'assets/scenes/r10_hall.webp',
  r10_hall_after: 'assets/scenes/r10_hall_after.webp',
  r10_hall_guard_grab: 'assets/scenes/r10_hall_guard_grab.webp',
  r10_hall_guard_drink: 'assets/scenes/r10_hall_guard_drink.webp',
  r10_hall_guard_collapse: 'assets/scenes/r10_hall_guard_collapse.webp',
  r10_lift_plate: 'assets/scenes/r10_lift_plate.webp',
  r10: 'assets/scenes/r10_security.webp',
  r10_after: 'assets/scenes/r10_security_after.webp',
  r11: 'assets/scenes/r11_director.webp',
  r11_after: 'assets/scenes/r11_director_after.webp',
  r11_safe: 'assets/scenes/r11_safe_full.webp',
  r11_safe_empty: 'assets/scenes/r11_safe_empty.webp',
  r11_painting_view: 'assets/scenes/r11_painting_normal.webp',
  r11_painting_red: 'assets/scenes/r11_painting_red.webp',
  r11_desk_view: 'assets/scenes/r11_desk_closeup.webp',
  // Act 4 Assets
  r12: 'assets/scenes/r12_b1_tunnel.webp',
  r12_after: 'assets/scenes/r12_b1_tunnel_after.webp',
  r13: 'assets/scenes/r13_operating_room.webp',
  r13_red: 'assets/scenes/r13_operating_room_red.webp',
  r13_unlocked: 'assets/scenes/r13_operating_room_unlocked.webp',
  r13_cryo: 'assets/scenes/r13_cryo_closeup.webp',
  r13_cryo_empty: 'assets/scenes/r13_cryo_closeup_empty.webp',
  r14: 'assets/scenes/r14_dock.webp',
  r14_open: 'assets/scenes/r14_dock_open.webp'
};

// Backlit atmospheric dust motes
const DUST = Array.from({ length: 30 }, (_, i) => ({
  x: ((i * 73) % 480) + 30,
  y: ((i * 131) % 680) + 140,
  r: 0.7 + (i % 4) * 0.45,
  vx: 0.08 + (i % 5) * 0.035,
  vy: -0.05 - (i % 3) * 0.04,
  phase: i * 0.9
}));

// Act asset manifests for full-act preloading (smooth 0ms room switching!)
export const ACT_ASSETS = {
  act1: [
    'r01', 'r01_after', 'r01_transom', 'r01_transom_after',
    'r02', 'r02_locker', 'r03', 'r03_after', 'r03_drawer', 'r03_drawer_empty',
    'r04', 'r04_after', 'r04_drawer', 'r04_drawer_empty'
  ],
  act2: [
    'r05', 'r06', 'r06_after', 'r06_cabinet', 'r06_cabinet_empty',
    'r08', 'r08_after', 'r08_archive', 'r08_archive_empty',
    'r09', 'r07', 'r07_after', 'r07_fridge_view', 'r07_fridge_empty'
  ],
  act3: [
    'r10_hall', 'r10_hall_after', 'r10_hall_guard_grab', 'r10_hall_guard_drink', 'r10_hall_guard_collapse',
    'r10_lift_plate', 'r10', 'r10_after',
    'r11', 'r11_after', 'r11_safe', 'r11_safe_empty',
    'r11_painting_view', 'r11_painting_red', 'r11_desk_view'
  ],
  act4: [
    'r12', 'r12_after', 'r13', 'r13_red', 'r13_unlocked',
    'r13_cryo', 'r13_cryo_empty', 'r14', 'r14_open'
  ]
};

// Priority prefetch groups: loads current room + its state layers + immediate neighbors cleanly
const SCENE_PREFETCH = {
  r01: ['r01', 'r01_after', 'r01_transom', 'r01_transom_after', 'r02'],
  r01_transom: ['r01_transom', 'r01_transom_after', 'r01'],
  r02: ['r02', 'r02_locker', 'r03', 'r04', 'r01', 'r05'],
  r02_locker: ['r02_locker', 'r02'],
  r03: ['r03', 'r03_after', 'r03_drawer', 'r03_drawer_empty', 'r02'],
  r03_drawer: ['r03_drawer', 'r03_drawer_empty', 'r03'],
  r04: ['r04', 'r04_after', 'r04_drawer', 'r04_drawer_empty', 'r02'],
  r04_drawer: ['r04_drawer', 'r04_drawer_empty', 'r04'],
  r05: ['r05', 'r06', 'r08', 'r09', 'r07', 'r10_hall'],
  r06: ['r06', 'r06_after', 'r06_cabinet', 'r06_cabinet_empty', 'r05'],
  r06_cabinet: ['r06_cabinet', 'r06_cabinet_empty', 'r06'],
  r08: ['r08', 'r08_after', 'r08_archive', 'r08_archive_empty', 'r05'],
  r08_archive: ['r08_archive', 'r08_archive_empty', 'r08'],
  r09: ['r09', 'r05'],
  r07: ['r07', 'r07_after', 'r07_fridge_view', 'r07_fridge_empty', 'r05'],
  r07_fridge_view: ['r07_fridge_view', 'r07_fridge_empty', 'r07'],
  r10_hall: ['r10_hall', 'r10_hall_after', 'r10_hall_guard_grab', 'r10_hall_guard_drink', 'r10_hall_guard_collapse', 'r10_lift_plate', 'r10', 'r11'],
  r10_lift_plate: ['r10_lift_plate', 'r10_hall', 'r12'],
  r10: ['r10', 'r10_after', 'r10_hall'],
  r11: ['r11', 'r11_after', 'r11_safe', 'r11_safe_empty', 'r11_painting_view', 'r11_desk_view'],
  r11_safe: ['r11_safe', 'r11_safe_empty', 'r11'],
  r11_painting_view: ['r11_painting_view', 'r11_painting_red', 'r11'],
  r11_desk_view: ['r11_desk_view', 'r11'],
  r12: ['r12', 'r12_after', 'r13', 'r10_hall'],
  r13: ['r13', 'r13_red', 'r13_unlocked', 'r13_cryo', 'r13_cryo_empty', 'r14', 'r12'],
  r13_cryo: ['r13_cryo', 'r13_cryo_empty', 'r13'],
  r14: ['r14', 'r14_open', 'r13']
};

export class SceneRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.hoveredSpotId = null;
    this.pulseUntil = 0;
    this.ripples = [];
    this.lockerPassStart = 0;
    this.guardStageStart = 0;
    this.guardPrevImgKey = null;
    this.guardShakeUntil = 0;
    this.filterAnimStart = 0;
    this.viewTransform = { scale: 1, offsetX: 0, offsetY: 0, cssW: 390, cssH: 844, dpr: 1 };
    this.images = {};
    this._imageState = {};
    this._lastAttempt = {};
    this._prefetchedScenes = new Set();
    this._scratch = document.createElement('canvas');
    this._scratchCtx = this._scratch.getContext('2d');
    // Warm up opening room immediately (only ~140 KB WebP!)
    this._ensureImage('r01');
  }

  _ensureImage(key, retryCount = 0) {
    if (!key || !SCENE_IMAGES[key]) return null;
    const existing = this.images[key];
    const st = this._imageState[key];
    if (existing && (st === 'loaded' || (st === 'loading' && retryCount === 0))) {
      return existing;
    }
    const now = Date.now();
    if (retryCount === 0 && st === 'error' && now - (this._lastAttempt[key] || 0) < 4000) {
      return existing;
    }
    this._lastAttempt[key] = now;
    const img = new Image();
    img.decoding = 'async';
    this._imageState[key] = 'loading';
    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) {
        this._imageState[key] = 'loaded';
      } else {
        this._imageState[key] = 'error';
      }
    }, { once: true });
    img.addEventListener('error', () => {
      this._imageState[key] = 'error';
    }, { once: true });
    const base = SCENE_IMAGES[key];
    img.src = retryCount > 0 ? `${base}${base.includes('?') ? '&' : '?'}r=${retryCount}_${Date.now()}` : base;
    this.images[key] = img;
    return img;
  }

  _ensureSceneLoaded(sceneId) {
    this._ensureImage(sceneId);
    if (this._prefetchedScenes.has(sceneId)) return;
    this._prefetchedScenes.add(sceneId);
    const list = SCENE_PREFETCH[sceneId] || [sceneId];
    list.forEach((k) => this._ensureImage(k));
  }

  async _loadImagePromise(key, maxAttempts = 3, perAttemptMs = 22000) {
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const img = this._ensureImage(key, attempt);
      if (!img) return false;
      if (img.complete && img.naturalWidth > 0) {
        this._imageState[key] = 'loaded';
        return true;
      }

      const ok = await new Promise((resolve) => {
        let settled = false;
        const done = (val) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(val);
        };
        const timer = setTimeout(() => {
          this._imageState[key] = 'error';
          done(false);
        }, perAttemptMs);

        img.addEventListener('load', () => {
          const valid = img.naturalWidth > 0;
          this._imageState[key] = valid ? 'loaded' : 'error';
          done(valid);
        }, { once: true });
        img.addEventListener('error', () => {
          this._imageState[key] = 'error';
          done(false);
        }, { once: true });
      });

      if (ok) return true;
      // Short backoff before retry
      await new Promise((r) => setTimeout(r, 350));
    }
    return false;
  }

  isActLoaded(actKey) {
    const keys = ACT_ASSETS[actKey] || [];
    return keys.every((k) => {
      const img = this.images[k];
      return img && img.complete && img.naturalWidth > 0;
    });
  }

  async preloadActAssets(actKey, { onProgress } = {}) {
    const keys = ACT_ASSETS[actKey] || [];
    const total = keys.length;
    let completed = 0;
    let entryReady = false;

    const tick = () => {
      completed++;
      if (onProgress) onProgress(completed, total);
    };

    if (onProgress) onProgress(0, total);
    if (total === 0) return { entryReady: true, completed: 0, total: 0 };

    // Step 1: Load the Act's entry room FIRST so it NEVER gets starved on slow mobile links!
    const [entryKey, ...restKeys] = keys;
    entryReady = await this._loadImagePromise(entryKey, 3, 22000);
    tick();

    // Step 2: Load remaining Act scenes with mobile-friendly concurrency = 3
    const queue = [...restKeys];
    const workers = Array.from({ length: Math.min(3, queue.length) }, async () => {
      while (queue.length > 0) {
        const key = queue.shift();
        await this._loadImagePromise(key, 2, 20000);
        tick();
      }
    });

    await Promise.all(workers);
    return { entryReady, completed, total };
  }

  prefetchActInBackground(actKey) {
    const keys = ACT_ASSETS[actKey] || [];
    if (keys.length === 0 || this.isActLoaded(actKey)) return;
    setTimeout(async () => {
      for (const k of keys) {
        await this._loadImagePromise(k, 1, 20000);
      }
    }, 2200);
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.max(1, Math.round(rect.width * dpr));
    const ph = Math.max(1, Math.round(rect.height * dpr));
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    const scale = Math.max(rect.width / LOGICAL_W, rect.height / LOGICAL_H);
    const offsetX = (rect.width - LOGICAL_W * scale) / 2;
    // Bias vertical crop upward (0.68) on shorter mobile browser viewports so lower desk/floor hotspots never hide behind the inventory dock!
    const yDiff = rect.height - LOGICAL_H * scale;
    const offsetY = yDiff < 0 ? yDiff * 0.68 : yDiff / 2;
    this.viewTransform = { scale, offsetX, offsetY, cssW: rect.width, cssH: rect.height, dpr };
  }

  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const { scale, offsetX, offsetY } = this.viewTransform;
    return {
      x: (cx - offsetX) / scale,
      y: (cy - offsetY) / scale
    };
  }

  triggerPulse() {
    this.pulseUntil = performance.now() + 1400;
  }

  addRipple(lx, ly, color = '#d6b26f') {
    this.ripples.push({ x: lx, y: ly, start: performance.now(), color });
  }

  startLockerPass() {
    this.lockerPassStart = performance.now();
  }

  triggerGuardCutsceneTransition(prevImgKey, withImpactShake = false) {
    this.guardPrevImgKey = prevImgKey;
    this.guardStageStart = performance.now();
    if (withImpactShake) {
      this.guardShakeUntil = performance.now() + 420;
    }
  }

  triggerRedFilterReveal() {
    this.filterAnimStart = performance.now();
  }

  // Soft-feathered rectangular patch composite from a pixel-registered Nano Banana 3 `_after` layer
  _drawFeatheredPatch(ctx, afterImg, x, y, w, h, feather = 12) {
    if (!afterImg || !afterImg.complete || !afterImg.naturalWidth) return;

    const pw = Math.max(1, Math.ceil(w * 2));
    const ph = Math.max(1, Math.ceil(h * 2));
    if (this._scratch.width !== pw || this._scratch.height !== ph) {
      this._scratch.width = pw;
      this._scratch.height = ph;
    }

    const sctx = this._scratchCtx;
    sctx.save();
    sctx.globalCompositeOperation = 'source-over';
    sctx.clearRect(0, 0, pw, ph);

    const rx = afterImg.naturalWidth / LOGICAL_W;
    const ry = afterImg.naturalHeight / LOGICAL_H;
    sctx.drawImage(afterImg, x * rx, y * ry, w * rx, h * ry, 0, 0, pw, ph);

    // Apply soft feathered edges along all 4 sides via destination-in alpha masking
    const f = Math.min(feather * 2, pw * 0.35, ph * 0.35);
    sctx.globalCompositeOperation = 'destination-in';

    // Horizontal fade mask
    const gx = sctx.createLinearGradient(0, 0, pw, 0);
    gx.addColorStop(0, 'rgba(0,0,0,0)');
    gx.addColorStop(f / pw, 'rgba(0,0,0,1)');
    gx.addColorStop(1 - f / pw, 'rgba(0,0,0,1)');
    gx.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = gx;
    sctx.fillRect(0, 0, pw, ph);

    // Vertical fade mask
    const gy = sctx.createLinearGradient(0, 0, 0, ph);
    gy.addColorStop(0, 'rgba(0,0,0,0)');
    gy.addColorStop(f / ph, 'rgba(0,0,0,1)');
    gy.addColorStop(1 - f / ph, 'rgba(0,0,0,1)');
    gy.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = gy;
    sctx.fillRect(0, 0, pw, ph);
    sctx.restore();

    ctx.drawImage(this._scratch, 0, 0, pw, ph, x, y, w, h);
  }

  // Exact polygon-clipped feathered patch (uses shadowBlur for 100% cross-browser iOS/Android support)
  // Prevents angled adjacent items on shelves from ever clipping each other when looted in any order!
  _drawPolygonPatch(ctx, afterImg, points, feather = 4) {
    if (!afterImg || !afterImg.complete || !afterImg.naturalWidth || !points || points.length < 3) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const [px, py] of points) {
      if (px < minX) minX = px;
      if (py < minY) minY = py;
      if (px > maxX) maxX = px;
      if (py > maxY) maxY = py;
    }
    const pad = Math.ceil(feather * 2 + 2);
    const x = Math.max(0, Math.floor(minX - pad));
    const y = Math.max(0, Math.floor(minY - pad));
    const w = Math.min(LOGICAL_W - x, Math.ceil(maxX - minX + pad * 2));
    const h = Math.min(LOGICAL_H - y, Math.ceil(maxY - minY + pad * 2));
    const pw = Math.max(2, Math.round(w * 2));
    const ph = Math.max(2, Math.round(h * 2));
    if (this._scratch.width !== pw || this._scratch.height !== ph) {
      this._scratch.width = pw;
      this._scratch.height = ph;
    }
    const sctx = this._scratchCtx;
    sctx.save();
    sctx.clearRect(0, 0, pw, ph);

    // 1. Draw soft-feathered polygon silhouette mask
    sctx.fillStyle = '#000';
    sctx.shadowColor = '#000';
    sctx.shadowBlur = feather * 2;
    sctx.beginPath();
    points.forEach(([px, py], i) => {
      const lx = (px - x) * 2;
      const ly = (py - y) * 2;
      if (i === 0) sctx.moveTo(lx, ly);
      else sctx.lineTo(lx, ly);
    });
    sctx.closePath();
    sctx.fill();

    // 2. Composite the empty-state pixels strictly inside the feathered polygon mask
    sctx.shadowBlur = 0;
    sctx.globalCompositeOperation = 'source-in';
    const rx = afterImg.naturalWidth / LOGICAL_W;
    const ry = afterImg.naturalHeight / LOGICAL_H;
    sctx.drawImage(afterImg, x * rx, y * ry, w * rx, h * ry, 0, 0, pw, ph);
    sctx.restore();

    ctx.drawImage(this._scratch, 0, 0, pw, ph, x, y, w, h);
  }

  render(sceneId, state, now) {
    this.resize();
    const ctx = this.ctx;
    const { scale, offsetX, offsetY, dpr } = this.viewTransform;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#04080b';
    ctx.fillRect(0, 0, this.viewTransform.cssW, this.viewTransform.cssH);

    // Subtle organic breathing drift (0.9px) + optional collapse impact micro-shake
    let shakeX = 0;
    let shakeY = 0;
    if (now < this.guardShakeUntil) {
      const decay = (this.guardShakeUntil - now) / 420;
      shakeX = (Math.random() - 0.5) * 10 * decay;
      shakeY = (Math.random() - 0.5) * 10 * decay;
    }
    const breatheX = Math.sin(now * 0.0005) * 0.9 + shakeX;
    const breatheY = Math.cos(now * 0.0004) * 0.8 + shakeY;

    ctx.translate(offsetX + breatheX, offsetY + breatheY);
    ctx.scale(scale, scale);

    // Natural fluorescent flicker curve
    const flickPhase = (now % 7600) / 7600;
    let flicker = 1.0;
    if (
      (flickPhase > 0.21 && flickPhase < 0.222) ||
      (flickPhase > 0.236 && flickPhase < 0.244) ||
      (flickPhase > 0.69 && flickPhase < 0.701)
    ) {
      flicker = 0.62;
    }

    // 1. Base Painted Artwork (smart on-demand + neighbor prefetch for fast web loading)
    this._ensureSceneLoaded(sceneId);
    const img = this.images[sceneId];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, 0, 0, LOGICAL_W, LOGICAL_H);
    } else {
      ctx.fillStyle = '#070c0f';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.fillStyle = 'rgba(201, 162, 94, 0.72)';
      ctx.font = '15px "Songti SC", "STSong", serif';
      ctx.textAlign = 'center';
      ctx.fillText('正在调取现场档案画面……', LOGICAL_W / 2, LOGICAL_H / 2);
    }

    // 2. Pixel-Registered State-Diff Patches & Live 60FPS Lighting FX
    if (sceneId === 'r01') this._fxR01(ctx, state, now);
    else if (sceneId === 'r01_transom') this._fxR01Transom(ctx, state, now);
    else if (sceneId === 'r02') this._fxR02(ctx, state, now);
    else if (sceneId === 'r02_locker') this._fxR02Locker(ctx, state, now);
    else if (sceneId === 'r03') this._fxR03(ctx, state, now);
    else if (sceneId === 'r03_drawer') this._fxR03Drawer(ctx, state);
    else if (sceneId === 'r04') this._fxR04(ctx, state, now);
    else if (sceneId === 'r04_drawer') this._fxR04Drawer(ctx, state);
    else if (sceneId === 'r05') this._fxR05(ctx, state, now);
    else if (sceneId === 'r06') this._fxR06(ctx, state, now);
    else if (sceneId === 'r06_cabinet') this._fxR06Cabinet(ctx, state);
    else if (sceneId === 'r08') this._fxR08(ctx, state, now);
    else if (sceneId === 'r08_archive') this._fxR08Archive(ctx, state);
    else if (sceneId === 'r07') this._fxR07(ctx, state, now);
    else if (sceneId === 'r07_fridge_view') this._fxR07FridgeView(ctx, state, now);
    else if (sceneId === 'r10_hall') this._fxR10Hall(ctx, state, now);
    else if (sceneId === 'r10_lift_plate') this._fxR10LiftPlate(ctx, state, now);
    else if (sceneId === 'r10') this._fxR10(ctx, state, now);
    else if (sceneId === 'r11') this._fxR11(ctx, state, now);
    else if (sceneId === 'r11_painting_view') this._fxR11PaintingView(ctx, state, now);
    else if (sceneId === 'r11_desk_view') this._fxR11DeskView(ctx, state, now);
    else if (sceneId === 'r11_safe') this._fxR11Safe(ctx, state);
    else if (sceneId === 'r12') this._fxR12(ctx, state, now);
    else if (sceneId === 'r13') this._fxR13(ctx, state, now);
    else if (sceneId === 'r13_cryo') this._fxR13Cryo(ctx, state, now);
    else if (sceneId === 'r14') this._fxR14(ctx, state, now);

    // 3. Subtle Fluorescent Room Flicker Dimming
    if (flicker < 1.0 && sceneId !== 'r02_locker') {
      ctx.fillStyle = `rgba(3, 8, 12, ${(1 - flicker) * 0.55})`;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    // 4. Floating Backlit Dust Particles
    this._drawDust(ctx, now, sceneId === 'r02_locker' ? 0.35 : 0.72);

    // 5. Diegetic Clue Glints, Hover/Pulse Viewfinder Reticles & Tap Ripples
    this._drawHotspotFeedback(ctx, sceneId, state, now);
    this._drawRipples(ctx, now);

    ctx.restore();
  }

  // ===== R01: Nano Banana 3 State-Diff Patches (Trash Note / IV Tube / Pillow / Ajar Door) + Live ECG =====
  _fxR01(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r01_after;

    // 1. Taken paper note -> pristine empty steel trash bin from r01_ward307_after.jpg
    if (f.tookNote) {
      this._drawFeatheredPatch(ctx, after, 330, 544, 72, 112, 10);
    }

    // 2. Taken IV tube -> razor-sharp stainless steel IV pole with ZERO tubing from r01_ward307_after.jpg
    if (f.tookIvTube) {
      this._drawFeatheredPatch(ctx, after, 278, 444, 68, 162, 10);
    }

    // 3. Lifted pillow -> tilted pillow state from r01_ward307_after.jpg
    if (f.tookHanger) {
      this._drawFeatheredPatch(ctx, after, 38, 514, 124, 92, 12);
    }

    // 4. Unlocked door -> realistically cracked ajar steel door & corridor light from r01_ward307_after.jpg
    if (f.door307Unlocked) {
      this._drawFeatheredPatch(ctx, after, 372, 342, 148, 386, 12);
    }

    // Live animated green scanline pulse on ECG monitor
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const scanX = 237 + ((now * 0.032) % 36);
    const ecgDot = ctx.createRadialGradient(scanX, 471, 1, scanX, 471, 10);
    ecgDot.addColorStop(0, 'rgba(110, 255, 215, 0.75)');
    ecgDot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ecgDot;
    ctx.beginPath();
    ctx.arc(scanX, 471, 10, 0, Math.PI * 2);
    ctx.fill();

    // Soft pulsing cyan aura on glowing IV bottle
    const ivPulse = 0.2 + 0.07 * Math.sin(now * 0.003);
    const ivG = ctx.createRadialGradient(326, 428, 3, 326, 428, 32);
    ivG.addColorStop(0, `rgba(95, 225, 255, ${ivPulse})`);
    ivG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ivG;
    ctx.beginPath();
    ctx.arc(326, 428, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===== R01_TRANSOM: Full pixel-perfect Nano Banana 3 clean swap when brass key is hooked =====
  _fxR01Transom(ctx, state, now) {
    if (!state.flags.tookKey307) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = 0.24 + 0.18 * Math.sin(now * 0.004);
      const kg = ctx.createRadialGradient(384, 514, 3, 384, 514, 36);
      kg.addColorStop(0, `rgba(255, 220, 120, ${g})`);
      kg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = kg;
      ctx.beginPath();
      ctx.arc(384, 514, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      const after = this.images.r01_transom_after;
      if (after && after.complete && after.naturalWidth > 0) {
        ctx.drawImage(after, 0, 0, LOGICAL_W, LOGICAL_H);
      }
    }
  }

  // ===== R02: Shadowed Orderly behind warm glass, 308 alarm pulse, 2F green unlock LED =====
  _fxR02(ctx, state, now) {
    const f = state.flags;

    if (state.orderlyAt === 'nurse') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(410, 370);
      ctx.lineTo(506, 306);
      ctx.lineTo(506, 562);
      ctx.lineTo(410, 526);
      ctx.closePath();
      ctx.clip();

      const sway = Math.sin(now * 0.0014) * 2.0;
      ctx.translate(476 + sway, 422);

      ctx.fillStyle = 'rgba(7, 10, 13, 0.9)';
      ctx.beginPath();
      ctx.moveTo(-36, 145);
      ctx.lineTo(-32, 62);
      ctx.quadraticCurveTo(-28, 38, -10, 33);
      ctx.lineTo(-7, 22);
      ctx.lineTo(7, 22);
      ctx.lineTo(10, 33);
      ctx.quadraticCurveTo(30, 38, 34, 64);
      ctx.lineTo(38, 145);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(0, 4, 15, 19, -0.05, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 206, 125, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-1, 4, 15, Math.PI * 0.65, Math.PI * 1.38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-31, 60);
      ctx.quadraticCurveTo(-27, 40, -11, 34);
      ctx.stroke();
      ctx.restore();
    }

    if (f.bellTaped) {
      const pulse = 0.45 + 0.55 * Math.sin(now * 0.011);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ag = ctx.createRadialGradient(168, 412, 4, 168, 445, 115);
      ag.addColorStop(0, `rgba(255, 52, 68, ${0.65 * pulse})`);
      ag.addColorStop(0.5, `rgba(255, 40, 56, ${0.22 * pulse})`);
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(168, 445, 115, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (f.stairDoorUnlocked) {
      ctx.fillStyle = '#0c1f1a';
      ctx.beginPath();
      ctx.arc(270, 392, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gLed = ctx.createRadialGradient(270, 392, 2, 270, 392, 72);
      gLed.addColorStop(0, 'rgba(130, 255, 220, 0.95)');
      gLed.addColorStop(0.25, 'rgba(65, 235, 195, 0.55)');
      gLed.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gLed;
      ctx.beginPath();
      ctx.arc(270, 392, 72, 0, Math.PI * 2);
      ctx.fill();

      const floorG = ctx.createRadialGradient(270, 735, 6, 270, 735, 86);
      floorG.addColorStop(0, 'rgba(72, 238, 198, 0.36)');
      floorG.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = floorG;
      ctx.beginPath();
      ctx.arc(270, 735, 86, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#a8ffe6';
      ctx.beginPath();
      ctx.arc(270, 392, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // ===== R02_LOCKER: Passing Orderly & Sweeping Flashlight Behind the 4 Painted Steel Slats =====
  _fxR02Locker(ctx, state, now) {
    if (state.lockerEvent !== 'passing') return;

    const elapsed = (now - this.lockerPassStart) / 4200;
    const p = Math.max(0, Math.min(1, elapsed));
    const ox = -110 + p * 740;
    const bob = Math.abs(Math.sin(p * Math.PI * 10)) * 9;

    ctx.save();
    ctx.beginPath();
    ctx.rect(72, 304, 396, 52);
    ctx.rect(72, 420, 396, 50);
    ctx.rect(72, 534, 396, 50);
    ctx.rect(72, 644, 396, 52);
    ctx.clip();

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const beam = ctx.createLinearGradient(ox + 26, 470 - bob, ox + 320, 440);
    beam.addColorStop(0, 'rgba(255, 240, 175, 0.72)');
    beam.addColorStop(0.55, 'rgba(248, 214, 130, 0.25)');
    beam.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(ox + 24, 466 - bob);
    ctx.lineTo(ox + 340, 290);
    ctx.lineTo(ox + 340, 670);
    ctx.lineTo(ox + 24, 492 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(4, 7, 10, 0.94)';
    ctx.beginPath();
    ctx.ellipse(ox, 338 - bob, 34, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(ox - 74, 720);
    ctx.lineTo(ox - 58, 400 - bob);
    ctx.quadraticCurveTo(ox, 380 - bob, ox + 58, 400 - bob);
    ctx.lineTo(ox + 74, 720);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ===== R03: Nano Banana 3 State-Diff Patches (Open Vent / Missing Tile / Open Cabinet) + Taped Bell =====
  _fxR03(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r03_after;

    // 1. Open air vent -> deep dark hollow duct from r03_ward308_after.jpg
    if (f.ventOpened) {
      this._drawFeatheredPatch(ctx, after, 350, 292, 134, 140, 10);
      if (!f.tookRadio) {
        // Walkie-talkie sitting cleanly inside the real painted hollow duct!
        ctx.fillStyle = '#24353d';
        this._roundRect(ctx, 400, 346, 36, 54, 4, true);
        ctx.strokeStyle = '#c9a25e';
        ctx.lineWidth = 1.4;
        this._roundRect(ctx, 400, 346, 36, 54, 4, false, true);
        ctx.fillStyle = '#9db2ba';
        ctx.fillRect(408, 324, 3.5, 22);
        const led = 0.5 + 0.5 * Math.sin(now * 0.008);
        ctx.fillStyle = `rgba(110, 235, 195, ${led})`;
        ctx.beginPath();
        ctx.arc(426, 358, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Pried loose ceramic tile -> real brick/mortar recess from r03_ward308_after.jpg
    if (f.tookEv1) {
      this._drawFeatheredPatch(ctx, after, 114, 608, 92, 86, 10);
    }

    // 3. Opened bedside cabinet -> pulled-open metal drawer from r03_ward308_after.jpg
    if (f.drawer308Opened) {
      this._drawFeatheredPatch(ctx, after, 386, 520, 144, 190, 10);
    }

    // 4. Taped Emergency Call Bell + pulsing crimson wall alarm wash
    if (f.bellTaped) {
      const pulse = 0.55 + 0.45 * Math.sin(now * 0.014);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const alarm = ctx.createRadialGradient(270, 384, 8, 270, 384, 150);
      alarm.addColorStop(0, `rgba(255, 42, 62, ${0.78 * pulse})`);
      alarm.addColorStop(0.5, `rgba(255, 35, 52, ${0.26 * pulse})`);
      alarm.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = alarm;
      ctx.beginPath();
      ctx.arc(270, 384, 150, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(270, 384);
      ctx.rotate(-0.24);
      ctx.fillStyle = 'rgba(225, 232, 234, 0.92)';
      ctx.fillRect(-38, -8, 76, 16);
      ctx.strokeStyle = 'rgba(130, 145, 150, 0.5)';
      ctx.strokeRect(-38, -8, 76, 16);
      ctx.rotate(0.5);
      ctx.fillStyle = 'rgba(212, 222, 225, 0.92)';
      ctx.fillRect(-36, -7.5, 72, 15);
      ctx.strokeRect(-36, -7.5, 72, 15);
      ctx.restore();
    }
  }

  // ===== R03_DRAWER: Independent seamless vanishing of Tape & Stethoscope =====
  _fxR03Drawer(ctx, state) {
    const f = state.flags;
    const empty = this.images.r03_drawer_empty;
    if (f.tookTape && f.tookStethoscope) {
      if (empty && empty.complete && empty.naturalWidth > 0) {
        ctx.drawImage(empty, 0, 0, LOGICAL_W, LOGICAL_H);
      }
      return;
    }
    if (f.tookTape) {
      this._drawFeatheredPatch(ctx, empty, 74, 388, 186, 228, 14);
    }
    if (f.tookStethoscope) {
      this._drawFeatheredPatch(ctx, empty, 274, 342, 198, 304, 14);
    }
  }

  // ===== R04: Nano Banana 3 State-Diff Patches (Open Desk Drawer + Green Security Box LED) =====
  _fxR04(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r04_after;

    // 1. Opened steel office desk drawer -> pulled wide open from r04_nurse_station_after.jpg
    if (f.nurseDrawerOpened) {
      this._drawFeatheredPatch(ctx, after, 260, 622, 272, 238, 12);
    }

    // 2. Unlocked 2F stair door -> crisp emerald-green LED from r04_nurse_station_after.jpg
    if (f.stairDoorUnlocked) {
      this._drawFeatheredPatch(ctx, after, 396, 296, 76, 108, 10);
    }

    // Subtle breathing CRT monitor emerald radiance
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.14 + 0.05 * Math.sin(now * 0.0035);
    const mg = ctx.createRadialGradient(252, 445, 20, 252, 445, 165);
    mg.addColorStop(0, `rgba(87, 229, 197, ${pulse})`);
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(252, 445, 165, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===== R04_DRAWER: Independent seamless vanishing of Keycard & X-Ray A =====
  _fxR04Drawer(ctx, state) {
    const f = state.flags;
    const empty = this.images.r04_drawer_empty;
    if (f.tookKeycard && f.tookXrayA) {
      if (empty && empty.complete && empty.naturalWidth > 0) {
        ctx.drawImage(empty, 0, 0, LOGICAL_W, LOGICAL_H);
      }
      return;
    }
    if (f.tookKeycard) {
      this._drawFeatheredPatch(ctx, empty, 68, 374, 194, 242, 14);
    }
    if (f.tookXrayA) {
      this._drawFeatheredPatch(ctx, empty, 254, 316, 206, 348, 14);
    }
  }

  // ===== ACT 2 SCENES: R05, R06, R06_CABINET, R08, R08_ARCHIVE, R07 =====
  _fxR05(ctx, state, now) {
    // 1. Overhead CCTV red indicator LED at (358, 290)
    if (!state.power.a) {
      // Powered OFF -> darken the painted red dot cleanly!
      ctx.fillStyle = '#090e11';
      ctx.beginPath();
      ctx.arc(358, 290, 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Blinking live red CCTV LED
      const blink = 0.4 + 0.6 * Math.sin(now * 0.008);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(358, 290, 1, 358, 290, 26);
      g.addColorStop(0, `rgba(255, 50, 62, ${0.8 * blink})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(358, 290, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. If 2F Emergency Lighting (Branch D) is OFF -> darken lobby dramatically
    if (!state.power.d) {
      ctx.fillStyle = 'rgba(2, 5, 7, 0.58)';
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
    }

    // 3. When Act 2 escape condition is ready (A CCTV off + sleep_powder crafted + lab investigated): soft emerald glow at gate
    const readyForAct3 = !state.power.a && state.flags.sawLabTerminal && state.flags.tookBioBarcode && state.inventory.includes('sleep_powder');
    if (readyForAct3) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(304, 506, 6, 304, 506, 70);
      gg.addColorStop(0, 'rgba(106, 232, 192, 0.52)');
      gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg;
      ctx.fillRect(220, 440, 170, 130);
      ctx.restore();
    }
  }

  _fxR06(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r06_after;

    if (f.tookAlcohol) {
      this._drawFeatheredPatch(ctx, after, 54, 462, 86, 172, 10);
    }
    if (f.tookCotton) {
      this._drawFeatheredPatch(ctx, after, 108, 578, 114, 96, 10);
    }
    if (f.tookMortar) {
      this._drawFeatheredPatch(ctx, after, 198, 514, 132, 128, 10);
    }
    if (f.pharmacyCabinetUnlocked) {
      this._drawFeatheredPatch(ctx, after, 134, 124, 326, 336, 12);
    }
    // UV Fluorescence glow over the blank invoice once sprayed!
    if (f.tookEv2) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const uv = 0.32 + 0.1 * Math.sin(now * 0.004);
      const ug = ctx.createRadialGradient(444, 670, 8, 444, 670, 74);
      ug.addColorStop(0, `rgba(110, 245, 215, ${uv})`);
      ug.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ug;
      ctx.beginPath();
      ctx.arc(444, 670, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _fxR06Cabinet(ctx, state) {
    const f = state.flags;
    const empty = this.images.r06_cabinet_empty;
    if (f.tookPills && f.tookUvSpray) {
      if (empty && empty.complete && empty.naturalWidth > 0) {
        ctx.drawImage(empty, 0, 0, LOGICAL_W, LOGICAL_H);
      }
      return;
    }
    if (f.tookPills) {
      this._drawFeatheredPatch(ctx, empty, 84, 366, 134, 244, 14);
    }
    if (f.tookUvSpray) {
      this._drawFeatheredPatch(ctx, empty, 332, 352, 128, 260, 14);
    }
  }

  _fxR08(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r08_after;

    // 1. When Power Room Branch B is ON -> illuminate the wall-mounted X-ray lightbox cleanly!
    if (state.power.b) {
      this._drawFeatheredPatch(ctx, after, 46, 152, 428, 324, 14);
      // Subtle ambient clinical glow pulsing softly
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const p = 0.08 + 0.03 * Math.sin(now * 0.004);
      const lg = ctx.createRadialGradient(260, 310, 24, 260, 310, 220);
      lg.addColorStop(0, `rgba(180, 250, 252, ${p})`);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 100, 540, 440);
      ctx.restore();
    }

    // 2. When film archive drawer opened -> show pulled-open metal drawer!
    if (f.xrayArchiveOpened) {
      this._drawFeatheredPatch(ctx, after, 344, 504, 184, 162, 10);
    }
  }

  _fxR08Archive(ctx, state) {
    if (state.flags.tookXrayB) {
      const empty = this.images.r08_archive_empty;
      if (empty && empty.complete && empty.naturalWidth > 0) {
        ctx.drawImage(empty, 0, 0, LOGICAL_W, LOGICAL_H);
      }
    }
  }

  _fxR07(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r07_after;

    if (f.fridgeOpened || f.tookBioBarcode) {
      this._drawFeatheredPatch(ctx, after, 324, 294, 206, 444, 12);
    }

    // Subtle green pulse on wristband writer terminal
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const p = 0.14 + 0.05 * Math.sin(now * 0.004);
    const tg = ctx.createRadialGradient(142, 476, 10, 142, 476, 90);
    tg.addColorStop(0, `rgba(90, 240, 205, ${p})`);
    tg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(142, 476, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _fxR07FridgeView(ctx, state, now) {
    if (state.flags.tookBioBarcode) {
      const empty = this.images.r07_fridge_empty;
      if (empty && empty.complete && empty.naturalWidth > 0) {
        ctx.drawImage(empty, 0, 0, LOGICAL_W, LOGICAL_H);
      }
    }
    // Cold glacial refrigeration mist shimmer
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const mist = 0.08 + 0.04 * Math.sin(now * 0.0028);
    const mg = ctx.createLinearGradient(0, 60, 0, 380);
    mg.addColorStop(0, `rgba(170, 232, 250, ${mist})`);
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, 60, LOGICAL_W, 320);
    ctx.restore();
  }

  // ===== ACT 3 SCENES: R10_HALL, R10_LIFT_PLATE, R10, R11, R11_PAINTING_VIEW, R11_DESK_VIEW, R11_SAFE =====
  _fxR10Hall(ctx, state, now) {
    const f = state.flags;

    // 1. Live Guard Cutscene Sequence (grab -> drink -> collapse) + permanent collapsed guard state!
    let activeKey = null;
    if (state.guardCutsceneStage === 'grab') activeKey = 'r10_hall_guard_grab';
    else if (state.guardCutsceneStage === 'drink') activeKey = 'r10_hall_guard_drink';
    else if (state.guardCutsceneStage === 'collapse' || f.guardAsleep) activeKey = 'r10_hall_guard_collapse';

    if (activeKey) {
      const elapsed = now - this.guardStageStart;
      const blend = Math.max(0, Math.min(1, elapsed / 340));
      if (blend < 1 && this.guardPrevImgKey && this.images[this.guardPrevImgKey]) {
        const prevImg = this.images[this.guardPrevImgKey];
        if (prevImg.complete && prevImg.naturalWidth > 0) {
          ctx.drawImage(prevImg, 0, 0, LOGICAL_W, LOGICAL_H);
        }
      }
      const curImg = this.images[activeKey];
      if (curImg && curImg.complete && curImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = blend;
        ctx.drawImage(curImg, 0, 0, LOGICAL_W, LOGICAL_H);
        ctx.restore();
      }
    }

    // 2. Subtle amber shimmer over drugged coffee before guard grabs it
    if (f.druggedCoffee && !f.guardAsleep && state.guardCutsceneStage === 'none') {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const p = 0.25 + 0.14 * Math.sin(now * 0.005);
      const cg = ctx.createRadialGradient(72, 586, 4, 72, 586, 36);
      cg.addColorStop(0, `rgba(215, 195, 130, ${p})`);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(72, 586, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. B1 Biohazard Freight Lift overhead indicator LED at (440, 260)
    if (state.power.c && f.wristbandSpoofed) {
      const p = 0.62 + 0.38 * Math.sin(now * 0.009);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lg = ctx.createRadialGradient(440, 260, 4, 440, 260, 78);
      lg.addColorStop(0, `rgba(255, 232, 128, ${p})`);
      lg.addColorStop(0.35, `rgba(104, 240, 184, ${0.72 * p})`);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(440, 260, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#fff1b0';
      ctx.beginPath();
      ctx.arc(440, 260, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.power.c) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const lg = ctx.createRadialGradient(440, 260, 3, 440, 260, 46);
      lg.addColorStop(0, 'rgba(255, 194, 78, 0.92)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(440, 260, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffd573';
      ctx.beginPath();
      ctx.arc(440, 260, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _fxR10LiftPlate(ctx, state, now) {
    const f = state.flags;
    // Matched r10_lift_plate.jpg: overhead lamp (270, 128), RFID glass window (242..298, 518..568)
    if (!state.power.c) {
      ctx.fillStyle = 'rgba(4, 8, 10, 0.56)';
      ctx.fillRect(242, 518, 56, 50);
    } else if (f.wristbandSpoofed) {
      const p = 0.58 + 0.42 * Math.sin(now * 0.008);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Scanner glow
      const g = ctx.createRadialGradient(270, 543, 6, 270, 543, 84);
      g.addColorStop(0, `rgba(255, 224, 108, ${0.82 * p})`);
      g.addColorStop(0.45, `rgba(92, 238, 178, ${0.46 * p})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(270, 543, 84, 0, Math.PI * 2);
      ctx.fill();
      // Overhead elevator lamp glow
      const og = ctx.createRadialGradient(270, 128, 4, 270, 128, 72);
      og.addColorStop(0, `rgba(255, 232, 128, ${0.85 * p})`);
      og.addColorStop(0.4, `rgba(104, 240, 184, ${0.45 * p})`);
      og.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(270, 128, 72, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      const p = 0.45 + 0.35 * Math.sin(now * 0.006);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(270, 543, 6, 270, 543, 72);
      g.addColorStop(0, `rgba(255, 72, 84, ${0.72 * p})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(270, 543, 72, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _fxR11PaintingView(ctx, state, now) {
    if (!state.paintingFilterOn) return;
    const redImg = this.images.r11_painting_red;
    if (!redImg || !redImg.complete || !redImg.naturalWidth) return;

    // Animated circular ruby-lens iris sweep revealing the 2K red-filtered painting!
    const t = Math.max(0, Math.min(1, (now - this.filterAnimStart) / 520));
    const radius = 30 + t * 720;

    ctx.save();
    ctx.beginPath();
    ctx.arc(270, 460, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(redImg, 0, 0, LOGICAL_W, LOGICAL_H);
    ctx.restore();

    // Subtle brass lens rim during sweep + deep ruby optical edge vignette when active
    if (t < 1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(201, 162, 94, 0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(270, 460, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      const vg = ctx.createRadialGradient(270, 450, 170, 270, 450, 440);
      vg.addColorStop(0, 'rgba(220, 30, 46, 0)');
      vg.addColorStop(1, 'rgba(92, 6, 14, 0.42)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.restore();
    }
  }

  _fxR11DeskView(ctx, state, now) {
    // Warm emerald banker's lamp gentle golden amber pool + amber glint on whiskey crystal decanter
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.14 + 0.04 * Math.sin(now * 0.0025);
    const lg = ctx.createRadialGradient(135, 210, 16, 195, 340, 260);
    lg.addColorStop(0, `rgba(255, 224, 140, ${pulse})`);
    lg.addColorStop(0.55, `rgba(170, 225, 165, ${pulse * 0.45})`);
    lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(0, 60, LOGICAL_W, 600);

    const wg = ctx.createRadialGradient(438, 370, 4, 438, 370, 56);
    wg.addColorStop(0, `rgba(245, 174, 78, ${0.14 + 0.05 * Math.sin(now * 0.003)})`);
    wg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(438, 370, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _fxR10(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r10_after;

    if (f.tookHighKeycard) {
      this._drawFeatheredPatch(ctx, after, 250, 536, 88, 62, 10);
    }
    if (f.tookEv3) {
      this._drawFeatheredPatch(ctx, after, 378, 688, 68, 86, 10);
    }

    // Subtle CRT monitor bank scanline glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const p = 0.1 + 0.04 * Math.sin(now * 0.0045);
    const mg = ctx.createRadialGradient(310, 300, 18, 310, 300, 190);
    mg.addColorStop(0, `rgba(110, 215, 200, ${p})`);
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(110, 150, 400, 300);
    ctx.restore();
  }

  _fxR11(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r11_after;

    // 1. Unlocked mechanical wall safe -> heavy open steel door from r11_director_after.jpg
    if (f.safeUnlocked) {
      this._drawFeatheredPatch(ctx, after, 330, 206, 198, 284, 12);
    }

    // 2. Subtle crimson shimmer on oil painting once decoded
    if (f.tookEv4) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const p = 0.22 + 0.08 * Math.sin(now * 0.004);
      const pg = ctx.createRadialGradient(145, 280, 12, 145, 280, 110);
      pg.addColorStop(0, `rgba(225, 64, 76, ${p})`);
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.fillRect(40, 130, 210, 310);
      ctx.restore();
    }
  }

  _fxR11Safe(ctx, state) {
    const f = state.flags;
    const empty = this.images.r11_safe_empty;
    if (f.tookAdminKeycard && f.tookLinmoDossier && f.tookRedFilter) {
      if (empty && empty.complete && empty.naturalWidth > 0) {
        ctx.drawImage(empty, 0, 0, LOGICAL_W, LOGICAL_H);
      }
      return;
    }
    // Pixel-verified non-overlapping diagonal polygons (100% coverage, 0px neighbor leak in any loot order!)
    if (f.tookAdminKeycard) {
      this._drawPolygonPatch(ctx, empty, [
        [76, 476], [153, 454], [212, 540], [130, 572], [76, 502]
      ], 3.5);
    }
    if (f.tookLinmoDossier) {
      this._drawPolygonPatch(ctx, empty, [
        [156, 424], [266, 392], [294, 404], [324, 458], [344, 476],
        [366, 502], [358, 536], [232, 568], [212, 536], [156, 448]
      ], 3.5);
    }
    if (f.tookRedFilter) {
      this._drawPolygonPatch(ctx, empty, [
        [328, 400], [438, 400], [438, 490], [356, 490], [332, 466], [324, 434]
      ], 3.5);
    }
  }

  // ===== ACT 4 SCENES: R12, R13, R13_CRYO, R14 =====
  _fxR12(ctx, state, now) {
    const f = state.flags;
    const after = this.images.r12_after;

    if (f.tookNitrogen) {
      this._drawFeatheredPatch(ctx, after, 134, 372, 94, 178, 10);
    }
    if (f.tookCutters) {
      this._drawFeatheredPatch(ctx, after, 58, 598, 176, 108, 10);
    }

    // Subtle cold mist drifting down from frosted ceiling pipes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const phase = (now * 0.00025 + i * 0.33) % 1;
      const mx = 160 + i * 115 + Math.sin(phase * 4 + i) * 18;
      const my = 180 + phase * 160;
      const a = Math.sin(phase * Math.PI) * 0.1;
      const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 68);
      mg.addColorStop(0, `rgba(170, 235, 250, ${a})`);
      mg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, 68, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _fxR13(ctx, state, now) {
    const f = state.flags;

    // 1. If 650nm Red Filter is active -> render crimson surgical room revealing Zhou Mingyuan & hidden digits 29!
    if (state.r13RedLightOn) {
      const redImg = this.images.r13_red;
      if (redImg && redImg.complete && redImg.naturalWidth > 0) {
        ctx.drawImage(redImg, 0, 0, LOGICAL_W, LOGICAL_H);
      }
    }

    // 2. If side door padlock shattered -> patch open steel exit door from r13_unlocked!
    if (f.sideDoorUnlocked) {
      this._drawFeatheredPatch(ctx, this.images.r13_unlocked, 400, 316, 140, 324, 10);
      if (state.r13RedLightOn) {
        // Harmonize open door patch under red surgical lamp lighting
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = 'rgba(215, 78, 72, 0.52)';
        ctx.fillRect(408, 324, 132, 308);
        ctx.restore();
      }
    } else if (f.padlockFrozen) {
      // Padlock frozen solid white with crisp liquid nitrogen ice frost crystals & cold mist!
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const p = 0.55 + 0.25 * Math.sin(now * 0.005);
      const fg = ctx.createRadialGradient(488, 514, 4, 488, 514, 42);
      fg.addColorStop(0, `rgba(220, 250, 255, ${p})`);
      fg.addColorStop(0.5, `rgba(130, 225, 255, ${p * 0.55})`);
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(488, 514, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. When lockdown alarm is active on Zhou Mingyuan's chamber -> urgent crimson strobe wash over left glass!
    if (f.zhouAlarmTriggered) {
      const strobe = 0.4 + 0.6 * Math.sin(now * 0.014);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const ag = ctx.createRadialGradient(130, 410, 12, 130, 410, 175);
      ag.addColorStop(0, `rgba(255, 42, 56, ${0.58 * strobe})`);
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.fillRect(0, 220, 290, 380);
      ctx.restore();
    }
  }

  _fxR13Cryo(ctx, state, now) {
    if (state.flags.tookEv5) {
      const empty = this.images.r13_cryo_empty;
      if (empty && empty.complete && empty.naturalWidth > 0) {
        ctx.drawImage(empty, 0, 0, LOGICAL_W, LOGICAL_H);
      }
    } else {
      // Subtle gold circuit glint on MASTER-047 chip
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const p = 0.16 + 0.1 * Math.sin(now * 0.004);
      const cg = ctx.createRadialGradient(272, 548, 8, 272, 548, 86);
      cg.addColorStop(0, `rgba(245, 204, 112, ${p})`);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(272, 548, 86, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _fxR14(ctx, state, now) {
    const f = state.flags;

    // 1. If freight exit shutter unlocked -> render snowy pre-dawn mountain road opening!
    if (f.dockGateUnlocked) {
      const openImg = this.images.r14_open;
      if (openImg && openImg.complete && openImg.naturalWidth > 0) {
        ctx.drawImage(openImg, 0, 0, LOGICAL_W, LOGICAL_H);
      }
      // Distant twinkling red-and-blue police lights if evidence uploaded!
      if (f.evidenceUploaded) {
        const redPhase = Math.sin(now * 0.012) > 0;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const pg = ctx.createRadialGradient(212, 536, 2, 212, 536, 48);
        pg.addColorStop(0, redPhase ? 'rgba(255, 58, 72, 0.72)' : 'rgba(68, 152, 255, 0.72)');
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(212, 536, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Green CRT pulse on left emergency satellite communication console
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cp = f.evidenceUploaded ? 0.28 + 0.08 * Math.sin(now * 0.005) : 0.14 + 0.04 * Math.sin(now * 0.003);
    const cg = ctx.createRadialGradient(104, 594, 8, 104, 594, 84);
    cg.addColorStop(0, `rgba(92, 240, 188, ${cp})`);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(104, 594, 84, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ===== Atmospheric Dust, Subtle Clue Glints, Reticles & Ripples =====
  _drawDust(ctx, now, alphaScale) {
    ctx.save();
    for (const d of DUST) {
      const x = (d.x + now * 0.008 * d.vx) % 540;
      const y = ((d.y + now * 0.006 * d.vy + 760) % 760) + 80;
      const a = (0.14 + 0.16 * Math.sin(now * 0.0018 + d.phase)) * alphaScale;
      ctx.fillStyle = `rgba(195, 245, 240, ${a})`;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawHotspotFeedback(ctx, sceneId, state, now) {
    const spots = getSceneHotspots(sceneId, state);
    const pulsing = now < this.pulseUntil;

    for (let i = 0; i < spots.length; i++) {
      const s = spots[i];
      const [x, y, w, h] = s.rect;
      const cx = x + w / 2;
      const cy = y + h / 2;
      const isHovered = this.hoveredSpotId === s.id;

      // Subtle antique-ivory diamond glint on uncollected clue items
      if (s.glint && !pulsing && !isHovered) {
        const cycle = (now * 0.001 + i * 1.37) % 4.4;
        if (cycle < 1.15) {
          const g = Math.sin((cycle / 1.15) * Math.PI);
          const col = s.danger ? `rgba(225, 86, 94, ${0.85 * g})` : `rgba(232, 206, 150, ${0.78 * g})`;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(0, -8 * g);
          ctx.lineTo(2.1 * g, -2.1 * g);
          ctx.lineTo(8 * g, 0);
          ctx.lineTo(2.1 * g, 2.1 * g);
          ctx.lineTo(0, 8 * g);
          ctx.lineTo(-2.1 * g, 2.1 * g);
          ctx.lineTo(-8 * g, 0);
          ctx.lineTo(-2.1 * g, -2.1 * g);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // Viewfinder corner brackets & archival label on hover, empty-tap pulse, or urgent stealth danger
      if (isHovered || pulsing || (s.danger && state.stealthActive)) {
        const alpha = isHovered
          ? 0.96
          : s.danger && state.stealthActive
            ? 0.65 + 0.35 * Math.sin(now * 0.012)
            : Math.min(1, (this.pulseUntil - now) / 480);
        const col = s.danger ? `rgba(218, 72, 82, ${alpha})` : `rgba(208, 174, 112, ${alpha})`;
        const b = 9;

        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = isHovered ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y + b); ctx.lineTo(x, y); ctx.lineTo(x + b, y);
        ctx.moveTo(x + w - b, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + b);
        ctx.moveTo(x, y + h - b); ctx.lineTo(x, y + h); ctx.lineTo(x + b, y + h);
        ctx.moveTo(x + w - b, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - b);
        ctx.stroke();

        ctx.font = 'bold 11.5px "Songti SC", "STSong", "Microsoft YaHei", serif';
        const tw = ctx.measureText(s.label).width;
        const pw = tw + 18;
        const ph = 22;
        const lx = Math.max(58, Math.min(482 - pw, cx - pw / 2));
        const ly = Math.max(138, y - 28);
        ctx.fillStyle = `rgba(8, 11, 12, ${0.88 * alpha})`;
        this._roundRect(ctx, lx, ly, pw, ph, 2, true);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1;
        this._roundRect(ctx, lx, ly, pw, ph, 2, false, true);
        ctx.fillStyle = s.danger ? `rgba(248, 186, 190, ${alpha})` : `rgba(235, 226, 206, ${alpha})`;
        ctx.textAlign = 'center';
        ctx.fillText(s.label, lx + pw / 2, ly + 15);
        ctx.restore();
      }
    }
  }

  _drawRipples(ctx, now) {
    this.ripples = this.ripples.filter((r) => now - r.start < 420);
    for (const r of this.ripples) {
      const t = (now - r.start) / 420;
      ctx.save();
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 1 - t;
      ctx.lineWidth = 2 * (1 - t);
      ctx.beginPath();
      ctx.arc(r.x, r.y, 8 + t * 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  _roundRect(ctx, x, y, w, h, r, fill = false, stroke = false) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }
}
