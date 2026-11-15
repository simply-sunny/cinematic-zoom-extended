// The zoom on the page, as the game draws it: the title screen's panorama seen through a camera whose field of view
// the ported ZoomController sets, the HUD drawn over it at a whole-number GUI scale, and the bars over that.
//
//   <div class="cze-view"></div>                         a view to try: hold C or V, scroll, ↑ ↓, look around
//   <div class="cze-view" data-demo="tour" data-interactive></div>   the same, until a click hands it over
//   <div class="cze-view" data-demo="tour"></div>        a scripted run with captions (tour, settings, snaps, aspects, curves, profiles, ultrawide, spyglass, replay)
//
// The panorama comes from Mojang's asset server and the HUD sprites from the game's client jar, both when the page
// opens; the wiki keeps no copies (tools/view-data.py writes data.json, which says where they are).

import { Cloth, Font } from './cloth.js';
import { Zoom, defaultConfig, setUltrawide, CURVES, curve, ASPECT_PRESETS, barsForAspect, aspectGeometry } from './zoom.js';

const BASE = new URL('.', import.meta.url);
const GUI_WIDTH = 480;
// Under this width, or in a stranger shape, a demo says so rather than show a squeezed screen.
const MIN_WIDTH = 480, MIN_ASPECT = 4 / 3, MAX_ASPECT = 21 / 9;

// ------------------------------------------------------------------ files

