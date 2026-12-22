
export const FPS = 60;
export const MARK_END = 60;
export const MARK_W = 450, MARK_H = 180;
export const UNITS = 4;
const C = 60, U = C / UNITS, RAD = 18, NECK = 22, K = 0.5522847498;

export const BLOCKS = {
  J1: { L: 'J', r: [60, 0, 60, 60], round: 'tl tr' },
  J2: { L: 'J', r: [60, 60, 60, 60], round: 'br' },
  J3: { L: 'J', r: [0, 120, 60, 60], round: 'tl bl br' },
  C1: { L: 'C', r: [135, 60, 60, 60], round: 'tl bl' },
  C2: { L: 'C', r: [195, 0, 60, 60], round: 'tl tr br' },
  C3: { L: 'C', r: [195, 120, 60, 60], round: 'tr br bl' },
  G1: { L: 'G', r: [270, 60, 60, 60], round: 'tl bl' },
  G2: { L: 'G', r: [330, 0, 60, 60], round: 'tl tr br' },
  G3: { L: 'G', r: [330, 120, 60, 60], round: 'bl br' },
  G4: { L: 'G', r: [390, 90, 60, 30], round: 'tl tr br' },
};
const WEBS = [
  [60, 120, 'br', 'J3'], [60, 120, 'tl', 'J3'],
  [195, 60, 'br', 'C2'], [195, 60, 'tl', 'C2'], [195, 120, 'bl', 'C3'], [195, 120, 'tr', 'C3'],
  [330, 60, 'br', 'G2'], [330, 60, 'tl', 'G2'], [330, 120, 'bl', 'G3'], [330, 120, 'tr', 'G3'],
  [390, 120, 'br', 'G4'], [390, 120, 'tl', 'G4'],
];
const CORNERS = ['tl', 'tr', 'br', 'bl'];
const rf = (t, k) => (' ' + BLOCKS[t].round + ' ').includes(' ' + k + ' ') ? RAD : 0;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = x => Math.max(0, Math.min(1, x));
function spring(tau, z = 0.66, w = 26) {
  if (tau <= 0) return 0;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * tau) * (Math.cos(wd * tau) + (z * w / wd) * Math.sin(wd * tau));
}
const settle = tau => spring(tau, 0.92, 20);
const smooth = (tau, d) => { const x = clamp01(tau / d); return x * x * (3 - 2 * x); };

const PLAN = [
  { t: 'C1', type: 'seed', s: 0 },
  { t: 'C2', p: 'C1', type: 'corner', dx: 1, dy: -1, s: 8 },
  { t: 'C3', p: 'C1', type: 'corner', dx: 1, dy: 1, s: 10 },
  { t: 'J2', p: 'C1', type: 'edge', d: '-x', s: 16 },
  { t: 'G1', p: 'C2', type: 'corner', dx: 1, dy: 1, s: 18 },
  { t: 'J1', p: 'J2', type: 'edge', d: '-y', s: 24 },
  { t: 'G2', p: 'G1', type: 'corner', dx: 1, dy: -1, s: 26 },
  { t: 'G3', p: 'G1', type: 'corner', dx: 1, dy: 1, s: 28 },
  { t: 'J3', p: 'J2', type: 'corner', dx: -1, dy: 1, s: 30 },
  { t: 'G4', p: 'G3', type: 'corner', dx: 1, dy: -1, s: 38 },
];
const SNAP0 = 30, SNAP1 = 36, PINCH = 32;
const SLIDE_J = 36, SLIDE_G = 38;
const EVENTS = {
  'C1:tl': [[PINCH, RAD]], 'C1:bl': [[PINCH, RAD]], 'J2:br': [[PINCH, RAD]],
  'C2:br': [[SNAP1, RAD]], 'G1:tl': [[SNAP1, RAD]],
};
const BY = {}; PLAN.forEach(e => BY[e.t] = e);
const ATTACH = {};
for (const e of PLAN) { if (!e.p) continue;
  const ks = e.type === 'edge' ? { '+x': ['tr', 'br'], '-x': ['tl', 'bl'], '-y': ['tl', 'tr'], '+y': ['bl', 'br'] }[e.d]
                               : [(e.dy > 0 ? 'b' : 't') + (e.dx > 0 ? 'r' : 'l')];
  for (const k of ks) (ATTACH[e.p + ':' + k] = ATTACH[e.p + ':' + k] || []).push(e.s); }

