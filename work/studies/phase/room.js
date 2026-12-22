(() => {
  const C = 343;
  const MAT = {
    stone: { g: .72, n: 9, cut: 9000, fall: .86, label: 'Stone' },
    wood:  { g: .5,  n: 5, cut: 4200, fall: .7,  label: 'Wood' },
    felt:  { g: .38, n: 1, cut: 1600, fall: .6,  label: 'Felt' },
  };
  const FR = ['\u00bc beat', '\u00bd beat', '\u00be beat', '1 beat', '1\u00bc beats', '1\u00bd beats'];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-room]').forEach((room) => {
    const ui = room.closest('[data-room-ui]') || room.parentElement;
    const bpm = +room.dataset.bpm || 120;
    const step = C * (60 / bpm / 4) / 2;
    const MAXM = step * 4.35, MINM = 3;
    const st = { right: step * 2, left: step * 4, two: false, snap: true, mat: 'stone' };
    const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); room.append(cv);
    room.style.touchAction = 'pan-y';
    const g = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, raf = 0, claps = [], traces = [], actx = null, hint = 0;

    const handle = (side) => {
      const h = document.createElement('div');
      h.className = 'room-wall'; h.tabIndex = 0; h.setAttribute('role', 'slider');
      h.setAttribute('aria-label', side === 'right' ? 'Wall' : 'Left wall');
      h.setAttribute('aria-valuemin', MINM.toFixed(0)); h.setAttribute('aria-valuemax', MAXM.toFixed(0));
      h.addEventListener('keydown', (e) => {
        const k = e.key; let d = 0;
        if (k === 'ArrowRight' || k === 'ArrowUp') d = 1; else if (k === 'ArrowLeft' || k === 'ArrowDown') d = -1;
        else if (k === ' ' || k === 'Enter') { e.preventDefault(); clap(); return; } else return;
        e.preventDefault(); if (side === 'left') d = -d;
        const v = st[side] + d * (st.snap ? step : 1);
        set(side, st.snap ? Math.round(v / step) * step : v);
      });
      room.append(h); return h;
    };
    const hR = handle('right'), hL = handle('left'); hL.hidden = true;

    const geo = () => {
      const pad = Math.max(14, W * .04), top = 34, bot = H - 14;
      const span = st.two ? (W - pad * 2) / 2 : (W - pad * 2) * .94;
      const px = span / MAXM, sx = st.two ? W / 2 : pad + (W - pad * 2) * .04;
      return { pad, top, bot, px, sx, sy: (top + bot) / 2 };
    };
    const css = (n, d) => getComputedStyle(room).getPropertyValue(n).trim() || d;
    const fmt = (m) => {
      const k = m / step, near = Math.abs(k - Math.round(k)) < .02 && Math.round(k) >= 1;
      return m.toFixed(1) + ' m' + (near ? ' \u00b7 ' + FR[Math.round(k) - 1] : '');
    };
    const say = () => {
      const out = ui.querySelector('[data-readout]');
      const t = fmt(st.right) + (st.two ? '  \u00b7  left ' + fmt(st.left) : '');
      if (out) out.textContent = t;
      for (const [h, side] of [[hR, 'right'], [hL, 'left']]) {
        h.setAttribute('aria-valuenow', st[side].toFixed(1));
        h.setAttribute('aria-valuetext', `${side === 'left' ? 'Left wall' : 'Wall'}, ${fmt(st[side]).replace(' m', ' metres').replace(' \u00b7 ', ', ')}, ${MAT[st.mat].label}`);
      }
      place();
    };
    const place = () => {
      const o = geo();
      hR.style.left = (o.sx + st.right * o.px) + 'px'; hL.style.left = (o.sx - st.left * o.px) + 'px';
      for (const h of [hR, hL]) { h.style.top = o.top + 'px'; h.style.height = (o.bot - o.top) + 'px'; }
    };
    const set = (side, m) => {
      st[side] = Math.min(MAXM, Math.max(MINM, m)); say(); draw();
      room.dispatchEvent(new CustomEvent('phase:move', { detail: { right: st.right, left: st.left, material: st.mat } }));
    };

    const audio = () => {
      if (!actx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; actx = new A(); }
      if (actx.state === 'suspended') actx.resume();
      return actx;
    };
    let noise = null;
    const burst = (a) => {
      if (!noise) { noise = a.createBuffer(1, a.sampleRate * .25, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (a.sampleRate * .018)); }
      return noise;
    };
    const hit = (a, t, gain, cut, pan) => {
      const s = a.createBufferSource(); s.buffer = burst(a);
      const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = .7;
      const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut;
      const v = a.createGain(); v.gain.value = gain;
      let node = v;
      if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = pan; v.connect(p); node = p; }
      s.connect(bp); bp.connect(lp); lp.connect(v); node.connect(a.destination); s.start(t);
    };
    const series = () => {
      const m = MAT[st.mat], out = [];
      const sides = st.two ? ['right', 'left'] : ['right'];
      for (const side of sides) for (let n = 1; n <= m.n; n++) out.push({ t: n * 2 * st[side] / C, a: Math.pow(m.g, n), side, n, cut: m.cut * Math.pow(m.fall, n - 1) });
      return out.filter((r) => r.a > .02);
    };

    function clap(silent) {
      const a = silent ? null : audio(), rs = series();
      if (a) { const t0 = a.currentTime + .02; hit(a, t0, .9, 12000, 0); rs.forEach((r) => hit(a, t0 + r.t, .9 * r.a, r.cut, st.two ? (r.side === 'left' ? -.85 : .85) : 0)); }
      claps.push({ t0: performance.now(), rs, two: st.two, right: st.right, left: st.left });
      if (claps.length > 4) claps.shift();
      hint = 0; room.classList.add('clapped');
      room.dispatchEvent(new CustomEvent('phase:clap', { detail: { returns: rs.length } }));
      loop();
    }

    function size() {
      const r = room.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      place(); draw();
    }
    function wall(x, o, ink, mat) {
      const w = 7;
      g.fillStyle = ink; g.fillRect(x - w / 2, o.top, w, o.bot - o.top);
      g.fillStyle = css('--ground', '#ECE9E2');
      if (mat === 'wood') for (let y = o.top + 6; y < o.bot - 4; y += 9) g.fillRect(x - w / 2 + 1.5, y, w - 3, 2);
      if (mat === 'felt') for (let y = o.top + 5; y < o.bot - 3; y += 6) for (let k = -1; k <= 1; k += 2) { g.beginPath(); g.arc(x + k * 1.6, y + (k > 0 ? 3 : 0), .9, 0, 7); g.fill(); }
      g.fillStyle = ink; g.fillRect(x - 11, o.sy - 1, 22, 2);
    }
    function draw(now = performance.now()) {
      const o = geo(), ink = css('--ink', '#17181A'), ret = css('--return', '#E4472A'), tile = css('--tile', '#E2DED5'), line = css('--line', '#9A958C');
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const dirs = st.two ? [1, -1] : [1];
      for (const d of dirs) for (let k = 0; k * step < MAXM; k++) {
        const x0 = o.sx + d * k * step * o.px, x1 = o.sx + d * Math.min(MAXM, (k + 1) * step) * o.px;
        const rows = 4, rh = (o.bot - o.top) / rows;
        for (let r = 0; r < rows; r++) if ((k + r) % 2 === 0) { g.fillStyle = tile; g.fillRect(Math.min(x0, x1), o.top + r * rh, Math.abs(x1 - x0), rh); }
        if (k >= 1) {
          g.fillStyle = line; g.fillRect(x0 - .5, o.top, 1, o.bot - o.top);
          g.font = `11px ${css('--mono', 'ui-monospace, monospace')}`; g.textAlign = 'center'; g.fillText(FR[k - 1], x0, o.top - 12);
        }
      }
      g.strokeStyle = line; g.lineWidth = 1; g.strokeRect(o.pad + .5, o.top + .5, W - o.pad * 2 - 1, o.bot - o.top - 1);
      g.save(); g.beginPath(); g.rect(o.pad, o.top, W - o.pad * 2, o.bot - o.top); g.clip();
      let live = false;
      for (const c of claps) {
        const el = Math.max(0, (now - c.t0) / 1000), r = el * C * o.px;
        if (r < W * 1.2) { live = true; g.strokeStyle = ink; g.globalAlpha = Math.max(0, 1 - el * 2.2); g.lineWidth = 2; g.beginPath(); g.arc(o.sx, o.sy, r, 0, 7); g.stroke(); }
        for (const q of c.rs) {
          const d = (q.side === 'left' ? -1 : 1) * (q.side === 'left' ? c.left : c.right);
          const cx = o.sx + 2 * q.n * d * o.px, rr = el * C * o.px, gone = rr - Math.abs(cx - o.sx);
          if (rr < Math.abs(cx - o.sx) * (1 - 1 / q.n / 2) || gone > W * .7) continue;
          live = true; g.strokeStyle = ret; g.globalAlpha = q.a * Math.max(0, 1 - gone / (W * .7)); g.lineWidth = 1 + 2 * q.a;
          g.beginPath(); g.arc(cx, o.sy, rr, 0, 7); g.stroke();
        }
      }
      g.restore(); g.globalAlpha = 1;
      for (const c of claps) for (const q of c.rs) {
        const age = (now - c.t0) / 1000 - q.t; if (age < 0) { live = true; continue; }
        const life = Math.max(0, 1 - age / 3.2); if (life > 0) live = true; else continue;
        const rad = 10 + q.n * 7, side = q.side === 'left' ? Math.PI : 0;
        g.strokeStyle = ret; g.globalAlpha = q.a * life; g.lineWidth = .6 + 2.2 * q.a;
        g.beginPath(); g.arc(o.sx, o.sy, rad, side - .9, side + .9); g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = ret; g.beginPath(); g.arc(o.sx, o.sy, 4.5, 0, 7); g.fill();
      wall(o.sx + st.right * o.px, o, ink, st.mat);
      if (st.two) wall(o.sx - st.left * o.px, o, ink, st.mat);
      else { g.fillStyle = ink; g.fillRect(o.pad, o.top, 3, o.bot - o.top); }
      if (hint && !room.classList.contains('clapped')) {
        const p = ((now - hint) % 1600) / 1600; live = true;
        g.strokeStyle = ret; g.globalAlpha = .5 * (1 - p); g.lineWidth = 1.5; g.beginPath(); g.arc(o.sx, o.sy, 6 + p * 16, 0, 7); g.stroke(); g.globalAlpha = 1;
      }
      return live;
    }
    function loop() {
      if (raf) return;
      const tick = (t) => { raf = 0; if (draw(t) && !calm) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }

    let down = null;
    room.addEventListener('pointerdown', (e) => {
      down = { x: e.clientX, y: e.clientY, id: e.pointerId, drag: false, side: null };
    });
    room.addEventListener('pointermove', (e) => {
      if (!down || e.pointerId !== down.id) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.drag) {
        if (Math.abs(dx) < 6 || Math.abs(dy) > Math.abs(dx)) { if (Math.abs(dy) > 10) down = null; return; }
        down.drag = true; room.setPointerCapture(e.pointerId); room.classList.add('dragging');
        const o = geo(), x = down.x - room.getBoundingClientRect().left;
        down.side = st.two && x < o.sx ? 'left' : 'right';
      }
      const o = geo(), x = e.clientX - room.getBoundingClientRect().left;
      let m = Math.abs(x - o.sx) / o.px; if (st.snap) m = Math.max(1, Math.round(m / step)) * step;
      if (Math.abs(m - st[down.side]) > .01) set(down.side, m);
    });
    const up = (e) => {
      if (!down || e.pointerId !== down.id) return;
      const was = down; down = null; room.classList.remove('dragging');
      if (was.drag) clap(); else if (e.type === 'pointerup') clap();
    };
    room.addEventListener('pointerup', up); room.addEventListener('pointercancel', up);

    ui.querySelector('[data-clap]')?.addEventListener('click', () => clap());
    ui.querySelectorAll('[data-material]').forEach((b) => b.addEventListener('click', () => {
      st.mat = b.dataset.material;
      ui.querySelectorAll('[data-material]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      say(); clap();
    }));
    const two = ui.querySelector('[data-walls]');
    two?.addEventListener('click', () => {
      st.two = !st.two; two.setAttribute('aria-pressed', String(st.two)); hL.hidden = !st.two;
      if (st.two) { st.right = Math.min(st.right, step * 2); st.left = st.right * 2; }
      say(); draw(); clap();
    });
    const snap = ui.querySelector('[data-snap]');
    snap?.addEventListener('click', () => {
      st.snap = !st.snap; snap.setAttribute('aria-pressed', String(st.snap));
      if (st.snap) { st.right = Math.max(1, Math.round(st.right / step)) * step; st.left = Math.max(1, Math.round(st.left / step)) * step; }
      say(); draw();
    });

    new ResizeObserver(size).observe(room); size(); say();
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return; io.disconnect();
      setTimeout(() => { if (!room.classList.contains('clapped')) { clap(true); room.classList.remove('clapped'); setTimeout(() => { hint = performance.now(); loop(); }, 2600); } }, 700);
    }, { threshold: .5 });
    io.observe(room);
  });
})();