/** One file out of the jar: its local header, then its bytes, inflated if they're deflated. */
async function entry(jar, [offset, size, method]) {
  let res;
  for (let tries = 0; ; tries++) {
    // Busy, the server sometimes sends the whole jar instead of the range: stop that and ask again. Each file gets its own
    // URL (the server ignores the query), as the browser lets one request at a time use a URL.
    const stop = new AbortController();
    res = await fetch(`${jar}?at=${offset}`, { cache: 'no-store', signal: stop.signal, headers: { Range: `bytes=${offset}-${offset + 30 + 512 + size}` } });
    if (res.status === 206) break;
    stop.abort();
    if (tries >= 3) throw new Error(`range request answered ${res.status}`);
    await new Promise(done => setTimeout(done, 250 * (tries + 1)));
  }
  const buf = new Uint8Array(await res.arrayBuffer()), view = new DataView(buf.buffer);
  const start = 30 + view.getUint16(26, true) + view.getUint16(28, true), data = buf.subarray(start, start + size);
  if (method === 0) return data;
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

let shared;
/** data.json, the panorama's six URLs and the sprites, once for every view on the page. */
function load() {
  shared ??= (async () => {
    const data = await fetch(new URL('data.json', BASE)).then(r => r.json());
    const sprites = new Map();
    const faces = fetch(data.index).then(r => r.json()).then(({ objects }) => data.panorama.map(p => {
      const h = objects[p].hash;
      return `https://resources.download.minecraft.net/${h.slice(0, 2)}/${h}`;
    }));
    const queue = Object.entries(data.entries);
    const pull = async ([path, at]) => {
      const key = path.replace(/^assets\/minecraft\/textures\/(gui\/sprites\/)?/, '').replace(/\.png$/, '');
      sprites.set(key, await createImageBitmap(new Blob([await entry(data.jar, at)], { type: 'image/png' })));
    };
    const pulled = Promise.all(Array.from({ length: 6 }, async () => {
      while (queue.length) await pull(queue.shift()).catch(e => console.warn('[cze-view] a sprite did not load', e));
    }));
    return { data, faces: await faces, sprites, pulled };
  })();
  return shared;
}

let clothFiles;
/** The game's font and the settings screen's rows, once for every view on the page. */
function loadCloth() {
  clothFiles ??= (async () => {
    const { data } = await load();
    const files = new Map(await Promise.all(Object.entries(data.font).map(async ([path, at]) => [path, await entry(data.jar, at)])));
    const table = [...files.keys()].find(path => path.endsWith('.json'));
    const { providers } = JSON.parse(new TextDecoder().decode(files.get(table))), sheets = new Map();
    await Promise.all(providers.map(async ({ file }) => {
      const path = `assets/minecraft/textures/${file.replace('minecraft:', '')}`;
      sheets.set(file, await createImageBitmap(new Blob([files.get(path)], { type: 'image/png' })));
    }));
    const font = new Font();
    font.load({ providers, sheets });
    return { font, settings: await fetch(new URL('settings.json', BASE)).then(r => r.json()) };
  })();
  return clothFiles;
}

// ------------------------------------------------------------------ views

const views = [];

async function mount(root) {
  const script = root.dataset.demo ? DEMOS[root.dataset.demo] : null;
  if (root.dataset.demo && !script) throw new Error('no demo named ' + root.dataset.demo);
  root.classList.toggle('is-demo', !!script);
  root.innerHTML = `<div class="cze-view__stage"><div class="cze-view__world"><div class="cze-view__cam"></div></div>
    <canvas class="cze-view__hud"></canvas><span class="cze-view__keys" aria-hidden="true"></span>
    <span class="cze-view__hint" aria-hidden="true"></span></div>
    <div class="cze-view__bar"></div><p class="cze-view__notice"></p>`;
  const stage = root.querySelector('.cze-view__stage'), world = root.querySelector('.cze-view__world');
  const cam = root.querySelector('.cze-view__cam'), canvas = root.querySelector('canvas'), keys = root.querySelector('.cze-view__keys');
  const bar = root.querySelector('.cze-view__bar');
  const { faces, sprites } = await load();
  const clothParts = root.dataset.demo === 'settings' ? await loadCloth() : null;
  root.classList.toggle('is-settings', !!clothParts);

  // The panorama: six faces of a cube around the camera, in the order the game's CubeMap reads them.
  const FACE = ['', 'rotateY(-90deg)', 'rotateY(180deg)', 'rotateY(90deg)', 'rotateX(-90deg)', 'rotateX(90deg)'];
  const S = 1024;
  faces.forEach((url, i) => {
    const img = document.createElement('img');
    img.src = url;
    img.alt = '';
    img.draggable = false;
    img.style.transform = `${FACE[i]} translateZ(${-S / 2}px) scale(1.002)`;
    cam.append(img);
  });

  let cfg, zoom, mode = 'NONE', held = null, yaw = 0, pitch = 0, look = { yaw: 0, pitch: 0 }, demo = null, cloth = null, followsAspect = false;
  // The vanilla spyglass: its FOV modifier and scope size ease the way the game's do. The replay demo's camera fly speed.
  let scopeOn = false, scopeMod = 1, scopeScale = 0.5, slot = 0, fly = 1;
  const replay = root.dataset.demo === 'replay';
  const build = () => {
    scopeOn = false; scopeMod = 1; scopeScale = 0.5; slot = 0; fly = 1;
    cloth = clothParts && new Cloth(clothParts.settings, clothParts.font, sprites);
    followsAspect = false;
    cfg = defaultConfig();
    zoom = new Zoom(cfg);
    mode = 'NONE';
    held = null;
    yaw = look.yaw = 25;
    pitch = look.pitch = 4;
  };
  build();

  // Size: 16:9 on the page's 8px grid, the HUD at a whole-number scale like the game's GUI scale.
  let w = 0, h = 0, scale = 1, guiW = 0, guiH = 0, tooSmall = false, vp = { x: 0, y: 0, w: 0, h: 0 };
  let aspectIndex = ASPECT_PRESETS.length - 1;
  let sidePercent = 0, targetSidePercent = 0;
  const resize = () => {
    const dpr = window.devicePixelRatio || 1, full = document.fullscreenElement === root;
    const cssW = root.clientWidth, aspect = cssW / root.clientHeight;
    tooSmall = cssW < MIN_WIDTH || full && (aspect < MIN_ASPECT || aspect > MAX_ASPECT);
    root.classList.toggle('is-too-small', tooSmall);
    root.querySelector('.cze-view__notice').textContent = cssW < MIN_WIDTH
      ? 'Not shown on this display. This demo needs a wider window.'
      : 'Not shown on this display. This demo needs a window closer to 16:9.';
    w = stage.clientWidth;
    h = full ? root.clientHeight - bar.offsetHeight : Math.max(24, Math.floor(w * 9 / 16 / 24) * 24);
    stage.style.height = h + 'px';
    // The replay editor: the game view sits inside the editor's panels, and the zoom stays in it.
    if (replay) {
      const vw = Math.round(w * 0.6), vh = Math.round(vw * 9 / 16);
      vp = { x: Math.round((w - vw) / 2), y: Math.round(h * 0.08), w: vw, h: vh };
      Object.assign(world.style, { left: vp.x + 'px', top: vp.y + 'px', width: vp.w + 'px', height: vp.h + 'px' });
    } else {
      vp = { x: 0, y: 0, w, h };
    }
    const devW = Math.round(w * dpr);
    scale = Math.max(1, Math.round(devW / GUI_WIDTH), Math.round(dpr));
    canvas.width = devW;
    canvas.height = Math.round(h * dpr);
    guiW = Math.floor(canvas.width / scale);
    guiH = Math.floor(canvas.height / scale);
    if (aspectIndex >= 0) applyAspect(aspectIndex);
  };
  new ResizeObserver(resize).observe(root);
  resize();

  function applyAspect(index) {
    aspectIndex = (index + ASPECT_PRESETS.length) % ASPECT_PRESETS.length;
    const geometry = aspectGeometry(vp.w / vp.h, ASPECT_PRESETS[aspectIndex], cfg.cinematicBarsPercent);
    const percent = geometry.top;
    targetSidePercent = geometry.side;
    // Preserve the configured Legacy height when selecting a ratio.
    zoom.heldBarsPercent = percent;
    if (zoom.activeMode === 'CINEMATIC') {
      zoom.targetBarsPercent = percent;
      if (!cfg.smoothBarChange) zoom.currentBarsPercent = percent;
    }
  }
  function stepAspect(direction) {
    const live = (w / h) / Math.max(.01, 1 - 2 * zoom.heldBarsPercent / 100);
    const closest = ASPECT_PRESETS.reduce((best, preset, i) => Math.abs(preset.ratio - live) < Math.abs(ASPECT_PRESETS[best].ratio - live) ? i : best, 0);
    applyAspect((aspectIndex < 0 ? closest : aspectIndex) + direction);
    showKeys(direction > 0 ? '→' : '←');
  }

  let keysLeft = 0;
  const showKeys = text => {
    keys.textContent = text;
    keysLeft = 1100;
  };

  // Input, for the view to try: C (or the button) holds the cinematic zoom, V the one without bars; the wheel and ↑ ↓
  // while zoomed. A click locks the mouse to the view so it looks around like in game, at the zoom's sensitivity, until
  // Esc; touch drags instead.
  const self = { root };
  views.push(self);
  if (!script) {
    stage.tabIndex = 0;
    stage.setAttribute('role', 'application');
    stage.setAttribute('aria-label', 'Zoom view. Hold C to zoom with bars, V without. Scroll while zoomed. Up and down arrows resize the bars. Left and right arrows cycle aspect ratios while zoomed. Click to lock the mouse and look around; Escape lets go.');
    const hint = root.querySelector('.cze-view__hint');
    const locked = () => document.pointerLockElement === stage;
    let refused = false;
    const turn = (dx, dy, k) => {
      k *= zoom.sensitivity();
      look.yaw += dx * k;
      look.pitch = Math.max(-89, Math.min(89, look.pitch - dy * k));
    };
    const showHint = () => {
      hint.textContent = locked() ? 'Esc to let go of the mouse' : refused || matchMedia('(pointer: coarse)').matches ? 'Drag to look around' : 'Click to look around';
      root.classList.toggle('is-locked', locked());
      hint.classList.add('is-shown');
      clearTimeout(hint.timer);
      if (locked()) hint.timer = setTimeout(() => hint.classList.remove('is-shown'), 2000);
    };
    showHint();
    document.addEventListener('pointerlockerror', () => {
      refused = true;
      hint.textContent = 'Drag to look around';
    });
    document.addEventListener('pointerlockchange', () => {
      showHint();
      if (!locked() && held && !(held === 'REGULAR' ? cfg.regularToggle : cfg.cinematicToggle)) held = null;
    });
    const keyFor = e => (e.key === 'c' || e.key === 'C' ? 'CINEMATIC' : e.key === 'v' || e.key === 'V' ? 'REGULAR' : null);
    stage.addEventListener('keydown', e => {
      const m = keyFor(e);
      if (m) {
        if (e.repeat) return e.preventDefault();
        const toggle = m === 'REGULAR' ? cfg.regularToggle : cfg.cinematicToggle;
        held = toggle && held === m ? null : m;
        showKeys(m === 'REGULAR' ? 'V' : 'C');
        e.preventDefault();
      } else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && cfg.arrowKeysAdjustBars) {
        if (zoom.adjustBars(e.key === 'ArrowUp' ? cfg.barAdjustStep : -cfg.barAdjustStep)) { aspectIndex = ASPECT_PRESETS.length - 1; cfg.cinematicBarsPercent = zoom.heldBarsPercent; targetSidePercent = 0; showKeys(e.key === 'ArrowUp' ? '↑' : '↓'); e.preventDefault(); }
      }
    });
    stage.addEventListener('keydown', e => {
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && zoom.activeMode === 'CINEMATIC' && cfg.arrowKeysAdjustBars) {
        stepAspect(e.key === 'ArrowRight' ? 1 : -1);
        e.preventDefault();
      }
    });
    stage.addEventListener('keyup', e => {
      const m = keyFor(e);
      if (m && held === m && !(m === 'REGULAR' ? cfg.regularToggle : cfg.cinematicToggle)) held = null;
    });
    stage.addEventListener('blur', () => {
      if (held && !(held === 'REGULAR' ? cfg.regularToggle : cfg.cinematicToggle)) held = null;
    });
    stage.addEventListener('wheel', e => {
      const v = -Math.sign(e.deltaY) * Math.max(1, Math.round(Math.abs(e.deltaMode === 1 ? e.deltaY / 3 : e.deltaY / 100)));
      if (zoom.wheel(v)) e.preventDefault();
    }, { passive: false });
    let drag = null;
    stage.addEventListener('pointerdown', e => {
      stage.focus({ preventScroll: true });
      // Dragging works too, for touch and for a page where the lock is refused.
      if (e.pointerType === 'mouse' && stage.requestPointerLock && !locked() && !refused) stage.requestPointerLock()?.catch?.(() => {});
      drag = { x: e.clientX, y: e.clientY };
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', e => {
      if (locked()) return turn(e.movementX, e.movementY, 0.15);
      if (!drag) return;
      turn(e.clientX - drag.x, e.clientY - drag.y, 0.25);
      drag = { x: e.clientX, y: e.clientY };
    });
    stage.addEventListener('pointerup', () => (drag = null));

    // One button for each profile, like the two keys: held, or clicked on and off when the profile toggles.
    const toggles = m => (m === 'REGULAR' ? cfg.regularToggle : cfg.cinematicToggle);
    const holds = [['CINEMATIC', 'Zoom with bars (C)'], ['REGULAR', 'Zoom without bars (V)']].map(([m, label]) => {
      const b = button(label);
      b.addEventListener('pointerdown', e => {
        held = toggles(m) && held === m ? null : m;
        b.setPointerCapture(e.pointerId);
      });
      const letGo = () => {
        if (held === m && !toggles(m)) held = null;
      };
      b.addEventListener('pointerup', letGo);
      b.addEventListener('pointercancel', letGo);
      return [m, b];
    });
    self.pressed = () => holds.forEach(([m, b]) => b.setAttribute('aria-pressed', String(held === m)));
    self.note = document.createElement('span');
    self.note.className = 'cze-view__note';
    bar.append(...holds.map(([, b]) => b), self.note);
    // Came from a tour: Restart plays it again.
    if (root.dataset.replay) {
      const restart = button('Restart');
      bar.append(restart);
      restart.addEventListener('click', () => {
        self.gone = true;
        root.dataset.demo = root.dataset.replay;
        root.dataset.interactive = '';
        delete root.dataset.replay;
        mount(root);
      });
    }
  } else {
    // A demo: play/pause and restart, and its caption. With reduced motion it waits to be played.
    const pause = button('Pause'), restart = button('Restart');
    self.note = document.createElement('span');
    self.note.className = 'cze-view__note';
    const tryIt = 'interactive' in root.dataset && button('Try it');
    bar.append(pause, ...(tryIt ? [tryIt] : []), self.note, restart);
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', 'An animation of the zoom. The caption under it says what it shows.');
    let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const show = () => {
      pause.textContent = paused ? 'Play' : 'Pause';
      pause.setAttribute('aria-pressed', String(paused));
    };
    show();
    pause.addEventListener('click', () => {
      paused = !paused;
      show();
    });
    const start = () => {
      build();
      demo = new Run('interactive' in root.dataset ? function* (d) {
        yield* script(d);
        yield* d.say('Now press Try it.');
        yield* d.wait(4000);
      } : script, {
        cfg: () => cfg, zoom: () => zoom, cloth: () => cloth, hold: m => (held = m), keys: k => showKeys(k),
        aspect: step => { followsAspect = true; applyAspect(step); showKeys('→'); return ASPECT_PRESETS[aspectIndex].label; },
        scope: on => (scopeOn = on), slot: i => (slot = i),
        fly: v => (fly = Math.min(10, Math.max(0.1, fly * (v > 0 ? 1.25 : 0.8)))),
      });
    };
    restart.addEventListener('click', () => {
      start();
      paused = false;
      show();
    });
    start();
    self.paused = () => paused;
    self.restart = start;
    // Hands over to the person: the same element comes back as a view to try.
    if (tryIt) {
      tryIt.addEventListener('click', () => {
        if (self.gone) return;
        self.gone = true;
        root.dataset.replay = root.dataset.demo;
        delete root.dataset.demo;
        delete root.dataset.interactive;
        mount(root).then(() => root.querySelector('.cze-view__stage').focus({ preventScroll: true }));
      });
    }
  }

  // Frames, only while on screen.
  let visible = false, last = performance.now(), restartIn = -1;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) requestAnimationFrame(frame);
  }).observe(root);
  const ctx = canvas.getContext('2d');

  function frame(now) {
    if (self.gone) return;
    const ms = Math.min(250, now - last);
    last = now;
    const running = (!demo || !self.paused()) && !tooSmall;
    if (demo && running) {
      if (demo.done) {
        if (restartIn < 0) restartIn = 2000;
        if ((restartIn -= ms) <= 0) {
          restartIn = -1;
          self.restart();
        }
      } else {
        demo.tick(ms);
      }
    }
    if (running) {
      // ZoomInputState: the held key's profile, or none; ZoomController then eases toward it.
      if (held !== mode) {
        mode = held || 'NONE';
        zoom.update(mode);
      }
      if ((!script || followsAspect) && mode === 'CINEMATIC' && aspectIndex >= 0) {
        const g=aspectGeometry(w/h,ASPECT_PRESETS[aspectIndex],cfg.cinematicBarsPercent);
        zoom.heldBarsPercent=g.top;zoom.targetBarsPercent=g.top;targetSidePercent=g.side;
      }
      const desiredSide=mode==='CINEMATIC'?targetSidePercent:0;
      sidePercent+=(desiredSide-sidePercent)*(1-Math.exp(-ms/60));
      zoom.frame(ms);
      // Vanilla eases the FOV modifier halfway each tick, and grows the scope from half size while it's up.
      scopeMod += ((scopeOn ? 0.1 : 1) - scopeMod) * (1 - 0.5 ** (ms / 50));
      scopeScale = scopeOn ? scopeScale + (1.125 - scopeScale) * (1 - 0.5 ** (ms / 50)) : 0.5;
      // Vanilla's smooth camera while the cinematic profile asks for it; the title screen's slow turn when nobody looks.
      const smooth = mode === 'CINEMATIC' ? cfg.cinematicCamera : mode === 'REGULAR' ? cfg.regularCinematicCamera : false;
      if (demo) look.yaw += ms * 0.004;
      const k = smooth ? 1 - Math.exp(-ms / 180) : 1;
      yaw += (look.yaw - yaw) * k;
      pitch += (look.pitch - pitch) * k;
    }
    keysLeft -= ms;
    keys.classList.toggle('is-shown', keysLeft > 0);

    // The world: a pinhole camera with the game's vertical field of view.
    const fov = zoom.fov() * scopeMod, p = (vp.h / 2) / Math.tan(fov * Math.PI / 360);
    world.style.perspective = p + 'px';
    cam.style.transform = `translateZ(${p}px) rotateX(${pitch}deg) rotateY(${yaw}deg)`;

    // The settings screen over the blurred world.
    if (cloth) {
      if (running) cloth.tick(ms);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width / scale, canvas.height / scale);
      cloth.draw(ctx, guiW, guiH);
      self.note.textContent = demo.caption;
      self.pressed?.();
      if (visible || document.fullscreenElement === root) requestAnimationFrame(frame);
      return;
    }

    // Bars first, then the HUD, as the mod draws them; the HUD and crosshair go while a profile that hides them is held.
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width / scale, canvas.height / scale);
    const hides = what => mode !== 'NONE' && cfg[(mode === 'REGULAR' ? 'regular' : 'cinematic') + what];
    const toGui = (window.devicePixelRatio || 1) / scale, toCss = 1 / toGui;
    if (replay) drawEditor(ctx, toGui, w, h, vp, fly, demo);
    // The game's area on the canvas: all of it, or the replay editor's game view.
    const R = replay ? { x: vp.x * toGui, y: vp.y * toGui, w: vp.w * toGui, h: vp.h * toGui, fw: vp.w * toGui, fh: vp.h * toGui }
      : { x: 0, y: 0, w: guiW, h: guiH, fw: canvas.width / scale, fh: canvas.height / scale };
    const barsPct = zoom.currentBarsPercent, barH = Math.round(R.h * barsPct / 100);
    if (barsPct > 1e-4 && barH > 0) {
      ctx.fillStyle = '#000';
      // To the canvas's very edges, past the last whole GUI pixel, so none of the world shows beside the bars.
      ctx.fillRect(R.x, R.y, R.fw, barH);
      ctx.fillRect(R.x, R.y + R.fh - barH, R.fw, barH);
    }
    if (sidePercent > .01) {
      ctx.fillStyle = '#000'; const side = R.fw * sidePercent / 100;
      ctx.fillRect(R.x, R.y, side, R.fh); ctx.fillRect(R.x + R.fw - side, R.y, side, R.fh);
    }
    // The world stops at the bars, so none of it shows past their edges where the page isn't on a whole pixel.
    const edgeY = barsPct > 1e-4 ? barH * toCss : 0, edgeX = sidePercent > .01 ? vp.w * sidePercent / 100 : 0;
    world.style.clipPath = `inset(${edgeY}px ${edgeX}px)`;
    // The vanilla scope, drawn with the HUD, so a zoom that hides the HUD hides it too.
    const scoped = scopeMod < 0.95 && !hides('HideHud');
    if (scoped) drawScope(ctx, sprites, R.w, R.h, scopeScale);
    if (!replay && !hides('HideHud')) drawHud(ctx, sprites, guiW, guiH, slot);
    if (!replay && !scoped && !hides('HideCrosshair')) blit(ctx, sprites, 'hud/crosshair', Math.floor((guiW - 15) / 2), Math.floor((guiH - 15) / 2), 15, 15);
    if (demo && demo.graph) drawGraph(ctx, demo.graph, zoom, guiW, guiH);

    const zoomTimes = 1 / zoom.currentMultiplier / scopeMod;
    const reading = `${zoomTimes >= 10 ? zoomTimes.toFixed(0) : zoomTimes.toFixed(1)}× · ${fov.toFixed(0)}° field of view${barsPct > 0.05 ? ` · bars ${barsPct.toFixed(0)}%` : ''}`;
    self.note.textContent = demo ? demo.caption : reading;
    self.pressed?.();
    if (visible || document.fullscreenElement === root) requestAnimationFrame(frame);
  }
}