function tile(e, fr) {
  if (fr < e.s) return null;
  const tau = (fr - e.s) / FPS, g = Math.max(0, spring(tau)), hc = settle(Math.max(0, tau - 0.04));
  const [X, Y, W, H] = BLOCKS[e.t].r;
  const full = (v, n) => Math.abs(v - n) < 0.5 ? n : v;
  const gw = full(W * g, W), gh = full(H * g, H);
  let x, y, w, h; const att = {};
  if (e.type === 'seed') { w = gw; h = gh; x = X + W / 2 - w / 2; y = Y + H / 2 - h / 2; }
  else if (e.type === 'edge') {
    if (e.d === '+x') { x = X; y = Y; w = gw; h = H; att.tl = att.bl = 1; }
    else if (e.d === '-x') { x = X + W - gw; y = Y; w = gw; h = H; att.tr = att.br = 1; }
    else if (e.d === '-y') { x = X; y = Y + H - gh; w = W; h = gh; att.bl = att.br = 1; }
    else { x = X; y = Y; w = W; h = gh; att.tl = att.tr = 1; }
  } else {
    const ax = e.dx > 0 ? X : X + W, ay = e.dy > 0 ? Y : Y + H;
    w = gw; h = gh; x = e.dx > 0 ? ax : ax - w; y = e.dy > 0 ? ay : ay - h;
    att[(e.dy > 0 ? 't' : 'b') + (e.dx > 0 ? 'l' : 'r')] = 1;
  }
  const half = Math.max(0, Math.min(w, h) / 2), rr = {};
  for (const k of CORNERS) {
    let v = att[k] ? 0 : lerp(half, rf(e.t, k), hc);
    const at = ATTACH[e.t + ':' + k];
    if (at) for (const t0 of at) if (fr >= t0) v = lerp(v, 0, settle((fr - t0) / FPS));
    const ev = EVENTS[e.t + ':' + k];
    if (ev) for (const [t0, tg] of ev) if (fr >= t0) v = lerp(v, tg, settle((fr - t0) / FPS));
    rr[k] = Math.max(0, Math.min(v, half));
  }
  return { x, y, w, h, r: rr };
}
function budNeck(e, fr) {
  if (fr < e.s) return 0;
  const tau = (fr - e.s) / FPS, g = Math.max(0, spring(tau)), hc = settle(Math.max(0, tau - 0.04));
  const F = Math.min(C * g, NECK * (1 - hc));
  return F < 0.5 ? 0 : F;
}
function splitNeck(fr) {
  let F = budNeck(BY.G1, fr);
  if (fr >= SNAP0) F *= 1 - smooth((fr - SNAP0) / FPS, (SNAP1 - SNAP0) / FPS);
  return F;
}
function offset(L, fr) {
  if (L === 'J') return fr < SLIDE_J ? U : U * (1 - spring((fr - SLIDE_J) / FPS, 0.7, 22));
  if (L === 'G') return fr < SLIDE_G ? -U : -U * (1 - spring((fr - SLIDE_G) / FPS, 0.7, 22));
  return 0;
}
function rrPath(p, x, y, w, h, r) {
  if (w <= 0.05 || h <= 0.05) return;
  const { tl, tr, br, bl } = r;
  p.moveTo(x + tl, y);
  p.lineTo(x + w - tr, y); if (tr > 0) p.bezierCurveTo(x + w - tr + K * tr, y, x + w, y + tr - K * tr, x + w, y + tr);
  p.lineTo(x + w, y + h - br); if (br > 0) p.bezierCurveTo(x + w, y + h - br + K * br, x + w - br + K * br, y + h, x + w - br, y + h);
  p.lineTo(x + bl, y + h); if (bl > 0) p.bezierCurveTo(x + bl - K * bl, y + h, x, y + h - bl + K * bl, x, y + h - bl);
  p.lineTo(x, y + tl); if (tl > 0) p.bezierCurveTo(x, y + tl - K * tl, x + tl - K * tl, y, x + tl, y);
  p.closePath();
}
const IN = { tl: [1, 1], tr: [-1, 1], bl: [1, -1], br: [-1, -1] };
function webPath(p, px, py, k, F) {
  if (F <= 0.05) return;
  const sx = IN[k][0], sy = IN[k][1];
  const ax = px + F * sx, ay = py, bx = px, by = py + F * sy;
  const c1x = ax - K * F * sx, c1y = ay, c2x = bx, c2y = by - K * F * sy;
  p.moveTo(px, py);
  if (sx * sy > 0) { p.lineTo(ax, ay); p.bezierCurveTo(c1x, c1y, c2x, c2y, bx, by); }
  else { p.lineTo(bx, by); p.bezierCurveTo(c2x, c2y, c1x, c1y, ax, ay); }
  p.closePath();
}

