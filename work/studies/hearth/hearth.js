(() => {
  const index = document.querySelector('details');
  document.addEventListener('click', e => {
    if (!index.contains(e.target) || e.target.closest('nav a')) index.open = false;
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && index.open) {
      index.open = false;
      index.querySelector('summary').focus();
    }
  });
  const cards = document.querySelector('.placecards');
  for (let i=0; i<10; i++) {
    cards.insertAdjacentHTML('beforeend', '<div class="sheet" data-piece><svg role="img" aria-label="Hearth"><use href="#name"/></svg><div class="line"></div></div>');
  }
})();

(() => {
  const carousel = document.querySelector('.carousel');
  const slides = [...carousel.querySelectorAll('figure')];
  let position = 0;
  function turn(direction) {
    slides[position].hidden = true;
    position = (position + direction + slides.length) % slides.length;
    slides[position].hidden = false;
    carousel.querySelector('.turn span').textContent = '0' + (position+1) + ' / 05';
  }
  const [previous, next] = carousel.querySelectorAll('button');
  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  carousel.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      turn(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  let start;
  const frame = carousel.querySelector('.slides');
  frame.addEventListener('pointerdown', e => {
    if (!e.isPrimary) return;
    start = e.clientX;
    frame.setPointerCapture(e.pointerId);
  });
  frame.addEventListener('pointerup', e => {
    if (!e.isPrimary || Math.abs(start-e.clientX) < 32) return;
    turn(start > e.clientX ? 1 : -1);
  });
})();

(() => {
  const list = document.querySelector('[data-autos]'); if (!list) return;
  const tiles = [...list.querySelectorAll('.auto')], seen = new Set(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = null, timer = 0, last = -1;
  const first = (t) => JSON.parse(t.dataset.path)[0][1];
  const clear = (t) => { t.classList.remove('run'); t.querySelectorAll('.hit, .cur, .full').forEach((n) => n.classList.remove('hit', 'cur', 'full')); const e = t.querySelector('em'); e.classList.remove('in'); e.textContent = first(t); };
  const stop = () => { clearTimeout(timer); if (cur) clear(cur); cur = null; };
  function run(t) {
    stop(); cur = t; last = tiles.indexOf(t); t.classList.add('run');
    const nds = [...t.querySelectorAll('.nd')], lns = [...t.querySelectorAll('.ln')], em = t.querySelector('em'), path = JSON.parse(t.dataset.path);
    const say = (x) => { em.classList.remove('in'); void em.offsetWidth; em.textContent = x; em.classList.add('in'); };
    const go = (s) => { const [i, x] = path[s]; nds.forEach((n, k) => n.classList.toggle('cur', k === i)); nds[i].classList.add('hit'); say(x);
      if (s === path.length - 1) { timer = setTimeout(next, 2600); return; }
      const j = path[s + 1][0];
      timer = setTimeout(() => { for (let k = Math.min(i, j); k < Math.max(i, j); k++) lns[k].classList.add('full'); timer = setTimeout(() => go(s + 1), 400); }, 1500); };
    timer = setTimeout(() => go(0), 260);
  }
  function next() { stop(); if (calm) return; for (let k = 1; k <= tiles.length; k++) { const t = tiles[(last + k) % tiles.length]; if (seen.has(t)) return run(t); } }
  const io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); if (cur && !seen.has(cur)) stop(); if (!cur && seen.size) next(); }, { threshold: .7 });
  tiles.forEach((t) => { io.observe(t); t.addEventListener('click', () => run(t)); t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && t !== cur) run(t); }); });
})();