function button(label) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  return b;
}

function blit(ctx, sprites, key, x, y, w, h) {
  const img = sprites.get(key);
  if (img) ctx.drawImage(img, 0, 0, img.width, Math.min(img.height, img.width * h / w), x, y, w, h);
}

const ITEMS = ['diamond_sword', 'iron_pickaxe', 'bow', 'spyglass', 'apple', 'bread', 'map', 'compass_00'];

/** The game's HUD in survival: hotbar with a few things in it, experience, hearts, armor and food, where Gui puts them. */
function drawHud(ctx, sprites, w, h, slot = 0) {
  const x0 = Math.floor(w / 2) - 91;
  blit(ctx, sprites, 'hud/hotbar', x0, h - 22, 182, 22);
  blit(ctx, sprites, 'hud/hotbar_selection', x0 - 1 + slot * 20, h - 23, 24, 23);
  ITEMS.forEach((item, i) => blit(ctx, sprites, 'item/' + item, x0 + 3 + i * 20, h - 19, 16, 16));
  blit(ctx, sprites, 'hud/experience_bar_background', x0, h - 29, 182, 5);
  const xp = sprites.get('hud/experience_bar_progress');
  if (xp) ctx.drawImage(xp, 0, 0, Math.round(xp.width * 0.62), xp.height, x0, h - 29, Math.round(182 * 0.62), 5);
  for (let i = 0; i < 10; i++) {
    blit(ctx, sprites, 'hud/heart/container', x0 + i * 8, h - 39, 9, 9);
    blit(ctx, sprites, 'hud/heart/full', x0 + i * 8, h - 39, 9, 9);
    if (i < 7) blit(ctx, sprites, 'hud/armor_full', x0 + i * 8, h - 49, 9, 9);
    const fx = x0 + 182 - i * 8 - 9;
    blit(ctx, sprites, 'hud/food_empty', fx, h - 39, 9, 9);
    if (i < 9) blit(ctx, sprites, 'hud/food_full', fx, h - 39, 9, 9);
  }
}