function buildMark(p, fr) {
  for (const e of PLAN) { const s = tile(e, fr); if (!s) continue; rrPath(p, s.x + offset(BLOCKS[e.t].L, fr), s.y, s.w, s.h, s.r); }
  for (const [x, y, k, bud] of WEBS) { const F = budNeck(BY[bud], fr); if (F > 0) webPath(p, x + offset(BLOCKS[bud].L, fr), y, k, F); }
  const n = splitNeck(fr); if (n > 0) { webPath(p, 255, 60, 'bl', n); webPath(p, 255, 60, 'tr', n); }
  return p;
}
const n2 = v => String(Math.round(v * 100) / 100);
class PathString {
  constructor() { this.d = ''; }
  moveTo(x, y) { this.d += 'M' + n2(x) + ' ' + n2(y); }
  lineTo(x, y) { this.d += 'L' + n2(x) + ' ' + n2(y); }
  bezierCurveTo(a, b, c, d, e, f) { this.d += 'C' + [a, b, c, d, e, f].map(n2).join(' '); }
  closePath() { this.d += 'Z'; }
}
export function markPath(fr) { return buildMark(new Path2D(), fr); }
export function markD(fr) { return fr <= 0 ? '' : buildMark(new PathString(), fr).d; }
export const FINAL_D = markD(10 * MARK_END);
export const PIECES = PLAN.length;
export function partialD(n, fr = 10 * MARK_END, grow = Infinity) {
  const p = new PathString(), show = PLAN.slice(0, Math.max(0, Math.min(n, PIECES))), newest = show[show.length - 1];
  const at = (e) => (e === newest && grow !== Infinity ? e.s + grow : fr);
  for (const e of show) { const s = tile(e, at(e)); if (s) rrPath(p, s.x, s.y, s.w, s.h, s.r); }
  for (const [x, y, k, bud] of WEBS) { const e = BY[bud]; if (!show.includes(e)) continue; const F = budNeck(e, at(e)); if (F > 0) webPath(p, x, y, k, F); }
  return p.d;
}
export function blockD(id) {
  const [, , w, h] = BLOCKS[id].r, r = {}, p = new PathString();
  for (const k of CORNERS) r[k] = Math.min(rf(id, k), Math.min(w, h) / 2);
  rrPath(p, 0, 0, w, h, r);
  return p.d;
}
export function drawMark(ctx, fr, x0, y0, cell, color = '#E6E9ED') {
  if (fr <= 0) return;
  ctx.save(); ctx.translate(x0, y0); ctx.scale(cell / C, cell / C);
  ctx.fillStyle = color; ctx.fill(markPath(fr)); ctx.restore();
}
export const GRID_EVERY = 5;
export function drawGrid(ctx, w, h, x0, y0, cell, { minors = true } = {}) {
  const step = cell, big = step * GRID_EVERY, r = step / 24;
  const lattice = (s) => ({ sx: ((x0 % s) + s) % s, sy: ((y0 % s) + s) % s });
  const dots = (s, rad, color) => {
    const { sx, sy } = lattice(s);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let y = sy; y <= h + rad; y += s) for (let x = sx; x <= w + rad; x += s) { ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, Math.PI * 2); }
    ctx.fill();
  };
  if (minors) dots(step, r, 'rgba(230,233,237,.11)');
  dots(big, r * 1.2, 'rgba(230,233,237,.24)');
}
export function drawType(ctx, text, n, x, baseline, size, pitch, color) {
  ctx.font = size + 'px "Departure Mono"'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color;
  for (let i = 0; i < Math.min(n, text.length); i++) ctx.fillText(text[i], x + pitch * i, baseline);
}
export const PITCH = 8, INK_W = 5, CAP = 8, INK_X = 1.5;
const RC = 1.25;
const arc = (sweep, x, y) => `A${RC} ${RC} 0 0 ${sweep} ${x} ${y}`;
const CTOP = `V1.75${arc(0, 3.25, 0.5)}H1.75${arc(0, 0.5, 1.75)}`;
const CBOT = `V6.25${arc(0, 1.75, 7.5)}H3.25${arc(0, 4.5, 6.25)}`;
const RAW = {
  S: ['round', [`M4.5 2${CTOP}V2.25${arc(0, 1.75, 3.5)}H3.25${arc(1, 4.5, 4.75)}V6.25${arc(1, 3.25, 7.5)}H1.75${arc(1, 0.5, 6.25)}V6`]],
  T: ['miter', ['M0 .5H5', 'M2.5 .5V8']],
  U: ['round', [`M.5 0V6.25${arc(0, 1.75, 7.5)}H3.25${arc(0, 4.5, 6.25)}V0`]],
  D: ['miter', [`M.5 .5H3.25${arc(1, 4.5, 1.75)}V6.25${arc(1, 3.25, 7.5)}H.5Z`]],
  I: ['miter', ['M0 .5H5', 'M2.5 .5V7.5', 'M0 7.5H5']],
  O: ['round', [`M1.75 .5H3.25${arc(1, 4.5, 1.75)}V6.25${arc(1, 3.25, 7.5)}H1.75${arc(1, 0.5, 6.25)}V1.75${arc(1, 1.75, 0.5)}Z`]],
  J: ['miter', [`M2 .5H4.5V6.25${arc(1, 3.25, 7.5)}H1.75${arc(1, 0.5, 6.25)}V6`]],
  C: ['round', [`M4.5 2${CTOP}${CBOT}V6`]],
  G: ['miter', [`M4.5 2${CTOP}${CBOT}V4.5H3`]],
  '.': ['miter', ['M2.5 6V8']],
};
function pathLength(d) {
  let len = 0, x = 0, y = 0, sx = 0, sy = 0;
  for (const [, c, a] of d.matchAll(/([MHVLAZ])([^MHVLAZ]*)/g)) {
    const v = a.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (c === 'M') { x = sx = v[0]; y = sy = v[1]; }
    else if (c === 'H') { len += Math.abs(v[0] - x); x = v[0]; }
    else if (c === 'V') { len += Math.abs(v[0] - y); y = v[0]; }
    else if (c === 'L') { len += Math.hypot(v[0] - x, v[1] - y); x = v[0]; y = v[1]; }
    else if (c === 'A') { len += Math.PI / 2 * RC; x = v[5]; y = v[6]; }
    else if (c === 'Z') { len += Math.hypot(sx - x, sy - y); x = sx; y = sy; }
  }
  return len;
}
export const GLYPHS = Object.fromEntries(Object.entries(RAW).map(([ch, [join, ds]]) => {
  const strokes = ds.map((d) => ({ d, len: pathLength(d) }));
  return [ch, { join, strokes, all: ds.join(''), total: strokes.reduce((n, s) => n + s.len, 0) }];
}));
export function wordGroups(text) {
  return [...text].map((ch, i) => (GLYPHS[ch] ? `<g transform="translate(${i * PITCH} 0)" stroke-linejoin="${GLYPHS[ch].join}"><path d="${GLYPHS[ch].all}"/></g>` : '')).join('');
}
export const wordInk = (text) => (text.length - 1) * PITCH + INK_W;
export function wordSVG(text, unit = 1, attrs = '') {
  const w = wordInk(text);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${CAP}" width="${+(w * unit).toFixed(2)}" height="${+(CAP * unit).toFixed(2)}" ${attrs} fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="butt">${wordGroups(text)}</svg>`;
}
const paths = new Map();
const pathOf = (d) => paths.get(d) || (paths.set(d, new Path2D(d)), paths.get(d));
export function drawGlyph(ctx, ch, ox, oy, fp, P, color) {
  const g = GLYPHS[ch];
  if (!g || P <= 0) return;
  ctx.save(); ctx.translate(ox, oy); ctx.scale(fp, fp);
  ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.lineCap = 'butt'; ctx.lineJoin = g.join; ctx.miterLimit = 4;
  if (P >= 1) ctx.stroke(pathOf(g.all));
  else {
    let left = P * g.total;
    for (const s of g.strokes) {
      if (left <= 0) break;
      ctx.setLineDash(left >= s.len ? [] : [left, s.len + 1]);
      ctx.stroke(pathOf(s.d));
      left -= s.len;
    }
  }
  ctx.restore();
}
export function drawWord(ctx, text, n, x, capTop, fp, color) {
  for (let i = 0; i < Math.min(n, text.length); i++) drawGlyph(ctx, text[i], x + (PITCH * i + INK_X) * fp, capTop, fp, 1, color);
}
const DRAW = 12, UNDRAW = 6;
export function drawBudLetters(ctx, fr, text, x, capTop, fp, color, appear, vanish = []) {
  for (let i = 0; i < text.length; i++) {
    if (!(fr >= appear[i])) continue;
    let P = 1 - Math.pow(1 - clamp01((fr - appear[i]) / DRAW), 3);
    const out = vanish[i] ?? Infinity;
    if (fr >= out) P *= 1 - clamp01((fr - out) / UNDRAW);
    drawGlyph(ctx, text[i], x + (PITCH * i + INK_X) * fp, capTop, fp, P, color);
  }
}
const CELLS = new Map();
export function glyphCells(ch) {
  if (CELLS.has(ch)) return CELLS.get(ch);
  const S = 16, c = document.createElement('canvas'); c.width = INK_W * S; c.height = CAP * S;
  const g = c.getContext('2d', { willReadFrequently: true });
  drawGlyph(g, ch, 0, 0, S, 1, '#fff');
  const d = g.getImageData(0, 0, c.width, c.height).data, cells = [];
  for (let cy = 0; cy < CAP; cy++) for (let cx = 0; cx < INK_W; cx++) {
    let sum = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) sum += d[((cy * S + y) * c.width + cx * S + x) * 4 + 3];
    if (sum / (S * S * 255) > 0.02) cells.push({ x: cx, y: cy });
  }
  CELLS.set(ch, cells);
  return cells;
}

export function markBricks(per = 2) {
  const out = [], s = U / per;
  for (const [id, b] of Object.entries(BLOCKS)) {
    const [X, Y, W, H] = b.r, nx = W / s, ny = H / s;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const k = i === 0 && j === 0 ? 'tl' : i === nx - 1 && j === 0 ? 'tr' : i === 0 && j === ny - 1 ? 'bl' : i === nx - 1 && j === ny - 1 ? 'br' : null;
      out.push({ x: X / s + i, y: Y / s + j, kind: k && rf(id, k) ? 'round' : 'full', k });
    }
  }
  return out;
}

export function lockup(x0, y0, cell) {
  const cap = cell, ucap = cell / 2;
  return {
    studio: { x: x0 + (7.5 * cell - 6 * cap) / 2, baseline: y0 + 5 * cell, size: cap * 11 / 8, pitch: cap, cap },
    url: { x: x0 + (7.5 * cell - 10 * ucap) / 2, baseline: y0 + 6 * cell + ucap, size: ucap * 11 / 8, pitch: ucap, cap: ucap },
  };
}
