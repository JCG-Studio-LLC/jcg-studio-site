(() => {
  const sec = document.querySelector('[data-duo]'); if (!sec) return;
  const D = JSON.parse(sec.dataset.duo), P = D.plants;
  const duo = sec.querySelector('.duo'), btn = sec.querySelector('.duo-toggle');
  const L = sec.querySelector('#duo-left'), R = sec.querySelector('#duo-right'), O = sec.querySelector('#duo-outer');
  const done = new Set(); let sel = 1;
  const x = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mark = document.querySelector('.closing img')?.getAttribute('src') || 'assets/sprig-mark-canopy.svg';
  const tick = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="#143C25" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const bar = (isl, t = true) => `<div class="bar" aria-hidden="true"><span>${t ? '9:41' : ''}</span><span></span></div>${isl ? '<i class="isl"></i>' : ''}`;
  const next = () => P.findIndex((_, i) => !done.has(i));
  const photo = (p) => `<img class="card-photo" src="assets/duo-${p.key}.webp" alt="${x(p.name)}">`;
  const name = (p) => `<div class="card-name"><span class="lab">${x(p.latin)}</span><b>${x(p.nick)}</b><span>${x(p.name)}</span></div>`;
  function draw() {
    L.innerHTML = bar(false) + `<div class="pg"><div class="pg-head"><img src="assets/sprig-horizontal-canopy.svg" alt="Sprig"><span class="lab">${x(D.today)}</span></div><ul class="shelf">` +
      P.map((p, i) => `<li><button type="button" data-i="${i}" class="${i === sel ? 'sel' : ''} ${done.has(i) ? 'done' : ''}" aria-pressed="${i === sel}"><img src="assets/duo-${p.key}.webp" alt=""><span><b>${x(p.nick)}</b><span>${x(p.task)}</span></span><i>${tick}</i></button></li>`).join('') + '</ul></div>';
    const p = P[sel], d = done.has(sel);
    R.innerHTML = bar(true, false) + `<div class="pg">${photo(p)}${name(p)}<div class="today"><div><span class="lab">${x(D.today)}</span><p>${x(p.task)}</p></div><button type="button" class="do-it" data-do="${sel}">${x(d ? D.undo : D.done)}</button></div>` +
      `<dl class="facts">${['water', 'light', 'feed'].map((k) => `<div><dt class="lab">${x(D.labels[k])}</dt><dd>${x(p[k])}</dd></div>`).join('')}</dl><p class="note">${x(p.note)}</p></div>`;
    const n = next();
    O.innerHTML = bar(true) + (n < 0
      ? `<div class="out fin"><img src="${mark}" alt="" style="width:30cqw"><p>${x(D.all_done)}</p><button type="button" class="do-it" data-reset>${x(D.undo)}</button></div>`
      : `<div class="out"><span class="lab">${x(D.next)}</span>${photo(P[n])}${name(P[n])}<p class="job">${x(P[n].task)}</p><p class="why">${x(P[n].why)}</p><button type="button" class="do-it" data-do="${n}">${x(D.done)}</button></div>`);
  }
  const shut = () => duo.classList.contains('shut');
  function fold(open) {
    duo.classList.toggle('shut', !open);
    btn.textContent = open ? btn.dataset.close : btn.dataset.open; btn.setAttribute('aria-expanded', open);
    O.inert = open; L.inert = R.inert = !open;
  }
  duo.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (t?.dataset.i != null) { sel = +t.dataset.i; draw(); return; }
    if (t?.dataset.do != null) { const i = +t.dataset.do; done.has(i) ? done.delete(i) : done.add(i); if (shut()) sel = i; draw(); return; }
    if (t?.hasAttribute('data-reset')) { done.clear(); draw(); return; }
    if (shut()) fold(true);
  });
  btn.addEventListener('click', () => fold(shut()));
  draw(); fold(false);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) { fold(true); return; }
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); setTimeout(() => shut() && fold(true), 1100); } }, { threshold: .4 });
  io.observe(duo);
})();
