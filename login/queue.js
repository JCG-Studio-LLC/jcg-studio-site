/* JCG queue page. Holds no data of its own: everything comes from the Apps Script web app after sign-in.
   Every value from the server is placed with textContent, never as HTML. */
(() => {
  'use strict';
  const CFG = window.QUEUE_CONFIG || {};
  const STATUSES = ['New', 'Up next', 'Active', 'Your review', 'Delivered'];
  const CLS = { 'New': 's-new', 'Up next': 's-nxt', 'Active': 's-act', 'Your review': 's-rev', 'Delivered': 's-done' };
  const KEY = CFG.sessionKey || 'jcgq.session', CKEY = 'jcgq.client';
  const $ = id => document.getElementById(id);
  let session = localStorage.getItem(KEY) || '';
  let state = null;        // last response
  let filter = '';         // admin client filter
  let tab = 'queue';       // admin tab
  let logOrder = 'old';    // admin log: oldest first ('old') or newest first ('new')
  const SRC = { Queue: 'on the queue', Email: 'by email', Slack: 'in Slack', Text: 'by text', Call: 'on a call', Meeting: 'in a meeting' };
  const srcWord = s => SRC[s] || s || '';

  /* ---------- tiny DOM helper ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(c => { if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c))); });
    return el;
  }
  // plan load as cells: one per active slot, filled while in use, signal when over
  function meter(used, limit) {
    const n = Math.max(limit || 1, used);
    return h('span', { class: 'meter' + (used > limit ? ' is-over' : ''), role: 'img', 'aria-label': 'Active ' + used + ' of ' + limit },
      Array.from({ length: n }, (_, i) => h('i', { class: i < used ? 'on' : '' })));
  }
  // a yes/no in the page's own style instead of the browser's grey confirm box
  function ask(title, text, yes) {
    return new Promise(done => {
      const d = h('dialog', { class: 'ask' });
      const end = v => { d.close(); d.remove(); done(v); };
      d.append(h('form', { method: 'dialog' }, h('h2', { class: 'mid', text: title }), h('p', { text }),
        h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => end(false) }, 'Cancel'),
          h('button', { class: 'btn', type: 'button', onclick: () => end(true) }, yes))));
      d.addEventListener('cancel', e => { e.preventDefault(); end(false); });
      document.body.append(d); d.showModal(); d.querySelector('.btn:not(.btn--ghost)').focus();
    });
  }
  let intro = true;          // stagger the first paint only, not every re-render
  function settle(root) { if (intro) { root.classList.add('intro'); intro = false; setTimeout(() => root.classList.remove('intro'), 1200); } }
  function toast(msg, ms) {
    const t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, ms || 3800);
  }
  const ago = s => {
    if (!s) return '';
    const m = Math.round((Date.now() - new Date(s)) / 60000);
    if (m < 60) return m <= 1 ? 'just now' : m + ' min ago';
    const hrs = Math.round(m / 60); if (hrs < 36) return hrs + ' h ago';
    return Math.round(hrs / 24) + ' days ago';
  };
  const day = s => s ? new Date(s).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '';

  /* ---------- API ---------- */
  async function api(action, data) {
    if (!CFG.api) throw new Error('The queue isn’t connected yet.');
    const res = await fetch(CFG.api, { method: 'POST', body: JSON.stringify(Object.assign({ action, session }, data || {})) });
    const out = await res.json();
    if (out.error === 'signin') { signOut(out.message); throw new Error(out.message || 'Sign in again.'); }
    return out;
  }
  function busy(on) {
    document.body.classList.toggle('busy', on);
    document.body.setAttribute('aria-busy', String(on));
  }
  // one change at a time: while Google saves (a few seconds), clicks and Enter/Space are swallowed so nothing is added or moved twice
  ['click', 'pointerdown', 'submit'].forEach(t => document.addEventListener(t, e => {
    if (document.body.classList.contains('busy') && !e.target.closest('.bar')) { e.preventDefault(); e.stopPropagation(); }
  }, true));
  document.addEventListener('keydown', e => {
    if (document.body.classList.contains('busy') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ---------- sign in ---------- */
  function signOut(msg) {
    session = ''; localStorage.removeItem(KEY); state = null;
    showSignIn(); $('status').textContent = ''; if (msg) $('linknote').textContent = msg;
  }
  function showSignIn() {
    ['client', 'admin'].forEach(id => { $(id).hidden = true; $(id).replaceChildren(); });
    $('signout').hidden = true; $('who').textContent = '';
    $('signin').hidden = false;
    if (CFG.googleClientId && !showSignIn.g) {
      showSignIn.g = true;
      const s = h('script', { src: 'https://accounts.google.com/gsi/client', async: true });
      s.onload = () => {
        google.accounts.id.initialize({ client_id: CFG.googleClientId, callback: r => finish(api('google', { credential: r.credential })) });
        google.accounts.id.renderButton($('gbtn'), { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', width: Math.min(400, document.getElementById('gbtn').clientWidth || 300) });
      };
      document.head.append(s);
    }
  }
  async function finish(promise) {
    try {
      const out = await promise;
      if (out.error) { showSignIn(); $('linknote').textContent = out.error; return; }
      session = out.session; localStorage.setItem(KEY, session); load();
    } catch (e) { showSignIn(); $('linknote').textContent = e.message; }
  }
  $('linkform').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button'); btn.disabled = true;
    try { const out = await api('link', { email: $('email').value }); $('linknote').textContent = out.message || out.error || ''; }
    catch (err) { $('linknote').textContent = err.message; }
    btn.disabled = false;
  });
  $('signout').addEventListener('click', () => signOut());
  addEventListener('storage', e => { if (e.key === KEY && !e.newValue && session) signOut(); });   // logged out in another tab

  /* ---------- load ---------- */
  async function load() {
    $('signin').hidden = true;
    $('status').textContent = 'Loading…';
    try {
      const me = await api('me');
      if (me.error) throw new Error(me.error);
      if (me.renew && localStorage.getItem(KEY)) { session = me.renew; localStorage.setItem(KEY, session); }   // each visit keeps you signed in longer
      $('who').textContent = me.email; $('signout').hidden = false;
      if (me.admin) { state = await api('admin.list'); renderAdmin(); }
      else {
        const pick = me.clients.some(c => c.id === localStorage.getItem(CKEY)) ? localStorage.getItem(CKEY) : me.clients[0].id;
        state = await api('list', { clientId: pick }); state.mine = me.clients; renderClient();
      }
      $('status').textContent = '';
    } catch (e) { if (!$('signin').hidden) $('status').textContent = ''; else $('status').textContent = e.message; }
  }

  /* ---------- client view ---------- */
  function renderClient() {
    const root = $('client'); root.hidden = false; $('admin').hidden = true;
    const c = state.client, reqs = state.requests;
    const active = reqs.filter(r => r.status === 'Active').length;
    const head = h('div', { class: 'q-head' },
      h('div', {}, h('h1', { class: 'mid', text: c.name }),
        h('p', { class: 'hud load' }, meter(active, c.limit), h('span', { text: [c.plan, 'Active ' + active + ' of ' + c.limit, c.pace].filter(Boolean).join(' · ') }))),
      state.mine && state.mine.length > 1 ? h('select', { 'aria-label': 'Queue', onchange: e => { localStorage.setItem(CKEY, e.target.value); load(); } },
        state.mine.map(m => h('option', { value: m.id, selected: m.id === c.id, text: m.name }))) : null,
      c.readOnly ? null : h('button', { class: 'btn', onclick: () => openAdd(root) }, 'New request'));
    const win = h('div', { class: 'win' });
    ['Active', 'Your review', 'Up next', 'New', 'Delivered'].forEach(st => {
      const rows = reqs.filter(r => r.status === st);
      if (!rows.length && st !== 'Up next') return;
      const canDrag = st === 'Up next' && !c.readOnly && rows.length > 1;
      const list = h('ul', { class: 'list', 'data-list': st });
      rows.forEach(r => list.append(clientRow(r, canDrag)));
      if (!rows.length) list.append(h('li', { class: 'empty', text: 'Nothing up next.' }));
      win.append(h('div', { class: 'grp ' + CLS[st] }, h('p', { class: 'hud' }, h('span', { class: 'st', text: st }), canDrag ? h('span', { text: 'Drag to reorder' }) : null), list));
      if (canDrag) sortable([list], { onEnd: () => saveClientOrder(list) });
    });
    root.replaceChildren(h('div', { class: 'q' }, head,
      c.readOnly ? h('p', { class: 'ro', text: 'Your membership ended. You can still view your queue and open delivered files.' }) : null,
      h('div', { id: 'addslot' }), win,
      h('p', { class: 'note ways', text: 'Requests by email or text appear here too.' })));
    root.querySelectorAll('.row').forEach((r, i) => r.style.setProperty('--i', i));
    settle(root);
  }
  function clientRow(r, canDrag) {
    const title = h('span', { class: 'tt', title: r.title, text: r.title });
    const open = e => { if (!e.target.closest('.grip')) openRequest(r.key); };
    return h('li', { class: 'row', 'data-key': r.key, tabindex: 0, role: 'button', 'aria-label': r.id + ' ' + r.title + ', ' + r.status,
                     onclick: open, onkeydown: e => { if (e.key === 'Enter' && e.target === e.currentTarget) open(e); } },
      h('span', { class: 'id hud', text: r.id }),
      h('span', { class: 'main' }, title, r.waiting ? h('span', { class: 'wait hud', text: 'Waiting on you' }) : null),
      h('span', { class: 'pill hud ' + CLS[r.status], text: r.status === 'Delivered' && r.delivered ? 'Delivered ' + day(r.delivered) : r.status }),
      canDrag ? h('button', { class: 'grip', 'aria-label': 'Move ' + r.id + ' (arrow keys)', onkeydown: keyMove }) : null);
  }
  function keyMove(e) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const row = e.target.closest('[data-key]'), list = row.parentElement;
    const sib = e.key === 'ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
    if (!sib) return;
    e.key === 'ArrowUp' ? list.insertBefore(row, sib) : list.insertBefore(sib, row);
    e.target.focus();
    clearTimeout(keyMove._t); keyMove._t = setTimeout(() => list.dispatchEvent(new Event('keysorted')), 600);
  }
  async function saveClientOrder(list) {
    const keys = [...list.querySelectorAll('[data-key]')].map(li => li.dataset.key);
    busy(true);
    try {
      const out = await api('reorder', { clientId: state.client.id, keys });
      if (out.error) { toast(out.error); }
      else { const mine = state.mine; state = out; state.mine = mine; }
    } catch (e) { toast(e.message); }
    busy(false); renderClient();
  }
  function openAdd(root) {
    const slot = $('addslot'); if (slot.firstChild) return;
    const t = h('input', { placeholder: 'What do you need?', maxlength: 140, required: true });
    const d = h('textarea', { placeholder: 'Details, links, deadline (optional)', maxlength: 5000 });
    const files = fileInput();
    const f = h('form', { class: 'add', onsubmit: async e => {
      e.preventDefault(); busy(true);
      try {
        const out = await api('add', { clientId: state.client.id, title: t.value, details: d.value });
        if (out.error) toast(out.error);
        else {
          const mine = state.mine; state = out; state.mine = mine; renderClient();
          const bad = out.added ? await uploadAll(out.added, files.input.files) : [];
          toast(bad.length ? 'Added. ' + bad.join(' ') : 'Added to your queue.', bad.length ? 8000 : 3000);
        }
      } catch (err) { toast(err.message); }
      busy(false);
    } }, t, d, files.el, h('div', { class: 'acts' },
      h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => slot.replaceChildren() }, 'Cancel'),
      h('button', { class: 'btn', type: 'submit' }, 'Add to queue')));
    slot.replaceChildren(f); t.focus();
  }

  /* ---------- one request, client side ---------- */
  const fill = (el, ...kids) => el.replaceChildren(...kids.flat().filter(Boolean));   // replaceChildren would print null as text
  const MAX_MB = 15;
  function fileInput() {
    const input = h('input', { type: 'file', multiple: true, class: 'files-in' });
    const names = h('span', { class: 'note' });
    input.addEventListener('change', () => { names.textContent = [...input.files].map(f => f.name).join(', '); });
    return { input, el: h('label', { class: 'files' }, input, h('span', { class: 'btn btn--ghost btn--sm', text: 'Attach files' }), names) };
  }
  function readB64(file) {
    return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => no(r.error); r.readAsDataURL(file); });
  }
  /** One file per call (Google caps a call's size); returns the problems, if any. */
  async function uploadAll(key, list) {
    const bad = []; let last = null;
    for (const f of [...(list || [])]) {
      if (f.size > MAX_MB * 1048576) { bad.push(f.name + ' is over ' + MAX_MB + ' MB; paste a link to it instead.'); continue; }
      try { const out = await api('attach', { key, name: f.name, mime: f.type, data: await readB64(f) }); if (out.error) bad.push(out.error); else last = out; }
      catch (e) { bad.push(f.name + ': ' + e.message); }
    }
    bad.last = last;
    return bad;
  }
  async function openRequest(key) {
    const dlg = $('dlg');
    dlg.replaceChildren(h('p', { class: 'note', text: 'Loading…' })); dlg.showModal();
    try {
      const out = await api('detail', { key });
      if (out.error) { dlg.close(); toast(out.error); return; }
      showRequest(out);
    } catch (e) { dlg.close(); toast(e.message); }
  }
  function showRequest(out) {
    const dlg = $('dlg'), r = out.request;
    const close = h('button', { class: 'btn btn--ghost btn--sm x', type: 'button', onclick: () => dlg.close() }, 'Close');
    dlg.onclose = () => { dlg.onclose = null; load(); };   // status or waiting may have changed
    const head = h('div', { class: 'req-h' }, h('p', { class: 'hud' }, h('span', { class: 'pill hud ' + CLS[r.status], text: r.status }), h('span', { text: r.id })), close);
    const body = h('div', { class: 'req-b' });
    const view = () => fill(body,
      h('h2', { class: 'mid', text: r.title }),
      r.details ? h('p', { class: 'det', text: r.details }) : null,
      r.waiting ? h('p', { class: 'wait hud', text: 'Waiting on you' }) : null,
      r.folder || r.theirLink ? h('div', { class: 'links' },
        r.folder ? h('a', { class: 'btn btn--sm', href: r.folder, target: '_blank', rel: 'noopener' }, 'Open files') : null,
        r.theirLink ? h('a', { class: 'btn btn--ghost btn--sm', href: r.theirLink, target: '_blank', rel: 'noopener' }, 'Your copy') : null) : null,
      r.canReview ? reviewBox(r) : null,
      r.canEdit ? h('div', { class: 'links' },
        h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: edit }, 'Edit'),
        h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: withdraw }, 'Withdraw')) : null);
    const edit = () => {
      const t = h('input', { value: r.title, maxlength: 140, required: true });
      const d = h('textarea', { maxlength: 5000 }); d.value = r.details || '';
      body.replaceChildren(h('form', { class: 'add', onsubmit: async e => {
        e.preventDefault(); busy(true);
        try { const o = await api('edit', { key: r.key, title: t.value, details: d.value }); if (o.error) toast(o.error); else { showRequest(o); toast('Saved.'); } }
        catch (err) { toast(err.message); }
        busy(false);
      } }, h('label', {}, h('span', { class: 'hud', text: 'Title' }), t), h('label', {}, h('span', { class: 'hud', text: 'Details' }), d),
        h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost', type: 'button', onclick: view }, 'Cancel'), h('button', { class: 'btn', type: 'submit' }, 'Save'))));
      t.focus();
    };
    const withdraw = async () => {
      if (!await ask('Withdraw ' + r.id + '?', r.title + ' leaves your queue.', 'Withdraw')) return;
      busy(true);
      try { const o = await api('withdraw', { key: r.key }); if (o.error) toast(o.error); else { dlg.close(); const mine = state.mine; state = o; state.mine = mine; renderClient(); toast('Withdrawn.'); } }
      catch (err) { toast(err.message); }
      busy(false);
    };
    view();
    fill(dlg, head, body, thread(out.messages), r.canComment ? composer(r) : null);
  }
  function reviewBox(r) {
    const box = h('div', { class: 'review' });
    const send = async (decision, text) => {
      busy(true);
      try {
        const o = await api('review', { key: r.key, decision, text });
        if (o.error) toast(o.error); else { showRequest(o); toast(decision === 'approve' ? 'Delivered. Files ready.' : 'Active again with your note.'); }
      } catch (err) { toast(err.message); }
      busy(false);
    };
    const changes = () => {
      const t = h('textarea', { placeholder: 'What should change?', maxlength: 5000, required: true });
      box.replaceChildren(h('form', { class: 'add', onsubmit: e => { e.preventDefault(); send('changes', t.value); } }, t,
        h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => box.replaceChildren(...buttons()) }, 'Cancel'),
          h('button', { class: 'btn', type: 'submit' }, 'Send changes'))));
      t.focus();
    };
    const buttons = () => [h('p', { class: 'hud', text: 'Ready for review' }), h('div', { class: 'links' },
      h('button', { class: 'btn btn--sm', type: 'button', onclick: async () => { if (await ask('Approve ' + r.id + '?', r.title + ' is marked delivered.', 'Approve')) send('approve', ''); } }, 'Approve'),
      h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: changes }, 'Request changes'))];
    box.replaceChildren(...buttons());
    return box;
  }
  /** A face: their Google photo, else a coloured circle with their first initial (colour fixed per person). */
  function avatar(name, pic, seed) {
    const label = String(name || seed || '?').trim();
    const initial = (label.replace(/^[^A-Za-z0-9]+/, '')[0] || '?').toUpperCase();
    let n = 0; for (const ch of String(seed || label).toLowerCase()) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
    const dot = h('span', { class: 'av', 'aria-hidden': 'true', text: initial, style: '--h:' + (n % 360) });
    if (!pic) return dot;
    const img = h('img', { class: 'av', src: pic, alt: '', referrerpolicy: 'no-referrer', loading: 'lazy', width: 32, height: 32 });
    img.addEventListener('error', () => img.replaceWith(dot));   // photo gone or blocked: fall back to the initial
    return img;
  }
  const when = s => s ? new Date(s).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
  /** A history line: where the request came from, or a change someone made. */
  function eventRow(m) {
    return h('div', { class: 'ev' + (m.origin ? ' is-origin' : '') }, h('span', { class: 'ev-dot', 'aria-hidden': 'true' }),
      h('p', {}, m.who ? h('b', { text: m.who + ' ' }) : null, m.text, ' ', h('span', { class: 'hud', text: when(m.at) }),
        m.link ? h('a', { class: 'ev-link hud', href: m.link, target: '_blank', rel: 'noopener', text: 'Open original' }) : null));
  }
  /** One message: face, who + when, then the text or file. */
  function msgRow(m, o) {
    return h('div', { class: 'msg' + (o.jc ? ' is-jc' : '') },
      avatar(o.name, o.jc && CFG.jcPhoto ? CFG.jcPhoto : m.pic, o.seed),
      h('div', { class: 'mb' },
        h('p', { class: 'hud', text: [o.label, day(m.at)].filter(Boolean).join(' · ') }),
        o.body));
  }
  function thread(msgs) {
    if (!msgs.length) return h('div', { class: 'thread' });
    return h('div', { class: 'thread' }, h('p', { class: 'hud', text: 'Activity' }), msgs.map(m => m.event ? eventRow(m) : msgRow(m, {
      jc: m.jc, seed: m.who, name: m.name || m.who,
      label: [m.mine ? 'You' : (m.jc ? m.name || 'JCG Studio' : m.name || m.who), srcWord(m.source)].filter(Boolean).join(' · '),
      body: m.file ? h('p', { class: 'file', text: m.file }) : h('pre', { text: m.text }),
    })));
  }
  function composer(r) {
    const t = h('textarea', { placeholder: 'Add a comment or link', maxlength: 5000 });
    const files = fileInput();
    return h('form', { class: 'add compose', onsubmit: async e => {
      e.preventDefault();
      if (!t.value.trim() && !files.input.files.length) return;
      busy(true);
      try {
        let last = null; const bad = [];
        if (t.value.trim()) { const o = await api('comment', { key: r.key, text: t.value }); if (o.error) bad.push(o.error); else last = o; }
        if (files.input.files.length) { const b = await uploadAll(r.key, files.input.files); bad.push(...b); last = b.last || last; }
        if (last) showRequest(last);
        if (bad.length) toast(bad.join(' '), 8000);
      } catch (err) { toast(err.message); }
      busy(false);
    } }, t, h('div', { class: 'acts' }, files.el, h('button', { class: 'btn', type: 'submit' }, 'Send')));
  }

  /* ---------- admin view ---------- */
  function clientName(id) { const c = state.clients.find(x => x.id === id); return c ? c.name : id; }
  function renderAdmin() {
    const root = $('admin'); root.hidden = false; $('client').hidden = true;
    const um = state.unmatched.length;
    const tabs = h('div', { class: 'tabs', role: 'tablist' },
      [['queue', 'Queue'], ['log', 'Log'], ['clients', 'Clients'], ['unmatched', 'Unmatched' + (um ? ' (' + um + ')' : '')]].map(([k, label]) =>
        h('button', { class: 'tab hud', role: 'tab', 'aria-selected': String(tab === k), onclick: () => { tab = k; renderAdmin(); } }, label)),
      h('span', { class: 'sp' }),
      tab === 'queue' ? h('button', { class: 'btn btn--sm', onclick: openAdminAdd }, 'Add request') : null);
    const lr = state.lastRun || {};
    const foot = h('p', { class: 'note hud', text: 'Intake checked ' + (ago(lr.intake) || 'never') + ' · Stripe ' + (ago(lr.stripe) || 'never') });
    const body = tab === 'queue' ? board() : tab === 'log' ? logView() : tab === 'clients' ? clientsTable() : unmatchedList();
    const chips = tab !== 'queue' && tab !== 'log' ? null : h('div', { class: 'chips', role: 'group', 'aria-label': 'Filter by client' },
      h('button', { class: 'chip', 'aria-pressed': String(!filter), onclick: () => { filter = ''; renderAdmin(); } }, 'All'),
      state.clients.map(c => h('button', { class: 'chip', 'aria-pressed': String(filter === c.id), onclick: () => { filter = filter === c.id ? '' : c.id; renderAdmin(); } },
        h('span', { text: c.name }), meter(c.active || 0, c.limit || 1))));
    root.replaceChildren(h('div', { class: 'adm' }, tabs, chips, body, foot));
    root.querySelectorAll('.card').forEach((r, i) => r.style.setProperty('--i', i));
    settle(root);
  }
  /* ---------- the log: every interaction, with its source ---------- */
  const KIND = { added: 'Added', message: 'Message', event: 'Change' };
  function logView() {
    const el = h('div', { class: 'log' }, h('p', { class: 'note', text: 'Loading the log…' }));
    const want = filter;
    api('admin.log', { clientId: filter }).then(out => {
      if (want !== filter || tab !== 'log') return;   // moved on while loading
      if (out.error) { el.replaceChildren(h('p', { class: 'note', text: out.error })); return; }
      drawLog(el, out.log || []);
    }).catch(e => el.replaceChildren(h('p', { class: 'note', text: e.message })));
    return el;
  }
  function logLine(x) {
    const who = x.kind === 'event' ? [x.who, x.text].filter(Boolean).join(' ') : x.kind === 'added' ? x.text : '';
    return { when: new Date(x.at), head: [x.id + ' ' + x.title, filter ? '' : x.client].filter(Boolean).join(' · '),
             tag: x.kind === 'message' ? [x.who, srcWord(x.source)].filter(Boolean).join(' · ') : KIND[x.kind], body: x.kind === 'message' ? x.text : who };
  }
  function drawLog(el, list) {
    const rows = logOrder === 'new' ? list.slice().reverse() : list;
    const name = filter ? clientName(filter) : 'All clients';
    const bar = h('div', { class: 'log-bar' },
      h('p', { class: 'hud', text: list.length + ' entries · ' + name }),
      h('span', { class: 'sp' }),
      h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: () => { logOrder = logOrder === 'old' ? 'new' : 'old'; drawLog(el, list); } }, logOrder === 'old' ? 'Newest first' : 'Oldest first'),
      h('button', { class: 'btn btn--sm', type: 'button', disabled: !list.length, onclick: () => downloadLog(list, name) }, 'Download'));
    let lastDay = '';
    const items = [];
    rows.forEach(x => {
      const l = logLine(x), d = l.when.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
      if (d !== lastDay) { items.push(h('p', { class: 'log-day hud', text: d })); lastDay = d; }
      items.push(h('div', { class: 'log-row k-' + x.kind },
        h('span', { class: 'hud t', text: l.when.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) }),
        h('div', { class: 'b' },
          h('p', { class: 'hud h' }, h('span', { class: 'tag', text: l.tag }), h('span', { text: l.head })),
          h('pre', { text: l.body, title: 'Click to show all', onclick: e => e.currentTarget.classList.toggle('open') }),
          x.link ? h('a', { class: 'ev-link hud', href: x.link, target: '_blank', rel: 'noopener', text: x.kind === 'message' ? 'Open file' : 'Open original' }) : null)));
    });
    el.replaceChildren(bar, list.length ? h('div', { class: 'log-list' }, items) : h('p', { class: 'note', text: 'Nothing yet.' }));
  }
  /** A plain-text file of the whole log, oldest first, ready to hand to an AI for a review. */
  function downloadLog(list, name) {
    const pad = n => String(n).padStart(2, '0');
    const stamp = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'local time';
    const lines = ['# Interaction log: ' + name, 'Exported ' + stamp(new Date()) + ' · times in ' + zone + ' · ' + list.length + ' entries', ''];
    list.forEach(x => {
      const l = logLine(x);
      lines.push('## ' + stamp(l.when) + ' · ' + l.tag + ' · ' + l.head + (x.link ? ' · ' + x.link : ''));
      lines.push(String(l.body || '').trim(), '');
    });
    const a = h('a', { href: URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown' })),
                       download: 'jcg-log-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + new Date().toISOString().slice(0, 10) + '.md' });
    document.body.append(a); a.click(); a.remove();
  }
  function board() {
    const reqs = state.requests.filter(r => !filter || r.clientId === filter);
    const lists = [];
    const cols = STATUSES.map(st => {
      const list = h('div', { class: 'list', 'data-list': st });
      reqs.filter(r => r.status === st).forEach(r => list.append(adminCard(r)));
      lists.push(list);
      return h('section', { class: 'col ' + CLS[st] }, h('header', { class: 'col-h' }, h('span', { class: 'hud st', text: st }), h('span', { class: 'mid n', text: String(reqs.filter(r => r.status === st).length) })), list);
    });
    const el = h('div', { class: 'board' }, cols);
    sortable(lists, { onEnd: (item, from, to) => adminDrop(item, from, to) });
    return el;
  }
  function adminCard(r) {
    const c = state.clients.find(x => x.id === r.clientId) || { limit: 1 };
    const over = r.status === 'Active' && c.active > c.limit;
    return h('article', { class: 'card ticks' + (r.unread ? ' unread' : ''), 'data-key': r.key, tabindex: 0, onclick: e => { if (!e.target.closest('.grip')) openCard(r); },
                          onkeydown: e => { if (e.key === 'Enter') openCard(r); } },
      h('p', { class: 'hud who' + (over ? ' over' : ''), title: r.id + ' · ' + clientName(r.clientId), text: (over ? 'Over limit · ' : '') + r.id + ' · ' + clientName(r.clientId) }),
      h('p', { class: 'tt', text: r.title }),
      h('p', { class: 'meta hud', text: [r.source, ago(r.created), r.waiting ? 'waiting on them' : ''].filter(Boolean).join(' · ') }),
      h('button', { class: 'grip', 'aria-label': 'Drag ' + r.id }));
  }
  function deliveredToast(d) {
    const emailed = (d.emailed || []).length;
    toast(['Delivered.', d.shared.length ? 'Shared with ' + d.shared.length + (emailed ? ' (Google emailed ' + emailed + ')' : '') + '.' : '', d.copied ? 'Copied to their Drive.' : '',
           d.slack ? 'Posted in Slack.' : '', d.draft ? 'Email draft saved.' : ''].concat(d.problems || []).filter(Boolean).join(' '), 8000);
  }
  async function adminDrop(item, from, to) {
    const key = item.dataset.key, status = to.dataset.list;
    const keys = [...to.querySelectorAll('[data-key]')].map(x => x.dataset.key);
    let confirmed = false;
    if (status === 'Delivered' && from !== to) {
      const r = state.requests.find(x => x.key === key);
      const c = state.clients.find(x => x.id === r.clientId) || {};
      const where = ['Drive with ' + (c.contacts || 'their contacts')].concat(c.slack ? ['their Slack channel'] : []).join(' and ');
      confirmed = await ask('Deliver ' + r.id + '?', r.title + ' goes to ' + clientName(r.clientId) + '.\n\nShares the folder through ' + where + ', and saves an email draft for you to send. Anyone without a Google account gets Google’s own “shared with you” email now.', 'Deliver');
      if (!confirmed) { renderAdmin(); return; }
    }
    busy(true);
    try {
      const out = await api('admin.move', { key, status, keys, confirm: confirmed });
      if (out.error) toast(out.error === 'confirm' ? 'Delivery needs a yes first.' : out.error);
      else {
        state = out;
        if (out.warning) toast(out.warning, 6000);
        if (out.delivery) deliveredToast(out.delivery);
      }
    } catch (e) { toast(e.message); }
    busy(false); renderAdmin();
  }
  async function openCard(r) {
    const dlg = $('dlg'); dlg.onclose = null;
    const their = h('input', { type: 'url', value: r.theirLink || '', placeholder: 'https://… (their Drive, OneDrive or SharePoint)' });
    const title = h('input', { value: r.title, maxlength: 140 });
    const waiting = h('input', { type: 'checkbox', checked: r.waiting });
    const notes = h('textarea', { placeholder: 'Private. Clients never see this.' }); notes.value = r.notes || '';
    const status = h('select', {}, STATUSES.map(s => h('option', { value: s, selected: s === r.status, text: s })));
    const msgs = h('div', {}, h('p', { class: 'note', text: 'Loading messages…' }));
    dlg.replaceChildren(h('form', { method: 'dialog', onsubmit: async e => {
      if (e.submitter && e.submitter.value === 'cancel') return;
      e.preventDefault(); busy(true);
      try {
        // only save fields that changed: each call to Google takes a few seconds
        const changed = title.value !== r.title || notes.value !== (r.notes || '') || waiting.checked !== !!r.waiting || their.value.trim() !== (r.theirLink || '');
        let out = changed ? await api('admin.update', { key: r.key, fields: { title: title.value, notes: notes.value, waiting: waiting.checked, theirLink: their.value } }) : { ok: true };
        if (!out.error && status.value !== r.status) {
          let ok = true;
          if (status.value === 'Delivered') { busy(false); ok = await ask('Deliver ' + r.id + '?', r.title + ' goes to ' + clientName(r.clientId) + '.\n\nShares the folder, posts in Slack if set up, and saves an email draft for you to send. Anyone without a Google account gets Google’s own “shared with you” email now.', 'Deliver'); busy(true); }
          if (ok) out = await api('admin.move', { key: r.key, status: status.value, confirm: status.value === 'Delivered' });
          if (out.delivery) deliveredToast(out.delivery);
          if (out.warning) toast(out.warning, 6000);
        }
        if (out.error) toast(out.error); else { if (out.requests) state = out; dlg.close(); renderAdmin(); }
      } catch (err) { toast(err.message); }
      busy(false);
    } },
      h('p', { class: 'hud', text: r.id + ' · ' + clientName(r.clientId) + ' · ' + r.source + (r.from ? ' · ' + r.from : '') }),
      h('label', {}, h('span', { class: 'hud', text: 'Title' }), title),
      h('label', {}, h('span', { class: 'hud', text: 'Status' }), status),
      h('label', { class: 'chk' }, waiting, h('span', { text: 'Waiting on the client' })),
      h('label', {}, h('span', { class: 'hud', text: 'Notes' }), notes),
      r.folder ? h('a', { href: r.folder, target: '_blank', rel: 'noopener', class: 'btn btn--ghost btn--sm' }, 'Open Drive folder') : null,
      h('label', {}, h('span', { class: 'hud', text: 'Their copy' }), their),
      h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost', value: 'cancel', formnovalidate: true }, 'Close'), h('button', { class: 'btn', value: 'save' }, 'Save'))),
      msgs, replyBox(r, msgs), logBox(r, msgs));
    dlg.showModal();
    try {
      const out = await api('admin.messages', { key: r.key });
      showAdminThread(msgs, out.messages || []);
      if (r.unread) { r.unread = false; const el = document.querySelector('.card[data-key="' + CSS.escape(r.key) + '"]'); if (el) el.classList.remove('unread'); }
    } catch (e) { msgs.replaceChildren(h('p', { class: 'note', text: e.message })); }
  }
  function showAdminThread(box, list) {
    if (!list.length) { box.replaceChildren(h('p', { class: 'note', text: 'No messages.' })); return; }
    box.replaceChildren(h('p', { class: 'hud', text: 'Activity' }), ...list.map(m => m.event ? eventRow(m) : msgRow(m, {
      jc: m.role === 'jc', seed: m.from, name: m.name || m.from,
      label: [m.role === 'jc' ? 'You, to the client' : m.name || m.from, srcWord(m.source)].filter(Boolean).join(' · '),
      body: m.file ? h('a', { class: 'file', href: m.file, target: '_blank', rel: 'noopener', text: m.text.replace(/^Attached:\s*/, '') }) : h('pre', { text: m.text }),
    })));
  }
  /** File something said elsewhere (a text, a call, a meeting) onto this card, credited to whoever said it. */
  function logBox(r, msgs) {
    const c = state.clients.find(x => x.id === r.clientId) || {};
    const source = h('select', { 'aria-label': 'Where' }, ['Text', 'Call', 'Meeting', 'Email', 'Slack'].map(s => h('option', { value: s, text: s })));
    const from = h('select', { 'aria-label': 'Who said it' },
      String(c.contacts || '').split(/[,\s]+/).filter(Boolean).map(e => h('option', { value: e.toLowerCase(), text: e })),
      h('option', { value: 'client', text: 'Someone at ' + (c.name || 'the client') }), h('option', { value: 'JC', text: 'Me' }));
    const t = h('textarea', { placeholder: 'What they said, word for word if you have it', maxlength: 20000 });
    const f = h('form', { class: 'add compose', onsubmit: async e => {
      e.preventDefault(); if (!t.value.trim()) return;
      busy(true);
      try { const o = await api('admin.logMessage', { key: r.key, source: source.value, from: from.value, text: t.value }); if (o.error) toast(o.error); else { t.value = ''; box.open = false; showAdminThread(msgs, o.messages || []); toast('Logged.'); } }
      catch (err) { toast(err.message); }
      busy(false);
    } }, h('div', { class: 'logrow' }, from, source), t, h('div', { class: 'acts' }, h('button', { class: 'btn btn--sm', type: 'submit' }, 'Log it')));
    const box = h('details', { class: 'logbox' }, h('summary', { class: 'hud', text: 'Log a text, call or meeting' }), f);
    return box;
  }
  /** A reply the client sees when they open the request. Nothing is emailed. */
  function replyBox(r, msgs) {
    const t = h('textarea', { placeholder: 'Reply to the client (they see it on this request; nothing is emailed)', maxlength: 5000 });
    return h('form', { class: 'add compose', onsubmit: async e => {
      e.preventDefault(); if (!t.value.trim()) return;
      busy(true);
      try { const o = await api('admin.reply', { key: r.key, text: t.value }); if (o.error) toast(o.error); else { t.value = ''; showAdminThread(msgs, o.messages || []); } }
      catch (err) { toast(err.message); }
      busy(false);
    } }, t, h('div', { class: 'acts' }, h('button', { class: 'btn btn--sm', type: 'submit' }, 'Send reply')));
  }
  function openAdminAdd() {
    const dlg = $('dlg');
    const client = h('select', { required: true }, h('option', { value: '', text: 'Client' }), state.clients.map(c => h('option', { value: c.id, selected: c.id === filter, text: c.name })));
    const source = h('select', {}, ['Text', 'Call', 'Meeting', 'Email', 'Slack'].map(s => h('option', { value: s, text: s })));
    const from = h('select', {});
    const people = () => {   // who said it: the client's contacts, someone there, or me
      const c = state.clients.find(x => x.id === client.value) || {};
      from.replaceChildren(...String(c.contacts || '').split(/[,\s]+/).filter(Boolean).map(e => h('option', { value: e.toLowerCase(), text: e })),
        h('option', { value: 'client', text: 'Someone at ' + (c.name || 'the client') }), h('option', { value: 'JC', text: 'Me' }));
    };
    client.addEventListener('change', people); people();
    const title = h('input', { maxlength: 140, required: true });
    const details = h('textarea', {});
    dlg.replaceChildren(h('form', { method: 'dialog', onsubmit: async e => {
      if (e.submitter && e.submitter.value === 'cancel') return;
      e.preventDefault(); busy(true);
      try {
        const out = await api('admin.add', { clientId: client.value, title: title.value, details: details.value, source: source.value, from: from.value });
        if (out.error) toast(out.error); else { state = out; dlg.close(); renderAdmin(); }
      } catch (err) { toast(err.message); }
      busy(false);
    } },
      h('h2', { class: 'mid', text: 'Add request' }),
      h('label', {}, h('span', { class: 'hud', text: 'Client' }), client),
      h('label', {}, h('span', { class: 'hud', text: 'Came by' }), source),
      h('label', {}, h('span', { class: 'hud', text: 'From' }), from),
      h('label', {}, h('span', { class: 'hud', text: 'Title' }), title),
      h('label', {}, h('span', { class: 'hud', text: 'Details' }), details),
      h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost', value: 'cancel', formnovalidate: true }, 'Cancel'), h('button', { class: 'btn', value: 'save' }, 'Add'))));
    dlg.showModal(); title.focus();
  }
  function clientsTable() {
    const money = n => n === '' || n == null ? '' : '$' + Number(n).toLocaleString();
    return h('div', { class: 'tblwrap' }, h('table', { class: 'tbl' },
      h('thead', {}, h('tr', {}, ['Client', 'Plan', 'Billing', 'Next bill', 'Monthly', 'Active', 'Contacts'].map(t => h('th', { class: 'hud', text: t })))),
      h('tbody', {}, state.clients.map(c => h('tr', {},
        h('td', {}, c.folder ? h('a', { href: c.folder, target: '_blank', rel: 'noopener', text: c.name }) : c.name),
        h('td', { text: c.plan }), h('td', { class: c.billingStatus && c.billingStatus !== 'active' ? 'over' : '', text: c.billingStatus || '—' }),
        h('td', { text: day(c.nextBill) }), h('td', { text: money(c.amount) }),
        h('td', { class: c.active > c.limit ? 'over' : '', text: c.active + ' of ' + c.limit }), h('td', { text: c.contacts }))))));
  }
  function unmatchedList() {
    if (!state.unmatched.length) return h('p', { class: 'note', text: 'Nothing unmatched.' });
    return h('div', {}, state.unmatched.map(u => {
      const pick = h('select', {}, h('option', { value: '', text: 'Assign to client' }), state.clients.map(c => h('option', { value: c.id, text: c.name })));
      const act = async (action, data) => {
        busy(true);
        try { const out = await api(action, data); if (out.error) toast(out.error); else { state = out; renderAdmin(); } } catch (e) { toast(e.message); }
        busy(false);
      };
      return h('div', { class: 'um' },
        h('p', { class: 'hud', text: [u.source, u.from, day(u.at)].join(' · ') }),
        u.subject ? h('p', { text: u.subject }) : null, h('pre', { text: u.text }),
        u.suggestion ? h('p', { class: 'note sugg', text: 'Claude’s guess: ' + u.suggestion }) : null,
        h('div', { class: 'acts' }, pick,
          h('button', { class: 'btn btn--sm', onclick: () => pick.value ? act('admin.assign', { ref: u.ref, clientId: pick.value }) : toast('Pick a client.') }, 'Make card'),
          h('button', { class: 'btn btn--ghost btn--sm', onclick: () => act('admin.ignore', { ref: u.ref }) }, 'Ignore')));
    }));
  }

  /* ---------- drag (pointer events: mouse and touch; drag starts on the grip) ---------- */
  function sortable(lists, opts) {
    lists.forEach(list => {
      list.addEventListener('keysorted', () => opts.onEnd(null, list, list));
      list.addEventListener('pointerdown', e => {
        const grip = e.target.closest('.grip');
        if (!grip || e.button > 0) return;
        const item = grip.closest('[data-key]');
        const from = item.parentElement;
        const sx = e.clientX, sy = e.clientY;
        let ph = null, dx = 0, dy = 0;
        grip.setPointerCapture(e.pointerId);
        const move = ev => {
          if (!ph) {
            if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
            const rect = item.getBoundingClientRect();
            dx = sx - rect.left; dy = sy - rect.top;
            ph = item.cloneNode(true); ph.classList.add('ph'); ph.style.height = rect.height + 'px';
            item.after(ph);
            Object.assign(item.style, { width: rect.width + 'px', left: rect.left + 'px', top: rect.top + 'px' });
            item.classList.add('lift'); document.body.classList.add('dragging');
          }
          ev.preventDefault();
          item.style.left = (ev.clientX - dx) + 'px'; item.style.top = (ev.clientY - dy) + 'px';
          const under = document.elementFromPoint(ev.clientX, ev.clientY);
          const target = under && under.closest('[data-list]');
          if (target && lists.includes(target)) {
            const sibs = [...target.querySelectorAll(':scope > [data-key]')].filter(x => x !== item);
            const before = sibs.find(x => { const r = x.getBoundingClientRect(); return ev.clientY < r.top + r.height / 2; });
            before ? target.insertBefore(ph, before) : target.append(ph);
          }
          if (ev.clientY < 60) scrollBy(0, -12); else if (ev.clientY > innerHeight - 60) scrollBy(0, 12);
          const board = item.closest('.board') || from.closest('.board');   // wide boards scroll sideways while dragging
          if (board) { const b = board.getBoundingClientRect(); if (ev.clientX > b.right - 60) board.scrollLeft += 14; else if (ev.clientX < b.left + 60) board.scrollLeft -= 14; }
        };
        const up = () => {
          grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up);
          if (!ph) return;
          const to = ph.parentElement;
          ph.replaceWith(item); item.classList.remove('lift'); item.removeAttribute('style'); document.body.classList.remove('dragging');
          opts.onEnd(item, from, to);
        };
        grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
      });
    });
  }

  /* ---------- start ---------- */
  const hash = location.hash.match(/^#t=([A-Za-z0-9]+)$/);
  if (hash) {
    history.replaceState(null, '', location.pathname + location.search);
    finish(api('redeem', { token: hash[1] }));
  } else if (session) load();
  else showSignIn();
})();
