(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return 'rgb(' + x.map((v, i) => Math.round(lerp(v, y[i], t))).join(',') + ')'; };

const stage = $('.stage');
if (stage) {
  const D = JSON.parse(stage.dataset.snap), layer = $('.layer', stage), finder = $('.finder', stage), tag = $('.tagline', finder), care = $('.care', stage), add = $('.c-add', care);
  const spots = $$('.spot', stage), hint = $('.hint'), IW = 2720, IH = 1530, added = new Set();
  let W, H, lw, lh, tx = 0, ty = 0, cur = -1, state = 'idle', timer = 0, over = -1, touched = false, cx = .3;
  const box = (i) => { const [x, y, w, h] = D.plants[i].box; return { x: tx + lw * x / 100, y: ty + lh * y / 100, w: lw * w / 100, h: lh * h / 100 }; };
  function layout(glide) {
    W = stage.clientWidth; H = stage.clientHeight;
    if (W <= 700) {
      const hb = $('.headline').getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 44, ct = H - 300;
      lh = Math.max(260, (ct - hb) / .47); lw = lh * IW / IH; ty = hb - lh * .31;
    } else { const s = Math.max(W / IW, H / IH); lw = IW * s; lh = IH * s; ty = clamp(H * .52 - lh * .6, H - lh, 0); }
    tx = clamp(W / 2 - lw * cx, W - lw, 0);
    layer.classList.toggle('glide', !!glide); layer.style.width = lw + 'px'; layer.style.height = lh + 'px'; layer.style.transform = `translate(${tx}px,${ty}px)`;
    if (cur > -1 && state !== 'free') frame(box(cur));
  }
  function frame(b, pad = 10) { finder.style.transform = `translate(${b.x - pad}px,${b.y - pad}px)`; finder.style.width = b.w + pad * 2 + 'px'; finder.style.height = b.h + pad * 2 + 'px'; }
  function place() {
    if (W <= 700 || cur < 0) return; const b = box(cur), cw = care.offsetWidth, ch = care.offsetHeight;
    let x = b.x + b.w + 28; if (x + cw > W - 16) x = b.x - cw - 28; x = clamp(x, 16, W - cw - 16);
    care.style.left = x + 'px'; care.style.top = clamp(b.y + b.h / 2 - ch / 2, 90, H - ch - 16) + 'px';
  }
  function scan(i, fast) {
    clearTimeout(timer); cur = i; state = 'busy'; care.hidden = true; finder.className = 'finder on ease busy'; tag.textContent = D.scanning;
    const p = D.plants[i], c = p.box[0] + p.box[2] / 2; if (lw > W + 2) { cx = c / 100; layout(true); } frame(box(i));
    timer = setTimeout(() => {
      state = 'lock'; finder.className = 'finder on ease lock'; tag.textContent = p.name;
      for (const k of ['name', 'latin', 'water', 'light', 'feed', 'note']) $('.c-' + k, care).textContent = p[k];
      add.setAttribute('aria-pressed', added.has(i)); add.textContent = added.has(i) ? D.added : D.add;
      care.hidden = false; care.style.animation = 'none'; void care.offsetWidth; care.style.animation = ''; place();
    }, fast || calm ? 0 : 900);
  }
  const hit = (x, y) => D.plants.findIndex((_, i) => { const b = box(i); return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return; touched = true; hint.classList.add('gone');
    const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, i = hit(x, y);
    if (i > -1) { if (i !== over) { over = i; clearTimeout(timer); timer = setTimeout(() => scan(i), 260); } return; }
    if (e.target.closest('.care')) return;
    over = -1; clearTimeout(timer); state = 'free'; care.hidden = true; finder.className = 'finder on';
    finder.style.width = finder.style.height = '150px'; finder.style.transform = `translate(${x - 75}px,${y - 75}px)`;
  });
  stage.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse') return; over = -1; clearTimeout(timer); if (cur > -1) scan(cur, true); });
  spots.forEach((s) => s.addEventListener('click', () => { touched = true; hint.classList.add('gone'); over = +s.dataset.i; scan(+s.dataset.i); }));
  care.addEventListener('pointermove', (e) => e.stopPropagation());
  add.addEventListener('click', () => { const on = !added.has(cur); on ? added.add(cur) : added.delete(cur); spots[cur].classList.toggle('added', on); add.setAttribute('aria-pressed', on); add.textContent = on ? D.added : D.add; });
  let sx = null, stx = 0;
  stage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' || lw <= W + 2 || e.target.closest('.care')) return; sx = e.clientX; stx = tx; });
  stage.addEventListener('pointermove', (e) => { if (sx === null) return; const d = e.clientX - sx; if (Math.abs(d) < 6) return; touched = true; tx = clamp(stx + d, W - lw, 0); cx = (W / 2 - tx) / lw; layer.classList.remove('glide'); layer.style.transform = `translate(${tx}px,${ty}px)`; if (cur > -1) frame(box(cur)); });
  addEventListener('pointerup', () => { sx = null; });
  addEventListener('resize', () => { layout(); place(); });
  layout();
  setTimeout(() => { if (!touched) scan(1); }, calm ? 0 : 1100);
}

