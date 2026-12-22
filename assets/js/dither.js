(() => {
const BAYER = [0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];
const BG = [11, 12, 14], CHROME = '#E6E9ED';
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const pack = (h, a = 1, bg = BG) => { const c = hex(h), m = (i) => Math.round(bg[i] + (c[i] - bg[i]) * a); return ((255 << 24) | (m(2) << 16) | (m(1) << 8) | m(0)) >>> 0; };
const palette = (core, mid, low = CHROME, lowAlpha = 0.55) => [pack(core), pack(mid), pack(low, lowAlpha)];
const ground = (css, ink) => { const bg = hex(css); return { css, bgf: bg.map((v) => v / 255), bgp: pack(css, 1, bg),
  star: [pack(ink, 0.16, bg), pack(ink, 0.3, bg), pack(ink, 0.46, bg)], pal: [pack(ink, 1, bg), pack(ink, 0.8, bg), pack(ink, 0.55, bg)] }; };
const DARK = ground('#0B0C0E', CHROME), LIGHT = ground('#F4F4F2', '#0B0C0E');
const PAPER = hex('#F4F4F2'), SOL = [pack('#FF5B35', 1, PAPER), pack('#FF5B35', 0.62, PAPER), pack('#FF5B35', 0.3, PAPER)], SUN = { Dawn: [SOL, SOL], Earthrise: [LIGHT.pal, SOL], Rings: [LIGHT.pal, SOL], Stream: [LIGHT.pal, SOL], Mosaic: [LIGHT.pal, SOL] };
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const D = { K: 0, cell: 4, mode: 'dither', ink: 'colour', palette, tiles: [] };

let glc, gl, U, tex, gtex;
const RAMP = ' .\'`:-=+*#%@', LETTERS = 'JCGjcg', GLYPH = 64;
function glInit() {
  glc = document.createElement('canvas'); gl = glc.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) return false;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es
in vec2 aP; void main(){gl_Position=vec4(aP,0.,1.);}`));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;
uniform sampler2D uL, uG; uniform float uCell, uN, uR, uLo; uniform int uMode; uniform vec2 uRes; uniform vec3 uPal[9]; uniform vec3 uBg;
out vec4 o;
void main(){
  vec2 fc=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y), c=floor(fc/uCell);
  vec4 t=texelFetch(uL,ivec2(c),0);
  float v=t.r; int k=int(t.g*255.+.5);
  float a;
  if(uMode==1){                                                          // a character per cell, picked by the light
    float g=v<.012?0.:1.+min(uR-2.,floor(pow(v,.8)*(uR-1.)));
    vec2 f=fract(fc/uCell);
    a=texture(uG,vec2((g+f.x)/uN,f.y)).r;
  } else if(uMode==2){                                                   // J, C, G only: which letter and how big both follow the light
    float s=.4+.6*pow(v,.55);
    vec2 f=(fract(fc/uCell)-.5)/s+.5;
    float g=uR+uLo+(v>.62?2.:v>.38?1.:0.);
    a=v<.02||f.x<0.||f.x>1.||f.y<0.||f.y>1.?0.:texture(uG,vec2((g+f.x)/uN,f.y)).r;
  } else {
    float r=uCell*pow(v,.62)*.47, d=length(fc-(c+.5)*uCell);          // the dot's size follows the light, down to nothing
    a=(1.-smoothstep(r-.7,r+.3,d))*smoothstep(0.,.9,r);
  }
  vec3 col=v>.62?uPal[k*3]:v>.38?uPal[k*3+1]:uPal[k*3+2];
  o=vec4(mix(uBg,col,a),1.);
}`));
  gl.bindAttribLocation(p, 0, 'aP'); gl.linkProgram(p); gl.useProgram(p);
  U = {}; for (const n of ['uL', 'uG', 'uN', 'uR', 'uLo', 'uMode', 'uCell', 'uRes', 'uPal', 'uBg']) U[n] = gl.getUniformLocation(p, n);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.uL, 0);
  const ALL = RAMP + LETTERS, ac = document.createElement('canvas'), N = ALL.length; ac.width = GLYPH * N; ac.height = GLYPH;
  const x2 = ac.getContext('2d'); x2.fillStyle = '#000'; x2.fillRect(0, 0, ac.width, ac.height); x2.fillStyle = '#fff';
  x2.font = `${GLYPH * 0.92}px Departure, ui-monospace, monospace`; x2.textAlign = 'center'; x2.textBaseline = 'middle';
  for (let i = 0; i < N; i++) x2.fillText(ALL[i], (i + 0.5) * GLYPH, GLYPH * 0.54);
  gl.activeTexture(gl.TEXTURE1); gtex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, gtex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ac); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.uG, 1); gl.uniform1f(U.uN, N); gl.uniform1f(U.uR, RAMP.length); gl.activeTexture(gl.TEXTURE0);
  return true;
}
const rgb = (p, out, n) => { out[n] = (p & 255) / 255; out[n + 1] = ((p >> 8) & 255) / 255; out[n + 2] = ((p >> 16) & 255) / 255; };

