(() => {
  const slider = document.querySelector('#placement');
  const drawing = document.querySelector('.drawing');
  const field = document.querySelector('#field');
  const stand = document.querySelector('#stand');
  const feed = document.querySelector('#feed');
  const readout = document.querySelector('.monitor output');
  const seat = document.querySelector('.seat');
  const prompt = document.querySelector('.prompt');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const home = 54;
  let intro = 0;

  const crops = [[0,1,.5],[16,1.16,.48],[29,1.21,.336],[43,1.61,.48],[54,1.85,.49],[69,2.04,.48],[100,4.5,.47]];
  function render(value) {
    const x = 151 + 3.98 * value;
    const lens = x + 10;
    const spread = (890 - lens) * .326;
    stand.setAttribute('transform', 'translate(' + x + ' 230)');
    field.setAttribute('d', 'M890 ' + (230 - spread) + ' L' + lens + ' 230 L890 ' + (230 + spread));

    const index = crops.findIndex((key, i) => i && key[0] >= value);
    const a = crops[index - 1], b = crops[index];
    const mix = (value - a[0]) / (b[0] - a[0]);
    const zoom = a[1] + (b[1] - a[1]) * mix;
    const wide = feed.parentElement.clientWidth / feed.parentElement.clientHeight > 1.2;
    const center = a[2] + (b[2] - a[2]) * mix - (wide ? .05 : 0);
    const top = Math.max(center, feed.parentElement.clientHeight / (2 * feed.parentElement.clientWidth * zoom));
    feed.style.width = zoom * 100 + '%';
    feed.style.transform = 'translate(-50%,-' + top * 100 + '%)';
    const framed = value >= 40 && value <= 69;
    const label = value < 21 ? 'Too far away' : value < 40 ? 'Chin and ceiling' :
      framed ? 'Head and shoulders' : 'Too close';
    seat.classList.toggle('waiting', !framed);
    if (readout.value !== label) readout.value = label;
    slider.value = value;
    slider.setAttribute('aria-valuetext', label);
  }
  function stop() {
    cancelAnimationFrame(intro);
    prompt.style.visibility = 'visible';
  }
  function demonstrate(start) {
    const t = Math.min(1, Math.max(0, (performance.now() - start) / 1550));
    render(home * (t * t * (3 - 2 * t)));
    if (t < 1) intro = requestAnimationFrame(() => demonstrate(start));
    else stop();
  }
  if (!motion.matches) {
    prompt.style.visibility = 'hidden';
    demonstrate(performance.now() + 200);
  } else render(home);

  let drag;
  function move(e) {
    const box = drawing.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width * 900;
    render(Math.round(Math.max(0, Math.min(100, (x - 151) / 3.98))));
  }
  drawing.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    stop();
    drawing.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId, x:e.clientX, y:e.clientY, active:e.pointerType !== 'touch'};
    if (drag.active) move(e);
  });
  drawing.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dx = Math.abs(e.clientX - drag.x);
    if (dx > 4 && dx > Math.abs(e.clientY - drag.y)) drag.active = true;
    if (drag.active) move(e);
  });
  drawing.addEventListener('pointerup', e => {
    if (drag?.id === e.pointerId) move(e);
    drag = null;
  });
  drawing.addEventListener('lostpointercapture', () => { drag = null; });
  slider.addEventListener('focus', stop);
  slider.addEventListener('input', () => { stop(); render(slider.valueAsNumber); });
  motion.addEventListener('change', () => { stop(); render(slider.valueAsNumber); });

  const grain = document.querySelector('#grain');
  for (let i = 0; i < 102; i++) {
    const y = 3.7 * i;
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    const bend = 36 * Math.sin(i * .175);
    path.setAttribute('d', 'M0 ' + y + 'q90 ' + bend + ' 210 0t220 0t250 0');
    path.setAttribute('stroke', i % 3 ? '#422316' : '#efb17c');
    path.setAttribute('stroke-opacity', .12 + .09 * Math.sin(i * 3.5));
    path.setAttribute('stroke-width', 1.36 + .64 * Math.sin(i * 2));
    grain.append(path);
  }

  document.querySelectorAll('[data-sequence]').forEach(sequence => {
    const deck = sequence.querySelector('.slides');
    const slides = [...deck.children];
    const [prev,next] = sequence.querySelectorAll('button');
    const count = sequence.querySelector('output');
    let current = 0, origin;
    function step(direction) {
      slides[current].hidden = true;
      current = (current + slides.length + direction) % slides.length;
      slides[current].hidden = false;
      count.value = (current + 1) + ' / ' + slides.length;
    }
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    deck.addEventListener('pointerdown', e => {
      if (e.button !== 0 || !e.isPrimary) return;
      deck.setPointerCapture(e.pointerId);
      origin = e.clientX;
    });
    deck.addEventListener('dragstart',e => e.preventDefault());
    deck.addEventListener('pointerup',e => {
      if (origin !== undefined && e.isPrimary) step(e.clientX - origin > 30 ? -1 : 1);
      origin = undefined;
    });
    deck.addEventListener('pointercancel', () => { origin = undefined; });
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