/** The spyglass scope as Gui draws it: the texture, square, centred and growing in, with black around it. */
function drawScope(ctx, sprites, w, h, grow) {
  const size = Math.floor(Math.min(w, h) * grow), x = Math.floor((w - size) / 2), y = Math.floor((h - size) / 2);
  const img = sprites.get('misc/spyglass_scope');
  if (img) ctx.drawImage(img, x, y, size, size);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, w, Math.max(0, y));
  ctx.fillRect(0, y + size, w, h - y - size + 1);
  ctx.fillRect(0, y, Math.max(0, x), size);
  ctx.fillRect(x + size, y, w - x - size + 1, size);
}

/** A replay editor around the game view, drawn plainly: panels, a timeline with a moving playhead, and the camera's fly speed. */
function drawEditor(ctx, toGui, w, h, vp, fly, demo) {
  const dpr = window.devicePixelRatio || 1;
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Everything but the game view, which shows the world under the canvas.
  ctx.fillStyle = '#15171b';
  ctx.fillRect(0, 0, w, vp.y);
  ctx.fillRect(0, vp.y + vp.h, w, h - vp.y - vp.h);
  ctx.fillRect(0, vp.y, vp.x, vp.h);
  ctx.fillRect(vp.x + vp.w, vp.y, w - vp.x - vp.w, vp.h);
  const gap = 6, panelW = vp.x - gap * 2, top = vp.y, bottom = vp.y + vp.h;
  ctx.font = '12px Plex, Arial, sans-serif';
  ctx.textBaseline = 'middle';
  // Menu bar.
  ctx.fillStyle = '#1f2228';
  ctx.fillRect(0, 0, w, top - gap);
  ctx.fillStyle = '#9aa0aa';
  ['File', 'Edit', 'View', 'Export'].forEach((t, i) => ctx.fillText(t, 12 + i * 52, (top - gap) / 2));
  // Side panels.
  const panel = (x, title, rows) => {
    ctx.fillStyle = '#1f2228';
    ctx.fillRect(x, top, panelW, vp.h);
    ctx.fillStyle = '#c9ced6';
    ctx.fillText(title, x + 10, top + 14);
    // A label, with its value on the line under it.
    let y = top + 38;
    for (const [label, value] of rows) {
      ctx.fillStyle = '#9aa0aa';
      ctx.fillText(label, x + 10, y);
      if (value) {
        ctx.fillStyle = '#e8eaee';
        ctx.fillText(value, x + 10, y + 17);
        y += 17;
      }
      y += 24;
    }
  };
  panel(gap, 'Players', [['Steve'], ['Alex'], ['Camera']]);
  panel(vp.x + vp.w + gap, 'Camera', [['Fly speed', fly.toFixed(2) + '×'], ['Smoothing', 'On']]);
  // Timeline: a ruler, two tracks with keyframes, and the playhead.
  const ty = bottom + gap, th = h - ty - gap, tx = gap, tw = w - gap * 2;
  ctx.fillStyle = '#1f2228';
  ctx.fillRect(tx, ty, tw, th);
  ctx.fillStyle = '#3a3f48';
  for (let i = 0; i <= 40; i++) ctx.fillRect(tx + 80 + i * (tw - 100) / 40, ty + 6, 1, i % 5 ? 4 : 8);
  ['Camera', 'FOV'].forEach((label, r) => {
    const y = ty + 30 + r * 22;
    ctx.fillStyle = '#9aa0aa';
    ctx.fillText(label, tx + 10, y);
    ctx.fillStyle = '#e0b84d';
    for (const k of r ? [0.2, 0.55] : [0.1, 0.4, 0.75]) {
      const x = tx + 80 + k * (tw - 100);
      ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 5, y); ctx.fill();
    }
  });
  const t = ((performance.now() / 9000) % 1);
  ctx.fillStyle = '#e8eaee';
  ctx.fillRect(tx + 80 + t * (tw - 100), ty + 4, 1, th - 8);
  ctx.restore();
}

