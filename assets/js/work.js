import { createFloor, resolveMedia, mountCarousel, mountCover3d, isPhoneClass } from './canvas.js?v=20261113a';
import { initSplitFlap } from './splitflap.js';
import { initHudSnap } from './hud-snap.js';
import { reduced } from './reduce-motion.js';
import { loadWorks } from './works.js?v=20261113a';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

initSplitFlap();
initHudSnap();

const insets = () => {
  const e = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--edge')) || 12;
  const phone = window.innerWidth < 760;
  return { t: e + (phone ? 60 : 64), r: e, b: e + 56 + (phone ? 50 : 0), l: e };
};

function artifactCount(c) {
  return c.frames.filter((f) => f.kind !== 'plan').length;
}

const touchScreen = () => window.matchMedia('(pointer: coarse)').matches;
const ONE_COL_SIZES = '(max-width: 759px) 92vw, (pointer: coarse) and (max-height: 500px) 92vw, 720px';
function buildGrid(host, data) {
  const n = data.concepts.length;
  host.innerHTML = `
    <div class="wrap folio-wrap">
      <header class="folio-head">
        <span class="eyebrow ticks snap">Grid · Work</span>
        <h1 class="h2" id="grid-title">Work. <span class="mute">${n} pieces.</span></h1>
      </header>
      <div class="folio-grid" role="list"></div>
    </div>`;
  const grid = host.querySelector('.folio-grid');
  for (const c of data.concepts) {
    const a = document.createElement('a');
    a.href = `#${c.id}`;
    a.className = 'folio-item folio-card';
    a.dataset.kind = c.kind;
    a.dataset.types = (c.types || []).join(' ');
    a.dataset.id = c.id;
    a.setAttribute('role', 'listitem');
    const cw = c.coverW || data.layout?.cover?.w || 960;
    const ch = c.coverH || data.layout?.cover?.h || 600;
    a.innerHTML = `
      <div class="folio-cover" style="aspect-ratio:${cw} / ${ch}" aria-hidden="true"></div>
      <p class="folio-meta hud">${c.handle ? `<span class="frame-caption-handle" role="link" tabindex="0" data-href="${esc(c.handle.url)}">${esc(c.handle.text)}</span>` : `<span>${esc(c.tag)}</span>`}${c.staged ? '<span class="chip chip--staged">Staged</span>' : ''}<span class="folio-meta-year">${esc(c.year || '')}</span></p>
      <h2 class="folio-name">${esc(c.concept)}</h2>
      <p class="folio-desc">${esc(c.description || c.member)}</p>`;
    const cover = a.querySelector('.folio-cover');
    const media = resolveMedia(c, true);
    if (touchScreen() && c.phoneCover && media[0]) media[0] = { ...media[0], src: c.phoneCover, type: 'image' };
    if (media.length) {
      mountCarousel(cover, media, { reduced: reduced(), sizes: ONE_COL_SIZES });
      const eagerN = isPhoneClass() ? 1 : 2;
      if (grid.children.length < eagerN) cover.querySelectorAll('img').forEach((im, i) => { if (eagerN === 2 || i === 0) { im.loading = 'eager'; im.fetchPriority = 'high'; } });
    }
    if ((c.model3d || c.embed3d) && !touchScreen()) {
      mountCover3d(cover, c);
      if (c.openPage && c.page) a.href = new URL(c.page, document.baseURI).href;
    }
    a.setAttribute('aria-haspopup', 'dialog');
    a.setAttribute('aria-expanded', 'false');
    grid.append(a);
  }
  return host;
}

