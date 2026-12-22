(() => {
  const C = {"section": {"eyebrow": "Freckle department", "h2": "Same family.\nDifferent freckles.", "p": "I draw fresh freckles for every piece. No two share a pattern.", "button": "Fresh freckles", "caption": "A new set each."}, "aftersun": {"name": "After hours", "line": "After-sun gel. Off the clock.", "small": "Gel texture. For after sun."}, "labels": {"ginger_front_small": "Sun milk. Ginger outlook.", "back_title": "The small print", "back_directions": "Apply generously 15 minutes before sun exposure. Reapply at least every 2 hours and after 80 minutes of swimming or sweating. Reapply right after towel drying."}, "tag": {"front": "Spot the difference.", "back": "Fresh freckles on every piece. Family resemblance only."}, "stickers": ["Pale with personality.", "Ginger has boundaries.", "Freckles included.", "Shade looks good.", "Peak pale.", "Keep your freckles on."], "tote": "Carrying on. Staying pale.", "tissue": "Well spotted.", "posters": [{"head": "Milk.\nWith ginger.", "small": "SPF Ginger. Broad spectrum SPF 50+."}, {"head": "For prominent\nfeatures.", "small": "Nose job. SPF 50+ pocket stick."}, {"head": "Call it\na day.", "small": "After hours. After-sun gel."}], "piece_names": {"range": "Three product labels", "back": "Bottle back label", "tag": "Product swing tag", "stickers": "Brand sticker set", "tote": "Tote bag", "tissue": "Tissue wrapping paper", "posters": "Three product posters"}}, kit = document.querySelector('#kit'); if (!C || !kit) return;
  const INK = { ginger: '#ef7b24', milk: '#f6f1e7', red: '#d9362b', ink: '#32231f' };
  const DOT = { ginger: '#b9521b', milk: '#e88a3e', red: '#a5231c' };
  const rng = (s) => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const freckles = (seed, x, y, w, h, surface, density = 1, scale = 1, clip = '') => {
    const r = rng(seed), n = Math.round(w * h / 260 * density), k = 1 + Math.floor(r() * 3), cs = [];
    for (let i = 0; i < k; i++) cs.push([x + w * (.2 + r() * .6), y + h * (.2 + r() * .6), Math.min(w, h) * (.16 + r() * .14), .5 + r() * .7]);
    let out = ''; const g = () => { let u = 0; for (let i = 0; i < 3; i++) u += r(); return (u - 1.5) / .5; };
    for (let i = 0; i < n; i++) {
      let px, py; if (r() < .86) { const c = cs[Math.floor(r() * k)]; px = c[0] + g() * c[2] * 1.5; py = c[1] + g() * c[2] * c[3]; } else { px = x + r() * w; py = y + r() * h; }
      if (px < x || px > x + w || py < y || py > y + h) continue;
      const t = r(), rad = (t < .6 ? .55 + r() * .4 : t < .9 ? 1 + r() * .5 : 1.7 + r() * .6) * scale;
      out += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${rad.toFixed(2)}" ry="${(rad * (.78 + r() * .22)).toFixed(2)}" transform="rotate(${Math.round(r() * 180)} ${px.toFixed(1)} ${py.toFixed(1)})" opacity="${(.72 + r() * .28).toFixed(2)}"/>`;
    }
    return `<g fill="${DOT[surface]}"${clip ? ` clip-path="url(#${clip})"` : ''}>${out}</g>`;
  };
  const word = (x, y, size, fill, anchor = 'start') => `<text x="${x}" y="${y}" font-family="Archivo" font-weight="900" font-style="italic" font-size="${size}" letter-spacing="${-size * .057}" fill="${fill}" text-anchor="${anchor}">Paleside</text>`;
  const t = (x, y, s, txt, fill, o = {}) => `<text x="${x}" y="${y}" font-family="${o.f || 'Archivo'}" font-weight="${o.w || 600}" font-size="${s}" fill="${fill}" text-anchor="${o.a || 'start'}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(txt)}</text>`;
  const lines = (x, y, s, lh, txt, fill, o) => String(txt).split('\n').map((l, i) => t(x, y + i * lh, s, l, fill, o)).join('');
  const wrap = (txt, n) => { const w = String(txt).split(' '), out = ['']; w.forEach((x) => { if ((out[out.length - 1] + ' ' + x).trim().length > n) out.push(x); else out[out.length - 1] = (out[out.length - 1] + ' ' + x).trim(); }); return out.join('\n'); };
  const svg = (vb, body, label) => `<svg viewBox="${vb}" role="img" aria-label="${esc(label)}">${body}</svg>`;

  const P = {
    range: (s) => {
      const bottle = `<clipPath id="kb1"><path d="M70 120q0-26 26-34l14-4v-22h76v22l14 4q26 8 26 34v330q0 24-24 24H94q-24 0-24-24z"/></clipPath>
        <rect x="112" y="18" width="72" height="44" rx="8" fill="${INK.ginger}"/><path d="M70 120q0-26 26-34l14-4v-22h76v22l14 4q26 8 26 34v330q0 24-24 24H94q-24 0-24-24z" fill="${INK.ginger}"/>
        ${freckles(s + 1, 70, 60, 156, 120, 'ginger', 1.3, 1.1, 'kb1')}${word(148, 236, 34, INK.milk, 'middle')}${t(148, 272, 19, 'SPF Ginger', INK.milk, { a: 'middle' })}
        ${t(148, 326, 34, 'SPF 50+', INK.milk, { a: 'middle', w: 800 })}${t(148, 356, 11, 'Broad spectrum', INK.milk, { a: 'middle', w: 500 })}${t(148, 372, 11, 'Water resistant', INK.milk, { a: 'middle', w: 500 })}${t(148, 388, 11, '(80 minutes)', INK.milk, { a: 'middle', w: 500 })}${t(148, 440, 10.5, C.labels.ginger_front_small, INK.milk, { a: 'middle', w: 500 })}`;
      const stick = `<g transform="translate(290 0)"><rect x="18" y="40" width="96" height="120" rx="16" fill="${INK.red}"/><clipPath id="kb2"><rect x="18" y="168" width="96" height="306" rx="16"/></clipPath><rect x="18" y="168" width="96" height="306" rx="16" fill="${INK.ginger}"/>
        ${freckles(s + 2, 18, 168, 96, 306, 'ginger', 1.1, 1, 'kb2')}<g transform="rotate(-90 66 330)">${word(66, 340, 34, INK.milk, 'middle')}</g>${t(66, 200, 13, 'Nose job', INK.milk, { a: 'middle' })}${t(66, 456, 13, 'SPF 50+', INK.milk, { a: 'middle', w: 800 })}</g>`;
      const tube = `<g transform="translate(440 0)"><clipPath id="kb3"><path d="M20 30h156l-10 352H30z"/></clipPath><path d="M20 30h156l-10 352H30z" fill="${INK.milk}" stroke="#e5dccb"/>
        <rect x="68" y="382" width="60" height="22" fill="${INK.ginger}"/><rect x="60" y="404" width="76" height="70" rx="10" fill="${INK.ginger}"/>${freckles(s + 3, 20, 30, 156, 150, 'milk', 1.2, 1, 'kb3')}
        ${word(98, 236, 31, INK.ginger, 'middle')}${t(98, 268, 18, C.aftersun.name, INK.ink, { a: 'middle', w: 700 })}${lines(98, 296, 11, 15, wrap(C.aftersun.line, 22), INK.ink, { a: 'middle', w: 500 })}${lines(98, 352, 10, 14, wrap(C.aftersun.small, 24), INK.ink, { a: 'middle', w: 500 })}</g>`;
      return svg('0 0 650 490', bottle + stick + tube, C.piece_names.range);
    },
    back: (s) => svg('0 0 300 420', `<rect width="300" height="420" rx="14" fill="${INK.ginger}"/><clipPath id="kbk"><rect width="300" height="180" rx="14"/></clipPath>${freckles(s + 4, 0, 0, 300, 180, 'ginger', 1.6, 1.1, 'kbk')}
      <rect x="22" y="190" width="256" height="208" rx="8" fill="${INK.milk}"/>${t(40, 228, 20, C.labels.back_title, INK.ink, { w: 800 })}${lines(40, 258, 12, 17, wrap(C.labels.back_directions, 38), INK.ink, { w: 500 })}${word(40, 378, 22, INK.ginger)}`, C.piece_names.back),
    tag: (s) => svg('0 0 420 300', `<g><path d="M20 40q0-20 20-20h130l40 40v200l-40 40H40q-20 0-20-20z" fill="${INK.ginger}"/><clipPath id="ktg"><path d="M20 40q0-20 20-20h130l40 40v200l-40 40H40q-20 0-20-20z"/></clipPath>${freckles(s + 5, 20, 20, 190, 260, 'ginger', 1.4, 1, 'ktg')}
      <circle cx="180" cy="150" r="9" fill="${INK.milk}"/>${lines(40, 210, 26, 26, wrap(C.tag.front, 10), INK.milk, { f: 'Display', w: 900 })}${word(40, 60, 20, INK.milk)}</g>
      <g transform="translate(200 0)"><path d="M20 40q0-20 20-20h130l40 40v200l-40 40H40q-20 0-20-20z" fill="${INK.milk}" stroke="#e5dccb"/><circle cx="180" cy="150" r="9" fill="#e5dccb"/>${lines(40, 90, 13, 18, wrap(C.tag.back, 16), INK.ink, { w: 600 })}<clipPath id="ktg2"><rect x="20" y="190" width="160" height="90"/></clipPath>${freckles(s + 6, 20, 190, 150, 90, 'milk', 1.1, 1, 'ktg2')}</g>`, C.piece_names.tag),
    stickers: (s) => {
      const st = C.stickers, cells = [[90, 80, 66, 'ginger'], [240, 70, 52, 'red'], [360, 96, 58, 'milk'], [110, 230, 56, 'milk'], [250, 215, 70, 'ginger'], [370, 240, 48, 'red']];
      let b = `<rect width="460" height="320" rx="16" fill="#fffdf8"/>`;
      cells.forEach(([cx, cy, rr, sf], i) => { b += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${INK[sf]}"${sf === 'milk' ? ' stroke="#e5dccb"' : ''}/><clipPath id="kst${i}"><circle cx="${cx}" cy="${cy}" r="${rr}"/></clipPath>${freckles(s + 10 + i, cx - rr, cy - rr, rr * 2, rr * 2, sf, 1, .9, 'kst' + i)}`;
        if (st[i]) b += lines(cx, cy - (wrap(st[i], 9).split('\n').length - 1) * 8 + 4, rr > 60 ? 14 : 12, 16, wrap(st[i], 9), sf === 'milk' ? INK.ink : INK.milk, { a: 'middle', w: 800 }); });
      return svg('0 0 460 320', b, C.piece_names.stickers);
    },
    tote: (s) => svg('0 0 340 420', `<path d="M110 110V70q0-50 60-50t60 50v40" fill="none" stroke="#e2d6c1" stroke-width="12"/><rect x="40" y="100" width="260" height="300" rx="6" fill="${INK.milk}" stroke="#e5dccb"/>
      <clipPath id="kto"><rect x="40" y="100" width="260" height="300" rx="6"/></clipPath>${freckles(s + 20, 40, 100, 260, 300, 'milk', 1.7, 1.25, 'kto')}${word(170, 330, 42, INK.ginger, 'middle')}${t(170, 362, 14, C.tote, INK.ink, { a: 'middle', w: 700 })}`, C.piece_names.tote),
    tissue: (s) => { let b = `<rect width="420" height="300" fill="${INK.milk}"/><clipPath id="kti"><rect width="420" height="300"/></clipPath><g clip-path="url(#kti)">`;
      for (let row = 0; row < 9; row++) for (let col = 0; col < 5; col++) { const x = col * 100 + (row % 2) * 50 - 20, y = row * 36 + 24; b += t(x, y, 9.5, C.tissue, INK.ginger, { w: 700, ls: '.06em' }); }
      return svg('0 0 420 300', b + `</g>${freckles(s + 30, 0, 0, 420, 300, 'milk', 1.3, 1)}`, C.piece_names.tissue); },
    poster: (i) => (s) => { const sf = ['ginger', 'milk', 'red'][i], p = C.posters[i], fg = sf === 'milk' ? INK.ink : INK.milk;
      return svg('0 0 300 420', `<rect width="300" height="420" fill="${INK[sf]}"/>${freckles(s + 40 + i, 0, 0, 300, 420, sf, 1.25, 1.2)}${(() => { const ls = p.head.split('\n'), m = Math.max(...ls.map((l) => l.length)), fs = Math.min(62, 252 / (m * .43)); return lines(24, 40 + fs * .95, fs, fs * .9, p.head, fg, { f: 'Display', w: 900 }); })()}${(() => { const sm = wrap(p.small, 30); return lines(24, 372 - (sm.split('\n').length - 1) * 18, 13, 18, sm, fg, { w: 600 }); })()}${word(24, 402, 20, sf === 'milk' ? INK.ginger : INK.milk)}`, p.head.replace(/\n/g, ' ')); },
  };
  const ORDER = [['range', 'wide'], ['poster0', 'post'], ['poster1', 'post'], ['poster2', 'post'], ['back', ''], ['tag', ''], ['stickers', ''], ['tote', ''], ['tissue', 'span2']];
  const fn = (k) => k.startsWith('poster') ? P.poster(+k.slice(6)) : P[k];
  const name = (k) => k.startsWith('poster') ? C.piece_names.posters : C.piece_names[k];
  const grid = kit.querySelector('.kit-grid');
  const draw = (seed) => { grid.innerHTML = ORDER.map(([k, cls], i) => `<figure class="kit-piece ${cls}">${fn(k)(seed + i * 97)}<figcaption${k === 'poster1' || k === 'poster2' ? ' aria-hidden="true" style="visibility:hidden"' : ''}>${esc(name(k))}</figcaption></figure>`).join('');
    const fb = document.querySelector('.freckles'); if (fb) { fb.innerHTML = `<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;display:block">${freckles(seed + 999, 0, 0, 400, 190, 'milk', 2.2, 1.6)}</svg>`; } };
  kit.querySelector('.kit-head h2').innerHTML = esc(C.section.h2).replace(/\n/g, '<br>'); kit.querySelector('.kit-head .eyebrow').textContent = C.section.eyebrow; kit.querySelector('.kit-head p').textContent = C.section.p;
  const btn = kit.querySelector('.kit-new'); btn.textContent = C.section.button; kit.querySelector('.kit-caption').textContent = C.section.caption;
  let seed = Math.floor(Math.random() * 1e6); draw(seed);
  btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e6); grid.classList.add('fresh'); draw(seed); requestAnimationFrame(() => requestAnimationFrame(() => grid.classList.remove('fresh'))); });
})();
