/* jcg.studio/approve: where the Approve and Request changes buttons in a review email lead. No sign-in: the link carries its own pass.
   Signed in here already? Approve is done the moment the page opens. If not, one press. (Why: Answer.gs, mail scanners open links too.) */
(() => {
  'use strict';
  const CFG = window.QUEUE_CONFIG, $ = id => document.getElementById(id);
  const [, want, token] = location.hash.match(/^#(approve|changes)\.([\w.-]{20,600})$/) || [];
  let session = '', title = '';
  try { session = localStorage.getItem(CFG.sessionKey || 'jcgq.session') || ''; } catch (e) { /* private window */ }
  const ask = data => fetch(CFG.api, { method: 'POST', body: JSON.stringify(Object.assign({ action: 'answer', token, session }, data)) }).then(r => r.json());
  const DONE = {   // [heading, line]
    approved: o => [o.already ? 'This request is already approved' : 'You approved ' + o.title, 'Your final files are in the same folder. If you approved by mistake, reply to my email.'],
    changes: o => [o.already ? 'Changes are already underway or requested' : 'I got your note', 'Your request is ' + (o.landed === 'Queue' ? 'first in your Queue' : 'back in Active') + '. You can ask for unlimited revisions.'],
    old: () => ['A newer version is ready for review', 'Open the latest version from your dashboard or my newest email.'],
    bad: () => ['This link is broken or incomplete', 'Open the request from your dashboard or reply to my email.'],
  };
  function only(id) { ['wait', 'open', 'changes', 'done'].forEach(x => { $(x).hidden = x !== id; }); }
  function wait(words) { only('wait'); $('wait').textContent = words; document.body.classList.add('loading'); }
  function show(o, view) {
    document.body.classList.remove('loading');
    title = o.title || title;
    $('open-t').textContent = 'Do you approve ' + title + '?'; $('changes-of').textContent = title; $('changes-of').hidden = !title;
    if (o.state === 'open') { only(view); (view === 'changes' ? $('what') : $('open')).focus(); return; }
    const words = DONE[o.state](o);
    $('done-t').textContent = words[0]; $('done-n').textContent = o.already && o.state === 'changes' && o.landed === 'Queue' ? '' : words[1];
    $('files').hidden = !/^https:\/\//.test(o.files || ''); if (!$('files').hidden) $('files').href = o.files;
    only('done'); $('done').focus(); scrollTo(0, 0);
    if (o.state === 'approved') picture();
  }
  let pictured = false;                                                    // the same picture as on their board, once it's in
  function picture() {
    if (pictured) return; pictured = true;
    ask({ decision: 'shot' }).then(o => {
      if (!/^data:image\/(png|jpeg|webp|gif);base64,/.test(o.shot || '')) return;
      const img = new Image(); img.alt = ''; img.src = o.shot;
      img.onload = () => { if (img.naturalWidth / img.naturalHeight > 2.2) img.className = 'whole'; $('shot').replaceChildren(img); $('shot').classList.add('is-in'); $('shot').hidden = false; };
    }).catch(() => {});
  }
  function fail(view, words) { document.body.classList.remove('loading'); only(view); const e = $(view).querySelector('.err'); e.textContent = words; e.hidden = false; }
  let sending = false;                                                    // one answer at a time, however many presses
  async function send(data, view, words) {
    if (sending) return; sending = true;
    wait(words); $(view).querySelector('.err').hidden = true;
    try {
      const o = await ask(data);
      if (!DONE[o.state] && o.state !== 'open') throw new Error(o.error);
      show(o, view);
    } catch (e) { fail(view, 'I couldn’t save that. Please try again in a minute.'); }
    sending = false;
  }
  const approve = tap => send({ decision: 'approve', tap }, 'open', 'Saving your approval…');

  $('yes').addEventListener('click', () => approve(true));
  $('to-changes').addEventListener('click', () => { only('changes'); $('what').focus(); });
  $('to-approve').addEventListener('click', () => { only('open'); $('open').focus(); });
  $('changes').addEventListener('submit', e => {
    e.preventDefault();
    const text = $('what').value.trim();
    if (!text) { fail('changes', 'Tell me what you’d like changed.'); $('what').focus(); return; }
    send({ decision: 'changes', text }, 'changes', 'Loading…');
  });

  if (!token) { show({ state: 'bad' }); return; }
  $('open-t').textContent = 'Do you approve this request?';
  if (want === 'approve') { session ? approve(false) : send({ decision: 'look' }, 'open', 'Loading…'); return; }
  only('changes'); $('what').focus();                                     // they can start typing while the title loads
  ask({ decision: 'look' }).then(o => { if ($('changes').hidden) return; if (o.state === 'open') { title = o.title; $('changes-of').textContent = title; $('changes-of').hidden = false; $('open-t').textContent = 'Do you approve ' + title + '?'; } else if (DONE[o.state]) show(o); }).catch(() => {});
})();