/** The easing curve in a corner, with a dot where the zoom is on it. */
function drawGraph(ctx, g, zoom, w, h) {
  const size = 64, x = w - size - 10, y = 10 + size;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 6, y - size - 6, size + 12, size + 12);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y - size + 0.5, size - 1, size - 1);
  ctx.strokeStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i <= size; i++) {
    const t = i / size, v = curve(g.curve, t);
    ctx[i ? 'lineTo' : 'moveTo'](x + i, y - v * (size - 1));
  }
  ctx.stroke();
  const t = Math.min(1, zoom.animElapsedMs / Math.max(1, zoom.animDurationMs));
  if (zoom.animCurve === g.curve && zoom.currentMultiplier !== zoom.targetMultiplier) {
    ctx.fillStyle = '#ffd34d';
    ctx.fillRect(x + Math.round(t * size) - 2, y - Math.round(curve(g.curve, t) * (size - 1)) - 2, 4, 4);
  }
}

// --------------------------------------------------------------- settings

// ------------------------------------------------------------------- demos

/** A script running a step at a time: each helper yields until its step is done. */
class Run {
  constructor(script, api) {
    Object.assign(this, api);
    this.caption = '';
    this.graph = null;
    this.done = false;
    this.gen = script(this);
    this.gen.next();
  }

