(() => {
'use strict';
const root = document.querySelector('.nm');
const find = selector => root.querySelector(selector);
const hero = find('.hero');
const light = find('#sweep');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let auto = !reduced.matches, visible = false, frame, last = 0, phase = -.45;
let x = .39, y = .47, targetX = x, targetY = y, moving = false;

const canvas = document.createElement('canvas');
canvas.width = canvas.height = 280;
const ctx = canvas.getContext('2d');
const grain = ctx.createImageData(280,280);
for (let i=0; i<grain.data.length; i+=4) {
  const c = 255 - Math.pow(Math.random(), 3) * 68;
  grain.data.set([c,c,c,255],i);
}
ctx.putImageData(grain,0,0);
root.style.setProperty('--beads','url('+canvas.toDataURL()+')');

function showLight() {
  hero.style.setProperty('--x', x*100+'%');
  hero.style.setProperty('--y', y*100+'%');
}
function tick(now) {
  const idle = auto && now - last > 2100;
  const portrait = matchMedia('(max-aspect-ratio: 4/5)').matches;
  if (idle) {
    phase += Math.min(now - (tick.time || now), 50)*.00051;
    targetX = .46 + .31*Math.sin(phase);
    targetY = (portrait ? .51 : .47) + .085*Math.cos(phase+.5);
  }
  tick.time = now;
  const rate = reduced.matches ? 1 : idle ? .044 : .32;
  x += (targetX-x)*rate;
  y += (targetY-y)*rate;
  showLight();
  moving = Math.abs(targetX-x)+Math.abs(targetY-y) > .0005;
  frame = visible && (auto || moving) ? requestAnimationFrame(tick) : 0;
}
function wake() {
  if (visible && !frame) frame = requestAnimationFrame(tick);
}
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(hero);
function point(event) {
  if (event.target.closest('button,a')) return;
  const box = hero.getBoundingClientRect();
  targetX = (event.clientX-box.left)/box.width;
  targetY = (event.clientY-box.top)/box.height;
  last = performance.now();
  wake();
}
hero.addEventListener('pointermove',point);
hero.addEventListener('pointerdown',point);
hero.addEventListener('keydown', e => {
  if (e.target !== hero || !e.key.startsWith('Arrow')) return;
  e.preventDefault();
  const clamp = v => Math.min(1,Math.max(0,v));
  targetX = clamp(targetX+.08*((e.key==='ArrowRight')-(e.key==='ArrowLeft')));
  targetY = clamp(targetY+.08*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
  last = performance.now();
  wake();
});
function setSweep(on) {
  auto = on;
  light.classList.toggle('off',!on);
  light.title = (on ? 'Pause' : 'Start')+' automatic beam';
  light.setAttribute('aria-label',light.title);
  if (!on) { targetX=x;targetY=y; }
  wake();
}
light.onclick = () => setSweep(!auto);
reduced.addEventListener('change',()=>setSweep(!reduced.matches));
setSweep(auto);

const logo = (id,x,y,w,h) => `<image href="logo/${id}.svg" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const txt = (s,x,y,size=12,anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="white" font-family="Archivo" font-size="${size}" font-weight="750">${s}</text>`;
const ink = content => `<g class="ink">${content}</g>`;
const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
const beads = (x,y,n=24,rows=5,p=8) => `<g fill="white" transform="translate(${x} ${y})">${repeat(rows,j=>repeat(n,i=>`<circle cx="${i*p}" cy="${j*p}" r="${p*.46*(1-i/n)**(1+j%3*.52)}"/>`))}</g>`;
const line = (d,color='#454548',w=1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
function drawing(id,body) {
  const defs = `<defs>
    <linearGradient id="cloth" x2="1" y2=".25"><stop stop-color="#0a0a0b"/><stop offset=".1" stop-color="#18181a"/><stop offset=".18" stop-color="#101012"/><stop offset=".41" stop-color="#19191c"/><stop offset=".7" stop-color="#101012"/><stop offset=".88" stop-color="#181819"/><stop offset="1" stop-color="#09090a"/></linearGradient>
    <linearGradient id="metal" x2=".66" y2="1"><stop stop-color="#959599"/><stop offset=".2" stop-color="#1b1b1d"/><stop offset=".46" stop-color="#636365"/><stop offset=".53" stop-color="#d9d9dd"/><stop offset=".68" stop-color="#353537"/><stop offset="1" stop-color="#77777a"/></linearGradient>
    <pattern id="mesh" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".72" fill="#000" opacity=".38"/></pattern>
    <pattern id="weave" width="3" height="3" patternUnits="userSpaceOnUse"><path stroke="#777" opacity=".29" d="M0 0H3"/></pattern>
  </defs>`;
  return `<svg viewBox="0 0 540 440" aria-hidden="true">${(defs+body).replace(/id="/g,'id="'+id).replace(/url\(#/g,'url(#'+id)}</svg>`;
}
const bib = `<rect x="67" y="75" width="406" height="302" fill="#111113" stroke="#393939" rx="4"/>
  ${[85,455].map(x=>[92,359].map(y=>`<circle cx="${x}" cy="${y}" r="6" fill="#29292c" stroke="#777" stroke-width="2"/>`).join('')).join('')}
  ${ink(logo('nm',102,99,98,34)+txt('LOS ANGELES 10K',431,125,17,'end')+logo('bib',95,151,348,152)+line('M103 322H433','#fff',1.6)+txt('6:00 / KM',105,349,16,'start')+txt('09.18.27',431,349,16,'end'))}`;
const ribbon = `<path d="M-37 -25H37V275H-37Z" fill="url(#cloth)" stroke="#363638"/>
  ${line('M-32 -25V268M32 -25V268')}
  ${ink(repeat(3,i=>logo('nm',-26,12+i*70,52,20)+beads(-24,43+i*70,10,4,5)))}
  <path d="M-37 -25H37V275H-37Z" fill="url(#weave)"/>`;
const medal = `<g transform="translate(185 0) rotate(-20)">${ribbon}</g><g transform="translate(355 0) rotate(20)">${ribbon}</g>
  <rect x="225" y="223" width="90" height="56" rx="10" stroke="url(#metal)" fill="none" stroke-width="10"/>
  <circle cx="270" cy="316" r="95" fill="url(#metal)"/><circle cx="270" cy="315" r="91" fill="#171719" stroke="#080808" stroke-width="3"/>
  <circle cx="270" cy="315" r="84" fill="none" stroke="url(#metal)" stroke-dasharray="1 3" stroke-width="6"/>
  ${ink(logo('night-miles',193,265,149,83)+txt('10K   /   FINISHER',270,367,10))}`;
const wrist = `<g transform="rotate(-13 270 220)">
  <rect x="32" y="168" width="476" height="104" rx="6" fill="url(#cloth)" stroke="#060607"/>
  ${line('M33 175H507M33 265H507')}
  ${ink(logo('night-miles',110,186,121,68)+beads(253,190,19,7,10))}
  <rect x="32" y="168" width="476" height="104" fill="url(#weave)"/>
  <rect x="63" y="163" width="34" height="114" rx="7" fill="#09090a" stroke="#444"/>
  ${repeat(6,i=>line('M73 '+(205+i*6)+'h14','#222',3))}
  <rect x="454" y="169" width="53" height="102" rx="5" fill="#121214" stroke="#050505"/>
  ${ink(logo('nm',460,210,42,20))}</g>`;
const bagShape='M122 56Q128 53 138 55H402Q419 53 418 61L414 134L425 392Q416 411 390 408H148Q123 408 115 395L125 154Z';
const bag = `${[0,1].map(n=>`<g transform="${n?'translate(540 0) scale(-1 1)':''}">${line('M137 67C49 61 131 284 132 390M139 65C39 58 114 307 132 390','#0a0a0b',6)}</g>`).join('')}
 <path d="${bagShape}" fill="url(#cloth)" stroke="#0c0c0c"/>
 ${line('M122 82H418M122 86H418M120 358L170 407M420 358L370 407')}
 ${ink(logo('night-miles',141,114,248,142)+txt('LOS ANGELES 10K',166,280,11,'start')+txt('09.18.27',365,280,11,'end')+beads(126,317,33,4,9))}
 <path d="${bagShape}" fill="url(#mesh)"/>
 ${[137,403].map(x=>`<circle cx="${x}" cy="389" r="6" fill="#09090a" stroke="url(#metal)" stroke-width="3"/>`).join('')}`;
const marker = `<path d="M152 407H388L370 381H170Z" fill="#070708"/><rect x="177" y="44" width="186" height="346" rx="5" fill="#101012" stroke="#444"/>
 ${ink(logo('nm',214,67,112,39)+logo('five',194,124,152,176)+txt('KM',270,336,32)+beads(183,357,22,4,8))}`;
const flag = `<path d="M169 426L169 32" stroke="#09090a" stroke-width="8"/><path d="M168 426V36" stroke="#555"/>
 <path d="M173 39H375V369L173 336Z" fill="url(#cloth)"/>
 ${line('M181 40V337M184 40V338')}
 ${ink(logo('nm',219,67,113,39)+logo('pace',194,137,166,83)+txt('MIN / KM',279,251,22)+line('M198 278H355','#fff')+txt('NIGHT MILES',279,307,16)+beads(202,323,20,2,8))}`;
const cut='M213 42Q270 53 327 42L420 77L497 171L421 228L393 196L399 411Q270 423 141 411L147 196L119 228L43 171L120 77Z';
const shirt = `<path d="${cut}" fill="url(#cloth)" stroke="#080808"/>
 <path d="M213 42Q270 53 327 42C314 119 226 119 213 42" fill="#0a0a0a" stroke="#252527" stroke-width="7"/>
 ${line('M119 78Q154 124 147 196M421 78Q386 124 393 196M142 399Q270 411 398 399M54 159L129 214M486 159L411 214','#303033')}
 ${ink(logo('night-miles',162,133,210,121)+txt('10K    /    FINISHER',270,277,15)+beads(177,299,25,3,8)+line('M63 147L136 201M477 147L404 201','white',6)+logo('nm',342,361,42,16))}
 <path d="${cut}" fill="url(#mesh)"/>`;
const pieces = [['Race bib',bib],['Medal & ribbon',medal],['Wristband',wrist],['Kit pickup bag',bag],['Kilometre marker',marker],['Pace flag',flag],['Finisher shirt',shirt]];
const gallery = find('.pieces');
const switches = [...root.querySelectorAll('.lightbar button')];
gallery.innerHTML = pieces.map(([name,art],i)=>`<figure>${drawing('kit'+i,art)}<figcaption>${name}<span></span></figcaption><button type="button" aria-label="Illuminate ${name}"></button></figure>`).join('');
const cards = [...gallery.children];
function illuminate(card,on) {
  card.classList.toggle('lit',on);
  card.querySelector('span').textContent=on?'Lit':'Unlit';
  card.querySelector('button').setAttribute('aria-pressed',on);
}
function sync(){
  switches.forEach((b,i)=>b.setAttribute('aria-pressed',cards.every(card=>card.classList.contains('lit')===!!i)));
}
cards.forEach(card=>{
  illuminate(card,true);
  card.querySelector('button').onclick=()=>{illuminate(card,!card.classList.contains('lit'));sync()};
});
switches.forEach((b,i)=>b.onclick=()=>{cards.forEach(card=>illuminate(card,!!i));sync()});

const symbol = {
  heart:'M12 21C10 19 2 14 2 8A5.5 5.5 0 0 1 12 5A5.5 5.5 0 0 1 22 8C22 14 14 19 12 21Z',
  bubble:'M5 18A10 10 0 1 1 10 22L3 23Z',
  send:'M2 4L22 2L15 22L11 13ZM11 13L22 2',
  save:'M5 2H19V22L12 17L5 22Z',
  grid:'M2 2H22V22H2ZM2 9H22M2 15H22M9 2V22M15 2V22',
  reels:'M5 2H19Q22 2 22 5V19Q22 22 19 22H5Q2 22 2 19V5Q2 2 5 2ZM2 8H22M7 2L11 8M14 2L18 8M10 12L15 15L10 18Z',
  menu:'M2 6H22M2 12H22M2 18H22',
  person:'M3 22V19Q3 14 12 14T21 19V22M7 7A5 5 0 1 0 17 7A5 5 0 1 0 7 7',
  x:'M3 3L21 21M3 21L21 3',
  back:'M14 4L6 12L14 20'
};
const icon = id => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${symbol[id]}"/></svg>`;
const avatar = '<img class="avatar" src="logo/nm.svg" alt="Night Miles">';
const account = `<div class="account">${avatar}<b>nightmiles</b><span>•••</span></div>`;
const actions = `<div class="actions">${['heart','bubble','send','save'].map(icon).join('')}</div>`;
const status = `<div class="status"><b>8:00</b><i></i><svg viewBox="0 0 52 14" aria-hidden="true" fill="white"><path d="M0 12V9H2V12ZM4 12V7H6V12ZM8 12V5H10V12ZM12 12V2H14V12ZM17 5Q24 -1 31 5L24 13Z"/><rect x="34" y="3" width="16" height="9" rx="2" stroke="white" fill="none"/><rect x="36" y="5" width="12" height="5"/></svg></div>`;
const profile = `<div class="handle"><b>nightmiles</b>${icon('menu')}</div>
<div class="bio">${avatar}<div><strong>Night Miles</strong><br>Los Angeles 10K<br>Sep 18, 2027 · 8:00 pm<br>Downtown LA</div></div>
<div class="follow"><b>Follow</b><b>Message</b></div>
<div class="tabs">${icon('grid')+icon('reels')+icon('person')}</div>
<div class="feed">${['sprint','distance','shelter','pace','night-miles','start','bib','finish','billboard'].map(id=>['distance','night-miles','bib'].includes(id)?`<img class="art" src="logo/${id}.svg" alt="">`:`<img src="img/${id}.webp" alt="" loading="lazy">`).join('')}</div>`;
const launch = `${account}<div class="post launch"><img class="badge" src="logo/nm.svg" alt=""><img src="logo/night-miles.svg" alt="Night Miles"><small>LOS ANGELES 10K &nbsp; / &nbsp; 09.18.27</small></div>${actions}
<div class="caption"><b>nightmiles</b> Ten kilometres after dark. Saturday, September 18 at 8 pm in downtown Los Angeles.</div>`;
const slides = [['pace','Find<br>a pace.'],['start','Start<br>together.'],['finish','Walk it<br>in.']];
const carousel = `${account}<div class="post deck">
${slides.map(([id,title],i)=>`<div class="slide" style="background-image:linear-gradient(transparent 30%,#000b),url(img/${id}.webp)" ${i?'hidden':''}><img class="badge" src="logo/nm.svg" alt=""><strong>${title}</strong></div>`).join('')}
<span class="count" aria-live="polite"></span>
<button class="prev" aria-label="Previous slide">${icon('back')}</button><button class="next" aria-label="Next slide">${icon('back')}</button>
</div><div class="pager"><i></i><i></i><i></i></div>${actions}<div class="caption"><b>nightmiles</b> Local clubs lead the pace groups. The last group walks.</div>`;
const story = `<div class="story">${account.replace('•••',icon('x'))}<div><img src="logo/distance.svg" alt="10K"><b>Tonight at 8.</b><small>DOWNTOWN LOS ANGELES</small></div></div><div class="reply"><span>Send message</span>${icon('heart')+icon('send')}</div>`;
find('.phones').innerHTML = [profile,launch,carousel,story].map((page,i)=>`<figure><div class="phone"><div class="screen">${status+page}</div></div><figcaption>${['Profile','Launch post','Carousel','Story'][i]}</figcaption></figure>`).join('');
let current = 0;
function changeSlide(delta){
  current = (current+delta+slides.length)%slides.length;
  root.querySelectorAll('.slide').forEach((slide,i)=>slide.hidden=i!==current);
  root.querySelectorAll('.pager i').forEach((dot,i)=>dot.classList.toggle('on',i===current));
  find('.count').textContent = (current+1)+' / '+slides.length;
}
changeSlide(0);
find('.prev').onclick=()=>changeSlide(-1);
find('.next').onclick=()=>changeSlide(1);
let touchX;
find('.deck').addEventListener('touchstart', e=>touchX=e.touches[0].clientX,{passive:true});
find('.deck').addEventListener('touchend', e=>{
  const dx=e.changedTouches[0].clientX-touchX;
  if(Math.abs(dx)>36)changeSlide(dx<0?1:-1);
},{passive:true});

const flows = [
  {
    name:'Bib assignment',
    steps:[['Claude','Every hour, Claude pairs each new entry with a bib and a pace group.'],['RunSignup','Claude reads the runner’s pace.'],['Google Sheets','Claude saves the next free number and the matching group.']],
    out:`<small>Google Sheets · Start list</small><div class="sample">${avatar}<img src="logo/bib.svg" alt="1846"><b>6:00 / KM</b></div>`
  },
  {
    name:'Race posts',
    steps:[['Claude','Every morning, Claude checks for a scheduled post.'],['Google Sheets','Claude reads the approved caption and date.'],['Canva','Claude sets the start time in the story template.'],['Instagram','Claude publishes the story.']],
    out:'<small>Instagram · Story</small><div class="sample published"><img src="logo/distance.svg" alt="10K">Tonight at 8.</div>'
  },
  {
    name:'Start reminder',
    steps:[['Claude','Every race day at 4 pm, Claude sends one reminder per runner.'],['RunSignup','Claude checks the contact preference.'],['Google Sheets','Claude looks up the pace group.'],['Twilio','Claude texts runners who opt in.'],['Gmail','Claude emails everyone else.']],
    out:'<small>Twilio · Text message</small><div class="sample sms">Night Miles starts at 8 pm in downtown LA. Look for the 6:00 / km flag.</div>'
  }
];
if (find('.flows')) find('.flows').innerHTML = flows.map(({name,steps,out})=>`<article><h3>${name}</h3><ol>${steps.map(([app,action])=>`<li><b>${app}</b>${action}</li>`).join('')}</ol><div class="result">${out}</div></article>`).join('');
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
