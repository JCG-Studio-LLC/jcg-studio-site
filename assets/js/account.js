// The nav's sign-in status. Signed out: "Login". Signed in: "Dashboard" and "Logout".
// Reads only whether this browser holds an unexpired session; the server checks every request to the queue itself.
// Loaded by site-menu.js before it builds the menu, so the links added here behave like the rest.

const KEY = 'jcgq.session';                                   // same key as login/login.js
const LOGIN = new URL('../../login/', import.meta.url).href;
const DASHBOARD = new URL('../../dashboard/', import.meta.url).href;

function signedIn() {
  try {
    const part = (localStorage.getItem(KEY) || '').split('.')[0];
    return JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))).x > Date.now();
  } catch { return false; }
}

function link(text, cls) {
  const a = document.createElement('a');
  a.href = LOGIN; a.textContent = text; a.className = cls;
  return a;
}

const entries = [], exits = [];
for (const hud of document.querySelectorAll('.hud-actions')) {
  const row = hud.querySelector('.site-menu-actions');
  if (row) {
    let entry = [...row.querySelectorAll('a')].find((a) => a.href === LOGIN);
    if (!entry) { entry = link('Login', ''); row.prepend(entry); }
    const exit = link('Logout', '');
    entry.after(exit);
    entries.push(entry); exits.push(exit);
  }
  if (!hud.querySelector('.hud-subscribe')) {                 // the bar has room for one more button, not two
    const entry = link('Login', 'hud-subscribe hud-account');
    const exit = link('Logout', 'hud-subscribe hud-account hud-logout');
    hud.prepend(entry, exit);
    entries.push(entry); exits.push(exit);
  }
}

function render() {
  const on = signedIn();
  entries.forEach((a) => { a.textContent = on ? 'Dashboard' : 'Login'; a.href = on ? DASHBOARD : LOGIN; });
  exits.forEach((a) => { a.hidden = !on; });
}

exits.forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    try { localStorage.removeItem(KEY); } catch { /* storage blocked: nothing was kept */ }
    render();
  });
});

render();
addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) render(); });   // signed in or out in another tab
addEventListener('pageshow', (e) => { if (e.persisted) render(); });                      // back button
