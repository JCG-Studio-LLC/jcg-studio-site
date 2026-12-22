const $ = selector => document.querySelector(selector);
const ticks = '<i class="ticks"></i>';
const mark = '<span class="mark">In <em>Bloom</em></span>';
const lock = '<span class="lock">'+ticks+mark+'</span>';
const title = 'Flowers in Contemporary Photography';
const dates = 'March 6 – May 30, 2027';
const prints = [
  ['hero-iris','Radiating Veins'],
  ['print-1-poppy','Red Creases','Inês Valeiro','Common poppy','Papaver rhoeas',100,15,36,'Évora, Portugal','1:1'],
  ['print-2-iris-fold','Lower Fold','Emi Kitase','German iris','Iris germanica',65,7,64,'Nara, Japan','2:1'],
  ['print-3-ranunculus','Inward Spiral','Samir Belhadi','Persian buttercup','Ranunculus asiaticus',90,13,112,'Tétouan, Morocco','1:1'],
  ['print-4-calla','White Rim','Lindiwe Nelani','Calla lily','Zantedeschia aethiopica',100,15,28,'Stellenbosch, South Africa','1:1'],
  ['print-5-tulip','Violet Fringe','Pieter Veldink','Parrot tulip','Tulipa gesneriana, Parrot Group',65,4,186,'Lisse, Netherlands','5:1'],
  ['print-6-sweetpea','Through the Standard','Marta Sorelli','Sweet pea','Lathyrus odoratus',90,13,24,'Lucca, Italy','1:1']
];
const src = n => 'img/'+prints[n][0]+'.webp';
const num = n => String(n).padStart(2,'0');
const make = n => {
  const [,,,,,mm,cm,frames,town] = prints[n];
  return `<span>${mm} mm macro · ${cm} cm from the lens</span><span>${frames} frames · ${town}</span>`;
};

const crops = [
  ['Wall','1:1','0 0 600 800'],
  ['Banner','1.5:1','0 399 280 398'],
  ['Poster','2:1','4 465 238 315'],
  ['Catalog','3:1','14 536 166 196'],
  ['Ticket','5:1','28 596 113 112'],
  ['Wristband','5:1']
];
function cut(n, box, scale='', extra='') {
  const size=n?'600 750':'600 800';
  return `<div class="cut ${extra}"><svg role="img" aria-label="${prints[n][1]}" viewBox="${box||'0 0 '+size}" preserveAspectRatio="xMidYMid slice"><image href="${src(n)}" width="600" height="${size.slice(4)}"/></svg>${ticks}${scale?'<span class="ratio">'+scale+'</span>':''}</div>`;
}
let edgeIndex=0;
function edge(){
  const id='rim'+(++edgeIndex);
  return `<div class="cut edge"><svg role="img" aria-label="The rim of the iris petal" viewBox="30 620 110 84" preserveAspectRatio="none">
    <clipPath id="${id}"><path d="M30 694 Q53 645 81 636 T140 640 L140 650 Q110 637 83 645 T30 702Z"/></clipPath>
    <image href="${src(0)}" width="600" height="800" clip-path="url(#${id})"/>
  </svg>${ticks}</div>`;
}
const crop = i => cut(0,crops[i][2],crops[i][1]);
$('#scale').innerHTML=crops.map(([piece,ratio,box],i)=>`<figure>${i===5?edge():cut(0,box)}<figcaption class="mono"><span>${piece}</span>${ratio}</figcaption></figure>`).join('');

$('#gallery').innerHTML=`<article class="wall sample">
  <div>${mark}<div class="wall-info"><b>${title}</b><span>${dates}</span></div>
  <p>Six photographers look at flowers up close. Beside each print, the photographer tells you where the flower grows and how many frames go into the picture.</p></div>
  ${crop(0)}</article>`;
$('#banner').innerHTML=`<div class="pole"></div><article class="banner sample">
  <div>${mark}</div>${crop(1)}<div>${dates}</div></article>
  <div class="detail">${crop(1)}</div>`;

function poster(n) {
  const plate = n===0?crop(2):cut(n,n===1?'50 64 485 600':'18 39 500 660','2:1');
  return `<article class="poster sample p${n}">${plate}
    <div class="mast">${mark}<span>Flowers in<br>Contemporary<br>Photography</span></div>
    <div class="poster-foot"><span>March 6 – May 30<br>2027</span><span>Timed entry<br>$18</span></div>
  </article>`;
}
$('#posters').innerHTML=[1,0,4].map(poster).join('');

