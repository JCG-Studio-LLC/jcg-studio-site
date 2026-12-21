/* Sign-in only. Once there is a session this page steps aside for /dashboard/. */
(() => {
  'use strict';
  const CFG = window.QUEUE_CONFIG || {};
  const KEY = CFG.sessionKey || 'jcgq.session';
  const $ = id => document.getElementById(id);
  // an emailed link to one request (#r=…) or the account window: kept for half an hour, even if signing in happens in another tab
  if (/^#(r=[^&\s]{1,120}|account)$/.test(location.hash)) { localStorage.setItem('jcgq.goto', JSON.stringify({ to: location.hash, t: Date.now() })); history.replaceState(null, '', location.pathname); }
  const enter = () => location.replace('../dashboard/');
  // joining (from a plan's Subscribe button): sign in first, then on to Stripe with this address locked
  const pick = location.hash.match(/^#join=(essentials|standard|pro)$/);
  if (pick) { sessionStorage.setItem('jcgq.join', pick[1]); history.replaceState(null, '', location.pathname); }
  const joining = () => sessionStorage.getItem('jcgq.join') || '';
  const JOIN = { title: "Sign in before checkout", note: "Use the email you want for your queue and billing.", sent: "Check your email for a one-time sign-in link.", opening: "Opening Stripe checkout…" };   // copy/join-chatgpt-v1.json

  async function api(action, data) {
    const res = await fetch(CFG.api, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data)) });
    return res.json();
  }

  function show(msg) {
    document.body.classList.remove('signing-in');
    $('title').textContent = joining() ? JOIN.title : 'Login'; $('choices').hidden = false; $('signin').hidden = false;
    $('linknote').textContent = msg || (joining() ? JOIN.note : '');
    if (!CFG.googleClientId || show.g) return;
    show.g = true;
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => {
      google.accounts.id.initialize({ client_id: CFG.googleClientId, callback: r => finish('google', { credential: r.credential, join: joining() }) });
      google.accounts.id.renderButton($('gbtn'), { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', width: Math.min(400, $('gbtn').clientWidth || 300) });
    };
    document.head.append(s);
  }

  // The server takes a few seconds to check who you are: say so at once, and keep saying so until the dashboard opens.
  async function finish(action, data) {
    document.body.classList.add('signing-in');
    $('title').textContent = 'Signing in…'; $('choices').hidden = true; $('signin').hidden = false;
    try {
      const out = await api(action, data);
      if (!out.session) { show(out.error || 'Sign-in failed.'); return; }
      localStorage.setItem(KEY, out.session);
      if (out.plan || joining()) { await checkout(out.session, out.plan || joining()); return; }
      enter();
    } catch (e) { show('Something went wrong. Try again in a minute.'); }
  }

  // Signed in to join: the server gives back Stripe's page for this plan, with this address locked.
  async function checkout(session, plan) {
    $('title').textContent = JOIN.opening; $('choices').hidden = true;
    const out = await api('checkout', { session, plan });
    if (out.error === 'signin') { localStorage.removeItem(KEY); sessionStorage.setItem('jcgq.join', plan); show(); return; }   // an old session: sign in again
    sessionStorage.removeItem('jcgq.join');
    if (out.url) { location.assign(out.url); return; }
    if (out.member) { enter(); return; }                                                       // already a member: the dashboard has plan changes
    show(out.error || 'Something went wrong. Try again in a minute.');
  }

  $('linkform').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button'); btn.disabled = true;
    // The server gives every address this same answer, so it can show at once: Google sometimes takes many seconds to send.
    $('linknote').textContent = joining() ? JOIN.sent : 'If this address has a queue, a link is on its way.';
    try { const out = await api('link', { email: $('email').value, join: joining() }); if (out.error) $('linknote').textContent = out.error; }
    catch (err) { $('linknote').textContent = 'Something went wrong. Try again in a minute.'; }
    btn.disabled = false;
  });
  addEventListener('storage', e => { if (e.key === KEY && e.newValue && !joining()) enter(); });   // signed in from another tab (joining: that tab goes on to Stripe)
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });                 // back button: start clean

  const start = () => {
    const hash = location.hash.match(/^#t=([A-Za-z0-9]+)$/);
    if (hash) { history.replaceState(null, '', location.pathname); finish('redeem', { token: hash[1] }); return; }
    const mail = location.hash.match(/^#e=([A-Za-z0-9]+)$/);                                  // confirming a new email address
    if (mail) { history.replaceState(null, '', location.pathname); finish('confirmEmail', { token: mail[1] }); return; }
    const have = localStorage.getItem(KEY);
    if (have && joining()) { checkout(have, joining()); return; }                              // already signed in: straight on to Stripe
    if (have) { enter(); return; }
    const msg = sessionStorage.getItem('jcgq.msg') || ''; sessionStorage.removeItem('jcgq.msg');
    show(msg);
  };
  addEventListener('hashchange', start);                                                      // an emailed link pasted into this open page
  start();
})();
