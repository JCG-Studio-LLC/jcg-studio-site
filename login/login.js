/* Sign-in only. Once there is a session this page steps aside for /dashboard/. */
(() => {
  'use strict';
  const CFG = window.QUEUE_CONFIG || {};
  const KEY = CFG.sessionKey || 'jcgq.session';
  const $ = id => document.getElementById(id);
  // an emailed link to one request (#r=…) or the account window: kept for half an hour, even if signing in happens in another tab
  if (/^#(r=[^&\s]{1,120}|account)$/.test(location.hash)) { localStorage.setItem('jcgq.goto', JSON.stringify({ to: location.hash, t: Date.now() })); history.replaceState(null, '', location.pathname); }
  const enter = () => location.replace('../dashboard/');
  const joined = /^#joined(=|$)/.test(location.hash);                                                 // back from paying on Stripe

  async function api(action, data) {
    const res = await fetch(CFG.api, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data)) });
    return res.json();
  }

  function show(msg) {
    document.body.classList.remove('signing-in');
    $('title').textContent = joined ? 'Your queue is ready' : 'Login'; $('choices').hidden = false; $('signin').hidden = false;
    $('linknote').textContent = msg || (joined ? 'Sign in with the email address you used to pay.' : '');
    if (!CFG.googleClientId || show.g) return;
    show.g = true;
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => {
      google.accounts.id.initialize({ client_id: CFG.googleClientId, callback: r => finish('google', { credential: r.credential }) });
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
      localStorage.setItem(KEY, out.session); enter();
    } catch (e) { show('Something went wrong. Try again in a minute.'); }
  }

  $('linkform').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = e.target.querySelector('button'); btn.disabled = true;
    // The server gives every address this same answer, so it can show at once: Google sometimes takes many seconds to send.
    $('linknote').textContent = 'If this address has a queue, a link is on its way.';
    try { const out = await api('link', { email: $('email').value }); if (out.error) $('linknote').textContent = out.error; }
    catch (err) { $('linknote').textContent = 'Something went wrong. Try again in a minute.'; }
    btn.disabled = false;
  });
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) enter(); });            // signed in from another tab
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });                 // back button: start clean

  const start = () => {
    const hash = location.hash.match(/^#t=([A-Za-z0-9]+)$/);
    if (hash) { history.replaceState(null, '', location.pathname); finish('redeem', { token: hash[1] }); return; }
    const mail = location.hash.match(/^#e=([A-Za-z0-9]+)$/);                                  // confirming a new email address
    if (mail) { history.replaceState(null, '', location.pathname); finish('confirmEmail', { token: mail[1] }); return; }
    if (localStorage.getItem(KEY) && !joined) { enter(); return; }                            // they may have paid with another address than the one signed in here
    const msg = sessionStorage.getItem('jcgq.msg') || ''; sessionStorage.removeItem('jcgq.msg');
    show(msg);
  };
  addEventListener('hashchange', start);                                                      // an emailed link pasted into this open page
  start();
})();