$('#books').innerHTML=`<article class="cover sample">
  ${crop(3)}<div class="jacket">${mark}<div>${title}</div></div>
  <div class="edition">Exhibition catalog &nbsp; / &nbsp; 2027</div></article>
  <article class="spread sample">
    ${cut(1,null,'1:1')}
    <div class="leaf">${mark}<div class="imprint"><span>${title}</span><span>${dates}</span></div>
    <div class="folio"><span>01 &nbsp; / &nbsp; Red Creases</span><span>Inês Valeiro</span></div></div>
  </article>`;

function label(n){
  const [,name,artist,flower,latin,,,,,mag]=prints[n];
  return `<article class="label sample"><div class="label-top"><div><b>${artist}</b><h3>${name}</h3></div>${cut(n,'90 95 390 530',mag)}</div>
    <div class="botany">${flower}<br><i>${latin}</i></div>
    <div class="making">${make(n)}</div><div class="plate-id"><span>In Bloom</span><span>${num(n)} / 06</span></div>
  </article>`;
}
$('#labels').innerHTML=prints.slice(1).map((_,i)=>label(i+1)).join('');

const barcode = '<div class="barcode" aria-label="Ticket IB 0417 1030 01"></div>';
$('#tickets').innerHTML=`<article class="ticket front sample">${crop(4)}
  <div class="face">${mark}<div>Saturday, April 17, 2027<br>Entry 10:30–10:45 am</div></div>
  <div class="stub">${barcode}<span>$18</span></div></article>
  <article class="ticket back sample"><div><div class="terms"><b>Admit one</b><span>Group of 8</span></div>
    <p>Show this ticket at the door. Keep your wristband on for re-entry.</p>
    <div class="serial">IB &nbsp; / &nbsp; 0417 &nbsp; / &nbsp; 1030 &nbsp; / &nbsp; 01</div></div>
    <div class="stub">${lock}<span>10:30</span></div></article>`;
$('#bands').innerHTML=`<article class="band sample"><div class="seal"></div>${mark}${edge()}<span>April 17<br>10:30 am</span><span>5:1</span></article>`;
$('#totes').innerHTML=`<div class="tote"><div class="handle"></div><div class="handle"></div>
  <article class="canvas-bag sample">${edge()}<div>${mark}<span>5:1</span></div></article></div>`;

function mountSheets(selector, groups){
  const el=$(selector), children=Array.from(el.children);
  groups.forEach(indices=>{
    const stand=document.createElement('div');
    stand.className='stand';
    el.append(stand);
    indices.forEach(i=>stand.append(children[i]));
  });
}
mountSheets('#banner',[[0,1]]);
mountSheets('#posters',[[0],[1],[2]]);
mountSheets('#books',[[0],[1]]);
mountSheets('#bands',[[0]]);
mountSheets('#totes',[[0]]);

const swatches = [
  ['Ink','#211B24',24.6724,23.497],
  ['Iris','#E1D1F0',37.8096,36.0083],
  ['Poppy','#F05B41',5.4976,10],
  ['Haze','#A395BE',15.8783,15.1218],
  ['Paper','#FBF6ED',16.1421,15.373]
];
$('.palette').innerHTML=swatches.map(([name,hex,pct,width],i)=>
  `<div style="width:${width}%;background:${hex};color:var(--${i?'ink':'paper'})"><span><b>${name}</b><small class="mono">${hex}</small></span><small class="mono">${pct.toFixed(1)}%</small></div>`
).join('');

