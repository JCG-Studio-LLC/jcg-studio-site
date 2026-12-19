/* jcg.studio/review: one form, for members and past clients. Nothing sent here is published by itself. */
(() => {
  'use strict';
  const CFG = window.QUEUE_CONFIG, form = document.getElementById('form'), $ = id => document.getElementById(id);
  let session = '';
  try { session = localStorage.getItem(CFG.sessionKey || 'jcgq.session') || ''; } catch (e) {}
  const api = (action, data) => fetch(CFG.api, { method: 'POST', body: JSON.stringify(Object.assign({ action, session }, data)) }).then(r => r.json());

  if (session) api('me').then(me => {                       // signed in: don't make them type what I already know
    if (me.error || me.admin) return;
    if (!form.elements.name.value) form.elements.name.value = me.name || '';
    if (!form.elements.email.value) form.elements.email.value = me.email || '';
  }).catch(() => {});

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]'), data = Object.fromEntries(new FormData(form));
    data.mayPublish = form.elements.mayPublish.checked;
    btn.disabled = true; $('err').hidden = true;
    try {
      const out = await api('testimonial', data);
      if (out.error) throw new Error(out.error);
      form.hidden = $('ask').hidden = true; $('thanks').hidden = false; $('thanks').focus(); scrollTo(0, 0);
    } catch (err) {
      $('err').textContent = /fetch|JSON|network/i.test(err.message) ? 'Something went wrong. Try again in a minute.' : err.message;
      $('err').hidden = false; btn.disabled = false;
    }
  });

  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('said').textContent); $('copy').textContent = 'Message copied'; }
    catch (e) { getSelection().selectAllChildren($('said')); }   // no clipboard access: select it, ready to copy
  });
})();
