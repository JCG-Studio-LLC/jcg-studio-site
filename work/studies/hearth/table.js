(() => {
  const table = document.querySelector('#table');
  const get = selector => table.querySelector(selector);
  const grip = get('.grip');
  const add = document.querySelector('#add');
  const remove = document.querySelector('#remove');
  const phone = matchMedia('(max-width: 599px)');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const states = [
    'Six places. Both leaves in the drawer.',
    'One leaf adds two places.',
    'Both leaves in. Ten at one table.'
  ];
  function element(parent, tag, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }
  const chairs = Array.from({length: 10}, () => element(get('.chairs'), 'use', {href:'#chair'}));
  const seams = Array.from({length: 3}, () => element(get('.seams'), 'use', {href:'#seam'}));
  const boards = Array.from({length: 5}, (_, i) => {
    const board = element(get('.boards'), 'svg', {y:-171, height:342, overflow:'hidden', preserveAspectRatio:'none'});
    element(board, 'use', {href:'#timber'});
    return board;
  });
  const pulls = table.querySelectorAll('.pulls use');
  const clamp = (v, max = 1) => Math.min(max, Math.max(0, v));
  const ease = v => v * v * (3 - 2 * v);
  let count = 0, extension = 0, landed = 0, frame, drag, opened = false;
  function draw(open, leaves) {
    extension = open;
    landed = leaves;
    const edge = 360 + 100 * open;
    const ratio = 1284 / (2 * edge);
    const first = clamp(leaves), second = clamp(leaves - 1);
    function plank(index, x, w, drop = 1, offset = 0) {
      const board = boards[index];
      board.style.display = drop ? '' : 'none';
      if (!drop) return;
      board.setAttribute('x', x);
      board.setAttribute('width', w);
      board.setAttribute('viewBox', [832 + ratio * x + offset, 163, ratio * w, 610].join(' '));
      if (index >= 2) {
        const lift = 1 - drop;
        board.setAttribute('transform', 'translate(' + (-42*lift) + ' ' + (-108*lift) + ') scale(' + (1 + .11*lift) + ')');
        board.style.opacity = clamp(drop*4);
      }
    }
    plank(0, -edge, 360.25);
    plank(1, edge - 360.25, 360.25);
    const left = -100 * open;
    const bridge = 2.4 * (1 - clamp(open - 1));
    plank(2, left, 100.5, first, -bridge);
    plank(4, left + 100, 100.25, first, bridge);
    plank(3, 100 * open - 200, 200, second);
    [-100*open,0,100*open].forEach((x, i) => {
      seams[i].setAttribute('x', x);
      const vis = i === 1 ? Math.max(1-open,second) : (i === 0 || open <= 1 ? first : second);
      seams[i].style.opacity = clamp((vis-.8)*5);
    });
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1;
      chairs[i].setAttribute('transform', 'translate(' + side*(edge+122) + ' 0) rotate(' + side*90 + ')');
      pulls[i].setAttribute('transform', 'translate(' + side*(edge+(open>1.5 ? 215 : 155)) + ' 0) scale(' + side*(open>1.5?-1:1) + ' 1)');
      const centers = [-165-60*open,165+60*open,-95*clamp(open-1),95];
      centers.forEach((x, j) => {
        const seat = chairs[2 + i*4 + j];
        const arrival = j < 2 ? 1 : clamp((leaves - j + 2)*1.55 - .55);
        seat.style.display = arrival ? '' : 'none';
        const y = side*(292 + 223*(1-arrival));
        seat.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + i*180 + ')');
      });
    }
    grip.setAttribute('x', -edge);
    grip.setAttribute('width', 2*edge);
  }

  function announce(n) {
    const spans = document.querySelectorAll('#readout span');
    spans[0].textContent = 'Seats ' + (6 + n*2);
    spans[1].textContent = (72 + n*20) + ' in';
    spans[2].textContent = (2-n) + ' in drawer';
    document.querySelector('#state').textContent = opened && !n ? 'Both leaves fit back in the drawer.' : states[n];
    if (n) opened = true;
  }
  function settle(next) {
    cancelAnimationFrame(frame);
    count = clamp(next, 2);
    remove.disabled = !count;
    add.disabled = count === 2;
    const from = extension, start = landed;
    const duration = reduceMotion.matches ? 0 : (start === count ? 260 : 840);
    const begin = performance.now();
    function step(now) {
      const t = duration ? clamp((now-begin)/duration) : 1;
      const move = ease(clamp((t - (start > count ? .38 : 0)) / (start === count ? 1 : .62)));
      const drop = ease(clamp((t - (start < count ? .6 : 0)) / .4));
      draw(from+(count-from)*move, start+(count-start)*drop);
      if (t < 1) frame = requestAnimationFrame(step);
      else announce(count);
    }
    step(begin);
  }
  let intro;
  const preview = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(intro);
    if (entry.intersectionRatio < .5 || reduceMotion.matches) return;
    const visibleAt = performance.now();
    function show(now) {
      if (now - visibleAt < 420) {
        intro = requestAnimationFrame(show);
        return;
      }
      preview.disconnect();
      settle(1);
    }
    intro = requestAnimationFrame(show);
  }, {threshold:.5});
  function stopPreview() {
    cancelAnimationFrame(intro);
    preview.disconnect();
  }
  function change(next) {
    stopPreview();
    if (!drag && next !== count && next >= 0 && next <= 2) settle(next);
  }
  get('.pulls').addEventListener('click', () => change(count === 2 ? 1 : count+1));
  add.addEventListener('click', () => change(count+1));
  remove.addEventListener('click', () => change(count-1));
  table.addEventListener('keydown', e => {
    const delta = {ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
    if (delta) {
      e.preventDefault();
      change(count + delta);
    }
  });
  const axis = e => phone.matches ? e.clientY : e.clientX;
  grip.addEventListener('pointerdown', e => {
    if (e.button !== 0 || drag) return;
    stopPreview();
    cancelAnimationFrame(frame);
    const box = table.getBoundingClientRect();
    const center = phone.matches ? box.top + box.height/2 : box.left + box.width/2;
    drag = {id:e.pointerId, at:axis(e), sign:axis(e)<center?-1:1, start:extension,
      unit:(phone.matches?box.height:box.width)/15.6};
    if (e.isTrusted) grip.setPointerCapture(e.pointerId);
  });
  grip.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    const width = clamp(drag.start + drag.sign*(axis(e)-drag.at)/drag.unit, 2);
    draw(width, Math.min(count, Math.floor(width+.001)));
  });
  function release(e) {
    if (e.pointerId !== drag?.id) return;
    drag = null;
    settle(e.type === 'pointercancel' ? count : Math.round(extension));
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(type => grip.addEventListener(type, release));
  function orient() {
    table.setAttribute('viewBox', phone.matches ? '-326 -780 652 1560' : '-780 -326 1560 652');
    get('.arrangement').setAttribute('transform', 'rotate('+(phone.matches ? 90 : 0)+')');
    if (drag) { drag = null; settle(count); }
  }
  phone.addEventListener('change', orient);
  reduceMotion.addEventListener('change', () => {
    stopPreview();
    if (reduceMotion.matches) settle(count);
  });
  orient();
  draw(0,0);
  preview.observe(table);
})();
