(() => {
const D = JCGDither, pal = D.palette, noise = D.noise;
const { sin, cos, exp, hypot, max, min, abs, atan2, sqrt, log, pow, PI } = Math;
const ORANGE = pal('#FF5B35', '#C9845F');

window.JCG_SCENES = [
  { name: 'Dawn', does: 'move the sun', stars: true, palettes: [ORANGE],
    field(x, y, S) {
      const cx = S.px * S.a * 0.7, cy = -1.28 + (S.py + 1) * 0.22, reach = 1.3 * (1 + 0.018 * sin(S.t * 0.6));
      return 1 - hypot((x - cx) / 1.6, y - cy) / reach;
    } },

  { name: 'Dusk', does: 'set the sun', stars: true, palettes: [pal('#FF4D6D', '#C7758A')],
    field(x, y, S) {
      const hz = -0.15, R = 0.3, cx = S.px * S.a * 0.45, cy = hz + 0.05 + (S.py + 1) * 0.2;
      const V = (px, py) => { const d = hypot(px - cx, py - cy); return d < R ? 1 : 0.6 * max(0, 1 - (d - R) / 0.7); };
      if (y >= hz) return V(x, y);
      const dy = hz - y, n = noise(x * 6, dy * 20 - S.t * 0.5);
      const band = sin(dy * 70 / (1 + dy * 2.5) - S.t * 1.6 + n * 3) > -0.2 ? 1 : 0;
      const v = V(x + (n - 0.5) * 0.08 * (1 + dy * 3), hz + dy) * (0.3 + 0.7 * band) * (1 - dy * 0.5);
      return v > 0.02 ? v : -1;
    } },

  { name: 'Moon', does: 'turn the phase', stars: true, palettes: [pal('#E6E9ED', '#9FB0C6', '#6F7F99', 0.7)],
    auto: (t) => [0.85 * sin(t * 0.22), 0],
    field(x, y, S) {
      const R = 0.55, cy = 0.05, d = hypot(x, y - cy), lit = min(1, abs(S.px) * 1.3);
      if (d > R) return 0.28 * lit * max(0, 1 - (d - R) / 0.45);
      if (hypot(x - S.px * 2.1 * R, y - cy) < R) return 0.09;
      return (0.95 - 0.3 * (d / R) * (d / R)) * (0.76 + 0.24 * noise(x * 5 + 3, y * 5));
    } },

  { name: 'Eclipse', does: 'move the moon', stars: true, palettes: [pal('#FFC857', '#C9A46A')],
    auto: (t) => [0.5 * sin(t * 0.3), 0.3 * sin(t * 0.21)],
    field(x, y, S) {
      const R = 0.42, mx = S.px * S.a * 0.5, my = S.py * 0.5;
      if (hypot(x - mx, y - my) < 0.44) return -1;
      const d = hypot(x, y); if (d < R) return 1;
      const tot = 1 - min(1, hypot(mx, my) / 0.3), ang = atan2(y, x);
      const ray = 0.65 + 0.35 * sin(ang * 14 + noise(ang * 3 + 9, S.t * 0.1) * 4);
      return (0.3 + 0.6 * tot) * pow(max(0, 1 - (d - R) / (0.5 + 0.6 * tot)), 1.6) * ray;
    } },

  { name: 'Tide', does: 'raise the water', stars: true, palettes: [pal('#2EE6C5', '#4FA39A')],
    field(x, y, S) {
      const dx = x - S.px * S.a;
      const ys = -0.2 + 0.1 * sin(x * 2.2 - S.t * 0.9) + 0.04 * sin(x * 5.1 + S.t * 1.4) + 0.45 * (S.py * 0.5 + 0.5) * exp(-dx * dx / 0.1);
      if (y > ys) return 0;
      const dep = ys - y, v = (0.98 - dep * 0.85) * (0.82 + 0.18 * sin(dep * 34 - S.t * 2.2 + x * 3));
      return v > 0 ? v : -1;
    } },

  { name: 'Rain', does: 'touch the water', palettes: [pal('#4DA3FF', '#6C8FB8')],
    pre(S, dt) {
      S.rip = (S.rip || []).filter((r) => S.t - r[2] < 3.2);
      S.next = (S.next || 0) - dt;
      if (S.next <= 0) { S.next = 0.35 + Math.random() * 0.4; S.rip.push([(Math.random() * 2 - 1) * S.a, (Math.random() * 2 - 1) * 2, S.t]); }
    },
    tap(S, x, y) { if (!S.rip || S.t - (S.lastTap || 0) < 0.13) return; S.lastTap = S.t; S.rip.push([x, y * 2.4, S.t]); if (S.rip.length > 9) S.rip.shift(); },
    field(x, y, S) {
      const yy = y * 2.4; let v = 0;
      for (const r of S.rip) {
        const age = S.t - r[2], d = hypot(x - r[0], yy - r[1]), rad = age * 0.5, f = max(0, 1 - age / 3.2);
        const a = max(0, 1 - abs(d - rad) / 0.11), b = 0.7 * max(0, 1 - abs(d - rad * 0.6) / 0.08);
        v = max(v, (a > b ? a : b) * f);
      }
      return v;
    } },

  { name: 'Aurora', does: 'bend the light', stars: true, palettes: [pal('#58F5A2', '#5BAE8C')],
    field(x, y, S) {
      const dx = x - S.px * S.a, yb = -0.5 + 0.12 * sin(x * 1.3 + S.t * 0.2) + 0.06 * sin(x * 3.1 - S.t * 0.3) + 0.3 * exp(-dx * dx / 0.5);
      if (y < yb) return 0.9 * exp(-(yb - y) * 20);
      const ray = 0.5 + 0.5 * sin(x * 6 + 1.2 * sin(x * 2.3 + S.t * 0.3) + S.t * 0.4);
      return 0.97 * exp(-(y - yb) * 1.15) * (0.3 + 0.7 * ray * ray);
    } },

  { name: 'Earthrise', does: 'move the sun', stars: true, palettes: [pal('#6FB1FF', '#6E8FB5'), ORANGE],
    field(x, y, S) {
      const Rp = 2.75, d = hypot(x, y + 3.0), sx = S.px * S.a * 0.6, sy = sqrt(Rp * Rp - sx * sx) - 3.0 - 0.06 + (S.py + 1) * 0.1;
      const near = 0.25 + 0.75 * exp(-(x - sx) * (x - sx) / 0.6);
      if (d < Rp) { const v = 0.9 * exp(-(Rp - d) * 4.5) * near; return v < 0.02 ? -1 : v; }
      const ds = hypot(x - sx, y - sy);
      if (ds < 0.1) { D.K = 1; return 1; }
      const g = 0.8 * pow(max(0, 1 - ds / 0.75), 2), atm = 0.75 * exp(-(d - Rp) * 8) * near;
      if (g > atm) { D.K = 1; return g; }
      return atm;
    } },

  { name: 'Comet', does: 'lead it', stars: true, palettes: [pal('#CFEFFF', '#86AFCF')],
    auto: (t) => [0.7 * sin(t * 0.35), 0.5 * sin(t * 0.5 + 1)],
    pre(S, dt) {
      if (S.hx === undefined) { S.hx = 0; S.hy = 0; S.tx = -0.8; S.ty = 0.6; }
      const gx = S.px * S.a * 0.8, gy = S.py * 0.7, k = 1 - exp(-dt * 2.2), vx = (gx - S.hx) * k, vy = (gy - S.hy) * k, sp = hypot(vx, vy);
      S.hx += vx; S.hy += vy;
      if (sp > 0.0006) { const q = 1 - exp(-dt * 5); S.tx += (-vx / sp - S.tx) * q; S.ty += (-vy / sp - S.ty) * q; const m = hypot(S.tx, S.ty) || 1; S.tx /= m; S.ty /= m; }
    },
    field(x, y, S) {
      const dx = x - S.hx, dy = y - S.hy, d = hypot(dx, dy), s = dx * S.tx + dy * S.ty;
      if (s <= 0) return 1 - d / 0.1;
      const l = abs(dx * S.ty - dy * S.tx), w = 0.045 + 0.2 * s, q = l / w;
      return max(1 - d / 0.1, 0.92 * max(0, 1 - s / 1.9) * exp(-q * q));
    } },

  { name: 'Galaxy', does: 'turn it', stars: true, palettes: [pal('#B892FF', '#8674B8')],
    field(x, y, S) {
      const Y = y / (0.6 + 0.2 * S.py), r = hypot(x, Y), ang = atan2(Y, x);
      const arm = 0.5 + 0.5 * cos(2 * (ang + 3 * log(r + 0.08)) - S.t * 0.2 - S.px * 3);
      return min(1, exp(-r * 1.05) * (0.12 + 0.88 * arm * arm) * 1.05 + exp(-r * r * 22));
    } },

  { name: 'Beam', does: 'aim the light', palettes: [pal('#FFE14D', '#C9B56A')],
    field(x, y, S) {
      const tx = S.px * S.a * 0.8, ux = tx, uy = -0.75 - 1.15, m = hypot(ux, uy), wx = x, wy = y - 1.15;
      const along = (wx * ux + wy * uy) / m, perp = abs(wx * uy - wy * ux) / m;
      let v = along > 0 && y > -0.74 ? pow(max(0, 1 - perp / (0.08 + 0.24 * along)), 1.3) * max(0.25, 1 - along / 3.2) * 0.9 : 0;
      if (y < -0.7) v = max(v, 1 - hypot((x - tx) / 0.85, (y + 0.84) / 0.13));
      return v;
    } },

  { name: 'Flame', does: 'lean on it', palettes: [pal('#FFE9B0', '#FF7A2E', '#B3401F', 0.85)],
    auto: (t) => [0.35 * sin(t * 0.4), 0],
    field(x, y, S) {
      const h = (y + 0.7) / 1.15, lean = -S.px * 0.32;
      const xc = h > 0 ? lean * h * h + 0.03 * sin(S.t * 7 + h * 5) * h : 0;
      let v = 0.3 * max(0, 1 - hypot(x - xc * 0.5, y + 0.25) / 1.1);
      if (h > 0 && h < 1) {
        const w = 0.26 * pow(sin(PI * pow(h, 0.55)), 1.2) * (1 + 0.06 * sin(S.t * 11 + h * 9)), inner = 1 - abs(x - xc) / w;
        if (inner > 0) v = 0.35 + 0.65 * inner * (1 - h * 0.45);
      }
      return v;
    } },
];
})();

