import './nav-mark.js';
import { initSplitFlap } from './splitflap.js';
initSplitFlap();

(() => {
  const root = document.documentElement, btn = document.getElementById('sun'), cv = btn.querySelector('canvas'), g = cv.getContext('2d'), N = 11, still = matchMedia('(prefers-reduced-motion: reduce)').matches, ORANGE = '#FF5B35';
  const body = (x, y) => x > 2 && x < 8 && y > 2 && y < 8, plus = (x, y) => (x === 5 && (y < 2 || y > 8)) || (y === 5 && (x < 2 || x > 8)), cross = (x, y) => (x === 1 || x === 9) && (y === 1 || y === 9);
  const moon = (x, y) => (x - 5) ** 2 + (y - 5) ** 2 <= 27 && (x - 7.6) ** 2 + (y - 3.4) ** 2 > 19.4, STAR = [[8, 1], [7, 5]];
  const PIC = { light: (x, y, f) => body(x, y) || (f ? cross(x, y) : plus(x, y)), dark: (x, y, f) => moon(x, y) || (x === STAR[f][0] && y === STAR[f][1]) };
  const ink = (t) => t === 'light' ? ORANGE : getComputedStyle(btn).color;
  let now = root.dataset.theme === 'dark' ? 'dark' : 'light', f = 0, busy = false;
  const rest = () => { g.clearRect(0, 0, N, N); g.fillStyle = ink(now); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (PIC[now](x, y, f)) g.fillRect(x, y, 1, 1); };
  function change(to) { const from = now; now = to; f = 0; if (still) return rest(); busy = true; const t0 = performance.now(), a = ink(from), b = ink(to);
    (function step(t) { const q = (t - t0) / 420 * 1.4; g.clearRect(0, 0, N, N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = (x + y) / (2 * N - 2); let on, col;
        if (d < q - .4) { on = PIC[to](x, y, 0); col = b; } else if (d < q) { on = Math.random() < .5; col = Math.random() < .5 ? a : b; } else { on = PIC[from](x, y, 0); col = a; }
        if (on) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } }
      if (q < 1.4) requestAnimationFrame(step); else { busy = false; rest(); cv.classList.remove('pop'); void cv.offsetWidth; cv.classList.add('pop'); } })(t0);
    setTimeout(() => { if (busy) { busy = false; rest(); } }, 1500); }
  new MutationObserver(() => { const t = root.dataset.theme === 'dark' ? 'dark' : 'light'; if (t !== now) change(t); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  rest(); if (!still) setInterval(() => { if (busy || document.hidden) return; f ^= 1; rest(); }, 800);
})();

(() => {
  const bar = document.querySelector('header.top.nav'), b = bar.querySelector('.burger');
  const set = (on) => { bar.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Close menu' : 'Menu'); };
  b.addEventListener('click', () => set(!bar.classList.contains('is-open')));
  bar.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('is-open')) { set(false); b.focus(); } });
  matchMedia('(min-width: 700px)').addEventListener('change', () => set(false));
})();

(() => {
  const root = document.documentElement, btn = document.getElementById('sun');
  const mark = () => btn.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  btn.addEventListener('click', () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; try { localStorage.setItem('jcg-next-theme', t); } catch (e) {} mark(); });
  mark();
})();

{
const $$ = (q) => [...document.querySelectorAll(q)];
  try { const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', hour: '2-digit', minute: '2-digit', hour12: false }), tick = () => { const t = f.format(new Date()) + ' MT'; $$('[data-now]').forEach((el) => { el.textContent = t; }); }; tick(); setInterval(tick, 20000);
    const wx = (t) => $$('[data-wx]').forEach((el) => { el.textContent = t; el.hidden = !t; }); let kept = null; try { kept = JSON.parse(sessionStorage.getItem('jcg-wx')); } catch (e) {}
    const load = () => fetch('https://api.weather.gov/stations/KCOS/observations/latest', { headers: { Accept: 'application/geo+json' } }).then((r) => r.ok ? r.json() : Promise.reject()).then((j) => { const p = j.properties || {}, c = p.temperature && p.temperature.value; if (typeof c !== 'number') return;
      const t = Math.round(c * 9 / 5 + 32) + '°F' + (p.textDescription ? ' ' + p.textDescription : ''); wx(t); try { sessionStorage.setItem('jcg-wx', JSON.stringify({ t, at: Date.now() })); } catch (e) {} }).catch(() => {});
    if (kept && Date.now() - kept.at < 6e5) wx(kept.t); else load(); setInterval(load, 9e5); } catch (e) {}
}