function buildList(host, data) {
  const n = data.concepts.length;
  host.innerHTML = `
    <div class="wrap folio-wrap">
      <header class="folio-head">
        <span class="eyebrow ticks snap">List · Work</span>
        <h1 class="h2" id="list-title">Work. <span class="mute">${n} pieces.</span></h1>
      </header>
      <div class="folio-list" role="list" aria-label="Work">
        <div class="folio-list-head hud" aria-hidden="true">
          <span>Project</span><span>Piece</span><span>Type</span><span>Year</span><span></span>
        </div>
      </div>
    </div>`;
  const list = host.querySelector('.folio-list');
  for (const c of data.concepts) {
    const el = document.createElement('div');
    el.className = 'folio-item folio-entry';
    el.dataset.kind = c.kind;
    el.dataset.types = (c.types || []).join(' ');
    el.dataset.id = c.id;
    el.setAttribute('role', 'listitem');
    el.innerHTML = `
      <button type="button" class="folio-row" id="row-${esc(c.id)}" aria-expanded="false" aria-controls="drawer-${esc(c.id)}">
        <span class="folio-row-id hud">${esc(c.tag)}</span>
        <span class="folio-row-name"><b>${esc(c.concept)}</b><span class="mute">${esc(c.description || c.member)}</span></span>
        <span class="folio-row-kind hud">${esc(c.workType || data.kinds[c.kind])}</span>
        <span class="folio-row-frames hud">${esc(c.date || '')}${c.staged ? ' <span class="chip chip--staged">Staged</span>' : ''}</span>
        <span class="folio-row-plus" aria-hidden="true"></span>
      </button>
      <div class="fx-drawer" id="drawer-${esc(c.id)}" role="region" aria-label="${esc(c.concept)}" hidden></div>`;
    list.append(el);
  }
  return host;
}

function buildFilters(host, data) {
  if (!host) return;
  const types = data.types.filter((t) => t.n >= 2);
  host.innerHTML = [{ id: 'all', label: 'All', n: data.concepts.length }, ...types]
    .map((t) => `<button class="hud-btn" type="button" data-filter="${esc(t.id)}" aria-pressed="false">${esc(t.label)}<span class="hud-count">${t.n}</span></button>`).join('');
  host.hidden = types.length < 2;
  document.documentElement.classList.toggle('has-filters', !host.hidden);
}

function buildStagedToggle(btn, data) {
  if (!btn) return;
  const any = data.concepts.some((c) => c.staged);
  if (!data.liveOnly && !any) { btn.hidden = true; return; }
  btn.hidden = false;
  btn.setAttribute('aria-pressed', String(!data.liveOnly));
  btn.querySelector('[data-label]').textContent = data.liveOnly ? 'Live view' : 'Staged on';
  btn.addEventListener('click', () => {
    const q = new URLSearchParams(location.search);
    if (data.liveOnly) q.delete('staged'); else q.set('staged', '0');
    location.search = q.toString();
  });
}

