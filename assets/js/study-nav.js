const ROOT = new URL('../../', import.meta.url).href;
const BRAND = `<span class="brand-mark brand-pixel" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 180" width="450" height="180" aria-hidden="true" focusable="false"><path d="M153 60L195 60L195 120L153 120C143.06 120 135 111.94 135 102L135 78C135 68.06 143.06 60 153 60ZM213 0L237 0C246.94 0 255 8.06 255 18L255 42C255 51.94 246.94 60 237 60L195 60L195 18C195 8.06 203.06 0 213 0ZM195 120L237 120C246.94 120 255 128.06 255 138L255 162C255 171.94 246.94 180 237 180L213 180C203.06 180 195 171.94 195 162L195 120ZM60 60L120 60L120 102C120 111.94 111.94 120 102 120L60 120L60 60ZM288 60L330 60L330 120L288 120C278.06 120 270 111.94 270 102L270 78C270 68.06 278.06 60 288 60ZM78 0L102 0C111.94 0 120 8.06 120 18L120 60L60 60L60 18C60 8.06 68.06 0 78 0ZM348 0L372 0C381.94 0 390 8.06 390 18L390 42C390 51.94 381.94 60 372 60L330 60L330 18C330 8.06 338.06 0 348 0ZM330 120L390 120L390 162C390 171.94 381.94 180 372 180L348 180C338.06 180 330 171.94 330 162L330 120ZM18 120L60 120L60 162C60 171.94 51.94 180 42 180L18 180C8.06 180 0 171.94 0 162L0 138C0 128.06 8.06 120 18 120ZM405 90L435 90C443.28 90 450 96.72 450 105L450 105C450 113.28 443.28 120 435 120L390 120L390 105C390 96.72 396.72 90 405 90Z"/></svg></span><span class="brand-word" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 8" width="67.5" height="12" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="butt"><g transform="translate(0 0)" stroke-linejoin="round"><path d="M4.5 2V1.75A1.25 1.25 0 0 0 3.25 0.5H1.75A1.25 1.25 0 0 0 0.5 1.75V2.25A1.25 1.25 0 0 0 1.75 3.5H3.25A1.25 1.25 0 0 1 4.5 4.75V6.25A1.25 1.25 0 0 1 3.25 7.5H1.75A1.25 1.25 0 0 1 0.5 6.25V6"/></g><g transform="translate(8 0)" stroke-linejoin="miter"><path d="M0 .5H5M2.5 .5V8"/></g><g transform="translate(16 0)" stroke-linejoin="round"><path d="M.5 0V6.25A1.25 1.25 0 0 0 1.75 7.5H3.25A1.25 1.25 0 0 0 4.5 6.25V0"/></g><g transform="translate(24 0)" stroke-linejoin="miter"><path d="M.5 .5H3.25A1.25 1.25 0 0 1 4.5 1.75V6.25A1.25 1.25 0 0 1 3.25 7.5H.5Z"/></g><g transform="translate(32 0)" stroke-linejoin="miter"><path d="M0 .5H5M2.5 .5V7.5M0 7.5H5"/></g><g transform="translate(40 0)" stroke-linejoin="round"><path d="M1.75 .5H3.25A1.25 1.25 0 0 1 4.5 1.75V6.25A1.25 1.25 0 0 1 3.25 7.5H1.75A1.25 1.25 0 0 1 0.5 6.25V1.75A1.25 1.25 0 0 1 1.75 0.5Z"/></g></svg></span>`;
if (!document.querySelector('header.top.nav') && !document.querySelector('jcg-nav')) {
  try { const f = new FontFace('Archivo', `url(${ROOT}assets/fonts/Archivo-VF.woff2)`, { weight: '400 700', stretch: '100% 125%', display: 'swap' }); f.load().then((x) => document.fonts.add(x)).catch(() => {}); } catch (e) {}
  const solid = (c) => c && !/rgba\(.*,\s*0\)$|transparent/.test(c);
  const cs = getComputedStyle(document.body), hs = getComputedStyle(document.documentElement);
  const bg = solid(cs.backgroundColor) ? cs.backgroundColor : solid(hs.backgroundColor) ? hs.backgroundColor : '#fff';
  const ink = cs.color || '#0b0c0e';
  const here = location.pathname;
  const link = (href, label) => `<a href="${ROOT}${href}"${href && here.includes('/' + href) ? ' aria-current="page"' : ''}>${label}</a>`;
  const host = document.createElement('jcg-nav');
  host.style.cssText = 'display:block;position:sticky;top:0;z-index:2147483000;margin:0;padding:0;width:100%;';
  host.attachShadow({ mode: 'open' }).innerHTML = `<style>
    :host { --bg: ${bg}; --ink: ${ink}; --dim: color-mix(in srgb, ${ink} 62%, transparent); --pad: clamp(16px, 1.6vw, 26px); --cell: 8px; all: initial; display: block; position: sticky; top: 0; z-index: 2147483000; }
    * { box-sizing: border-box; }
    a { color: inherit; text-decoration: none; }
    header { position: relative; display: flex; align-items: center; gap: 6px; padding: env(safe-area-inset-top) var(--pad) 0; background: color-mix(in srgb, var(--bg) 86%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); color: var(--ink); font: 500 15px/1 'Archivo', system-ui, -apple-system, sans-serif; -webkit-font-smoothing: antialiased; }
    .brand { display: inline-flex; align-items: center; gap: var(--cell); min-height: 56px; margin-right: auto; color: var(--ink); }
    .brand-pixel { line-height: 0; } .brand-pixel svg { display: block; height: calc(var(--cell) * 3); width: auto; fill: currentColor; }
    .brand-word svg { display: block; width: calc(var(--cell) * 5.625); height: var(--cell); }
    .burger { all: unset; order: 3; display: grid; place-content: center; gap: 6px; width: 40px; height: 44px; margin-right: -10px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
    .burger i { display: block; width: 20px; height: 1.5px; background: var(--ink); transition: transform .25s cubic-bezier(.2,.7,.2,1); }
    .open .burger i:first-child { transform: translateY(3.75px) rotate(45deg); } .open .burger i:last-child { transform: translateY(-3.75px) rotate(-45deg); }
    .burger:focus-visible, a:focus-visible { outline: 2px solid #ff5b35; outline-offset: 2px; }
    .menu { position: absolute; left: 0; right: 0; top: 100%; height: calc(100dvh - 56px - env(safe-area-inset-top)); display: flex; flex-direction: column; gap: 4px; padding: 20px var(--pad); background: var(--bg); visibility: hidden; opacity: 0; transition: opacity .18s, visibility 0s .18s; }
    .open { background: var(--bg); } .open .menu { visibility: visible; opacity: 1; transition: opacity .18s; }
    .menu a { display: inline-flex; align-items: center; min-height: 56px; font: 540 44px/1.1 'Archivo', system-ui, sans-serif; font-stretch: 118%; letter-spacing: -.03em; color: var(--ink); }
    .menu a[aria-current] { color: var(--dim); }
    .btn { display: inline-flex; align-items: center; min-height: 34px; padding: 0 13px; border: 1px solid var(--ink); border-radius: 4px; background: var(--ink); color: var(--bg); white-space: nowrap; font-size: 14px; }
    @media (min-width: 700px) {
      .burger { display: none; }
      .menu, .open .menu { position: static; height: auto; flex-direction: row; align-items: center; gap: 4px; margin-right: 10px; padding: 0; background: none; visibility: visible; opacity: 1; transition: none; }
      .menu a { min-height: 44px; padding: 0 12px; font: 500 15px/1 'Archivo', system-ui, sans-serif; font-stretch: 100%; letter-spacing: -.005em; color: var(--dim); }
      .menu a:hover, .menu a[aria-current] { color: var(--ink); }
    }
    @media (prefers-reduced-motion: reduce) { .burger i, .menu { transition: none; } }
  </style>
  <header>
    <a class="brand" href="${ROOT}" aria-label="JCG Studio — home">${BRAND}</a>
    <button class="burger" type="button" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
    <nav class="menu" aria-label="Main">${link('', 'Membership')}${link('work/all/', 'Work')}${link('about/', 'About')}</nav>
    <a class="btn" href="${ROOT}#membership">Subscribe</a>
  </header>`;
  document.body.prepend(host);
  const me = document.querySelector('script[src*="study-nav.js"][data-replaces]');
  if (me) document.querySelectorAll(me.dataset.replaces).forEach((el) => { el.hidden = true; el.style.setProperty('display', 'none', 'important'); });
  const clear = () => { const h = host.offsetHeight;
    document.querySelectorAll('[data-nav-clear]').forEach((el) => { el.style.top = ''; });
    for (const el of document.body.querySelectorAll('*')) { if (el === host) continue; const st = getComputedStyle(el);
      if (st.position === 'sticky' && st.top !== 'auto' && parseFloat(st.top) < h) { el.dataset.navClear = ''; el.style.top = `calc(${st.top} + ${h}px)`; } } };
  let rt; clear(); addEventListener('load', clear); addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(clear, 150); });
  const bar = host.shadowRoot.querySelector('header'), b = bar.querySelector('.burger');
  const set = (on) => { bar.classList.toggle('open', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Close menu' : 'Menu'); document.documentElement.style.overflow = on ? 'hidden' : ''; };
  b.addEventListener('click', () => set(!bar.classList.contains('open')));
  bar.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { set(false); b.focus(); } });
  matchMedia('(min-width: 700px)').addEventListener('change', () => set(false));
}
