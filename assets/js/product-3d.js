import * as THREE from 'three';
import { LOFT_WORDMARKS } from './loft-wordmarks.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { reduced as reducedPref } from './reduce-motion.js';

const FOV = 22, DIST = 1.2;
const MOODS = {
  open: ['.##.', '####', '####', '####', '.##.'],
  line: ['....', '....', '....', '####', '....'],
  sleepy: ['....', '....', '####', '.##.', '....'],
  happy: ['....', '.##.', '#..#', '....', '....'],
  off: ['....', '....', '....', '....', '....'],
};
const EYE_GLOW = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FF4A12'), toneMapped: false, side: THREE.DoubleSide });
const EYE = { R: 23.03, WIN: Math.PI / 2, U: 4.3, Z: 2.0, PITCH: 0.8, DOT: 0.33 };
const Z_AXIS = new THREE.Vector3(0, 0, 1);

function holeTexture() {
  const n = 1024, c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, n, n);
  g.fillStyle = '#000';
  const pitch = (n * 2.5) / 38.8, r = n / 38.8;
  for (let y = pitch / 2; y < n; y += pitch) for (let x = pitch / 2; x < n; x += pitch) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

function nameLines(name) {
  const words = name.replace(/^JCG\s+/i, '').toUpperCase().split(/\s+/);
  const longest = Math.max(...words.map((w) => w.length));
  const size = Math.min(236, 630 / (longest * 1.02));
  const lead = size * 0.88;
  const base = 350;
  return words.map((w, i) => `<text class="ph-name" x="360" y="${(base - (words.length - 1 - i) * lead).toFixed(1)}" text-anchor="middle"
    ${w.length === longest ? 'textLength="630" lengthAdjust="spacingAndGlyphs"' : ''} style="font-size:${size.toFixed(1)}px">${w}</text>`).join('');
}

const HUDS = new Map();
function pieceName(name, W, loft) {
  const [first, ...rest] = name.toUpperCase().split(/\s+/);
  const wm = loft && LOFT_WORDMARKS[loft];
  if (wm) {
    const sc = (W - 120) / LOFT_WORDMARKS.etherea.w, x = 60, base = 258;
    return `<g class="ph-wordmark" transform="translate(${x} ${(base - wm.h * sc).toFixed(1)}) scale(${sc.toFixed(4)})">${wm.body}</g>`
      + `<text class="ph-sub" x="${x}" y="${base + 38}" text-anchor="start">${(rest.join(' ') || 'LOFT')}</text>`;
  }
  return `<text class="ph-name" x="${W / 2}" y="222" text-anchor="middle" style="font-size:92px">${first}</text>`
    + (rest.length ? `<text class="ph-sub" x="${W / 2}" y="272" text-anchor="middle">${rest.join(' ')}</text>` : '');
}
function hudBody(c, W) {
  const R = W - 36;
  const ticks = Array.from({ length: 31 }, (_, i) => {
    const y = 120 + i * 24, long = i % 5 === 0;
    return `<line x1="${R - (long ? 32 : 24)}" y1="${y}" x2="${R - 12}" y2="${y}"/>`;
  }).join('');
  const corner = (x, y) => `<path d="M${x - 14} ${y}H${x + 14}M${x} ${y - 14}V${y + 14}"/>`;
  const [no] = c.label.split(' / ');
  return `${c.types ? pieceName(c.concept, W, c.loft) : `<g transform="translate(${(W - 720) / 2} 0)">${nameLines(c.concept)}</g>`}
      <g class="ph-line">
        <rect x="36" y="36" width="${W - 72}" height="888"/>
        <circle cx="${W / 2}" cy="557" r="262"/>
        <line class="ph-dash" x1="60" y1="557" x2="${R - 44}" y2="557"/>
      </g>
      <g class="ph-ink">${corner(36, 36)}${corner(R, 36)}${corner(36, 924)}${corner(R, 924)}${ticks}</g>
      <g class="ph-text">
        <text x="60" y="84">${c.types ? no.toUpperCase() : `${no} / ${c.concept.toUpperCase()}`}</text>
        <text x="${R - 32}" y="84" text-anchor="end">${(c.coverKind || c.member.split(' that ')[0] || '').replace(/^an? /i, '').toUpperCase()}</text>
        <text x="60" y="896">${(c.product?.facts?.[0]?.[1] || c.coverFact || '').toUpperCase()}</text>
        ${c.coverEnd ? `<text x="${R - 32}" y="896" text-anchor="end">${c.coverEnd.toUpperCase()}</text>` : ''}
        <g class="ph-status"><circle cx="${R - 152}" cy="889" r="7"/><text x="${R - 32}" y="896" text-anchor="end"><tspan class="ph-asleep">ASLEEP</tspan><tspan class="ph-awake">AWAKE</tspan></text></g>
      </g>`;
}
let hudRO = null, hudMO = null;
function fitHud(svg) {
  const box = svg.parentElement, c = HUDS.get(svg.dataset.productHud);
  if (!box || !c || !box.offsetWidth || !box.offsetHeight) return;
  const W = Math.max(400, Math.round((960 * box.offsetWidth) / box.offsetHeight));
  if (Number(svg.dataset.w) === W) return;
  svg.dataset.w = String(W);
  svg.setAttribute('viewBox', `0 0 ${W} 960`);
  svg.innerHTML = hudBody(c, W);
}
function watchHuds() {
  if (hudMO) return;
  hudRO = new ResizeObserver((es) => es.forEach((e) => e.target.querySelectorAll(':scope > .product-hud').forEach(fitHud)));
  const take = (root) => root.querySelectorAll?.('.product-hud:not([data-fit])').forEach((svg) => {
    svg.dataset.fit = '';
    if (svg.parentElement) { hudRO.observe(svg.parentElement); fitHud(svg); }
  });
  hudMO = new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches('.product-hud')) n.parentElement && take(n.parentElement); else take(n); } })));
  hudMO.observe(document.body, { childList: true, subtree: true });
  take(document);
}