  tick(ms) {
    try {
      if (this.gen.next(ms).done) this.done = true;
    } catch (e) {
      console.warn('[cze-view] demo step failed', e);
      this.done = true;
    }
  }

  *wait(ms) {
    for (let t = 0; t < ms; ) t += yield;
  }

  *say(text) {
    this.caption = text;
    yield* this.wait(Math.min(1400, 400 + text.length * 14));
  }

  press(mode, label) {
    this.hold(mode);
    this.keys(label);
  }

  *wheel(v, times, gap = 140) {
    for (let i = 0; i < times; i++) {
      this.zoom().wheel(v);
      this.keys(v > 0 ? 'Scroll ↑' : 'Scroll ↓');
      yield* this.wait(gap);
    }
  }

  /** The wheel in the replay editor: it zooms while a zoom is on, and sets fly speed otherwise. */
  *scroll(v, times, gap = 220) {
    for (let i = 0; i < times; i++) {
      if (!this.zoom().wheel(v)) this.fly(v);
      this.keys(v > 0 ? 'Scroll ↑' : 'Scroll ↓');
      yield* this.wait(gap);
    }
  }

  /** The pointer glides there, eased as a hand slows down. */
  *move(at, ms = 500) {
    const c = this.cloth(), p = at(c), x0 = c.mx, y0 = c.my;
    if (!p) throw new Error('nothing to point at');
    for (let t = 0; t < ms; ) {
      t += yield;
      const k = Math.min(1, t / ms), e = 1 - (1 - k) ** 3;
      c.mx = x0 + (p.x - x0) * e;
      c.my = y0 + (p.y - y0) * e;
    }
  }

