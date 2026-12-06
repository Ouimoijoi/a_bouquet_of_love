/* ==========================================================================
   A GARDEN OF LOVE — EXPERIENCE ENGINE
   (All personal text lives in config.js — you shouldn't need to edit this file.)
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.GARDEN_CONFIG;
  var ART = window.GardenArt;
  var FLOWERS = CFG.flowers;
  var TOTAL = FLOWERS.length;
  var BYID = {}; FLOWERS.forEach(function (fl, i) { fl.n = i + 1; BYID[fl.id] = fl; });
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  /* ------------------------------------------------------------------------
     small utilities
     ------------------------------------------------------------------------ */
  function mulberry(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(arr, rnd) { var a = arr.slice(), i, j, t; for (i = a.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ------------------------------------------------------------------------
     saved progress (localStorage, with a safe in-memory fallback)
     ------------------------------------------------------------------------ */
  var KEY = 'garden-of-love:v1';
  var state = { found: [], heart: false, sfx: true, finaleSeen: false };
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.found)) {
          state.found = s.found.filter(function (id, i, a) { return BYID[id] && a.indexOf(id) === i; });
          state.heart = !!s.heart; state.sfx = s.sfx !== false; state.finaleSeen = !!s.finaleSeen;
        }
      }
    } catch (e) { /* private mode etc. — progress just won't persist */ }
  }
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }
  function isFound(id) { return state.found.indexOf(id) !== -1; }
  load();

  /* ------------------------------------------------------------------------
     SOUND — gentle effects + optional music (nothing plays until she taps)
     ------------------------------------------------------------------------ */
  var Sound = (function () {
    var ctx = null, master, sfxGain, musicGain, delay, fb;
    var music = { on: false, timer: null, bar: 0, nextT: 0, el: null, fade: null };
    var A = CFG.audio || {};

    function ensure() {
      if (ctx) return ctx;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
        sfxGain = ctx.createGain(); sfxGain.gain.value = A.effectsVolume != null ? A.effectsVolume : .35; sfxGain.connect(master);
        musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(master);
        delay = ctx.createDelay(1); delay.delayTime.value = .28; fb = ctx.createGain(); fb.gain.value = .32;
        var wet = ctx.createGain(); wet.gain.value = .45;
        delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
        sfxGain.connect(delay); musicGain.connect(delay);
      } catch (e) { ctx = null; }
      return ctx;
    }
    function unlock() { var c = ensure(); if (c && c.state === 'suspended') { try { c.resume(); } catch (e) { } } }

    function tone(dest, freq, t, dur, vol, type, att) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + (att || .012));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
    }
    function bellNote(dest, freq, t, dur, vol) {
      tone(dest, freq, t, dur, vol, 'sine');
      tone(dest, freq * 2.005, t, dur * .55, vol * .28, 'sine');
      tone(dest, freq * 3.01, t, dur * .3, vol * .1, 'sine');
    }
    var N = { C5: 523.25, E5: 659.25, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, C7: 2093 };

    function sfx(kind) {
      if (!state.sfx) return;
      var c = ensure(); if (!c) return;
      if (c.state === 'suspended') { try { c.resume(); } catch (e) { } }
      var t = c.currentTime + .02;
      if (kind === 'open') { bellNote(sfxGain, N.E5, t, 1.1, .5); bellNote(sfxGain, N.A5, t + .09, 1.3, .38); }
      else if (kind === 'discover') { [N.C6, N.E6, N.G6, N.C7].forEach(function (f, i) { bellNote(sfxGain, f, t + i * .09, 1.5, .42); }); }
      else if (kind === 'unlock') {
        [N.C5, N.E5, N.G5, N.C6, N.E6, N.G6, N.C7].forEach(function (f, i) { bellNote(sfxGain, f, t + i * .17, 2.6, .5); });
        [261.63, 329.63, 392].forEach(function (f) { tone(sfxGain, f, t + .1, 4, .16, 'triangle', .9); });
      }
      else if (kind === 'heart') { [N.G5, N.C6, N.E6].forEach(function (f, i) { bellNote(sfxGain, f, t + i * .13, 1.6, .4); }); }
      else if (kind === 'soft') { bellNote(sfxGain, N.G5, t, .7, .25); }
    }

    /* ----- built-in music: a slow, warm, piano-like loop (used when musicUrl is empty) ----- */
    var CH = [ /* bass, [arpeggio notes] */
      [65.41, [261.63, 329.63, 392.0, 493.88, 392.0, 329.63]],   // Cmaj7
      [55.0, [220.0, 261.63, 329.63, 392.0, 329.63, 261.63]],   // Am7
      [87.31, [261.63, 349.23, 440.0, 523.25, 440.0, 349.23]],   // Fmaj7
      [98.0, [246.94, 293.66, 392.0, 440.0, 392.0, 293.66]]    // G6
    ];
    function piano(freq, t, dur, vol) {
      tone(musicGain, freq, t, dur, vol, 'triangle', .008);
      tone(musicGain, freq * 2, t, dur * .5, vol * .25, 'sine', .008);
      tone(musicGain, freq * 3, t, dur * .25, vol * .07, 'sine', .008);
    }
    function schedule() {
      if (!ctx || !music.on) return;
      var step = .62;
      while (music.nextT < ctx.currentTime + 1.6) {
        var ch = CH[music.bar % CH.length], t = music.nextT, i;
        tone(musicGain, ch[0], t, 4.6, .3, 'sine', .6);
        tone(musicGain, ch[0] * 2, t, 3.4, .08, 'sine', .8);
        for (i = 0; i < 6; i++) piano(ch[1][i], t + i * step + (i % 2 ? .015 : 0), 1.9, .17);
        piano(ch[1][3] * 2, t + 6 * step, 1.6, .1);
        piano(ch[1][4] * 2, t + 6.5 * step, 1.6, .08);
        music.nextT += 8 * step; music.bar++;
      }
    }
    function setMusicGain(v, secs) {
      if (!ctx) return;
      var t = ctx.currentTime;
      musicGain.gain.cancelScheduledValues(t);
      musicGain.gain.setValueAtTime(musicGain.gain.value, t);
      musicGain.gain.linearRampToValueAtTime(v, t + secs);
    }
    function fadeEl(to, ms, done) {
      var e = music.el; if (!e) return;
      if (music.fade) cancelAnimationFrame(music.fade);
      var from = e.volume, t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, (now - t0) / ms);
        try { e.volume = from + (to - from) * k; } catch (err) { }
        if (k < 1) music.fade = requestAnimationFrame(step); else { music.fade = null; if (done) done(); }
      })(t0);
    }
    function useBuiltIn() {
      if (!ensure()) return false;
      music.useEl = false;
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { } }
      music.nextT = ctx.currentTime + .2;
      schedule();
      music.timer = setInterval(schedule, 600);
      setMusicGain(A.musicVolume != null ? A.musicVolume : .5, 2.2);
      return true;
    }
    function start() {
      if (music.on) return true;
      unlock();
      music.on = true;
      if (A.musicUrl) {
        if (!music.el) {
          music.el = new Audio(); music.el.loop = true; music.el.preload = 'auto';
          music.el.addEventListener('error', function () { if (music.on && !music.timer) { music.el = null; useBuiltIn(); } });
          music.el.src = A.musicUrl;
        }
        music.useEl = true;
        try { music.el.volume = 0; } catch (e) { }
        var p = music.el.play();
        if (p && p.then) p.then(function () { fadeEl(A.musicVolume != null ? A.musicVolume : .5, 2200); }).catch(function () { if (music.on && !music.timer) { music.el = null; useBuiltIn(); } });
        return true;
      }
      return useBuiltIn();
    }
    function stop() {
      if (!music.on) return;
      music.on = false;
      if (music.useEl && music.el) { fadeEl(0, 900, function () { try { music.el.pause(); } catch (e) { } }); }
      if (ctx) { setMusicGain(0, .9); }
      if (music.timer) { clearInterval(music.timer); music.timer = null; }
    }
    document.addEventListener('visibilitychange', function () {
      if (!music.on) return;
      if (document.hidden) { if (ctx && ctx.state === 'running') ctx.suspend(); if (music.el) music.el.pause(); }
      else { if (ctx && ctx.state === 'suspended') ctx.resume(); if (music.el && music.useEl) music.el.play().catch(function () { }); }
    });
    return { sfx: sfx, start: start, stop: stop, unlock: unlock, isOn: function () { return music.on; } };
  })();

  /* ------------------------------------------------------------------------
     FALLING PETALS (canvas, lightweight, pauses when hidden)
     ------------------------------------------------------------------------ */
  var Petals = (function () {
    var cv = $('petals'), g = cv.getContext('2d'), W = 0, H = 0, dpr = 1, list = [], sprites = [], running = false, last = 0;
    var ambient = 0, spawnAcc = 0, burst = 0;
    var small = window.innerWidth < 600;

    function sprite(c1, c2, size) {
      var s = document.createElement('canvas'); s.width = s.height = size * 2;
      var x = s.getContext('2d'); x.translate(size, size);
      var gr = x.createLinearGradient(0, size * .9, 0, -size * .9); gr.addColorStop(0, c2); gr.addColorStop(1, c1);
      x.fillStyle = gr; x.beginPath();
      x.moveTo(0, size * .9);
      x.bezierCurveTo(size * .95, size * .5, size * .8, -size * .6, 0, -size * .9);
      x.bezierCurveTo(-size * .8, -size * .6, -size * .95, size * .5, 0, size * .9);
      x.fill();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, size * .7); x.quadraticCurveTo(size * .1, 0, 0, -size * .6); x.stroke();
      return s;
    }
    function init() {
      var cols = [['#fde4ea', '#f3b3c4'], ['#fbd3dd', '#ef9fb5'], ['#fff1ec', '#f6cfc4'], ['#f5dbe9', '#d9a5c4'], ['#fff6e2', '#ecd49a'], ['#ffeef2', '#f7bfce']];
      sprites = cols.map(function (c) { return sprite(c[0], c[1], 22); });
      resize();
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(fromTop) {
      var sz = (small ? 9 : 11) + Math.random() * (small ? 11 : 15);
      return {
        x: Math.random() * W, y: fromTop ? -30 - Math.random() * 60 : Math.random() * H,
        s: sz, vy: 22 + Math.random() * 34 + sz * .6, vx: (Math.random() - .5) * 16,
        a: Math.random() * 6.28, va: (Math.random() - .5) * 1.4,
        ph: Math.random() * 6.28, sw: 14 + Math.random() * 26, fl: Math.random() * 6.28, vf: .8 + Math.random() * 1.6,
        sp: sprites[(Math.random() * sprites.length) | 0], o: .55 + Math.random() * .4
      };
    }
    function target() { return REDUCED ? 0 : ambient; }
    function frame(now) {
      if (!running) return;
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      if (document.hidden) { requestAnimationFrame(frame); return; }
      /* keep ambient population */
      var want = target();
      if (list.length < want && Math.random() < dt * 3) list.push(make(true));
      if (burst > 0 && !REDUCED) { spawnAcc += dt * 28; burst -= dt; while (spawnAcc >= 1) { list.push(make(true)); spawnAcc -= 1; } }
      g.clearRect(0, 0, W, H);
      for (var i = list.length - 1; i >= 0; i--) {
        var p = list[i];
        p.ph += dt * .9; p.a += p.va * dt; p.fl += p.vf * dt;
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.ph) * p.sw) * dt;
        if (p.y > H + 40 || p.x < -60 || p.x > W + 60) { if (list.length > want || burst > 0 && list.length > want + 60) { list.splice(i, 1); continue; } p.y = -30; p.x = Math.random() * W; }
        g.save(); g.globalAlpha = p.o; g.translate(p.x, p.y); g.rotate(p.a); g.scale(Math.max(.25, Math.abs(Math.cos(p.fl))) , 1);
        g.drawImage(p.sp, -p.s / 2, -p.s / 2, p.s, p.s);
        g.restore();
      }
      requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
    return {
      init: function () { init(); start(); window.addEventListener('resize', resize); },
      ambient: function (n) { ambient = small ? Math.round(n * .7) : n; },
      burst: function (secs) { burst = Math.max(burst, secs); },
      seed: function (n) { for (var i = 0; i < n; i++) list.push(make(false)); }
    };
  })();

  /* ------------------------------------------------------------------------
     TAP PETALS — a little puff of petals wherever she clicks or taps.
     • Works on every screen (opening, garden, notes, music player, finale)
       because the listener is on the whole document and the canvas sits above all.
     • Pure canvas: no DOM elements are created, so nothing can pile up.
     • Capped, throttled, stops its own animation loop when nothing is left.
     • Never blocks taps (pointer-events: none) and never calls preventDefault.
     • With "reduce motion" on, petals just fade softly in place (no travel/spin).
     ------------------------------------------------------------------------ */
  var TapPetals = (function () {
    var cv = $('tapPetals'), g = cv && cv.getContext && cv.getContext('2d');
    if (!g) return { init: function () { }, count: function () { return 0; }, spawn: function () { } };
    var W = 0, H = 0, dpr = 1, list = [], sprites = [], running = false, last = 0, lastSpawn = 0;
    var SW = 56, SH = 64; /* sprite size in px (drawn smaller, so it stays crisp) */

    /* One petal picture: a soft teardrop with a tiny notch at the tip, a gentle
       gradient (deeper at the base, paler at the tip) and a faint centre vein. */
    function sprite(tip, base, edge) {
      var s = document.createElement('canvas'); s.width = SW; s.height = SH;
      var x = s.getContext('2d'), w = SW / 2 - 3, h = SH / 2 - 3;
      x.translate(SW / 2, SH / 2);
      var gr = x.createLinearGradient(0, h, 0, -h); gr.addColorStop(0, base); gr.addColorStop(.55, tip); gr.addColorStop(1, tip);
      x.beginPath();
      x.moveTo(0, h);
      x.bezierCurveTo(w * .55, h * .55, w * 1.02, -h * .15, w * .46, -h * .86);
      x.quadraticCurveTo(w * .2, -h * .8, 0, -h * .58);
      x.quadraticCurveTo(-w * .2, -h * .8, -w * .46, -h * .86);
      x.bezierCurveTo(-w * 1.02, -h * .15, -w * .55, h * .55, 0, h);
      x.closePath();
      x.fillStyle = gr; x.fill();
      x.lineWidth = 1; x.strokeStyle = edge; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1;
      x.beginPath(); x.moveTo(0, h * .8); x.quadraticCurveTo(w * .12, 0, 0, -h * .45); x.stroke();
      return s;
    }
    function init() {
      /* [tip colour, base colour, edge colour]: whites, creams, blush, soft pinks, a touch of lilac */
      [['#ffffff', '#fbdfe6', 'rgba(226,150,172,.35)'],
       ['#fffaf2', '#f6d9cf', 'rgba(214,160,140,.35)'],
       ['#ffe6ec', '#f4b3c5', 'rgba(220,120,150,.40)'],
       ['#fdd5e0', '#ec9bb3', 'rgba(205,110,140,.40)'],
       ['#fff8e6', '#f2e2b8', 'rgba(200,170,100,.35)'],
       ['#f6eafa', '#dcbce5', 'rgba(170,130,190,.35)'],
       ['#fff1f5', '#f8c9d6', 'rgba(222,140,165,.35)']
      ].forEach(function (c) { sprites.push(sprite(c[0], c[1], c[2])); });
      resize();
      window.addEventListener('resize', resize);
      window.addEventListener('orientationchange', resize);

      if (!window.PointerEvent) { /* very old browsers: plain clicks */
        document.addEventListener('click', function (e) { spawn(e.clientX, e.clientY); }, true);
        return;
      }
      /* tap = finger goes down AND comes up in nearly the same place, quickly.
         (A swipe/scroll moves further, so it doesn't make petals while scrolling.) */
      var down = null;
      document.addEventListener('pointerdown', function (e) { if (e.isPrimary) down = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });
      document.addEventListener('pointerup', function (e) {
        if (!e.isPrimary || !down) return;
        var d = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
        down = null;
        if (d < 14 && (e.pointerType !== 'touch' || dt < 700)) spawn(e.clientX, e.clientY);
      }, { capture: true, passive: true });
      document.addEventListener('pointercancel', function () { down = null; }, { capture: true, passive: true });
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    function spawn(x, y) {
      var now = performance.now();
      if (now - lastSpawn < 45) return;           /* ignore double-fired events */
      lastSpawn = now;
      var small = W < 600, MAX = small ? 64 : 110;
      var n = REDUCED ? 4 : (small ? 6 : 8) + ((Math.random() * 3) | 0);
      n = Math.max(3, n - Math.floor(list.length / 28));  /* fewer petals if she taps like crazy */
      var over = list.length + n - MAX;
      if (over > 0) list.splice(0, over);          /* drop the oldest ones: the list can never grow past MAX */
      for (var i = 0; i < n; i++) {
        var a = rnd(0, 6.2832), sp = rnd(35, 120), size = rnd(15, 30) * (small ? .9 : 1);
        var p = {
          x: x + Math.cos(a) * rnd(0, 10), y: y + Math.sin(a) * rnd(0, 10),
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .8 - 28,
          rise: rnd(14, 34), sway: rnd(12, 30), ph: rnd(0, 6.28),
          rot: rnd(0, 6.28), vr: rnd(1, 3.2) * (Math.random() < .5 ? -1 : 1),
          fl: rnd(0, 6.28), vf: rnd(1.5, 3.4),
          s: size, life: 0, max: REDUCED ? .95 : rnd(1.7, 2.8),
          sp: sprites[(Math.random() * sprites.length) | 0]
        };
        if (REDUCED) { /* no travel, no spin: a soft fade right around the tap */
          var ra = (i / n) * 6.2832; p.x = x + Math.cos(ra) * rnd(16, 30); p.y = y + Math.sin(ra) * rnd(16, 30);
          p.vx = p.vy = p.rise = p.sway = p.vr = p.vf = 0; p.fl = 0;
        }
        list.push(p);
      }
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    }

    function frame(now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      g.clearRect(0, 0, W, H);
      for (var i = list.length - 1; i >= 0; i--) {
        var p = list[i]; p.life += dt;
        var t = p.life / p.max;
        if (t >= 1) { list.splice(i, 1); continue; }
        /* fly out, slow down, then drift gently upward with a little sway */
        var k = 1 - Math.exp(-1.6 * dt);
        p.ph += dt * 2.2;
        p.vx += (Math.sin(p.ph) * p.sway - p.vx) * k;
        p.vy += (-p.rise - p.vy) * k;
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt; p.vr *= (1 - .25 * dt); p.fl += p.vf * dt;
        /* fade in fast, hold, then melt away */
        var a = Math.min(1, t / .08) * (t < .5 ? 1 : 1 - (t - .5) / .5);
        a = a * a * (3 - 2 * a);
        var grow = REDUCED ? 1 : Math.min(1, .55 + t / .18 * .45);
        var sx = REDUCED ? 1 : Math.max(.32, Math.abs(Math.cos(p.fl)));
        var w = p.s * grow, h = w * (SH / SW);
        g.save(); g.globalAlpha = a * .95; g.translate(p.x, p.y); g.rotate(p.rot); g.scale(sx, 1);
        g.drawImage(p.sp, -w / 2, -h / 2, w, h);
        g.restore();
      }
      if (list.length) requestAnimationFrame(frame);
      else { running = false; g.clearRect(0, 0, W, H); }   /* nothing left: stop the loop completely */
    }
    return { init: init, spawn: spawn, count: function () { return list.length; } };
  })();

  /* ------------------------------------------------------------------------
     BOUQUET — composition like a luxury florist: hero roses/peonies in the
     centre, orchids & volume flowers around them, tall lilies and spires above,
     small fillers tucked into the gaps, greenery, wrapping, satin ribbon.
     ------------------------------------------------------------------------ */
  var VB = { w: 600, h: 900 }, CX = 300, CY = 332, RX = 268, RY = 270, FOCUS = { x: 300, y: 702 };

  var INNER = ['rose-red', 'peony', 'rose-pink', 'dahlia', 'rose-white', 'camellia', 'ranunculus', 'rose-lavender', 'gardenia', 'lisianthus', 'rose-yellow', 'ranunculus-asiaticus'];
  var MID = ['hydrangea', 'orchid-phalaenopsis', 'sunflower', 'carnation', 'magnolia', 'orchid-cattleya', 'anemone-coronaria', 'gerbera', 'lotus', 'iris', 'chrysanthemum', 'poppy', 'hibiscus', 'anemone', 'protea', 'zinnia', 'marigold', 'alstroemeria'];
  var TALL = ['stargazer', 'lily-white', 'delphinium', 'lily-pink', 'gloriosa', 'foxglove', 'tulip', 'lavender', 'calla-lily', 'larkspur', 'wisteria', 'sweet-pea', 'bluebell', 'lilac', 'bleeding-heart', 'stock', 'freesia'];
  var FILL = ['cosmos', 'forget-me-not', 'cherry-blossom', 'scabiosa', 'primrose', 'sweet-william', 'daisy', 'hellebore', 'bellflower', 'celosia', 'buttercup', 'aster', 'plumeria', 'pansy', 'queen-annes-lace', 'violet', 'yarrow', 'snowdrop', 'babys-breath'];

  function layout() {
    /* sanity: every configured flower must appear exactly once in the composition lists */
    var listed = INNER.concat(MID, TALL, FILL), seen = {}, extra = [];
    listed.forEach(function (id) { seen[id] = true; });
    FLOWERS.forEach(function (fl) { if (!seen[fl.id]) extra.push(fl.id); });
    /* flowers added later by editing config go into the filler list automatically */
    var fill = FILL.filter(function (id) { return BYID[id]; }).concat(extra);
    var inner = INNER.filter(function (id) { return BYID[id]; }), mid = MID.filter(function (id) { return BYID[id]; }), tall = TALL.filter(function (id) { return BYID[id]; });
    var n = inner.length + mid.length + tall.length + fill.length;

    /* sunflower-spiral slots inside a soft dome */
    var slots = [], i;
    for (i = 0; i < n; i++) {
      var rr = Math.sqrt((i + .5) / n), a = i * 2.39996323, ux = rr * Math.cos(a), uy = rr * Math.sin(a);
      if (uy > 0) uy *= .84;
      slots.push({ x: CX + ux * RX, y: CY + uy * RY, r: rr });
    }
    slots.sort(function (a, b) { return a.r - b.r; });
    var rnd = mulberry(1407);
    var out = [], k = 0;
    inner.forEach(function (id) { out.push({ id: id, s: slots[k++], zone: 'inner' }); });
    var midSlots = slots.slice(k, k + mid.length); k += mid.length;
    shuffle(mid, rnd).forEach(function (id, j) { out.push({ id: id, s: midSlots[j], zone: 'mid' }); });
    var outer = slots.slice(k).sort(function (a, b) { return a.y - b.y; });
    var tallSlots = outer.slice(0, tall.length), fillSlots = outer.slice(tall.length);
    shuffle(tall, rnd).forEach(function (id, j) { out.push({ id: id, s: tallSlots[j], zone: 'tall' }); });
    shuffle(fill, rnd).forEach(function (id, j) { out.push({ id: id, s: fillSlots[j], zone: 'fill' }); });
    return out;
  }

  /* -------- greenery, wrapping and ribbon (hand-built SVG) -------- */
  function eucalyptus(angleDeg, len, rnd) {
    var a = angleDeg * Math.PI / 180, x0 = FOCUS.x, y0 = FOCUS.y - 40;
    var ex = x0 + Math.sin(a) * len, ey = y0 - Math.cos(a) * len, bend = (rnd() - .5) * 60;
    var cx = (x0 + ex) / 2 + Math.cos(a) * bend, cy = (y0 + ey) / 2 + Math.sin(a) * bend;
    var s = '<path d="M' + x0 + ' ' + y0 + 'Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '" fill="none" stroke="#8c7a68" stroke-width="2.6" stroke-linecap="round"/>';
    var leaves = 13, i;
    for (i = 3; i <= leaves; i++) {
      var t = i / leaves, px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * ex, py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * ey;
      var tx = 2 * (1 - t) * (cx - x0) + 2 * t * (ex - cx), ty = 2 * (1 - t) * (cy - y0) + 2 * t * (ey - cy), ang = Math.atan2(ty, tx) * 180 / Math.PI;
      var size = 20 - t * 9 + rnd() * 4, col = ['#9db8a2', '#86a58f', '#b3c9b5', '#7e9c88'][(rnd() * 4) | 0];
      [-1, 1].forEach(function (sd) {
        var la = ang + sd * (52 + rnd() * 22);
        s += '<g transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ') rotate(' + la.toFixed(0) + ')"><ellipse cx="' + (size * .55).toFixed(1) + '" cy="0" rx="' + (size * .6).toFixed(1) + '" ry="' + (size * .42).toFixed(1) + '" fill="' + col + '" stroke="#5f7d68" stroke-opacity=".35" stroke-width=".6"/><path d="M0 0L' + (size * 1.05).toFixed(1) + ' 0" stroke="#e6efe6" stroke-opacity=".55" stroke-width=".6"/></g>';
      });
    }
    return s;
  }
  function fern(angleDeg, len) {
    var a = angleDeg * Math.PI / 180, x0 = FOCUS.x, y0 = FOCUS.y - 60, s = '', i;
    var ex = x0 + Math.sin(a) * len, ey = y0 - Math.cos(a) * len;
    s += '<path d="M' + x0 + ' ' + y0 + 'Q' + ((x0 + ex) / 2 + 14 * Math.cos(a)).toFixed(1) + ' ' + ((y0 + ey) / 2).toFixed(1) + ' ' + ex.toFixed(1) + ' ' + ey.toFixed(1) + '" fill="none" stroke="#6f9170" stroke-width="1.6"/>';
    for (i = 4; i < 26; i++) {
      var t = i / 26, px = x0 + (ex - x0) * t + 7 * Math.cos(a) * Math.sin(t * 3), py = y0 + (ey - y0) * t, w = 15 * (1 - t) + 3;
      [-1, 1].forEach(function (sd) {
        s += '<ellipse cx="' + (px + sd * w * .5).toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="' + (w * .5).toFixed(1) + '" ry="2.1" transform="rotate(' + (sd * -28 + angleDeg * .6).toFixed(0) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" fill="' + (i % 2 ? '#7da17c' : '#8fb28c') + '" opacity=".95"/>';
      });
    }
    return s;
  }
  function leafBig(x, y, rot, sc) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + sc + ')"><path d="M0 0C-26 -16 -30 -62 0 -90C30 -62 26 -16 0 0Z" fill="url(#gLeaf)" stroke="#4d6f56" stroke-opacity=".5" stroke-width="1"/><path d="M0 -4L0 -80" stroke="#d6e6d4" stroke-opacity=".6" stroke-width="1.2"/><path d="M0 -26l-12 -10M0 -26l12 -10M0 -44l-14 -11M0 -44l14 -11M0 -62l-9 -8M0 -62l9 -8" stroke="#d6e6d4" stroke-opacity=".4" stroke-width=".8" fill="none"/></g>';
  }
  var CRINKLE = 'M40 556Q64 574 92 566Q122 544 150 566Q184 586 214 562Q244 546 272 568Q300 580 328 568Q356 546 388 562Q418 586 452 566Q480 546 508 566Q536 574 560 556L498 650L338 894L262 894L102 650Z';

  function buildBack(rnd, placed) {
    var s = '<defs>' +
      '<linearGradient id="gLeaf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#547a5e"/><stop offset="1" stop-color="#8fb394"/></linearGradient>' +
      '<linearGradient id="gPaper1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf2"/><stop offset=".6" stop-color="#f6e7da"/><stop offset="1" stop-color="#eed9cc"/></linearGradient>' +
      '<linearGradient id="gPaper2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbdfe5"/><stop offset="1" stop-color="#eeb9c6"/></linearGradient>' +
      '<linearGradient id="gPaper3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5c0cb"/><stop offset="1" stop-color="#c993a6"/></linearGradient>' +
      '<radialGradient id="gShadow"><stop offset="0" stop-color="#6b3a4a" stop-opacity=".26"/><stop offset="1" stop-color="#6b3a4a" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    /* soft ground shadow */
    s += '<ellipse cx="300" cy="884" rx="150" ry="14" fill="url(#gShadow)"/>';
    /* wrapping tissue (behind the flowers) */
    s += '<path d="' + CRINKLE + '" fill="url(#gPaper3)" transform="rotate(8 300 700) translate(8 4) scale(.99)" stroke="#a9697e" stroke-opacity=".3"/>';
    s += '<path d="' + CRINKLE + '" fill="url(#gPaper2)" transform="rotate(-7 300 700) translate(-6 2)" stroke="#c07088" stroke-opacity=".3"/>';
    s += '<path d="' + CRINKLE + '" fill="url(#gPaper1)" stroke="#c2a58e" stroke-opacity=".5"/>';
    s += '<path d="M120 575L270 880M200 566L284 880M300 580L300 880M400 566L316 880M480 575L330 880" stroke="#d9bfae" stroke-opacity=".45" fill="none"/>';
    /* greenery */
    var g = '', i;
    [-82, -66, -52, -38, -24, -10, 6, 20, 34, 48, 62, 76, 88, -30, 28].forEach(function (a, j) {
      g += eucalyptus(a + (rnd() - .5) * 8, 330 + (Math.abs(a) < 30 ? 235 : (Math.abs(a) < 60 ? 150 : 40)) + rnd() * 30, rnd);
    });
    [-70, -44, 40, 66].forEach(function (a) { g += fern(a, 440 - Math.abs(a) * 1.4 + rnd() * 20); });
    s += '<g>' + g + '</g>';
    /* big leaves low on both sides (salal) */
    s += leafBig(214, 640, -62, 1.05) + leafBig(386, 640, 62, 1.05) + leafBig(180, 606, -78, .95) + leafBig(420, 606, 78, .95) + leafBig(150, 560, -88, .75) + leafBig(450, 560, 88, .75);
    /* stems */
    var stems = '';
    placed.forEach(function (p) {
      var x = p.x, y = p.y, c1x = x + (FOCUS.x - x) * .12, c1y = y + (FOCUS.y - y) * .5;
      stems += '<path d="M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'Q' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + (FOCUS.x + (x - 300) * .05).toFixed(1) + ' ' + FOCUS.y + '" fill="none" stroke="' + (rnd() > .5 ? '#7fa07f' : '#6c906f') + '" stroke-width="' + (3 + rnd() * 1.6).toFixed(1) + '" stroke-linecap="round"/>';
    });
    s += '<g>' + stems + '</g>';
    return s;
  }
  function buildFront() {
    var s = '<defs>' +
      '<linearGradient id="gWrapA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf2"/><stop offset="1" stop-color="#f0dccf"/></linearGradient>' +
      '<linearGradient id="gWrapB" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcebee"/><stop offset="1" stop-color="#e9b9c6"/></linearGradient>' +
      '<linearGradient id="gSatin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6b4c1"/><stop offset=".45" stop-color="#cf8d9f"/><stop offset="1" stop-color="#b66f85"/></linearGradient>' +
      '<linearGradient id="gSatin2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1c9d3"/><stop offset=".5" stop-color="#d79bab"/><stop offset="1" stop-color="#b76d83"/></linearGradient>' +
      '</defs>';
    /* front wrap: two overlapping flaps */
    s += '<path d="M104 646Q208 664 300 704L262 896L216 896Z" fill="url(#gWrapB)" stroke="#c78a9d" stroke-opacity=".5"/>';
    s += '<path d="M496 646Q392 664 300 704L338 896L384 896Z" fill="url(#gWrapB)" stroke="#c78a9d" stroke-opacity=".5"/>';
    s += '<path d="M118 650Q210 666 300 704Q390 666 482 650L340 896L260 896Z" fill="url(#gWrapA)" stroke="#c2a58e" stroke-opacity=".55"/>';
    s += '<path d="M300 706L270 894M300 706L330 894M210 676L268 892M390 676L332 892" stroke="#d3b9a6" stroke-opacity=".6" fill="none"/>';
    s += '<path d="M118 650Q210 666 300 704Q390 666 482 650" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>';
    /* satin ribbon band */
    s += '<path d="M136 700Q300 748 464 700L466 736Q300 788 134 736Z" fill="url(#gSatin)" stroke="#a45b72" stroke-opacity=".5" stroke-width=".8"/>';
    s += '<path d="M138 706Q300 752 462 706" fill="none" stroke="#fbe4ea" stroke-opacity=".7" stroke-width="1.4"/><path d="M137 733Q300 783 463 733" fill="none" stroke="#e6cf9b" stroke-opacity=".9" stroke-width="1"/>';
    /* tails */
    s += '<path d="M290 744C268 800 252 840 222 876L246 884L270 862L276 890C296 836 312 790 322 748Z" fill="url(#gSatin2)" stroke="#a45b72" stroke-opacity=".5" stroke-width=".8"/>';
    s += '<path d="M312 744C336 790 352 830 386 866L360 876L346 856L336 886C316 838 296 792 288 748Z" fill="url(#gSatin2)" stroke="#a45b72" stroke-opacity=".5" stroke-width=".8"/>';
    s += '<path d="M274 770L262 840M326 770L342 836" stroke="#fbe4ea" stroke-opacity=".5" fill="none"/>';
    /* bow loops */
    s += '<path d="M300 730C262 684 188 690 196 736C204 778 268 758 300 730Z" fill="url(#gSatin2)" stroke="#a45b72" stroke-opacity=".55" stroke-width=".9"/>';
    s += '<path d="M300 730C338 684 412 690 404 736C396 778 332 758 300 730Z" fill="url(#gSatin2)" stroke="#a45b72" stroke-opacity=".55" stroke-width=".9"/>';
    s += '<path d="M290 728C262 700 222 702 218 728M310 728C338 700 378 702 382 728" fill="none" stroke="#fbe4ea" stroke-opacity=".6" stroke-width="1.2"/>';
    s += '<ellipse cx="300" cy="731" rx="17" ry="15" fill="url(#gSatin)" stroke="#a45b72" stroke-opacity=".6" stroke-width=".9"/><path d="M290 726Q300 720 310 726" fill="none" stroke="#fbe4ea" stroke-opacity=".7"/>';
    /* the gold cord that holds the hidden heart */
    s += '<path d="M310 738C330 752 344 768 342 796" fill="none" stroke="#d4ae62" stroke-width="1.3" stroke-linecap="round"/>';
    return s;
  }

  /* ---------------- build the DOM ---------------- */
  var bouquet = $('bouquet'), flowerEls = {}, placedList = [];
  function build() {
    var comp = layout(), rnd = mulberry(77), rot = mulberry(2024);
    var N = comp.length, innerIdx = 0;
    placedList = comp.map(function (c) { return { id: c.id, x: c.s.x, y: c.s.y, r: c.s.r, zone: c.zone }; });

    var back = '<svg class="layer back" viewBox="0 0 ' + VB.w + ' ' + VB.h + '" aria-hidden="true" focusable="false">' + buildBack(rnd, placedList) + '</svg>';
    var front = '<svg class="layer front" viewBox="0 0 ' + VB.w + ' ' + VB.h + '" aria-hidden="true" focusable="false">' + buildFront() + '</svg>';
    bouquet.innerHTML = back;

    comp.forEach(function (c, idx) {
      var fl = BYID[c.id], m = ART.meta[c.id], x = c.s.x, y = c.s.y, size, rotDeg;
      if (c.zone === 'inner') size = 118 - idx * 1.3; else if (c.zone === 'mid') size = 96 - (c.s.r - .45) * 10; else if (c.zone === 'tall') size = 98; else size = 76;
      if (m.hit === 'tall' || m.hit === 'cup' || m.dir) rotDeg = ((x - CX) / RX) * 18 + (rot() - .5) * 8;
      else rotDeg = rot() * 360;
      var b = el('button', 'flower');
      b.type = 'button'; b.dataset.id = c.id;
      b.style.left = (x / VB.w * 100).toFixed(3) + '%'; b.style.top = (y / VB.h * 100).toFixed(3) + '%';
      b.style.width = (size / VB.w * 100).toFixed(3) + '%';
      b.style.setProperty('--rot', rotDeg.toFixed(1) + 'deg');
      b.style.setProperty('--z', String(Math.round(100 - c.s.r * 60) + (c.zone === 'inner' ? 20 : 0)));
      b.style.setProperty('--d', (.25 + (1 - c.s.r) * .0 + idx * .028 + c.s.r * .5).toFixed(2) + 's');
      b.innerHTML = ART.svg(c.id);
      b.setAttribute('aria-label', fl.name);
      bouquet.appendChild(b);
      flowerEls[c.id] = b;
    });
    bouquet.insertAdjacentHTML('beforeend', front);

    /* the hidden heart, tied to the ribbon */
    var h = el('button', 'heart-charm');
    h.type = 'button'; h.id = 'heartBtn'; h.setAttribute('aria-label', 'A tiny golden heart tied to the ribbon');
    h.innerHTML = '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M12 0v3" stroke="#d4ae62" stroke-width="1.4" fill="none"/><path d="M12 28C3 21 2 14 5 10.5c3-3 6-1.5 7 1 1-2.5 4-4 7-1 3 3.5 2 10.5-7 17.5z" fill="url(#hg)" stroke="#a97a2a" stroke-width=".9"/><path d="M7 12c1-1.6 3-1.8 4-.4" stroke="#fff6d8" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".85"/><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6df9a"/><stop offset=".5" stop-color="#d8b162"/><stop offset="1" stop-color="#b98a35"/></linearGradient></defs></svg>';
    h.style.setProperty('--z', '140');
    bouquet.appendChild(h);
    if (state.heart) h.classList.add('found');
    FLOWERS.forEach(function (fl) { if (isFound(fl.id) && flowerEls[fl.id]) flowerEls[fl.id].classList.add('found'); });
  }

  /* ------------------------------------------------------------------------
     discovery counter / HUD
     ------------------------------------------------------------------------ */
  function updateHUD(animate) {
    var n = state.found.length, T = CFG.texts;
    $('countNow').textContent = n;
    $('countTotal').textContent = TOTAL;
    $('countLabel').textContent = T.counterSuffix;
    $('progressBar').style.width = (n / TOTAL * 100) + '%';
    var pr = $('progress'); pr.setAttribute('aria-valuenow', n); pr.setAttribute('aria-valuemax', TOTAL);
    $('bloomText').textContent = n === 0 ? T.bloomNone : (n >= TOTAL ? T.bloomAll : T.bloomToday(n));
    if (animate) { var b = $('countNow'); b.classList.add('pop'); setTimeout(function () { b.classList.remove('pop'); }, 450); }
    var all = n >= TOTAL;
    $('surpriseBtn').hidden = all; $('letterBtn').hidden = !all;
    $('stage').classList.toggle('glow', all);
    if (n > 0) $('hint').classList.add('gone');
  }

  /* ------------------------------------------------------------------------
     sparkles
     ------------------------------------------------------------------------ */
  function burstAt(flowerEl) {
    if (REDUCED) return;
    var br = bouquet.getBoundingClientRect(), r = flowerEl.getBoundingClientRect();
    var cx = r.left + r.width / 2 - br.left, cy = r.top + r.height / 2 - br.top, i;
    for (i = 0; i < 12; i++) {
      var d = el('i', 'spark-burst'), ang = Math.random() * 6.28, dist = r.width * (.45 + Math.random() * .5);
      d.style.left = cx + 'px'; d.style.top = cy + 'px';
      d.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px'); d.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(0) + 'px');
      bouquet.appendChild(d); setTimeout((function (n) { return function () { n.remove(); }; })(d), 950);
    }
  }
  function ambientSparkles() {
    if (REDUCED) return;
    setInterval(function () {
      if (document.hidden || !document.body.classList.contains('in-garden') || document.documentElement.classList.contains('lock')) return;
      var un = FLOWERS.filter(function (fl) { return !isFound(fl.id); });
      var pool = un.length ? un : FLOWERS, fl = pool[(Math.random() * pool.length) | 0], fe = flowerEls[fl.id];
      if (!fe) return;
      fe.classList.remove('twinkle'); void fe.offsetWidth; fe.classList.add('twinkle');
      var br = bouquet.getBoundingClientRect(), r = fe.getBoundingClientRect();
      var s = el('i', 'spark-fx'); s.style.left = (r.left - br.left + r.width * (.25 + Math.random() * .5)) + 'px'; s.style.top = (r.top - br.top + r.height * (.2 + Math.random() * .5)) + 'px';
      bouquet.appendChild(s); setTimeout(function () { s.remove(); }, 1900);
    }, 1300);
  }
  function introSparkles() {
    var box = $('introSparkles'), i;
    for (i = 0; i < 16; i++) {
      var s = el('i', 'spark'); s.style.left = (6 + Math.random() * 88) + '%'; s.style.top = (4 + Math.random() * 92) + '%';
      s.style.animationDelay = (Math.random() * 4).toFixed(2) + 's'; s.style.animationDuration = (2.2 + Math.random() * 2.2).toFixed(2) + 's';
      var z = .6 + Math.random() * .9; s.style.width = s.style.height = (12 * z) + 'px';
      box.appendChild(s);
    }
  }

  /* ------------------------------------------------------------------------
     NOTE CARD
     ------------------------------------------------------------------------ */
  var noteLayer = $('noteLayer'), noteEl = $('note'), typing = null, lastOpener = null, currentNoteId = null, pendingFinale = false;
  function lockScroll(on) { document.documentElement.classList.toggle('lock', on); }
  function setInert(on) {
    ['garden', 'hud', 'dock', 'fabs'].forEach(function (id) {
      var e = $(id); if (!e) return; if (on) { e.setAttribute('inert', ''); e.setAttribute('aria-hidden', 'true'); } else { e.removeAttribute('inert'); e.removeAttribute('aria-hidden'); }
    });
  }
  function typeText(target, text, instant, onDone) {
    if (typing) { clearTimeout(typing.t); typing = null; }
    var words = text.split(/(\s+)/), spans = [];
    target.innerHTML = words.map(function (w) { if (/^\s+$/.test(w) || w === '') return w; var i = spans.length; spans.push(1); return '<span class="w">' + esc(w) + '</span>'; }).join('');
    var nodes = target.querySelectorAll('.w'), i = 0;
    if (instant || REDUCED) { nodes.forEach(function (n) { n.classList.add('on'); }); if (onDone) onDone(); return; }
    var gap = Math.max(34, Math.min(95, 3200 / nodes.length));
    typing = { done: false };
    function finish() { nodes.forEach(function (n) { n.classList.add('on'); }); if (typing) { clearTimeout(typing.t); typing = null; } if (onDone) onDone(); }
    typing.finish = finish;
    (function step() {
      if (!typing) return;
      if (i >= nodes.length) { typing = null; if (onDone) setTimeout(onDone, 500); return; }
      nodes[i++].classList.add('on');
      typing.t = setTimeout(step, gap + (/[.,!?…]$/.test(nodes[i - 1].textContent) ? 160 : 0));
    })();
  }
  function showNote(o) {
    /* o: { title, kicker, hello, text, sign, medal, instant, opener, id } */
    $('noteTitle').textContent = o.title;
    $('noteKicker').textContent = o.kicker;
    $('noteHello').textContent = o.hello;
    $('noteMedal').innerHTML = o.medal;
    var sign = $('noteSign'); sign.textContent = o.sign; sign.classList.remove('on');
    noteEl.scrollTop = 0;
    noteLayer.classList.add('open'); noteLayer.setAttribute('aria-hidden', 'false');
    lockScroll(true); setInert(true);
    lastOpener = o.opener || null; currentNoteId = o.id || null;
    typeText($('noteText'), o.text, o.instant, function () { sign.classList.add('on'); });
    if (o.instant) sign.classList.add('on');
    setTimeout(function () { try { noteEl.focus({ preventScroll: true }); } catch (e) { } }, 60);
  }
  function closeNote() {
    if (!noteLayer.classList.contains('open')) return;
    if (typing) { clearTimeout(typing.t); typing = null; }
    noteLayer.classList.remove('open'); noteLayer.setAttribute('aria-hidden', 'true');
    lockScroll(false); setInert(false);
    Object.keys(flowerEls).forEach(function (id) { flowerEls[id].classList.remove('selected'); });
    if (lastOpener) { try { lastOpener.focus({ preventScroll: true }); } catch (e) { } }
    currentNoteId = null;
    if (pendingFinale) { pendingFinale = false; setTimeout(startFinale, 900); }
  }
  function openFlower(id, opener) {
    var fl = BYID[id], fe = flowerEls[id]; if (!fl || !fe) return;
    var firstTime = !isFound(id);
    if (firstTime) {
      state.found.push(id); save();
      fe.classList.add('found'); updateHUD(true);
      Sound.sfx('discover'); burstAt(fe);
      if (state.found.length >= TOTAL) pendingFinale = true;
      else if (state.found.length === Math.ceil(TOTAL / 2) && !state.heart) setTimeout(function () { toast(CFG.texts.whisperHeart, 4200); }, 1800);
    } else Sound.sfx('open');
    Object.keys(flowerEls).forEach(function (k) { flowerEls[k].classList.remove('selected'); });
    fe.classList.add('selected'); fe.classList.remove('pulse'); void fe.offsetWidth; fe.classList.add('pulse');
    var tail = isFound(id) ? '' : '';
    showNote({
      id: id, opener: opener || fe, instant: !firstTime,
      title: fl.name, kicker: CFG.texts.noteKicker(fl.n, TOTAL),
      hello: CFG.herName + ',', text: fl.note, sign: CFG.signOff,
      medal: ART.svg(id, 'medal-art')
    });
  }
  function openHeart() {
    var first = !state.heart;
    state.heart = true; save();
    var hb = $('heartBtn'); hb.classList.add('found');
    Sound.sfx('heart');
    var H = CFG.hiddenHeart;
    showNote({
      id: null, opener: hb, instant: !first,
      title: H.title, kicker: CFG.texts.secretKicker, hello: CFG.herName + ',', text: H.note, sign: CFG.signOff,
      medal: '<svg viewBox="0 0 24 30" aria-hidden="true" style="width:62%;height:62%;margin:0"><path d="M12 28C3 21 2 14 5 10.5c3-3 6-1.5 7 1 1-2.5 4-4 7-1 3 3.5 2 10.5-7 17.5z" fill="#d8b162" stroke="#a97a2a" stroke-width=".9"/><path d="M7 12c1-1.6 3-1.8 4-.4" stroke="#fff6d8" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>'
    });
    if (first) { Petals.burst(2.2); }
  }

  /* ------------------------------------------------------------------------
     toast
     ------------------------------------------------------------------------ */
  var toastT = null;
  function toast(msg, ms) {
    var t = $('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, ms || 3200);
  }

  /* ------------------------------------------------------------------------
     FINALE
     ------------------------------------------------------------------------ */
  var finale = $('finale'), finaleTimers = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); finaleTimers.push(t); }
  function startFinale() {
    var F = CFG.finale, lines = $('finaleLines');
    finaleTimers.forEach(clearTimeout); finaleTimers = [];
    finale.classList.remove('reading');
    lines.innerHTML = F.intro.map(function (t) { return '<p>' + esc(t.replace('{count}', TOTAL)) + '</p>'; }).join('');
    $('finaleOpen').textContent = F.openButton; $('finaleOpen').classList.remove('on');
    finale.classList.add('open'); finale.setAttribute('aria-hidden', 'false');
    lockScroll(true); setInert(true);
    Sound.sfx('unlock'); Petals.ambient(30); Petals.burst(5);
    var ps = lines.querySelectorAll('p');
    ps.forEach(function (p, i) { later(function () { p.classList.add('on'); }, 1400 + i * (REDUCED ? 0 : 2600)); });
    later(function () { $('finaleOpen').classList.add('on'); try { $('finaleOpen').focus({ preventScroll: true }); } catch (e) { } }, 1400 + ps.length * (REDUCED ? 0 : 2600) + 600);
    state.finaleSeen = true; save();
  }
  function openLetter() {
    var F = CFG.finale, body = $('letterBody');
    finaleTimers.forEach(clearTimeout); finaleTimers = [];
    $('letterTitle').textContent = F.letterTitle;
    body.innerHTML = F.letter.map(function (t) { return '<p class="lp">' + esc(t) + '</p>'; }).join('');
    $('letterClosing').textContent = F.closing; $('letterSign').textContent = F.signature; $('finaleBack').textContent = F.closeButton;
    var sc = $('letterScroll'); sc.scrollTop = 0;
    ['letterClosing', 'letterSign', 'finaleBack'].forEach(function (id) { $(id).classList.remove('on'); });
    finale.classList.add('reading');
    Petals.ambient(34); Petals.burst(4);
    var ps = body.querySelectorAll('.lp');
    ps.forEach(function (p, i) { later(function () { p.classList.add('on'); }, 1500 + i * (REDUCED ? 0 : 900)); });
    var t = 1500 + ps.length * (REDUCED ? 0 : 900);
    later(function () { $('letterClosing').classList.add('on'); }, t);
    later(function () { $('letterSign').classList.add('on'); }, t + (REDUCED ? 0 : 900));
    later(function () { $('finaleBack').classList.add('on'); }, t + (REDUCED ? 0 : 1800));
    setTimeout(function () { try { $('letter').focus({ preventScroll: true }); } catch (e) { } }, 100);
    Sound.sfx('soft');
  }
  function closeFinale() {
    finaleTimers.forEach(clearTimeout); finaleTimers = [];
    finale.classList.remove('open', 'reading'); finale.setAttribute('aria-hidden', 'true');
    lockScroll(false); setInert(false); Petals.ambient(9);
    try { $('letterBtn').focus({ preventScroll: true }); } catch (e) { }
  }

  /* ------------------------------------------------------------------------
     rediscover (reset) with confirmation
     ------------------------------------------------------------------------ */
  var confirmEl = $('confirm');
  function openConfirm() {
    var T = CFG.texts;
    $('confirmTitle').textContent = T.rediscoverTitle; $('confirmBody').textContent = T.rediscoverBody;
    $('confirmYes').textContent = T.rediscoverYes; $('confirmNo').textContent = T.rediscoverNo;
    confirmEl.classList.add('open'); confirmEl.setAttribute('aria-hidden', 'false'); lockScroll(true); setInert(true);
    setTimeout(function () { $('confirmNo').focus({ preventScroll: true }); }, 60);
  }
  function closeConfirm() {
    confirmEl.classList.remove('open'); confirmEl.setAttribute('aria-hidden', 'true'); lockScroll(false); setInert(false);
    try { $('resetBtn').focus({ preventScroll: true }); } catch (e) { }
  }
  function doReset() {
    state.found = []; state.heart = false; state.finaleSeen = false; save();
    Object.keys(flowerEls).forEach(function (id) { flowerEls[id].classList.remove('found', 'selected'); });
    $('heartBtn').classList.remove('found');
    $('hint').classList.remove('gone');
    closeConfirm(); updateHUD(false); Petals.ambient(9);
    toast(CFG.texts.resetDone, 3200);
  }

  /* ------------------------------------------------------------------------
     tooltip (mouse hover → flower name)
     ------------------------------------------------------------------------ */
  var tip = $('tip');
  function showTip(fe, x, y) {
    var fl = BYID[fe.dataset.id]; tip.textContent = fl.name; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.classList.add('on');
  }
  function hideTip() { tip.classList.remove('on'); }

  /* ------------------------------------------------------------------------
     surprise me
     ------------------------------------------------------------------------ */
  function surprise() {
    var un = FLOWERS.filter(function (fl) { return !isFound(fl.id); });
    if (!un.length) { if (state.found.length >= TOTAL) startFinale(); return; }
    var fl = un[(Math.random() * un.length) | 0], fe = flowerEls[fl.id];
    var r = fe.getBoundingClientRect(), vh = window.innerHeight, off = r.top < 90 || r.bottom > vh - 90;
    if (off) { window.scrollTo({ top: window.scrollY + r.top - vh / 2 + r.height / 2, behavior: REDUCED ? 'auto' : 'smooth' }); }
    fe.classList.add('selected'); Sound.sfx('soft');
    setTimeout(function () { openFlower(fl.id, $('surpriseBtn')); }, off ? 650 : 380);
  }

  /* ------------------------------------------------------------------------
     MUSIC PLAYER — "Choose a song while you read ♡"
     • The song list comes from CFG.playlist (config.js); nothing here needs editing
       to add songs.
     • ONE <audio> element is used for everything (created on the first tap on Play,
       so nothing loads or plays by itself). Re-using the same element is what lets
       the next song start on its own on phones after she has pressed play once.
     • Missing / unsupported files never break the player: the song is marked
       "file missing", a gentle message is shown, and next/previous/auto-advance
       skip over it.
     ------------------------------------------------------------------------ */
  var Player = (function () {
    var list = (Array.isArray(CFG.playlist) ? CFG.playlist : []).filter(function (s) { return s && typeof s.src === 'string' && s.src.trim(); });
    var n = list.length, enabled = n > 0;
    var PC = CFG.player || {};
    var audio = null;          /* the single audio element */
    var idx = 0;               /* which song is selected */
    var loaded = -1;           /* which song is currently loaded in the audio element (-1 = none / failed) */
    var wantPlay = false;      /* "she wants music playing" (what the buttons show) */
    var seeking = false;       /* true while she drags the progress bar */
    var bad = {};              /* songs whose file could not be loaded */
    var skipDir = 0;           /* +1/-1 while moving with next/previous/auto-advance: failed songs get skipped */
    var tried = 0;             /* how many songs in a row have failed (stops us looping forever) */
    var note = '';             /* message to show once the skipped-to song is really playing */
    var dom = {}, opener = null;

    /* pastel colour sets for the drawn album art (used when a song has no cover picture) */
    var PALETTES = [
      { bg: ['#fde8ec', '#f9d3dc'], a: '#f4b8c8', b: '#fbdfe6', s: '#c98494' },
      { bg: ['#f3ebfa', '#e2d3f0'], a: '#cdb7e3', b: '#efe3f8', s: '#9a80b8' },
      { bg: ['#fff1e4', '#fadfd0'], a: '#f5c4b0', b: '#fff0e6', s: '#c9917a' },
      { bg: ['#eef5ea', '#dcead6'], a: '#bfd6b8', b: '#f5faf1', s: '#7fa079' }
    ];
    function artSvg(i) {
      var p = PALETTES[i % PALETTES.length], k, s = '<svg viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">';
      for (k = 0; k < 8; k++) s += '<path transform="rotate(' + (k * 45) + ')" d="M0 0C-12-6-14-30 0-39 14-30 12-6 0 0Z" fill="' + p.a + '" fill-opacity=".6"/>';
      for (k = 0; k < 5; k++) s += '<path transform="rotate(' + (k * 72 + 18) + ')" d="M0 0C-16-8-16-34 0-40 16-34 16-8 0 0Z" fill="' + p.b + '" stroke="' + p.s + '" stroke-opacity=".55" stroke-width="1"/>';
      s += '<circle r="6.5" fill="#e6cf9b" stroke="#b8924e" stroke-opacity=".5" stroke-width=".8"/><circle cx="-1.8" cy="-1.8" r="1.6" fill="#fff6d8"/>';
      s += '<circle cx="-40" cy="-38" r="1.6" fill="#fff"/><circle cx="41" cy="-30" r="1.2" fill="#fff"/><circle cx="36" cy="40" r="1.7" fill="#fff"/><circle cx="-36" cy="34" r="1.1" fill="#fff"/>';
      return s + '</svg>';
    }
    /* a <span> holding either the song's cover picture or the drawn flower art */
    function makeArt(i) {
      var p = PALETTES[i % PALETTES.length], box = el('span', 'art');
      box.style.background = 'linear-gradient(155deg,' + p.bg[0] + ',' + p.bg[1] + ')';
      var cover = list[i].cover;
      function drawn() { box.innerHTML = artSvg(i); }
      if (cover) {
        var img = new Image(); img.alt = ''; img.decoding = 'async';
        img.addEventListener('error', drawn);       /* cover missing? fall back to the drawn flower */
        img.src = cover; box.appendChild(img);
      } else drawn();
      return box;
    }

    function fmt(t) { if (!isFinite(t) || t < 0) return '0:00'; var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
    function say(msg) { dom.status.textContent = msg || ''; dom.status.classList.toggle('on', !!msg); }
    function titleOf(i) { return list[i].title || 'This song'; }

    /* ---- drawing the screen ---- */
    function setPct(p) { dom.seek.style.setProperty('--pct', Math.max(0, Math.min(100, p)).toFixed(2) + '%'); }
    function resetProgress() {
      dom.seek.value = 0; dom.seek.disabled = true; setPct(0); dom.seek.setAttribute('aria-valuetext', '0:00');
      dom.elapsed.textContent = '0:00'; dom.total.textContent = '--:--';
    }
    function paintTrack() {
      var s = list[idx];
      dom.song.textContent = s.title || 'Untitled'; dom.artist.textContent = s.artist || '';
      dom.art.innerHTML = ''; dom.art.appendChild(makeArt(idx));
      paintList();
      if ('mediaSession' in navigator && window.MediaMetadata) {    /* lock-screen / headphone controls */
        try { navigator.mediaSession.metadata = new MediaMetadata({ title: s.title || '', artist: s.artist || '', album: 'A Garden of Love', artwork: s.cover ? [{ src: s.cover }] : [] }); } catch (e) { }
      }
    }
    function paintList() {
      Array.prototype.forEach.call(dom.list.children, function (li, i) {
        var b = li.firstChild, cur = i === idx;
        b.setAttribute('aria-current', cur ? 'true' : 'false');
        b.classList.toggle('is-playing', cur && wantPlay);
        b.classList.toggle('is-missing', !!bad[i]);
        var st = b.querySelector('.track-state');
        st.innerHTML = bad[i] ? '<span class="track-miss">file missing</span>' : (cur && wantPlay ? '<span class="mini-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr">Now playing</span>' : (cur ? '<span class="track-heart" aria-hidden="true">♡</span><span class="sr">Selected</span>' : ''));
      });
    }
    function paintPlaying() {
      dom.play.classList.toggle('is-playing', wantPlay);
      dom.play.setAttribute('aria-label', wantPlay ? 'Pause' : 'Play');
      dom.panel.classList.toggle('playing', wantPlay);
      var f = $('musicBtn');
      f.setAttribute('aria-pressed', String(wantPlay));
      f.setAttribute('aria-label', wantPlay ? 'Music is playing. Open the music player' : 'Open the music player');
      if ('mediaSession' in navigator) { try { navigator.mediaSession.playbackState = wantPlay ? 'playing' : 'paused'; } catch (e) { } }
      paintList();
    }

    /* ---- the audio element ---- */
    function ensureAudio() {
      if (audio) return audio;
      audio = new Audio(); audio.preload = 'auto';
      try { audio.volume = PC.volume != null ? Math.max(0, Math.min(1, PC.volume)) : 1; } catch (e) { }
      audio.addEventListener('playing', function () {
        tried = 0; bad[idx] = false; say(note); note = ''; paintPlaying();
      });
      audio.addEventListener('waiting', function () { if (wantPlay && !audio.paused) say('Just a moment…'); });
      audio.addEventListener('canplay', function () { if (dom.status.textContent === 'Just a moment…') say(''); });
      audio.addEventListener('pause', function () {
        /* paused by something else (headphones, a phone call, the lock screen) → keep the buttons honest */
        if (audio.ended || !wantPlay || loaded !== idx) return;
        wantPlay = false; paintPlaying();
      });
      audio.addEventListener('durationchange', function () {
        var d = audio.duration;
        if (isFinite(d) && d > 0) { dom.total.textContent = fmt(d); dom.seek.disabled = false; }
      });
      audio.addEventListener('timeupdate', function () {
        if (seeking) return;
        var d = audio.duration, c = audio.currentTime;
        dom.elapsed.textContent = fmt(c);
        if (isFinite(d) && d > 0) { dom.seek.value = Math.round(c / d * 1000); setPct(c / d * 100); dom.seek.setAttribute('aria-valuetext', fmt(c) + ' of ' + fmt(d)); }
      });
      audio.addEventListener('ended', function () {
        if (n === 1) { audio.currentTime = 0; startPlayback(); }
        else setTrack(idx + 1, true, 1);                /* the next song starts by itself */
      });
      audio.addEventListener('error', onError);
      return audio;
    }
    function onError() {
      if (loaded !== idx) return;
      bad[idx] = true; loaded = -1; tried++;
      var s = list[idx];
      if (skipDir && tried < n) {                       /* moving along: hop over the broken song */
        note = 'Skipped “' + titleOf(idx) + '” (its file wasn’t found).';
        setTrack(idx + skipDir, true, skipDir);
        return;
      }
      wantPlay = false; skipDir = 0; note = '';
      paintPlaying();
      say(tried > 1 ? 'None of the songs could be played yet. Please check the file names in config.js and that the MP3s are uploaded.'
                    : '“' + titleOf(idx) + '” can’t be played yet. Is “' + s.src + '” uploaded next to index.html?');
    }
    function onPlayRejected(err) {
      if (!err || err.name === 'AbortError') return;    /* she picked another song while this one was starting */
      if (err.name === 'NotAllowedError') { wantPlay = false; paintPlaying(); say('Tap the play button to start the music ♡'); }
      /* anything else (e.g. unsupported file) is reported by the "error" event */
    }
    function startPlayback() {
      var p; try { p = audio.play(); } catch (e) { onPlayRejected(e); return; }
      if (p && p.catch) p.catch(onPlayRejected);
    }

    /* choose a song (and optionally start it). dir = +1/-1 when skipping past broken songs, 0 when she picked it herself */
    function setTrack(i, play, dir) {
      idx = ((i % n) + n) % n; skipDir = dir || 0;
      ensureAudio();
      seeking = false; loaded = idx;
      audio.src = list[idx].src;
      resetProgress(); say('');
      wantPlay = !!play;
      paintTrack(); paintPlaying();
      if (play) startPlayback();
    }
    function toggle() {
      if (wantPlay) { wantPlay = false; if (audio) audio.pause(); paintPlaying(); return; }
      tried = 0; skipDir = 0;
      if (!audio || loaded !== idx) { setTrack(idx, true, 0); return; }   /* first play, or retry after an error */
      wantPlay = true; paintPlaying(); startPlayback();
    }
    function go(dir) { tried = 0; setTrack(idx + dir, true, dir); }
    function pick(i) {
      tried = 0;
      if (i === idx && audio && loaded === idx) { toggle(); return; }     /* tapping the current song = play/pause */
      setTrack(i, true, 0);
    }

    /* ---- opening and closing the panel ---- */
    function focusables() { return Array.prototype.filter.call(dom.panel.querySelectorAll('button, input'), function (e) { return !e.disabled && e.offsetParent !== null; }); }
    function open(from) {
      if (dom.layer.classList.contains('open')) return;
      opener = from || null;
      dom.layer.classList.add('open'); dom.layer.setAttribute('aria-hidden', 'false');
      lockScroll(true); setInert(true);
      setTimeout(function () { try { dom.play.focus({ preventScroll: true }); } catch (e) { } }, 60);
    }
    function close() {
      if (!dom.layer.classList.contains('open')) return;
      dom.layer.classList.remove('open'); dom.layer.setAttribute('aria-hidden', 'true');
      lockScroll(false); setInert(false);
      try { (opener || $('musicBtn')).focus({ preventScroll: true }); } catch (e) { }
    }

    function init() {
      if (!enabled) return;
      ['layer:musicLayer', 'panel:music', 'art:musicArt', 'song:musicSong', 'artist:musicArtist', 'status:musicStatus', 'seek:musicSeek', 'elapsed:musicElapsed', 'total:musicTotal', 'play:musicPlay', 'list:playlist']
        .forEach(function (p) { var kv = p.split(':'); dom[kv[0]] = $(kv[1]); });
      $('musicHeading').textContent = PC.title || 'Choose a song while you read ♡';

      /* the playlist */
      list.forEach(function (s, i) {
        var li = el('li'), b = el('button', 'track'), meta = el('span', 'track-meta'), th = el('span', 'track-thumb'), st = el('span', 'track-state');
        b.type = 'button'; b.dataset.i = i;
        th.appendChild(makeArt(i));
        meta.innerHTML = '<b>' + esc(s.title || 'Untitled') + '</b><i>' + esc(s.artist || '') + '</i>';
        b.appendChild(th); b.appendChild(meta); b.appendChild(st); li.appendChild(b); dom.list.appendChild(li);
      });
      dom.list.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.track'); if (b) pick(+b.dataset.i); });

      /* buttons */
      dom.play.addEventListener('click', toggle);
      $('musicPrev').addEventListener('click', function () { go(-1); });
      $('musicNext').addEventListener('click', function () { go(1); });
      $('musicClose').addEventListener('click', close);
      $('musicScrim').addEventListener('click', close);
      dom.layer.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); return; }
        if (e.key === 'Tab') {                               /* keep keyboard focus inside the panel */
          var f = focusables(); if (!f.length) return;
          var first = f[0], lastEl = f[f.length - 1];
          if (e.shiftKey && (document.activeElement === first || document.activeElement === dom.panel)) { e.preventDefault(); lastEl.focus(); }
          else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
        }
      });

      /* progress bar: click or drag to seek. While dragging we only move the knob and
         the time; the song jumps when she lets go (smoother, and kinder to phones). */
      function seekTime() { var d = audio && audio.duration; return (d && isFinite(d)) ? dom.seek.value / 1000 * d : null; }
      dom.seek.addEventListener('input', function () {
        seeking = true; setPct(dom.seek.value / 10);
        var t = seekTime(); if (t != null) { dom.elapsed.textContent = fmt(t); dom.seek.setAttribute('aria-valuetext', fmt(t) + ' of ' + fmt(audio.duration)); }
      });
      function commitSeek() { var t = seekTime(); if (t != null) { try { audio.currentTime = t; } catch (e) { } } seeking = false; }
      dom.seek.addEventListener('change', commitSeek);
      dom.seek.addEventListener('pointerup', function () { if (seeking) commitSeek(); });

      /* headphones / lock-screen buttons */
      if ('mediaSession' in navigator) {
        var ms = navigator.mediaSession;
        [['play', function () { if (!wantPlay) toggle(); }], ['pause', function () { if (wantPlay) toggle(); }],
         ['previoustrack', function () { go(-1); }], ['nexttrack', function () { go(1); }],
         ['seekto', function (d) { if (audio && d && isFinite(d.seekTime)) audio.currentTime = d.seekTime; }]
        ].forEach(function (h) { try { ms.setActionHandler(h[0], h[1]); } catch (e) { } });
      }

      paintTrack(); paintPlaying(); resetProgress();
    }

    return {
      enabled: enabled, init: init, open: open, close: close,
      isOpen: function () { return dom.layer && dom.layer.classList.contains('open'); },
      /* used by the automatic tests only */
      _debug: function () { return { idx: idx, wantPlay: wantPlay, bad: bad, loaded: loaded, audio: audio, n: n }; }
    };
  })();

  /* ------------------------------------------------------------------------
     opening → garden
     ------------------------------------------------------------------------ */
  function setupIntro() {
    var O = CFG.opening;
    $('introGreeting').textContent = O.greeting;
    $('introLines').innerHTML = O.lines.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('');
    $('enterBtn').textContent = O.button;
    introSparkles();
  }
  var entered = false;
  function enter() {
    if (entered) return; entered = true;
    Sound.unlock(); Sound.sfx('soft');
    document.body.classList.remove('is-intro'); document.body.classList.add('in-garden');
    window.scrollTo(0, 0);
    bouquet.classList.add('reveal');
    setTimeout(function () { bouquet.classList.remove('reveal'); }, 4600);
    Petals.ambient(9); Petals.burst(3.2);
    $('intro').setAttribute('aria-hidden', 'true'); $('intro').setAttribute('inert', '');
    setTimeout(function () { if (state.found.length >= TOTAL) { /* complete garden: just glow */ } }, 2000);
  }

  /* ------------------------------------------------------------------------
     wire everything up
     ------------------------------------------------------------------------ */
  function init() {
    document.title = 'A Garden of Love';
    setupIntro();
    build();
    $('surpriseBtn').textContent = CFG.texts.surpriseButton;
    $('letterBtn').textContent = CFG.texts.letterButton;
    $('resetBtn').textContent = CFG.texts.rediscover;
    $('hint').textContent = CFG.texts.hint;
    updateHUD(false);
    Petals.init(); Petals.ambient(14);
    TapPetals.init();
    Player.init();
    ambientSparkles();

    $('enterBtn').addEventListener('click', enter);

    /* flowers: one delegated listener (works for mouse, touch, keyboard) */
    /* Phones "snap" a tap to a nearby button, which is unhelpful when flowers overlap.
       So we remember exactly where the finger went down and open the flower that is
       really under that point (falls back to the browser's target for the keyboard). */
    var down = null;
    bouquet.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
    bouquet.addEventListener('click', function (e) {
      var node = e.target;
      if (down && e.detail > 0 && performance.now() - down.t < 1500) {
        var u = document.elementFromPoint(down.x, down.y);
        if (u && u.closest && (u.closest('.flower') || u.closest('.heart-charm'))) node = u;
      }
      down = null;
      var heart = node.closest && node.closest('.heart-charm');
      if (heart) { openHeart(); return; }
      var b = node.closest && node.closest('.flower');
      if (b) openFlower(b.dataset.id, b);
    });
    bouquet.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = e.target.closest && e.target.closest('.flower');
      if (b) showTip(b, e.clientX, e.clientY); else hideTip();
    });
    bouquet.addEventListener('pointerleave', hideTip);
    bouquet.addEventListener('focusin', function (e) {
      var b = e.target.closest && e.target.closest('.flower');
      if (b && e.target.matches && e.target.matches(':focus-visible')) { var r = b.getBoundingClientRect(); showTip(b, r.left + r.width / 2, r.top + r.height * .2); }
    });
    bouquet.addEventListener('focusout', hideTip);

    /* note card */
    $('noteClose').addEventListener('click', closeNote);
    $('noteScrim').addEventListener('click', closeNote);
    $('noteText').addEventListener('click', function () { if (typing && typing.finish) typing.finish(); });
    noteLayer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeNote(); return; }
      if (e.key === 'Tab') { /* keep focus inside the dialog */
        var f = [$('noteClose')]; if (document.activeElement === f[0] && e.shiftKey) { e.preventDefault(); noteEl.focus(); }
        else if (document.activeElement === noteEl && !e.shiftKey) { e.preventDefault(); f[0].focus(); }
        else if (document.activeElement === noteEl && e.shiftKey) { e.preventDefault(); f[0].focus(); }
        else if (document.activeElement === f[0] && !e.shiftKey) { e.preventDefault(); noteEl.focus(); }
      }
    });

    /* controls */
    $('surpriseBtn').addEventListener('click', surprise);
    $('letterBtn').addEventListener('click', startFinale);
    $('finaleOpen').addEventListener('click', openLetter);
    $('finaleBack').addEventListener('click', closeFinale);
    finale.addEventListener('keydown', function (e) { if (e.key === 'Escape' && finale.classList.contains('reading')) closeFinale(); });
    $('resetBtn').addEventListener('click', openConfirm);
    $('confirmNo').addEventListener('click', closeConfirm);
    $('confirmScrim').addEventListener('click', closeConfirm);
    $('confirmYes').addEventListener('click', doReset);
    confirmEl.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeConfirm(); });

    var sfxBtn = $('sfxBtn'), musicBtn = $('musicBtn');
    function paintSfx() { sfxBtn.setAttribute('aria-pressed', String(state.sfx)); sfxBtn.setAttribute('aria-label', 'Sound effects: ' + (state.sfx ? 'on' : 'off')); }
    paintSfx();
    sfxBtn.addEventListener('click', function () { state.sfx = !state.sfx; save(); paintSfx(); if (state.sfx) { Sound.unlock(); Sound.sfx('soft'); } });
    musicBtn.addEventListener('click', function () {
      /* with a playlist in config.js, this button opens the music player.
         (Old behaviour below is kept for a config with no playlist.) */
      if (Player.enabled) { Player.open(musicBtn); return; }
      if (Sound.isOn()) { Sound.stop(); musicBtn.setAttribute('aria-pressed', 'false'); musicBtn.setAttribute('aria-label', 'Play music'); }
      else { Sound.start(); musicBtn.setAttribute('aria-pressed', 'true'); musicBtn.setAttribute('aria-label', 'Pause music'); }
    });

    /* if she re-opens a finished garden, show the glow right away */
    window.addEventListener('pageshow', function () { updateHUD(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  /* tiny hook so the test-suite can drive the experience */
  window.__garden = { player: Player, tapPetals: TapPetals, state: state, openFlower: openFlower, startFinale: startFinale, flowerEls: flowerEls, placed: function () { return placedList; }, TOTAL: TOTAL };
})();