const arrow=(direction=1)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true" style="transform:scaleX(${direction})"><path d="M2 12h19m-8-8 8 8-8 8"/></svg>`;
const phone = (id,content)=>`<article class="phone" id="${id}"><div class="screen">${content}</div></article>`;
const times=['10:00','10:15','10:30','10:45','11:00','11:15','11:30'];
const places=[0,0,3,1,3,8];
const entry=i=>times[i]+'–'+times[i+1]+' am';
const nav=(id,text)=>`<a class="phone-btn" href="#${id}">${text}${arrow()}</a>`;
$('#phones').innerHTML=[
  phone('visit',`<div class="feature">${cut(0,'0 50 600 750','1:1')}${mark}</div>
    <div class="phone-pad"><p>${title}</p><div class="phone-notes">${dates}</div>
    ${nav('pick','Book tickets')}<a href="#work">View prints</a></div>`),
  phone('pick',`<div class="phone-pad"><div class="phone-notes">In Bloom &nbsp; / &nbsp; Timed entry</div>
    <h3>Pick a time</h3><p>Saturday, April 17</p>
    <div class="times">${places.map((n,i)=>`<button data-slot="${i}" aria-pressed="${i===2}" ${!n?'disabled':''}><span>${times[i]} am</span><span>${n?n+' left':'Full'}</span></button>`).join('')}</div>
    ${nav('wallet','Show ticket · $18')}</div>`),
  phone('work',`<div id="active-print" aria-live="polite"></div>
    <div class="print-nav"><button aria-label="Previous print">${arrow(-1)}</button><span class="phone-notes"></span><button aria-label="Next print">${arrow()}</button></div>`),
  phone('wallet',`<div class="phone-pad"><div class="wallet-top"><span>Wallet</span><a href="#pick">Change time</a></div>
    <div class="pass">${cut(0,crops[4][2],'5:1')}${mark}
      <div class="pass-info">Saturday, April 17, 2027<b class="window" aria-live="polite">${entry(2)}</b></div>
      <div class="qr" role="img" aria-label="Admission code"></div>
      <div class="phone-notes">Admit one &nbsp; / &nbsp; $18</div>
    </div></div>`)
].join('');
let plate=2;
function showPrint(){
  const [,name,artist,flower,,,,,,ratio] = prints[plate];
  $('#active-print').innerHTML=`${cut(plate,null,ratio)}
    <div class="phone-pad"><div>${artist}</div><h3>${name}</h3><p>${flower}</p>
    <div class="phone-notes">${make(plate)}</div></div>`;
  $('.print-nav span').textContent=num(plate)+' / 06';
}
showPrint();
$('.print-nav button').onclick=()=>{plate=(plate+4)%6+1;showPrint()};
$('.print-nav button:last-child').onclick=()=>{plate=plate%6+1;showPrint()};

const avatar=`<div class="avatar">${mark}</div>`;
const head=`<div class="post-header">${avatar} <b>inbloom.photo</b></div>`;
const carousel = [
  ['How to read an <em>In Bloom</em> label','0 0 600 750'],
  ['Emi Kitase<br><em>Lower Fold</em>','40 60 500 625','Photographer and title'],
  ['65 mm macro','92 110 360 450','The lens sits 7 cm from the iris.'],
  ['64 frames','148 160 265 332','Emi stacks the frames to keep the fold sharp.'],
  ['2:1','200 210 180 225','The iris is twice life size on the sensor.']
];
$('#posts').innerHTML=`
  <article class="network profile" aria-label="Instagram profile">
    <div class="handle-name"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-label="Instagram"><rect x="2" y="2" width="20" height="20" rx="6"/><circle cx="12" cy="12" r="5"/><circle cx="18" cy="6" r=".6"/></svg>inbloom.photo</div>
    <div class="bio">${avatar}<p><b>In Bloom</b><br>${title}<br>${dates}<br><a href="#pick">Book a time ↗</a></p></div>
    <div class="tiles">${[2,1,4,3,6,5].map(n=>cut(n)).join('')}</div>
  </article>
  <article class="network launch">${head}
    <div class="post-image">${cut(5,null,'5:1')}${mark}<span>Opens March 6</span></div>
    <p><b>inbloom.photo</b> Six photographers look at the folds, ridges and veins of flowers. Eight people enter at a time so you can stand close.</p>
  </article>
  <article class="network guide" aria-label="How to read a label">${head}
    <div id="slide" aria-live="polite"></div>
    <div class="slide-controls"><button aria-label="Previous slide">${arrow(-1)}</button><span></span><button aria-label="Next slide">${arrow()}</button></div>
  </article>
  <article class="story">
    ${cut(2,null,'2:1')}${head}
    <div>How many frames make this fold?</div>
    <p>Emi Kitase stacks <em>64.</em></p>
    <a href="#pick">Pick a time ↗</a>
  </article>`;
let slide=0;
function showSlide(){
  const [text,box,caption]=carousel[slide];
  $('#slide').innerHTML=`${cut(2,box,'2:1')}<h3>${text}</h3><p>${caption||''}</p>`;
  $('.slide-controls span').textContent=num(slide+1)+' / 05';
}
showSlide();
$('.slide-controls button').onclick=()=>{slide=(slide+4)%5;showSlide()};
$('.slide-controls button:last-child').onclick=()=>{slide=(slide+1)%5;showSlide()};

function book(i){
  document.querySelectorAll('[data-slot]').forEach(btn=>{
    const slot=Number(btn.dataset.slot), selected=i===slot;
    btn.setAttribute('aria-pressed',selected);
    const left=places[slot]-Number(selected);
    btn.lastElementChild.textContent=left?left+' left':selected?'Last place':'Full';
  });
  document.querySelectorAll('.window').forEach(el=>el.textContent=entry(i));
  $('.qr').dataset.code=i;
}
$('.times').onclick=e=>{
  const choice=e.target.closest('button');
  if(choice&&!choice.disabled)book(+choice.dataset.slot);
};
book(2);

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
