(() => {
  const root = document.querySelector('#onda');
  const get = selector => root.querySelector(selector);
  const sources = [
    ['You', 'speaking', 9, 49],
    ['Maya', 'laughing', 90, 49],
    ['Glasses', 'clinking', 50, 68],
    ['Kettle', 'boiling', 85, 9],
    ['Dog', 'barking', 71, 82],
    ['Rain', 'on glass', 50, 16],
    ['Radio', 'playing', 13, 10]
  ];
  const bubbles = new Set();
  function renderFeed() {
    get('.feed .pendant').classList.toggle('dim', bubbles.size > 0);
    get('#heard').innerHTML = sources.filter(([name]) => !bubbles.has(name))
      .map(([name, sound]) => `<li>${name}<span> · ${sound}</span></li>`).join('') || '<li>Nothing kept</li>';
  }
  for (const [name, sound, x, y] of sources) {
    const button = document.createElement('button');
    button.innerHTML = '<i></i>' + name;
    button.style.left = x + '%';
    button.style.top = y + '%';
    button.setAttribute('aria-label', name === 'Maya' ? 'Maya, your friend laughing' : name + ', ' + sound);
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      if (!bubbles.delete(name)) bubbles.add(name);
      button.setAttribute('aria-pressed', bubbles.has(name));
      renderFeed();
    };
    get('#sources').append(button);
  }
  renderFeed();

  function screen(group, target, pages) {
    const buttons = get(group).querySelectorAll('button');
    function show(index) {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
      get(target).innerHTML = '<dl>' + pages[index].map(([label, copy]) =>
        `<dt>${label}</dt><dd>${copy}</dd>`).join('') + '</dl>';
    }
    buttons.forEach((button, i) => button.onclick = () => show(i));
    show(0);
  }
  screen('#queries', '#results', [
    [['Person · Sam', '“The lease runs through June. There’s a month to decide.”'], ['Sound · Phone call', 'Lease renewal with Sam']],
    [['Sound · Rain', 'Light rain on the porch roof · 3 matches'], ['Person · You', '“I’m staying out here until it stops.”']]
  ]);
  screen('#topics', '#reflection', [
    [['Your words', '“How does that feel?”'], ['This week', 'You ask this question four times. Each time, you leave space for an answer.']],
    [['Your words', '“I’ll call on Sunday.”'], ['This week', 'You make three plans for Sunday. Two are calls with family.']]
  ]);

  const tracks = [...get('#tracks').querySelectorAll('button')];
  const speech = window.speechSynthesis;
  let context, output, speaking, active = -1;
  function stop() {
    if (output) output.disconnect();
    if (speaking) speech.cancel();
    speaking = output = null;
    active = -1;
    tracks.forEach(button => button.setAttribute('aria-pressed', false));
    get('#solo').textContent = 'Choose a source.';
  }
  function play(index) {
    const repeat = active === index;
    stop();
    if (repeat) return;
    active = index;
    const button = tracks[index];
    button.setAttribute('aria-pressed', true);
    const name = button.firstChild.textContent.trim();
    get('#solo').textContent = name + ' alone';
    try {
      if (index >= 2) {
        const voices = speech.getVoices().filter(v => v.localService && /^en/i.test(v.lang));
        if (!voices.length) throw Error();
        const line = new SpeechSynthesisUtterance(button.lastChild.textContent);
        line.voice = voices[index - 2] || voices[0];
        line.pitch = index === 2 ? 1.1 : .9;
        line.onerror = () => {
          if (speaking === line) get('#solo').textContent = name + ' · Text only';
        };
        speaking = line;
        speech.speak(line);
        return;
      }
      context ||= new AudioContext();
      context.resume();
      const start = context.currentTime;
      output = context.createGain();
      output.connect(context.destination);
      output.gain.setValueAtTime(0, start);
      output.gain.linearRampToValueAtTime(.13, start + .08);
      output.gain.linearRampToValueAtTime(0, start + 3);
      if (index === 0) {
        const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
        const data = buffer.getChannelData(0);
        let low = 0;
        for (let i = 0; i < data.length; i++) {
          low = .96 * low + .04 * (Math.random() - .5);
          data[i] = low * 6;
        }
        const noise = context.createBufferSource();
        noise.buffer = buffer;
        noise.connect(output);
        noise.start();
      } else {
        [392, 494, 587, 740, 659, 494].forEach((hz, i) => {
          const tone = context.createOscillator();
          const gain = context.createGain();
          const at = start + i * .36;
          tone.frequency.value = hz;
          gain.gain.setValueAtTime(.7, at);
          gain.gain.exponentialRampToValueAtTime(.001, at + 1);
          tone.connect(gain).connect(output);
          tone.start(at);
          tone.stop(at + 1);
        });
      }
    } catch {
      get('#solo').textContent = name + ' · Text only';
    }
  }
  speech?.getVoices();
  tracks.forEach((button, i) => {
    button.setAttribute('aria-pressed', false);
    button.onclick = () => play(i);
  });
  window.addEventListener('pagehide', stop);
})();

(() => {
  const list = document.querySelector('[data-autos]'); if (!list) return;
  const tiles = [...list.querySelectorAll('.auto')], seen = new Set(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = null, timer = 0, last = -1;
  const first = (t) => JSON.parse(t.dataset.path)[0][1];
  const clear = (t) => { t.classList.remove('run', 'done'); t.querySelectorAll('.hit, .cur, .full').forEach((n) => n.classList.remove('hit', 'cur', 'full')); const e = t.querySelector('em'); e.classList.remove('in'); e.textContent = first(t); };
  const stop = () => { clearTimeout(timer); if (cur) clear(cur); cur = null; };
  function run(t) {
    stop(); cur = t; last = tiles.indexOf(t); t.classList.add('run');
    const nds = [...t.querySelectorAll('.nd')], lns = [...t.querySelectorAll('.ln')], em = t.querySelector('em'), path = JSON.parse(t.dataset.path);
    const say = (x) => { em.classList.remove('in'); void em.offsetWidth; em.textContent = x; em.classList.add('in'); };
    const go = (s) => { const [i, x] = path[s]; nds.forEach((n, k) => n.classList.toggle('cur', k === i)); nds[i].classList.add('hit'); say(x);
      if (s === path.length - 1) { t.classList.add('done'); timer = setTimeout(next, 2600); return; }
      const j = path[s + 1][0];
      timer = setTimeout(() => { for (let k = Math.min(i, j); k < Math.max(i, j); k++) lns[k].classList.add('full'); timer = setTimeout(() => go(s + 1), 400); }, 1500); };
    timer = setTimeout(() => go(0), 260);
  }
  function next() { stop(); if (calm) return; for (let k = 1; k <= tiles.length; k++) { const t = tiles[(last + k) % tiles.length]; if (seen.has(t)) return run(t); } }
  const io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); if (cur && !seen.has(cur)) stop(); if (!cur && seen.size) next(); }, { threshold: .7 });
  tiles.forEach((t) => { io.observe(t); t.addEventListener('click', () => run(t)); t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && t !== cur) run(t); }); });
})();