D.mount = (el, sc) => {
  const cv = document.createElement('canvas'), gap = document.createElement('i');
  cv.setAttribute('aria-hidden', 'true'); el.append(cv, gap);
  const g = cv.getContext('2d');
  const S = { t: 0, px: 0, py: 0, a: 1 };
  let cols = 0, rows = 0, img, buf, u8, dpx = 3, P = sc.palettes, G = DARK, palF = new Float32Array(27);
  let on = false, raf = 0, last = 0, t0 = performance.now(), ux = 0, uy = 0, used = -1e9;

  function size() {
    const gpu = D.mode !== 'dither', c = D.mode === 'ascii' || D.mode.startsWith('jcg') ? D.cell * 2 : D.cell, w = el.clientWidth, h = el.clientHeight, dots = gpu;
    cols = Math.max(8, Math.floor(w / c)); rows = Math.max(8, Math.floor(h / c)); S.a = cols / rows; S.u = 2 / rows;
    G = D.ink === 'black' ? LIGHT : DARK; P = D.ink === 'colour' ? sc.palettes : G === LIGHT && SUN[sc.name] ? SUN[sc.name] : [G.pal, G.pal];
    for (const n of [cv, gap]) { n.style.width = cols * c + 'px'; n.style.height = rows * c + 'px'; }
    if (dots) {
      dpx = Math.round(c * Math.min(devicePixelRatio || 1, 2));
      cv.width = cols * dpx; cv.height = rows * dpx; cv.style.imageRendering = 'auto'; gap.style.display = 'none';
      u8 = new Uint8Array(cols * rows * 4);
      const pp = [P[0], P[1] || P[0], [G.star[2], G.star[2], G.star[2]]];
      pp.forEach((q, k) => q.forEach((x, i) => rgb(x, palF, (k * 3 + i) * 3)));
    } else {
      cv.width = cols; cv.height = rows; cv.style.imageRendering = 'pixelated'; gap.style.display = '';
      const line = c <= 2 ? 0.5 : 1;
      gap.style.backgroundImage = `linear-gradient(90deg,${G.css} ${line}px,transparent ${line}px),linear-gradient(${G.css} ${line}px,transparent ${line}px)`;
      gap.style.backgroundSize = `${c}px ${c}px`;
      img = g.createImageData(cols, rows); buf = new Uint32Array(img.data.buffer);
    }
  }

  function draw(now) {
    const t = S.t = reduce.matches ? 4 : (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    const live = now - used < 2600, au = sc.auto ? sc.auto(t) : [0.6 * Math.sin(t * 0.23), 0.5 * Math.sin(t * 0.31 + 1)];
    S.live = live; const k = 1 - Math.exp(-dt * (live ? 9 : 1.6));
    S.px += ((live ? ux : au[0]) - S.px) * k; S.py += ((live ? uy : au[1]) - S.py) * k;
    if (sc.pre) sc.pre(S, dt);
    const f = sc.field, a = S.a, stars = sc.stars, dots = D.mode !== 'dither';
    let n = 0;
    for (let j = 0; j < rows; j++) {
      const y = 1 - ((j + 0.5) / rows) * 2;
      for (let i = 0; i < cols; i++, n++) {
        const x = (((i + 0.5) / cols) * 2 - 1) * a;
        D.K = 0; const v = f(x, y, S);
        let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = (h ^ (h >>> 16)) >>> 0;
        const shim = 0.03 * Math.sin(t * 1.3 + (h % 628) / 100), star = stars && v >= 0 && y > -0.25 && h % 1000 < 3;
        if (dots) {
          const m = n * 4, lit = v > 0.012;
          u8[m] = lit ? Math.min(255, (v + shim * 0.6) * 255) : star ? 8 + 6 * (1 + Math.sin(t * 0.9 + (h % 97))) : 0;
          u8[m + 1] = lit ? D.K : 2;
        } else if (v > 0 && v > (BAYER[(j & 7) * 8 + (i & 7)] + 0.5) / 64 + shim) buf[n] = P[D.K][v > 0.62 ? 0 : v > 0.38 ? 1 : 2];
        else buf[n] = star ? G.star[Math.min(2, Math.max(0, Math.round(1 + 1.4 * Math.sin(t * 0.9 + (h % 97)))))] : G.bgp;
      }
    }
    if (!dots) { g.putImageData(img, 0, 0); return; }
    if (glc.width !== cv.width || glc.height !== cv.height) { glc.width = cv.width; glc.height = cv.height; }
    gl.viewport(0, 0, cv.width, cv.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, u8);
    gl.uniform3fv(U.uBg, G.bgf); gl.uniform1f(U.uCell, dpx); gl.uniform1i(U.uMode, D.mode === 'ascii' ? 1 : D.mode.startsWith('jcg') ? 2 : 0); gl.uniform1f(U.uLo, D.mode === 'jcg-lower' ? 3 : 0); gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform3fv(U.uPal, palF);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    g.drawImage(glc, 0, 0);
  }
  function loop(now) {
    raf = 0; if (!on || document.hidden) return;
    if (now - last >= 33) { draw(now); last = now; }
    if (!reduce.matches) raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const point = (e, down) => {
    const r = cv.getBoundingClientRect();
    ux = Math.min(1, Math.max(-1, ((e.clientX - r.left) / r.width) * 2 - 1)); uy = Math.min(1, Math.max(-1, 1 - ((e.clientY - r.top) / r.height) * 2));
    used = performance.now();
    if (sc.tap) sc.tap(S, ux * S.a, uy, down);
    if (reduce.matches) { S.px = ux; S.py = uy; draw(performance.now()); }
  };
  el.addEventListener('pointermove', (e) => point(e, false));
  el.addEventListener('pointerdown', (e) => point(e, true));
  new IntersectionObserver((es) => { on = es.some((x) => x.isIntersecting); if (on) start(); }, { rootMargin: '80px' }).observe(el);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  const tile = { el, size: () => { size(); draw(performance.now()); }, S };
  new ResizeObserver(tile.size).observe(el);
  D.tiles.push(tile); size();
  return tile;
};
const again = () => D.tiles.forEach((t) => t.size());
D.setCell = (c) => { D.cell = c; again(); };
D.setMode = (m) => { if (m !== 'dither' && !gl && !glInit()) return; D.mode = m; again(); };
D.setInk = (k) => { D.ink = k; again(); };

const fr = (v) => v - Math.floor(v);
const h2 = (x, y) => fr(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
D.noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
window.JCGDither = D;
})();
