import { reduced } from './reduce-motion.js';
import { renderFrame } from './frames.js';
import { shimmer, loadImage } from './shimmer.js';
import { scan } from './scanline.js';
import { initSplitFlap } from './splitflap.js';
import { openLightbox, fullOf, reelStep, reelGo, reelIndex, wireReel } from './lightbox.js?v=20261113a';

const MIN_S = 0.08;
const kindOf = (c) => (c.types ? c.workType : c.product ? 'Product' : c.tag === 'BUILT' ? (c.coverKind || 'Case study') : 'Studio concept');
const MAX_S = 3;
const FLY_MS = 450;
const DIVE_MS = 700;
const LOD_UP = 0.65;
const LOD_DOWN = 0.6;
const FAR = 0.2;
const HIT = 44;
const CULL = 160;
const DEFAULT_GRID = 24;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const make = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; return n; };
const snapTo = (n, g) => Math.round(n / g) * g;
const modPos = (n, m) => ((n % m) + m) % m;
const rubber = (x, d) => (1 - 1 / ((x * 0.55) / d + 1)) * d;

export function resolveMedia(c, cover = false) {
  const m = baseMedia(c);
  if (cover && c.phoneCover && m.length && (isPhoneClass() || saveData())) return [{ type: 'image', src: c.phoneCover }, ...m.slice(1)];
  return m;
}
function baseMedia(c) {
  if (Array.isArray(c.media) && c.media.length) return c.media.filter((m) => m && m.src);
  if (c.src) {
    const video = /\.(mp4|webm|mov)(\?|$)/i.test(c.src);
    return [{ type: video ? 'video' : 'image', src: c.src, poster: c.poster || '' }];
  }
  if (c.poster) return [{ type: 'image', src: c.poster }];
  return [];
}

const isArt = (src) => /\.svg(\?|#|$)/i.test(src || '');
const isStill = (src) => /\.(jpe?g|png|webp|gif)(\?|#|$)/i.test(src || '');
const hasAsset = (src) => isArt(src) || isStill(src);
const artMarkup = (src, cls = '') => `<span class="concept-art${cls ? ` ${cls}` : ''}" data-art="${esc(src)}" aria-hidden="true"></span>`;
const artCache = new Map();
export function hydrateArt(scope) {
  scope.querySelectorAll('[data-art]:empty').forEach((el) => {
    const src = el.dataset.art;
    if (!artCache.has(src)) artCache.set(src, fetch(src).then((r) => (r.ok ? r.text() : '')).catch(() => ''));
    artCache.get(src).then((svg) => { if (svg && !el.firstChild) el.innerHTML = svg; });
  });
}

export const PHONE_Q = '(max-width: 759px), (pointer: coarse) and (max-height: 500px)';
export const isPhoneClass = () => window.matchMedia(PHONE_Q).matches;
const saveData = () => !!navigator.connection?.saveData;
const COVER_RE = /^(.*assets\/concepts\/[^?#]+)\.(jpe?g|png)(\?[^#]*)?$/i;
const COVER_SIZES = '(max-width: 759px) 40vw, 720px';
function coverSet(src) {
  const m = COVER_RE.exec(src || '');
  return m ? { webp: `${m[1]}-360.webp 360w, ${m[1]}-540.webp 540w, ${src} 720w` } : null;
}

function slideMarkup(m, sizes = COVER_SIZES) {
  if (m.type === 'video') {
    const poster = m.poster ? ` poster="${esc(m.poster)}"` : '';
    return `<video class="cover-slide-media" src="${esc(m.src)}"${poster} muted loop playsinline preload="metadata"></video>`;
  }
  if (isArt(m.src)) return artMarkup(m.src, 'cover-slide-media');
  const set = coverSet(m.src);
  const srcset = set ? ` srcset="${esc(set.webp)}" sizes="${esc(sizes)}"` : '';
  return `<img class="cover-slide-media" src="${esc(m.src)}"${srcset} width="720" height="960" alt="" loading="lazy" decoding="async">`;
}

export function mountCarousel(host, media, { reduced: rm0 = false, sizes } = {}) {
  if (!host || !media.length) return null;
  const rm = rm0 || isPhoneClass() || saveData();
  const slideHtml = (m) => slideMarkup(m, sizes);

  if (media.length === 1) {
    const root = make('div', 'cover-media-single');
    root.innerHTML = slideHtml(media[0]);
    host.replaceChildren(root);
    hydrateArt(root);
    const video = root.querySelector('video');
    if (video && !rm) {
      video.muted = true;
      video.playsInline = true;
      video.autoplay = true;
      video.play()?.catch(() => {});
    }
    return {
      root,
      show() {},
      start() { if (video && !rm) video.play()?.catch(() => {}); },
      stop() { video?.pause(); },
      destroy() { video?.pause(); root.remove(); },
    };
  }

  const root = make('div', 'cover-carousel');
  root.dataset.count = String(media.length);
  const track = make('div', 'cover-carousel-track');
  media.forEach((m, i) => {
    const slide = make('div', `cover-slide${i === 0 ? ' is-active' : ''}`);
    slide.dataset.i = String(i);
    slide.innerHTML = slideHtml(m);
    track.append(slide);
  });
  root.append(track);

  const controls = make('div', 'cover-carousel-controls');
  controls.setAttribute('aria-label', 'Cover media controls');
  const prev = make('button', 'cover-carousel-arrow');
  prev.type = 'button';
  prev.dataset.carouselPrev = '';
  prev.setAttribute('aria-label', 'Previous cover frame');
  prev.textContent = '←';
  const dots = make('div', 'cover-carousel-dots');
  dots.setAttribute('role', 'tablist');
  dots.setAttribute('aria-label', 'Cover frames');
  media.forEach((_, i) => {
    const d = make('button', i === 0 ? 'is-on' : '');
    d.type = 'button';
    d.dataset.slide = String(i);
    d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', `Show cover frame ${i + 1}`);
    d.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    dots.append(d);
  });
  const next = make('button', 'cover-carousel-arrow');
  next.type = 'button';
  next.dataset.carouselNext = '';
  next.setAttribute('aria-label', 'Next cover frame');
  next.textContent = '→';
  controls.append(prev, dots, next);
  root.append(controls);
  host.replaceChildren(root);
  hydrateArt(root);

  const slides = [...track.children];
  const dotButtons = [...dots.children];
  let idx = 0;

  const playActive = () => {
    slides.forEach((slide, i) => {
      const video = slide.querySelector('video');
      if (!video) return;
      if (i === idx && !rm) {
        video.muted = true;
        video.playsInline = true;
        video.play()?.catch(() => {});
      } else video.pause();
    });
  };

  const show = (n) => {
    idx = (n + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === idx));
    dotButtons.forEach((button, i) => {
      const on = i === idx;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    playActive();
  };

  controls.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
  controls.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const button = e.target.closest('button');
    if (button?.dataset.carouselPrev !== undefined) show(idx - 1);
    else if (button?.dataset.carouselNext !== undefined) show(idx + 1);
    else if (button?.dataset.slide !== undefined) show(Number(button.dataset.slide));
  });

  const start = () => playActive();
  const stop = () => slides.forEach((slide) => slide.querySelector('video')?.pause());
  start();

  return {
    root, show, start, stop,
    destroy() { stop(); root.remove(); },
  };
}

export async function loadConcepts(url) {
  document.documentElement.setAttribute('aria-busy', 'true');
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`concepts.json ${res.status}`);
    const data = await res.json();
    data.concepts = data.concepts.filter((c) => !c.hidden);
    return resolvePaths(data, new URL(url, document.baseURI));
  } finally {
    document.documentElement.removeAttribute('aria-busy');
  }
}

function resolvePaths(data, jsonUrl) {
  const root = new URL('../../', jsonUrl);
  const fix = (o) => { for (const k of ['src', 'poster']) if (o?.[k]) o[k] = new URL(o[k], root).href; };
  for (const c of data.concepts) {
    fix(c);
    c.media?.forEach(fix);
    c.frames?.forEach(fix);
  }
  return data;
}

function turnable(host, frame) {
  host.dataset.floorUi = '';
  let p = null, moved = false;
  const send = (m) => frame.contentWindow?.postMessage(m, location.origin);
  host.addEventListener('dragstart', (e) => e.preventDefault());
  host.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    p = { id: e.pointerId, x: e.clientX, y: e.clientY, w: host.getBoundingClientRect().width || 1 }; moved = false;
  });
  host.addEventListener('pointermove', (e) => {
    if (!p || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x;
    if (!moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - p.y)) { if (Math.abs(e.clientY - p.y) > 10) p = null; return; }
      moved = true; host.classList.add('is-turning');
      try { host.setPointerCapture(e.pointerId); } catch (_) {   }
    }
    send({ type: 'cover:turn', dx: dx / p.w }); p.x = e.clientX;
  });
  const end = (e) => {
    if (!p || e.pointerId !== p.id) return;
    p = null;
    if (moved) { host.classList.remove('is-turning'); send({ type: 'cover:release' }); }
  };
  host.addEventListener('pointerup', end);
  host.addEventListener('pointercancel', end);
  host.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
}

function retireLive3d() {
  if (!isPhoneClass() && !saveData()) return;
  document.querySelectorAll('.cover-3d').forEach((h) => h.remove());
  document.querySelectorAll('.belt3d-hidden').forEach((p) => p.classList.remove('belt3d-hidden'));
}
window.addEventListener('resize', retireLive3d, { passive: true });
window.addEventListener('orientationchange', retireLive3d, { passive: true });

export function mountCover3d(into, c, fallback = null) {
  if (isPhoneClass() || saveData()) return;
  if (window.matchMedia('(pointer: coarse)').matches && 'IntersectionObserver' in window && !into.dataset.live3d) {
    into.dataset.live3d = '1';
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); mountCover3d(into, c, fallback); } }, { rootMargin: '120px' });
    io.observe(into);
    return;
  }
  const host = document.createElement('div');
  host.className = 'cover-3d';
  into.append(host);
  if (c.embed3d) {
    import('./product-3d.js?v=20261026b').then(({ hud }) => {
      host.classList.add('cover-3d--embed');
      if (c.palette) { host.classList.add('cover-3d--warm'); for (const k of ['ground', 'mid', 'accent']) host.style.setProperty(`--${k}`, c.palette[k]); }
      host.innerHTML = `${c.coverPlain ? '' : hud(c)}<iframe src="${esc(new URL(c.embed3d, document.baseURI).href)}" title="" tabindex="-1" aria-hidden="true" loading="lazy"></iframe>`;
      host.querySelector('iframe').addEventListener('load', () => { host.classList.add('belt3d-ready'); fallback?.classList.add('belt3d-hidden'); }, { once: true });
      if (c.coverPlain) {
        host.classList.add('cover-3d--plain');
        const fr = host.querySelector('iframe'), el = into.closest('a') || into, say = (on) => fr.contentWindow?.postMessage({ type: 'cover:hover', on }, location.origin);
        el.addEventListener('pointerenter', () => say(true)); el.addEventListener('pointerleave', () => say(false));
      } else turnable(host, host.querySelector('iframe'));
    }).catch(() => host.remove());
    return;
  }
  Promise.all([import('./product-3d.js?v=20261026b'), import('./belt-3d.js')]).then(([{ hud }, { mount }]) => {
    host.innerHTML = hud(c);
    mount(host, { model: new URL(c.model3d, document.baseURI).href, mode: 'card', fallback });
  }).catch(() => host.remove());
}