(() => {
const D = JCGDither, { sin, cos, hypot, max, min, abs, floor, pow, exp } = Math;
const P = [D.palette('#D3D7DD', '#8A919B', '#6A717B', 0.8), D.palette('#FF5B35', '#FF5B35', '#C9845F', 0.8)];
window.JCG_SCENES.push(
  { name: 'Rings', does: 'move the source', palettes: P, auto: (t) => [0.45 * sin(t * 0.25), 0.35 * sin(t * 0.33 + 1)],
    field(x, y, S) {
      const cx = S.px * S.a * 0.6, cy = 0.45 + S.py * 0.4, a = hypot(x - cx, y - cy), b = hypot(x + cx * 0.8, y + cy * 0.9);
      if (a < 0.36) { D.K = 1; return pow(0.5 + 0.5 * cos(a * 26 - S.t * 1.8), 1.4); }
      return pow((cos(a * 26 - S.t * 1.8) + cos(b * 26 - S.t * 1.8) + 2) / 4, 2.4) * (0.95 - 0.28 * min(a, b));
    } },
  { name: 'Stream', does: 'bend the lines', palettes: P, auto: (t) => [0.6 * sin(t * 0.21), 0.6 * sin(t * 0.29 + 2)],
    field(x, y, S) {
      const dx = x - S.px * S.a, w = 0.66 + 0.2 * sin(x * 1.1 + S.t * 0.22), n = D.noise(x * 1.3 - S.t * 0.16 + 9, y * 0.9 + 4);
      const q = ((y - 0.2 * sin(x * 1.7 - S.t * 0.35) - 0.32 * S.py * exp(-dx * dx / 0.4)) / w + (n - 0.5) * 0.7) * 3.2, r = Math.round(q), v = pow(max(0, 1 - abs(q - r) * 2), 1.5);
      if (r === 1) { D.K = 1; return v; }
      return v * (0.35 + 0.5 * (0.5 + 0.5 * sin(x * 2.2 - S.t * 0.9 + r * 1.9)));
    } },
  { name: 'Mosaic', does: 'raise the blocks', palettes: P, auto: (t) => [0.6 * sin(t * 0.27 + 1), 0.5 * sin(t * 0.19)],
    field(x, y, S) {
      const n = Math.round(S.a / 0.1), q = 2 * S.a / n, m = 2 / Math.round(2 / q), i = floor((x + S.a) / q), j = floor((y + 1) / m), cx = (i + 0.5) * q - S.a, cy = (j + 0.5) * m - 1, d = hypot(cx - S.px * S.a, cy - S.py);
      const v = min(1, 0.5 + 0.42 * sin(cx * 2.6 + S.t * 0.5 + 3.4 * D.noise(cx * 1.4 + 7, cy * 1.4 + S.t * 0.12)) * cos(cy * 2.1 - S.t * 0.35) + 0.4 * exp(-d * d / 0.09));
      if (max(abs(x - cx), abs(y - cy)) > q * 0.47 * pow(v, 0.7)) return 0;
      if (v > 0.84) { D.K = 1; return 0.95; }
      return 0.12 + 0.72 * v;
    } });
})();
