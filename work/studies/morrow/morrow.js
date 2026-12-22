(() => {
  const one = selector => document.querySelector(selector);
  const stage = one('.stage');
  const slip = one('.slip');
  const bag = one('.live');
  const rows = [...bag.querySelectorAll('.entries > div:not(.seal)')];
  const tabs = [...stage.querySelectorAll('.jobs button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dollars = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'});
  const money = value => dollars.format(value);
  const jobs = [
    ['Brackenfold Press', 'Field guide covers', 12000, 'Eli · illustration\nRosa · lettering'],
    ['Pail & Plum', 'Jam jar labels', 4800, 'Noa · illustration\nKit · lettering'],
    ['Orris Lane Choir', 'Concert poster', 1600, 'Max · photography\nRae · type']
  ];
  const shares = [25, 30, 10, 35];
  const complete = new Set();
  let index = 0;
  let interaction = 0;
  let drag = null;

  function select(next) {
    interaction++;
    index = next;
    drag = null;
    slip.getAnimations().forEach(animation => animation.cancel());
    slip.style.transform = '';
    stage.className = 'stage';
    bag.classList.remove('paid');
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', i === next));
    const [client, title, amount] = jobs[next];
    stage.querySelectorAll('.code').forEach(code => code.textContent = tabs[next].textContent);
    one('.client').textContent = one('.payer').textContent = client;
    one('.title').textContent = title;
    one('.amount').textContent = money(amount);
    for (const row of rows) {
      row.classList.remove('checked');
      row.querySelectorAll('span').forEach(cell => cell.textContent = '');
    }
    one('.names').textContent = one('.settled strong').textContent = one('.done').textContent = '';
    if (complete.has(next)) write(interaction, true);
  }

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  async function write(token, instant) {
    const [, , amount, crew] = jobs[index];
    for (const [i, row] of rows.entries()) {
      const cells = row.querySelectorAll('span');
      const values = [shares[i] + '%', money(amount * shares[i] / 100)];
      for (const [n, cell] of cells.entries()) {
        if (instant) cell.textContent = values[n];
        else for (const char of values[n]) {
          await wait(24);
          if (token !== interaction) return;
          cell.textContent += char;
        }
      }
      row.classList.add('checked');
      if (!instant) await wait(115);
      if (token !== interaction) return;
    }
    bag.classList.add('paid');
    one('.names').textContent = crew;
    if (!instant) await wait(350);
    if (token !== interaction) return;
    one('.settled strong').textContent = 'Yours ' + money(amount * shares[3] / 100);
    complete.add(index);
    stage.className = 'stage finished';
    one('.done').textContent = 'Crew paid. Your balance now includes your share.';
  }

  async function deposit() {
    if (stage.classList.contains('busy') || complete.has(index)) return;
    const token = ++interaction;
    stage.classList.add('busy');
    slip.style.animation = 'none';
    if (!reduced.matches) {
      const start = getComputedStyle(slip).transform;
      slip.style.transform = 'none';
      const a = slip.getBoundingClientRect(), b = bag.getBoundingClientRect();
      const x = b.left + (b.width - a.width) / 2 - a.left;
      const y = b.top - a.top;
      const raised = 'translate(' + x + 'px,' + (y - a.height * .79) + 'px)';
      const inside = 'translate(' + x + 'px,' + (y + a.height * .12) + 'px)';
      const lift = slip.animate([{transform:start}, {transform:raised}], {duration:390, easing:'ease-in-out', fill:'forwards'});
      await lift.finished.catch(() => {});
      if (token !== interaction) return;
      stage.classList.add('inserting');
      lift.cancel();
      const tuck = slip.animate([{transform:raised}, {transform:inside}], {duration:330, easing:'ease-in', fill:'forwards'});
      await tuck.finished.catch(() => {});
      if (token !== interaction) return;
    }
    slip.style.visibility = 'hidden';
    slip.getAnimations().forEach(animation => animation.cancel());
    write(token, reduced.matches);
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    if (i === index && !complete.has(i)) return;
    if (i === index) complete.delete(i);
    slip.style.visibility = '';
    select(i);
  }));

  let ignoreClick = false;
  slip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button || stage.classList.contains('busy')) return;
    slip.style.animation = 'none';
    drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
    ignoreClick = false;
    slip.setPointerCapture(event.pointerId);
  });
  slip.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const x = event.clientX - drag.x, y = event.clientY - drag.y;
    if (Math.hypot(x, y) < 6 && !ignoreClick) return;
    ignoreClick = true;
    slip.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(-3deg)';
  });
  slip.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    if (!ignoreClick) return;
    const a = slip.getBoundingClientRect(), b = bag.getBoundingClientRect();
    const overlap = Math.min(a.right,b.right) - Math.max(a.left,b.left);
    const depth = Math.min(a.bottom,b.bottom) - Math.max(a.top,b.top);
    if (overlap > a.width * .22 && depth > a.height * .12) deposit();
    else slip.style.transform = '';
  });
  slip.addEventListener('lostpointercapture', () => {
    if (drag) { drag = null; slip.style.transform = ''; }
  });
  slip.addEventListener('click', event => {
    if (!ignoreClick || !event.detail) deposit();
  });

  const device = one('.duo-device');
  const toggle = one('.duo-toggle');
  const inner = one('#duo-inner');
  const outer = one('#duo-outer');
  const docket = one('.duo-docket');
  const bags = jobs.map(([client, , amount], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `
      <span class="duo-tab">${tabs[i].textContent}</span>
      <span class="duo-folder">
        <span class="between">${client}<span aria-hidden="true">→</span></span>
        <span class="between figures"><span>In ${money(amount)}</span><span>Still out ${money(0)}</span></span>
      </span>`;
    button.addEventListener('click', () => showDocket(i));
    one('.duo-bags').append(button);
    return button;
  });

  function showDocket(i) {
    bags.forEach((button, n) => button.setAttribute('aria-pressed', n === i));
    const [client, title, amount, crew] = jobs[i];
    docket.querySelector('h3').textContent = client;
    docket.querySelector('.number').textContent = tabs[i].textContent;
    docket.querySelector('.duo-job').textContent = title;
    const [tax, team, studio, yours] = shares;
    const split = share => [share + '%', money(amount * share / 100)];
    const values = [...split(yours), money(amount), ...split(studio), ...split(tax), ...split(team)];
    docket.querySelectorAll('dd').forEach((cell, n) => cell.textContent = values[n]);
    const names = crew.split('\n');
    docket.querySelectorAll('li span').forEach((name, n) => name.textContent = names[n]);
  }
  showDocket(0);

  function foldDuo(event) {
    const keyboard = !event.detail && (document.activeElement === toggle || outer.contains(document.activeElement));
    const open = device.classList.toggle('is-open');
    if (open) showDocket(0);
    toggle.setAttribute('aria-expanded', open);
    toggle.querySelector('span').textContent = open ? 'Close' : 'Open';
    inner.inert = !open;
    outer.inert = open;
    if (open && keyboard) bags[0].focus({preventScroll:true});
  }
  toggle.addEventListener('click', foldDuo);
  device.addEventListener('click', event => {
    if (!event.target.closest('.duo-bags button')) foldDuo(event);
  });

  const balance = one('.account button');
  balance.addEventListener('click', () => {
    const open = balance.getAttribute('aria-expanded') !== 'true';
    balance.setAttribute('aria-expanded', open);
    balance.querySelector('span').textContent = open ? '$12,880.00 −' : 'Show +';
  });

  function pages(selector, frames, render) {
    const group = one(selector);
    const counter = group.querySelector('.controls span');
    let current = 0;
    group.querySelectorAll('button').forEach((button, i) => button.addEventListener('click', () => {
      current = (current + (i ? 1 : -1) + frames.length) % frames.length;
      counter.textContent = '0' + (current + 1) + ' / 0' + frames.length;
      group.querySelector('h3').textContent = frames[current][0];
      render(frames[current][1], current);
    }));
  }
  pages('.carousel', [
    ['Where does the money for a book cover go?', '<div class="write">Field guide covers</div>'],
    ['The client pays into the job bag.', '<div class="write">In &nbsp; $12,000.00</div>'],
    ['Morrow sets aside tax and the studio’s costs.', '<div class="write">25% tax · 10% studio</div>'],
    ['The illustrator and letterer get paid that day.', '<div class="write">Crew</div><svg class="stamp" aria-label="Paid"><use href="#paid"/></svg>'],
    ['Open Morrow and see your share first.', '<span class="mint">Yours $4,200.00</span>']
  ], art => one('.frame-art').innerHTML = art);
  pages('.story', [['The client pays for the covers.'], ['Eli and Rosa get paid the same day.']],
    (_, i) => one('.story-frame').classList.toggle('second', i === 1));
})();