try {
  const data = await loadWorks('assets/data/works.json?v=20261113a');
  buildFilters($('[data-filters]'), data);
  buildStagedToggle($('[data-staged-toggle]'), data);
  const index = $('#index');
  index.hidden = true;

  const grid = buildGrid($('#grid'), data);
  const list = buildList($('#list'), data);
  grid.hidden = true;
  list.hidden = true;

  const floor = createFloor($('#floor'), data, {
    mode: 'full',
    home: 'membership/',
    work: '',
    insets,
    onView: (v, prev) => document.dispatchEvent(new CustomEvent('jcg:view', { detail: { view: v, prev } })),
    onStageOver: (on, id) => document.dispatchEvent(new CustomEvent('jcg:stageover', { detail: { on, id } })),
    drawer: $('#drawer'),
    index,
    grid,
    list,
    hud: {
      zoom: $('[data-zoom]'),
      live: $('#floor-live'),
      zoomIn: $('[data-zoom-in]'),
      zoomOut: $('[data-zoom-out]'),
      fit: $('[data-fit]'),
      filters: $$('[data-filter]'),
      views: $$('.hud-bottom [data-view]'),
    },
  });

  const phoneQ = { get matches() { return isPhoneClass(); } };
  const root = document.documentElement;
  let sheetWas = root.classList.contains('piece-sheet-open');
  new MutationObserver(() => {
    const on = root.classList.contains('piece-sheet-open');
    if (sheetWas && !on && phoneQ.matches && root.dataset.view === 'canvas' && !root.classList.contains('solo-open')) {
      let saved = null; try { saved = sessionStorage.getItem('jcg-work-view'); } catch (_) {   }
      if (saved !== 'canvas') floor.setView(saved === 'list' ? 'list' : 'grid', true, false);
    }
    sheetWas = on;
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
  import('./folio-views.js?v=20261113a').then(({ initFolioViews }) => initFolioViews({ data, floor, grid, list }))
    .catch((err) => console.warn('[jcg] grid/list expansion unavailable:', err));

  if (data.concepts.some((c) => c.product?.model)) {
    import('./product-3d.js?v=20261026b').then(({ initProducts }) => initProducts(data, floor))
      .catch((err) => console.warn('[jcg] 3D products unavailable:', err));
  }

  const floorRoot = $('#floor'), world = floorRoot.querySelector('.world');
  if (world) {
    import('./dot-field.js').then(({ initField }) => initField(floorRoot, {
      layer: world,
      toLayer: (e) => { const r = world.getBoundingClientRect(), s = r.width / (world.offsetWidth || r.width) || 1; return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s }; },
      canStart: (e) => !e.target.closest('.cluster, .frame, a, button, .hud-panel, .lock-tags'),
    })).catch((err) => console.warn('[jcg] field unavailable:', err));
  }

  const note = $('[data-rm-note]');
  let noted = false;
  try { noted = !!sessionStorage.getItem('jcg-rm-note'); } catch (e) {   }
  if (reduced() && !noted && location.hash !== '#index') {
    note.hidden = false;
    const hide = () => { note.hidden = true; try { sessionStorage.setItem('jcg-rm-note', '1'); } catch (e) {   } };
    $('[data-rm-grid]')?.addEventListener('click', () => { hide(); floor.setView('grid'); });
    $('[data-rm-dismiss]')?.addEventListener('click', hide);
  }
} catch (err) {
  console.error('[jcg] studio floor failed to boot:', err);
  document.documentElement.classList.replace('js', 'no-js');
  $('[data-floor-error]').hidden = false;
}

document.addEventListener('click', (e) => {
  const h = e.target.closest('.folio-card .frame-caption-handle[data-href]'); if (!h) return;
  e.preventDefault(); e.stopPropagation(); window.open(h.dataset.href, '_blank', 'noopener');
}, true);
document.addEventListener('keydown', (e) => {
  const h = e.target.closest?.('.folio-card .frame-caption-handle[data-href]');
  if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); window.open(h.dataset.href, '_blank', 'noopener'); }
}, true);

{
  const on = (v) => { if (!reduced() && v.closest('.cluster.is-open') && v.dataset.seen === '1') v.play().catch(() => {}); else v.pause(); };
  const io = new IntersectionObserver((es) => es.forEach((e) => { e.target.dataset.seen = e.isIntersecting ? '1' : '0'; on(e.target); }));
  const watch = () => document.querySelectorAll('.piece-reel video:not([data-watched])').forEach((v) => { v.dataset.watched = ''; io.observe(v); });
  new MutationObserver((ms) => {
    watch();
    ms.forEach((m) => { if (m.attributeName === 'class' && m.target.matches?.('.cluster')) m.target.querySelectorAll('.piece-reel video').forEach(on); });
  }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  watch();
}

{
  const fit = (track) => {
    const W = track.clientWidth;
    if (!W) return;
    let h = W * 0.75;
    if (track.closest('.piece-sheet') && isPhoneClass()) {
      track.style.removeProperty('height'); track.style.removeProperty('--reel-h'); return;
    }
    if (track.closest('.piece-sheet')) h = Math.min(h, Math.max(180, innerHeight * 0.36));
    else {
      const reel = track.closest('.piece-reel'), nav = reel.querySelector('.piece-reel-nav');
      const H = reel.clientHeight - (nav ? nav.offsetHeight + (parseFloat(getComputedStyle(reel).rowGap) || 0) : 0);
      if (H > 0) h = Math.min(h, H);
    }
    track.style.setProperty('--reel-h', `${h.toFixed(2)}px`); track.style.height = `${h.toFixed(2)}px`;
  };
  const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target.querySelector?.('.piece-reel-track') || e.target)));
  const watch = () => document.querySelectorAll('.piece-reel-track:not([data-fit])').forEach((t) => { t.dataset.fit = ''; ro.observe(t.closest('.piece-reel')); fit(t); });
  new MutationObserver(watch).observe(document.body, { subtree: true, childList: true });
  watch();
}
