(function () {
  const PAPER = '#e7e9ec', INK = '#0b0c0e', SIG = '#ff5b35';
  const k01 = (v) => Math.max(0, Math.min(1, v)), ease = (m) => m * m * (3 - 2 * m);
  const C = Math.cos(Math.PI / 6), S = Math.sin(Math.PI / 6);
  const pad = (n) => String(n).padStart(2, '0');

  function plate(cv, scene, u, dpr, theme) {
    const W = cv.width, H = cv.height, g = cv.getContext('2d'), bg = (theme && theme.bg) || PAPER, ink = (theme && theme.ink) || INK, dark = !!(theme && theme.dark);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const cell = Math.max(2, Math.round(1.6 * dpr)), dot = Math.max(1, Math.round(cell * .62)), gw = Math.ceil(W / cell), gh = Math.ceil(H / cell);
    const tone = plate.t || (plate.t = document.createElement('canvas')); if (tone.width !== gw || tone.height !== gh) { tone.width = gw; tone.height = gh; }
    const t = tone.getContext('2d', { willReadFrequently: true }); t.setTransform(1 / cell, 0, 0, 1 / cell, 0, 0);
    const s = H * scene.scale, ox = W * scene.cx, oy = H * scene.cy;
    const P = (x, y, z) => [ox + (x - y) * C * s, oy + (x + y) * S * s - z * s];
    const e = ease(k01(u / .45));
    let z = 0; const L = scene.layers.map((l, i) => { if (i) z += scene.gap0 + e * scene.gap; const o = Object.assign({ x: 0, y: 0 }, l, { z }); z += l.h; return o; });
    const faces = (l) => { const { x, y, w, d, h, z: z0 } = l, x1 = x + w, y1 = y + d, zt = z0 + h;
      return { top: [[x, y, zt], [x1, y, zt], [x1, y1, zt], [x, y1, zt]], right: [[x1, y, zt], [x1, y1, zt], [x1, y1, z0], [x1, y, z0]], left: [[x, y1, zt], [x1, y1, zt], [x1, y1, z0], [x, y1, z0]] }; };
    const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => { const [a, b] = P(...p); i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.closePath(); };
    const on = (l, fx, fy) => P(l.x + fx * l.w, l.y + fy * l.d, l.z + l.h);
    const qpath = (c, l, q) => { const [x0, y0, x1, y1] = q; c.beginPath(); [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].forEach(([a, b], n) => n ? c.lineTo(...on(l, a, b)) : c.moveTo(...on(l, a, b))); c.closePath(); };
    const col = (d, inside) => `rgb(${Math.round(255 * (1 - k01(d)))},${inside ? 255 : 0},0)`;
    const shade = (pts, d0, d1) => { const [a, b] = P(...pts[0]), [c2, d2] = P(...pts[2]), gr = t.createLinearGradient(a, b, c2, d2); gr.addColorStop(0, col(d0, 1)); gr.addColorStop(1, col(d1, 1)); t.fillStyle = gr; path(t, pts); t.fill(); };
    t.fillStyle = col(0, 0); t.fillRect(0, 0, W, H);
    const base = L[0];
    if (!dark) { const [cx, cy] = P(base.x + base.w * .6, base.y + base.d * .6, 0), sh = t.createRadialGradient(cx, cy, 0, cx, cy, base.w * s); sh.addColorStop(0, col(.42, 0)); sh.addColorStop(1, col(0, 0));
      t.fillStyle = sh; t.save(); t.translate(cx, cy); t.scale(1, .55); t.beginPath(); t.arc(0, 0, base.w * s * .9, 0, 7); t.restore(); t.fill(); }
    const marks = L.map((l) => (l.top ? l.top(u) : []));
    L.forEach((l, i) => { const f = faces(l), k = l.dark || 0; shade(f.top, .1 + k, .26 + k); shade(f.left, .38 + k, .58 + k); shade(f.right, .62 + k, .86 + k);
      marks[i].forEach((m) => { if (m.line || m.col) return; t.fillStyle = col(m.k, 1); qpath(t, l, m.q); t.fill(); }); });
    const px = t.getImageData(0, 0, gw, gh).data, buf = plate.b && plate.b.length === gw * gh ? plate.b : (plate.b = new Float32Array(gw * gh));
    for (let n = 0; n < gw * gh; n++) { let d = 1 - px[n * 4] / 255; if (dark && px[n * 4 + 1] > 127) d = Math.max(0, .82 - d * 1.05); buf[n] = d < .02 ? 0 : d; }
    const dots = plate.d || (plate.d = document.createElement('canvas')); if (dots.width !== W || dots.height !== H) { dots.width = W; dots.height = H; }
    const dg = dots.getContext('2d'); dg.clearRect(0, 0, W, H); dg.fillStyle = ink;
    for (let j = 0; j < gh; j++) { const r = j & 1, row = j * gw, s1 = r ? -1 : 1; for (let n = 0; n < gw; n++) { const i = r ? gw - 1 - n : n, k = row + i, o = buf[k], v = o > .5 ? 1 : 0, er = o - v;
      if (v) dg.fillRect(i * cell, j * cell, dot, dot);
      if (i + s1 >= 0 && i + s1 < gw) buf[k + s1] += er * 7 / 16; if (j + 1 < gh) { if (i - s1 >= 0 && i - s1 < gw) buf[k + gw - s1] += er * 3 / 16; buf[k + gw] += er * 5 / 16; if (i + s1 >= 0 && i + s1 < gw) buf[k + gw + s1] += er / 16; } } }
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.drawImage(dots, 0, 0);
    const lw = Math.max(1, .8 * dpr); g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = 'round';
    g.setLineDash([2 * dpr, 2.5 * dpr]); g.globalAlpha = .55 * k01(e * 3);
    for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; [[1, 0], [1, 1], [0, 1]].forEach(([fx, fy]) => { const x = b.x + fx * b.w, y = b.y + fy * b.d; g.beginPath(); g.moveTo(...P(x, y, b.z)); g.lineTo(...P(x, y, a.z + a.h)); g.stroke(); }); }
    g.setLineDash([]); g.globalAlpha = 1;
    L.forEach((l, i) => { const f = faces(l); g.save(); g.beginPath(); ['left', 'right', 'top'].forEach((k) => f[k].forEach((p, n) => { const [a, b] = P(...p); n ? g.lineTo(a, b) : g.moveTo(a, b); }));
      g.clip(); g.fillStyle = bg; g.fill(); g.drawImage(dots, 0, 0); g.restore();
      ['left', 'right', 'top'].forEach((k) => { path(g, f[k]); g.stroke(); });
      marks[i].forEach((m) => { if (m.line) { g.beginPath(); g.moveTo(...on(l, m.line[0], m.line[1])); g.lineTo(...on(l, m.line[2], m.line[3])); g.stroke(); return; }
        qpath(g, l, m.q); if (m.col) { g.fillStyle = m.col; g.fill(); } if (!m.bare) g.stroke();
        if (m.tick) { const [x0, y0, x1, y1] = m.q, [cx, cy] = on(l, (x0 + x1) / 2, (y0 + y1) / 2), k = (x1 - x0) * l.w * s * .34; g.save(); g.strokeStyle = PAPER; g.lineWidth = Math.max(1.5, k * .2); g.lineCap = g.lineJoin = 'round';
          g.beginPath(); g.moveTo(cx - k * .6, cy); g.lineTo(cx - k * .15, cy + k * .42); g.lineTo(cx + k * .65, cy - k * .42); g.stroke(); g.restore(); } }); });
    const cw = W / dpr, fs = Math.round(Math.min(8.5, Math.max(6.2, cw / 36)) * dpr); g.font = `${fs}px 'Departure Mono', ui-monospace, monospace`; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = `${.06 * fs}px`;
    const lx = W * (scene.lx - (cw < 260 ? .03 : 0));
    L.forEach((l, i) => { if (!l.label) return; const [ax, ay] = P(l.x + l.w, l.y + l.d * .35, l.z + l.h * .5);
      g.globalAlpha = k01(e * 2 - .3 * i); g.beginPath(); g.moveTo(ax + 3 * dpr, ay); g.lineTo(lx - 5 * dpr, ay); g.stroke(); g.fillStyle = ink; g.fillRect(ax + 1.5 * dpr, ay - 1.5 * dpr, 3 * dpr, 3 * dpr);
      g.fillStyle = l.hot ? SIG : ink; g.fillText(`${pad(i + 1)}  ${l.label.toUpperCase()}`, lx, ay); g.globalAlpha = 1; });
    if (scene.code) { g.fillStyle = ink; g.fillText(scene.code, 8 * dpr, 11 * dpr); g.globalAlpha = .55; g.fillText(scene.name.toUpperCase(), 8 * dpr + g.measureText(scene.code + '  ').width, 11 * dpr); g.globalAlpha = 1; }
  }

  const chip = (n = 5) => () => { const m = [{ q: [.34, .34, .66, .66], k: .85 }, { q: [.42, .42, .58, .58], k: .2 }]; for (let i = 0; i < n; i++) { const a = .38 + i * (.24 / (n - 1)); m.push({ line: [a, .22, a, .34] }, { line: [a, .66, a, .78] }, { line: [.22, a, .34, a] }, { line: [.66, a, .78, a] }); } return m; };
  const writes = (u, rows, x = .12, y = .14, step = .13, len = .7) => { const p = k01((u - .45) / .32), m = []; rows.forEach((w, i) => { const r = k01(p * rows.length - i); if (r > 0) m.push({ q: [x, y + i * step, x + w * len * r, y + .06 + i * step], k: .9, bare: true }); }); return m; };
  const ok = (u, q) => (u > .86 ? [{ q, col: SIG, tick: true }] : []);
  const AUTO = { scale: .046, cx: .3, cy: .6, lx: .64, gap0: .35, gap: 3.6 };
  const three = (a, b, c) => [Object.assign({ w: 6, d: 6, h: 1.4 }, a), Object.assign({ w: 6, d: 6, h: .5, top: chip() }, b), Object.assign({ w: 6, d: 6, h: .2, hot: true }, c)];

  const SCENES = [
    Object.assign({ code: 'A-01', name: 'Weekly client update', layers: three(
      { label: 'Your tools', top: () => [{ q: [.1, .12, .34, .4], k: .75 }, { q: [.42, .12, .64, .4], k: .45 }, { q: [.1, .5, .34, .78], k: .45 }, { q: [.42, .5, .64, .78], k: .75 }, { q: [.74, .12, .9, .78], k: .6 }] },
      { label: 'AI draft' },
      { label: 'You approve', top: (u) => writes(u, [.8, .58, .72, .46]).concat(ok(u, [.66, .66, .88, .88])) }) }, AUTO),
    Object.assign({ code: 'A-02', name: 'Meeting notes', layers: three(
      { label: 'The call', h: 1.1, top: () => Array.from({ length: 12 }, (_, i) => { const a = .06 + .3 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .63)); return { q: [.1 + i * .068, .5 - a, .145 + i * .068, .5 + a], k: .85 }; }) },
      { label: 'AI notes' },
      { label: 'You approve', top: (u) => { const m = []; [0, 1, 2].forEach((i) => { const y = .14 + i * .2; m.push({ q: [.12, y, .22, y + .1], k: .12 }); }); return m.concat(writes(u, [.6, .45, .55], .3, .16, .2, .8)).concat(ok(u, [.66, .7, .88, .92])); } }) }, AUTO),
    Object.assign({ code: 'A-03', name: 'Inquiry sorting', layers: three(
      { label: 'Inbox', h: 1.2, top: () => [0, 1, 2].reduce((m, i) => { const x0 = .1 + i * .28, x1 = x0 + .22; return m.concat([{ q: [x0, .3, x1, .7], k: .3 }, { line: [x0, .3, (x0 + x1) / 2, .5] }, { line: [(x0 + x1) / 2, .5, x1, .3] }]); }, []) },
      { label: 'AI sorts' },
      { label: 'You reply', top: (u) => { const m = [], n = Math.floor(k01((u - .45) / .35) * 7); [0, 1, 2].forEach((r) => m.push({ q: [.08, .1 + r * .28, .92, .32 + r * .28], k: .1 }));
        for (let i = 0; i < n; i++) { const r = [0, 1, 2, 1, 0, 2, 1][i], c = [0, 0, 0, 1, 1, 1, 2][i]; m.push({ q: [.14 + c * .14, .14 + r * .28, .24 + c * .14, .28 + r * .28], k: .85, bare: true }); }
        return m.concat(ok(u, [.7, .12, .88, .3])); } }) }, AUTO),
    Object.assign({ code: 'A-04', name: 'First reply draft', layers: three(
      { label: 'Question', h: 1.1, top: () => [{ q: [.1, .14, .66, .5], k: .28 }, { q: [.16, .22, .56, .27], k: .9, bare: true }, { q: [.16, .34, .44, .39], k: .9, bare: true }] },
      { label: 'AI drafts' },
      { label: 'You send', top: (u) => [{ q: [.3, .42, .9, .88], k: .12 }].concat(writes(u, [.75, .6, .4], .36, .5, .12, .66)).concat(ok(u, [.08, .1, .3, .32])) }) }, AUTO),
    Object.assign({ code: 'A-05', name: 'Invoice draft', layers: three(
      { label: 'Hours + tasks', h: 1.2, top: () => { const m = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) m.push({ q: [.1 + c * .2, .12 + r * .26, .26 + c * .2, .32 + r * .26], k: (r * 4 + c) % 3 ? .2 : .7 }); return m; } },
      { label: 'AI totals' },
      { label: 'You approve', top: (u) => [{ q: [.12, .12, .5, .2], k: .9, bare: true }].concat(writes(u, [.55, .4, .5], .12, .32, .1, .7)).concat(u > .7 ? [{ q: [.52, .66, .88, .74], k: .9, bare: true }] : []).concat(ok(u, [.12, .66, .34, .88])) }) }, AUTO),
    Object.assign({ code: 'A-06', name: 'On-brand content', layers: three(
      { label: 'Brand kit', h: 1.2, top: () => [{ q: [.12, .14, .3, .32], k: .85 }, { q: [.36, .14, .54, .32], k: .5 }, { q: [.6, .14, .78, .32], k: .2 }, { q: [.12, .5, .8, .58], k: .9, bare: true }, { q: [.12, .66, .58, .72], k: .9, bare: true }] },
      { label: 'AI layouts' },
      { label: 'You approve', top: (u) => { const p = k01((u - .45) / .35), m = []; [[.1, .1, .44, .44], [.52, .1, .7, .9], [.1, .52, .44, .9]].forEach((q, i) => { if (p * 3 > i) m.push({ q, k: .2 + i * .15 }); }); return m.concat(ok(u, [.74, .1, .92, .28])); } }) }, AUTO),
  ];

  window.jcgPlates = { plate, SCENES };
})();