export function hud(c) {
  HUDS.set(c.id, c);
  queueMicrotask(watchHuds);
  return `
    <svg class="product-hud" viewBox="0 0 720 960" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-product-hud="${c.id}">
      ${hudBody(c, 720)}
    </svg>`;
}

export function initProducts(data, floor) {
  const products = data.concepts.filter((c) => c.product?.model);
  if (!products.length) return;
  for (const c of products) {
    for (const host of [document.querySelector(`.cluster[data-id="${c.id}"] .frame--cover .frame-body`),
      document.querySelector(`.folio-card[data-id="${c.id}"] .folio-cover`)]) host?.insertAdjacentHTML('beforeend', hud(c));
  }
  const reduced = () => reducedPref();
  const canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;

  const canvas = document.createElement('canvas');
  canvas.className = 'product-gl';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (err) {
    canvas.remove();
    console.warn('[jcg] no WebGL; product covers stay stills:', err);
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(0.6, 1, 0.8);
  scene.add(key);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 10);
  camera.position.set(0, 0, DIST);
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();
  const pxScale = () => (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * DIST) / innerHeight;

  const pointer = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

  const draco = new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/libs/draco/gltf/');
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const holes = holeTexture();
  const rigs = products.map((c) => rig(c));

  function rig(c) {
    const id = c.id;
    const drone = new THREE.Group(), body = new THREE.Group();
    drone.add(body);
    drone.visible = false;
    scene.add(drone);
    const eyes = new Map(), glows = [];
    const rotors = { upper: new THREE.Group(), lower: new THREE.Group() };
    const r = {
      c, drone, awake: false, hot: false, seen: false, spin: 0, posed: false, blinkAt: 0, seq: 0, loaded: false,
      pose: { x: 0, y: 0, s: 0, rx: 1.05, ry: 0, rz: 0, vx: 0, vy: 0, vs: 0 },
      cover: () => document.querySelector(`.cluster[data-id="${id}"] .frame--cover .frame-body`),
      card: () => document.querySelector(`.folio-card[data-id="${id}"] .folio-cover`),
      stage: () => document.querySelector(`.folio-panel.is-open [data-product-stage="${id}"]`),
      rows: MOODS.off, gaze: 0,
      mood(name) { r.rows = MOODS[name]; },
      sequence(steps) {
        const s = ++r.seq;
        let t = 0;
        for (const [m, ms] of steps) { setTimeout(() => { if (s === r.seq) r.mood(m); }, t); t += ms; }
      },
      rotors, glows, shutter: null, tilt: null, cam: 0,
    };
    loader.load(new URL(c.product.model, document.baseURI).href, (gltf) => {
      const model = gltf.scene;
      body.add(model);
      body.rotation.y = Math.PI;
      body.add(rotors.upper, rotors.lower);
      const meshes = [];
      model.traverse((o) => {
        if (o.isMesh) meshes.push(o);
        if (/v10_shutter/.test(o.name)) r.shutter = o;
        if (/mirror_tilt/.test(o.name)) r.tilt = o;
      });
      for (const o of meshes) {
        const n = o.name;
        const eye = n.match(/eye_([AB])_(\d)_(\d)/);
        if (eye) { o.visible = false; eyes.set(eye[1] + eye[2] + eye[3], o); continue; }
        if (o.userData.wisp_grille || /top_mesh|bottom_mesh/.test(n)) {
          o.material = new THREE.MeshStandardMaterial({ color: 0xa8a8a4, roughness: 0.5, alphaMap: holes, alphaTest: 0.5, side: THREE.DoubleSide });
        }
        if (/upper_rotor/.test(n)) rotors.upper.attach(o);
        else if (/lower_rotor/.test(n)) rotors.lower.attach(o);
        if (/light_ring|status_arc|rotor_blade/.test(n) && o.material.emissive) { o.material = o.material.clone(); glows.push(o.material); }
      }
      r.dots = new THREE.InstancedMesh(new THREE.CircleGeometry(EYE.DOT / 1000, 16), EYE_GLOW, 40);
      r.dots.frustumCulled = false;
      model.add(r.dots);
      r.mood('off');
      r.loaded = true;
      document.documentElement.classList.add(`has-live-${id}`);
    }, undefined, (err) => console.warn(`[jcg] ${id} model failed:`, err));

    const wake = (on) => {
      if (on === r.hot) return;
      r.hot = on;
      document.querySelectorAll(`[data-product-hud="${id}"]`).forEach((h) => h.classList.toggle('is-awake', on));
      if (on) { r.sequence([['line', 140], ['sleepy', 140], ['open', 600]]); r.blinkAt = performance.now() + 2200; }
      else if (!r.stage()) r.sequence([['sleepy', 260], ['line', 220], ['off', 10]]);
    };
    r.wake = wake;
    const coverLink = document.querySelector(`.cluster[data-id="${id}"] .frame--cover`);
    const cardLink = document.querySelector(`.folio-card[data-id="${id}"]`);
    if (canHover) {
      for (const el of [coverLink, cardLink]) {
        el?.addEventListener('pointerenter', () => wake(true));
        el?.addEventListener('pointerleave', () => wake(false));
      }
    } else if (cardLink && 'IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { r.seen = e.intersectionRatio > 0.6; }, { threshold: [0, 0.6, 1] }).observe(cardLink.querySelector('.folio-cover'));
    }
    return r;
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-suite]');
    if (a && !data.concepts.some((c) => c.id === a.dataset.suite)) e.preventDefault();
  });

  const visible = (rect) => rect && rect.width > 2 && rect.height > 2;
  function target(r, t) {
    const view = document.documentElement.dataset.view || 'canvas';
    const st = r.stage();
    if (st) {
      const b = st.getBoundingClientRect();
      if (!r.opened) { r.opened = true; r.spin += Math.PI * 2; r.sequence([['open', 500], ['happy', 900], ['open', 10]]); }
      const s = Math.min(b.width, b.height) * 0.8;
      return { show: visible(b), x: b.left + b.width / 2, y: b.top + b.height / 2 + (reduced() ? 0 : Math.sin(t * 1.6) * s * 0.03), s,
        rx: 0.28 + pointer.y * 0.35, ry: pointer.x * 0.35 + r.spin, rz: -pointer.x * 0.08, flying: true, gaze: pointer.x * 0.55 };
    }
    if (r.opened) {
      r.opened = false;
      r.spin -= Math.PI * 2;
      if (!r.hot) r.sequence([['sleepy', 400], ['line', 220], ['off', 10]]);
    }
    const el = view === 'grid' ? r.card() : view === 'canvas' ? r.cover() : null;
    const b = el?.getBoundingClientRect();
    if (!visible(b)) return { show: false };
    if (!canHover) {
      const inView = view === 'grid' ? r.seen
        : b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight && b.width > innerWidth * 0.35;
      r.wake(inView);
    }
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2, s = b.width * 0.6;
    if (!r.hot || reduced()) {
      return { show: true, x: cx, y: cy + (r.hot ? -b.height * 0.1 : b.height * 0.08), s, rx: r.hot ? 0.35 : 1.05, ry: r.spin, rz: 0, flying: r.hot };
    }
    const a = t * 0.9;
    return { show: true, x: cx + Math.sin(a) * b.width * 0.3, y: cy - b.height * 0.08 + Math.sin(a * 2) * b.height * 0.12, s: s * 0.85,
      rx: 0.3, ry: Math.cos(a) * 0.55 + r.spin, rz: -Math.cos(a) * 0.32, flying: true };
  }

  function tick(dt, t) {
    const ps = pxScale();
    for (const r of rigs) {
      if (!r.loaded) continue;
      const g = target(r, t);
      r.drone.visible = !!g.show;
      if (!g.show) { r.posed = false; continue; }
      const p = r.pose;
      if (!r.posed) { Object.assign(p, g, { vx: 0, vy: 0, vs: 0 }); r.posed = true; }
      const k = reduced() ? 400 : 34, damp = reduced() ? 40 : 10.5;
      for (const [q, v] of [['x', 'vx'], ['y', 'vy'], ['s', 'vs']]) {
        p[v] += (k * (g[q] - p[q]) - damp * p[v]) * dt;
        p[q] += p[v] * dt;
      }
      const e = 1 - Math.exp(-(reduced() ? 30 : 4.5) * dt);
      p.rx += (g.rx - p.rx) * e;
      p.ry += (g.ry - p.ry) * e;
      p.rz += (g.rz - p.rz) * e - p.vx * 0.00004;
      r.drone.position.set((p.x - innerWidth / 2) * ps, -(p.y - innerHeight / 2) * ps, 0);
      r.drone.scale.setScalar(Math.max(p.s, 1) * ps / 0.046);
      r.drone.rotation.set(p.rx, p.ry, p.rz, 'YXZ');
      r.rotors.upper.rotation.y += (g.flying ? 38 : 0) * dt;
      r.rotors.lower.rotation.y -= (g.flying ? 31 : 0) * dt;
      for (const m of r.glows) m.emissiveIntensity += ((g.flying ? 1 : 0.05) - m.emissiveIntensity) * e;
      r.cam += ((g.flying ? 1 : 0) - r.cam) * (1 - Math.exp(-3 * dt));
      if (r.shutter) r.shutter.rotation.y = THREE.MathUtils.degToRad(12) * r.cam;
      if (r.tilt) r.tilt.rotation.set(Math.PI * (1 - r.cam) + (r.stage() ? pointer.y * 0.45 * r.cam : 0), 0, 0);
      const look = g.gaze ?? (g.flying ? THREE.MathUtils.clamp(p.vx * 0.0016, -0.6, 0.6) : 0);
      r.gaze += (look - r.gaze) * (1 - Math.exp(-6 * dt));
      if (r.dots) {
        const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), nrm = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
        let i = 0;
        for (const sgn of [1, -1]) {
          for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 4; col++) {
              if (r.rows[row][col] !== '#') continue;
              const a = EYE.WIN + r.gaze + (sgn * EYE.U + (col - 1.5) * EYE.PITCH) / 23.0;
              const z = EYE.Z + (2 - row) * EYE.PITCH;
              pos.set(EYE.R * Math.cos(a), z, -EYE.R * Math.sin(a)).multiplyScalar(0.001);
              nrm.set(Math.cos(a), 0, -Math.sin(a));
              q.setFromUnitVectors(Z_AXIS, nrm);
              r.dots.setMatrixAt(i++, m4.compose(pos, q, one));
            }
          }
        }
        r.dots.count = i;
        r.dots.instanceMatrix.needsUpdate = true;
      }
      if (g.flying && performance.now() > r.blinkAt) {
        r.sequence([['line', 110], ['open', 10]]);
        r.blinkAt = performance.now() + 2600 + Math.random() * 2600;
      }
    }
    renderer.render(scene, camera);
  }
  const clock = new THREE.Clock();
  const frame = () => { tick(Math.min(clock.getDelta(), 0.05), clock.elapsedTime); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  let simT = 0;
  window.__products = { rigs, step: (n = 60, dt = 1 / 60) => { for (let i = 0; i < n; i++) { simT += dt; tick(dt, clock.elapsedTime + simT); } } };
}
