/* Pixel / halftone pattern system for Abhishek's portfolio.
   Every graphic on the site is drawn here from a small grid of marks. */
(function () {
  var PAL = {};
  function refreshPal() { var t = window.themeColors ? window.themeColors() : null; if (t) for (var k in t) PAL[k] = t[k]; }
  refreshPal();
  var reduced = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- noise ---------- */
  function hash(x, y, s) { var n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
  function vnoise(x, y, s) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, s) { var t = 0, a = 0.5, f = 1; for (var i = 0; i < 4; i++) { t += a * vnoise(x * f, y * f, s + i * 13); f *= 2; a *= 0.5; } return t / 0.9375; }

  function setup(el) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = el.clientWidth, H = el.clientHeight;
    el.width = Math.round(W * dpr); el.height = Math.round(H * dpr);
    var ctx = el.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, W: W, H: H };
  }
  function cross(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke(); }

  /* `show(i, j)` returns true once a cell has "arrived" in the reveal. */
  var DRAW = {};

  DRAW.map = function (ctx, W, H, p, show) {
    ctx.fillStyle = p.field; ctx.fillRect(0, 0, W, H);
    var cell = 14, cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      if (!show(i, j)) continue;
      var x = i * cell + 7, y = j * cell + 7;
      var ex = (x - W * 0.52) / (W * 0.55), ey = (y - H * 0.5) / (H * 0.6);
      var n = fbm(x * 0.009, y * 0.009, 3) + 0.22 * (1 - Math.sqrt(ex * ex + ey * ey)) - 0.05;
      if (n > 0.6) {
        if (hash(i, j, 9) < 0.018) { ctx.fillStyle = p.soft; ctx.fillRect(x - 5, y - 5, 10, 10); }
        else { ctx.fillStyle = p.mark; ctx.fillRect(x - 4, y - 4, 8, 8); }
      } else if (n > 0.54) {
        ctx.strokeStyle = p.mark; ctx.lineWidth = 1; ctx.strokeRect(x - 4, y - 4, 8, 8);
      } else if (hash(i, j, 5) < 0.15) {
        ctx.strokeStyle = p.soft; ctx.lineWidth = 1; ctx.globalAlpha = 0.85; cross(ctx, x, y, 2.5); ctx.globalAlpha = 1;
      }
    }
  };

  DRAW.ring = function (ctx, W, H, p, show) {
    ctx.fillStyle = p.page; ctx.fillRect(0, 0, W, H);
    var cx = W * 0.56, cy = H * 0.52, r0 = Math.min(W, H) * 0.17, slots = 112;
    var step = Math.min(18, (Math.min(W, H) * 0.5 - r0 - 8) / 12), cr = Math.max(3.1, step * 0.36);
    for (var k = 0; k < slots; k++) {
      var ang = k / slots * Math.PI * 2 - Math.PI / 2;
      var v = 0.15 + 0.85 * fbm(k * 0.08, 1.3, 5);
      var n = Math.max(1, Math.round(v * 12));
      for (var j = 0; j < n; j++) {
        if (!show(k, j)) continue;
        var rr = r0 + j * step, x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr;
        if (j === n - 1) { ctx.fillStyle = p.deep; ctx.beginPath(); ctx.arc(x, y, cr + 0.2, 0, Math.PI * 2); ctx.fill(); }
        else { ctx.strokeStyle = p.accent; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, cr, 0, Math.PI * 2); ctx.stroke(); }
      }
    }
    ctx.fillStyle = p.ink;
    for (var m = 0; m < 56; m++) { if (!show(m, 40)) continue; var a2 = m / 56 * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a2) * (r0 - 16), cy + Math.sin(a2) * (r0 - 16), 1.1, 0, Math.PI * 2); ctx.fill(); }
  };

  DRAW.stitch = function (ctx, W, H, p, show) {
    ctx.fillStyle = p.page; ctx.fillRect(0, 0, W, H);
    var cell = 12, cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    ctx.strokeStyle = p.ink; ctx.globalAlpha = 0.07; ctx.lineWidth = 1;
    for (var gx = 0; gx <= cols; gx++) { ctx.beginPath(); ctx.moveTo(gx * cell + 0.5, 0); ctx.lineTo(gx * cell + 0.5, H); ctx.stroke(); }
    for (var gy = 0; gy <= rows; gy++) { ctx.beginPath(); ctx.moveTo(0, gy * cell + 0.5); ctx.lineTo(W, gy * cell + 0.5); ctx.stroke(); }
    ctx.globalAlpha = 1;
    var sc = Math.min(1, W / 520);
    var P0 = [W * 0.06, H * 1.02], P1 = [W * 0.34, H * 0.28], P2 = [W * 0.98, H * 0.12];
    function pt(t) { var a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t; return [a * P0[0] + b * P1[0] + c * P2[0], a * P0[1] + b * P1[1] + c * P2[1]]; }
    var samples = []; for (var s = 0; s <= 80; s++) samples.push(pt(s / 80));
    var leaves = [], ts = [0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86];
    for (var li = 0; li < ts.length; li++) {
      var t = ts[li], a0 = pt(t), a1 = pt(t + 0.01), tang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]);
      var side = li % 2 ? 1 : -1, dir = tang + side * 0.95;
      leaves.push({ x: a0[0], y: a0[1], c: Math.cos(dir), s: Math.sin(dir), L: 118 * sc * (1 - 0.35 * t) + 30, w: 30 * sc * (1 - 0.3 * t) + 6, side: side });
    }
    ctx.lineCap = 'round'; ctx.lineWidth = 1.7;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      if (!show(i, j)) continue;
      var x = i * cell + 6, y = j * cell + 6, col = null;
      var md = 1e9; for (var q = 0; q < samples.length; q++) { var ddx = x - samples[q][0], ddy = y - samples[q][1], dd = ddx * ddx + ddy * ddy; if (dd < md) md = dd; }
      if (md < 36) col = p.ink;
      else for (var k = 0; k < leaves.length; k++) {
        var lf = leaves[k], rx = x - lf.x, ry = y - lf.y, along = rx * lf.c + ry * lf.s, across = -rx * lf.s + ry * lf.c;
        if (along > 0 && along < lf.L) {
          var half = lf.w * Math.sin(Math.PI * along / lf.L);
          if (Math.abs(across) < half) {
            var sn = Math.abs(across) / half;
            col = sn < 0.16 ? p.ink : (sn > 0.8 ? p.deep : (across * lf.side > 0 ? p.accent : p.soft));
            break;
          }
        }
      }
      if (col) { ctx.strokeStyle = col; cross(ctx, x, y, 3.6); }
    }
  };

  DRAW.land = function (ctx, W, H, p, show) {
    ctx.fillStyle = p.night; ctx.fillRect(0, 0, W, H);
    var mx = W * 0.76, my = H * 0.22, mr = Math.min(36, W * 0.07);
    for (var y = 4, j = 0; y < H; y += 7, j++) for (var x = 0, i = 0; x < W; x += 6, i++) {
      if (!show(i, j)) continue;
      var back = H * 0.44 + 34 * Math.sin(x * 0.011 + 1) + 20 * Math.sin(x * 0.029) + 7 * Math.sin(x * 0.083);
      var front = H * 0.64 + 42 * Math.sin(x * 0.0075 + 2.4) + 15 * Math.sin(x * 0.026 + 1) + 5 * Math.sin(x * 0.09);
      var hs = hash(x, y, 11);
      if (y > front) {
        var depth = (y - front) / (H - front + 1);
        if (hs < depth * 0.55) continue;
        ctx.fillStyle = p.mark; ctx.fillRect(x, y, 5 * (1 - 0.45 * depth), 1.6);
      } else if (y > back) {
        if (hs < 0.35) continue;
        ctx.fillStyle = p.soft; ctx.fillRect(x, y, 3.5, 1.4);
      } else {
        var dxm = x - mx, dym = y - my;
        if (dxm * dxm + dym * dym < mr * mr) { ctx.fillStyle = p.mark; ctx.fillRect(x, y, 5.5, 1.6); }
        else if (hs < 0.22 * (y / back)) { ctx.fillStyle = p.soft; ctx.globalAlpha = 0.6; ctx.fillRect(x, y, 1.5, 1.4); ctx.globalAlpha = 1; }
      }
    }
  };

  /* ---------- a kirana store, in pixels ---------- */
  var FONT = { K: ['10001','10010','10100','11000','10100','10010','10001'], I: ['111','010','010','010','010','010','111'],
    R: ['11110','10001','10001','11110','10100','10010','10001'], A: ['01110','10001','10001','11111','10001','10001','10001'],
    N: ['10001','11001','10101','10011','10001','10001','10001'], C: ['01110','10001','10000','10000','10000','10001','01110'],
    L: ['10000','10000','10000','10000','10000','10000','11111'], U: ['10001','10001','10001','10001','10001','10001','01110'],
    B: ['11110','10001','10001','11110','10001','10001','11110'], Y: ['10001','10001','01010','00100','00100','00100','00100'],
    E: ['11111','10000','10000','11110','10000','10000','11111'], S: ['01111','10000','10000','01110','00001','00001','11110'],
    ' ': ['000','000','000','000','000','000','000'],
    0: ['01110','10001','10001','10001','10001','10001','01110'], 1: ['00100','01100','00100','00100','00100','00100','01110'],
    2: ['01110','10001','00001','00010','00100','01000','11111'], 3: ['11110','00001','00001','01110','00001','00001','11110'],
    4: ['00010','00110','01010','10010','11111','00010','00010'], 5: ['11111','10000','11110','00001','00001','10001','01110'],
    6: ['00110','01000','10000','11110','10001','10001','01110'], 7: ['11111','00001','00010','00100','01000','01000','01000'],
    8: ['01110','10001','10001','01110','10001','10001','01110'], 9: ['01110','10001','10001','01111','00001','00010','01100'] };
  function textW(w) { var n = 0; for (var k = 0; k < w.length; k++) n += FONT[w[k]][0].length + 1; return n - 1; }
  function text(px, w, x, y, col, a) { for (var k = 0; k < w.length; k++) { var g = FONT[w[k]];
      for (var r = 0; r < 7; r++) for (var q = 0; q < g[r].length; q++) if (g[r][q] === '1') px(x + q, y + r, col, a); x += g[0].length + 1; } }

  DRAW.shop = function (ctx, W, H, p, show, t) {
    var still = t == null; t = still ? 0 : t;
    ctx.fillStyle = p.page; ctx.fillRect(0, 0, W, H);
    var c = Math.max(4, Math.floor(Math.min(W / 70, H / 56))), gw = Math.floor(W / c), gh = Math.floor(H / c);
    function px(i, j, col, a) { if (i < 0 || j < 0 || i >= gw || j >= gh || !show(i, j)) return; ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.fillRect(i * c + 0.5, j * c + 0.5, c - 1, c - 1); ctx.globalAlpha = 1; }
    function rect(x0, y0, w, h, col, a) { for (var j = y0; j < y0 + h; j++) for (var i = x0; i < x0 + w; i++) px(i, j, col, a); }
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) if (hash(i, j, 81) < 0.05) px(i, j, p.soft, 0.35);
    var sw = 46, x0 = Math.round((gw - sw) / 2) + 2, base = gh - 4, y0 = base - 47;
    rect(0, base, gw, 1, p.ink, 0.5);
    // sign: KIRANA / CLUB, framed by chasing bulbs
    var sx = x0 + 2, sgw = sw - 4, sgh = 19;
    rect(sx, y0, sgw, sgh, p.accent);
    text(px, 'KIRANA', sx + Math.floor((sgw - textW('KIRANA')) / 2), y0 + 2, p.page);
    text(px, 'CLUB', sx + Math.floor((sgw - textW('CLUB')) / 2), y0 + 10, p.page);
    var bulbs = [], k;
    for (k = sx; k < sx + sgw; k += 2) { bulbs.push([k, y0 - 1]); bulbs.push([k, y0 + sgh]); }
    for (k = y0 + 1; k < y0 + sgh; k += 2) { bulbs.push([sx - 1, k]); bulbs.push([sx + sgw, k]); }
    var chase = Math.floor(t * 8);
    bulbs.forEach(function (b, n) { var lit = still || (n + chase) % 3 === 0; px(b[0], b[1], lit ? p.deep : p.soft, lit ? 1 : 0.35); });
    // walls and a striped, scalloped awning
    var ay = y0 + sgh + 1;
    rect(x0, ay, sw, base - ay, p.ink, 0.9);
    for (var i = x0 - 2; i < x0 + sw + 2; i++) { var stripe = Math.floor((i - x0) / 3) % 2 ? p.page : p.accent;
      for (var r = 0; r < 4; r++) px(i, ay + r, stripe); if (((i - x0) % 3) !== 1) px(i, ay + 4, stripe); }
    var ox = x0 + 3, oy = ay + 6, ow = sw - 6, oh = base - 6 - oy;
    rect(ox, oy, ow, oh, p.night);
    var cols = [p.accent, p.soft, p.deep, p.mark];
    for (var sh2 = 0; sh2 < 3; sh2++) { var sy = oy + 3 + sh2 * 4; if (sy + 1 >= oy + oh) break;
      rect(ox + 1, sy + 1, ow - 2, 1, p.soft, 0.7);
      for (var i = ox + 2; i < ox + ow - 2; ) { var bw = 1 + Math.floor(hash(i, sy, 82) * 2), bh = 2 + Math.floor(hash(i, sy, 83) * 2), col = cols[Math.floor(hash(i, sy, 84) * 4)];
        if (hash(i, sy, 85) > 0.15) rect(i, sy + 1 - bh, bw, bh, col); i += bw + 1; } }
    rect(ox - 1, base - 6, ow + 2, 6, p.accent);
    rect(ox - 1, base - 6, ow + 2, 1, p.page, 0.6);
    for (var jx = ox + 3; jx < ox + ow - 3; jx += 5) { rect(jx, base - 9, 3, 3, p.soft, 0.9); rect(jx, base - 10, 3, 1, p.deep); }
    [[x0 - 9], [x0 - 5], [x0 + sw + 2], [x0 + sw + 6]].forEach(function (sk) {
      var sx2 = sk[0]; rect(sx2, base - 5, 4, 5, p.soft); rect(sx2 + 1, base - 6, 2, 1, p.soft); px(sx2 + 1, base - 3, p.page, 0.6); px(sx2 + 2, base - 2, p.page, 0.6); });
    // a shopper strolls past with a bag
    var mx = still ? x0 - 15 : Math.floor((t * 5) % (gw + 14)) - 7, step = still ? 0 : Math.floor(t * 5) % 2, my = base - 9;
    rect(mx + 1, my, 2, 2, p.mark); rect(mx, my + 2, 4, 4, p.deep);
    px(mx + (step ? 0 : 1), my + 6, p.ink); px(mx + (step ? 0 : 1), my + 7, p.ink); px(mx + (step ? 3 : 2), my + 6, p.ink); px(mx + (step ? 3 : 2), my + 7, p.ink);
    rect(mx + 4, my + 3, 2, 3, p.accent); px(mx + 4, my + 2, p.accent);
  };

  /* ---------- a goods truck on the move (animated) ---------- */
  var truckBg = { key: '', cv: null };
  DRAW.truck = function (ctx, W, H, p, show, t) {
    var c = Math.max(4, Math.floor(Math.min(W / 90, H / 46))), gw = Math.ceil(W / c), gh = Math.ceil(H / c), roadY = Math.round(gh * 0.72);
    var key = W + 'x' + H + p.page + p.soft + p.accent;
    if (truckBg.key !== key) {           // map dots and route drawn once, then reused every frame
      var bc = document.createElement('canvas'), d = Math.min(2, window.devicePixelRatio || 1); bc.width = W * d; bc.height = H * d;
      var b = bc.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0); b.fillStyle = p.page; b.fillRect(0, 0, W, H);
      for (var j = 0; j < roadY - 2; j++) for (var i = 0; i < gw; i++) {
        var n = fbm(i * 0.08, j * 0.12, 9); if (n > 0.55) { b.globalAlpha = 0.18 + (n - 0.55) * 1.2; b.fillStyle = p.soft; b.fillRect(i * c + 1, j * c + 1, c - 2, c - 2); }
      }
      b.globalAlpha = 1;
      for (var i = 2; i < gw - 6; i += 2) { var y = Math.round(roadY * 0.42 + Math.sin(i * 0.09) * roadY * 0.14 - i * 0.05); b.fillStyle = p.accent; b.fillRect(i * c + 1, y * c + 1, c - 2, c - 2); }
      var pinX = gw - 6, pinY = Math.round(roadY * 0.42 + Math.sin(pinX * 0.09) * roadY * 0.14 - pinX * 0.05) - 5;
      [[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1],[4,1],[0,2],[1,2],[3,2],[4,2],[0,3],[1,3],[2,3],[3,3],[4,3],[1,4],[2,4],[3,4],[2,5]].forEach(function (q) { b.fillStyle = p.accent; b.fillRect((pinX + q[0] - 2) * c, (pinY + q[1]) * c, c, c); });
      b.fillStyle = p.ink; b.globalAlpha = 0.12; b.fillRect(0, roadY * c, W, 6 * c); b.globalAlpha = 1;
      truckBg = { key: key, cv: bc };
    }
    ctx.drawImage(truckBg.cv, 0, 0, W, H);
    function px(i, j, col, a) { ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.fillRect(i * c + 0.5, j * c + 0.5, c - 1, c - 1); ctx.globalAlpha = 1; }
    function rect(x0, y0, w, h, col, a) { for (var j = y0; j < y0 + h; j++) for (var i = x0; i < x0 + w; i++) px(i, j, col, a); }
    // lane markings scroll the other way, so the road feels like it's moving
    var L = 40, SPEED = 16;
    if (t == null) t = (gw * 0.52 + 5) / SPEED;             // still frame: truck in the middle
    var laneY = roadY + 3, shift = Math.floor(t * 22) % 8;
    for (var i = -8; i < gw + 8; i += 8) rect(i - shift, laneY, 4, 1, p.mark, 0.8);
    // the truck
    var x = Math.floor(((t * SPEED) % (gw + L + 10)) - L - 5), y = roadY - 13;
    rect(x, y + 3, 28, 9, p.accent);                                   // cargo body
    for (var i = x + 1; i < x + 27; i += 3) px(i, y + 5, p.page, 0.9);  // painted trim, like a decorated goods carrier
    rect(x, y + 8, 28, 1, p.page, 0.7);
    for (var k = 0; k < 7; k++) { var sx = x + 1 + k * 4; rect(sx, y, 3, 3, p.soft); px(sx + 1, y - 1, p.soft); }   // sacks on top
    rect(x + 29, y + 4, 10, 8, p.deep);                                // cab
    rect(x + 31, y + 5, 6, 3, p.page, 0.85);                          // windscreen
    px(x + 39, y + 10, p.mark); px(x + 38, y + 10, p.mark);            // headlight
    rect(x - 1, y + 12, 41, 1, p.ink, 0.8);                            // chassis
    var spin = Math.floor(t * 12) % 4;
    [x + 5, x + 10, x + 33].forEach(function (wx) {
      rect(wx - 1, y + 13, 3, 3, p.ink); px(wx - 2, y + 14, p.ink); px(wx + 2, y + 14, p.ink); px(wx, y + 12, p.ink);
      var hub = [[0, 0], [1, 1], [0, 2], [-1, 1]][spin]; px(wx + hub[0] * 0 , y + 14, p.mark); px(wx + hub[0], y + 13 + hub[1], p.soft);
    });
    for (var k = 1; k < 5; k++) if (hash(k, Math.floor(t * 8), 86) > 0.4) px(x - 2 - k * 2, y + 13 + (k % 2), p.soft, 0.6 - k * 0.1);  // dust
  };

  /* ---------- FarMart Dashak: a counter that climbs from 1 to 10 ---------- */
  DRAW.ten = function (ctx, W, H, p, show, t) {
    var still = t == null, T = still ? 6 : t % 8.5;
    ctx.fillStyle = p.page; ctx.fillRect(0, 0, W, H);
    var cell = 8, cols = Math.ceil(W / cell), rows = Math.ceil(H / cell);
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) if (show(i, j) && hash(i, j, 62) < 0.06) { ctx.fillStyle = p.ink; ctx.globalAlpha = 0.16; ctx.fillRect(i * cell + 3, j * cell + 3, 2, 2); ctx.globalAlpha = 1; }
    var n = Math.min(10, 1 + Math.floor(T / 0.42)), str = String(n), fresh = !still && n < 10 && (T % 0.42) < 0.1;
    var block = cell * Math.max(1, Math.floor(H * 0.5 / 7 / cell)), gl = str.length * 6 - 1;
    var ox = Math.round((W - gl * block) / 2 / cell) * cell, oy = Math.round((H * 0.42 - 3.5 * block) / cell) * cell;
    for (var d = 0; d < str.length; d++) { var g = FONT[str[d]];
      for (var r = 0; r < 7; r++) for (var q = 0; q < 5; q++) { if (g[r][q] !== '1') continue;
        var bx = ox + (d * 6 + q) * block, by = oy + r * block, sub = block / cell;
        for (var jj = 0; jj < sub; jj++) for (var ii = 0; ii < sub; ii++) {
          var ci = Math.floor(bx / cell) + ii, cj = Math.floor(by / cell) + jj; if (!show(ci, cj)) continue;
          var edge = ii === 0 || jj === 0 || ii === sub - 1 || jj === sub - 1, rad = (edge ? 1.7 : 2.9) * (fresh ? 1.15 : 1);
          ctx.fillStyle = hash(ci, cj, 61) < 0.08 ? p.soft : p.accent; ctx.beginPath(); ctx.arc(ci * cell + 4, cj * cell + 4, rad, 0, Math.PI * 2); ctx.fill(); } } }
    // ten progress squares
    var ty = oy + 7 * block + cell * 3, tw = 10 * cell * 2 - cell, tx = Math.round((W - tw) / 2 / cell) * cell;
    for (var k = 0; k < 10; k++) { ctx.fillStyle = k < n ? p.accent : p.ink; ctx.globalAlpha = k < n ? 1 : 0.18; ctx.fillRect(tx + k * cell * 2, ty, cell, cell); }
    ctx.globalAlpha = 1;
    if (n === 10) {
      var lc = Math.max(3, Math.floor(cell / 2)), lw = textW('YEARS') * lc, lx = Math.round((W - lw) / 2), ly = ty + cell * 2.5;
      text(function (i, j, col) { ctx.fillStyle = col; ctx.fillRect(lx + i * lc, ly + j * lc, lc - 1, lc - 1); }, 'YEARS', 0, 0, p.ink);
      var since = still ? 3 : T - 3.78;
      for (var m = 0; m < 70; m++) {
        var sx = hash(m, 1, 63) * W, sp = 60 + hash(m, 2, 64) * 110, sy = -20 - hash(m, 3, 65) * H * 0.6 + since * sp;
        if (still) sy = hash(m, 4, 66) * H;
        if (sy < -10 || sy > H) continue;
        ctx.fillStyle = [p.accent, p.soft, p.deep, p.ink][m % 4]; var sz = m % 3 ? 4 : 6;
        ctx.fillRect(Math.round((sx + Math.sin(since * 3 + m) * 8) / 2) * 2, Math.round(sy / 2) * 2, sz, sz);
      }
    }
  };

  /* ---------- Waffle: a golden waffle with butter, strawberries, syrup and steam ---------- */
  DRAW.waffle = function (ctx, W, H, p, show, t) {
    var still = t == null; t = still ? 1.4 : t;
    ctx.fillStyle = p.page; ctx.fillRect(0, 0, W, H);
    var c = Math.max(4, Math.floor(Math.min(W / 84, H / 52))), gw = Math.floor(W / c), gh = Math.floor(H / c);
    function px(i, j, col, a) { if (i < 0 || j < 0 || i >= gw || j >= gh || !show(i, j)) return; ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.fillRect(i * c + 0.5, j * c + 0.5, c - 1, c - 1); ctx.globalAlpha = 1; }
    // a pink waffle in every theme; only the strawberries are red
    var G = { hi: '#F8D2EF', ridge: '#EAA5DD', pocket: '#B96FA9', rim: '#8E4F81', syrup: '#7A3F6C', butter: '#FFE6F6', butterHi: '#FFFFFF', berry: '#E0364E', seed: '#FFD6DC', leaf: '#4E9B47' };
    var cx = gw / 2, cy = gh * 0.56, R = Math.min(gw * 0.26, gh * 0.4), sq = 0.66;
    // plate
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var u = (i + 0.5 - cx) / (R * 1.42), v = (j + 0.5 - cy - 3) / (R * 1.42 * sq), d = u * u + v * v;
      if (d < 1) px(i, j, p.ink, d > 0.86 ? 0.3 : 0.1);
    }
    // waffle body, thickness first, then the gridded top
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var u = (i + 0.5 - cx) / R, v = (j + 0.5 - cy - 2) / (R * sq);
      if (u * u + v * v < 1) px(i, j, G.rim);
    }
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var u = (i + 0.5 - cx) / R, v = (j + 0.5 - cy) / (R * sq), d = u * u + v * v; if (d >= 1) continue;
      var gi = ((i - Math.floor(cx)) % 4 + 4) % 4, gj = ((j - Math.floor(cy)) % 3 + 3) % 3, pocket = gi >= 2 && gj >= 1;
      var col = pocket ? G.pocket : (d > 0.8 ? G.rim : G.ridge);
      if (!pocket && d < 0.8 && u < -0.1 && v < -0.1 && hash(i, j, 91) < 0.45) col = G.hi;
      px(i, j, col);
    }
    // syrup pooled in the pockets around the butter
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var u = (i + 0.5 - cx) / (R * 0.42), v = (j + 0.5 - cy + 1) / (R * 0.42 * sq), d = u * u + v * v;
      if (d < 1 && hash(i, j, 92) < 0.5 - d * 0.35) px(i, j, G.syrup, 0.6);
    }
    // syrup drips over the front edge, growing and falling
    [-0.55, -0.15, 0.3, 0.62].forEach(function (f, n) {
      var x = Math.round(cx + f * R), edge = Math.round(cy + Math.sqrt(Math.max(0, 1 - f * f)) * R * sq) + 1;
      var cyc = (t * 0.9 + n * 0.37) % 1, len = Math.floor(cyc * 7);
      for (var q = 0; q < Math.min(len, 4); q++) px(x, edge + q, G.syrup);
      if (len > 4) px(x, edge + len, G.syrup, 0.9);
    });
    // butter pat
    var bx = Math.round(cx - 3), by = Math.round(cy - 3);
    for (var j = 0; j < 4; j++) for (var i = 0; i < 6; i++) px(bx + i, by + j, (i < 2 && j < 2) ? G.butterHi : G.butter);
    for (var i = 0; i < 6; i++) px(bx + i, by + 4, G.rim, 0.6);
    // strawberry slices
    [[-0.52, -0.25], [0.45, -0.3], [0.1, 0.42]].forEach(function (s2) {
      var x = Math.round(cx + s2[0] * R), y = Math.round(cy + s2[1] * R * sq);
      [[1,0],[2,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[1,3],[2,3]].forEach(function (q) { px(x + q[0], y + q[1], G.berry); });
      px(x + 1, y + 1, G.seed); px(x + 2, y + 2, G.seed); px(x + 1, y - 1, G.leaf); px(x + 2, y - 1, G.leaf);
    });
    // steam rising
    if (!still) [-0.35, 0.05, 0.4].forEach(function (f, n) {
      var x0 = cx + f * R, top = Math.round(cy - R * sq) - 2;
      for (var k = 0; k < 12; k++) { var rise = (t * 5 + n * 4) % 12, y = top - ((k + rise) % 12), wob = Math.round(Math.sin((y + t * 4) * 0.55 + n) * 1.2);
        px(Math.round(x0 + wob), y, p.ink, 0.28 * (1 - ((k + rise) % 12) / 12)); }
    });
  };

  /* ---------- AI video ads: a film strip of little ad frames scrolling past a play button, with sparkles ---------- */
  DRAW.reel = function (ctx, W, H, p, show, t) {
    var still = t == null; t = still ? 0.6 : t;
    ctx.fillStyle = p.page; ctx.fillRect(0, 0, W, H);
    var c = Math.max(4, Math.floor(Math.min(W / 84, H / 52))), gw = Math.floor(W / c), gh = Math.floor(H / c);
    function px(i, j, col, a) { if (i < 0 || j < 0 || i >= gw || j >= gh || !show(i, j)) return; ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.fillRect(i * c + 0.5, j * c + 0.5, c - 1, c - 1); ctx.globalAlpha = 1; }
    var top = Math.round(gh * 0.3), bot = Math.round(gh * 0.72), shift = Math.floor(t * 7);   // the strip, and how far it has rolled
    // the strip itself, with sprocket holes along both edges
    for (var j = top; j <= bot; j++) for (var i = 0; i < gw; i++) {
      var edge = j - top < 3 || bot - j < 3;
      if (edge && (j === top + 1 || j === bot - 1) && ((i + shift) % 4) < 2) continue;   // a hole
      px(i, j, p.ink, edge ? 0.92 : 0.86);
    }
    // frames: a pack, a bowl with steam, a sunrise over a field, repeating
    var fw = 15, gap = 3, inTop = top + 4, inBot = bot - 4, fh = inBot - inTop;
    for (var k = -1; k < gw / (fw + gap) + 2; k++) {
      var x0 = k * (fw + gap) - (shift % (fw + gap)), kind = ((k + Math.floor(shift / (fw + gap))) % 3 + 3) % 3;
      for (var j = inTop; j <= inBot; j++) for (var i = 0; i < fw; i++) px(x0 + i, j, p.page);
      var mx = x0 + Math.floor(fw / 2), base = inBot - 1;
      if (kind === 0) {           // a product pack with a label band
        for (var j = 0; j < Math.min(9, fh - 2); j++) for (var i = -3; i <= 3; i++) px(mx + i, base - j, j > 2 && j < 6 ? p.soft : p.accent);
        px(mx - 1, base - 9, p.accent); px(mx + 1, base - 9, p.accent);
      } else if (kind === 1) {    // a bowl with rising steam
        for (var i = -5; i <= 5; i++) for (var j = 0; j < 3 - Math.floor(Math.abs(i) / 3); j++) px(mx + i, base - j, p.accent);
        for (var i = -4; i <= 4; i++) px(mx + i, base - 3, p.soft);
        for (var n = 0; n < 3; n++) { var wob = Math.round(Math.sin(t * 3 + n * 2) * 0.8); px(mx - 3 + n * 3 + wob, base - 5 - n % 2, p.mark, 0.7); px(mx - 3 + n * 3, base - 7, p.mark, 0.4); }
      } else {                    // a sunrise over field rows
        for (var i = 0; i < fw; i++) { px(x0 + i, base, p.soft); px(x0 + i, base - 2, p.soft, 0.6); }
        for (var i = -2; i <= 2; i++) for (var j = 0; j <= 2 - Math.abs(i) / 1.5; j++) px(mx + i, base - 4 - j, p.accent);
      }
    }
    // the play button, gently pulsing
    var cx = gw / 2, cy = (top + bot) / 2, R = Math.min(gw, gh) * 0.2 * (still ? 1 : 1 + Math.sin(t * 2.4) * 0.04);
    for (var j = Math.floor(cy - R - 1); j <= cy + R + 1; j++) for (var i = Math.floor(cx - R - 1); i <= cx + R + 1; i++) {
      var d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy);
      if (d < R - 1) px(i, j, p.page); else if (d < R + 0.6) px(i, j, p.accent);
    }
    var tw = R * 0.55;
    for (var j = Math.floor(cy - tw); j <= cy + tw; j++) for (var i = Math.floor(cx - tw * 0.6); i <= cx + tw; i++) {
      var u = (i + 0.5 - (cx - tw * 0.6)) / (tw * 1.6), half = (1 - u) * tw;
      if (u >= 0 && u <= 1 && Math.abs(j + 0.5 - cy) <= half) px(i, j, p.accent);
    }
    // sparkles: the "AI" magic, twinkling above and below the strip
    [[0.12, 0.14], [0.3, 0.86], [0.7, 0.12], [0.88, 0.84], [0.55, 0.9], [0.45, 0.1]].forEach(function (s2, n) {
      var x = Math.round(gw * s2[0]), y = Math.round(gh * s2[1]), a = still ? 0.8 : 0.25 + 0.75 * Math.abs(Math.sin(t * 1.6 + n * 1.3)), r = a > 0.7 ? 2 : 1;
      px(x, y, p.accent, a); for (var q = 1; q <= r; q++) { px(x + q, y, p.accent, a * 0.7); px(x - q, y, p.accent, a * 0.7); px(x, y + q, p.accent, a * 0.7); px(x, y - q, p.accent, a * 0.7); }
    });
  };

  DRAW.band = function (ctx, W, H, p) {
    ctx.fillStyle = p.page; ctx.fillRect(0, 0, W, H);
    var cell = 8, cols = Math.ceil(W / cell), rows = Math.round(H / cell);
    ctx.fillStyle = p.footer;
    for (var j = 0; j < rows; j++) {
      var f = j / (rows - 1), prob = Math.pow(f, 1.7), size = 3 + 5 * f;
      for (var i = 0; i < cols; i++) {
        if (j === rows - 1 || hash(i, j, 21) < prob) ctx.fillRect(i * cell + (cell - size) / 2, j * cell + (cell - size) / 2, size, size);
      }
    }
  };

  /* ---------- static patterns with a density reveal on scroll ---------- */
  function Static(el) {
    this.el = el; this.name = el.getAttribute('data-pattern'); this.progress = reduced ? 1 : 0; this.started = reduced;
    this.base = null; this.wave = null;
  }
  Static.prototype.draw = function () {
    if (!this.el.clientWidth) return;
    var c = setup(this.el), pr = this.progress;
    this.ctx = c.ctx; this.W = c.W; this.H = c.H;
    var show = pr >= 1 ? function () { return true; } : function (i, j) { return hash(i, j, 99) < pr; };
    DRAW[this.name](c.ctx, c.W, c.H, PAL, show, this.t);
    this.base = pr >= 1 && !this.animated ? c.ctx.getImageData(0, 0, this.el.width, this.el.height) : null;
  };
  Static.prototype.reveal = function () {
    if (this.started) return; this.started = true;
    var self = this, t0 = performance.now(), dur = 1100;
    (function tick(now) {
      var k = Math.min(1, (now - t0) / dur); self.progress = 1 - Math.pow(1 - k, 3); self.draw();
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  };
  /* hover: a ring spreads from the cursor, switching each mark to square, then cross, then dot */
  Static.prototype.hover = function (x, y) {
    if (reduced || !this.base || this.wave) return;
    var self = this, d = this.el.width / this.W;
    var bgPx = this.base.data, bw = this.base.width;
    function px(ix, iy) { var o = (iy * bw + ix) * 4; return [bgPx[o], bgPx[o + 1], bgPx[o + 2]]; }
    var bg = px(Math.round(3 * d), Math.round(3 * d));
    var maxR = Math.hypot(Math.max(x, this.W - x), Math.max(y, this.H - y)) + 48;
    this.wave = { x: x, y: y, t0: performance.now() };
    (function tick(now) {
      var w = self.wave; if (!w) return;
      var r = (now - w.t0) * 0.55, band = 48, cell = 12, ctx = self.ctx;
      ctx.putImageData(self.base, 0, 0);
      var i0 = Math.max(0, Math.floor((w.x - r - band) / cell)), i1 = Math.ceil((w.x + r) / cell);
      var j0 = Math.max(0, Math.floor((w.y - r - band) / cell)), j1 = Math.ceil((w.y + r) / cell);
      for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
        var cx = i * cell + 6, cy = j * cell + 6;
        if (cx > self.W || cy > self.H) continue;
        var dist = Math.hypot(cx - w.x, cy - w.y), f = (r - dist) / band;
        if (f < 0 || f > 1) continue;
        var col = null, pts = [[0, 0], [-3, -3], [3, 3], [-3, 3], [3, -3]];
        for (var k = 0; k < pts.length && !col; k++) {
          var ix = Math.round((cx + pts[k][0]) * d), iy = Math.round((cy + pts[k][1]) * d);
          if (ix < 0 || iy < 0 || ix >= bw || iy >= self.base.height) continue;
          var c = px(ix, iy);
          if (Math.abs(c[0] - bg[0]) + Math.abs(c[1] - bg[1]) + Math.abs(c[2] - bg[2]) > 90) col = 'rgb(' + c.join(',') + ')';
        }
        if (!col) continue;
        ctx.fillStyle = 'rgb(' + bg.join(',') + ')'; ctx.fillRect(i * cell, j * cell, cell, cell);
        ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 1.4;
        if (f < 0.34) ctx.strokeRect(cx - 3.5, cy - 3.5, 7, 7);
        else if (f < 0.67) cross(ctx, cx, cy, 3.2);
        else { ctx.beginPath(); ctx.arc(cx, cy, 2.6, 0, Math.PI * 2); ctx.fill(); }
      }
      if (r - band < maxR) requestAnimationFrame(tick);
      else { ctx.putImageData(self.base, 0, 0); self.wave = null; }
    })(performance.now());
  };

  /* ---------- paintable density band above the footer ---------- */
  function Band(el) {
    var self = this; this.el = el; this.on = null; this.paint = true;
    function cellAt(e) { var b = el.getBoundingClientRect(); return [Math.floor((e.clientX - b.left) / 8), Math.floor((e.clientY - b.top) / 8)]; }
    function apply(e) {
      var c = cellAt(e); if (c[0] < 0 || c[1] < 0 || c[0] >= self.cols || c[1] >= self.rows) return;
      for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) {
        var i = c[0] + di, j = c[1] + dj; if (i < 0 || j < 0 || i >= self.cols || j >= self.rows) continue;
        if (Math.abs(di) + Math.abs(dj) > 1) continue;
        self.on[j * self.cols + i] = self.paint ? 1 : 0;
      }
      self.render();
    }
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); var c = cellAt(e); self.paint = !self.on[c[1] * self.cols + c[0]]; self.down = true;
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
      apply(e);
    });
    el.addEventListener('pointermove', function (e) { if (self.down) apply(e); });
    el.addEventListener('pointerup', function () { self.down = false; });
    el.addEventListener('pointercancel', function () { self.down = false; });
  }
  Band.prototype.draw = function () {
    if (!this.el.clientWidth) return;
    var c = setup(this.el); this.ctx = c.ctx; this.W = c.W; this.H = c.H;
    var cols = Math.ceil(c.W / 8), rows = Math.round(c.H / 8);
    if (!this.on || this.cols !== cols || this.rows !== rows) {
      this.cols = cols; this.rows = rows; this.on = new Uint8Array(cols * rows);
      for (var j = 0; j < rows; j++) { var f = j / (rows - 1), prob = Math.pow(f, 1.7);
        for (var i = 0; i < cols; i++) this.on[j * cols + i] = (j === rows - 1 || hash(i, j, 21) < prob) ? 1 : 0; }
    }
    this.render();
  };
  Band.prototype.render = function () {
    var ctx = this.ctx; if (!ctx) return;
    ctx.fillStyle = PAL.page; ctx.fillRect(0, 0, this.W, this.H); ctx.fillStyle = PAL.footer;
    for (var j = 0; j < this.rows; j++) { var f = j / (this.rows - 1), size = 3 + 5 * f;
      for (var i = 0; i < this.cols; i++) if (this.on[j * this.cols + i]) ctx.fillRect(i * 8 + (8 - size) / 2, j * 8 + (8 - size) / 2, size, size); }
  };

  /* ---------- background micro-dot field with a pixel cursor trail ---------- */
  function Field() {
    var el = document.createElement('canvas'); el.className = 'field'; el.setAttribute('aria-hidden', 'true');
    document.body.prepend(el); this.el = el; this.raf = 0; this.last = null;
    var self = this;
    if (!Field.TRAIL) { this.resize(); return; }
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var p = [e.clientX, e.clientY], a = self.last || p; self.last = p;
      var steps = Math.max(1, Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 8));
      for (var s = 1; s <= steps; s++) self.stamp(a[0] + (p[0] - a[0]) * s / steps, a[1] + (p[1] - a[1]) * s / steps);
      self.kick();
    }, { passive: true });
    document.addEventListener('pointerleave', function () { self.last = null; });
    this.resize();
  }
  Field.TRAIL = false;
  Field.prototype.resize = function () {
    var c = setup(this.el); this.ctx = c.ctx; this.W = c.W; this.H = c.H;
    this.cols = Math.ceil(c.W / 16); this.rows = Math.ceil(c.H / 16); this.e = new Float32Array(this.cols * this.rows);
    this.render();
  };
  Field.prototype.stamp = function (x, y) {
    var ci = Math.floor(x / 16), cj = Math.floor(y / 16);
    for (var j = cj - 2; j <= cj + 2; j++) for (var i = ci - 2; i <= ci + 2; i++) {
      if (i < 0 || j < 0 || i >= this.cols || j >= this.rows) continue;
      var d = Math.hypot(i * 16 + 8 - x, j * 16 + 8 - y) / 34, v = 1 - d;
      if (v > 0) { v *= 0.55 + 0.45 * hash(i, j, 31); var k = j * this.cols + i; if (v > this.e[k]) this.e[k] = v; }
    }
  };
  Field.prototype.kick = function () { var self = this; if (!this.raf) this.raf = requestAnimationFrame(function () { self.raf = 0; self.render(true); }); };
  Field.prototype.render = function (animate) {
    var ctx = this.ctx, live = false; ctx.clearRect(0, 0, this.W, this.H);
    ctx.fillStyle = PAL.ink; ctx.globalAlpha = 0.11;
    for (var j = 0; j < this.rows; j++) for (var i = 0; i < this.cols; i++) ctx.fillRect(i * 16 + 7.4, j * 16 + 7.4, 1.2, 1.2);
    ctx.globalAlpha = 1; ctx.fillStyle = PAL.accent;
    for (var k = 0; k < this.e.length; k++) {
      var v = this.e[k]; if (v < 0.03) { this.e[k] = 0; continue; }
      live = true; var i2 = k % this.cols, j2 = (k / this.cols) | 0, s = 2 + 9 * v;
      ctx.globalAlpha = Math.min(1, 0.25 + v); ctx.fillRect(i2 * 16 + 8 - s / 2, j2 * 16 + 8 - s / 2, s, s);
      if (animate) this.e[k] = v * 0.93;
    }
    ctx.globalAlpha = 1;
    if (live && animate) this.kick();
  };

  /* ---------- the name breaks into dots as you scroll past it ---------- */
  function Dissolve(h1) {
    this.h1 = h1; var host = h1.parentNode; host.style.position = 'relative';
    var el = document.createElement('canvas'); el.className = 'dissolve'; el.setAttribute('aria-hidden', 'true');
    host.appendChild(el); this.el = el; this.dots = []; var self = this;
    window.addEventListener('scroll', function () { self.kick(); }, { passive: true });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { self.sample(); });
  }
  Dissolve.prototype.sample = function () {
    var h1 = this.h1, cs = getComputedStyle(h1), W = h1.offsetWidth, LH = h1.offsetHeight, fall = 200;
    this.el.style.left = h1.offsetLeft + 'px'; this.el.style.top = h1.offsetTop + 'px';
    this.el.style.width = W + 'px'; this.el.style.height = (LH + fall) + 'px';
    var c = setup(this.el); this.ctx = c.ctx; this.W = c.W; this.H = c.H;
    var off = document.createElement('canvas'); off.width = W; off.height = LH; var o = off.getContext('2d');
    o.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    if ('letterSpacing' in o) o.letterSpacing = cs.letterSpacing;
    var m = o.measureText(h1.textContent.trim()), fa = m.fontBoundingBoxAscent || parseFloat(cs.fontSize) * 0.8, fd = m.fontBoundingBoxDescent || parseFloat(cs.fontSize) * 0.2;
    o.fillStyle = '#000'; o.fillText(h1.textContent.trim(), 0, (LH - (fa + fd)) / 2 + fa);
    var data = o.getImageData(0, 0, W, LH).data, step = W < 500 ? 4 : 5; this.dots = [];
    for (var y = 0; y < LH; y += step) for (var x = 0; x < W; x += step) {
      if (data[(y * W + x) * 4 + 3] > 120) this.dots.push({ x: x, y: y, delay: hash(x, y, 41) * 0.5, fall: 40 + hash(x, y, 42) * (fall - 40), drift: (hash(x, y, 43) - 0.5) * 40, s: step * 0.62 });
    }
    this.top = h1.getBoundingClientRect().top + window.scrollY;
    this.render();
  };
  Dissolve.prototype.kick = function () { var self = this; if (!this.raf) this.raf = requestAnimationFrame(function () { self.raf = 0; self.render(); }); };
  Dissolve.prototype.render = function () {
    if (!this.ctx) return;
    var start = Math.max(0, this.top - 260), p = Math.max(0, Math.min(1, (window.scrollY - start) / 420));
    var ctx = this.ctx; ctx.clearRect(0, 0, this.W, this.H);
    this.h1.style.opacity = p <= 0 ? '' : String(Math.max(0, 1 - p * 2.4));
    if (p <= 0) return;
    ctx.fillStyle = PAL.ink;
    for (var k = 0; k < this.dots.length; k++) {
      var d = this.dots[k], q = Math.max(0, Math.min(1, (p - d.delay * 0.6) / 0.5)), a = 0.8 * (1 - q) * Math.min(1, p * 5);
      if (a <= 0.01) continue;
      ctx.globalAlpha = a; ctx.fillRect(d.x + q * d.drift, d.y + q * q * d.fall, d.s, d.s);
    }
    ctx.globalAlpha = 1;
  };

  /* ---------- hero: halftone flower that reacts to the cursor ---------- */
  function flowerTone(x, y, W, H, wide) {
    var cx = wide ? W * 0.66 : W * 0.64, cy = wide ? H * 0.57 : H * 0.54;
    var R = wide ? Math.min(W, H) * 0.64 : Math.min(W, H) * 0.52;
    var dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy), th = Math.atan2(dy, dx);
    var layers = [
      { n: 5, R: R, phi: 0.35, base: 0.26 },
      { n: 5, R: R * 0.64, phi: 0.35 + Math.PI / 5, base: 0.42 },
      { n: 5, R: R * 0.36, phi: 0.35, base: 0.58 }
    ];
    var tone = 0;
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i], sector = Math.PI * 2 / L.n;
      var a = ((th - L.phi) % sector + sector) % sector - sector / 2;
      var u = a / (sector / 2);
      var edge = L.R * (0.5 + 0.5 * Math.sqrt(Math.max(0, 1 - u * u)));
      if (r < edge) {
        var q = r / edge, v = L.base + 0.42 * q * q;
        if (q > 0.18) v += 0.28 * Math.exp(-u * u * 90);
        v += 0.3 * Math.max(0, (Math.abs(u) - 0.82) / 0.18);
        v -= 0.55 * Math.exp(-(1 - q) * (1 - q) * 900);
        tone = v;
      }
    }
    if (r < R * 0.14 && r > R * 0.115) tone = 0.05;
    if (r <= R * 0.115) tone = 0.82 + 0.18 * hash(Math.round(x), Math.round(y), 2);
    tone += (hash(x, y, 1) - 0.5) * 0.1;
    if (hash(x, y, 4) < 0.05) tone *= 0.25;
    if (wide) { var fx = Math.min(1, Math.max(0, x / (W * 0.34))); tone *= fx * fx * (3 - 2 * fx); }
    else { var fy = Math.min(1, Math.max(0, (H - y) / (H * 0.18))); tone *= fy * fy * (3 - 2 * fy); }
    return Math.max(0, Math.min(1, tone));
  }

  /* ---------- hero art: a 3D bloom built from spheres, shaded, then ordered-dithered into a few theme tones ---------- */
  var BAYER = (function () { var m = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];
    var f = new Float32Array(64); for (var j = 0; j < 8; j++) for (var i = 0; i < 8; i++) f[j * 8 + i] = (m[j][i] + 0.5) / 64; return f; })();
  function rgb(hex) { hex = (hex || '#000').replace('#', ''); if (hex.length === 3) hex = hex.replace(/./g, '$&$&'); var n = parseInt(hex, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // the bloom in its own space: z is the flower's axis. Each petal is a chain of spheres, swelling to a round tip.
  function bloomSpheres() {
    var out = [], P = 9;
    for (var k = 0; k < P; k++) {
      var a = k / P * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), n = 26;
      for (var s = 0; s < n; s++) {               // densely packed spheres read as one smooth, swelling petal
        var t = s / (n - 1), r = 0.075 + 0.115 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62);
        var d = 0.18 + t * 0.72, lift = 0.14 * Math.sin(t * Math.PI) - 0.04 * t;
        out.push({ x: ca * d, y: sa * d, z: lift, r: r, ao: 0.45 + 0.55 * t, glow: 0 });
      }
      out.push({ x: ca * 0.92, y: sa * 0.92, z: 0.04, r: 0.14, ao: 1, glow: 0.35 });   // the round, bright tip
    }
    for (var m = 0; m < 8; m++) { var b = (m + 0.5) / 8 * Math.PI * 2; out.push({ x: Math.cos(b) * 0.2, y: Math.sin(b) * 0.2, z: 0.14, r: 0.085, ao: 0.8, glow: 0.35 }); }
    out.push({ x: 0, y: 0, z: 0.1, r: 0.17, ao: 0.9, glow: 0.1 });
    return out;
  }
  var BLOOM = bloomSpheres();
  Hero.prototype.artSetup = function () {
    var px = this.W < 600 ? 3 : 4;
    this.px = px; this.gw = Math.ceil(this.W / px); this.gh = Math.ceil(this.H / px);
    this.lo = document.createElement('canvas'); this.lo.width = this.gw; this.lo.height = this.gh;
    this.lctx = this.lo.getContext('2d'); this.img = this.lctx.createImageData(this.gw, this.gh);
    this.zb = new Float32Array(this.gw * this.gh); this.sh = new Float32Array(this.gw * this.gh);
    this.tilt = { x: 0, y: 0 }; this.stir = 0; this.form = reduced ? 1 : 0; this.t0 = performance.now();
  };
  // shade the bloom into this.sh (0 = background, 0.02..1 = lit surface) for time t (seconds)
  Hero.prototype.artShade = function (t) {
    var gw = this.gw, gh = this.gh, px = this.px, zb = this.zb, sh = this.sh, wide = this.W >= 700;
    zb.fill(-1e9); sh.fill(0);
    var cx = (wide ? this.W * 0.57 : this.W * 0.55) / px, cy = (wide ? this.H * 0.44 : this.H * 0.42) / px;
    var S = (wide ? Math.min(this.W, this.H) * 0.39 : Math.min(this.W, this.H) * 0.4) / px;
    var spin = t * 0.16, tx = 0.55 + 0.08 * Math.sin(t * 0.5) + this.tilt.y, ty = -0.32 + 0.05 * Math.cos(t * 0.4) + this.tilt.x;
    var cs = Math.cos(spin), ss = Math.sin(spin), cxx = Math.cos(tx), sxx = Math.sin(tx), cy_ = Math.cos(ty), sy_ = Math.sin(ty);
    var L = [-0.48, -0.62, 0.62], ll = Math.sqrt(L[0] * L[0] + L[1] * L[1] + L[2] * L[2]); L = [L[0] / ll, L[1] / ll, L[2] / ll];
    var H = [L[0], L[1], L[2] + 1], hl = Math.sqrt(H[0] * H[0] + H[1] * H[1] + H[2] * H[2]); H = [H[0] / hl, H[1] / hl, H[2] / hl];
    function view(x, y, z) {                 // spin about the flower axis, tilt toward the viewer, then a little yaw
      var x1 = x * cs - y * ss, y1 = x * ss + y * cs;
      var y2 = y1 * cxx - z * sxx, z2 = y1 * sxx + z * cxx;
      return [x1 * cy_ + z2 * sy_, y2, -x1 * sy_ + z2 * cy_];
    }
    function splat(vx, vy, vz, r, ao, glow) {
      var X = cx + vx * S, Y = cy + vy * S, Rr = r * S, R2 = Rr * Rr;
      var i0 = Math.max(0, Math.floor(X - Rr)), i1 = Math.min(gw - 1, Math.ceil(X + Rr)), j0 = Math.max(0, Math.floor(Y - Rr)), j1 = Math.min(gh - 1, Math.ceil(Y + Rr));
      for (var j = j0; j <= j1; j++) { var dy = j + 0.5 - Y, dy2 = dy * dy; if (dy2 > R2) continue;
        for (var i = i0; i <= i1; i++) {
          var dx = i + 0.5 - X, d2 = dx * dx + dy2; if (d2 >= R2) continue;
          var dz = Math.sqrt(R2 - d2), z = vz * S + dz, k = j * gw + i; if (z <= zb[k]) continue;
          zb[k] = z; var nx = dx / Rr, ny = dy / Rr, nz = dz / Rr;
          var diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), spec = Math.pow(Math.max(0, nx * H[0] + ny * H[1] + nz * H[2]), 24);
          var rim = Math.pow(1 - nz, 3) * 0.18;
          sh[k] = Math.max(0.03, Math.min(1, (0.08 + 0.6 * diff) * ao + 0.5 * spec + glow * diff - rim));
        }
      }
    }
    // stem: a soft column of spheres falling out of the bottom of the frame
    var base = view(0, 0, -0.08);
    for (var q = 0; q < 90; q++) { var f = q / 89; splat(base[0] - 0.14 * f * f - 0.02, base[1] + 0.1 + f * 1.6, base[2] - 0.4 - f * 0.1, 0.1, 0.5, 0); }
    for (var b = 0; b < BLOOM.length; b++) { var o = BLOOM[b], v = view(o.x, o.y, o.z); splat(v[0], v[1], v[2], o.r, o.ao, o.glow); }
    if (wide) for (var j2 = 0; j2 < gh; j2++) for (var i2 = 0; i2 < gw; i2++) {   // density fade toward the headline
      var fx = Math.min(1, Math.max(0, (i2 * px) / (this.W * 0.3))), fk = j2 * gw + i2; if (sh[fk]) sh[fk] *= fx * fx * (3 - 2 * fx);
    }
  };
  // dither the shade into the theme's tones and draw it, pixel-perfect
  Hero.prototype.artDraw = function (now) {
    var gw = this.gw, gh = this.gh, sh = this.sh, d = this.img.data, p = PAL;
    var bg = rgb(p.field), lv = [bg, rgb(p.soft), rgb(p.mark), rgb(p.dark ? p.ink : p.page)], dotc = mixc(bg, rgb(p.soft), 0.35);
    var form = this.form, mx = this.mx / this.px, my = this.my / this.px, R = 26, stir = this.stir, seed = (now / 90) | 0;
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var si = i, sj = j;
      if (stir > 0.01) {                       // near the cursor, pixels get stirred up, then settle back
        var dx = i - mx, dy = j - my, dd = dx * dx + dy * dy;
        if (dd < R * R) { var f = (1 - Math.sqrt(dd) / R) * stir * 5; si = Math.round(i + (hash(i, j, seed) - 0.5) * f * 2 + dx / (Math.sqrt(dd) + 1) * f); sj = Math.round(j + (hash(j, i, seed + 3) - 0.5) * f * 2 + dy / (Math.sqrt(dd) + 1) * f); if (si < 0 || sj < 0 || si >= gw || sj >= gh) { si = i; sj = j; } }
      }
      var v = sh[sj * gw + si], th = BAYER[(j & 7) * 8 + (i & 7)], c;
      if (v > 0 && th <= form) { var x = v * 3, lo = x | 0, fr = x - lo; if (lo >= 3) { lo = 2; fr = 1; } c = lv[fr > th ? lo + 1 : lo]; }
      else c = (i % 6 === 0 && j % 6 === 0) ? dotc : bg;
      var k = (j * gw + i) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
    }
    this.lctx.putImageData(this.img, 0, 0);
    var ctx = this.ctx; ctx.imageSmoothingEnabled = false; ctx.drawImage(this.lo, 0, 0, gw * this.px, gh * this.px);
  };
  Hero.prototype.artStep = function (now) {
    if (!this.lo) return;
    var t = reduced ? 2 : (now - this.t0) / 1000;
    var tx = 0, ty = 0;
    if (this.inside && !reduced) { tx = (this.mx / this.W - 0.6) * 0.5; ty = (this.my / this.H - 0.5) * 0.4; }
    this.tilt.x += (tx - this.tilt.x) * 0.06; this.tilt.y += (ty - this.tilt.y) * 0.06;
    this.stir += ((this.inside && !reduced ? 1 : 0) - this.stir) * 0.12;
    if (this.form < 1) this.form = Math.min(1, this.form + 0.025);
    this.artShade(t); this.artDraw(now);
  };

  function Hero(el) {
    var self = this;
    this.el = el; this.cells = []; this.mx = -1e4; this.my = -1e4; this.inside = false; this.raf = 0; this.mode = 'art';
    this.keys = {};
    function local(e) { var b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    el.addEventListener('pointermove', function (e) {
      var q = local(e);
      if (self.mode === 'game') { self.g.paddle.x = q[0]; return; }
      if (e.pointerType === 'touch') return;
      self.mx = q[0]; self.my = q[1]; self.inside = true; self.kick();
    });
    el.addEventListener('pointerleave', function () { self.inside = false; self.mx = self.my = -1e4; self.kick(); });
    el.addEventListener('pointerdown', function (e) {
      var q = local(e);
      if (self.mode === 'game') { self.g.paddle.x = q[0]; self.launch(); return; }
      if (e.pointerType !== 'touch') return;
      self.mx = q[0]; self.my = q[1]; self.inside = true; self.kick();
      setTimeout(function () { self.inside = false; self.mx = self.my = -1e4; self.kick(); }, 450);
    });
    window.addEventListener('keydown', function (e) {
      if (self.mode !== 'game' || !self.visible) return;
      var k = e.key;
      if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'a' || k === 'd') { self.keys[k] = true; e.preventDefault(); }
      else if (k === ' ') { self.launch(); e.preventDefault(); }
      else if (k === 'Escape') { self.stopGame(); }
    });
    window.addEventListener('keyup', function (e) { self.keys[e.key] = false; });
    this.visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; if (self.visible) self.kick(); }).observe(el);
  }
  Hero.prototype.build = function (intro) {
    if (!this.el.clientWidth) return;
    var c = setup(this.el); this.ctx = c.ctx; this.W = c.W; this.H = c.H;
    var wide = c.W >= 700, cell = c.W < 600 ? 9 : 12;
    this.artSetup(); if (!intro) this.form = 1; this.artShade(2);
    var cols = Math.ceil(c.W / cell), rows = Math.ceil(c.H / cell);
    this.cell = cell; this.cols = cols; this.rows = rows; this.cells = [];
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x = i * cell + cell / 2, y = j * cell + cell / 2;
      var o = { x: x, y: y, t: this.toneAt(x, y), micro: (i + j) % 3 === 0 && i % 2 === 0, ox: 0, oy: 0, alive: true };
      if (intro && !reduced) { o.ox = (hash(i, j, 7) - 0.5) * 320; o.oy = (hash(i, j, 8) - 0.5) * 320; }
      this.cells.push(o);
    }
    if (this.mode === 'game') this.resetBoard();
    this.kick();
  };
  Hero.prototype.toneAt = function (x, y) {      // the brick grid for Breakout reads its tones from the rendered bloom
    var i = Math.min(this.gw - 1, (x / this.px) | 0), j = Math.min(this.gh - 1, (y / this.px) | 0), v = this.sh[j * this.gw + i];
    return v ? Math.max(0.06, v) : 0;
  };
  Hero.prototype.kick = function () { var self = this; if (this.raf) return; this.raf = requestAnimationFrame(function (t) { self.raf = 0; if (self.mode === 'game') self.gameStep(t); else if (window.__stitch) self.step(); else self.loop(t); }); };
  Hero.prototype.loop = function (now) {
    if (!this.visible) return;
    if (!this.lastArt || now - this.lastArt > 32) {                 // about 30 frames a second is plenty for this
      if (!document.documentElement.classList.contains('in-call')) { this.lastArt = now; this.artStep(now); }
    }
    if (!reduced || this.form < 1 || this.inside || this.stir > 0.01) this.kick();
  };
  Hero.prototype.dot = function (ctx, o, X, Y, hollow) {
    var rad = (0.16 + 0.84 * o.t) * this.cell * 0.48;
    if (window.__stitch) { ctx.strokeStyle = o.t > 0.45 ? PAL.mark : PAL.soft; ctx.lineWidth = Math.max(1, rad * 0.45); ctx.lineCap = 'round'; cross(ctx, X, Y, rad * 0.8); return; }
    if (hollow) {
      ctx.strokeStyle = PAL.mark; ctx.lineWidth = 1;
      if (o.t > 0.6) cross(ctx, X, Y, rad * 0.7);
      else { ctx.beginPath(); ctx.arc(X, Y, Math.max(1.5, rad), 0, Math.PI * 2); ctx.stroke(); }
    } else if (PAL.dark) { var sq = rad * 1.72; ctx.fillStyle = PAL.mark; ctx.fillRect(X - sq / 2, Y - sq / 2, sq, sq); }
    else { ctx.fillStyle = PAL.mark; ctx.beginPath(); ctx.arc(X, Y, rad, 0, Math.PI * 2); ctx.fill(); }
  };
  Hero.prototype.step = function () {
    var p = PAL, ctx = this.ctx, moving = false, R0 = 110;
    if (!ctx) return;
    ctx.fillStyle = p.field; ctx.fillRect(0, 0, this.W, this.H);
    for (var k = 0; k < this.cells.length; k++) {
      var o = this.cells[k], tx = 0, ty = 0;
      if (!reduced && this.inside) {
        var dx = o.x - this.mx, dy = o.y - this.my, d = Math.sqrt(dx * dx + dy * dy);
        if (d < R0 && d > 0.01) { var f = 1 - d / R0; f = f * f * 26; tx = dx / d * f; ty = dy / d * f; }
      }
      if (!reduced) {
        var nx = o.ox + (tx - o.ox) * 0.14, ny = o.oy + (ty - o.oy) * 0.14;
        if (Math.abs(nx - o.ox) > 0.04 || Math.abs(ny - o.oy) > 0.04) moving = true;
        o.ox = nx; o.oy = ny;
      }
      var X = o.x + o.ox, Y = o.y + o.oy;
      if (o.t < 0.05) {
        if (o.micro) { ctx.fillStyle = p.soft; ctx.globalAlpha = 0.55; ctx.fillRect(X - 0.8, Y - 0.8, 1.6, 1.6); ctx.globalAlpha = 1; }
        continue;
      }
      this.dot(ctx, o, X, Y, o.ox * o.ox + o.oy * o.oy > 25);
    }
    if (moving || this.inside) this.kick();
  };

  /* ---------- Halftone Breakout: knock the dots out of the bloom ---------- */
  Hero.prototype.startGame = function () {
    this.mode = 'game'; this.inside = false;
    var small = this.W < 600;
    this.g = { score: 0, lives: 3, parts: [], msg: null, last: 0, speed: small ? 330 : 430,
      paddle: { x: this.W / 2, w: small ? 84 : 120, h: 8, y: this.H - 44 }, ball: null };
    this.resetBoard(); this.serve();
    this.el.style.cursor = 'none'; this.el.style.touchAction = 'none';
    this.el.parentNode.classList.add('playing');
    this.kick();
  };
  Hero.prototype.resetBoard = function () {
    var n = 0; for (var k = 0; k < this.cells.length; k++) { var o = this.cells[k]; o.ox = o.oy = 0; o.alive = o.t >= 0.05 && o.y < this.H - 90; if (o.alive) n++; }
    this.g.left = n;
  };
  Hero.prototype.serve = function () { this.g.ball = { x: this.g.paddle.x, y: this.g.paddle.y - 7, vx: 0, vy: 0, stuck: true }; };
  Hero.prototype.launch = function () {
    var g = this.g;
    if (g.msg) { g.score = 0; g.lives = 3; g.msg = null; this.resetBoard(); this.serve(); return; }
    if (!g.ball.stuck) return;
    var a = (hash(g.score, g.lives, 3) - 0.5) * 0.9; g.ball.stuck = false; g.ball.vx = Math.sin(a) * g.speed; g.ball.vy = -Math.cos(a) * g.speed;
  };
  Hero.prototype.stopGame = function () {
    this.mode = 'art'; this.el.style.cursor = ''; this.el.style.touchAction = '';
    this.el.parentNode.classList.remove('playing');
    var btn = this.el.parentNode.querySelector('[data-breakout]'); if (btn) { btn.textContent = 'Play Breakout'; btn.setAttribute('aria-pressed', 'false'); }
    for (var k = 0; k < this.cells.length; k++) this.cells[k].alive = true;
    this.build(true);
  };
  Hero.prototype.cellAt = function (x, y) {
    var i = Math.floor(x / this.cell), j = Math.floor(y / this.cell);
    if (i < 0 || j < 0 || i >= this.cols || j >= this.rows) return null;
    var o = this.cells[j * this.cols + i]; return o && o.alive ? j * this.cols + i : null;
  };
  Hero.prototype.smash = function (idx) {
    var i0 = idx % this.cols, j0 = (idx / this.cols) | 0, g = this.g;
    if (window.pixelSound) pixelSound('hit', this.cells[idx].t);
    for (var dj = -1; dj <= 1; dj++) for (var di = -1; di <= 1; di++) {
      var i = i0 + di, j = j0 + dj; if (i < 0 || j < 0 || i >= this.cols || j >= this.rows) continue;
      var o = this.cells[j * this.cols + i]; if (!o.alive) continue;
      o.alive = false; g.left--; g.score += 1 + Math.round(o.t * 4);
      if (g.score >= 150 && !g.badge) { g.badge = true; dispatchEvent(new CustomEvent('achieve', { detail: 'breakout' })); }
      if (g.parts.length < 400) g.parts.push({ x: o.x, y: o.y, vx: (hash(i, j, 51) - 0.5) * 80, vy: -40 - hash(i, j, 52) * 60, life: 1, t: o.t });
    }
    if (g.left <= 0) { g.msg = 'Bloom cleared. Score ' + g.score + '. Click to play again'; dispatchEvent(new CustomEvent('sprout:cheer', { detail: 'You cleared the whole bloom!' })); }
  };
  Hero.prototype.gameStep = function (now) {
    var g = this.g, ctx = this.ctx; if (!ctx) return;
    var dt = g.last ? Math.min(0.033, (now - g.last) / 1000) : 0.016; g.last = now;
    if (!this.visible) { g.last = 0; return; }
    var P = g.paddle, B = g.ball;
    if (this.keys.ArrowLeft || this.keys.a) P.x -= 620 * dt;
    if (this.keys.ArrowRight || this.keys.d) P.x += 620 * dt;
    P.x = Math.max(P.w / 2, Math.min(this.W - P.w / 2, P.x));
    if (B.stuck) { B.x = P.x; B.y = P.y - 7; }
    else if (!g.msg) {
      var dist = Math.hypot(B.vx, B.vy) * dt, n = Math.max(1, Math.ceil(dist / 3)), r = 4;
      for (var s = 0; s < n; s++) {
        B.x += B.vx * dt / n; B.y += B.vy * dt / n;
        if (B.x < r) { B.x = r; B.vx = Math.abs(B.vx); }
        if (B.x > this.W - r) { B.x = this.W - r; B.vx = -Math.abs(B.vx); }
        if (B.y < r) { B.y = r; B.vy = Math.abs(B.vy); }
        if (B.vy > 0 && B.y + r >= P.y && B.y - r <= P.y + P.h && Math.abs(B.x - P.x) <= P.w / 2 + r) {
          var off = (B.x - P.x) / (P.w / 2), ang = off * 1.05, sp = Math.hypot(B.vx, B.vy) * 1.01;
          sp = Math.min(sp, g.speed * 1.6); B.vx = Math.sin(ang) * sp; B.vy = -Math.cos(ang) * sp; B.y = P.y - r;
        }
        if (B.y > this.H + 10) { if (window.pixelSound) pixelSound('lose'); g.lives--; if (g.lives <= 0) g.msg = 'Game over. Score ' + g.score + '. Click to play again'; this.serve(); break; }
        var hx = this.cellAt(B.x + Math.sign(B.vx) * r, B.y);
        if (hx !== null) { this.smash(hx); B.vx = -B.vx; continue; }
        var hy = this.cellAt(B.x, B.y + Math.sign(B.vy) * r);
        if (hy !== null) { this.smash(hy); B.vy = -B.vy; }
      }
    }
    ctx.fillStyle = PAL.field; ctx.fillRect(0, 0, this.W, this.H);
    for (var k = 0; k < this.cells.length; k++) {
      var o = this.cells[k];
      if (o.alive) this.dot(ctx, o, o.x, o.y, false);
      else if (o.micro) { ctx.fillStyle = PAL.soft; ctx.globalAlpha = 0.5; ctx.fillRect(o.x - 0.8, o.y - 0.8, 1.6, 1.6); ctx.globalAlpha = 1; }
    }
    ctx.strokeStyle = PAL.mark; ctx.lineWidth = 1;
    for (var q = g.parts.length - 1; q >= 0; q--) {
      var pt = g.parts[q]; pt.vy += 260 * dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt * 1.4;
      if (pt.life <= 0) { g.parts.splice(q, 1); continue; }
      ctx.globalAlpha = pt.life; ctx.beginPath(); ctx.arc(pt.x, pt.y, 1.5 + pt.t * 2.5, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = PAL.mark;
    for (var px2 = P.x - P.w / 2; px2 < P.x + P.w / 2 - 1; px2 += 6) ctx.fillRect(px2, P.y, 5, P.h);
    ctx.fillRect(B.x - 4, B.y - 4, 8, 8);
    ctx.font = '500 12px "Geist Mono", ui-monospace, monospace'; ctx.textBaseline = 'top';
    var hud = 'SCORE ' + String(g.score).padStart(4, '0') + '   LIVES ' + '■'.repeat(Math.max(0, g.lives)) + '□'.repeat(3 - Math.max(0, g.lives));
    ctx.fillStyle = PAL.field; var tw = ctx.measureText(hud).width; ctx.fillRect(16, 16, tw + 20, 26);
    ctx.fillStyle = PAL.mark; ctx.fillText(hud, 26, 23);
    var msg = g.msg || (B.stuck ? (this.W < 600 ? 'Tap to launch' : 'Click or press space to launch. Esc to stop') : null);
    if (msg) {
      ctx.textAlign = 'center'; var mw = ctx.measureText(msg).width;
      ctx.fillStyle = PAL.field; ctx.fillRect(this.W / 2 - mw / 2 - 12, this.H - 30 - 9, mw + 24, 26);
      ctx.fillStyle = PAL.mark; ctx.fillText(msg, this.W / 2, this.H - 32); ctx.textAlign = 'left';
    }
    this.kick();
  };

  /* ---------- boot ---------- */
  function boot() {
    var hero = null, statics = [], band = null, field = null, dis = null;
    var heroEl = document.querySelector('[data-hero]');
    if (heroEl) {
      hero = new Hero(heroEl); hero.build(true);
      var btn = document.querySelector('[data-breakout]');
      if (btn) btn.addEventListener('click', function () {
        if (hero.mode === 'game') hero.stopGame();
        else { hero.startGame(); btn.textContent = 'Stop game'; btn.setAttribute('aria-pressed', 'true'); }
      });
    }
    document.querySelectorAll('canvas[data-pattern]').forEach(function (el) {
      if (el.getAttribute('data-pattern') === 'band') { band = new Band(el); band.draw(); return; }
      var s = new Static(el);
      if (el.hasAttribute('data-instant')) { s.progress = 1; s.started = true; }
      if (['truck', 'shop', 'ten', 'waffle', 'reel'].indexOf(s.name) > -1) s.animated = true;
      statics.push(s); s.draw();
      if (s.animated && !reduced && 'IntersectionObserver' in window) {
        var on = false, raf2 = 0;
        var last = 0, loop = function (ts) { if (!on) { raf2 = 0; return; } if (ts - last > 32 && !document.documentElement.classList.contains('in-call')) { last = ts; s.t = ts / 1000; s.draw(); } raf2 = requestAnimationFrame(loop); };
        new IntersectionObserver(function (en) { on = en[0].isIntersecting; if (on && !raf2) raf2 = requestAnimationFrame(loop); }).observe(el);
      }
      var card = el.closest('.card');
      if (card) card.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        var b = el.getBoundingClientRect(); s.hover(Math.max(0, Math.min(b.width, e.clientX - b.left)), Math.max(0, Math.min(b.height, e.clientY - b.top)));
      });
    });
    if ('IntersectionObserver' in window && !reduced) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          statics.forEach(function (s) { if (s.el === en.target) s.reveal(); });
          io.unobserve(en.target);
        });
      }, { threshold: 0.25 });
      statics.forEach(function (s) { if (!s.started) io.observe(s.el); });
    } else {
      statics.forEach(function (s) { s.progress = 1; s.started = true; s.draw(); });
    }
    var fine = false; try { fine = window.matchMedia('(pointer: fine)').matches; } catch (e) {}
    if (fine && !reduced) field = new Field();
    var h1 = document.querySelector('.hero h1');
    if (h1 && !reduced) dis = new Dissolve(h1);
    window.addEventListener('stitchmode', function () { if (hero) hero.kick(); });
    window.addEventListener('themechange', function () {
      refreshPal();
      statics.forEach(function (s) { s.draw(); });
      if (band) band.render();
      if (field) field.render();
      if (dis) dis.render();
      if (hero) hero.kick();
    });
    var lastW = window.innerWidth, t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () {
        var widthChanged = window.innerWidth !== lastW; lastW = window.innerWidth;
        statics.forEach(function (s) { s.draw(); });
        if (band) band.draw();
        if (field) field.resize();
        if (dis) dis.sample();
        if (hero && widthChanged) hero.build(false);
      }, 120);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
