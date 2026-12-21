/* JCG queue page. Holds no data of its own: everything comes from the Apps Script web app after sign-in.
   Every value from the server is placed with textContent, never as HTML. */
(() => {
  'use strict';
  const CFG = window.QUEUE_CONFIG || {};
  const STATUSES = ['Queue', 'Active', 'Review', 'Delivered'];
  const CLS = { 'Queue': 's-nxt', 'Active': 's-act', 'Review': 's-rev', 'Delivered': 's-done' };
  const KEY = CFG.sessionKey || 'jcgq.session', CKEY = 'jcgq.client';
  const BOARD = 'jcgq.board';   // the last board this browser saw (load)
  const $ = id => document.getElementById(id);
  let session = localStorage.getItem(KEY) || '';
  let state = null;        // last response
  let mine = null;         // who is signed in: name, photo, email choices, billing
  let filter = '';         // admin client filter
  let tab = 'queue';       // admin tab
  let pending = [];        // new requests still being saved: {clientId, title, details, files, key, note, failed}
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
  /** Typed text with its web addresses as links. Text and nodes only, never HTML, and only http(s) addresses.
   *  Without https:// or www. it needs a common ending and a path (dropbox.com/s/…), so "and/or" or "logo.ai" stay text. */
  const URLS = /(?:https?:\/\/|www\.)[^\s<>"“”]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|io|co|app|studio|design|dev|me|ly|be|gl|us|uk|ca)\/[^\s<>"“”]+/gi;
  function linked(text) {
    text = String(text == null ? '' : text);
    const out = []; let at = 0;
    for (const m of text.matchAll(URLS)) {
      let u = m[0];
      if (m.index && /[\w@.\/-]/.test(text[m.index - 1])) continue;                 // the tail of an email address or a longer word
      for (;;) {                                                                  // the sentence's own punctuation isn't part of the address
        const end = u.slice(-1);
        if (/[.,;:!?'’*_]/.test(end) || (end === ')' && u.split(')').length > u.split('(').length) || (end === ']' && !u.includes('['))) u = u.slice(0, -1); else break;
      }
      let url; try { url = new URL(/^https?:/i.test(u) ? u : 'https://' + u); } catch (e) { continue; }
      if (!/^https?:$/.test(url.protocol) || !url.hostname.includes('.')) continue;
      out.push(text.slice(at, m.index), h('a', { class: 'lk', href: url.href, target: '_blank', rel: 'noopener noreferrer', onclick: e => e.stopPropagation() }, u));
      at = m.index + u.length;
    }
    return out.concat(text.slice(at)).filter(x => x !== '');
  }
  // plan load as cells: one per active slot, filled while in use, signal when over
  function meter(used, limit) {
    const n = Math.max(limit || 1, used);
    return h('span', { class: 'meter' + (used > limit ? ' is-over' : ''), role: 'img', 'aria-label': 'Active ' + used + ' of ' + limit },
      Array.from({ length: n }, (_, i) => h('i', { class: i < used ? 'on' : '' })));
  }
  // a yes/no in the page's own style instead of the browser's grey confirm box
  function ask(title, text, yes, no = 'Cancel') {
    return new Promise(done => {
      const d = h('dialog', { class: 'ask' });
      const end = v => { d.close(); d.remove(); done(v); };
      d.append(h('form', { method: 'dialog' }, h('h2', { class: 'mid', text: title }), h('p', { text }),
        h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => end(false) }, no),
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
  const frozen = () => ['busy', 'stale'].some(c => document.body.classList.contains(c));   // stale: the last board this browser saw, until the fresh one is in
  // one change at a time: while Google saves (a few seconds), clicks and Enter/Space are swallowed so nothing is added or moved twice
  ['click', 'pointerdown', 'submit'].forEach(t => document.addEventListener(t, e => {
    if (frozen() && !e.target.closest('.bar')) { e.preventDefault(); e.stopPropagation(); }
  }, true));
  document.addEventListener('keydown', e => {
    if (frozen() && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ---------- signed in or not: signing in happens on /login/ ---------- */
  function signOut(msg) {
    if (localStorage.getItem(KEY) === session) localStorage.removeItem(KEY);   // never a newer session another tab just saved
    localStorage.removeItem(BOARD);
    session = ''; state = null;
    if (msg) sessionStorage.setItem('jcgq.msg', msg);
    location.replace('../login/' + goto);
  }
  addEventListener('storage', e => {
    if (e.key !== KEY || !session) return;
    if (e.newValue) session = e.newValue; else signOut();   // renewed, or logged out, in another tab
  });
  addEventListener('pageshow', e => { if (e.persisted && !localStorage.getItem(KEY)) signOut(); });   // back button after logging out

  /* ---------- load ---------- */
  /** Where an emailed link points: one request (#r=…) or the account window. Signing in first keeps it, for half an hour (login.js). */
  let goto = '';
  function readGoto() {
    let kept = ''; try { const k = JSON.parse(localStorage.getItem('jcgq.goto') || '{}'); if (Date.now() - k.t < 18e5) kept = String(k.to); } catch (e) { /* not ours */ }
    localStorage.removeItem('jcgq.goto');
    const ok = [location.hash, kept].find(x => /^#(r=[^&\s]{1,120}|account)$/.test(x)) || '';
    if (location.hash === ok && ok) history.replaceState(null, '', location.pathname);
    return ok;
  }
  function follow() {
    const to = goto; goto = '';
    if (!to) return;
    if (to === '#account') { if (!mine.admin) openAccount(); return; }
    let key; try { key = decodeURIComponent(to.slice(3)); } catch (e) { return; }
    if (!mine.admin) { openRequest(key); return; }
    const r = state.requests.find(x => x.key === key); if (r) openCard(r);
  }
  addEventListener('hashchange', () => { const to = readGoto(); if (to && mine && state) { goto = to; if ($('dlg').open) $('dlg').close(); follow(); } });
  /** The board never changes under someone's hand: wait until they let go and any save is done. */
  const held = () => ['pressing', 'dragging', 'busy'].some(c => document.body.classList.contains(c));
  let drops = 0;
  async function letGo() { while (held()) await new Promise(ok => setTimeout(ok, 100)); }
  /** A list that arrives after a card was moved is already out of date, so it is asked for again. */
  async function latest(get) {
    for (;;) { const was = drops, out = await get(); await letGo(); if (drops === was) return out; }
  }
  /** The last board this browser saw, shown the moment the page opens while the fresh one loads (Google takes a few seconds).
      Only for the same sign-in, and gone on signing out. */
  function saveBoard() { try { if (session && mine && state) localStorage.setItem(BOARD, JSON.stringify({ session, mine, state })); } catch (e) { /* full or private: no head start next time */ } }
  addEventListener('pagehide', saveBoard);
  let opened = false;
  async function load() {
    const back = location.hash === '#cancelled';
    if (back) history.replaceState(null, '', location.pathname);
    document.body.classList.add('loading');
    let last = null; try { last = JSON.parse(localStorage.getItem(BOARD) || 'null'); } catch (e) { /* not ours */ }
    if (!opened && last && last.session === session && last.mine && last.state && !back) {   // only as the page opens: later reloads keep what's on screen
      mine = last.mine; state = last.state; renderMe(); if (mine.admin) renderAdmin(); else renderClient();
      document.body.classList.add('stale'); $('status').textContent = 'Updating…';
    } else $('status').textContent = 'Loading…';
    opened = true;
    try {
      if (back) await api('account.refresh', { clientId: localStorage.getItem(CKEY) || '' }).catch(() => {});   // so the new status shows now, not at the next 15-minute check
      const me = await api('me', { board: true, clientId: localStorage.getItem(CKEY) || '' });   // the board comes with it: one wait, not two
      if (me.error) throw new Error(me.error);
      if (me.board && me.board.error) throw new Error(me.board.error);
      if (me.renew && localStorage.getItem(KEY)) { session = me.renew; localStorage.setItem(KEY, session); }   // each visit keeps you signed in longer
      let first = me.board; delete me.board;
      const board = again => { const b = first; first = null; return b ? Promise.resolve(b) : again(); };
      mine = me; renderMe();
      if (me.admin) { state = await latest(() => board(() => api('admin.list'))); renderAdmin(); }
      else {
        const pick = me.clients.some(c => c.id === localStorage.getItem(CKEY)) ? localStorage.getItem(CKEY) : me.clients[0].id;
        state = await latest(() => board(() => api('list', { clientId: pick }))); state.mine = me.clients; renderClient();
        if (back) welcomeBack();
      }
      $('status').textContent = ''; saveBoard(); follow();
    } catch (e) { if (session) $('status').textContent = e.message; }
    document.body.classList.remove('stale');
    if (session) document.body.classList.remove('loading');
  }

  /* ---------- the person signed in: photo, menu, account, subscription ---------- */
  const myClient = () => mine.clients.filter(c => state && state.client && c.id === state.client.id)[0] || mine.clients[0];
  function renderMe() {
    const box = $('me'), admin = mine.admin, face = () => avatar(mine.name || mine.email, admin && CFG.jcPhoto ? CFG.jcPhoto : mine.pic, mine.email);
    const item = (text, go) => h('button', { type: 'button', role: 'menuitem', tabindex: -1, onclick: () => { shut(); go(); } }, text);
    const items = [admin ? null : item('Account', openAccount), admin ? null : item('Subscription', openSubscription), item('Logout', () => signOut())].filter(Boolean);
    const menu = h('div', { class: 'menu ticks', id: 'memenu', hidden: true },
      h('p', { class: 'who' }, mine.name ? h('b', { text: mine.name }) : null, h('span', { text: mine.email })),
      h('div', { role: 'menu', 'aria-label': 'Account menu' }, items));
    const btn = h('button', { class: 'face', type: 'button', 'aria-label': 'Account menu', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-controls': 'memenu',
      onclick: e => (menu.hidden ? open(e.detail === 0) : shut()) }, face());
    const outside = e => { if (!box.contains(e.target)) shut(); };
    function open(focus) { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.addEventListener('pointerdown', outside); if (focus) items[0].focus(); }
    function shut() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside); }
    box.onkeydown = e => {
      const i = items.indexOf(document.activeElement);
      if (e.key === 'Escape' && !menu.hidden) { shut(); btn.focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (menu.hidden) open(true); else items[(i + (e.key === 'ArrowDown' ? 1 : items.length - (i < 0 ? 0 : 1))) % items.length].focus(); }
      else if (e.key === 'Tab') shut();
    };
    box.replaceChildren(btn, menu); box.hidden = false;
  }
  /** The shared window, with a title and Close. Returns where the content goes. */
  function panel(title) {
    const dlg = $('dlg'), body = h('div', { class: 'acct' });
    dlg.onclose = null;
    fill(dlg, h('div', { class: 'req-h' }, h('h2', { class: 'mid', text: title }),
      h('button', { class: 'btn btn--ghost btn--sm x', type: 'button', onclick: () => dlg.close() }, 'Close')), body);
    if (!dlg.open) dlg.showModal();
    return body;
  }
  function openAccount() {
    const c = myClient(), body = panel('Account');
    let people = c.notify.slice();
    const name = h('input', { value: mine.name, maxlength: 80, autocomplete: 'name' });
    const tick = (on, text) => { const i = h('input', { type: 'checkbox', checked: on }); return { i, el: h('label', { class: 'tick' }, i, h('span', { text })) }; };
    const review = tick(mine.updates.review, 'When a request is ready for review'), delivered = tick(mine.updates.delivered, 'When a request is delivered');
    const err = h('p', { class: 'err', role: 'alert', hidden: true });
    const say = t => { err.textContent = t || ''; err.hidden = !t; };

    // email: shown as text; changing it sends a link to the new address
    const mail = h('div', { class: 'field' });
    const showMail = note => fill(mail, h('span', { class: 'hud', text: 'Email' }), h('div', { class: 'row-in' }, h('p', { class: 'val', text: mine.email }),
      h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: editMail }, 'Change email')), note ? h('p', { class: 'note', role: 'status', text: note }) : null);
    const editMail = () => {
      const to = h('input', { type: 'email', autocomplete: 'email', 'aria-label': 'New email', placeholder: 'New email', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); send(); } } });
      const send = async () => {
        if (!to.value.trim() || !to.checkValidity()) { say('Enter a valid email address.'); to.focus(); return; }
        say(''); busy(true);
        try {
          const o = await api('account.email', { email: to.value.trim() });
          if (o.error) say(o.error); else showMail('I sent a confirmation link to ' + to.value.trim() + '. It works once and expires in 15 minutes.');
        } catch (e) { say(e.message); }
        busy(false);
      };
      fill(mail, h('span', { class: 'hud', text: 'New email' }), to, h('p', { class: 'note', text: 'Keep using your current email to sign in until you confirm the new one.' }),
        h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: () => { say(''); showMail(); } }, 'Cancel'),
          h('button', { class: 'btn btn--sm', type: 'button', onclick: send }, 'Send confirmation link')));
      to.focus();
    };
    showMail();

    // other people who get the same emails
    const list = h('ul', { class: 'people' });
    const draw = () => { list.hidden = !people.length; fill(list, people.map(e => h('li', {}, h('span', { text: e }),
      h('button', { type: 'button', class: 'rm', 'aria-label': 'Remove ' + e, onclick: () => { people = people.filter(x => x !== e); draw(); add.focus(); } }, '×')))); };
    const add = h('input', { type: 'email', placeholder: 'Email address', 'aria-label': 'Email address', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); take(); } } });
    const take = () => {                                   // false when what's typed isn't an address
      const v = add.value.trim().toLowerCase();
      if (!v && add.checkValidity()) return true;
      if (!add.checkValidity()) { say('Enter a valid email address.'); add.focus(); return false; }
      if (people.length >= 10 && people.indexOf(v) < 0) { say('You can add up to 10 people.'); return false; }
      if (people.indexOf(v) < 0) people.push(v);
      add.value = ''; say(''); draw(); return true;
    };
    draw();

    body.append(h('form', { novalidate: true, onsubmit: async e => {
      e.preventDefault(); if (!take()) return;
      busy(true);
      try {
        const o = await api('account.save', { clientId: c.id, name: name.value, updates: { review: review.i.checked, delivered: delivered.i.checked }, notify: people });
        if (o.error) say(o.error); else { mine = Object.assign(o, { renew: '' }); renderMe(); $('dlg').close(); toast('Saved'); }
      } catch (er) { say(er.message); }
      busy(false);
    } },
      h('label', {}, h('span', { class: 'hud', text: 'Name' }), name), mail,
      h('fieldset', {}, h('legend', { class: 'hud', text: 'Email updates' }), review.el, delivered.el,
        h('p', { class: 'note', text: 'I write and send these updates myself, so they may take a little time. You’ll always get questions about your requests, sign-in links, and Stripe invoices and receipts.' })),
      h('fieldset', {}, h('legend', { class: 'hud', text: 'Others who get updates' }), list,
        h('div', { class: 'row-in' }, add, h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => { take(); add.focus(); } }, 'Add')),
        h('p', { class: 'note', text: 'They get both update emails. They can’t sign in or open your files.' })),
      err, h('div', { class: 'acts' }, h('button', { class: 'btn', type: 'submit' }, 'Save'))));
  }
  /** Straight into this client's billing page at Stripe. If the server can't make that link, Stripe's own sign-in page still works. */
  async function openBilling(e, flow) {
    const btn = e.currentTarget, label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Opening…';
    addEventListener('pageshow', () => { btn.disabled = false; btn.textContent = label; }, { once: true });   // back button from Stripe
    let url = '';
    try { url = (await api('account.billing', { clientId: myClient().id, flow })).url || ''; } catch (err) { if (!session) return; }
    location.href = /^https:\/\/billing\.stripe\.com\//.test(url) ? url : CFG.billingPortal;
  }
  /** On a pause, Stripe thinks the paid time is already over, so say what really happens to the saved days before its page opens. */
  async function openCancel(btn, b) {
    const text = b.saved ? 'If you cancel while paused, your membership ends today and you lose your ' + (b.saved === 1 ? '1 saved day' : b.saved + ' saved days') + '. You can resume first to use those days and cancel anytime during them.'
      : b.usingSaved ? 'If you cancel now, your membership stays active until ' + date(b.next) + ' and you won’t be billed again. Stripe will show today as your end date on the next page, but you keep your saved days.' : '';
    if (text && !await ask('Cancel your membership?', text, 'Continue to cancel', 'Go back')) return;
    openBilling({ currentTarget: btn }, 'cancel');
  }
  function openSubscription() {
    const b = myClient().billing, body = panel('Subscription');
    const line = (k, v) => [h('dt', { class: 'hud', text: k }), h('dd', { text: v })];
    const ended = b.status === 'cancelled', portal = b.mine && /^https:\/\/billing\.stripe\.com\//.test(CFG.billingPortal || '');
    const mailto = (a, z) => h('p', { class: 'note' }, a, h('a', { href: 'mailto:hello@jcg.studio', text: 'hello@jcg.studio' }), z);
    fill(body,
      ended ? h('p', { class: 'err', text: 'Membership ended.' }) : b.status === 'payment failed' ? h('p', { class: 'err', text: 'Payment failed.' }) : null,
      h('dl', { class: 'facts' }, b.plan ? line('Plan', b.plan) : null,
        b.mine && b.amount ? line('Price', '$' + b.amount.toLocaleString('en-US') + ' per month') : null,
        b.mine && b.next && !ended ? line({ 'cancelling at period end': 'Membership ends', 'pausing at period end': 'Pause starts' }[b.status] || 'Next billing date', date(b.next)) : null),
      b.saved ? h('p', { text: 'You have ' + days(b.saved) + ' saved and can still add requests while paused.' }) : null,
      portal ? h('p', { class: 'links' }, b.saved ? h('button', { class: 'btn', type: 'button', onclick: () => openResume(b) }, 'Resume membership') : null,
        h('button', { class: 'btn' + (b.saved ? ' btn--ghost' : ''), type: 'button', onclick: e => openBilling(e) }, 'Manage subscription')) : null,
      portal && b.usingSaved ? h('p', { class: 'note', text: 'You’ve paused once this paid month and can pause again on ' + date(b.next) + '.' }) : null,
      portal && (b.status === 'active' || b.saved) ? h('p', { class: 'row-in' },
        b.unused ? h('button', { class: 'lk', type: 'button', onclick: () => openPause(b) }, 'Pause membership') : null,
        h('button', { class: 'lk', type: 'button', onclick: e => openCancel(e.currentTarget, b) }, 'Cancel membership')) : null,
      !b.mine && b.contact ? h('p', { class: 'note', text: b.contact + ' manages billing for this membership.' }) : null,
      !portal && (b.mine || !b.contact) ? mailto('Email me at ', ' to change your plan, pause or cancel.') : null);
  }

  const date = s => new Date(s).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const days = n => n + (n === 1 ? ' day' : ' days');

  /** Pause and resume happen here, not at Stripe, because Stripe's own pause throws the unused days away. */
  async function changePlan(form, action, data, done) {
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const o = await api(action, Object.assign({ clientId: myClient().id }, data));
      if (o.error) throw new Error(o.error);
      mine = Object.assign(o, { renew: '' }); renderMe(); $('dlg').close(); toast(done(myClient().billing), 6000);
    } catch (err) { btn.disabled = false; toast(err.message, 6000); }
  }
  function openPause(b) {
    const note = h('textarea', { rows: 3, maxlength: 1000, 'aria-label': 'Anything else? (optional)', placeholder: 'Anything else? (optional)' });
    let reason = '';
    const picks = ['I’m between projects', 'I need to cut costs for now', 'I’m waiting on a decision', 'I’m taking time off'].map(t =>
      h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', onclick: e => {
        reason = reason === t ? '' : t; picks.forEach(p => p.setAttribute('aria-pressed', String(p === e.currentTarget && !!reason)));
      } }, t));
    fill(panel('Pause your membership?'), h('p', { text: 'Billing stops and your ' + (b.unused === 1 ? '1 unused day never expires' : b.unused + ' unused days never expire') + '. You can pause once per paid month.' }),
      h('form', { onsubmit: e => { e.preventDefault(); changePlan(e.target, 'account.pause', { reason, comment: note.value }, () => 'Membership paused. Your unused days are saved.'); } },
        h('fieldset', {}, h('legend', { text: 'Would you like to share why you’re pausing?' }), h('div', { class: 'chips' }, picks)), note,
        h('div', { class: 'acts' }, h('button', { class: 'btn', type: 'submit' }, 'Pause membership'))));
  }
  function openResume(b) {
    const next = date(Date.now() + b.saved * 86400000);
    fill(panel('Resume your membership?'), h('p', { text: 'I’ll get back to your requests, and your next bill comes on ' + next + ' when your saved days run out.' }),
      h('form', { onsubmit: e => { e.preventDefault(); changePlan(e.target, 'account.resume', {}, n => 'Membership resumed. Next bill on ' + date(n.next) + '.'); } },
        h('div', { class: 'acts' }, h('button', { class: 'btn', type: 'submit' }, 'Resume membership'))));
  }

  /** Back from cancelling at Stripe, which returns here with #cancelled. */
  function welcomeBack() {
    const b = myClient().billing;
    if (b.status === 'cancelling at period end') fill(panel('Membership cancelled'), h('p', { text: 'Your membership stays active until ' + date(b.next) + '.' }));
    else if (b.status === 'cancelled') fill(panel('Membership cancelled'));
  }

  /* ---------- client view ---------- */
  const wide = matchMedia('(min-width: 900px)');                                  // all four columns fit; below that they stack
  const STACKED = ['Active', 'Review', 'Queue', 'Delivered'];      // stacked: what's happening now comes first
  wide.addEventListener('change', () => redraw());
  /** One column, the same for JC and for clients. */
  /** First visit: how it works, in three steps, above the board. "Got it" hides it on this browser; "How it works" brings it back.
      Words by ChatGPT (operations/request-system/copy/welcome-chatgpt-v1.json). */
  const WELCOME = {
    title: 'How your queue works', intro: 'You set the priorities. I’ll take it from there.',
    steps: c => [
      ['Send a request', [   // words by ChatGPT: copy/welcome-step1-chatgpt-v1.json
        h('p', { text: 'Choose whichever works best for you with the tools you already use.' }),
        h('ul', { class: 'w-ways' }, [h('li', { text: 'Click “New request” at the top.' }),
          c.ask ? h('li', {}, 'Email ', h('b', { text: c.ask }), ' from an address on your account.') : null,
          c.text ? h('li', { text: 'Send me a text.' }) : null,
          c.slack ? h('li', { text: 'Message me in your shared Slack channel.' }) : null]),
        h('p', { text: 'My AI and I collect every request here so nothing gets lost. I use this page to track the work, but you don’t have to.' })]],
      ['Set the order', 'Drag requests into priority order. I start at the top, ' + (c.limit > 1 ? 'two' : 'one') + ' at a time.'],
      ['Review the work', 'Approve the work or ask for changes as often as needed. Once approved, final files go in your folder.'],
    ],
    gotIt: 'Got it', reopen: 'How it works',
    empty: { Queue: 'New requests appear here. Drag to set their order.', Active: 'Requests appear here when I start working on them.',
             Review: 'Finished work appears here for your review.', Delivered: 'Approved work appears here with your final files.' },
  };
  const welcomed = () => { try { return localStorage.getItem('jcgq.welcomed:' + mine.email) === '1'; } catch (e) { return false; } };
  function setWelcomed(on) { try { if (on) localStorage.setItem('jcgq.welcomed:' + mine.email, '1'); else localStorage.removeItem('jcgq.welcomed:' + mine.email); } catch (e) { /* private window */ } renderClient(); }
  function welcomeCard(c) {
    return h('section', { class: 'welcome', 'aria-labelledby': 'w-t' },
      h('div', { class: 'w-top' }, h('div', {}, h('h2', { class: 'mid', id: 'w-t', text: WELCOME.title }), h('p', { text: WELCOME.intro })),
        h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: () => { setWelcomed(true); $('client').querySelector('.btn').focus(); } }, WELCOME.gotIt)),
      h('ol', { class: 'w-steps' }, WELCOME.steps(c).map((x, i) => h('li', {}, h('span', { class: 'hud', text: '0' + (i + 1) + '  ' + x[0] }), typeof x[1] === 'string' ? h('p', { text: x[1] }) : x[1]))));
  }
  function column(st, count, list, foot) {
    return h('section', { class: 'col ' + CLS[st], 'aria-label': st }, h('header', { class: 'col-h' }, h('span', { class: 'hud st', text: st }), h('span', { class: 'mid n', text: String(count) })), list, foot);
  }
  function renderClient() {
    const root = $('client'); root.hidden = false; $('admin').hidden = true;
    const c = state.client; if (order) applyOrder();
    const reqs = state.requests;
    // the form stays as it is when the list redraws, so a second request can be typed while the first one saves
    const slot = $('addslot') || h('div', { id: 'addslot' }), typing = slot.contains(document.activeElement) ? document.activeElement : null;
    const active = reqs.filter(r => r.status === 'Active').length;
    const head = h('div', { class: 'q-head' },
      h('div', {}, h('h1', { class: 'mid', text: c.name }),
        h('p', { class: 'hud load' }, meter(active, c.limit), h('span', { text: [c.plan, 'Active ' + active + ' of ' + c.limit, c.pace].filter(Boolean).join(' · ') }))),
      state.mine && state.mine.length > 1 ? h('select', { 'aria-label': 'Queue', onchange: e => { localStorage.setItem(CKEY, e.target.value); load(); } },
        state.mine.map(m => h('option', { value: m.id, selected: m.id === c.id, text: m.name }))) : null,
      c.readOnly ? null : h('button', { class: 'btn', onclick: () => openAdd(root) }, 'New request'));
    const held = document.activeElement && document.activeElement.closest('#client .grip'), heldKey = held && held.closest('[data-key]').dataset.key;
    const lists = [];
    const cols = (wide.matches ? STATUSES : STACKED).map(st => {
      const rows = reqs.filter(r => r.status === st);
      if (st === 'Delivered') rows.sort((x, y) => new Date(y.delivered || 0) - new Date(x.delivered || 0));   // newest first
      const saving = st === 'Queue' ? pending.filter(p => !p.key && p.clientId === c.id) : [];
      if (!wide.matches && !rows.length && !saving.length && st !== 'Queue') return null;
      const canDrag = !c.readOnly && (st === 'Queue' ? wide.matches || rows.length > 1 : st === 'Review' && wide.matches);   // stacked columns: Approve is in the request
      const list = h('div', { class: 'list', 'data-list': st });
      rows.forEach((r, i) => list.append(clientCard(r, st === 'Queue' ? i + 1 : 0, canDrag)));
      saving.forEach(p => list.append(pendingCard(p)));
      lists.push(list);
      const hint = !rows.length && !saving.length ? (c.readOnly ? '' : WELCOME.empty[st]) : !canDrag ? '' : st === 'Review' ? 'Drag to Delivered to approve or back to Queue to request changes.' : rows.length > 1 ? 'Drag to reorder' : '';
      return column(st, rows.length + saving.length, list, hint ? h('p', { class: 'hud hint', text: hint }) : null);
    });
    if (!c.readOnly) sortable(lists, {
      allow: item => item.parentElement.dataset.list === 'Review',
      blocked: item => { if (item.parentElement.dataset.list === 'Queue') toast('I move requests to Active when I start them. You can drag to reorder your Queue.', 6000); },
      onEnd: clientDrop,
    });
    root.replaceChildren(h('div', { class: 'q' }, head,
      c.readOnly ? h('p', { class: 'ro', text: 'Your membership ended. You can still view your queue and open delivered files.' }) : null,
      c.readOnly || welcomed() ? null : welcomeCard(c),
      slot, h('div', { class: 'board' }, cols),
      h('p', { class: 'note ways' }, 'All your requests appear here, however you send them.',
        c.readOnly || !welcomed() ? null : [' ', h('button', { class: 'linkish', type: 'button', onclick: () => { setWelcomed(false); scrollTo({ top: 0, behavior: 'smooth' }); } }, WELCOME.reopen)])));
    if (typing && root.contains(typing)) typing.focus();
    if (heldKey) { const g = root.querySelector('[data-key="' + CSS.escape(heldKey) + '"] .grip'); if (g) g.focus({ preventScroll: true }); }   // arrow keys can go on
    root.querySelectorAll('.card').forEach((r, i) => r.style.setProperty('--i', i));
    settle(root);
  }
  const many = (n, one, word) => (n ? (n === 1 ? one : n + word) : '');
  const counted = r => [many(r.files, '1\u00a0file', '\u00a0files'), many(r.comments, '1\u00a0comment', '\u00a0comments')];
  const added = s => (!s ? '' : new Date(s).toDateString() === new Date().toDateString() ? 'Added today' : 'Added ' + day(s));
  /** A request still on its way: shown at once, so nobody waits for Google. */
  function pendingCard(p) {
    const drop = () => { pending = pending.filter(x => x !== p); renderClient(); };
    return h('article', { class: 'card is-pending', 'aria-busy': String(!p.failed) },
      h('p', { class: 'tt', text: p.title }),
      h('p', { class: 'meta hud' + (p.failed ? ' err' : ''), role: 'status', text: p.failed ? ('Request not saved. ' + p.why).trim() : 'Saving…' }),
      p.failed ? h('div', { class: 'acts' },
        h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: drop }, 'Discard'),
        h('button', { class: 'btn btn--sm', type: 'button', onclick: () => saveNew(p) }, 'Try again')) : null);
  }
  /** place: 1 is the next one up, 0 outside the Queue column. */
  function clientCard(r, place, canDrag) {
    const up = pending.find(p => p.key === r.key);      // saved, files still uploading
    const open = e => { if (!e.target.closest('.grip')) openRequest(r.key); };
    const date = r.status === 'Delivered' && r.delivered ? 'Delivered ' + day(r.delivered) : added(r.created);
    return h('article', { class: 'card ticks' + (canDrag ? ' drags' : ''), 'data-key': r.key, tabindex: 0, role: 'button', 'aria-label': r.id + ' ' + r.title + ', ' + r.status + (place ? ', number ' + place : ''),
                          onclick: open, onkeydown: e => { if (e.key === 'Enter' && e.target === e.currentTarget) open(e); } },
      shot(r),
      h('p', { class: 'hud who', text: (place ? '#' + place + ' · ' : '') + r.id }),
      h('p', { class: 'tt', title: r.title, text: r.title }),
      h('p', { class: 'meta hud', title: when(r.created), text: up && up.note || [date].concat(counted(r)).filter(Boolean).join(' · ') }),
      r.waiting ? h('p', { class: 'meta hud wait', text: 'Waiting on you' }) : null,
      r.changes ? h('p', { class: 'meta hud wait', text: 'Changes requested' }) : null,
      canDrag && !place ? h('span', { class: 'grip', 'aria-hidden': 'true' }) : canDrag ? h('button', { class: 'grip', 'aria-label': 'Move ' + r.id + ' (arrow keys)', onkeydown: keyMove }) : null);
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
  /** A new order shows at once and saves behind the scenes, so the next card can be moved straight away. Only the latest order is sent. */
  let order = null;
  function applyOrder() {
    if (state.client.id !== order.id) return;
    const at = r => { const i = order.keys.indexOf(r.key); return i < 0 ? 1e9 : i; }, queued = r => r.status === 'Queue';
    state.requests = state.requests.filter(r => !queued(r)).concat(state.requests.filter(queued).sort((a, b) => at(a) - at(b)));
  }
  function saveClientOrder(list) {
    order = { id: state.client.id, keys: [...list.querySelectorAll('[data-key]')].map(x => x.dataset.key) };
    renderClient();
    lane = lane.then(async () => {
      const o = order; if (!o || o.sent) return;
      o.sent = true;
      let out; try { out = await api('reorder', { clientId: o.id, keys: o.keys }); } catch (e) { out = { error: e.message }; }
      if (!session || order !== o) return;                       // signed out, or moved again meanwhile
      order = null;
      if (out.error) { toast(out.error, 6000); return load(); }
      if (state.client.id === o.id) { const mine = state.mine; state = out; state.mine = mine; }
      return redraw();
    });
  }
  /** Reordering their queue, or the same Approve and Request changes a request in Review has when opened. */
  async function clientDrop(item, from, to) {
    if (from === to) { from.dataset.list === 'Queue' ? saveClientOrder(to) : renderClient(); return; }
    const r = state.requests.find(x => x.key === item.dataset.key), st = to.dataset.list;
    if (st !== 'Delivered') { renderClient(); openRequest(r.key, true); return; }
    if (!await ask('Approve ' + r.id + '?', r.title + ' is marked delivered.', 'Approve')) { renderClient(); return; }
    busy(true);
    try { const o = await api('review', { key: r.key, decision: 'approve', text: '' }); toast(o.error || 'Delivered. Files ready.'); } catch (e) { toast(e.message); }
    busy(false); load();
  }
  function openAdd(root) {
    const slot = $('addslot'); if (slot.firstChild) return;
    const t = h('input', { placeholder: 'What do you need?', maxlength: 140, required: true });
    const d = h('textarea', { placeholder: 'Details, links, deadline (optional)', maxlength: 5000 });
    const files = fileInput();
    const f = h('form', { class: 'add', onsubmit: e => {
      e.preventDefault(); if (!t.value.trim()) return;
      slot.replaceChildren();
      saveNew({ clientId: state.client.id, title: t.value.trim(), details: d.value, files: [...files.input.files] });
    } }, t, d, files.el, h('div', { class: 'acts' },
      h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => slot.replaceChildren() }, 'Cancel'),
      h('button', { class: 'btn', type: 'submit' }, 'Add to queue')));
    slot.replaceChildren(f); t.focus();
  }

  /** Saves a new request behind the scenes, one at a time, then its files. The row says how it's going. */
  let lane = Promise.resolve();
  function saveNew(p) {
    p.failed = false;
    if (!pending.includes(p)) pending.push(p);
    renderClient();
    lane = lane.then(async () => {
      let out;
      try { out = await api('add', { clientId: p.clientId, title: p.title, details: p.details }); } catch (e) { out = { error: 'connection' }; }
      if (!session) return;                                      // signed out meanwhile
      if (out.error) { p.failed = true; p.why = out.error === 'connection' ? '' : out.error; return redraw(); }   // a browser's own network message helps nobody
      p.key = out.added;
      if (state.client.id === p.clientId) { const mine = state.mine; state = out; state.mine = mine; }
      if (!p.files.length) { pending = pending.filter(x => x !== p); toast('Added to your queue.', 3000); return redraw(); }
      const bad = await uploadAll(p.key, p.files, (i, n) => { p.note = 'Uploading ' + i + ' of ' + n + '…'; redraw(); });
      pending = pending.filter(x => x !== p);
      const r = state && state.requests.find(x => x.key === p.key);
      if (r) r.files = Math.max(r.files || 0, p.files.length - bad.length);
      toast(bad.length ? 'Added. ' + bad.join(' ') : 'Added to your queue.', bad.length ? 8000 : 3000);
      return redraw();
    });
  }
  /** Redraw, but never under someone's finger mid-drag. */
  async function redraw() {
    while (['pressing', 'dragging'].some(c => document.body.classList.contains(c))) await new Promise(ok => setTimeout(ok, 100));
    if (state && state.client) renderClient();
  }
  addEventListener('beforeunload', e => { if ((pending.length || order) && session) e.preventDefault(); });   // the browser asks before losing one

  /* ---------- pictures on delivered cards ---------- */
  const shots = new Map();      // request key → picture ('' = none), kept while the page is open
  const wanted = new Set(); let fetching = false;
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); wanted.add(e.target.dataset.shot); setTimeout(loadShots); } }), { rootMargin: '300px' });
  /** Room for the picture straight away, so cards don't jump when it arrives. Only cards near the screen are asked for. */
  function shot(r) {
    if (r.status !== 'Delivered' || shots.get(r.key) === '') return null;
    const el = h('div', { class: 'shot', 'data-shot': r.key });
    if (shots.has(r.key)) paint(el, shots.get(r.key)); else seen.observe(el);
    return el;
  }
  function paint(el, src, fresh) {
    if (!src) { el.remove(); return; }
    const img = h('img', { src, alt: '', draggable: 'false' });
    img.onload = () => { const w = img.naturalWidth / img.naturalHeight; if (w > 2.2) img.className = 'whole'; };   // a wide logo is shown whole, not cropped
    img.onerror = () => el.remove();
    el.replaceChildren(img); el.classList.add('is-in'); el.classList.toggle('is-new', !!fresh);   // fades in once, not on every redraw
  }
  async function loadShots() {
    if (fetching || !wanted.size) return;
    fetching = true;
    const keys = [...wanted].slice(0, 6); keys.forEach(k => wanted.delete(k));
    let got = {};
    try { got = (await api(state.admin ? 'admin.shots' : 'shots', { keys })).shots || {}; } catch (e) { /* the card is fine without it */ }
    keys.forEach(k => { if (!shots.has(k)) shots.set(k, got[k] || ''); document.querySelectorAll('[data-shot="' + CSS.escape(k) + '"]').forEach(el => paint(el, shots.get(k), true)); });
    fetching = false; loadShots();
  }
  /** JC's own screenshot: pasted or chosen, made small here before it's sent. */
  async function small(file) {
    const b = await createImageBitmap(file), k = Math.min(1, 800 / b.width), c = h('canvas', { width: Math.round(b.width * k), height: Math.round(Math.min(b.height, b.width * 1.5) * k) });
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, b.width * k, b.height * k);
    return c.toDataURL('image/jpeg', .82);
  }
  function shotBox(r) {
    const view = h('div', { class: 'shot' }), input = h('input', { type: 'file', accept: 'image/*', class: 'files-in' });
    const show = () => { view.hidden = !shots.get(r.key); if (shots.get(r.key)) paint(view, shots.get(r.key)); };
    const use = async file => {
      if (!file) return;
      let src; try { src = await small(file); } catch (e) { toast('That image can’t be read. Try a PNG or JPG.'); return; }
      busy(true);
      try {
        const o = await api('admin.shot', { key: r.key, mime: 'image/jpeg', data: src.split(',')[1] });
        if (o.error) toast(o.error); else { shots.set(r.key, src); show(); renderAdmin(); toast('Picture saved.'); }
      } catch (e) { toast(e.message); }
      busy(false); input.value = '';
    };
    input.addEventListener('change', () => use(input.files[0]));
    show();
    return h('div', { class: 'shotbox', onpaste: e => { const f = [...e.clipboardData.files].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); use(f); } } },
      view, h('label', { class: 'files' }, input, h('span', { class: 'btn btn--ghost btn--sm', text: 'Choose picture' }), h('input', { class: 'paste', readonly: true, placeholder: 'or paste a screenshot here', 'aria-label': 'Paste a screenshot' })),
      h('p', { class: 'note', text: 'Shows on the Delivered card. If you skip it, the newest image in the Drive folder is used.' }));
  }

  /* ---------- one request, client side ---------- */
  const fill = (el, ...kids) => el.replaceChildren(...kids.flat(2).filter(Boolean));   // replaceChildren would print null as text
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
  async function uploadAll(key, list, each) {
    const bad = [], all = [...(list || [])]; let last = null;
    for (const f of all) {
      if (each) each(all.indexOf(f) + 1, all.length);
      if (f.size > MAX_MB * 1048576) { bad.push(f.name + ' is over ' + MAX_MB + ' MB; paste a link to it instead.'); continue; }
      try { const out = await api('attach', { key, name: f.name, mime: f.type, data: await readB64(f) }); if (out.error) bad.push(out.error); else last = out; }
      catch (e) { bad.push(f.name + ': ' + e.message); }
    }
    bad.last = last;
    return bad;
  }
  async function openRequest(key, change) {
    const dlg = $('dlg');
    dlg.replaceChildren(h('p', { class: 'note', text: 'Loading…' })); dlg.showModal();
    try {
      const out = await api('detail', { key });
      if (out.error) { dlg.close(); toast(out.error); return; }
      showRequest(out, change);
    } catch (e) { dlg.close(); toast(e.message); }
  }
  function showRequest(out, change) {
    const dlg = $('dlg'), r = out.request;
    const close = h('button', { class: 'btn btn--ghost btn--sm x', type: 'button', onclick: () => dlg.close() }, 'Close');
    dlg.onclose = () => { dlg.onclose = null; load(); };   // status or waiting may have changed
    const head = h('div', { class: 'req-h' }, h('p', { class: 'hud' }, h('span', { class: 'pill hud ' + CLS[r.status], text: r.status }), h('span', { text: r.id })), close);
    const body = h('div', { class: 'req-b' });
    const view = () => fill(body,
      h('h2', { class: 'mid' }, linked(r.title)),
      r.details ? h('p', { class: 'det' }, linked(r.details)) : null,
      r.waiting ? h('p', { class: 'wait hud', text: 'Waiting on you' }) : null,
      r.folder || r.theirLink ? h('div', { class: 'links' },
        r.folder ? h('a', { class: 'btn btn--sm', href: r.folder, target: '_blank', rel: 'noopener' }, 'Open files') : null,
        r.theirLink ? h('a', { class: 'btn btn--ghost btn--sm', href: r.theirLink, target: '_blank', rel: 'noopener' }, 'Your copy') : null) : null,
      r.canReview ? reviewBox(r, change) : null,
      r.status === 'Delivered' ? h('p', { class: 'note' }, 'Have a minute to share how this went? ', h('a', { class: 'lk', href: '../review/', text: 'Leave a review' })) : null,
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
  function reviewBox(r, change) {
    const box = h('div', { class: 'review' });
    const send = async (decision, text) => {
      busy(true);
      try {
        const o = await api('review', { key: r.key, decision, text });
        if (o.error) toast(o.error); else { showRequest(o); toast(decision === 'approve' ? 'Delivered. Files ready.' : o.landed === 'Queue' ? 'Your request is first in your Queue.' : 'Your request is back in Active.'); }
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
    if (change) { changes(); setTimeout(() => { const t = box.querySelector('textarea'); if (t) t.focus(); }); } else box.replaceChildren(...buttons());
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
      body: m.file ? h('p', { class: 'file', text: m.file }) : h('pre', {}, linked(m.text)),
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
          h('pre', { title: 'Click to show all', onclick: e => e.currentTarget.classList.toggle('open') }, linked(l.body)),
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
      return column(st, list.children.length, list);
    });
    const el = h('div', { class: 'board' }, cols);
    sortable(lists, { onEnd: (item, from, to) => adminDrop(item, from, to) });
    return el;
  }
  function adminCard(r) {
    const c = state.clients.find(x => x.id === r.clientId) || { limit: 1 };
    const over = r.status === 'Active' && c.active > c.limit;
    return h('article', { class: 'card ticks drags' + (r.unread ? ' unread' : ''), 'data-key': r.key, tabindex: 0, onclick: e => { if (!e.target.closest('.grip')) openCard(r); },
                          onkeydown: e => { if (e.key === 'Enter') openCard(r); } },
      shot(r),
      h('p', { class: 'hud who' + (over ? ' over' : ''), title: r.id + ' · ' + clientName(r.clientId), text: (over ? 'Over limit · ' : '') + r.id + ' · ' + clientName(r.clientId) }),
      h('p', { class: 'tt', text: r.title }),
      h('p', { class: 'meta hud', text: [r.source, ago(r.created)].concat(counted(r), r.waiting ? 'waiting on them' : '').filter(Boolean).join(' · ') }),
      r.changes ? h('p', { class: 'meta hud wait', text: 'Changes requested' }) : null,
      r.source !== 'Queue' && !r.summary && r.draftSummary ? h('p', { class: 'meta hud wait', text: 'Check summary' }) : null,
      h('button', { class: 'grip', 'aria-label': 'Drag ' + r.id }),
      r.emailDue ? h('div', { class: 'acts' }, h('button', { class: 'btn btn--sm', type: 'button', onkeydown: e => e.stopPropagation(), onclick: e => { e.stopPropagation(); openEmail(r, r.emailDue); } }, 'Check email')) : null);
  }
  function deliveredToast(d) {
    toast(['Delivered.', d.shared.length ? 'Shared with ' + d.shared.length + '.' : '', d.copied ? 'Copied to their Drive.' : ''].concat(d.problems || []).filter(Boolean).join(' '), 8000);
  }
  const askDeliver = r => ask('Deliver ' + r.id + '?', r.title + ' goes to ' + clientName(r.clientId) + ' and they can open its folder. You check the email before it’s sent.', 'Deliver');
  /** After a move: if that card now has an email waiting, show it. */
  function emailNext(key) { const r = state.requests.find(x => x.key === key); if (r && r.emailDue) openEmail(r, r.emailDue); }

  /* ---------- the email: JC reads the finished thing, then sends it ---------- */
  const SAFE_IMG = /^data:image\/(png|jpeg|webp|gif);base64,/;
  /** Small enough to email, and never taller than it helps: a long screenshot shows its top. */
  async function emailPic(src) {
    const i = new Image(); i.src = src; await i.decode();
    const w = Math.min(1200, i.naturalWidth), k = w / i.naturalWidth, c = h('canvas', { width: w, height: Math.round(Math.min(i.naturalHeight * k, w * .75)) }), x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, w, i.naturalHeight * k);
    return c.toDataURL('image/jpeg', .84);
  }
  async function openEmail(r, kind, words) {
    const dlg = $('dlg'), once = crypto.randomUUID(), question = kind === 'question';
    dlg.onclose = null; dlg.classList.add('mail');
    const tidy = () => { if (dlg.open) return; dlg.classList.remove('mail'); dlg.oncancel = null; dlg.removeEventListener('close', tidy); };   // the card's own late "close" arrives while this is open
    dlg.addEventListener('close', tidy);
    fill(dlg, h('p', { class: 'note', role: 'status', text: 'Loading the email…' }));
    if (!dlg.open) dlg.showModal();
    let m, pic = '';
    const get = async () => { const o = await api('admin.email', { key: r.key, kind }); if (o.error) throw new Error(o.error); m = o; pic = SAFE_IMG.test(o.picture) ? await emailPic(o.picture).catch(() => '') : ''; };
    try { await get(); } catch (e) { dlg.close(); toast(e.message, 6000); return; }
    if (!dlg.open) return;                                    // closed while loading
    const note = h('textarea', { maxlength: 2000, placeholder: question ? 'Your question' : 'A short note from you (optional)' }); note.value = words || m.note;
    const started = note.value;
    const withPic = h('input', { type: 'checkbox', checked: !!pic });
    const frame = h('iframe', { class: 'mailview', title: 'The email as it will look', sandbox: 'allow-same-origin', tabindex: -1 });   // no scripts run in there
    const err = h('p', { class: 'err', role: 'alert', hidden: true }), say = t => { err.textContent = t || ''; err.hidden = !t; };
    const paintMail = () => {
      const d = frame.contentDocument; if (!d || !d.querySelector('.p-note')) return;
      const words = note.value.trim(), cell = d.querySelector('.p-note td + td'), row = d.querySelector('.p-work'), img = row && row.querySelector('img');
      d.querySelector('.p-note').parentElement.hidden = !words;
      cell.replaceChildren(...words.split('\n').flatMap((l, i) => i ? [d.createElement('br'), l] : [l]));
      if (row) { row.parentElement.hidden = !(pic && withPic.checked); if (pic && img.src !== pic) { img.onload = tall; img.src = pic; } }
      tall();
    };
    const tall = () => { const d = frame.contentDocument; if (d && d.body) frame.style.height = d.body.scrollHeight + 'px'; };
    const show = () => { frame.onload = paintMail; frame.srcdoc = m.html; };
    note.addEventListener('input', () => { say(''); paintMail(); }); withPic.addEventListener('change', paintMail);
    const later = async () => {                               // keep what he wrote; the card keeps its Check email button
      if (question) { const words = note.value; dlg.close(); openCard(state.requests.find(x => x.key === r.key) || r, words); return; }
      if (note.value === started) { dlg.close(); return; }
      busy(true);
      try { const o = await api('admin.email.hold', { key: r.key, note: note.value }); if (o.error) say(o.error); else { state = o; dlg.close(); renderAdmin(); toast('Note saved.'); } } catch (e) { say(e.message); }
      busy(false);
    };
    dlg.oncancel = e => { e.preventDefault(); if (!document.body.classList.contains('busy')) later(); };
    const skip = async () => {
      if (!await ask('Skip this email?', 'Nobody at ' + m.client + ' is told about ' + r.id + '.', 'Skip it')) return;
      busy(true);
      try { const o = await api('admin.email.hold', { key: r.key, skip: true }); if (o.error) say(o.error); else { state = o; dlg.close(); renderAdmin(); toast('Skipped.'); } } catch (e) { say(e.message); }
      busy(false);
    };
    const refresh = async () => { await get(); if (!pic) withPic.checked = false; show(); draw(); };
    const startNext = async () => {
      busy(true);
      try { const o = await api('admin.move', { key: m.next.key, status: 'Active' }); if (o.error) say(o.error); else { state = o; renderAdmin(); await refresh(); } } catch (e) { say(e.message); }
      busy(false);
    };
    const send = async () => {
      if (question && !note.value.trim()) { say('Write the question first.'); note.focus(); return; }
      say(''); busy(true); sendBtn.textContent = 'Sending…';
      try {
        const o = await api('admin.email.send', { key: r.key, kind, note: note.value, picture: pic && withPic.checked ? pic.split(',')[1] : '', stamp: m.stamp, once });
        if (o.error === 'changed') { await refresh(); say('Something changed since you opened this. Here’s the new version. Check it and send again.'); }
        else if (o.error) say(o.error);
        else { state = o; dlg.close(); renderAdmin(); toast('Sent to ' + m.to.join(', ') + '.', 6000); }
      } catch (e) { say('I couldn’t tell if that went out. Press Send again: it won’t go twice.'); }
      sendBtn.textContent = 'Send'; busy(false);
    };
    const sendBtn = h('button', { class: 'btn', type: 'button', onclick: send }, 'Send');
    const side = h('div', { class: 'mailside' });
    const draw = () => fill(side,
      h('h2', { class: 'mid', text: question ? 'Email a question' : 'Check the email' }),
      h('dl', { class: 'facts' }, h('dt', { class: 'hud', text: 'To' }), h('dd', {}, m.to.map(x => h('div', { text: x }))), h('dt', { class: 'hud', text: 'Subject' }), h('dd', { text: m.subject })),
      m.reminder ? h('p', { class: 'wait', text: m.reminder }) : null,
      h('label', {}, h('span', { class: 'hud', text: question ? 'Question' : 'Note' }), note),
      pic ? h('label', { class: 'tick' }, withPic, h('span', { text: 'Include the picture' })) : question ? null : h('p', { class: 'note', text: 'No picture found. Add one on the card, or send it without.' }),
      m.next ? h('div', { class: 'nextup' }, h('p', { class: 'note', text: 'Nothing has taken its place yet.' }), h('button', { class: 'btn btn--ghost btn--sm', type: 'button', onclick: startNext }, 'Start ' + m.next.id + ' ' + m.next.title)) : null,
      err,
      h('div', { class: 'acts mailacts' }, question ? null : h('button', { class: 'btn btn--ghost', type: 'button', onclick: skip }, 'Skip'), h('button', { class: 'btn btn--ghost', type: 'button', onclick: later }, question ? 'Back' : 'Later'), sendBtn));
    draw(); fill(dlg, side, h('div', { class: 'mailbox' }, frame)); show();
    if (question) note.focus();
  }
  async function adminDrop(item, from, to) {
    const key = item.dataset.key, status = to.dataset.list;
    const keys = [...to.querySelectorAll('[data-key]')].map(x => x.dataset.key);
    let confirmed = false;
    if (status === 'Delivered' && from !== to) {
      const r = state.requests.find(x => x.key === key);
      confirmed = await askDeliver(r);
      if (!confirmed) { renderAdmin(); return; }
    }
    busy(true); let moved = false;
    try {
      const out = await api('admin.move', { key, status, keys, confirm: confirmed });
      if (out.error) toast(out.error === 'confirm' ? 'Delivery needs a yes first.' : out.error);
      else {
        state = out; moved = from !== to;
        if (out.warning) toast(out.warning, 6000);
        if (out.delivery) deliveredToast(out.delivery);
      }
    } catch (e) { toast(e.message); }
    busy(false); renderAdmin(); if (moved) emailNext(key);
  }
  async function openCard(r, words) {
    const dlg = $('dlg'); dlg.onclose = null;
    const their = h('input', { type: 'url', value: r.theirLink || '', placeholder: 'https://… (their Drive, OneDrive or SharePoint)' });
    // Emailed or texted cards: the client sees only this summary. The filing AI's draft waits here until JC saves it (security review 3).
    const sees = r.source !== 'Queue', draft = sees && !r.summary && !!r.draftSummary;
    const title = h('input', { value: draft && r.draftTitle ? r.draftTitle : r.title, maxlength: 140 });
    const summary = h('textarea', { maxlength: 400, placeholder: 'One or two sentences on what they asked for.' }); summary.value = r.summary || (draft ? r.draftSummary : '');
    const waiting = h('input', { type: 'checkbox', checked: r.waiting });
    const notes = h('textarea', { placeholder: 'Private. Clients never see this.' }); notes.value = r.notes || '';
    const status = h('select', {}, STATUSES.map(s => h('option', { value: s, selected: s === r.status, text: s })));
    const msgs = h('div', {}, h('p', { class: 'note', text: 'Loading messages…' }));
    dlg.replaceChildren(h('form', { method: 'dialog', onsubmit: async e => {
      if (e.submitter && e.submitter.value === 'cancel') return;
      e.preventDefault(); busy(true);
      try {
        // only save fields that changed: each call to Google takes a few seconds
        const said = sees && summary.value.trim() && summary.value.trim() !== (r.summary || '');
        const changed = title.value !== r.title || notes.value !== (r.notes || '') || waiting.checked !== !!r.waiting || their.value.trim() !== (r.theirLink || '') || said;
        let moved = false, out = changed ? await api('admin.update', { key: r.key, fields: Object.assign({ title: title.value, notes: notes.value, waiting: waiting.checked, theirLink: their.value }, said ? { summary: summary.value } : {}) }) : { ok: true };
        if (!out.error && status.value !== r.status) {
          let ok = true;
          if (status.value === 'Delivered') { busy(false); ok = await askDeliver(r); busy(true); }
          if (ok) { moved = true; out = await api('admin.move', { key: r.key, status: status.value, confirm: status.value === 'Delivered' }); }
          if (out.delivery) deliveredToast(out.delivery);
          if (out.warning) toast(out.warning, 6000);
        }
        if (out.error) toast(out.error); else { if (out.requests) state = out; dlg.close(); renderAdmin(); if (moved) emailNext(r.key); }
      } catch (err) { toast(err.message); }
      busy(false);
    } },
      h('p', { class: 'hud', text: r.id + ' · ' + clientName(r.clientId) + ' · ' + r.source + (r.from ? ' · ' + r.from : '') }),
      h('label', {}, h('span', { class: 'hud', text: 'Title' }), title),
      sees ? h('label', {}, h('span', { class: 'hud', text: draft ? 'What the client sees · AI draft, hidden until you save' : 'What the client sees' }), summary) : null,
      h('label', {}, h('span', { class: 'hud', text: 'Status' }), status),
      h('label', { class: 'chk' }, waiting, h('span', { text: 'Waiting on the client' })),
      h('label', {}, h('span', { class: 'hud', text: 'Notes' }), notes),
      r.folder ? h('a', { href: r.folder, target: '_blank', rel: 'noopener', class: 'btn btn--ghost btn--sm' }, 'Open Drive folder') : null,
      r.status === 'Queue' ? null : h('div', {}, h('span', { class: 'hud', text: 'Picture' }), shotBox(r)),
      h('label', {}, h('span', { class: 'hud', text: 'Their copy' }), their),
      h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost', value: 'cancel', formnovalidate: true }, 'Close'), h('button', { class: 'btn', value: 'save' }, 'Save'))),
      msgs, replyBox(r, msgs, words), logBox(r, msgs));
    if (!dlg.open) dlg.showModal();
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
      body: m.file ? h('a', { class: 'file', href: m.file, target: '_blank', rel: 'noopener', text: m.text.replace(/^Attached:\s*/, '') }) : h('pre', {}, linked(m.text)),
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
  /** A reply the client sees when they open the request. Emailing it as a question goes through the same check as every email. */
  function replyBox(r, msgs, words) {
    const t = h('textarea', { placeholder: 'Reply to the client', maxlength: 2000 }); t.value = words || '';
    return h('form', { class: 'add compose', onsubmit: async e => {
      e.preventDefault(); if (!t.value.trim()) return;
      busy(true);
      try { const o = await api('admin.reply', { key: r.key, text: t.value }); if (o.error) toast(o.error); else { t.value = ''; showAdminThread(msgs, o.messages || []); } }
      catch (err) { toast(err.message); }
      busy(false);
    } }, t, h('p', { class: 'note', text: 'A reply only shows on their dashboard. Email it if you need an answer.' }),
      h('div', { class: 'acts' }, h('button', { class: 'btn btn--ghost btn--sm', type: 'submit' }, 'Reply on dashboard'),
        h('button', { class: 'btn btn--sm', type: 'button', onclick: () => openEmail(r, 'question', t.value) }, 'Email as a question')));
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

  /* ---------- drag: take the card anywhere, let go over a column ---------- */
  /**
   * Mouse: press anywhere on a card and move. Touch: hold a card for a moment, or use its dots, so the page still scrolls.
   * The whole page is listened to, not the card, because a "let go" that landed elsewhere once left a card floating (JC, 12-20).
   * If that signal never comes at all, the next mouse move without a button held finishes the drop. Escape puts the card back.
   * opts: onEnd(item, from, to) after a real change; allow(item, list) which columns take it; blocked(item, list) let go on one that doesn't.
   */
  function sortable(lists, opts) {
    lists.forEach(list => {
      list.addEventListener('keysorted', () => { drops++; opts.onEnd(null, list, list); });
      list.addEventListener('dragstart', e => e.preventDefault());       // the browser's own drag of pictures and text
      list.addEventListener('pointerdown', e => {
        const item = e.target.closest('.drags'), grip = e.target.closest('.grip'), mouse = e.pointerType === 'mouse';
        if (!item || e.button > 0 || !e.isPrimary || document.body.classList.contains('dragging')) return;
        if (!grip && e.target.closest('button, a, input, select, textarea')) return;
        const from = item.parentElement, next = item.nextElementSibling, sx = e.clientX, sy = e.clientY;
        let x = sx, y = sy, dx = 0, dy = 0, ph = null, bad = null, hold = 0, tick = 0;
        const lift = () => {
          const rect = item.getBoundingClientRect();
          dx = sx - rect.left; dy = sy - rect.top;
          ph = item.cloneNode(true); ph.classList.add('ph'); ph.removeAttribute('data-key'); ph.style.height = rect.height + 'px';
          item.after(ph);
          item.style.width = rect.width + 'px';
          item.classList.add('lift'); document.body.classList.add('dragging');
          place(); tick = requestAnimationFrame(edges);
        };
        const place = () => {
          item.style.left = (x - dx) + 'px'; item.style.top = (y - dy) + 'px';
          // the nearest column, heading and empty space included: nobody has to aim
          const far = l => { const r = (l.closest('.col') || l).getBoundingClientRect(); return Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); };
          const to = lists.reduce((best, l) => (far(l) < far(best) ? l : best)), ok = to === from || !opts.allow || opts.allow(item, to);
          bad = ok ? null : to;
          lists.forEach(l => (l.closest('.col') || l).classList.toggle('is-over', ok && l === to));
          if (!ok) { if (item.nextElementSibling !== ph) item.after(ph); return; }
          const before = [...to.children].find(k => { if (k === ph || k === item || !k.dataset.key) return false; const r = k.getBoundingClientRect(); return y < r.top + r.height / 2; }) || null;
          if (ph.parentElement !== to || ph.nextElementSibling !== before) to.insertBefore(ph, before);
        };
        const edges = () => {                                            // near an edge the page (and a wide board) keeps scrolling
          const board = from.closest('.board'), b = board && board.getBoundingClientRect(), was = scrollY + (board ? board.scrollLeft : 0);
          if (y < 60) scrollBy(0, -9); else if (y > innerHeight - 60) scrollBy(0, 9);
          if (b && x > b.right - 50) board.scrollLeft += 10; else if (b && x < b.left + 50) board.scrollLeft -= 10;
          if (scrollY + (board ? board.scrollLeft : 0) !== was) place();
          tick = requestAnimationFrame(edges);
        };
        const move = ev => {
          if (ev.pointerId !== e.pointerId) return;
          if (mouse && !(ev.buttons & 1)) { finish(true); return; }      // let go without the page being told
          x = ev.clientX; y = ev.clientY;
          const gone = Math.hypot(x - sx, y - sy);
          if (!ph && !mouse && !grip) { if (gone > 8) finish(false); return; }   // a swipe: the page scrolls
          if (!ph && gone < 5) return;
          ph ? place() : lift();
        };
        const up = ev => { if (ev.pointerId !== undefined && ev.pointerId !== e.pointerId) return; if (ph) { x = ev.clientX; y = ev.clientY; } finish(true); };
        const cancel = ev => { if (ev.pointerId === e.pointerId) finish(false); };
        const key = ev => { if (ev.key === 'Escape' && ph) { ev.preventDefault(); ev.stopPropagation(); finish(false); } };
        const hidden = () => { if (document.hidden) finish(false); };
        const still = ev => { if (ph) ev.preventDefault(); };            // no scrolling or long-press menu under a lifted card
        const on = [['pointermove', move], ['pointerup', up], ['pointercancel', cancel], ['keydown', key], ['visibilitychange', hidden], ['touchmove', still], ['contextmenu', still]].concat(mouse ? [['mouseup', up]] : []);
        const finish = drop => {
          document.body.classList.remove('pressing'); clearTimeout(hold); cancelAnimationFrame(tick);
          on.forEach(([t, f]) => window.removeEventListener(t, f, true));
          if (!ph) return;
          const eat = ev => { ev.preventDefault(); ev.stopPropagation(); };   // letting go isn't a click on the card
          window.addEventListener('click', eat, true); setTimeout(() => window.removeEventListener('click', eat, true), 30);
          if (drop) place(); else { bad = null; item.after(ph); }
          const to = ph.parentElement || from, lost = !ph.isConnected;
          ph.replaceWith(item); item.classList.remove('lift'); ['left', 'top', 'width'].forEach(p => item.style.removeProperty(p));
          lists.forEach(l => (l.closest('.col') || l).classList.remove('is-over')); document.body.classList.remove('dragging');
          if (!drop || lost) return;
          if (bad) { if (opts.blocked) opts.blocked(item, bad); } else if (to !== from || item.nextElementSibling !== next) { drops++; opts.onEnd(item, from, to); }
        };
        document.body.classList.add('pressing');
        on.forEach(([t, f]) => window.addEventListener(t, f, { capture: true, passive: false }));
        if (!mouse && !grip) hold = setTimeout(lift, 260);
      });
    });
  }

  /* ---------- start ---------- */
  if (session) { goto = readGoto(); load(); } else location.replace('../login/' + location.hash);
})();