  *click(at, after = 700) {
    yield* this.move(at);
    const c = this.cloth();
    c.click(c.mx, c.my);
    yield* this.wait(after);
  }

  /** Scrolls a row into view and waits for the list to settle. */
  *reveal(label) {
    const c = this.cloth();
    c.reveal(c.row(label));
    yield* this.wait(450);
  }

  *bars(delta, times, gap = 70) {
    for (let i = 0; i < times; i++) {
      this.zoom().adjustBars(delta);
      this.keys(delta > 0 ? '↑' : '↓');
      yield* this.wait(gap);
    }
  }
}

const DEMOS = {
  // The whole thing: hold, scroll, resize the bars, let go.
  *tour(d) {
    yield* d.say('Hold C: the view eases in, the bars slide in, and the HUD and crosshair go.');
    d.press('CINEMATIC', 'C held');
    yield* d.wait(1800);
    yield* d.say('Scroll to zoom further in, or back out.');
    yield* d.wheel(1, 6);
    yield* d.wait(700);
    yield* d.wheel(-1, 4);
    yield* d.wait(500);
    yield* d.say('↑ and ↓ make the bars taller or shorter.');
    yield* d.bars(1, 10);
    yield* d.wait(600);
    yield* d.bars(-1, 10);
    yield* d.wait(400);
    yield* d.say('← and → cycle aspect ratios.');
    for (const ratio of [1.85, 2.35, 2.39]) {
      d.zoom().adjustBars(barsForAspect(16/9,ratio)-d.zoom().heldBarsPercent);
      d.keys('→ '+ratio+':1');
      yield* d.wait(1200);
    }
    yield* d.say('Let go of C and it eases back out.');
    d.press(null, 'C let go');
    yield* d.wait(2200);
  },

  // Each easing curve, slowed down so its shape shows.
  *curves(d) {
    const cfg = d.cfg();
    cfg.cinematicZoomInMs = cfg.cinematicZoomOutMs = 900;
    for (const [k, name] of Object.entries(CURVES)) {
      cfg.cinematicZoomInCurve = cfg.cinematicZoomOutCurve = k;
      d.graph = { curve: k };
      d.caption = `${name}, slowed to 900 ms to show its shape (240 ms by default).`;
      d.press('CINEMATIC', 'C held');
      yield* d.wait(1500);
      d.press(null, 'C let go');
      yield* d.wait(1400);
    }
  },

  // The settings screen: a tooltip, a toggle, a curve, and each tab.
  *settings(d) {
    const c = d.cloth();
    c.mx = c.w * .7;
    c.my = c.h * .75;
    const button = label => s => s.button(s.row(label));
    yield* d.say('Hover a setting to see what it does.');
    yield* d.move(s => ({ x: 120, y: s.center(s.row('Black bars')) }), 700);
    yield* d.wait(1500);
    yield* d.say('Click to change one. Its name turns italic until you save.');
    yield* d.click(button('Adjust bar size'), 1400);
    yield* d.say('Curves cycle through their shapes.');
    yield* d.reveal('Zoom in curve');
    yield* d.click(button('Zoom in curve'), 800);
    yield* d.click(button('Zoom in curve'), 1000);
    yield* d.say('Each profile has its own tab.');
    yield* d.click(s => s.tabCentre(1), 1200);
    c.wheel(6);
    yield* d.wait(1000);
    yield* d.say('General holds the wheel, FOV and spyglass settings.');
    yield* d.click(s => s.tabCentre(2), 1600);
    yield* d.say('Sound holds the scroll ticks, zoom sounds and screenshot sound.');
    yield* d.click(s => s.tabCentre(3), 1600);
    yield* d.say('Aspect ratio and bars holds the ratios and their animation.');
    yield* d.click(s => s.tabCentre(4), 1800);
    yield* d.say('Save & Quit keeps your changes.');
    yield* d.move(s => s.saveButton(), 700);
    yield* d.wait(1800);
  },

  // Snap targets with the wheel snapping to them.
  *snaps(d) {
    const cfg = d.cfg();
    cfg.cinematicSnapPoints = '2x, 4x, 30fov, 8x';
    cfg.cinematicMagnetize = true;
    cfg.cinematicStartingZoom = 2;
    yield* d.say('Snap targets 2x, 4x, 30fov and 8x, with the wheel snapping to them.');
    d.press('CINEMATIC', 'C held');
    yield* d.wait(1000);
    for (const v of [1, 1, 1, -1, -1, -1]) {
      d.caption = v > 0 ? 'Each notch in goes to the next target.' : 'Each notch out goes back one.';
      yield* d.wheel(v, 1);
      yield* d.wait(1000);
    }
    d.press(null, 'C let go');
    yield* d.wait(1600);
  },

  // The aspect ratios, one key press at a time: wider than the screen adds top and bottom bars, narrower adds side bars.
  *aspects(d) {
    yield* d.say('Hold C, then ← and → cycle the aspect ratios.');
    d.press('CINEMATIC', 'C held');
    yield* d.wait(1000);
    for (let i = 0; i < 8; i++) {
      d.caption = `${d.aspect(i + 1)}: ${i < 4 ? 'bars on the top and bottom' : i === 4 ? 'the full screen' : 'bars on the sides'}.`;
      yield* d.wait(1200);
    }
    d.press(null, 'C let go');
    yield* d.wait(1600);
  },

  // The two profiles: with bars, and without.
  *profiles(d) {
    yield* d.say('Cinematic Zoom (C): bars, the smooth camera, and its own starting zoom.');
    d.press('CINEMATIC', 'C held');
    yield* d.wait(1800);
    d.press(null, 'C let go');
    yield* d.wait(900);
    yield* d.say('Zoom without bars, on its own key: no bars, the normal camera, and its own settings.');
    d.press('REGULAR', 'Key held');
    yield* d.wait(1800);
    d.press(null, 'Key let go');
    yield* d.wait(1600);
  },

  // The spyglass: its own scope, Spyglass mode, and zoom stacking.
  *spyglass(d) {
    d.slot(3);
    yield* d.say('Spyglass mode Off: a spyglass shows its scope, as usual.');
    d.scope(true);
    d.keys('Right-click held');
    yield* d.wait(2400);
    d.scope(false);
    d.keys('Right-click let go');
    yield* d.wait(1000);
    yield* d.say('Spyglass mode Cinematic: a spyglass zooms with the cinematic profile instead.');
    d.press('CINEMATIC', 'Right-click held');
    yield* d.wait(2400);
    d.press(null, 'Right-click let go');
    yield* d.wait(1200);
    yield* d.say('Zoom stacking: raise a spyglass during a zoom and the two multiply, here 1.5× by 10×.');
    d.cfg().cinematicStartingZoom = 1.5;
    d.press('CINEMATIC', 'C held');
    yield* d.wait(1400);
    d.scope(true);
    d.keys('C and right-click held');
    yield* d.wait(2400);
    d.scope(false);
    d.keys('Right-click let go');
    yield* d.wait(1200);
    d.press(null, 'C let go');
    yield* d.wait(1600);
  },

  // A replay editor: the zoom stays in the game view, and the wheel zooms instead of changing fly speed.
  *replay(d) {
    yield* d.say('In a replay editor, the zoom stays inside the game view.');
    d.press('CINEMATIC', 'C held');
    yield* d.wait(2000);
    yield* d.say('Scrolling zooms. The camera\'s fly speed stays where it was.');
    yield* d.scroll(1, 4);
    yield* d.wait(600);
    yield* d.scroll(-1, 3);
    yield* d.wait(800);
    d.press(null, 'C let go');
    yield* d.wait(1200);
    yield* d.say('With no zoom on, the wheel sets fly speed as usual.');
    yield* d.scroll(1, 3, 400);
    yield* d.wait(1600);
  },

  // Ultra-wide: past 1× to 0.5×.
  *ultrawide(d) {
    const cfg = d.cfg();
    setUltrawide(cfg, true);
    cfg.regularStartingZoom = 1;
    yield* d.say('With Ultra-wide zoom on, hold the zoom key and scroll back past 1×.');
    d.press('REGULAR', 'Key held');
    yield* d.wait(500);
    yield* d.wheel(-1, 20, 110);
    yield* d.say('It stops at 0.5×: twice the field of view, up to 175°.');
    yield* d.wait(1600);
    d.press(null, 'Key let go');
    yield* d.wait(1600);
  },
};

for (const root of document.querySelectorAll('.cze-view')) {
  mount(root).catch(e => {
    root.classList.add('is-failed');
    root.textContent = "The zoom view didn't load.";
    console.error('[cze-view]', e);
  });
}
