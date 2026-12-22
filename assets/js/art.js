const BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
const { sin, cos, exp, hypot, max, min, abs, pow, floor } = Math, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fr = (v) => v - floor(v), h2 = (x, y) => fr(sin(x * 127.1 + y * 311.7) * 43758.5453);
const noise = (x, y) => { const i = floor(x), j = floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const ORANGE = { dark: ['#FF5B35', '#C9845F', 'rgba(230,233,237,.5)'], light: ['#FF5B35', 'rgba(255,91,53,.62)', 'rgba(255,91,53,.3)'] };

const SCENES = {
  dusk: { stars: true, field(x, y, S) {
    const hz = -.3, R = .34, cx = S.px * S.a * .3, cy = hz + .08 + (S.py + 1) * .16, V = (px, py) => { const d = hypot((px - cx) / (hypot(px - cx, py - cy) < R ? 1 : 1.35), py - cy); return d < R ? 1 : .6 * max(0, 1 - (d - R) / .8); };
    if (y >= hz) return V(x, y);
    const dy = hz - y, n = noise(x * 6, dy * 20 - S.t * .5), band = sin(dy * 70 / (1 + dy * 2.5) - S.t * 1.6 + n * 3) > -.2 ? 1 : 0, v = V(x + (n - .5) * .08 * (1 + dy * 3), hz + dy) * (.3 + .7 * band) * (1 - dy * .5);
    return v > .02 ? v : -1; } },
  moon: { stars: true, auto: (t) => [.4 + .16 * sin(t * .22), 0], field(x, y, S) {
    const R = .6, d = hypot(x, y), lit = min(1, abs(S.px) * 1.3); if (d > R) return .28 * lit * max(0, 1 - (d - R) / .4);
    if (hypot(x - S.px * 2.1 * R, y) < R) return .09; return (.95 - .3 * (d / R) * (d / R)) * (.76 + .24 * noise(x * 5 + 3, y * 5)); } },
  comet: { stars: true, auto: (t) => [.7 * sin(t * .35), .5 * sin(t * .5 + 1)],
    pre(S, dt) { if (S.hx === undefined) { S.hx = 0; S.hy = 0; S.tx = -.8; S.ty = .6; } const k = 1 - exp(-dt * 2.2), vx = (S.px * S.a * .8 - S.hx) * k, vy = (S.py * .7 - S.hy) * k, sp = hypot(vx, vy); S.hx += vx; S.hy += vy;
      if (sp > .0006) { const q = 1 - exp(-dt * 5); S.tx += (-vx / sp - S.tx) * q; S.ty += (-vy / sp - S.ty) * q; const m = hypot(S.tx, S.ty) || 1; S.tx /= m; S.ty /= m; } },
    field(x, y, S) { const dx = x - S.hx, dy = y - S.hy, d = hypot(dx, dy), s = dx * S.tx + dy * S.ty; if (s <= 0) return 1 - d / .13; const q = abs(dx * S.ty - dy * S.tx) / (.06 + .2 * s); return max(1 - d / .13, .92 * max(0, 1 - s / 2.6) * exp(-q * q)); } },
  dawn: { stars: true, auto: (t) => [0, .12 * sin(t * .3)], field(x, y, S) {
    const cx = -.95 + S.px * .5, cy = -1.4 + S.py * .3; return 1 - hypot((x - cx) / 1.55, y - cy) / (1.95 * (1 + .014 * sin(S.t * .6))); } },
  tide: { stars: true, field(x, y, S) {
    const dx = x - S.px * S.a, ys = -.32 + .13 * sin(x * 2.2 - S.t * .9) + .05 * sin(x * 5.1 + S.t * 1.4) + .5 * (S.py * .5 + .5) * exp(-dx * dx / .16); if (y > ys) return 0;
    const dep = ys - y, v = (.98 - dep * .75) * (.82 + .18 * sin(dep * 30 - S.t * 2.2 + x * 3)); return v > 0 ? v : -1; } },
  aurora: { stars: true, field(x, y, S) {
    const dx = x - S.px * S.a, yb = -.86 + .1 * sin(x * 1.5 + S.t * .25) + .05 * sin(x * 3.3 - S.t * .35) + .25 * exp(-dx * dx / .4); if (y < yb) return .9 * exp(-(yb - y) * 14);
    const ray = .5 + .5 * sin(x * 4.4 + 1.2 * sin(x * 2.1 + S.t * .3) + S.t * .4); return .98 * exp(-(y - yb) * .95) * (.22 + .78 * ray * ray); } },
};

function mount(el, name) {
  const sc = SCENES[name], cv = document.createElement('canvas'), g = cv.getContext('2d'), S = { t: 4, px: 0, py: 0, a: 1 }, ui = el.classList.contains('ui'), c = ui ? 4 : 5; if (!sc) return;
  cv.setAttribute('aria-hidden', 'true'); if (ui) { cv.className = 'bg'; el.prepend(cv); } else el.append(cv);
  let W = 0, H = 0, dpr = 1, cols = 0, rows = 0, live = false, raf = 0, last = 0, ux = 0, uy = 0, used = -1e9; const A = sc.auto ? sc.auto(4) : [0, 0]; S.px = A[0]; S.py = A[1];
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = el.clientWidth; H = el.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cols = Math.ceil(W / c); rows = Math.ceil(H / c); S.a = W / H; };
  function draw() {
    if (!W || !H) return; if (sc.pre) sc.pre(S, .04); const d = document.documentElement.dataset.theme === 'dark', pal = d ? ORANGE.dark : ORANGE.light, lots = new Map(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (let j = 0; j < rows; j++) { const y = 1 - (j + .5) * c / H * 2; for (let i = 0; i < cols; i++) {
      const x = ((i + .5) * c / W * 2 - 1) * S.a, h = ((i * 73856093) ^ (j * 19349663)) >>> 0; const v = sc.field(x, y, S);
      if (v > 0 && v > (BAYER[(j & 7) * 8 + (i & 7)] + .5) / 64 + .03 * sin(S.t * 1.3 + h % 628 / 100)) { const q = pal[v > .62 ? 0 : v > .38 ? 1 : 2]; let l = lots.get(q); if (!l) lots.set(q, l = []); l.push(i * c, j * c); }
      else if (d && sc.stars && v >= 0 && y > -.25 && h % 1000 < 2) { g.fillStyle = `rgba(230,233,237,${.3 + .15 * sin(S.t * .9 + h % 97)})`; g.fillRect(i * c, j * c, 2, 2); } } }
    for (const [q, l] of lots) { g.fillStyle = q; for (let n = 0; n < l.length; n += 2) g.fillRect(l[n], l[n + 1], c - 1, c - 1); }
  }
  function loop(now) { raf = 0; if (!live || document.hidden) return; raf = requestAnimationFrame(loop); if (now - last < 38) return; const dt = min(.1, (now - last) / 1000); last = now; S.t += dt;
    const hot = now - used < 2600, to = hot ? [ux, uy] : sc.auto ? sc.auto(S.t) : [.6 * sin(S.t * .23), .5 * sin(S.t * .31 + 1)], k = 1 - exp(-dt * (hot ? 6 : 1.6)); S.px += (to[0] - S.px) * k; S.py += (to[1] - S.py) * k; draw(); }
  const go = () => { if (!still && !raf && live) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const at = (e) => { const r = el.getBoundingClientRect(); ux = min(1, max(-1, (e.clientX - r.left) / r.width * 2 - 1)); uy = min(1, max(-1, 1 - (e.clientY - r.top) / r.height * 2)); used = performance.now(); };
  el.addEventListener('pointermove', at); el.addEventListener('pointerdown', at);
  if (still && sc.pre) for (let n = 0; n < 60; n++) { S.t += .04; sc.pre(S, .04); }
  new ResizeObserver(() => { size(); draw(); }).observe(el); new IntersectionObserver((es) => { live = es[es.length - 1].isIntersecting; go(); }).observe(el);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); document.addEventListener('visibilitychange', go);
}
document.querySelectorAll('[data-art]').forEach((el) => mount(el, el.dataset.art));
document.querySelectorAll('.pipe .ui').forEach((ui, k) => mount(ui, ['dawn', 'tide', 'aurora'][k]));
