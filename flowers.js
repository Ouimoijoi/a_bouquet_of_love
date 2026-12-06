/* ==========================================================================
   A GARDEN OF LOVE — FLOWER ARTWORK
   --------------------------------------------------------------------------
   Every one of the 66 flowers is its own hand-built layered SVG illustration
   (petal shapes, gradients, veins, stamens, spots, etc.) generated here in
   code, so there are no image files to break and everything stays crisp on
   an iPhone screen.

   GardenArt.svg(id)  ->  full <svg> markup for one flower (viewBox -50 -50 100 100)
   GardenArt.meta[id] ->  { role, hit, dir }  (used by the bouquet layout)
   ========================================================================== */
(function () {
  'use strict';
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, sqrt = Math.sqrt;

  /* ---------- tiny helpers ------------------------------------------------ */
  var f = function (n) { return Math.round(n * 10) / 10; };
  function hx(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function toHex(a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); }
  function mix(a, b, t) { var A = hx(a), B = hx(b); return toHex(A.map(function (v, i) { return v + (B[i] - v) * t; })); }
  function dark(c, t) { return mix(c, '#2a0f1c', t); }
  function light(c, t) { return mix(c, '#ffffff', t); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- petal outlines (base at 0,0 ; tip at 0,-l) ----------------- */
  function pp(s, L, W) {
    var i, x, y, d;
    switch (s) {
      case 'point':
        return 'M0 0C' + f(-W) + ' ' + f(-L * .3) + ' ' + f(-W * .75) + ' ' + f(-L * .78) + ' 0 ' + f(-L) + 'C' + f(W * .75) + ' ' + f(-L * .78) + ' ' + f(W) + ' ' + f(-L * .3) + ' 0 0Z';
      case 'notch':
        return 'M0 0C' + f(-W) + ' ' + f(-L * .28) + ' ' + f(-W * 1.1) + ' ' + f(-L * .92) + ' ' + f(-W * .25) + ' ' + f(-L * .98) + 'Q0 ' + f(-L * .86) + ' ' + f(W * .25) + ' ' + f(-L * .98) + 'C' + f(W * 1.1) + ' ' + f(-L * .92) + ' ' + f(W) + ' ' + f(-L * .28) + ' 0 0Z';
      case 'strap':
        return 'M0 0C' + f(-W) + ' ' + f(-L * .25) + ' ' + f(-W) + ' ' + f(-L * .9) + ' 0 ' + f(-L) + 'C' + f(W) + ' ' + f(-L * .9) + ' ' + f(W) + ' ' + f(-L * .25) + ' 0 0Z';
      case 'spoon':
        return 'M0 0C' + f(-W * .25) + ' ' + f(-L * .4) + ' ' + f(-W * 1.15) + ' ' + f(-L * .6) + ' ' + f(-W * .9) + ' ' + f(-L * .86) + 'Q0 ' + f(-L * 1.16) + ' ' + f(W * .9) + ' ' + f(-L * .86) + 'C' + f(W * 1.15) + ' ' + f(-L * .6) + ' ' + f(W * .25) + ' ' + f(-L * .4) + ' 0 0Z';
      case 'ruff':
        d = 'M0 0C' + f(-W) + ' ' + f(-L * .25) + ' ' + f(-W * 1.1) + ' ' + f(-L * .7) + ' ' + f(-W * .8) + ' ' + f(-L * .88);
        for (i = 0; i < 4; i++) {
          var x0 = -W * .8 + W * 1.6 * (i / 4), x1 = -W * .8 + W * 1.6 * ((i + 1) / 4);
          d += 'Q' + f((x0 + x1) / 2) + ' ' + f(-L * 1.14) + ' ' + f(x1) + ' ' + f(-L * .9);
        }
        return d + 'C' + f(W * 1.1) + ' ' + f(-L * .7) + ' ' + f(W) + ' ' + f(-L * .25) + ' 0 0Z';
      case 'zig':
        d = 'M0 0C' + f(-W) + ' ' + f(-L * .25) + ' ' + f(-W * .95) + ' ' + f(-L * .6) + ' ' + f(-W * .85) + ' ' + f(-L * .84);
        for (i = 1; i <= 8; i++) { x = -W * .85 + W * 1.7 * (i / 8); y = (i % 2) ? -L * 1.0 : -L * .86; d += 'L' + f(x) + ' ' + f(y); }
        return d + 'C' + f(W * .95) + ' ' + f(-L * .6) + ' ' + f(W) + ' ' + f(-L * .25) + ' 0 0Z';
      case 'swirl':
        return 'M0 0C' + f(-W * .2) + ' ' + f(-L * .3) + ' ' + f(-W * 1.25) + ' ' + f(-L * .55) + ' ' + f(-W * .6) + ' ' + f(-L * .9) + 'Q' + f(W * .2) + ' ' + f(-L * 1.08) + ' ' + f(W * .95) + ' ' + f(-L * .7) + 'C' + f(W * 1.15) + ' ' + f(-L * .35) + ' ' + f(W * .6) + ' ' + f(-L * .1) + ' 0 0Z';
      case 'wavy':
        var left = [], right = [];
        for (i = 0; i <= 18; i++) {
          var t = i / 18, w = W * Math.pow(sin(PI * Math.min(1, t * 1.02)), .75) * (1 + .28 * sin(t * 20));
          left.push(f(-w) + ' ' + f(-L * t)); right.push(f(w) + ' ' + f(-L * t));
        }
        return 'M0 0L' + left.join('L') + 'L' + right.reverse().join('L') + 'Z';
      default: /* round */
        return 'M0 0C' + f(-W) + ' ' + f(-L * .25) + ' ' + f(-W * 1.05) + ' ' + f(-L * .95) + ' 0 ' + f(-L) + 'C' + f(W * 1.05) + ' ' + f(-L * .95) + ' ' + f(W) + ' ' + f(-L * .25) + ' 0 0Z';
    }
  }

  /* ---------- drawing context -------------------------------------------- */
  function Ctx(id) { this.id = id; this.d = []; this.b = []; this.n = 0; }
  Ctx.prototype.uid = function () { return this.id + '-' + (this.n++); };
  Ctx.prototype.lin = function (c0, c1, c2) {
    var i = this.uid();
    this.d.push('<linearGradient id="' + i + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="' + c0 + '"/><stop offset=".55" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>');
    return 'url(#' + i + ')';
  };
  Ctx.prototype.rad = function (c0, c1, c2) {
    var i = this.uid();
    this.d.push('<radialGradient id="' + i + '" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="' + c0 + '"/><stop offset=".6" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>');
    return 'url(#' + i + ')';
  };
  Ctx.prototype.clip = function (d) {
    var i = this.uid();
    this.d.push('<clipPath id="' + i + '"><path d="' + d + '"/></clipPath>');
    return 'url(#' + i + ')';
  };
  /* gradient for a layer of petals; t = 0 (outer) .. 1 (inner) */
  Ctx.prototype.lg = function (P, t) {
    return this.lin(mix(P.d, P.m, .3), mix(P.m, P.d, t * .45), mix(P.t, P.m, t * .8));
  };
  Ctx.prototype.add = function (s) { this.b.push(s); };
  Ctx.prototype.pet = function (shape, l, w, a, fill, o) {
    o = o || {};
    var rad = a * PI / 180, x = (o.x || 0) + (o.d || 0) * sin(rad), y = (o.y || 0) - (o.d || 0) * cos(rad);
    var tr = 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(a) + ')' + (o.sx ? ' scale(' + o.sx + ' 1)' : '');
    var d = pp(shape, l, w);
    var s = '<path d="' + d + '" transform="' + tr + '" fill="' + fill + '" stroke="' + (o.stroke || 'rgba(70,20,40,.5)') + '" stroke-opacity="' + (o.so == null ? .35 : o.so) + '" stroke-width="' + (o.sw == null ? .6 : o.sw) + '"' + (o.op ? ' opacity="' + o.op + '"' : '') + '/>';
    if (o.hl) s += '<path d="' + d + '" transform="' + tr + ' scale(.9)" fill="none" stroke="' + o.hl + '" stroke-width=".7" opacity=".42"/>';
    if (o.vein) s += '<path d="M0 ' + f(-l * .1) + 'Q' + f(w * .12) + ' ' + f(-l * .5) + ' 0 ' + f(-l * .84) + '" transform="' + tr + '" fill="none" stroke="' + o.vein + '" stroke-width=".5" opacity=".5"/>';
    this.b.push(s);
  };
  Ctx.prototype.circ = function (x, y, r, fill, o) {
    o = o || {};
    this.b.push('<circle cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" fill="' + fill + '"' + (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || .5) + '"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') + '/>');
  };
  Ctx.prototype.ell = function (x, y, rx, ry, a, fill, o) {
    o = o || {};
    this.b.push('<ellipse cx="' + f(x) + '" cy="' + f(y) + '" rx="' + f(rx) + '" ry="' + f(ry) + '"' + (a ? ' transform="rotate(' + f(a) + ' ' + f(x) + ' ' + f(y) + ')"' : '') + ' fill="' + fill + '"' + (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || .5) + '"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') + '/>');
  };
  Ctx.prototype.line = function (x1, y1, x2, y2, col, w, op) {
    this.b.push('<path d="M' + f(x1) + ' ' + f(y1) + 'L' + f(x2) + ' ' + f(y2) + '" stroke="' + col + '" stroke-width="' + (w || .8) + '" stroke-linecap="round" fill="none"' + (op ? ' opacity="' + op + '"' : '') + '/>');
  };
  Ctx.prototype.path = function (d, fill, o) {
    o = o || {};
    this.b.push('<path d="' + d + '" fill="' + (fill || 'none') + '"' + (o.stroke ? ' stroke="' + o.stroke + '" stroke-width="' + (o.sw || 1) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') + (o.tr ? ' transform="' + o.tr + '"' : '') + (o.clip ? ' clip-path="' + o.clip + '"' : '') + '/>');
  };

  /* ---------- reusable structures ---------------------------------------- */
  /* layered rings of petals, outer -> inner */
  function layers(c, P, L, o) {
    o = o || {};
    L.forEach(function (R, i) {
      var t = i / (L.length - 1 || 1), g = c.lg(P, t);
      for (var k = 0; k < R.n; k++) {
        c.pet(R.shape || o.shape || 'round', R.l, R.w, k * 360 / R.n + (R.off || 0), g,
          { d: R.d || 0, stroke: o.edge || dark(P.d, .3), so: o.so, sw: o.sw, hl: o.hl, vein: o.vein });
      }
    });
  }
  /* dots on a Fermat spiral */
  function spiral(c, n, k, cb) {
    for (var i = 1; i <= n; i++) { var r = k * sqrt(i), a = i * 2.39996; cb(r * cos(a), r * sin(a), i, r); }
  }
  /* long thin stamens radiating from the centre */
  function stamens(c, n, r0, r1, col, tip, rr, off) {
    for (var i = 0; i < n; i++) {
      var a = off + i * 2 * PI / n, rl = r1 * (.85 + .3 * ((i * 37) % 10) / 10);
      c.line(r0 * cos(a), r0 * sin(a), rl * cos(a), rl * sin(a), col, .6, .8);
      c.circ(rl * cos(a), rl * sin(a), rr, tip);
    }
  }
  /* bell (hangs down from 0,0) */
  function bellPath(w, h) {
    return 'M0 0C' + f(-.38 * w) + ' ' + f(.02 * h) + ' ' + f(-.6 * w) + ' ' + f(.45 * h) + ' ' + f(-w) + ' ' + f(.86 * h) + 'Q' + f(-.72 * w) + ' ' + f(h) + ' ' + f(-.45 * w) + ' ' + f(.9 * h) + 'Q' + f(-.2 * w) + ' ' + f(1.06 * h) + ' 0 ' + f(.92 * h) + 'Q' + f(.2 * w) + ' ' + f(1.06 * h) + ' ' + f(.45 * w) + ' ' + f(.9 * h) + 'Q' + f(.72 * w) + ' ' + f(h) + ' ' + f(w) + ' ' + f(.86 * h) + 'C' + f(.6 * w) + ' ' + f(.45 * h) + ' ' + f(.38 * w) + ' ' + f(.02 * h) + ' 0 0Z';
  }
  function bell(c, x, y, w, h, a, fill, o) {
    o = o || {};
    c.path(bellPath(w, h), fill, { stroke: o.stroke || 'rgba(60,30,80,.35)', sw: .5, tr: 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(a) + ')' });
    if (o.inner) c.path('M' + f(-w * .45) + ' ' + f(h * .9) + 'Q0 ' + f(h * 1.12) + ' ' + f(w * .45) + ' ' + f(h * .9) + 'Z', o.inner, { op: .8, tr: 'translate(' + f(x) + ' ' + f(y) + ') rotate(' + f(a) + ')' });
  }
  /* five-petal floret */
  function floret(c, x, y, r, a, fill, o) {
    o = o || {};
    var n = o.n || 5;
    for (var k = 0; k < n; k++) c.pet(o.shape || 'round', r, r * (o.wr || .7), a + k * 360 / n, fill, { x: x, y: y, stroke: o.stroke, so: o.so == null ? .4 : o.so, sw: o.sw == null ? .35 : o.sw });
    if (o.eye) c.circ(x, y, r * (o.er || .22), o.eye);
  }
  function stemCurve(c, d, col, w) { c.path(d, 'none', { stroke: col || '#7a9a72', sw: w || 1.6 }); }

  /* ======================================================================
     THE 66 FLOWERS
     ====================================================================== */
  var A = {}, META = {};
  function def(id, role, hit, fn, dir) { A[id] = fn; META[id] = { role: role, hit: hit || 'round', dir: dir || false }; }

  /* ---------- roses ------------------------------------------------------ */
  function rose(c, P, r) {
    var rot = r() * 72;
    layers(c, P, [
      { n: 5, l: 45, w: 28, off: rot, d: 0 }, { n: 5, l: 39, w: 26, off: rot + 36, d: 1 },
      { n: 4, l: 32, w: 22, off: rot + 10, d: 1 }, { n: 4, l: 26, w: 19, off: rot + 52, d: 1 }, { n: 3, l: 20, w: 15, off: rot + 25, d: 0 }
    ], { hl: light(P.t, .45) });
    var col = dark(P.d, .3);
    c.path('M-3 1C-6 -6 3 -10 8 -5C12 0 8 8 0 8C-9 8 -12 -3 -6 -10', 'none', { stroke: col, sw: 1.1, op: .55 });
    c.circ(0, 0, 3, dark(P.d, .2), { op: .5 });
  }
  def('rose-red', 'hero', 'round', function (c, r) { rose(c, { d: '#4a0716', m: '#a3122b', t: '#e0485e' }, r); });
  def('rose-pink', 'hero', 'round', function (c, r) { rose(c, { d: '#b23e64', m: '#ee8dab', t: '#ffd3df' }, r); });
  def('rose-white', 'hero', 'round', function (c, r) { rose(c, { d: '#c5b8a4', m: '#f3ece1', t: '#fffdf8' }, r); });
  def('rose-lavender', 'hero', 'round', function (c, r) { rose(c, { d: '#6a5596', m: '#a996cf', t: '#e6dcf5' }, r); });
  def('rose-yellow', 'hero', 'round', function (c, r) { rose(c, { d: '#b87d00', m: '#eec232', t: '#fff0a0' }, r); });

  /* ---------- peony ------------------------------------------------------ */
  def('peony', 'hero', 'round', function (c, r) {
    var P = { d: '#c0507c', m: '#f4a3bf', t: '#ffe6ee' };
    layers(c, P, [
      { n: 9, l: 47, w: 24, off: 0, d: 2 }, { n: 8, l: 42, w: 23, off: 20, d: 2 }, { n: 8, l: 35, w: 20, off: 8, d: 1 },
      { n: 7, l: 28, w: 17, off: 30, d: 1 }, { n: 6, l: 21, w: 14, off: 12 }, { n: 5, l: 14, w: 10, off: 40 }
    ], { shape: 'ruff', hl: '#fff', vein: '#fff' });
    for (var i = 0; i < 16; i++) { var a = r() * 6.28, rr = r() * 6; c.circ(rr * cos(a), rr * sin(a), 1.1, '#f1c34d', { op: .9 }); }
  });

  /* ---------- ranunculus (two different varieties) ------------------------ */
  function ranun(c, P, r, o) {
    var L = [], i;
    for (i = 0; i < 9; i++) { var l = 46 - i * 4.8; L.push({ n: Math.max(4, 8 - Math.floor(i / 2)), l: l, w: l * .64, off: i * 137.5 + r() * 20, d: 0 }); }
    layers(c, P, L, { edge: o.edge || dark(P.d, .25), sw: o.sw || .6, so: o.so == null ? .4 : o.so, hl: light(P.t, .4) });
    c.circ(0, 0, 2.6, o.eye || '#8a9650', { op: .85 });
  }
  def('ranunculus', 'hero', 'round', function (c, r) { ranun(c, { d: '#c97b57', m: '#f6bd98', t: '#ffe7d2' }, r, {}); });
  def('ranunculus-asiaticus', 'hero', 'round', function (c, r) { ranun(c, { d: '#b83a1e', m: '#f2784b', t: '#ffa774' }, r, { edge: '#fff0d2', sw: 1.2, so: .95, eye: '#5d7b3a' }); });

  /* ---------- camellia --------------------------------------------------- */
  def('camellia', 'hero', 'round', function (c, r) {
    var P = { d: '#8e1241', m: '#d9345f', t: '#f8a5be' };
    layers(c, P, [
      { n: 6, l: 46, w: 26, off: 0, shape: 'notch' }, { n: 6, l: 39, w: 24, off: 30, shape: 'notch' },
      { n: 5, l: 31, w: 20, off: 12, shape: 'notch' }, { n: 5, l: 23, w: 16, off: 40 }
    ], { hl: '#ffd6e2', vein: '#fff' });
    stamens(c, 26, 3, 9, '#e8b92a', '#f6d34d', .9, r() * 6);
    c.circ(0, 0, 3, '#e7ab1e');
  });

  /* ---------- gardenia --------------------------------------------------- */
  def('gardenia', 'hero', 'round', function (c, r) {
    var P = { d: '#d3c6ac', m: '#f6f0e3', t: '#ffffff' };
    layers(c, P, [
      { n: 6, l: 46, w: 26, off: 0, shape: 'swirl' }, { n: 6, l: 40, w: 24, off: 28, shape: 'swirl' },
      { n: 5, l: 32, w: 20, off: 10, shape: 'swirl' }, { n: 5, l: 24, w: 16, off: 40, shape: 'swirl' }, { n: 4, l: 15, w: 11, off: 5, shape: 'swirl' }
    ], { hl: '#fff', vein: '#e5dac4' });
    c.path('M0 0C4 -6 10 -2 6 4C2 9 -7 6 -6 -2', 'none', { stroke: '#c6b79a', sw: .9, op: .7 });
  });

  /* ---------- magnolia (side view cup) ----------------------------------- */
  def('magnolia', 'hero', 'cup', function (c, r) {
    var P = { d: '#9a4575', m: '#f2c3d6', t: '#fff7f4' };
    c.ell(0, 38, 9, 4, 0, '#6f9461', { op: .9 });
    [-42, 42, -26, 26, -10, 10, 0].forEach(function (a, i) {
      var back = Math.abs(a) > 20, g = c.lg(P, back ? 0 : .4);
      c.pet('point', back ? 66 : 70, back ? 21 : 23, a, g, { y: 36, stroke: dark(P.d, .3), so: .35, hl: '#fff', vein: '#fff' });
    });
  }, true);

  /* ---------- tulip (side view) ------------------------------------------ */
  def('tulip', 'mid', 'cup', function (c, r) {
    var g = c.lin('#f5cf4f', '#ee5a84', '#ffb6ca'), g2 = c.lin('#f0c445', '#d9396a', '#ff9db9');
    c.pet('point', 66, 20, -13, g2, { y: 38, stroke: '#7a1636', so: .3 });
    c.pet('point', 66, 20, 13, g2, { y: 38, stroke: '#7a1636', so: .3 });
    c.pet('point', 68, 22, 0, g, { y: 38, stroke: '#7a1636', so: .3, vein: '#fff' });
    c.path('M-10 40Q0 28 10 40', 'none', { stroke: '#7ba36b', sw: 1.2, op: .8 });
  }, true);

  /* ---------- sunflower -------------------------------------------------- */
  def('sunflower', 'mid', 'round', function (c, r) {
    var g1 = c.lin('#d98a00', '#f5b800', '#ffe066'), g2 = c.lin('#c97a00', '#f9c515', '#fff09a'), i;
    for (i = 0; i < 22; i++) c.pet('point', 48, 8.5, i * 360 / 22 + 3, g1, { d: 12, stroke: '#9a5c00', so: .35, vein: '#a86a00' });
    for (i = 0; i < 22; i++) c.pet('point', 43, 8, i * 360 / 22 + 8, g2, { d: 13, stroke: '#9a5c00', so: .35, vein: '#a86a00' });
    c.circ(0, 0, 23, c.rad('#5a3a16', '#3a210d', '#6b6a2a'), { stroke: '#4d3b12', sw: 1 });
    spiral(c, 140, 1.7, function (x, y, i) { c.circ(x, y, .95, i % 3 === 0 ? '#c79a4a' : (i % 3 === 1 ? '#1e1008' : '#6e4720'), { op: .85 }); });
  });

  /* ---------- gerbera ---------------------------------------------------- */
  def('gerbera', 'mid', 'round', function (c, r) {
    var g1 = c.lin('#f6a23c', '#f0587a', '#ff93a8'), g2 = c.lin('#f6b04a', '#e94a73', '#ff7f98'), i;
    for (i = 0; i < 24; i++) c.pet('strap', 48, 5, i * 15, g1, { d: 6, stroke: '#8a1d40', so: .3, vein: '#fff' });
    for (i = 0; i < 24; i++) c.pet('strap', 43, 5, i * 15 + 7.5, g2, { d: 6, stroke: '#8a1d40', so: .3, vein: '#fff' });
    c.circ(0, 0, 9.5, c.rad('#6d4b2b', '#2c1a10', '#2c1a10'));
    for (i = 0; i < 20; i++) { var a = i * 18 * PI / 180; c.circ(11.5 * cos(a), 11.5 * sin(a), 1.4, '#f2c24b'); c.circ(8 * cos(a + .1), 8 * sin(a + .1), .9, '#8d6a2b'); }
  });

  /* ---------- white daisy ------------------------------------------------ */
  def('daisy', 'fill', 'round', function (c, r) {
    var g = c.lin('#e5dec4', '#fbfaf5', '#ffffff'), i;
    for (i = 0; i < 26; i++) c.pet('strap', 43, 4.6, i * 360 / 26, g, { d: 6, stroke: '#a89d82', so: .45, vein: '#d9d2b8' });
    for (i = 0; i < 20; i++) c.pet('strap', 38, 4.6, i * 18 + 9, g, { d: 6, stroke: '#a89d82', so: .35 });
    c.circ(0, 0, 11, c.rad('#ffe06b', '#f2b929', '#d98f12'), { stroke: '#b9770f', sw: .5 });
    spiral(c, 28, 1.8, function (x, y) { c.circ(x, y, .8, '#c1790f', { op: .7 }); });
  });

  /* ---------- lilies ----------------------------------------------------- */
  function lily(c, r, o) {
    var i, k, a;
    var Po = o.Po, Pi = o.Pi || o.Po;
    var go = c.lin(Po.d, Po.m, Po.t), gi = c.lin(Pi.d, Pi.m, Pi.t);
    for (i = 0; i < 3; i++) c.pet(o.shape || 'point', o.l, o.w * .9, i * 120 + (o.rot || 0), go, { stroke: dark(Po.d, .4), so: .4, vein: o.vein });
    for (i = 0; i < 3; i++) c.pet(o.shape || 'point', o.l * .96, o.w, i * 120 + 60 + (o.rot || 0), gi, { stroke: dark(Pi.d, .4), so: .4, vein: o.vein });
    if (o.stripe) for (i = 0; i < 6; i++) c.path('M0 -6L0 ' + f(-o.l * .8), 'none', { stroke: o.stripe, sw: 1.6, op: .6, tr: 'rotate(' + f(i * 60 + (o.rot || 0)) + ')' });
    if (o.spots) {
      var sp = '';
      for (i = 0; i < 6; i++) {
        sp += '<g transform="rotate(' + f(i * 60 + (o.rot || 0)) + ')">';
        for (k = 0; k < o.spots; k++) { sp += '<circle cx="' + f((r() - .5) * o.w * .9) + '" cy="' + f(-8 - r() * o.l * .62) + '" r="' + f(.5 + r() * .8) + '" fill="' + o.spotCol + '" opacity=".75"/>'; }
        sp += '</g>';
      }
      c.add(sp);
    }
    c.circ(0, 0, 6, c.rad(o.throat[0], o.throat[1], o.throat[1]), { op: .85 });
    for (i = 0; i < 6; i++) {
      a = i * PI / 3 + .3 + (o.sRot || 0);
      var rl = o.sl || 20;
      c.line(0, 0, rl * cos(a), rl * sin(a), o.fil || '#e8e0b0', .8, .95);
      c.ell(rl * cos(a), rl * sin(a), 3.4, 1.4, a * 180 / PI, o.anth || '#a4501a');
    }
    c.line(0, 0, 14 * cos(-.7), 14 * sin(-.7), o.pist || '#c9d58a', 1);
    c.circ(14 * cos(-.7), 14 * sin(-.7), 1.6, o.pistTip || '#d98a8a');
  }
  def('lily-pink', 'tall', 'round', function (c, r) {
    lily(c, r, { l: 46, w: 17, Po: { d: '#e07a9d', m: '#f6b6ca', t: '#fff4f7' }, Pi: { d: '#e48aa9', m: '#f9c8d6', t: '#ffffff' }, vein: '#e27598', spots: 5, spotCol: '#c2456f', throat: ['#d8e6a0', '#f3b3c6'], rot: 10, anth: '#9a3d1f' });
  });
  def('lily-white', 'tall', 'round', function (c, r) {
    lily(c, r, { l: 47, w: 19, Po: { d: '#9fbf8a', m: '#f4f4ea', t: '#ffffff' }, Pi: { d: '#aac596', m: '#f8f7ef', t: '#ffffff' }, vein: '#c9d6b6', throat: ['#cfe1a0', '#a9c97a'], rot: 0, anth: '#d89a12', fil: '#f3efc6', sl: 21 });
  });
  def('stargazer', 'tall', 'round', function (c, r) {
    lily(c, r, { l: 47, w: 19, Po: { d: '#6d0d36', m: '#d63a7f', t: '#f9cde0' }, Pi: { d: '#7a1040', m: '#de4a8b', t: '#fbd6e6' }, stripe: '#fde9f1', spots: 9, spotCol: '#7a0f3c', throat: ['#c9d98a', '#9ab456'], rot: 30, anth: '#5a2a0a', sl: 22, sRot: .2 });
  });
  def('alstroemeria', 'mid', 'round', function (c, r) {
    var P = { d: '#d4571e', m: '#f7a56b', t: '#ffe0b8' }, g = c.lin(P.d, P.m, P.t), i;
    for (i = 0; i < 3; i++) c.pet('round', 40, 16, i * 120, g, { stroke: '#8a3512', so: .4, vein: '#fff' });
    for (i = 0; i < 3; i++) c.pet('round', 38, 14, i * 120 + 60, g, { stroke: '#8a3512', so: .4 });
    c.circ(0, 0, 6, c.rad('#ffe27a', '#f6b73c', '#f6b73c'), { op: .95 });
    for (i = 0; i < 3; i++) { for (var k = -1; k <= 1; k++) c.path('M' + (k * 1.6) + ' -7L' + (k * 2.2) + ' -26', 'none', { stroke: '#6b2a0e', sw: .8, op: .75, tr: 'rotate(' + (i * 120) + ')' }); }
    for (i = 0; i < 6; i++) { var a = i * PI / 3 + .4; c.line(0, 0, 17 * cos(a), 17 * sin(a), '#b06a3a', .6); c.ell(17 * cos(a), 17 * sin(a), 2.6, 1.2, a * 180 / PI, '#7a3b14'); }
  });
  def('gloriosa', 'tall', 'round', function (c, r) {
    var g = c.lin('#ffd44a', '#f06a23', '#c1121f'), i;
    for (i = 0; i < 6; i++) c.pet('wavy', 46, 9.5, i * 60 + 8, g, { stroke: '#8a0e15', so: .5, vein: '#ffe08a' });
    for (i = 0; i < 6; i++) { var a = i * PI / 3 + .52; c.line(0, 0, 28 * cos(a), 28 * sin(a), '#e8c64a', .9); c.ell(28 * cos(a), 28 * sin(a), 4.2, 1.5, a * 180 / PI + 90, '#7a2b0a'); }
    c.line(0, 0, 26 * cos(-.9), 26 * sin(-.9), '#d8e48a', 1.1);
    c.circ(0, 0, 3, '#e5cf4a');
  });

  /* ---------- orchids ---------------------------------------------------- */
  def('orchid-phalaenopsis', 'mid', 'round', function (c, r) {
    var gW = c.lin('#f0c2d6', '#fdf0f5', '#ffffff'), gS = c.lin('#e9b3ca', '#fbe9f1', '#ffffff');
    c.pet('strap', 38, 11, 0, gS, { stroke: '#a85a7c', so: .4, vein: '#e29ab8' });
    c.pet('strap', 38, 11, 142, gS, { stroke: '#a85a7c', so: .4, vein: '#e29ab8' });
    c.pet('strap', 38, 11, -142, gS, { stroke: '#a85a7c', so: .4, vein: '#e29ab8' });
    c.pet('round', 42, 30, 78, gW, { stroke: '#a85a7c', so: .4, vein: '#e29ab8' });
    c.pet('round', 42, 30, -78, gW, { stroke: '#a85a7c', so: .4, vein: '#e29ab8' });
    c.path('M0 2C-7 4 -11 12 -6 22C-3 27 3 27 6 22C11 12 7 4 0 2Z', c.lin('#7c1559', '#b02a86', '#d86bb0'), { stroke: '#5a0f40', sw: .5 });
    c.ell(0, 5, 4, 3, 0, '#f5c431'); c.circ(0, -1, 3.4, '#fff6ea', { stroke: '#d9b0c4', sw: .4 });
    c.path('M-10 12Q-14 22 -6 27', 'none', { stroke: '#8a1f68', sw: 1, op: .6 });
  });
  def('orchid-cattleya', 'mid', 'round', function (c, r) {
    var gS = c.lin('#a04fa5', '#d68fd2', '#f3cdf0'), gP = c.lin('#a04fa5', '#d68fd2', '#f9dcf6');
    c.pet('point', 46, 9, 0, gS, { stroke: '#5f1f66', so: .4, vein: '#fff' });
    c.pet('point', 46, 9, 120, gS, { stroke: '#5f1f66', so: .4, vein: '#fff' });
    c.pet('point', 46, 9, -120, gS, { stroke: '#5f1f66', so: .4, vein: '#fff' });
    c.pet('ruff', 40, 25, 62, gP, { stroke: '#5f1f66', so: .4, vein: '#fff' });
    c.pet('ruff', 40, 25, -62, gP, { stroke: '#5f1f66', so: .4, vein: '#fff' });
    c.pet('ruff', 28, 20, 180, c.lin('#f5c431', '#b0197f', '#7c0f5c'), { stroke: '#4a0a3a', so: .5, vein: '#f9c6ec' });
    c.ell(0, 3, 6, 9, 0, c.rad('#fff3b0', '#f5c431', '#e39a1c'), { op: .9 });
  });

  /* ---------- hydrangea -------------------------------------------------- */
  def('hydrangea', 'mid', 'round', function (c, r) {
    var cols = ['#8fa7ec', '#a7b6f2', '#c0a9e8', '#e5b3d8', '#7e93da', '#b7c4f7'], pts = [], i;
    spiral(c, 52, 5.6, function (x, y, k) { pts.push([x, y, k]); });
    pts.reverse().forEach(function (p) {
      var x = p[0], y = p[1], z = sin(x * .17) + cos(y * .2) + (r() - .5) * .9;
      var col = cols[Math.floor(((z + 2.4) / 4.8) * cols.length) % cols.length] || cols[0];
      var rr = 7.4 + r() * 1.8, a = r() * 90;
      for (i = 0; i < 4; i++) c.pet('round', rr, rr * .72, a + i * 90, mix(col, '#ffffff', .1 + r() * .18), { x: x, y: y, stroke: dark(col, .45), so: .35, sw: .35 });
      c.circ(x, y, 1.1, '#f3f0c8', { op: .9 });
    });
  });

  /* ---------- carnation -------------------------------------------------- */
  def('carnation', 'mid', 'round', function (c, r) {
    var P = { d: '#a31d4f', m: '#e24a7e', t: '#ffc9dc' };
    layers(c, P, [
      { n: 8, l: 46, w: 22, off: 0, d: 1 }, { n: 7, l: 40, w: 21, off: 22 }, { n: 7, l: 33, w: 18, off: 8 }, { n: 6, l: 26, w: 15, off: 30 }, { n: 5, l: 18, w: 12, off: 12 }
    ], { shape: 'zig', hl: '#fff', vein: '#fff' });
    c.circ(0, 0, 2.4, dark(P.d, .2), { op: .7 });
  });

  /* ---------- dahlia ----------------------------------------------------- */
  def('dahlia', 'hero', 'round', function (c, r) {
    var P = { d: '#5f0c33', m: '#c02467', t: '#f58db3' }, L = [];
    var ns = [14, 14, 13, 12, 11, 10, 8, 6], ls = [47, 42, 37, 32, 27, 22, 16, 11];
    ns.forEach(function (n, i) { L.push({ n: n, l: ls[i], w: ls[i] * .27, off: i * 11, d: 0 }); });
    layers(c, P, L, { shape: 'point', hl: '#ffd0e2', vein: '#f9b3cd', so: .5 });
  });

  /* ---------- chrysanthemum ---------------------------------------------- */
  def('chrysanthemum', 'mid', 'round', function (c, r) {
    var P = { d: '#8e9a3c', m: '#f4ecb4', t: '#fbd0dc' }, L = [], ns = [32, 28, 24, 18], ls = [48, 41, 33, 24];
    ns.forEach(function (n, i) { L.push({ n: n, l: ls[i], w: 3.3 + (3 - i) * .3, off: i * 5.5, d: 0 }); });
    layers(c, P, L, { shape: 'strap', so: .4, sw: .4, vein: '#fff' });
    c.circ(0, 0, 4, '#b9c25a', { op: .9 });
  });

  /* ---------- anemones --------------------------------------------------- */
  def('anemone', 'mid', 'round', function (c, r) {
    var g = c.lin('#7e63ad', '#e8defa', '#fdfbff'), i;
    for (i = 0; i < 7; i++) c.pet('round', 42, 21, i * 360 / 7, g, { stroke: '#4c3a7d', so: .4, vein: '#9d86c9' });
    c.circ(0, 0, 8, c.rad('#4a3a85', '#251c4d', '#251c4d'));
    stamens(c, 30, 7, 13, '#43347a', '#2a2057', 1.15, 0);
  });
  def('anemone-coronaria', 'mid', 'round', function (c, r) {
    var g = c.lin('#7d0b2d', '#c21b4a', '#ee6a86'), i;
    for (i = 0; i < 8; i++) c.pet('round', 43, 25, i * 45 + 8, g, { stroke: '#5d0720', so: .45, vein: '#ff9fb2' });
    c.circ(0, 0, 11, '#f4ebe6', { op: .9 });
    c.circ(0, 0, 8, c.rad('#2c2530', '#0f0a14', '#0f0a14'));
    stamens(c, 34, 8, 14, '#2a2130', '#5a6a8a', 1.2, 0);
  });

  /* ---------- cherry blossom --------------------------------------------- */
  def('cherry-blossom', 'fill', 'round', function (c, r) {
    var g = c.lin('#f08fae', '#fbd5e0', '#fff7f9'), i;
    for (i = 0; i < 5; i++) c.pet('notch', 40, 22, i * 72 + 5, g, { stroke: '#c95a82', so: .45, vein: '#ec7ea1' });
    for (i = 0; i < 5; i++) c.path('M0 0L0 -13', 'none', { stroke: '#d6457a', sw: 1.4, op: .55, tr: 'rotate(' + (i * 72 + 5) + ')' });
    stamens(c, 18, 3, 19, '#e58aa7', '#c2185b', 1.3, .3);
    c.circ(0, 0, 3, '#f9d86a');
  });

  /* ---------- lotus ------------------------------------------------------ */
  def('lotus', 'mid', 'round', function (c, r) {
    var g1 = c.lin('#fff2f5', '#f8bcd1', '#e8639a'), g2 = c.lin('#fff5f7', '#fbc7d8', '#ee7ba8'), g3 = c.lin('#fff9fa', '#fdd5e2', '#f3a0be'), i;
    for (i = 0; i < 8; i++) c.pet('point', 47, 14, i * 45 + 10, g1, { stroke: '#b23a6f', so: .4, vein: '#e8639a' });
    for (i = 0; i < 8; i++) c.pet('point', 39, 13, i * 45 - 12, g2, { stroke: '#b23a6f', so: .4, vein: '#e8639a' });
    for (i = 0; i < 6; i++) c.pet('point', 30, 11, i * 60 + 12, g3, { stroke: '#b23a6f', so: .4, vein: '#e8639a' });
    stamens(c, 26, 6, 15, '#f3d65a', '#f0c231', 1.2, 0);
    c.circ(0, 0, 7.5, c.rad('#e6ee9a', '#b5c75a', '#97ab43'), { stroke: '#7f9338', sw: .5 });
    spiral(c, 7, 2.4, function (x, y) { c.circ(x, y, 1, '#6c7d2c'); });
  });

  /* ---------- forget-me-not ---------------------------------------------- */
  def('forget-me-not', 'fill', 'round', function (c, r) {
    var pos = [[0, 0, 12], [-21, -10, 10], [20, -13, 10], [-14, 17, 10], [18, 15, 10.5], [-30, 6, 7], [30, 2, 7.5], [0, -28, 8], [3, 30, 7]], i;
    pos.forEach(function (p) {
      var col = r() > .5 ? '#7fb5ec' : '#9fc9f3';
      floret(c, p[0], p[1], p[2], r() * 72, col, { wr: .8, stroke: '#3e75b5', eye: '#fff6c0', er: .27 });
      c.circ(p[0], p[1], p[2] * .1, '#f2b82c');
    });
    [[-8, -20], [10, 3], [-26, -20], [25, 24]].forEach(function (p) { c.circ(p[0], p[1], 2.2, '#f2a0c0'); });
  });

  /* ---------- bluebell ---------------------------------------------------- */
  def('bluebell', 'tall', 'tall', function (c, r) {
    stemCurve(c, 'M18 48C16 18 -8 -2 -22 -34', '#7aa073', 1.7);
    var g = c.lin('#4d56b4', '#7a86dd', '#c1caf6');
    [[14, 24, 10, 22, 70], [10, 12, 9.5, 20, 76], [2, 0, 9, 18, 80], [-8, -14, 8, 16, 86], [-16, -26, 6, 12, 92]].forEach(function (b, i) {
      stemCurve(c, 'M' + (b[0] - 1) + ' ' + (b[1] - 3) + 'l' + (i % 2 ? -6 : 6) + ' -4', '#7aa073', .9);
      bell(c, b[0], b[1], b[2], b[3], 16 - i * 4, g, { stroke: '#2a2f78', inner: '#2d2f88' });
    });
    c.circ(-22, -36, 2.6, '#8c95e6');
  });

  /* ---------- lavender ---------------------------------------------------- */
  def('lavender', 'tall', 'tall', function (c, r) {
    function spike(x0, y0, ang, len, shade) {
      var s = '<g transform="translate(' + x0 + ' ' + y0 + ') rotate(' + ang + ')"><path d="M0 0L0 ' + (-len) + '" stroke="#8aa57a" stroke-width="1.2" fill="none"/>';
      for (var y = 10; y < len; y += 4.4) {
        var t = y / len, w = 3.4 - t * 1.2;
        [-1, 1].forEach(function (sd) {
          s += '<ellipse cx="' + f(sd * w * .9) + '" cy="' + f(-y) + '" rx="2.1" ry="3" transform="rotate(' + (sd * 25) + ' ' + f(sd * w * .9) + ' ' + f(-y) + ')" fill="' + mix('#6f4fb0', '#c2a8ea', ((y * 7) % 10) / 14 + shade) + '" stroke="#4a3480" stroke-width=".2"/>';
        });
        s += '<ellipse cx="0" cy="' + f(-y - 1.5) + '" rx="1.9" ry="2.8" fill="' + mix('#7a5cc0', '#cdb6f0', ((y * 3) % 10) / 12 + shade) + '"/>';
      }
      return s + '</g>';
    }
    c.add(spike(-8, 46, -14, 84, .05)); c.add(spike(9, 46, 14, 84, .1)); c.add(spike(0, 46, 0, 94, 0));
  });

  /* ---------- iris -------------------------------------------------------- */
  def('iris', 'mid', 'round', function (c, r) {
    var gF = c.lin('#2f1c70', '#5a3fb0', '#8e78d6'), gS = c.lin('#7f66c9', '#b6a4ec', '#e5dcfa'), i;
    [150, 210, 90].forEach(function (a) { }); /* (kept simple) */
    for (i = 0; i < 3; i++) c.pet('spoon', 46, 19, 60 + i * 120 + 60, gF, { stroke: '#241557', so: .5, vein: '#cbbcf3' });
    for (i = 0; i < 3; i++) c.pet('spoon', 36, 15, i * 120, gS, { stroke: '#3b2a86', so: .45, vein: '#fff' });
    for (i = 0; i < 3; i++) {
      var a = (i * 120 + 120) * PI / 180;
      c.ell(15 * sin(a), -15 * cos(a), 3, 8, i * 120 + 120, '#f6d14a', { op: .9 });
      c.path('M0 -8L0 -20', 'none', { stroke: '#fff6d0', sw: 1.6, op: .75, tr: 'rotate(' + (i * 120 + 120) + ')' });
    }
    c.circ(0, 0, 3.5, '#a5c47a');
  });

  /* ---------- poppy ------------------------------------------------------- */
  def('poppy', 'mid', 'round', function (c, r) {
    var g = c.lin('#a81d10', '#e3492f', '#f98a6a'), i;
    for (i = 0; i < 4; i++) {
      c.pet('ruff', 44, 28, i * 90 + 12, g, { stroke: '#7a1208', so: .4, vein: '#ffb199' });
      c.path('M0 -4C-9 -10 -9 -22 0 -24C9 -22 9 -10 0 -4Z', '#1f1220', { op: .82, tr: 'rotate(' + (i * 90 + 12) + ')' });
    }
    c.circ(0, 0, 6.5, c.rad('#9bb36a', '#6a8344', '#6a8344'), { stroke: '#2b3a18', sw: .5 });
    stamens(c, 28, 7, 13, '#2a1a2e', '#1a1020', 1, 0);
  });

  /* ---------- sweet pea ---------------------------------------------------- */
  def('sweet-pea', 'tall', 'round', function (c, r) {
    stemCurve(c, 'M6 48C2 30 -10 22 -12 8', '#7aa073', 1.6);
    stemCurve(c, 'M-2 36C-18 36 -22 24 -14 20C-8 18 -8 26 -14 26', '#8bb07f', .9);
    function pea(x, y, s, a, pa, pb) {
      var tr = 'translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + s + ')';
      c.path('M0 4C-8 12 -9 24 0 22C9 24 8 12 0 4Z', c.lin(pb, pb, pb), { op: 0, tr: tr });
      c.path('M0 2C-8 8 -26 4 -22 -12C-18 -26 -4 -24 0 -16C4 -24 18 -26 22 -12C26 4 8 8 0 2Z', c.lin(pa, mix(pa, '#fff', .35), mix(pa, '#fff', .6)), { stroke: dark(pa, .45), sw: .6, tr: tr });
      c.path('M0 2C-14 10 -22 22 -8 26C-2 26 0 16 0 2Z', c.lin(pb, mix(pb, '#fff', .3), mix(pb, '#fff', .55)), { stroke: dark(pb, .45), sw: .6, tr: tr });
      c.path('M0 2C14 10 22 22 8 26C2 26 0 16 0 2Z', c.lin(pb, mix(pb, '#fff', .3), mix(pb, '#fff', .55)), { stroke: dark(pb, .45), sw: .6, tr: tr });
      c.path('M0 -14C-3 -6 -2 0 0 4', 'none', { stroke: dark(pa, .3), sw: .7, op: .5, tr: tr });
    }
    pea(-18, 4, .62, -18, '#e98ab5', '#b79ae0');
    pea(16, -2, .6, 20, '#f2a2c2', '#c6a9e8');
    pea(0, 22, .5, 4, '#eb94bb', '#b79ae0');
  });

  /* ---------- freesia ------------------------------------------------------ */
  def('freesia', 'tall', 'tall', function (c, r) {
    stemCurve(c, 'M-6 48C-4 20 6 -10 -4 -40', '#7aa073', 1.6);
    var g = c.lin('#f09a3c', '#fbe49a', '#fffbe9');
    [[-10, 28, 0], [-7, 12, 1], [-5, -4, 2], [-8, -20, 3]].forEach(function (p, i) {
      var s = 1 - i * .08, tr = 'translate(' + p[0] + ' ' + p[1] + ') rotate(' + (52 - i * 6) + ') scale(' + s + ')';
      c.path('M0 0C4 -3 6 -2 7 0C6 2 4 3 0 0Z', '#d9c87a', { op: .8, tr: tr });
      c.path('M4 0C10 -3 14 -8 24 -9C28 -3 28 3 24 9C14 8 10 3 4 0Z', g, { stroke: '#b4731f', sw: .5, tr: tr });
      for (var k = -1; k <= 1; k++) c.path('M5 0L24 ' + (k * 5), 'none', { stroke: '#e8933a', sw: .5, op: .6, tr: tr });
      c.path('M24 -9C32 -12 34 -4 29 -2C33 2 32 12 24 9Z', c.lin('#f6c36a', '#fdf0c0', '#fff'), { stroke: '#b4731f', sw: .4, op: .95, tr: tr });
    });
    c.circ(-5, -40, 2.4, '#d8e2a0'); c.circ(-8, -33, 2.2, '#d8e2a0');
  });

  /* ---------- baby's breath ------------------------------------------------ */
  def('babys-breath', 'fill', 'round', function (c, r) {
    var tips = [], i;
    for (i = 0; i < 12; i++) {
      var a = -PI / 2 + (i - 5.5) * .24, L = 30 + r() * 12, x = L * cos(a) * 1.1, y = 42 + L * sin(a) * 1.5 - 42 + 0;
      var ex = 44 * cos(a) * (.5 + r() * .5), ey = 44 * sin(a) * (.5 + r() * .5);
      c.path('M0 40Q' + f(ex * .3) + ' ' + f((40 + ey) * .5) + ' ' + f(ex) + ' ' + f(ey), 'none', { stroke: '#9bb892', sw: .7, op: .85 });
      for (var k = 0; k < 4; k++) {
        var tx = ex + (r() - .5) * 18, ty = ey + (r() - .5) * 18; tips.push([tx, ty]);
        c.line(ex, ey, tx, ty, '#a7c09d', .45, .8);
      }
    }
    tips.forEach(function (p) {
      for (var k = 0; k < 5; k++) c.pet('round', 3.6, 2.4, k * 72 + r() * 20, '#ffffff', { x: p[0], y: p[1], stroke: '#b9b4a8', so: .6, sw: .3 });
      c.circ(p[0], p[1], .8, '#f3e6a6');
    });
  });

  /* ---------- foxglove ----------------------------------------------------- */
  def('foxglove', 'tall', 'tall', function (c, r) {
    stemCurve(c, 'M-2 48C-3 20 -1 -10 -2 -44', '#7aa073', 1.7);
    var g = c.lin('#a24d9c', '#dd8fc6', '#fbd3ec');
    for (var i = 0; i < 7; i++) {
      var y = 34 - i * 11, s = 1 - i * .09, side = (i % 2) ? -1 : 1;
      bell(c, 2 * side, y, 9 * s, 17 * s, side * 14 + 0, g, { stroke: '#6e2a6a', inner: '#6e2a6a' });
      for (var k = 0; k < 4; k++) c.circ(2 * side + (r() - .5) * 5 * s, y + 10 * s + r() * 4 * s, .6, '#5a1a54', { op: .8 });
    }
    c.circ(-1, -42, 2.4, '#c58cc0'); c.circ(-2, -37, 2.8, '#cf9ac9');
  });

  /* ---------- delphinium / larkspur --------------------------------------- */
  function spikeFlorets(c, r, P, o) {
    stemCurve(c, 'M0 48L0 -46', '#7aa073', 1.5);
    var n = o.n, i;
    for (i = 0; i < n; i++) {
      var t = i / (n - 1), y = 42 - t * 84, s = o.s0 + (o.s1 - o.s0) * t, x = ((i % 2) ? -1 : 1) * (6.5 - t * 4.5) * (o.spread || 1);
      var col = mix(P.m, P.t, r() * .35 + t * .25);
      if (o.spur) c.path('M' + f(x) + ' ' + f(y) + 'q' + f(x * .7) + ' ' + f(s * .6) + ' ' + f(x * .5) + ' ' + f(s * 1.2), 'none', { stroke: dark(col, .3), sw: 1, op: .7 });
      floret(c, x, y, s, r() * 72, col, { wr: o.wr || .72, stroke: dark(P.d, .2), so: .45, sw: .35 });
      if (o.bee) { c.ell(x, y, s * .3, s * .22, r() * 90, '#fdfdf5', { op: .95 }); c.circ(x, y, s * .08, '#2a2a40'); }
      else c.circ(x, y, s * .14, '#fff5c8');
    }
  }
  def('delphinium', 'tall', 'tall', function (c, r) { spikeFlorets(c, r, { d: '#2c3f9a', m: '#4f68d4', t: '#9fb0f2' }, { n: 14, s0: 10.5, s1: 4.4, bee: true }); });
  def('larkspur', 'tall', 'tall', function (c, r) { spikeFlorets(c, r, { d: '#9a3a8a', m: '#d78ad0', t: '#f7cdee' }, { n: 16, s0: 8.5, s1: 3.6, spur: true, spread: .85, wr: .6 }); });

  /* ---------- stock -------------------------------------------------------- */
  def('stock', 'tall', 'tall', function (c, r) {
    stemCurve(c, 'M0 48L0 -46', '#8aa97a', 1.6);
    var P = { d: '#8e3a7a', m: '#d58ac0', t: '#f8d8ee' };
    for (var i = 0; i < 46; i++) {
      var t = i / 45, y = 42 - t * 86, x = (r() - .5) * (22 - t * 12), s = 6.8 - t * 3;
      floret(c, x, y, s, r() * 90, mix(P.m, P.t, r() * .4), { n: 4, wr: .8, stroke: dark(P.d, .2), so: .45, sw: .3, eye: '#fff4c9', er: .16 });
    }
  });

  /* ---------- wisteria ----------------------------------------------------- */
  def('wisteria', 'tall', 'tall', function (c, r) {
    stemCurve(c, 'M-18 -46C-6 -50 6 -48 8 -38', '#7a6a58', 1.8);
    stemCurve(c, 'M8 -38L0 -26', '#8aa97a', 1);
    var cols = ['#a98ee0', '#8e72d2', '#c8b4f0', '#b59be6'];
    for (var i = 0; i < 70; i++) {
      var t = i / 69, y = -34 + t * 80, w = 20 * Math.pow(1 - t, .85) + 1.5, x = (r() - .5) * 2 * w;
      var col = cols[Math.floor(r() * cols.length)];
      c.ell(x, y, 4.6 - t * 1.4, 3.4 - t, r() * 60 - 30, col, { stroke: '#5d44a8', sw: .3, op: .96 });
      c.ell(x + 1.3, y - 1.4, 2.2, 1.5, 0, '#ffffff', { op: .38 });
    }
  });

  /* ---------- lilac -------------------------------------------------------- */
  def('lilac', 'tall', 'tall', function (c, r) {
    stemCurve(c, 'M0 48L0 30', '#8aa97a', 1.6);
    var cols = ['#c8a2d8', '#b085c9', '#dcc0e8', '#e3cdf0'];
    for (var i = 0; i < 96; i++) {
      var t = i / 95, y = 38 - t * 84, w = 25 * Math.pow(1 - t, .9) + 2, x = (r() - .5) * 2 * w;
      var col = cols[Math.floor(r() * cols.length)];
      floret(c, x, y, 4.3 - t * 1.2, r() * 90, col, { n: 4, wr: .8, stroke: '#7a4f93', so: .4, sw: .25, eye: '#f7edfb', er: .2 });
    }
  });

  /* ---------- plumeria ---------------------------------------------------- */
  def('plumeria', 'fill', 'round', function (c, r) {
    var g = c.lin('#ffd54a', '#fff4d4', '#ffffff'), i;
    for (i = 0; i < 5; i++) c.pet('swirl', 44, 20, i * 72, g, { stroke: '#d98aa3', so: .5, vein: '#f3c3d0' });
    for (i = 0; i < 5; i++) c.path('M2 -4C8 -16 12 -22 8 -34', 'none', { stroke: '#f1a9bd', sw: 1.3, op: .45, tr: 'rotate(' + (i * 72) + ')' });
    c.circ(0, 0, 4.4, '#f7c52a');
  });

  /* ---------- primrose ----------------------------------------------------- */
  def('primrose', 'fill', 'round', function (c, r) {
    var g = c.lin('#5d5fc0', '#9aa0e8', '#dfe2fb'), i;
    for (i = 0; i < 5; i++) c.pet('notch', 41, 22, i * 72, g, { stroke: '#3b3d92', so: .4, vein: '#fff' });
    for (i = 0; i < 5; i++) c.pet('point', 14, 5.4, i * 72 + 36, '#ffd84a', { stroke: '#d99a1e', so: .4, sw: .3 });
    c.circ(0, 0, 4, '#f08a1c');
  });

  /* ---------- pansy -------------------------------------------------------- */
  def('pansy', 'fill', 'round', function (c, r) {
    var gU = c.lin('#2c1458', '#5a2e9c', '#8b61d1'), gS = c.lin('#3a2778', '#6f55bb', '#a690e6'), gL = c.lin('#e3a50c', '#fbd84a', '#fff29a');
    c.pet('round', 40, 22, -33, gU, { stroke: '#1d0c40', so: .5, vein: '#b6a0ee' });
    c.pet('round', 40, 22, 33, gU, { stroke: '#1d0c40', so: .5, vein: '#b6a0ee' });
    c.pet('round', 34, 20, -100, gS, { stroke: '#1d0c40', so: .5 });
    c.pet('round', 34, 20, 100, gS, { stroke: '#1d0c40', so: .5 });
    c.pet('round', 40, 26, 180, gL, { stroke: '#8a5a00', so: .5 });
    [-30, -15, 0, 15, 30].forEach(function (a) { c.path('M0 5L0 28', 'none', { stroke: '#3a1d6e', sw: 1, op: .6, tr: 'rotate(' + (180 + a) + ')' }); });
    c.circ(0, 0, 5, '#ffe45e'); c.circ(0, 0, 2.4, '#7a3b10');
  });

  /* ---------- violet ------------------------------------------------------- */
  def('violet', 'fill', 'round', function (c, r) {
    [[-20, 16, 0], [18, 12, 1], [4, 30, 2]].forEach(function (p) {
      c.path('M0 0C-8 -4 -12 -14 -4 -18C0 -14 0 -14 4 -18C12 -14 8 -4 0 0Z', '#6e9a62', { stroke: '#3a6338', sw: .5, op: .95, tr: 'translate(' + (p[0] * 1.25) + ' ' + (p[1] * 1.25 + 6) + ') scale(1.5)' });
    });
    var g = c.lin('#3d2b95', '#6c55cf', '#a99ae8');
    [[-14, -12, 15], [14, -6, 14], [-2, 12, 15]].forEach(function (p, j) {
      var a0 = j * 20;
      c.pet('round', p[2], 6.5, a0 - 30, g, { x: p[0], y: p[1], stroke: '#2a1b70', so: .5, sw: .35 });
      c.pet('round', p[2], 6.5, a0 + 30, g, { x: p[0], y: p[1], stroke: '#2a1b70', so: .5, sw: .35 });
      c.pet('round', p[2] * .9, 6.5, a0 - 100, g, { x: p[0], y: p[1], stroke: '#2a1b70', so: .5, sw: .35 });
      c.pet('round', p[2] * .9, 6.5, a0 + 100, g, { x: p[0], y: p[1], stroke: '#2a1b70', so: .5, sw: .35 });
      c.pet('round', p[2], 7.5, a0 + 180, c.lin('#5a46c0', '#8a78e0', '#f5f2ff'), { x: p[0], y: p[1], stroke: '#2a1b70', so: .5, sw: .35 });
      c.circ(p[0], p[1], 2.4, '#fff3b0');
    });
  });

  /* ---------- snowdrop ----------------------------------------------------- */
  def('snowdrop', 'fill', 'tall', function (c, r) {
    stemCurve(c, 'M-4 48C-4 20 -14 0 -14 -16', '#7ba26e', 1.5);
    stemCurve(c, 'M6 48C8 24 18 10 16 -8', '#7ba26e', 1.5);
    function drop(x, y, s, a) {
      var tr = 'translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + s + ')';
      c.ell(0, -3, 2.6, 4, 0, '#8ab67a', { op: 1 }); c.add('');
      var gW = c.lin('#cfd8c8', '#f5f8f2', '#ffffff');
      c.path('M0 0C-8 4 -14 18 -6 28C-2 31 0 28 0 22C0 28 2 31 6 28C14 18 8 4 0 0Z', gW, { stroke: '#8a9a80', sw: .5, tr: tr });
      c.path('M-4 -2C-16 6 -16 22 -9 30C-4 24 -4 10 -4 -2Z', gW, { stroke: '#8a9a80', sw: .5, tr: tr });
      c.path('M4 -2C16 6 16 22 9 30C4 24 4 10 4 -2Z', gW, { stroke: '#8a9a80', sw: .5, tr: tr });
      c.path('M-3 24Q0 28 3 24Q0 22 -3 24Z', '#7fb36a', { op: .9, tr: tr });
    }
    drop(-14, -16, 1, 8); drop(16, -8, .92, -10);
  });

  /* ---------- marigold ----------------------------------------------------- */
  def('marigold', 'mid', 'round', function (c, r) {
    var P = { d: '#9a3f00', m: '#f09a00', t: '#ffc94a' }, L = [], ns = [13, 12, 11, 10, 8, 7, 5], ls = [47, 42, 36, 30, 24, 18, 11];
    ns.forEach(function (n, i) { L.push({ n: n, l: ls[i], w: ls[i] * .34, off: i * 13 + r() * 6 }); });
    layers(c, P, L, { shape: 'ruff', hl: '#ffe08a', vein: '#a64b00', so: .45 });
    c.circ(0, 0, 3, '#8a3a00', { op: .7 });
  });

  /* ---------- aster -------------------------------------------------------- */
  def('aster', 'fill', 'round', function (c, r) {
    var P = { d: '#4a56b0', m: '#8a9be8', t: '#d8def9' }, L = [], ns = [26, 24, 20], ls = [46, 40, 33];
    ns.forEach(function (n, i) { L.push({ n: n, l: ls[i], w: 3.4, off: i * 7 }); });
    layers(c, P, L, { shape: 'strap', so: .4, sw: .4, vein: '#fff' });
    c.circ(0, 0, 8.5, c.rad('#ffe46a', '#f2b929', '#d98f12'), { stroke: '#b9770f', sw: .5 });
    spiral(c, 22, 1.7, function (x, y) { c.circ(x, y, .7, '#c1790f', { op: .7 }); });
  });

  /* ---------- bellflower --------------------------------------------------- */
  def('bellflower', 'fill', 'round', function (c, r) {
    var g = c.lin('#4a55bd', '#7b88e2', '#c8cff8'), i;
    for (i = 0; i < 5; i++) c.pet('point', 44, 17, i * 72 + 36, g, { stroke: '#2b3490', so: .5, vein: '#dde2ff' });
    c.circ(0, 0, 11, c.rad('#ffffff', '#e5e8fb', '#b4bdf0'), { op: .95 });
    for (i = 0; i < 5; i++) c.path('M0 -5L0 -11', 'none', { stroke: '#4a55bd', sw: 1, op: .5, tr: 'rotate(' + (i * 72) + ')' });
    for (i = 0; i < 5; i++) { var a = i * 72 * PI / 180; c.line(0, 0, 8 * sin(a), -8 * cos(a), '#ffffff', .7); }
    c.circ(0, 0, 2.6, '#f7e38a');
  });

  /* ---------- buttercup ---------------------------------------------------- */
  def('buttercup', 'fill', 'round', function (c, r) {
    var g = c.lin('#e9a600', '#fcd21a', '#fff07a'), i;
    for (i = 0; i < 5; i++) {
      c.pet('round', 40, 26, i * 72, g, { stroke: '#a87100', so: .45 });
      c.ell(0, -26, 7, 11, 0, '#ffffff', { op: .3, });
      c.add('');
    }
    c.add('');
    c.circ(0, 0, 9, c.rad('#d6e585', '#9bb04a', '#7a9138'), { stroke: '#586d28', sw: .5 });
    stamens(c, 18, 8, 13, '#e8b100', '#f5cf3a', 1.2, 0);
  });

  /* ---------- hellebore ---------------------------------------------------- */
  def('hellebore', 'fill', 'round', function (c, r) {
    var g = c.lin('#8fa87e', '#d7a6b9', '#f4e0e8'), i;
    for (i = 0; i < 5; i++) {
      c.pet('round', 42, 27, i * 72 + 12, g, { stroke: '#6a3a58', so: .4, vein: '#b97f98' });
    }
    for (i = 0; i < 46; i++) { var a = r() * 6.28, d = 12 + r() * 26; c.circ(d * cos(a), d * sin(a), .6 + r() * .5, '#7a3552', { op: .55 }); }
    stamens(c, 30, 5, 12, '#d8cf7a', '#f0d95a', 1.1, 0);
    c.ell(0, 0, 3, 3, 0, '#9fba6a');
  });

  /* ---------- protea ------------------------------------------------------- */
  def('protea', 'mid', 'round', function (c, r) {
    var g1 = c.lin('#8a1f45', '#e66a93', '#fbc6d6'), g2 = c.lin('#7a1a3a', '#d95a85', '#f8b3c8'), g3 = c.lin('#6d1534', '#c8446f', '#f19bb4'), i;
    for (i = 0; i < 14; i++) c.pet('point', 47, 7, i * 360 / 14 + 4, g1, { stroke: '#6a1030', so: .45, vein: '#fff' });
    for (i = 0; i < 14; i++) c.pet('point', 42, 7, i * 360 / 14 + 15, g2, { stroke: '#6a1030', so: .45 });
    for (i = 0; i < 12; i++) c.pet('point', 34, 7.5, i * 30 + 10, g3, { stroke: '#6a1030', so: .45 });
    c.circ(0, 0, 17, c.rad('#6a2a3c', '#3c1a27', '#2b121c'));
    for (i = 0; i < 70; i++) {
      var a = r() * 6.28, d = r() * 15.5, x = d * cos(a), y = d * sin(a);
      c.line(x, y, x + (r() - .5) * 5, y + (r() - .5) * 5 - 2, '#fbefe8', .7, .85);
    }
    for (i = 0; i < 18; i++) { var b = i * 20 * PI / 180; c.circ(14 * cos(b), 14 * sin(b), 1.1, '#f6dfd9', { op: .9 }); }
  });

  /* ---------- sweet william ------------------------------------------------ */
  def('sweet-william', 'fill', 'round', function (c, r) {
    var pos = [[0, 0]], i;
    for (i = 0; i < 6; i++) pos.push([17 * cos(i * 1.047), 17 * sin(i * 1.047)]);
    for (i = 0; i < 6; i++) pos.push([32 * cos(i * 1.047 + .5), 32 * sin(i * 1.047 + .5)]);
    pos.reverse().forEach(function (p) {
      var g = c.lin('#7a0d33', '#b3123f', '#e0486f');
      for (var k = 0; k < 5; k++) c.pet('notch', 11, 7.5, k * 72 + r() * 10, g, { x: p[0], y: p[1], stroke: '#fff4f4', so: .95, sw: .7 });
      c.circ(p[0], p[1], 3.2, '#fff6f6', { op: .95 }); c.circ(p[0], p[1], 1.2, '#7a0d33');
    });
  });

  /* ---------- scabiosa ----------------------------------------------------- */
  def('scabiosa', 'fill', 'round', function (c, r) {
    var g = c.lin('#7f8fd8', '#b8c2f0', '#eef0fc'), i;
    for (i = 0; i < 10; i++) c.pet('ruff', 33, 16, i * 36 + 5, g, { d: 4, stroke: '#4a5aa8', so: .4, vein: '#fff' });
    for (i = 0; i < 9; i++) c.pet('ruff', 28, 14, i * 40 + 20, g, { d: 4, stroke: '#4a5aa8', so: .4 });
    c.circ(0, 0, 16, c.rad('#d7dcf6', '#9aa6e2', '#7684c9'));
    spiral(c, 46, 2.1, function (x, y) {
      c.line(x, y, x + (x * .05), y + (y * .05) - .5, '#5967b7', .7, .9);
      c.circ(x, y, 1, '#fffaf0', { stroke: '#7684c9', sw: .3 });
    });
  });

  /* ---------- lisianthus --------------------------------------------------- */
  def('lisianthus', 'hero', 'round', function (c, r) {
    var P = { d: '#3b2c8f', m: '#6f5bd0', t: '#cbc2f5' };
    layers(c, P, [
      { n: 6, l: 46, w: 24, off: 0, d: 1 }, { n: 6, l: 40, w: 22, off: 30 }, { n: 5, l: 33, w: 19, off: 12 }, { n: 5, l: 25, w: 16, off: 40 }, { n: 4, l: 17, w: 12, off: 5 }
    ], { shape: 'ruff', hl: '#ece8ff', vein: '#e0d9ff' });
    stamens(c, 6, 2, 6, '#f1e6a0', '#e8d56a', 1, 0);
  });

  /* ---------- bleeding heart ----------------------------------------------- */
  def('bleeding-heart', 'tall', 'tall', function (c, r) {
    stemCurve(c, 'M-20 48C-22 10 -14 -34 18 -40', '#7aa073', 1.7);
    var gH = c.lin('#d6406d', '#f57ca0', '#ffd0dd');
    [[-21, 30, 0], [-18, 14, 1], [-13, -2, 2], [-3, -17, 3], [8, -28, 4]].forEach(function (p, i) {
      var s = 1 - i * .08, tr = 'translate(' + (p[0] + 3) + ' ' + (p[1] + 2) + ') rotate(' + (-8 + i * 8) + ') scale(' + s + ')';
      stemCurve(c, 'M' + p[0] + ' ' + (p[1] - 4) + 'Q' + (p[0] + 2) + ' ' + (p[1] - 2) + ' ' + (p[0] + 3) + ' ' + (p[1] + 2), '#7aa073', .8);
      c.path('M0 0C-10 -6 -18 6 -8 16C-4 20 0 24 0 24C0 24 4 20 8 16C18 6 10 -6 0 0Z', gH, { stroke: '#a42250', sw: .6, tr: tr });
      c.path('M-2 -2C-6 -4 -12 2 -9 10', 'none', { stroke: '#fff', sw: 1, op: .5, tr: tr });
      c.path('M0 22C-2 26 -2 31 0 34C2 31 2 26 0 22Z', '#ffffff', { stroke: '#d9b0c0', sw: .4, tr: tr });
    });
  });

  /* ---------- calla lily --------------------------------------------------- */
  def('calla-lily', 'tall', 'cup', function (c, r) {
    var g = c.lin('#a8c394', '#fbf8ee', '#ffffff');
    c.path('M-22 42C-34 14 -28 -26 -3 -46C14 -36 28 -2 22 40Q0 54 -22 42Z', g, { stroke: '#a9b399', sw: .7 });
    c.path('M-22 42C-26 20 -18 -10 -2 -30C6 -6 6 22 12 46Q-6 50 -22 42Z', c.lin('#b9cba4', '#f1efe2', '#fbfaf3'), { stroke: '#a9b399', sw: .6, op: .9 });
    c.path('M-3 -46C-2 -20 0 10 8 44', 'none', { stroke: '#cfd8c0', sw: .6, op: .8 });
    c.path('M-5 34C-8 10 -4 -12 0 -14C5 -10 7 14 5 34Z', c.lin('#d9a410', '#f5cf3a', '#ffe97a'), { stroke: '#a77a05', sw: .5 });
    for (var i = 0; i < 12; i++) c.circ(-1 + (r() - .5) * 4, -10 + i * 3.4, .7, '#b88308', { op: .6 });
  }, true);

  /* ---------- hibiscus ----------------------------------------------------- */
  def('hibiscus', 'mid', 'round', function (c, r) {
    var g = c.lin('#e63d4a', '#ff8d5c', '#ffd08a'), i;
    for (i = 0; i < 5; i++) c.pet('round', 46, 30, i * 72 + 10, g, { stroke: '#a01b2e', so: .45, vein: '#ffe0a8' });
    for (i = 0; i < 5; i++) c.pet('point', 22, 8, i * 72 + 10, c.lin('#7a0a22', '#c4182f', '#e8404f'), { stroke: '#5a0818', so: .3, op: .9 });
    c.line(0, 0, 30 * cos(-.9), 30 * sin(-.9), '#f0a07a', 2.2);
    for (i = 0; i < 16; i++) { var t = .45 + r() * .5, ox = (r() - .5) * 6; c.circ(30 * cos(-.9) * t + ox, 30 * sin(-.9) * t + (r() - .5) * 5, 1.2, '#f7d94a'); }
    for (i = 0; i < 5; i++) c.circ(33 * cos(-.9) + (i - 2) * 1.8, 33 * sin(-.9) + (i % 2) * 1.4, 1.6, '#c4182f');
  });

  /* ---------- cosmos ------------------------------------------------------- */
  def('cosmos', 'fill', 'round', function (c, r) {
    var g = c.lin('#c25a8a', '#f2a9c8', '#fde3ee'), i;
    for (i = 0; i < 8; i++) c.pet('notch', 44, 17.5, i * 45, g, { stroke: '#a23d6e', so: .4, vein: '#e27ba6' });
    c.circ(0, 0, 7, c.rad('#ffe27a', '#f1b82d', '#d98f12'), { stroke: '#b9770f', sw: .4 });
    spiral(c, 16, 1.5, function (x, y) { c.circ(x, y, .6, '#a86a12', { op: .8 }); });
  });

  /* ---------- zinnia ------------------------------------------------------- */
  def('zinnia', 'mid', 'round', function (c, r) {
    var P = { d: '#7d1a62', m: '#d9368d', t: '#fa9cc8' }, L = [], ns = [13, 12, 11, 10, 9, 8, 6], ls = [46, 41, 36, 31, 26, 21, 15];
    ns.forEach(function (n, i) { L.push({ n: n, l: ls[i], w: ls[i] * .33, off: i * 14 + 5 }); });
    layers(c, P, L, { shape: 'round', hl: '#ffd1e8', vein: '#fbb3d6', so: .45 });
    spiral(c, 9, 1.7, function (x, y) { c.circ(x, y, 1.3, '#f2d23b'); });
  });

  /* ---------- yarrow ------------------------------------------------------- */
  def('yarrow', 'fill', 'round', function (c, r) {
    var cols = ['#e89cb0', '#f1b3c2', '#dd8aa4', '#f6c6d2'], cl = [], i, k;
    for (i = 0; i < 26; i++) {
      var a = r() * 6.28, d = sqrt(r()) * 34;
      cl.push([d * cos(a), d * sin(a) * .8 - 4]);
    }
    cl.forEach(function (p) { c.line(p[0], p[1], p[0] * .3, 30, '#9bb892', .5, .6); });
    cl.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p) {
      for (k = 0; k < 6; k++) {
        var a = r() * 6.28, d = r() * 5.5, col = cols[Math.floor(r() * 4)];
        floret(c, p[0] + d * cos(a), p[1] + d * sin(a), 2.8, r() * 72, col, { wr: .8, stroke: '#a85a72', so: .35, sw: .25, eye: '#fbeab0', er: .25 });
      }
    });
  });

  /* ---------- queen anne's lace -------------------------------------------- */
  def('queen-annes-lace', 'fill', 'round', function (c, r) {
    var i, k, rays = 17;
    for (i = 0; i < rays; i++) {
      var a = i * 2 * PI / rays, d = 30 + (i % 3) * 2, ex = d * cos(a), ey = d * sin(a);
      c.path('M0 0Q' + f(ex * .5 + 3) + ' ' + f(ey * .5 - 4) + ' ' + f(ex) + ' ' + f(ey), 'none', { stroke: '#a8c09a', sw: .6, op: .85 });
    }
    for (i = 0; i < rays; i++) {
      var a2 = i * 2 * PI / rays, d2 = 30 + (i % 3) * 2, cx = d2 * cos(a2), cy = d2 * sin(a2);
      for (k = 0; k < 8; k++) {
        var b = k * 2 * PI / 8, rr = 5.4;
        c.line(cx, cy, cx + rr * cos(b) * .85, cy + rr * sin(b) * .85, '#c1d2b4', .3, .7);
        floret(c, cx + rr * cos(b), cy + rr * sin(b), 2.5, k * 20, '#ffffff', { wr: .8, stroke: '#b9b6a8', so: .55, sw: .25 });
      }
      floret(c, cx, cy, 2.5, 0, '#ffffff', { wr: .8, stroke: '#b9b6a8', so: .55, sw: .25 });
    }
    for (i = 0; i < 6; i++) { var b2 = i * 1.047, r0 = 8; floret(c, r0 * cos(b2), r0 * sin(b2), 3, 10, '#ffffff', { wr: .8, stroke: '#b9b6a8', so: .5, sw: .25 }); }
    c.circ(0, 0, 4.2, '#5b1531'); c.circ(0, 0, 2, '#8b2252');
  });

  /* ---------- celosia ------------------------------------------------------ */
  def('celosia', 'fill', 'round', function (c, r) {
    var flame = 'M0 46C-26 34 -36 2 -26 -18C-19 -32 -7 -36 0 -48C7 -36 19 -32 26 -18C36 2 26 34 0 46Z';
    var cp = c.clip(flame);
    c.path(flame, c.lin('#7a0a3a', '#d6246e', '#ff7aa8'), { stroke: '#5a0628', sw: .6 });
    var s = '<g clip-path="' + cp + '">', y;
    for (y = 44; y > -50; y -= 4.2) {
      s += '<path d="M-40 ' + y + 'q8 -7 16 0t16 0t16 0t16 0t16 0" fill="none" stroke="' + (((y + 50) / 4.2 | 0) % 2 ? '#ff9fc1' : '#8f0f47') + '" stroke-width="1.5" opacity=".7"/>';
    }
    c.add(s + '</g>');
    c.path(flame, 'none', { stroke: '#ffb3cf', sw: .6, op: .4 });
  });

  /* ======================================================================
     public API
     ====================================================================== */
  var cache = {};
  function inner(id) {
    if (cache[id]) return cache[id];
    var c = new Ctx(id), m = META[id], R = rng(hash(id));
    var hit;
    if (m.hit === 'tall') hit = '<rect x="-24" y="-47" width="48" height="94" rx="22" fill="transparent"/>';
    else if (m.hit === 'cup') hit = '<ellipse cx="0" cy="0" rx="32" ry="44" fill="transparent"/>';
    else hit = '<circle cx="0" cy="0" r="43" fill="transparent"/>';
    A[id](c, R);
    var out = '<defs>' + c.d.join('') + '</defs>' + hit + '<g class="art">' + c.b.join('') + '</g>';
    cache[id] = out;
    return out;
  }
  window.GardenArt = {
    ids: Object.keys(A),
    meta: META,
    inner: inner,
    svg: function (id, cls) {
      return '<svg class="' + (cls || 'flower-art') + '" viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">' + inner(id) + '</svg>';
    }
  };
})();