const sprout = $('.sprout'), wbtn = $('.water');
if (sprout && wbtn) {
  const lvs = $$('.lf', sprout), RATE = 1.5; let p = 0, hold = false, last = 0, raf = 0, auto = false;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const paint = () => { lvs.forEach((l) => l.style.setProperty('--g', ease(clamp(p - +l.dataset.k)).toFixed(3))); sprout.style.setProperty('--s', (.25 + .75 * clamp(p)).toFixed(3)); sprout.classList.toggle('done', p >= 4); };
  const tick = (now) => { const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (hold && p < 4) p = Math.min(4, p + dt * RATE); else if (auto) p = Math.max(0, p - dt * 4);
    paint(); sprout.classList.toggle('pouring', hold && p < 4);
    if (p >= 4 && !auto) { hold = false; wbtn.textContent = wbtn.dataset.grown; wbtn.classList.remove('on'); }
    if (auto && p <= 0) { auto = false; wbtn.textContent = wbtn.dataset.water; }
    raf = hold || auto ? requestAnimationFrame(tick) : 0; };
  const start = (e) => { e.preventDefault(); if (p >= 4) { auto = true; } else { hold = true; wbtn.classList.add('on'); } last = 0; if (!raf) raf = requestAnimationFrame(tick); };
  const end = () => { hold = false; wbtn.classList.remove('on'); sprout.classList.remove('pouring'); };
  [wbtn, sprout].forEach((n) => { n.addEventListener('pointerdown', start); n.addEventListener('pointerup', end); n.addEventListener('pointerleave', end); n.addEventListener('pointercancel', end); });
  wbtn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) start(e); });
  wbtn.addEventListener('keyup', end); wbtn.addEventListener('contextmenu', (e) => e.preventDefault());
  if (calm) p = 4;
  paint();
}

const tiles = $('#tiles');
if (tiles) {
  const C = ['#216941', '#143C25', '#DBFC71', '#E3F5DE'], F = { '#216941': '#DBFC71', '#143C25': '#216941', '#DBFC71': '#143C25', '#E3F5DE': '#216941' };
  for (let i = 0; i < 24; i++) {
    const b = document.createElement('button'), c = C[(i + Math.floor(i / 6)) % 2 ? 0 : 1];
    b.type = 'button'; b.setAttribute('aria-label', 'Turn leaf'); b.style.setProperty('--c', c); let a = ((i % 6) + Math.floor(i / 6)) % 2 ? 45 : -45; b.style.setProperty('--a', a + 'deg');
    b.innerHTML = `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="${F[c]}" d="M-34 -34C-47.3 3.7 -3.7 47.3 34 34C47.3 -3.7 3.7 -47.3 -34 -34Z"/></svg>`;
    b.addEventListener('click', () => { a += 90; b.style.setProperty('--a', a + 'deg'); }); tiles.appendChild(b);
  }
}

const dlg = $('#artwork');
$$('.piece button').forEach((b) => b.addEventListener('click', () => { const im = $('img', b); $('img', dlg).src = im.src; $('img', dlg).alt = im.alt; $('p', dlg).textContent = im.alt; dlg.showModal(); }));
dlg?.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.close')) dlg.close(); });

const list = $('.tasks');
if (list) {
  const items = $$('li', list), ring = $('.ring'), arc = $('.arc', ring), count = $('#count'), fmtc = count.dataset.fmt;
  const upd = () => { const d = items.filter((li) => li.classList.contains('done')).length;
    arc.style.strokeDashoffset = 314.16 * (1 - d / items.length); count.textContent = fmtc.replace('{done}', d).replace('{total}', items.length); ring.classList.toggle('all', d === items.length); };
  items.forEach((li) => $('.do', li).addEventListener('click', (e) => { const on = li.classList.toggle('done'); e.currentTarget.textContent = on ? list.dataset.undo : list.dataset.done; upd(); }));
  upd();
}

const car = $('[data-carousel]');
if (car) { const tr = $('.track', car), dots = $$('.dots i', car); let k = 0, tm = 0;
  const on = () => dots.forEach((d, i) => d.classList.toggle('on', i === Math.round(tr.scrollLeft / tr.clientWidth)));
  tr.addEventListener('scroll', on, { passive: true }); on();
  new IntersectionObserver(([e]) => { clearInterval(tm); if (e.isIntersecting && !calm) tm = setInterval(() => { k = (Math.round(tr.scrollLeft / tr.clientWidth) + 1) % 3; tr.scrollTo({ left: k * tr.clientWidth, behavior: 'smooth' }); }, 2600); }, { threshold: .6 }).observe(car); }
$$('.story').forEach((s) => new IntersectionObserver(([e]) => s.classList.toggle('in-view', e.isIntersecting)).observe(s));
})();
