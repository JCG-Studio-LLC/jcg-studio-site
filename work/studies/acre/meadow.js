(function () {
  const cv = document.querySelector('[data-meadow]');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const src = k => cv.dataset[k];
  const load = u => new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = u; });

  let W = 0, H = 0, DPR = 1, lawn, meadow, bot, layer, lctx, lawnC, unit = 1;
  const robot = { x: 0, y: 0, a: -Math.PI / 2 };
  const path = [];
  let drawing = false, mode = 'demo', demoT = 0, last = performance.now(), dirty = true;

  function cover(c, img) {
    const s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s;
    c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }
  function size() {
    DPR = Math.min(2, devicePixelRatio || 1);
    const b = cv.getBoundingClientRect();
    const nw = Math.round(b.width), nh = Math.round(b.height);
    if (nw === W && nh === H) return;
    W = nw; H = nh; unit = Math.min(W, H);
    cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    layer = document.createElement('canvas'); layer.width = W * DPR; layer.height = H * DPR;
    lctx = layer.getContext('2d'); lctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cover(lctx, meadow);
    lawnC = document.createElement('canvas'); lawnC.width = W * DPR; lawnC.height = H * DPR;
    const lc = lawnC.getContext('2d'); lc.setTransform(DPR, 0, 0, DPR, 0, 0); lc.filter = 'brightness(1.16) saturate(1.08)'; cover(lc, lawn);
    robot.x = W * 0.2; robot.y = H * 0.82; demoT = 0; path.length = 0; mode = 'demo';
    dirty = true;
  }

  function demoPoint(t) {
    const u = Math.min(1, t);
    return { x: W * (0.2 + 0.6 * u), y: H * (0.82 - 0.64 * u) + Math.sin(u * Math.PI * 2) * H * 0.12 * (W > H ? 1 : 0.6) };
  }

  const cutR = () => unit * 0.045;
  function cut(x0, y0, x1, y1) {
    const r = cutR();
    lctx.save(); lctx.globalCompositeOperation = 'destination-out';
    lctx.lineCap = 'round'; lctx.lineWidth = r * 1.7;
    lctx.beginPath(); lctx.moveTo(x0, y0); lctx.lineTo(x1, y1); lctx.stroke();
    const len = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(len / 2) * 3, nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1);
    for (let i = 0; i < n; i++) {
      const t = Math.random(), side = Math.random() < 0.5 ? -1 : 1, off = r * (0.82 + Math.random() * 0.22) * side;
      lctx.beginPath(); lctx.arc(x0 + (x1 - x0) * t + nx * off, y0 + (y1 - y0) * t + ny * off, r * (0.04 + Math.random() * 0.1), 0, 6.283); lctx.fill();
    }
    lctx.restore();
    dirty = true;
  }

  function drive(tx, ty, dt) {
    const dx = tx - robot.x, dy = ty - robot.y, d = Math.hypot(dx, dy);
    const v = unit * 0.16 * dt;
    const ox = robot.x, oy = robot.y;
    if (d <= v) { robot.x = tx; robot.y = ty; }
    else { robot.x += dx / d * v; robot.y += dy / d * v; }
    if (d > 0.5) { const a = Math.atan2(dy, dx), da = ((a - robot.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; robot.a += da * Math.min(1, dt * 7); }
    cut(ox, oy, robot.x, robot.y);
    return d <= v;
  }

  function step(dt) {
    if (mode === 'demo') {
      demoT += dt / 9;
      const p = demoPoint(demoT); drive(p.x, p.y, dt);
      if (demoT >= 1) mode = 'rest';
    } else if (mode === 'path' && path.length) {
      if (drive(path[0].x, path[0].y, dt)) path.shift();
      if (!path.length && !drawing) mode = 'rest';
    }
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(lawnC, 0, 0, W, H);
    ctx.save(); ctx.shadowColor = 'rgba(18,28,14,.55)'; ctx.shadowBlur = unit * 0.018; ctx.shadowOffsetX = unit * 0.006; ctx.shadowOffsetY = unit * 0.012;
    ctx.drawImage(layer, 0, 0, W, H); ctx.restore();
    if (path.length) {
      ctx.save(); ctx.strokeStyle = 'rgba(246,172,48,.95)'; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(robot.x, robot.y); path.forEach(p => ctx.lineTo(p.x, p.y)); ctx.stroke(); ctx.restore();
    }
    const s = cutR() * 2.3 / bot.width;
    ctx.save(); ctx.translate(robot.x, robot.y); ctx.rotate(robot.a + Math.PI / 2);
    ctx.shadowColor = 'rgba(10,16,10,.5)'; ctx.shadowBlur = unit * 0.02; ctx.shadowOffsetX = unit * 0.008; ctx.shadowOffsetY = unit * 0.014;
    ctx.drawImage(bot, -bot.width * s / 2, -bot.height * s / 2, bot.width * s, bot.height * s); ctx.restore();
  }

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(cv);
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!visible || document.hidden) { requestAnimationFrame(frame); return; }
    if (mode !== 'rest') step(dt);
    if (dirty || mode !== 'rest') { render(); dirty = false; }
    requestAnimationFrame(frame);
  }

  function at(e) { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  function add(e) {
    const p = at(e), q = path[path.length - 1] || robot;
    if (Math.hypot(p.x - q.x, p.y - q.y) > 6) path.push(p);
  }
  cv.addEventListener('pointerdown', e => { if (!meadow) return; drawing = true; mode = 'path'; path.length = 0; cv.setPointerCapture(e.pointerId); add(e); cv.dispatchEvent(new CustomEvent('acre:draw')); });
  cv.addEventListener('pointermove', e => { if (drawing) add(e); });
  cv.addEventListener('pointerup', () => { drawing = false; });
  cv.addEventListener('pointercancel', () => { drawing = false; });

  cv.addEventListener('acre:demo', () => { if (!meadow) return; cover(lctx, meadow); robot.x = W * .2; robot.y = H * .82; demoT = 0; path.length = 0; mode = 'demo'; dirty = true; });

  Promise.all([load(src('lawn')), load(src('tall')), load(src('bot'))]).then(([a, b, c]) => {
    lawn = a; meadow = b; bot = c; size();
    if (reduce) { mode = 'rest'; for (let t = 0; t <= 1; t += 0.004) { const p = demoPoint(t); cut(robot.x, robot.y, p.x, p.y); robot.x = p.x; robot.y = p.y; } }
    addEventListener('resize', size); requestAnimationFrame(frame);
  }).catch(() => { cv.style.background = 'url(img/hero-meadow.webp) center / cover'; document.getElementById('draw-prompt').textContent = 'A little less lawn. More meadow.'; });
})();