export function createFloor(root, data, opts = {}) {
  const o = { mode: 'full', home: 'membership/', work: '', focus: null, hud: {}, ...opts };
  const preview = o.mode === 'preview';
  let W = data.world.w;
  let H = data.world.h;
  const AUTO = !!data.auto;
  let pieceFilter = 'all';
  const cam = { x: 0, y: 0, s: 1 };
  let raw = { ...cam };
  let vw = root.clientWidth || 1;
  let vh = root.clientHeight || 1;
  let rootRect = root.getBoundingClientRect();
  root.addEventListener('scroll', () => { if (root.scrollTop || root.scrollLeft) root.scrollTo(0, 0); });
  if (root.scrollTop || root.scrollLeft) root.scrollTo(0, 0);
  const listeners = new Set();
  const frames = [];
  const byKey = new Map();
  const clusters = new Map();
  let lodFull = null;
  let far = null;
  let selected = null;
  let drawerOpen = false;
  let view = 'canvas';
  let unlocked = !preview;
  let lastInput = 'pointer';
  let coverPointer = '';

  root.classList.add('floor', preview ? 'floor--preview' : 'floor--full');
  if (AUTO) root.classList.add('floor--pieces');
  const grid = make('div', 'floor-grid');
  grid.setAttribute('aria-hidden', 'true');
  const world = make('div', 'world');
  world.style.width = `${W}px`;
  world.style.height = `${H}px`;
  if (preview) world.setAttribute('aria-hidden', 'true');

  const { cover: CV, cell: CELL, gutter: G0, cols: COLS, head: HEAD } = data.layout;
  const GRID = data.layout.grid || G0 || DEFAULT_GRID;
  const G = GRID;
  const PAD = G / 2;
  root.style.setProperty('--floor-grid', `${GRID}px`);
  root.style.setProperty('--floor-grid-n', String(GRID));
  const CAPTION = data.layout.caption || 0;
  root.style.setProperty('--caption-h', `${CAPTION}px`);
  const coverOf = (c) => ({
    w: snapTo(c.coverW || CV.w, GRID),
    h: snapTo(c.coverH || CV.h, GRID) + CAPTION,
  });
  const motifOf = (c) => c.layoutMotif || 'grid';
  const snapCoord = (n) => snapTo(n, GRID);

  for (const c of data.concepts) {
    const dir = c.expand === 'left' ? -1 : 1;
    const kids = c.frames;
    const { w: cw, h: ch } = coverOf(c);
    const motif = motifOf(c);
    const bandW = Math.max(cw, 480);
    const bandH = ch;
    const band = { x: dir > 0 ? cw : -bandW, y: HEAD, w: bandW, h: bandH };

    const sec = make('section', 'cluster ticks');
    sec.dataset.id = c.id;
    sec.dataset.kind = c.kind;
    sec.dataset.dir = dir > 0 ? 'right' : 'left';
    sec.dataset.motif = motif;
    const nameId = `${c.id}-name${preview ? '-p' : ''}`;
    sec.setAttribute('aria-labelledby', nameId);
    const cx = snapCoord(c.x);
    const cy = snapCoord(c.y);
    c.x = cx; c.y = cy;
    Object.assign(sec.style, { left: `${cx}px`, top: `${cy}px`, width: `${cw}px`, height: `${HEAD + ch}px` });
    sec.innerHTML = `<h2 class="cluster-name sr-only" id="${nameId}">${esc(c.concept)}</h2>`;

    const artifacts = kids.filter((f) => f.kind !== 'plan');
    const bandEl = make('div', 'cluster-band');
    bandEl.setAttribute('aria-hidden', 'true');
    Object.assign(bandEl.style, { left: `${band.x}px`, top: `${band.y}px`, width: `${band.w}px`, height: `${band.h}px` });
    if (AUTO) bandEl.innerHTML = pieceCard(c);
    else bandEl.innerHTML = `
      <i class="band-rule"></i>
      <div class="band-sheet ticks">
        <article class="title-card title-card--${esc(motif)}" data-motif="${esc(motif)}">
          <p class="title-card-meta hud">
            <span class="chip chip--tag">${esc(c.tag)}</span>
            <span>${esc(data.kinds[c.kind])}</span>
            <span class="mute">${esc((c.date || '').split('·').pop().trim())}</span>
          </p>
          <h3 class="title-card-name" style="--chars:${Math.max(1, ...String(c.concept || '').split(/\s+/).map((word) => word.length))}">${esc(c.concept)}</h3>
          <p class="title-card-desc">${esc(c.description || c.blurb || '')}</p>
          <dl class="title-card-facts hud">
            <div><dt>Type</dt><dd>${esc(c.workType || data.kinds[c.kind])}</dd></div>
            <div><dt>When</dt><dd>${esc(c.date || '—')}</dd></div>
            <div><dt>Frames</dt><dd>${String(artifacts.length).padStart(2, '0')}</dd></div>
          </dl>
          <button type="button" class="btn title-card-open" data-open-stage data-floor-ui>${preview ? 'Explore →' : 'Open'}</button>
        </article>
      </div>`;

    const cl = { c, el: sec, dir, band, cw, ch, motif, cover: null, kids: [], bandEl, artifacts };
    clusters.set(c.id, cl);

    const tile = (f, key, x, y, w, h, extra) => {
      const plan = f.kind === 'plan';
      const fe = make(plan ? 'div' : 'a', `frame frame--${f.kind}${extra ? ` ${extra}` : ''}`);
      fe.dataset.key = key;
      Object.assign(fe.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
      if (plan) {
        fe.setAttribute('role', 'group');
        fe.setAttribute('aria-label', `${f.label}: Membership plans`);
      } else {
        fe.draggable = false;
        if (f.kind !== 'cover') fe.dataset.scan = c.tag;
      }
      if (preview) fe.tabIndex = -1;
      fe.innerHTML = `
        <div class="frame-body" data-scan-host>
          <div class="frame-poster" aria-hidden="true"></div>
          <div class="frame-full" aria-hidden="${plan ? 'false' : 'true'}"></div>
        </div>`;
      if (f.poster) fe.querySelector('.frame-poster').style.backgroundImage = `url("${f.poster}")`;
      const rec = {
        c, f, key, plan, el: fe,
        cover: f.kind === 'cover',
        body: fe.querySelector('.frame-body'),
        full: fe.querySelector('.frame-full'),
        x: c.x + x, y: c.y + y, w, h,
        mounted: false, vis: null, tiny: null,
      };
      if (plan) { rec.full.innerHTML = renderFrame(c, f, { home: o.home }); rec.mounted = true; }
      frames.push(rec);
      return rec;
    };

    const cov = tile({ id: 'cover', label: c.label, kind: 'cover', poster: c.poster, src: c.src }, c.id, 0, HEAD, cw, ch, `frame--motif-${motif}`);
    cov.el.insertAdjacentHTML('beforeend', `
      <div class="frame-caption" aria-hidden="true">
        <p class="frame-caption-text"><b>${esc(c.concept)}.</b> ${esc(c.description || c.blurb || '')}</p>
        <p class="frame-caption-meta hud">${AUTO ? `${c.handle ? `<a class="frame-caption-handle" href="${esc(c.handle.url)}" target="_blank" rel="noopener" data-world-link data-floor-ui>${esc(c.handle.text)}</a>` : `<span>${esc(c.tag)}</span>`}${c.staged ? '<span class="chip chip--staged">Staged</span>' : ''}` : `<span class="chip chip--tag">${esc(c.tag)}</span><span>${esc(data.kinds[c.kind])}</span>`}<span class="frame-caption-open" data-flap><span class="flap">Open</span><span class="arr">→</span></span></p>
      </div>`);
    if (AUTO && c.staged) sec.dataset.staged = '';
    cov.el.href = c.openPage && c.page ? new URL(c.page, document.baseURI).href : `${o.work}#${c.id}`;
    cov.el.setAttribute('aria-label', `${c.concept}: ${kindOf(c)}`);
    cov.el.setAttribute('aria-expanded', 'false');
    cl.cover = cov;
    sec.append(cov.el, bandEl);
    if (c.model3d || c.embed3d) mountCover3d(cov.body, c, cov.body.querySelector('.frame-poster'));
    else if (c.coverHud) import('./product-3d.js?v=20261026b').then(({ hud }) => {
      const h = make('div', 'cover-3d cover-3d--photo belt3d-ready'); h.innerHTML = hud(c); cov.body.append(h);
    }).catch(() => {});
    const coverMedia = resolveMedia(c, true);
    if (coverMedia.length) {
      cov.el.classList.add('has-media');
      const slot = document.createElement('div');
      slot.className = 'cover-media-slot';
      slot.setAttribute('role', 'group');
      slot.setAttribute('aria-label', 'Cover media');
      cov.body.append(slot);
      cl.carousel = mountCarousel(slot, coverMedia, { reduced: reduced() });
      cov.mounted = true;
    }

    kids.forEach((f) => {
      const r = tile(f, `${c.id}/${f.id}`, 0, HEAD, CELL.w, CELL.h, 'frame--kid');
      r.el.hidden = true;
      r.el.inert = true;
      if (!r.plan) {
        r.el.href = `${o.work}#${r.key}`;
        r.el.setAttribute('aria-label', `${f.label}, ${c.concept}. ${kindOf(c)}.`);
      }
      byKey.set(r.key, r);
      cl.kids.push(r);
    });

    wireReel(bandEl);
    bandEl.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (AUTO) { pieceCardClick(e, c.id); return; }
      if (preview && !c.openPage) {
        window.location.href = `${o.work}#${c.id}`;
        return;
      }
      if (c.openPage && c.page && preview) { window.location.href = new URL(c.page, document.baseURI).href; return; }
      openStage(c.id);
    });

    world.append(sec);
  }

  root.append(grid, world);

  function pieceCard(c) {
    const p = data.projects[c.project] || {};
    const sibs = (p.pieces || []).map((id) => data.concepts.find((x) => x.id === id)).filter(Boolean);
    return `
      <i class="band-rule"></i>
      <div class="band-sheet ticks">
        <article class="title-card piece-card">
          <p class="title-card-meta hud"><span class="piece-card-name">${esc(p.title)}</span>${c.staged ? '<span class="chip chip--staged">Staged</span>' : ''}</p>
          <h3 class="title-card-name" style="--chars:${Math.max(1, ...String(c.concept).split(/\s+/).map((w) => w.length))}">${esc(c.concept)}</h3>
          <p class="title-card-desc">${esc(c.cardLine || p.summary)}</p>
          ${c.highlights?.length ? `<div class="piece-reel" data-floor-ui role="group" aria-roledescription="carousel" aria-label="${esc(c.concept)}: highlights">
            <div class="piece-reel-track">${c.highlights.map((h, i, all) => {
              const vid = /\.(mp4|webm)(\?|$)/i.test(h.src), ar = (Number(h.w) || 4) / (Number(h.h) || 3);
              return `<button type="button" class="piece-slide" data-lb="${i}" data-fit="${ar >= 1.2 ? 'cover' : 'contain'}" aria-label="Enlarge ${vid ? 'video' : 'image'} ${i + 1} of ${all.length}">${vid
                ? `<video src="${esc(h.src)}" poster="${esc(h.poster || '')}" width="${h.w}" height="${h.h}" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video><span class="piece-slide-badge" aria-hidden="true">▶ Video</span>`
                : `<img src="${esc(h.src)}" width="${h.w}" height="${h.h}" alt="" loading="lazy" decoding="async">`}</button>`;
            }).join('')}</div>
            <div class="piece-reel-nav"><button type="button" data-reel="-1" aria-label="Previous">←</button><span class="piece-reel-count" data-reel-count aria-live="polite">1 / ${c.highlights.length}</span><button type="button" data-reel="1" aria-label="Next">→</button></div>
          </div>` : sibs.length > 1 ? `<div class="piece-thumbs" role="group" aria-label="More from ${esc(p.title)}">${sibs.map((x) => `
            <button type="button" class="piece-thumb" data-piece="${esc(x.id)}" aria-label="${esc(x.concept)}"${x.id === c.id ? ' aria-current="true"' : ''}><img src="${esc(x.thumb)}" alt="" loading="lazy" decoding="async"></button>`).join('')}
          </div>` : ''}
          <dl class="title-card-facts hud">
            <div><dt>Year</dt><dd>${esc(c.year || p.year || '—')}</dd></div>
            <div><dt>Role</dt><dd>${esc(p.role || '—')}</dd></div>
          </dl>
          ${c.loft ? `<div class="piece-ctas">
            <button type="button" class="btn title-card-open" data-open-stage data-jump="explore-${esc(c.loft)}" data-floor-ui>Explore 3D <span aria-hidden="true">↗</span></button>
            <button type="button" class="btn btn--ghost" data-open-stage data-jump="snapshot" data-floor-ui>Case study <span aria-hidden="true">→</span></button>
            ${p.journal ? `<a class="btn btn--ghost" href="${esc(new URL(p.journal, document.baseURI).href)}" data-world-link data-floor-ui>Story <span aria-hidden="true">→</span></a>` : ''}
          </div>` : `<button type="button" class="btn title-card-open" data-open-stage data-floor-ui>View full project <span aria-hidden="true">→</span></button>`}
        </article>
      </div>`;
  }
  function lightboxItems(c) {
    return (c.highlights || []).map((h) => {
      const vid = /\.(mp4|webm)(\?|$)/i.test(h.src);
      return { type: vid ? 'video' : 'image', thumb: h.poster || h.src, src: h.src, full: vid ? h.src : (h.full || fullOf(h.src)), poster: h.poster || '', w: h.w, h: h.h };
    });
  }
  function pieceCardClick(e, id) {
    const r = e.target.closest('[data-reel]');
    if (r) { reelStep(r); return; }
    const lb = e.target.closest('[data-lb]');
    if (lb) {
      const c = data.concepts.find((x) => x.id === id), track = lb.closest('.piece-reel-track');
      if (!c) return;
      openLightbox({
        items: lightboxItems(c), index: Number(lb.dataset.lb) || 0, title: c.concept, opener: lb, phone: isPhoneClass() || saveData(),
        onClose: (i) => { if (track && document.contains(track) && reelIndex(track) !== i) reelGo(track, i, false); },
      });
      return;
    }
    const t = e.target.closest('[data-piece]');
    if (t) { if (t.dataset.piece !== id) go(`#${t.dataset.piece}`); return; }
    const b = e.target.closest('[data-open-stage]');
    if (b) { stageJump = b.dataset.jump || ''; openStage(id); }
  }
  let stageJump = '';
  const pieceOn = (c) => pieceFilter === 'all' || c.types.includes(pieceFilter);
  function layoutPieces(animate = false) {
    const L = data.layout;
    const on = data.concepts.filter(pieceOn);
    const n = Math.max(1, on.length);
    const cols = isSheet() ? Math.min(2, n) : L.across ? Math.min(n, L.across) : clamp(Math.round(Math.sqrt(n * 1.6)), 1, 12);
    layoutPieces.phone = isSheet();
    const M = snapCoord(L.margin || 96), GAP = snapCoord(L.gap || 48);
    const heights = Array(cols).fill(M);
    for (const c of data.concepts) {
      const cl = clusters.get(c.id);
      const show = pieceOn(c);
      cl.el.classList.toggle('is-filtered', !show);
      cl.cover.hidden = !show;
      if (!show) continue;
      const k = heights.indexOf(Math.min(...heights));
      c.x = snapCoord(M + k * (cl.cw + GAP));
      c.y = snapCoord(heights[k]);
      heights[k] += cl.ch + GAP;
      cl.dir = 1;
      cl.el.dataset.dir = cl.dir > 0 ? 'right' : 'left';
      cl.el.style.left = `${c.x}px`;
      cl.el.style.top = `${c.y}px`;
      cl.cover.x = c.x; cl.cover.y = c.y + HEAD;
      setBand(cl);
    }
    W = M * 2 + cols * (L.col || CV.w) + (cols - 1) * GAP;
    H = Math.max(...heights) - GAP + M;
    world.style.width = `${W}px`;
    world.style.height = `${H}px`;
    if (animate && !reduced()) {
      world.classList.add('is-relayout');
      clearTimeout(layoutPieces.t);
      layoutPieces.t = setTimeout(() => world.classList.remove('is-relayout'), 700);
    }
    schedule();
  }
  function setBand(cl) {
    const bw = snapCoord(Math.max(cl.cw * 1.2, data.layout.bandW || 576));
    const bh = Math.max(cl.ch, snapCoord(bw * 0.84));
    cl.band = { x: cl.dir > 0 ? cl.cw : -bw, y: HEAD, w: bw, h: bh };
    Object.assign(cl.bandEl.style, { left: `${cl.band.x}px`, top: `${cl.band.y}px`, width: `${cl.band.w}px`, height: `${cl.band.h}px` });
    cl.el.style.setProperty('--band-w', `${bw}px`); cl.el.style.setProperty('--band-xh', `${Math.max(0, bh - cl.ch)}px`);
  }
  const pSheet = AUTO && !preview ? make('aside', 'piece-sheet') : null;
  if (pSheet) {
    pSheet.setAttribute('data-floor-ui', '');
    pSheet.setAttribute('aria-label', 'Piece details');
    pSheet.hidden = true;
    document.body.append(pSheet);
    wireReel(pSheet);
    pSheet.addEventListener('click', (e) => {
      if (e.target.closest('[data-sheet-close]')) { collapse(true); return; }
      if (open) pieceCardClick(e, open);
    });
  }
  const sheetOn = () => !!(pSheet && open && !pSheet.hidden && isSheet());
  function showSheet(cl) {
    if (!pSheet) return;
    if (!cl || !isSheet()) { pSheet.classList.remove('is-open'); pSheet.hidden = true; document.documentElement.classList.remove('piece-sheet-open'); return; }
    pSheet.innerHTML = pieceCard(cl.c) + '<button type="button" class="piece-sheet-x" data-sheet-close aria-label="Close">×</button>';
    pSheet.hidden = false;
    pSheet.classList.remove('is-open');
    void pSheet.offsetWidth;
    pSheet.classList.add('is-open');
    document.documentElement.classList.add('piece-sheet-open');
  }
  function focusPiece(id, fly = true) {
    const cl = clusters.get(id);
    if (!cl) return;
    if (!pieceOn(cl.c)) filter('all', { fly: false });
    expand(id);
    scan(cl.cover.el);
    showSheet(cl);
    const target = isSheet() ? fitCam(conceptRect(cl.c), 12, 2) : titleFitCam(cl.c);
    flyTo(target, fly && !reduced() ? FLY_MS : 0);
  }

  const isSheet = () => window.matchMedia(PHONE_Q).matches;

  function insets() {
    const base = typeof o.insets === 'function' ? o.insets() : { t: 16, r: 16, b: 16, l: 16, ...o.insets };
    if (sheetOn()) base.b = Math.max(base.b, pSheet.offsetHeight + 12);
    if (drawerOpen && o.drawer) {
      if (isSheet()) base.b = Math.max(base.b, o.drawer.offsetHeight + 12);
      else base.r = Math.max(base.r, o.drawer.offsetWidth + 24);
    }
    return base;
  }

  function fitCam(r, pad = 48, maxS = 2) {
    const I = insets();
    const aw = Math.max(40, vw - I.l - I.r - pad * 2);
    const ah = Math.max(40, vh - I.t - I.b - pad * 2);
    const s = clamp(Math.min(aw / r.w, ah / r.h), MIN_S, maxS);
    const target = { s, x: I.l + pad + (aw - r.w * s) / 2 - r.x * s, y: I.t + pad + (ah - r.h * s) / 2 - r.y * s };
    return snapCam(target, { quantizeS: true });
  }

  const conceptRect = (c) => {
    const cl = clusters.get(c.id);
    const w = cl ? cl.cw : coverOf(c).w;
    const h = cl ? cl.ch : coverOf(c).h;
    return { x: c.x - GRID, y: c.y - GRID, w: w + GRID * 2, h: HEAD + h + GRID * 2 };
  };
  function openRect(c) {
    if (AUTO && isSheet()) return conceptRect(c);
    const { band } = clusters.get(c.id);
    return boundsOf([conceptRect(c), { x: c.x + band.x - GRID, y: c.y + band.y - 8, w: band.w + GRID * 2, h: band.h + 32 }]);
  }
  function boundsOf(list) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of list) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  const allRect = () => boundsOf((AUTO ? data.concepts.filter(pieceOn) : data.concepts).map(conceptRect));

  function clampCam(c) {
    const s = clamp(c.s, MIN_S, MAX_S);
    const cx = clamp((vw / 2 - c.x) / s, 0, W);
    const cy = clamp((vh / 2 - c.y) / s, 0, H);
    return { s, x: vw / 2 - cx * s, y: vh / 2 - cy * s };
  }

  function rubberize(c) {
    const s = clamp(c.s, MIN_S, MAX_S);
    let cx = (vw / 2 - c.x) / s;
    let cy = (vh / 2 - c.y) / s;
    if (cx < 0) cx = -rubber(-cx * s, vw) / s; else if (cx > W) cx = W + rubber((cx - W) * s, vw) / s;
    if (cy < 0) cy = -rubber(-cy * s, vh) / s; else if (cy > H) cy = H + rubber((cy - H) * s, vh) / s;
    return { s, x: vw / 2 - cx * s, y: vh / 2 - cy * s };
  }

  let dirty = false;
  function schedule() {
    if (dirty) return;
    dirty = true;
    requestAnimationFrame(() => { dirty = false; apply(); });
  }

  function paintCam(c = cam) {
    const dpr = window.devicePixelRatio || 1;
    return {
      s: c.s,
      x: Math.round(c.x * dpr) / dpr,
      y: Math.round(c.y * dpr) / dpr,
    };
  }

  function quantizeScale(s) {
    const dpr = window.devicePixelRatio || 1;
    const pitchDev = Math.max(1, Math.round(GRID * s * dpr));
    return clamp(pitchDev / (GRID * dpr), MIN_S, MAX_S);
  }

  function snapCam(c, { quantizeS = false } = {}) {
    const s0 = c.s;
    const s = quantizeS ? quantizeScale(s0) : s0;
    const cx = (vw / 2 - c.x) / s0;
    const cy = (vh / 2 - c.y) / s0;
    return paintCam({ s, x: vw / 2 - cx * s, y: vh / 2 - cy * s });
  }

  function apply() {
    const p = paintCam(cam);
    world.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${p.s})`;
    world.style.setProperty('--inv', (1 / p.s).toFixed(4));

    let step = GRID * p.s;
    while (step < 14) step *= 4;
    const major = step * 5;
    grid.style.backgroundSize = `${step}px ${step}px, ${major}px ${major}px`;
    grid.style.backgroundPosition =
      `${modPos(p.x, step)}px ${modPos(p.y, step)}px, ${modPos(p.x, major)}px ${modPos(p.y, major)}px`;

    const nextFull = (lodFull === null ? cam.s >= LOD_DOWN : lodFull ? cam.s >= LOD_DOWN : cam.s >= LOD_UP)
      || (!!open && cam.s >= 0.5);
    if (nextFull !== lodFull) { lodFull = nextFull; world.classList.toggle('lod-poster', !lodFull); }
    const nextFar = cam.s < FAR;
    if (nextFar !== far) { far = nextFar; world.classList.toggle('lod-far', far); }

    for (const r of frames) {
      const sx = r.x * p.s + p.x;
      const sy = r.y * p.s + p.y;
      const sw = r.w * p.s;
      const sh = r.h * p.s;
      const vis = sx < vw + CULL && sy < vh + CULL && sx + sw > -CULL && sy + sh > -CULL;
      if (vis !== r.vis) {
        r.vis = vis;
        if (!r.plan) r.el.classList.toggle('is-off', !vis);
        if (AUTO && r.cover && r.c.video) clusters.get(r.c.id)?.carousel?.[vis && !r.hidden ? 'start' : 'stop']?.();
      }
      const tiny = Math.min(sw, sh) < HIT;
      if (tiny !== r.tiny) { r.tiny = tiny; r.el.classList.toggle('is-tiny', tiny); }
      if (vis && lodFull && !r.mounted) mount(r);
    }

    if (o.hud.zoom) o.hud.zoom.textContent = `${Math.round(cam.s * 100)}%`;
    listeners.forEach((fn) => fn(cam));
  }

  function mount(r) {
    r.mounted = true;
    if (r.cover) return;
    if (!r.f.src || r.el.hidden) return;
    shimmer(r.body, loadImage(r.f.src).then((img) => { img.alt = ''; r.full.append(img); }), 360);
  }

  let stageOpen = false;
  let stageId = null;
  let stageFocus = null;
  const panel = make('div', 'folio-panel');
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('data-floor-ui', '');
  panel.innerHTML = `
    <div class="folio-panel-sheet ticks">
      <button type="button" class="folio-panel-x" data-stage-close aria-label="Close portfolio item">×</button>
      <div class="folio-panel-scroll" data-stage-body tabindex="-1"></div>
      <i class="folio-panel-thumb" aria-hidden="true"></i>
    </div>`;
  const stageBody = panel.querySelector('[data-stage-body]');
  const sheet = panel.querySelector('.folio-panel-sheet');
  const stage = panel;

  function assetLink(c, f, focusKey, { i = 0, chrome = '', ratio = true, cls = '', no = '' } = {}) {
    const key = `${c.id}/${f.id}`;
    const ar = (f.w / f.h).toFixed(4);
    const shape = ar >= 1.6 ? 'wide' : ar >= 1.15 ? 'land' : ar >= 0.9 ? 'square' : ar >= 0.7 ? 'portrait' : 'tall';
    const art = isArt(f.src) ? artMarkup(f.src) : (isStill(f.src) ? `<img class="concept-still" src="${esc(f.src)}" alt="">` : '');
    const view = `<span class="folio-asset-view"${ratio ? ` style="aspect-ratio:${f.w} / ${f.h}"` : ''}>${art}</span>`;
    return `
      <a class="folio-asset fa-shape--${shape}${f.w >= 560 ? ' fa-lg' : ''}${art ? ' has-art' : ''}${cls ? ` ${cls}` : ''}${focusKey === key ? ' is-focus' : ''}" href="#${esc(key)}" data-asset-key="${esc(key)}" style="--ar:${ar};--w:${f.w};--i:${i}">
        <span class="folio-asset-thumb" aria-hidden="true">${chrome}${view}</span>
        <span class="folio-asset-label hud">${esc(f.label)}${no ? `<span class="fa-swatch-no">${no}</span>` : ''}</span>
        <span class="folio-asset-note">${esc(f.note || '')}</span>
      </a>`;
  }

  function assetsMarkup(c, arts, focusKey, motif) {
    const link = (f, i, extra) => assetLink(c, f, focusKey, { i, ...extra });
    const all = (extra) => arts.map((f, i) => link(f, i, extra)).join('');
    const [first, ...rest] = arts;
    switch (motif) {
      case 'swatch-grid':
        return `<div class="fa-swatch">${arts.map((f, i) => link(f, i, { no: String(i + 1).padStart(2, '0') })).join('')}</div>`;
      case 'browser-stack':
        return `<div class="fa-browser">${arts.map((f, i) => link(f, i, f.kind === 'mobile' ? { cls: 'fa-phone' }
          : { chrome: '<span class="fa-chrome"><i></i><i></i><i></i></span>' })).join('')}</div>`;
      case 'deck-spread':
        return `<div class="fa-spread" role="list">${arts.map((f, i) => `<div role="listitem" class="fa-spread-slot">${link(f, i)}</div>`).join('')}</div>`;
      case 'deck-stack':
        return `<div class="fa-stack">${all()}</div>`;
      case 'doc-rail':
        return first ? `<div class="fa-rail"><div class="fa-rail-main">${link(first, 0, { cls: 'fa-doc' })}</div><div class="fa-rail-side">${rest.map((f, i) => link(f, i + 1)).join('')}</div></div>` : '';
      case 'poster-hero':
        return first ? `<div class="fa-poster"><div class="fa-poster-hero">${link(first, 0, { cls: 'fa-hero' })}</div><div class="fa-poster-row">${rest.map((f, i) => link(f, i + 1)).join('')}</div></div>` : '';
      case 'social-mosaic':
        return `<div class="fa-mosaic">${all()}</div>`;
      case 'kit-shelf': {
        const rows = Math.max(1, Math.ceil(arts.length / 3));
        const per = Math.ceil(arts.length / rows);
        const shelves = [];
        for (let r = 0; r < rows; r++) shelves.push(arts.slice(r * per, r * per + per));
        return `<div class="fa-shelves">${shelves.map((row, r) => `
          <div class="fa-shelf">
            <div class="fa-shelf-items">${row.map((f, j) => link(f, r * per + j)).join('')}</div>
            <p class="fa-shelf-no hud" aria-hidden="true">Shelf ${String(r + 1).padStart(2, '0')}</p>
          </div>`).join('')}</div>`;
      }
      default:
        return `<div class="folio-stage-grid">${all()}</div>`;
    }
  }

  function coverHero(c) {
    const media = resolveMedia(c);
    if (!media.length) return '';
    const art = media.every((m) => isArt(m.src));
    const ar = ((c.coverW || CV.w) / (c.coverH || CV.h)).toFixed(4);
    return `<div class="folio-stage-cover-media${art ? ' is-art' : ''}" data-stage-carousel${art ? ` style="--ar:${ar}"` : ''}></div>`;
  }

  function productMarkup(c, focusKey) {
    const p = c.product;
    const arts = c.frames.filter((f) => f.kind !== 'plan');
    return `
      <header class="folio-stage-top folio-product-top">
        <div class="folio-product-copy">
          <p class="folio-stage-meta hud">
            <span>${esc(c.label.split(' / ')[0])}</span>
            <span class="chip chip--tag">${esc(c.tag)}</span>
            <span>${esc(data.kinds[c.kind])}</span>
          </p>
          <h2 class="folio-stage-title" id="folio-stage-title">${esc(c.concept)}</h2>
          <p class="folio-stage-member">${esc(c.lede || c.member)}</p>
          ${c.page ? `<a class="btn btn--sm folio-product-page" href="${esc(new URL(c.page, document.baseURI).href)}">${esc(c.pageLabel || 'Open the full page')} <span aria-hidden="true">→</span></a>` : ''}
        </div>
        <div class="folio-product-stage" data-product-stage="${esc(c.id)}" aria-hidden="true"></div>
      </header>
      <div class="folio-product-rows">${(p.sections || []).map((r) => `
        <section class="folio-product-row"><h3 class="hud">${esc(r.k)}</h3><p>${esc(r.v)}</p></section>`).join('')}
      </div>
      <dl class="folio-product-facts">${(p.facts || []).map(([k, v]) => `<div><dt class="hud">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <section class="folio-stage-assets" aria-label="Renders">
        <h3 class="hud">Renders <span class="mute">· ${String(arts.length).padStart(2, '0')}</span></h3>
        ${assetsMarkup(c, arts, focusKey, 'grid')}
      </section>
      ${p.suite?.length ? `<section class="folio-product-suite" aria-labelledby="suite-${esc(c.id)}">
        <header><h3 class="hud" id="suite-${esc(c.id)}">The suite</h3><p class="mute">Everything on the belt.</p></header>
        <div class="folio-product-track">${p.suite.map(([id, name, line]) => `
          <a class="folio-product-card" href="#${esc(id)}" data-suite="${esc(id)}">
            <img src="${esc((p.suitePath || '') + id)}.jpg" alt="" loading="lazy" width="960" height="600">
            <b>${esc(name)}</b><span class="hud">${esc(line)}</span>
          </a>`).join('')}
        </div>
      </section>` : ''}
    `;
  }

  function stageMarkup(c, focusKey, motif) {
    if (c.stageEmbed) { const jump = stageJump; stageJump = ''; return `<iframe class="folio-stage-embed" src="${esc(new URL(c.stageEmbed + (jump ? `#${jump}` : ''), document.baseURI).href)}" title="${c.group === '719' ? '719 Studios: Etherea, Terra and Solaris' : `${esc(c.concept)}: interactive 3D model and story`}" allow="fullscreen"></iframe>`; }
    if (c.product) return productMarkup(c, focusKey);
    const arts = c.frames.filter((f) => f.kind !== 'plan');
    return `
      <header class="folio-stage-top">
        <p class="folio-stage-meta hud">
          <span>${esc(c.id.toUpperCase())}</span>
          <span class="chip chip--tag">${esc(c.tag)}</span>
          <span>${esc(data.kinds[c.kind])}</span>
        </p>
        <h2 class="folio-stage-title" id="folio-stage-title">${esc(c.concept)}</h2>
        <p class="folio-stage-member">${esc(c.member)}</p>
        <dl class="folio-stage-facts hud">
          <div><dt>Type</dt><dd>${esc(c.workType || data.kinds[c.kind])}</dd></div>
          <div><dt>When</dt><dd>${esc(c.date || '—')}</dd></div>
        </dl>
      </header>
      <p class="folio-stage-desc">${esc(c.description || c.blurb || '')}</p>
      <blockquote class="folio-stage-ask">“${esc(c.asked)}”</blockquote>
      <section class="folio-stage-shipped" aria-label="Shipped">
        <h3 class="hud">Shipped</h3>
        <ul>${(c.shipped || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
      </section>
      ${c.moves?.length ? `<section class="folio-stage-moves" aria-label="How it came together">
        <h3 class="hud">How it came together</h3>
        <ol>${c.moves.map((m) => `<li><h4>${esc(m.k)}</h4><p>${esc(m.v)}</p></li>`).join('')}</ol>
      </section>` : ''}
      <section class="folio-stage-assets" aria-label="Assets">
        <h3 class="hud">Assets <span class="mute">· ${String(arts.length).padStart(2, '0')}${arts.every((f) => hasAsset(f.src)) ? '' : ' · placeholder'}</span></h3>
        ${coverHero(c)}
        ${assetsMarkup(c, arts, focusKey, motif)}
      </section>
    `;
  }

  let stageMotif = null;
  function setStageMotif(m) {
    if (stageMotif) panel.classList.remove(`folio-stage--${stageMotif}`);
    stageMotif = m;
    if (m) { panel.classList.add(`folio-stage--${m}`); panel.dataset.motif = m; }
    else delete panel.dataset.motif;
  }

  function diveCam(cl) {
    const p = panel.getBoundingClientRect();
    const aw = cl.cw, ah = cl.ch - CAPTION;
    const s = clamp(Math.max(p.width / aw, p.height / ah), MIN_S, MAX_S);
    const cx = p.left - rootRect.left + p.width / 2, cy = p.top - rootRect.top + p.height / 2;
    return { s, x: cx - (cl.c.x + aw / 2) * s, y: cy - (cl.c.y + HEAD + ah / 2) * s };
  }

  let morphing = null;
  function morph(cl, to, opening, done) {
    const running = morphing && { R: morphing.R, op: morphing.op };
    stopMotion();
    rootRect = root.getBoundingClientRect();
    const P = panel.getBoundingClientRect();
    const page = { x: P.left, y: P.top, w: P.width, h: P.height };
    const tileAt = (c) => ({
      x: rootRect.left + c.x + cl.c.x * c.s,
      y: rootRect.top + c.y + (cl.c.y + HEAD) * c.s,
      w: cl.cw * c.s,
      h: cl.ch * c.s,
    });
    const from = { ...cam };
    const target = clampCam(to);
    const R0 = running ? running.R : opening ? tileAt(from) : page;
    const R1 = opening ? page : tileAt(target);
    const op0 = running ? running.op : opening ? 0 : 1;
    const px = vw / 2, py = vh / 2;
    const fc = { x: (px - from.x) / from.s, y: (py - from.y) / from.s };
    const tc = { x: (px - target.x) / target.s, y: (py - target.y) / target.s };
    const l0 = Math.log(from.s), l1 = Math.log(target.s);
    const lerp = (a, b, e) => a + (b - a) * e;
    const cover = cl.cover.el;
    const clear = () => { cover.style.clipPath = ''; sheet.style.clipPath = ''; sheet.style.opacity = ''; };
    const state = { R: R0, op: op0, cancel: () => { morphing = null; if (!opening) done?.(); clear(); } };
    const frame = (e) => {
      cam.s = Math.exp(lerp(l0, l1, e));
      cam.x = px - lerp(fc.x, tc.x, e) * cam.s;
      cam.y = py - lerp(fc.y, tc.y, e) * cam.s;
      apply();
      const R = { x: lerp(R0.x, R1.x, e), y: lerp(R0.y, R1.y, e), w: lerp(R0.w, R1.w, e), h: lerp(R0.h, R1.h, e) };
      const T = tileAt(cam), k = 1 / cam.s;
      cover.style.clipPath = `inset(${(R.y - T.y) * k}px ${(T.x + T.w - R.x - R.w) * k}px ${(T.y + T.h - R.y - R.h) * k}px ${(R.x - T.x) * k}px)`;
      const z = (n) => Math.max(0, n);
      sheet.style.clipPath = `inset(${z(R.y - P.top)}px ${z(P.right - R.x - R.w)}px ${z(P.bottom - R.y - R.h)}px ${z(R.x - P.left)}px)`;
      const op = opening ? lerp(op0, 1, clamp((e - 0.6) / 0.4, 0, 1)) : op0 * clamp(1 - e / 0.4, 0, 1);
      sheet.style.opacity = op.toFixed(3);
      state.R = R; state.op = op;
    };
    morphing = state;
    frame(0);
    const t0 = performance.now();
    moving(true);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / DIVE_MS);
      frame(easeInOut(t));
      if (t < 1) { flyRaf = requestAnimationFrame(step); return; }
      flyRaf = 0;
      morphing = null;
      done?.();
      clear();
      setCam(target, { snap: true });
      settle();
    };
    flyRaf = requestAnimationFrame(step);
  }

  const thumb = panel.querySelector('.folio-panel-thumb');
  const THUMB_TOP = 64;
  const THUMB_BOTTOM = 12;
  let thumbTimer = 0;
  function syncThumb() {
    const { scrollTop, scrollHeight, clientHeight } = stageBody;
    thumb.hidden = scrollHeight <= clientHeight + 1;
    if (thumb.hidden) return;
    const track = clientHeight - THUMB_TOP - THUMB_BOTTOM;
    const h = Math.max(24, (clientHeight / scrollHeight) * track);
    const y = THUMB_TOP + (scrollTop / (scrollHeight - clientHeight)) * (track - h);
    thumb.style.height = `${h.toFixed(1)}px`;
    thumb.style.transform = `translateY(${y.toFixed(1)}px)`;
    thumb.classList.add('is-on');
    clearTimeout(thumbTimer);
    thumbTimer = setTimeout(() => thumb.classList.remove('is-on'), 900);
  }
  stageBody.addEventListener('scroll', syncThumb, { passive: true });

  function diveToPage(cl) {
    const url = new URL(cl.c.page, document.baseURI).href;
    if (reduced()) { window.location.href = url; return; }
    stopMotion();
    rootRect = root.getBoundingClientRect();
    const back = { ...cam };
    world.classList.add('has-solo');
    clusters.forEach((other) => {
      other.el.classList.toggle('is-exiting', other !== cl);
      other.el.classList.toggle('is-solo', other === cl);
      other.el.classList.remove('is-hot');
    });
    const aw = cl.cw, ah = cl.ch - CAPTION;
    const s1 = Math.min(MAX_S, Math.max(vw / aw, vh / ah));
    const from = { ...cam }, px = vw / 2, py = vh / 2;
    const fc = { x: (px - from.x) / from.s, y: (py - from.y) / from.s };
    const tc = { x: cl.c.x + aw / 2, y: cl.c.y + HEAD + ah / 2 };
    const l0 = Math.log(from.s), l1 = Math.log(s1), t0 = performance.now();
    moving(true);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / DIVE_MS), e = easeInOut(t);
      cam.s = Math.exp(l0 + (l1 - l0) * e);
      cam.x = px - (fc.x + (tc.x - fc.x) * e) * cam.s;
      cam.y = py - (fc.y + (tc.y - fc.y) * e) * cam.s;
      apply();
      if (t < 1) { flyRaf = requestAnimationFrame(step); return; }
      flyRaf = 0;
      window.location.href = url;
    };
    flyRaf = requestAnimationFrame(step);
    window.addEventListener('pageshow', (ev) => {
      if (!ev.persisted) return;
      world.classList.remove('has-solo');
      clusters.forEach((other) => other.el.classList.remove('is-exiting', 'is-solo'));
      setCam(back, { snap: true }); settle();
    }, { once: true });
  }

  function openStage(id, focusKey = null, { hash = true } = {}) {
    const cl = clusters.get(id);
    if (!cl || preview) return;
    if (cl.c.openPage && cl.c.page) { diveToPage(cl); return; }
    const was = stageOpen && stageId && stageId !== id ? clusters.get(stageId) : null;
    if (was && cl.c.group && was.c.group === cl.c.group) {
      was.el.classList.remove('is-open', 'is-picked', 'is-solo', 'is-solo-open'); was.el.classList.add('is-exiting');
      was.cover.el.classList.remove('is-under-solo'); was.cover.el.setAttribute('aria-expanded', 'false');
      cl.el.classList.remove('is-exiting'); cl.el.classList.add('is-open', 'is-solo', 'is-solo-open');
      cl.cover.el.classList.add('is-under-solo'); cl.cover.el.setAttribute('aria-expanded', 'true');
      open = id; stageId = id;
      try { stageBody.querySelector('.folio-stage-embed')?.contentWindow?.postMessage({ type: 'studio:show', id }, location.origin); } catch (e) {}
      if (hash && location.hash !== `#${id}`) history.pushState(null, '', `#${id}`);
      if (o.hud.live) o.hud.live.textContent = `Showing ${cl.c.concept}.`;
      return;
    }
    cl.el.dispatchEvent(new CustomEvent('floor:open', { bubbles: true, detail: { id } }));
    expand(id);
    stopMotion();
    rootRect = root.getBoundingClientRect();

    world.classList.add('has-solo');
    document.documentElement.classList.add('solo-open');
    clusters.forEach((other, oid) => {
      const solo = oid === id;
      other.el.classList.toggle('is-exiting', !solo);
      other.el.classList.toggle('is-solo', solo);
      other.el.classList.toggle('is-solo-open', solo);
      other.el.classList.remove('is-hot');
    });
    cl.bandEl?.setAttribute('aria-hidden', 'true');

    stageId = id;
    stageFocus = focusKey;
    setStageMotif(cl.motif);
    panel.classList.toggle('folio-panel--embed', !!cl.c.stageEmbed);
    if (panel.parentElement !== root) root.append(panel);
    stageBody.innerHTML = stageMarkup(cl.c, focusKey, cl.motif);
    hydrateArt(stageBody);
    const stageHost = stageBody.querySelector('[data-stage-carousel]');
    if (stageHost) {
      cl.stageCarousel?.destroy?.();
      cl.stageCarousel = mountCarousel(stageHost, resolveMedia(cl.c), { reduced: reduced(), sizes: '100vw' });
    }
    panel.setAttribute('aria-labelledby', 'folio-stage-title');
    panel.hidden = false;
    thumb.hidden = true;
    const hideCover = () => cl.cover.el.classList.add('is-under-solo');
    if (quick()) hideCover();
    else morph(cl, diveCam(cl), true, hideCover);
    void panel.offsetWidth;
    panel.classList.add('is-open');
    setTimeout(() => {
      if (!stageOpen || stageId !== id) return;
      syncThumb();
      try { stageBody.querySelector('.folio-stage-embed')?.contentWindow?.dispatchEvent(new Event('resize')); } catch (e) {}
    }, DIVE_MS + 200);
    stageOpen = true;
    showSheet(null);
    if (hash) {
      const h = AUTO ? `#${id}/project` : focusKey ? `#${focusKey}` : `#${id}`;
      if (location.hash !== h) history.pushState(null, '', h);
    }
    if (o.hud.live) o.hud.live.textContent = `Opened ${cl.c.concept} on the canvas.`;
    stageBody.scrollTo(0, 0);
    const focusEl = focusKey && stageBody.querySelector('[data-asset-key="' + focusKey.replace(/"/g, '') + '"]');
    (panel.querySelector('[data-stage-close]') || stageBody).focus?.({ preventScroll: true });
    if (focusEl) focusEl.setAttribute('aria-current', 'true');
  }

  function closeStage(user = true) {
    if (!stageOpen) return;
    stageOpen = false;
    const id = stageId;
    const cl = id ? clusters.get(id) : null;
    const mid = AUTO && cl && open === id;
    const home = mid ? (isSheet() ? fitCam(conceptRect(cl.c), 12, 2) : titleFitCam(cl.c)) : savedCam;
    if (!mid) savedCam = null;
    panel.classList.remove('is-open');
    world.classList.remove('has-solo');
    document.documentElement.classList.remove('solo-open');
    clusters.forEach((other) => {
      other.el.classList.remove('is-exiting', 'is-solo', 'is-solo-open');
      other.cover.el.classList.remove('is-under-solo');
    });
    if (cl && open === id) cl.bandEl?.removeAttribute('aria-hidden');
    if (id) clusters.get(id)?.stageCarousel?.destroy?.();
    if (id && clusters.get(id)) clusters.get(id).stageCarousel = null;
    stageId = null;
    stageFocus = null;
    const hidePanel = () => {
      if (stageOpen) return;
      panel.hidden = true;
      setStageMotif(null);
      if (panel.parentElement) panel.remove();
    };
    if (cl && !quick()) morph(cl, home || cam, false, hidePanel);
    else { hidePanel(); if (home) setCam(home); }
    if (mid) {
      setTimeout(() => { if (!stageOpen && open === id) showSheet(cl); }, quick() ? 0 : DIVE_MS);
      if (user && location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
      return;
    }
    if (user && id) collapse(true);
  }

  let stageOver = false;
  const quick = () => reduced() || stageOver;
  function openStageOver(id, jump = '') {
    const cl = clusters.get(id);
    if (!cl || stageOver || view === 'canvas') return false;
    if (cl.c.openPage && cl.c.page) { location.href = new URL(cl.c.page, document.baseURI).href; return true; }
    stageOver = true;
    stageJump = jump || '';
    root.hidden = false;
    root.classList.add('floor--over');
    document.documentElement.classList.add('stage-over');
    resize();
    const before = location.hash;
    openStage(id, null, { hash: true });
    if (location.hash !== before) history.replaceState({ fxStage: 1 }, '', location.href);
    for (const t of [500, 1400, 2800]) setTimeout(() => { if (stageOver && document.activeElement?.tagName === 'IFRAME') document.querySelector('.folio-panel-x')?.focus({ preventScroll: true }); }, t);
    return true;
  }
  const closeStageUser = () => (stageOver ? closeStageOver(true) : closeStage(true));
  function closeStageOver(user = false) {
    if (!stageOver) return;
    if (user && history.state?.fxStage) { history.back(); return; }
    const id = stageId || open;
    if (stageOpen) closeStage(false);
    collapse(false, { restore: false });
    savedCam = null;
    stageOver = false;
    root.classList.remove('floor--over');
    document.documentElement.classList.remove('stage-over');
    if (view !== 'canvas') root.hidden = true;
    if (user && id && /\/project$/.test(location.hash)) history.replaceState(history.state, '', `#${id}`);
    o.onStageOver?.(false, id);
  }

  panel.addEventListener('click', (e) => {
    if (e.target.closest('[data-stage-close]')) { if (stageOver) closeStageOver(true); else closeStage(true); return; }
    const asset = e.target.closest('[data-asset-key]');
    if (asset) {
      e.preventDefault();
      stageBody.querySelectorAll('.folio-asset').forEach((n) => n.classList.toggle('is-focus', n === asset));
      const key = asset.dataset.assetKey;
      stageFocus = key;
      if (location.hash !== `#${key}`) history.pushState(null, '', `#${key}`);
    }
  });

  let open = null;
  let savedCam = null;

  const titleFitCam = (c) => fitCam(openRect(c), 56, 2.2);

  function expand(id) {
    const cl = clusters.get(id);
    if (!cl) return;
    if (open !== id) {
      if (open) collapse(false, { restore: false });
      if (!savedCam) savedCam = { x: cam.x, y: cam.y, s: cam.s };
      open = id;
      cl.el.classList.add(AUTO && isSheet() ? 'is-picked' : 'is-open');
      world.classList.add('has-open');
      cl.cover.el.setAttribute('aria-expanded', 'true');
      cl.bandEl?.removeAttribute('aria-hidden');
      if (o.hud.live) o.hud.live.textContent = `${cl.c.concept}: title card.`;
      schedule();
    }
  }

  function collapse(user = false, { restore = true } = {}) {
    if (!open) return;
    const cl = clusters.get(open);
    if (stageOpen) closeStage(false);
    if (selected && selected.c.id === open) closeDrawer(false);
    open = null;
    showSheet(null);
    cl.el.classList.remove('is-open', 'is-picked');
    clusters.forEach((o2) => o2.el.classList.remove('is-picked'));
    world.classList.remove('has-open');
    cl.cover.el.setAttribute('aria-expanded', 'false');
    cl.bandEl?.setAttribute('aria-hidden', 'true');
    const prior = savedCam;
    if (restore) savedCam = null;
    if (user) {
      if (!preview && location.hash.replace(/^#/, '').split('/')[0] === cl.c.id) history.replaceState(null, '', location.pathname + location.search);
      if (o.hud.live) o.hud.live.textContent = `${cl.c.concept} closed.`;
      if (lastInput === 'key') cl.cover.el.focus({ preventScroll: true });
    }
    schedule();
    if (restore && prior) flyTo(prior);
  }

  let flyRaf = 0;
  let inertiaRaf = 0;
  let movingTimer = 0;

  function moving(on) {
    clearTimeout(movingTimer);
    if (on) world.classList.add('is-moving');
    else movingTimer = setTimeout(() => world.classList.remove('is-moving'), 140);
  }

  function stopMotion() {
    cancelAnimationFrame(flyRaf);
    cancelAnimationFrame(inertiaRaf);
    flyRaf = inertiaRaf = 0;
    morphing?.cancel();
  }

  function setCam(c, { snap = false } = {}) {
    Object.assign(cam, snap ? snapCam(c, { quantizeS: true }) : c);
    raw = { ...cam };
    schedule();
  }

  function flyTo(target, ms = FLY_MS) {
    stopMotion();
    target = clampCam(target);
    if (reduced() || ms === 0) { setCam(target); settle(); return; }
    const from = { ...cam };
    const px = vw / 2, py = vh / 2;
    const fc = { x: (px - from.x) / from.s, y: (py - from.y) / from.s };
    const tc = { x: (px - target.x) / target.s, y: (py - target.y) / target.s };
    const l0 = Math.log(from.s), l1 = Math.log(target.s);
    const t0 = performance.now();
    moving(true);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      const e = easeOut(t);
      const s = Math.exp(l0 + (l1 - l0) * e);
      cam.s = s;
      cam.x = px - (fc.x + (tc.x - fc.x) * e) * s;
      cam.y = py - (fc.y + (tc.y - fc.y) * e) * s;
      apply();
      if (t < 1) flyRaf = requestAnimationFrame(step);
      else { flyRaf = 0; setCam(target, { snap: true }); settle(); }
    };
    flyRaf = requestAnimationFrame(step);
  }

  function inertia(vx, vy) {
    let last = performance.now();
    moving(true);
    const step = (now) => {
      const dt = Math.min(32, now - last);
      last = now;
      cam.x += vx * dt;
      cam.y += vy * dt;
      const decay = Math.pow(0.94, dt / 16);
      vx *= decay;
      vy *= decay;
      const hard = clampCam(cam);
      const hit = Math.abs(hard.x - cam.x) > 0.5 || Math.abs(hard.y - cam.y) > 0.5;
      if (hit) { Object.assign(cam, hard); vx = vy = 0; }
      apply();
      if (Math.hypot(vx, vy) > 0.015) inertiaRaf = requestAnimationFrame(step);
      else { inertiaRaf = 0; raw = { ...cam }; settle(); }
    };
    inertiaRaf = requestAnimationFrame(step);
  }

  let lastSpoken = -1;
  let speakTimer = 0;
  function settle() {
    moving(false);
    Object.assign(cam, snapCam(clampCam(cam), { quantizeS: true }));
    raw = { ...cam };
    schedule();
    clearTimeout(speakTimer);
    speakTimer = setTimeout(() => {
      const pct = Math.round(cam.s * 100);
      if (o.hud.live && pct !== lastSpoken && !drawerOpen) {
        lastSpoken = pct;
        o.hud.live.textContent = `Zoom ${pct} percent`;
      }
    }, 500);
  }

  function zoomAt(px, py, k, ms = 0) {
    const s = clamp(cam.s * k, MIN_S, MAX_S);
    const target = { s, x: px - (px - cam.x) * (s / cam.s), y: py - (py - cam.y) * (s / cam.s) };
    if (ms) flyTo(target, ms);
    else { setCam(clampCam(target)); moving(true); settle(); }
  }

  function zoomBy(k) {
    const I = insets();
    zoomAt(I.l + (vw - I.l - I.r) / 2, I.t + (vh - I.t - I.b) / 2, k, 240);
  }

  const fitAll = (fly = true) => flyTo(fitCam(allRect(), 40, 1), fly ? FLY_MS : 0);
  const itemCam = (id) => fitCam(conceptRect(clusters.get(id).c), 24, 1);
  const startCam = () => {
    const id = AUTO ? (data.concepts.find(pieceOn) || data.concepts[0]).id : clusters.has(data.layout.start) ? data.layout.start : clusters.keys().next().value;
    const c = clusters.get(id).c;
    const I = insets();
    const frac = AUTO ? (vw >= 900 ? 0.2 : vw >= 600 ? 0.3 : 0.44) : vw >= 900 ? 0.27 : vw >= 600 ? 0.42 : 0.78;
    let s = clamp((vw * frac) / coverOf(c).w, MIN_S, 1);
    if (AUTO && vw < 600) s = clamp((vw - I.l - I.r) / allRect().w, MIN_S, 1);
    const all = allRect(), aw = vw - I.l - I.r, ah = vh - I.t - I.b;
    if (all.w * s <= aw) {
      const y = all.h * s <= ah ? I.t + (ah - all.h * s) / 2 - all.y * s : I.t + 24 - c.y * s;
      return snapCam({ s, x: I.l + (aw - all.w * s) / 2 - all.x * s, y }, { quantizeS: true });
    }
    const x = vw >= 600 ? I.l + 32 - (c.x - GRID * 2) * s : (vw - coverOf(c).w * s) / 2 - c.x * s;
    return snapCam({ s, x, y: I.t + 24 - c.y * s }, { quantizeS: true });
  };
  function fitConcept(id, fly = true) {
    const cl = clusters.get(id);
    if (!cl) return;
    const target = open === id ? titleFitCam(cl.c) : fitCam(conceptRect(cl.c), 56, 2.2);
    flyTo(target, fly ? FLY_MS : 0);
  }

  const pts = new Map();
  let drag = null;
  let pinch = null;
  let suppress = false;
  let lastTap = { t: 0, x: 0, y: 0 };

  const local = (e) => ({ x: e.clientX - rootRect.left, y: e.clientY - rootRect.top });

  function pinchState() {
    const [a, b] = [...pts.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, m: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  }

  root.addEventListener('pointerdown', (e) => {
    if (!unlocked || view !== 'canvas') return;
    if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return;
    if (e.target.closest('[data-floor-ui]')) return;
    stopMotion();
    rootRect = root.getBoundingClientRect();
    suppress = false;
    const p = local(e);
    pts.set(e.pointerId, p);
    raw = { ...cam };
    if (pts.size === 1) {
      drag = { id: e.pointerId, moved: false, sx: p.x, sy: p.y, type: e.pointerType, samples: [{ t: e.timeStamp, x: p.x, y: p.y }] };
    } else if (pts.size === 2) {
      pinch = pinchState();
      for (const id of pts.keys()) { try { root.setPointerCapture(id); } catch (_) {   } }
      if (drag) drag.moved = true;
      moving(true);
    }
  });

  root.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId) || stageOpen) return;
    const p = local(e);
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, p);

    if (pts.size >= 2 && pinch) {
      const now = pinchState();
      const k = now.d / pinch.d;
      const s = clamp(raw.s * k, MIN_S, MAX_S);
      raw.x = now.m.x - (pinch.m.x - raw.x) * (s / raw.s);
      raw.y = now.m.y - (pinch.m.y - raw.y) * (s / raw.s);
      raw.s = s;
      pinch = now;
      Object.assign(cam, rubberize(raw));
      schedule();
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.moved) {
      if (Math.hypot(p.x - drag.sx, p.y - drag.sy) < (drag.type === 'mouse' ? 4 : 8)) return;
      drag.moved = true;
      try { root.setPointerCapture(e.pointerId); } catch (_) {   }
      root.classList.add('is-panning');
      moving(true);
    }
    raw.x += p.x - prev.x;
    raw.y += p.y - prev.y;
    Object.assign(cam, rubberize(raw));
    drag.samples.push({ t: e.timeStamp, x: p.x, y: p.y });
    while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 100) drag.samples.shift();
    schedule();
  });

  function release(withInertia, samples, t) {
    root.classList.remove('is-panning');
    const hard = clampCam(cam);
    if (Math.abs(hard.x - cam.x) > 0.5 || Math.abs(hard.y - cam.y) > 0.5 || Math.abs(hard.s - cam.s) > 0.001) {
      flyTo(hard, 320);
      return;
    }
    raw = { ...cam };
    if (withInertia && !reduced() && samples && samples.length > 1 && t - samples[samples.length - 1].t < 60) {
      const a = samples[0];
      const b = samples[samples.length - 1];
      const dt = Math.max(1, b.t - a.t);
      const vx = (b.x - a.x) / dt;
      const vy = (b.y - a.y) / dt;
      if (Math.hypot(vx, vy) > 0.08) { inertia(vx, vy); return; }
    }
    settle();
  }

  function endPointer(e) {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pinch) {
      if (pts.size === 1) {
        const [id, p] = [...pts.entries()][0];
        drag = { id, moved: true, sx: p.x, sy: p.y, type: 'touch', samples: [] };
        pinch = null;
        raw = { ...cam };
      } else if (pts.size === 0) {
        pinch = null;
        drag = null;
        suppress = true;
        release(false);
      }
      return;
    }
    if (drag && drag.id === e.pointerId) {
      const d = drag;
      drag = null;
      if (d.moved) { suppress = true; release(e.type === 'pointerup', d.samples, e.timeStamp); return; }
      if (!preview && open && e.type === 'pointerup' && !e.target.closest('.cluster, [data-floor-ui]')) {
        if (stageOpen) closeStageUser();
        else collapse(true);
      }
      if (d.type !== 'mouse' && !e.target.closest('.frame')) {
        const p = local(e);
        const now = e.timeStamp;
        if (now - lastTap.t < 320 && Math.hypot(p.x - lastTap.x, p.y - lastTap.y) < 24) { zoomAt(p.x, p.y, 2, 240); lastTap.t = 0; }
        else lastTap = { t: now, x: p.x, y: p.y };
      }
    }
  }
  root.addEventListener('pointerup', endPointer);
  root.addEventListener('pointercancel', endPointer);

  root.addEventListener('click', (e) => {
    if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; }
  }, true);

  root.addEventListener('dblclick', (e) => {
    if (!unlocked || preview || stageOpen || e.target.closest('.frame')) return;
    rootRect = root.getBoundingClientRect();
    const p = local(e);
    zoomAt(p.x, p.y, e.shiftKey ? 0.5 : 2, 240);
  });

  world.addEventListener('dragstart', (e) => e.preventDefault());

  world.addEventListener('click', (e) => {
    if (preview) return;
    const link = e.target.closest('a');
    if (!link || link.hasAttribute('data-world-link')) return;
    const fe = link.closest('.frame');
    if (!fe || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const r = frames.find((x) => x.el === fe);
    if (r.tiny && e.detail > 0) {
      rootRect = root.getBoundingClientRect();
      const p = local(e);
      zoomAt(p.x, p.y, 2.5, 240);
      return;
    }
    if (r.cover && AUTO) {
      if (stageOpen) closeStageUser();
      else if (open === r.c.id) openStage(r.c.id);
      else go(`#${r.c.id}`, { kb: e.detail === 0 });
      return;
    }
    if (r.cover) {
      const cl = clusters.get(r.c.id);
      if (stageOpen) closeStageUser();
      else if ((coverPointer === 'touch' || coverPointer === 'pen') && e.detail > 0 && cl && !cl.el.classList.contains('is-hot')) {
        clusters.forEach((other) => { if (other !== cl) lockOn(other, false); });
        lockOn(cl, true, coverPointer);
      }
      else openStage(r.c.id);
      return;
    }
    go(`#${r.key}`, { kb: e.detail === 0 });
  });

  initSplitFlap(world);
  function lockOn(cl, on, how = '') {
    cl.el.classList.toggle('is-hot', on);
    cl.lockedBy = on ? how : '';
    if (!on) return;
    scan(cl.cover.el);
    cl.cover.el.querySelector('.frame-caption-open')?.flap?.();
    cl.cover.el.dispatchEvent(new CustomEvent('floor:lock', { bubbles: true, detail: { id: cl.cover.c.id, how } }));
  }
  clusters.forEach((cl) => {
    const cover = cl.cover.el;
    cover.addEventListener('pointerdown', (e) => { coverPointer = e.pointerType; });
    cover.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && !stageOpen && !drag?.moved) lockOn(cl, true, 'mouse');
    });
    cover.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') lockOn(cl, false); });
    cover.addEventListener('focus', () => { if (cover.matches(':focus-visible') && !stageOpen) lockOn(cl, true, 'key'); });
    cover.addEventListener('blur', () => { if (cl.lockedBy !== 'touch' && cl.lockedBy !== 'pen') lockOn(cl, false); });
  });
  root.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    clusters.forEach((cl) => { if (cl.el.classList.contains('is-hot') && !cl.cover.el.contains(e.target)) lockOn(cl, false); });
  }, true);

  let hoverEl = null;
  world.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || drag?.moved) return;
    const fe = e.target.closest('.frame[data-scan]');
    if (fe && fe !== hoverEl && !fe.classList.contains('is-loading')) scan(fe);
    hoverEl = fe;
  });

  if (!preview) {
    root.addEventListener('wheel', (e) => {
      if (view !== 'canvas') return;
      if (e.target.closest('[data-stage-body], .folio-panel-scroll, .piece-reel')) return;
      e.preventDefault();
      if (stageOpen) return;
      stopMotion();
      rootRect = root.getBoundingClientRect();
      let dx = e.deltaX, dy = e.deltaY;
      if (e.deltaMode === 1) { dx *= 16; dy *= 16; } else if (e.deltaMode === 2) { dx *= vw; dy *= vh; }
      if (e.ctrlKey || e.metaKey) {
        const p = local(e);
        zoomAt(p.x, p.y, Math.exp(-clamp(dy, -50, 50) * 0.0075));
      } else {
        if (e.shiftKey && !dx) { dx = dy; dy = 0; }
        setCam(clampCam({ s: cam.s, x: cam.x - dx, y: cam.y - dy }));
        moving(true);
        settle();
      }
    }, { passive: false });

    let g0 = 1;
    root.addEventListener('gesturestart', (e) => { e.preventDefault(); g0 = cam.s; });
    root.addEventListener('gesturechange', (e) => {
      e.preventDefault();
      if (stageOpen) return;
      if (pts.size >= 2) return;
      rootRect = root.getBoundingClientRect();
      const p = local(e);
      zoomAt(p.x, p.y, (g0 * e.scale) / cam.s);
    });
  }

  document.addEventListener('keydown', () => { lastInput = 'key'; }, true);
  document.addEventListener('pointerdown', () => { lastInput = 'pointer'; }, true);

  function onKey(e) {
    if (view !== 'canvas' || e.defaultPrevented) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (preview && !(unlocked && (o.keyScope || root).contains(document.activeElement))) return;
    const inDrawer = o.drawer && o.drawer.contains(e.target);
    const k = e.key;
    if (k === 'Escape') {
      if (stageOpen) { e.preventDefault(); closeStage(true); }
      else if (drawerOpen) { e.preventDefault(); closeDrawer(true); }
      else if (open) { e.preventDefault(); collapse(true); }
      else if (preview && unlocked) { e.preventDefault(); lock(); }
      return;
    }
    if (inDrawer || stageOpen || e.metaKey || e.ctrlKey || e.altKey) return;
    const step = e.shiftKey ? 240 : 64;
    const pan = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[k];
    if (pan) {
      e.preventDefault();
      stopMotion();
      setCam(clampCam({ s: cam.s, x: cam.x + pan[0], y: cam.y + pan[1] }));
      settle();
    } else if (k === '+' || k === '=') { e.preventDefault(); zoomBy(1.25); }
    else if (k === '-' || k === '_') { e.preventDefault(); zoomBy(0.8); }
    else if (k === '0' && !preview) { e.preventDefault(); fitAll(); }
  }
  document.addEventListener('keydown', onKey);

  world.addEventListener('focusin', (e) => {
    if (lastInput !== 'key' || preview || morphing) return;
    const fe = e.target.closest('.frame');
    if (!fe) return;
    const r = frames.find((x) => x.el === fe);
    const I = insets();
    const sx = r.x * cam.s + cam.x, sy = r.y * cam.s + cam.y;
    const inView = sx >= I.l && sy >= I.t && sx + r.w * cam.s <= vw - I.r && sy + r.h * cam.s <= vh - I.b;
    if (!inView || r.tiny) flyTo(fitCam(r, 72, Math.max(cam.s, 0.7)));
  });

  function go(hash, { kb = false } = {}) {
    if (location.hash !== hash) history.pushState(null, '', hash);
    route(hash, { kb });
  }

  function route(hash, { fly = true, kb = false } = {}) {
    const h = decodeURIComponent((hash || '').replace(/^#/, ''));
    if (h === 'index') { setView('index', fly); return; }
    if (view === 'grid' || view === 'list') return;
    if (view !== 'canvas') setView('canvas', false, !isPhoneClass());
    const [cid, fid] = h.split('/');
    if (AUTO) { routePiece(h, cid, fid, fly); return; }
    const r = byKey.get(h);
    if (r && !r.plan) {
      if (!stageOpen) flyTo(itemCam(r.c.id), 0);
      openStage(r.c.id, r.key, { hash: false });
      return;
    }
    closeDrawer(false);
    const sib = stageOpen && cid && clusters.get(cid)?.c.group && clusters.get(cid).c.group === clusters.get(stageId)?.c.group;
    if (stageOpen && cid && stageId !== cid && !sib) closeStage(false);
    if (clusters.has(cid)) {
      if (!(stageOpen && stageId === cid)) {
        if (!stageOpen) flyTo(itemCam(cid), 0);
        openStage(cid, null, { hash: false });
      }
    } else if (!h) {
      const back = savedCam;
      if (stageOpen) closeStage(false);
      collapse();
      if (!back) flyTo(startCam(), fly ? FLY_MS : 0);
    }
  }

  function routePiece(h, cid, fid, fly) {
    closeDrawer(false);
    const proj = !clusters.has(cid) && data.projects?.[cid];
    if (proj && proj.pieces?.length) { cid = proj.pieces[0]; fid = 'project'; }
    if (clusters.has(cid)) {
      if (fid === 'project') {
        if (stageOpen && stageId === cid) return;
        if (stageOpen) closeStage(false);
        if (open !== cid) focusPiece(cid, false);
        openStage(cid, null, { hash: false });
        return;
      }
      if (stageOpen && stageId === cid) { closeStage(false); return; }
      if (stageOpen) closeStage(false);
      focusPiece(cid, fly);
    } else if (!h) {
      const back = savedCam;
      if (stageOpen) closeStage(false);
      if (open) collapse(false);
      else if (!back) flyTo(startCam(), fly ? FLY_MS : 0);
    }
  }

  function select(r) {
    openStage(r.c.id, r.plan ? null : r.key);
  }

  const drawer = o.drawer;
  const drawerBody = drawer?.querySelector('[data-drawer-body]');

  function openDrawer(r, kb) {
    if (!drawer) return;
    const { c, f } = r;
    const list = c.frames.filter((x) => x.kind !== 'plan');
    const idx = list.indexOf(f);
    drawerBody.innerHTML = `
      <header class="drawer-top">
        <span class="chip chip--tag">${esc(c.tag)}</span>
        <span class="hud mute">${esc(c.id.toUpperCase())} · ${esc(data.kinds[c.kind])}</span>
      </header>
      <p class="hud drawer-frame">${esc(f.label)}</p>
      <h2 class="drawer-title" id="drawer-title" tabindex="-1">${esc(c.concept)}</h2>
      <p class="drawer-member">${esc(c.member)}</p>
      <div class="drawer-thumb" style="aspect-ratio:${f.w} / ${f.h}" aria-hidden="true">
        ${f.src ? `<img src="${esc(f.src)}" alt="">` : `<span class="thumb-label hud">${esc(f.label)}</span>`}
        <span class="thumb-tag hud">${f.w} × ${f.h} · placeholder</span>
      </div>
      <p class="drawer-note">${esc(f.note)}</p>
      <dl class="drawer-meta">
        <div><dt class="hud">The ask</dt><dd>“${esc(c.asked)}”</dd></div>
        <div><dt class="hud">Shipped</dt><dd><ul>${c.shipped.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></dd></div>
      </dl>
      <nav class="drawer-frames" aria-label="Frames in ${esc(c.concept)}">
        ${list.map((x) => `<a class="chip" href="#${c.id}/${x.id}"${x === f ? ' aria-current="true"' : ''}>${esc(x.label.split('/').pop().trim())}</a>`).join('')}
      </nav>
      <div class="drawer-pager">
        <a class="btn btn--ghost btn--sm" href="#${c.id}/${list[(idx - 1 + list.length) % list.length].id}"><span aria-hidden="true">←</span> Prev</a>
        <span class="hud mute">${String(idx + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}</span>
        <a class="btn btn--ghost btn--sm" href="#${c.id}/${list[(idx + 1) % list.length].id}">Next <span aria-hidden="true">→</span></a>
      </div>`;
    drawer.hidden = false;
    drawer.dataset.concept = c.id;
    void drawer.offsetWidth;
    drawer.classList.add('is-open');
    drawer.style.transform = '';
    drawerOpen = true;
    document.documentElement.classList.add('drawer-open');
    if (o.hud.live) o.hud.live.textContent = `Opened ${f.label}, ${c.concept}. ${kindOf(c)}.`;
    drawer.querySelector('.drawer-scroll')?.scrollTo(0, 0);
    if (kb) drawer.querySelector('#drawer-title').focus({ preventScroll: true });
  }

  let hideTimer = 0;
  function closeDrawer(user) {
    if (!drawer || !drawerOpen) return;
    drawerOpen = false;
    drawer.classList.remove('is-open');
    drawer.style.transform = '';
    document.documentElement.classList.remove('drawer-open');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!drawerOpen) drawer.hidden = true; }, reduced() ? 0 : 320);
    const prev = selected;
    if (selected) { selected.el.classList.remove('is-selected'); selected.el.removeAttribute('aria-current'); selected = null; }
    if (user && prev) {
      history.replaceState(null, '', `#${prev.c.id}`);
      if (o.hud.live) o.hud.live.textContent = 'Details closed';
      if (lastInput === 'key') prev.el.focus({ preventScroll: true });
    }
  }

  if (drawer) {
    drawer.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) closeDrawer(true);
    });
    const grip = drawer.querySelector('.drawer-grip');
    if (grip) {
      let y0 = null, dy = 0;
      grip.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; grip.setPointerCapture(e.pointerId); drawer.classList.add('is-dragging'); });
      grip.addEventListener('pointermove', (e) => {
        if (y0 === null) return;
        dy = Math.max(0, e.clientY - y0);
        drawer.style.transform = `translateY(${dy}px)`;
      });
      const end = () => {
        if (y0 === null) return;
        y0 = null;
        drawer.classList.remove('is-dragging');
        if (dy > 90) closeDrawer(true); else drawer.style.transform = '';
      };
      grip.addEventListener('pointerup', end);
      grip.addEventListener('pointercancel', end);
    }
  }

  let filterKind = 'all';
  function filter(kind, { fly = true, url = true } = {}) {
    if (AUTO) {
      if (kind !== 'all' && !data.types.some((t) => t.id === kind)) kind = 'all';
      if (stageOpen) closeStage(false);
      if (open) collapse(false, { restore: false });
      savedCam = null;
      pieceFilter = filterKind = kind;
      layoutPieces(fly);
      document.querySelectorAll('.folio-item').forEach((el) => {
        el.hidden = !(kind === 'all' || (el.dataset.types || '').split(' ').includes(kind));
      });
      (o.hud.filters || []).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === kind)));
      if (url) {
        const q = new URLSearchParams(location.search);
        if (kind === 'all') q.delete('f'); else q.set('f', kind);
        const qs = q.toString();
        history.replaceState(history.state, '', location.pathname + (qs ? `?${qs}` : '') + location.hash);
      }
      if (view === 'canvas') flyTo(startCam(), fly && !reduced() ? FLY_MS + 150 : 0);
      if (o.hud.live) o.hud.live.textContent = kind === 'all' ? `Showing all ${data.concepts.length} pieces` : `Showing ${data.concepts.filter(pieceOn).length} ${data.kinds[kind]} pieces`;
      return;
    }
    filterKind = kind;
    closeDrawer(false);
    collapse();
    const match = [];
    clusters.forEach(({ c, el }) => {
      const on = kind === 'all' || c.kind === kind;
      el.classList.toggle('is-dim', !on);
      if (on) match.push(conceptRect(c));
    });
    document.querySelectorAll('.folio-item').forEach((el) => {
      const on = kind === 'all' || el.dataset.kind === kind;
      el.hidden = !on;
      el.classList.toggle('is-dim', !on);
    });
    (o.hud.filters || []).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === kind)));
    if (view === 'canvas' && match.length) flyTo(fitCam(boundsOf(match), 40, 1));
    if (o.hud.live) o.hud.live.textContent = kind === 'all' ? 'Showing all concepts' : `Showing ${data.kinds[kind]} concepts`;
  }
  (o.hud.filters || []).forEach((b) => b.addEventListener('click', () => filter(b.dataset.filter)));
  if (AUTO) {
    const f0 = new URLSearchParams(location.search).get('f');
    pieceFilter = filterKind = f0 && data.types.some((t) => t.id === f0) ? f0 : 'all';
    layoutPieces(false);
    (o.hud.filters || []).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === pieceFilter)));
    document.querySelectorAll('.folio-item').forEach((el) => { el.hidden = !(pieceFilter === 'all' || (el.dataset.types || '').split(' ').includes(pieceFilter)); });
  }

  const VIEWS = new Set(['canvas', 'grid', 'list', 'index']);
  const VIEW_KEY = 'jcg-work-view';
  const VIEW_REV = 'jcg-work-view-rev';
  function setView(v, animate = true, persist = true, { keepHash = false } = {}) {
    if (!VIEWS.has(v) || v === view) return;
    if (v === 'index' && !o.index) return;
    if (v === 'grid' && !o.grid) return;
    if (v === 'list' && !o.list) return;
    const swap = () => {
      if (stageOver) closeStageOver(false);
      o.onView?.(v, view);
      view = v;
      closeDrawer(false);
      if (v !== 'canvas') collapse();
      root.hidden = v !== 'canvas';
      if (o.index) o.index.hidden = v !== 'index';
      if (o.grid) o.grid.hidden = v !== 'grid';
      if (o.list) o.list.hidden = v !== 'list';
      document.documentElement.dataset.view = v;
      (o.hud.views || []).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
      if (v === 'canvas') resize();
      try {
        if (v !== 'index' && persist) { sessionStorage.setItem(VIEW_KEY, v); sessionStorage.setItem(VIEW_REV, 's'); }
      } catch (_) {   }
    };
    if (animate && document.startViewTransition && !reduced()) {
      const vt = document.startViewTransition(swap);
      vt.ready.catch(() => {});
    } else swap();
    if (v === 'index' && location.hash !== '#index') history.replaceState(null, '', '#index');
    if (v === 'grid' || v === 'list') {
      if (!keepHash && location.hash && location.hash !== '#index') history.replaceState(null, '', location.pathname + location.search);
    } else if (v === 'canvas' && location.hash === '#index') {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }
  (o.hud.views || []).forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));

  o.hud.zoomIn?.addEventListener('click', () => zoomBy(1.25));
  o.hud.zoomOut?.addEventListener('click', () => zoomBy(0.8));
  o.hud.fit?.addEventListener('click', () => (selected ? flyTo(fitCam(selected, 56, 1.6)) : fitAll()));

  function resize() {
    if (AUTO && layoutPieces.phone !== isSheet()) { if (open) collapse(false, { restore: false }); savedCam = null; layoutPieces(false); setCam(startCam()); }
    const cx = (vw / 2 - cam.x) / cam.s;
    const cy = (vh / 2 - cam.y) / cam.s;
    vw = root.clientWidth || vw;
    vh = root.clientHeight || vh;
    rootRect = root.getBoundingClientRect();
    cam.x = vw / 2 - cx * cam.s;
    cam.y = vh / 2 - cy * cam.s;
    setCam(cam);
  }
  new ResizeObserver(() => { if (!root.hidden) resize(); }).observe(root);

  let home = null;
  function lock() {
    unlocked = false;
    root.classList.remove('is-unlocked');
    o.explore?.setAttribute('aria-pressed', 'false');
    if (o.explore) o.explore.querySelector('[data-label]').textContent = 'Explore';
    if (home) flyTo(home, 320);
  }
  if (preview) {
    const cl = clusters.get(o.focus) || [...clusters.values()][0];
    clusters.forEach((x) => x.el.classList.toggle('is-away', x !== cl));
    const fit = fitCam(conceptRect(cl.c), 16, 1);
    const s = Math.min(o.scale ?? 0.6, fit.s);
    const r = conceptRect(cl.c);
    home = { s, x: vw / 2 - (r.x + r.w / 2) * s, y: vh / 2 - (r.y + r.h / 2) * s };
    setCam(home);
    o.explore?.addEventListener('click', () => {
      const touch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 760;
      if (touch) { window.location.href = `${o.work}#${cl.c.id}`; return; }
      if (unlocked) { lock(); return; }
      unlocked = true;
      root.classList.add('is-unlocked');
      o.explore.setAttribute('aria-pressed', 'true');
      o.explore.querySelector('[data-label]').textContent = 'Lock';
    });
    new IntersectionObserver(([e]) => { if (!e.isIntersecting && unlocked) lock(); }).observe(root);
    new ResizeObserver(() => {
      if (unlocked) return;
      const s2 = Math.min(o.scale ?? 0.6, fitCam(conceptRect(cl.c), 16, 1).s);
      home = { s: s2, x: vw / 2 - (r.x + r.w / 2) * s2, y: vh / 2 - (r.y + r.h / 2) * s2 };
      setCam(home);
    }).observe(root);
  } else {
    window.addEventListener('message', (e) => {
      if (e.origin !== location.origin || e.data?.type !== 'studio:switch' || !stageOpen) return;
      if (clusters.has(e.data.id) && e.data.id !== stageId) openStage(e.data.id);
    });
    window.addEventListener('popstate', () => route(location.hash));
    window.addEventListener('hashchange', () => route(location.hash));
    let saved = null;
    try {
      saved = sessionStorage.getItem(VIEW_KEY);
      if (saved === 'canvas' && isPhoneClass() && sessionStorage.getItem(VIEW_REV) !== 's') saved = null;
    } catch (_) { saved = null; }
    const pinned = location.hash && location.hash !== '#index';
    const phoneLike = isSheet() || isPhoneClass();
    let want = saved && saved !== 'canvas' && VIEWS.has(saved) && saved !== 'index' ? saved : null;
    if (!want && !saved && phoneLike && o.grid) want = 'grid';
    if (location.hash === '#index') route(location.hash, { fly: false });
    else if (want && (o.grid || o.list)) setView(want, false, true, { keepHash: !!pinned });
    else route(location.hash, { fly: false });
    if (view === 'canvas') document.documentElement.dataset.view = 'canvas';
  }

  root.classList.add('is-ready');
  apply();

  return {
    cam: () => ({ ...cam }),
    onCamera: (fn) => { listeners.add(fn); fn(cam); return () => listeners.delete(fn); },
    flyTo, fitAll, fitConcept, zoomBy, filter, setView, route,
    select: (key) => byKey.has(key) && select(byKey.get(key)),
    expand, collapse, openStage, closeStage, focusPiece: (id) => go(`#${id}`),
    openStageOver, closeStageOver, stageOver: () => stageOver, pieceHtml: pieceCard, lightboxItems,
  };
}
