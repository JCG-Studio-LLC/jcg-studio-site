const ROOT = new URL('../../', import.meta.url).href;
const PICS = [['Paleside', 'paleside', '34% 60%'], ['Night Miles', 'night-miles', '66% 40%'], ['Maré', 'mare', '50% 50%'], ['Acre', 'acre', '70% 60%'], ['Casa Alba', 'casa-alba', '74% 50%'], ['Fathom', 'fathom', '40% 30%'], ['Haven', 'haven', '50% 50%'], ['Hearth', 'hearth', '50% 50%']];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 700px)');
const bar = document.querySelector('header.top.nav') || document.querySelector('jcg-nav')?.shadowRoot.querySelector('header');
const burger = bar?.querySelector('.burger'), links = bar ? [...bar.querySelectorAll('.menu a')].slice(0, 3) : [];

if (burger && links.length === 3) {
  const hide = document.createElement('style');
  hide.textContent = '@media (max-width: 699.98px) { header .menu.menu { display: none; } }';
  (bar.getRootNode() === document ? document.head : bar.getRootNode()).append(hide);

  const host = document.createElement('jcg-menu'), sun = document.getElementById('sun');
  const block = (a, k, note, art) => `<a class="${k}" href="${a.href}"${a.hasAttribute('aria-current') ? ' aria-current="page"' : ''} draggable="false">${art}<span class="note">${note}</span><b><span>${a.textContent.trim()}</span></b></a>`;
  host.attachShadow({ mode: 'open' }).innerHTML = `<style>
    :host { position: absolute; z-index: 3; left: 0; right: 0; top: 100%; height: calc(100vh - 56px); height: calc(100dvh - 56px - env(safe-area-inset-top)); display: block; visibility: hidden; transition: visibility 0s .3s; --go: cubic-bezier(.22, 1, .3, 1); }
    :host(.on) { visibility: visible; transition: none; }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    .sheet { height: 100%; display: flex; flex-direction: column; background: var(--bg); padding: 4px 8px calc(4px + env(safe-area-inset-bottom)); opacity: 0; transition: opacity .25s; }
    :host(.on) .sheet { opacity: 1; transition-duration: .12s; }
    nav { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 6px; touch-action: none; user-select: none; -webkit-user-select: none; }
    a { position: relative; flex: 1 1 0; min-height: 0; min-width: 0; overflow: hidden; isolation: isolate; border-radius: 22px; background: #0b0c0e; color: #fff; text-decoration: none; -webkit-touch-callout: none; transform: translateY(60px); opacity: 0; transition: flex-grow .55s var(--go), transform .3s, opacity .2s; }
    a.up { flex-grow: 2.1; }
    :host(.on) a { transform: none; opacity: 1; transition: flex-grow .55s var(--go), transform .6s var(--go) var(--d), opacity .25s var(--d); }
    a:nth-child(1) { --d: .02s; } a:nth-child(2) { --d: .08s; } a:nth-child(3) { --d: .14s; }
    :host(.go) a { flex-grow: 0.0001; } :host(.go) nav { gap: 0; } :host(.go) a.up { flex-grow: 1; }
    a:focus-visible { outline: 3px solid var(--ink); outline-offset: -6px; }
    .plans { background: #ff5b35; color: #0b0c0e; }
    canvas, img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; border-radius: inherit; pointer-events: none; }
    img { object-fit: cover; }
    .work img { opacity: 0; } .work img.now { opacity: 1; }
    .work::after, .me::after { content: ''; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(to top, rgba(11,12,14,.72), rgba(11,12,14,.12) 62%, rgba(11,12,14,.3)); }
    .me { background: #8d774f; }
    .me img { left: auto; right: 0; width: 58%; object-position: 50% 30%; -webkit-mask: linear-gradient(to right, transparent, #000 34%); mask: linear-gradient(to right, transparent, #000 34%); transition: width .55s var(--go); }
    .me.up img { width: 100%; -webkit-mask: none; mask: none; object-position: 50% 20%; }
    b, .note { position: absolute; z-index: 1; left: 16px; font-family: 'Archivo', system-ui, sans-serif; }
    b { bottom: .12em; font-size: 52px; font-weight: 600; font-stretch: 118%; line-height: .98; letter-spacing: -.045em; white-space: nowrap; transform-origin: 0 90%; transition: transform .55s var(--go); }
    b span { display: inline-block; }
    .note { top: 15px; right: 16px; font-size: 14px; line-height: 1.2; font-weight: 500; }
    [aria-current] .note::after { content: ''; position: absolute; right: 0; top: 3px; width: 10px; height: 10px; border-radius: 3px; background: currentColor; }
    .foot { display: flex; align-items: center; justify-content: space-between; height: 52px; padding: 0 8px; color: var(--ink); font: 500 15px/1 'Archivo', system-ui, sans-serif; }
    .foot a { all: unset; display: flex; align-items: center; min-height: 44px; cursor: pointer; } .foot button { all: unset; min-height: 44px; display: flex; align-items: center; cursor: pointer; }
    .foot :focus-visible { outline: 2px solid var(--ink); }
    @media (min-width: 700px) {
      :host { height: 300px; }
      .sheet { padding: 6px var(--pad) 14px; transform: translateY(-10px); transition: opacity .2s, transform .35s var(--go); }
      :host(.on) .sheet { transform: none; }
      nav { flex-direction: row; gap: 8px; touch-action: auto; } a { transform: translateY(18px); cursor: pointer; }
      a.up { flex-grow: 1.9; } .foot { display: none; }
      .me.up img { width: 66%; object-position: 50% 26%; -webkit-mask: linear-gradient(to right, transparent, #000 34%); mask: linear-gradient(to right, transparent, #000 34%); } b, .note { left: 20px; }
    }
    @media (prefers-reduced-motion: reduce) { *, :host { transition: none !important; } }
  </style><div class="sheet"><nav aria-label="Main">
    ${block(links[0], 'plans', 'From $2,500 a month', '<canvas aria-hidden="true"></canvas>')}
    ${block(links[1], 'work', PICS[0][0], PICS.map(([, f, p]) => `<img alt="" draggable="false" data-src="${ROOT}assets/img/menu/${f}.webp" style="object-position:${p}">`).join(''))}
    ${block(links[2], 'me', 'Hey, I’m JC', `<img alt="" draggable="false" data-src="${ROOT}assets/img/menu/jc.webp">`)}
  </nav><div class="foot"><a href="mailto:hello@jcg.studio">hello@jcg.studio</a>${sun ? '<button type="button"></button>' : ''}</div></div>`;
  bar.append(host);

  const $ = (q) => host.shadowRoot.querySelector(q), nav = $('nav'), all = [...nav.children], pics = [...host.shadowRoot.querySelectorAll('.work img')], note = $('.work .note');
  let on = false, beat = 0, at = 0, raf = 0, leaving = false;

  const fit = () => { const w = nav.clientWidth, h = nav.clientHeight; if (!w) return; if (wide.matches) { all.forEach((a) => { const b = a.querySelector('b'); b.style.fontSize = Math.min(56, Math.max(30, (w - 16) / 3.9 / 7.4)) + 'px'; b.style.transform = ''; }); return; }
    { const b = all[0].querySelector('b'); b.style.fontSize = '100px'; all[0].word = b.firstElementChild.offsetWidth; }
    for (const a of all) { const b = a.querySelector('b'), s = b.firstElementChild; b.style.transform = ''; b.style.fontSize = '100px'; const full = (w - 32) / s.offsetWidth * 100, rest = Math.min((w - 32) / all[0].word * 100, h / 4.1 * .5);
      const big = Math.max(rest, Math.min(full, h / 4.1 * 1.1)); b.style.fontSize = big + 'px'; a.rest = rest / big; } size(); };
  const size = () => all.forEach((a) => { a.querySelector('b').style.transform = wide.matches || a.classList.contains('up') ? '' : `scale(${a.rest || 1})`; });
  document.fonts?.ready.then(() => on && fit());

  const cv = $('canvas'), g = cv.getContext('2d'); let px = .8, py = .2, born = 0;
  const dots = (t) => { const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), W = Math.round(r.width * k), H = Math.round(r.height * k);
    if (W && H) { if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(11, 12, 14, .17)'; const c = 9 * k, s = still ? 2 : (t - born) / 1000, ox = px * W, oy = py * H;
      for (let y = c / 2; y < H; y += c) for (let x = c / 2; x < W; x += c) { const d = Math.hypot(x - ox, y - oy) / k, wv = Math.sin(d / 26 - s * 2.6), z = Math.max(0, wv) * Math.max(0, 1 - d / 330) * Math.min(1, Math.max(0, s * 420 - d) / 40);
        const q = Math.round(z * 4) / 4 * c * .62; if (q > 0) g.fillRect(x - q / 2, y - q / 2, q, q); } }
    if (on && !still) raf = requestAnimationFrame(dots); };

  const show = (i) => { const n = pics[i]; if (!n.complete || !n.naturalWidth) return; at = i; pics.forEach((p) => p.classList.toggle('now', p === n)); note.textContent = PICS[i][0]; };
  const load = () => host.shadowRoot.querySelectorAll('img[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  pics[0].addEventListener('load', () => show(0));
  const raise = (a) => { if (!a || a.classList.contains('up')) return; all.forEach((x) => x.classList.toggle('up', x === a)); size(); if (a === all[0]) { px = .8; py = .2; born = performance.now(); } };

  const open = (v, first) => { if (v === on) return; on = v; load(); host.classList.toggle('on', v); clearInterval(beat); cancelAnimationFrame(raf);
    if (!v) return;
    leaving = false; host.classList.remove('go'); all.forEach((x) => x.classList.toggle('up', x === (first || all[1]))); fit(); born = performance.now(); raf = requestAnimationFrame(dots);
    if (!still) beat = setInterval(() => show((at + 1) % pics.length), 1100); };
  const go = (a) => { if (leaving) return; leaving = true; raise(a); if (still) { location.href = a.href; return; } host.classList.add('go'); setTimeout(() => { location.href = a.href; }, 280); };

  burger.addEventListener('pointerdown', load);
  new MutationObserver(() => { const v = burger.getAttribute('aria-expanded') === 'true'; if (!wide.matches) { open(v); document.documentElement.style.overflow = v ? 'hidden' : ''; } }).observe(burger, { attributes: true, attributeFilter: ['aria-expanded'] });
  const under = (e) => host.shadowRoot.elementFromPoint(e.clientX, e.clientY)?.closest?.('nav > a');
  let down = null, slid = false;
  nav.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; down = [e.clientX, e.clientY]; slid = false; const a = under(e); raise(a); if (a === all[0]) { const r = a.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height; born = performance.now(); } });
  nav.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { raise(under(e)); return; } if (!down) return; if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 10) slid = true; raise(under(e)); });
  nav.addEventListener('pointerup', (e) => { if (!down) return; down = null; if (slid && !wide.matches) { const a = under(e); if (a) go(a); } });
  nav.addEventListener('pointercancel', () => { down = null; slid = false; });
  nav.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); if (!slid) go(a); slid = false; });
  nav.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) raise(e.target); });
  addEventListener('pageshow', (e) => { if (e.persisted) { host.classList.remove('go'); leaving = false; if (burger.getAttribute('aria-expanded') === 'true') burger.click(); open(false); } });

  const lamp = $('.foot button'); if (lamp) { const say = () => { lamp.textContent = document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark'; }; say(); lamp.addEventListener('click', () => { sun.click(); say(); }); }

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) { let wait = 0;
    links.forEach((l, i) => l.addEventListener('pointerenter', () => { if (!wide.matches) return; clearTimeout(wait); if (on) raise(all[i]); else wait = setTimeout(() => open(true, all[i]), 130); }));
    bar.addEventListener('pointerleave', () => { if (!wide.matches) return; clearTimeout(wait); wait = setTimeout(() => open(false), 220); });
    host.addEventListener('pointerenter', () => clearTimeout(wait));
    links.forEach((l) => l.addEventListener('pointerleave', () => { if (!on) clearTimeout(wait); }));
    addEventListener('scroll', () => { if (wide.matches && on) open(false); }, { passive: true });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && wide.matches) open(false); }); }
  addEventListener('resize', () => on && fit()); wide.addEventListener('change', () => open(false));
}
