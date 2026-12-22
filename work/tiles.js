
const ROOT = new URL('../', import.meta.url).href;
const css = `
[data-tile] { overflow: hidden; container-type: inline-size; }
[data-tile] .tl { position: absolute; inset: 0; display: block; overflow: hidden; border-radius: inherit; opacity: 0; transition: opacity .45s ease; pointer-events: none; }
[data-tile].tl-ready .tl { opacity: 1; } .js .card--art:not(.is-built) .tl { opacity: 0; }
[data-tile] .tl > * { position: absolute; display: block; }
[data-tile] .tl .tl-bg { inset: 0; width: 100%; height: 100%; object-fit: cover; border-radius: 0; }
[data-tile] .tl .tl-fg img, [data-tile] .tl .tl-fg svg { display: block; width: 100%; height: auto; object-fit: fill; border-radius: 0; }

[data-tile] .tl .tl-site { inset: 6cqw; overflow: hidden; border-radius: 1.8cqw; isolation: isolate; opacity: 0; transition: opacity .35s ease; }
[data-tile] .tl .tl-site.on { opacity: 1; }
[data-tile] .tl .tl-site video { left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
.tl-scr { overflow: clip; } .tl-scr .garden { position: absolute; pointer-events: auto; } .tl-scr .garden.g-clip { overflow: hidden; }
.tl .garden svg { display: block; width: 100%; height: 100%; overflow: visible; }
.tl .garden .g-bloom, .tl .garden .g-sway, .tl .garden .g-spin { transform-origin: 0 0; }
@media (prefers-reduced-motion: no-preference) {
  .tl .garden .g-sway { animation: tl-sway var(--t, 8s) ease-in-out infinite alternate; }
  
  .tl .garden .g-flower .g-spin { animation: tl-spin var(--sp, 9s) linear infinite; }
  .tl .garden .g-flower:nth-child(even) .g-spin { --sp: 12s; animation-direction: reverse; }
  .tl .garden .g-flower:nth-child(3n) .g-spin { --sp: 7.5s; }
  @keyframes tl-spin { from { transform: rotate(0deg) scale(1.45); } to { transform: rotate(360deg) scale(1.45); } }
  .tl .garden .g-lean { transition: transform .6s cubic-bezier(.2, .7, .2, 1); }
  @keyframes tl-sway { from { transform: rotate(calc(var(--a, 4deg) * -1)) scale(.95); } to { transform: rotate(var(--a, 4deg)) scale(1.05); } }
}
`;
const cards = [...document.querySelectorAll('[data-tile]')];
if (cards.length) {
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  let garden = false, world = false;
  const ready = await Promise.all(cards.map(async (card) => {
    try {
      const t = await import(`./${card.dataset.tile}/tile.js?v=20261216e`);
      const box = document.createElement('div'); box.className = 'tl'; box.setAttribute('aria-hidden', 'true');
      box.innerHTML = t.html.replaceAll('@R@', ROOT); card.appendChild(box); garden ||= !!t.garden; world ||= !!t.world;
      if (t.css) document.head.insertAdjacentHTML('beforeend', `<style>${t.css}</style>`);
      await Promise.all([...box.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
      return card;
    } catch (e) { return null; }
  }));
  if (garden) await import('./ethos-therapy/garden.js?v=20261124a');
  document.querySelectorAll('.tl .garden').forEach((g) => g.classList.add('in'));
  const live = ready.filter(Boolean); live.forEach((c) => c.classList.add('tl-ready'));
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-tile] .tl-site video').forEach((v) => {
      const box = v.parentElement, link = v.closest('a') || v.closest('[data-tile]'); let over = false;
      const play = () => { over = true; v.currentTime = 0; v.play().catch(() => {}); };
      const stop = () => { over = false; box.classList.remove('on'); v.pause(); };
      v.addEventListener('playing', () => { if (over) box.classList.add('on'); });
      link.addEventListener('pointerenter', play); link.addEventListener('pointerleave', stop);
      link.addEventListener('focus', () => { if (link.matches(':focus-visible')) play(); }); link.addEventListener('blur', stop);
    });
  }
}