(() => {
  const list = document.querySelector('[data-autos]'); if (!list) return;
  const tiles = [...list.querySelectorAll('.auto')], seen = new Set(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = null, timer = 0, last = -1;
  const first = (t) => JSON.parse(t.dataset.path)[0][1];
  const clear = (t) => { t.classList.remove('run'); t.querySelectorAll('.hit, .cur, .full').forEach((n) => n.classList.remove('hit', 'cur', 'full')); const e = t.querySelector('em'); e.classList.remove('in'); e.textContent = first(t); };
  const stop = () => { clearTimeout(timer); if (cur) clear(cur); cur = null; };
  function run(t) {
    stop(); cur = t; last = tiles.indexOf(t); t.classList.add('run');
    const nds = [...t.querySelectorAll('.nd')], lns = [...t.querySelectorAll('.ln')], em = t.querySelector('em'), path = JSON.parse(t.dataset.path);
    const say = (x) => { em.classList.remove('in'); void em.offsetWidth; em.textContent = x; em.classList.add('in'); };
    const go = (s) => { const [i, x] = path[s]; nds.forEach((n, k) => n.classList.toggle('cur', k === i)); nds[i].classList.add('hit'); say(x);
      if (s === path.length - 1) { timer = setTimeout(next, 2600); return; }
      const j = path[s + 1][0];
      timer = setTimeout(() => { for (let k = Math.min(i, j); k < Math.max(i, j); k++) lns[k].classList.add('full'); timer = setTimeout(() => go(s + 1), 400); }, 1500); };
    timer = setTimeout(() => go(0), 260);
  }
  function next() { stop(); if (calm) return; for (let k = 1; k <= tiles.length; k++) { const t = tiles[(last + k) % tiles.length]; if (seen.has(t)) return run(t); } }
  const io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); if (cur && !seen.has(cur)) stop(); if (!cur && seen.size) next(); }, { threshold: .7 });
  tiles.forEach((t) => { io.observe(t); t.addEventListener('click', () => run(t)); t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && t !== cur) run(t); }); });
})();
