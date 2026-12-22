export const GRID = 24;
export const K = 2.5;
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export function camLerp(a, b, e) {
  return { z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)), cx: lerp(a.cx, b.cx, e), cy: lerp(a.cy, b.cy, e) };
}

export function rectOn(cam, W, H, r, k = K) {
  const s = cam.z * k;
  return { x: W / 2 + (r.x - cam.cx) * s, y: H / 2 + (r.y - cam.cy) * s, w: r.w * s, h: r.h * s };
}

export function gridStep(z) {
  let step = GRID * z, mult = 1;
  while (step < 14) { step *= 4; mult *= 4; }
  return { step, mult };
}

const GRID_MINOR = 'rgba(230,233,237,.11)', GRID_FIFTH = 'rgba(230,233,237,.24)';
export function drawFloorGrid(ctx, W, H, cam, { k = K, phase = 'edges' } = {}) {
  const { step } = gridStep(cam.z), minor = step * k, fifth = minor * 5, s = cam.z * k;
  const ox = W / 2 - cam.cx * s, oy = H / 2 - cam.cy * s;
  const layer = (pitch, r, color) => {
    const off = phase === 'centres' ? pitch / 2 : 0;
    const sx = (((ox + off) % pitch) + pitch) % pitch, sy = (((oy + off) % pitch) + pitch) % pitch;
    ctx.fillStyle = color; ctx.beginPath();
    for (let y = sy; y <= H + r; y += pitch) for (let x = sx; x <= W + r; x += pitch) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
    ctx.fill();
  };
  layer(minor, 1 * k, GRID_MINOR);
  layer(fifth, 1.2 * k, GRID_FIFTH);
}
