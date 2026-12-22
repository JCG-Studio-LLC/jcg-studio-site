const photo=(name,alt='',cls='')=>`<img loading="lazy" src="img/wild-${name}.webp" alt="${alt}" class="${cls}">`;
const stamp=icon('stamp'),brand=icon('brand','-4 -4 802 500');
const phone=(title,body)=>`<figure><div class="phone"><div class="screen">
<div class="phone-brand">${stamp}${icon('letters','-4 -4 802 108')}</div>
${body}</div></div><figcaption>${title}</figcaption></figure>`;
$('.phones').innerHTML=phone('The house',`
  <div class="house-screen"><div class="courtyard">${photo('door','Courtyard seen from the door')}</div>
  <div class="inset"><span class="label">Oaxaca de Juárez</span><h3>The house</h3>
  <p>An old colonial house with eight rooms, a few streets from Santo Domingo.</p>
  <a class="action" href="#top">Choose a key ${arrow}</a></div></div>
`)+phone('Room 3 · Cantera',`
  <div class="room-screen">
  <button class="bed" aria-label="Cotton bedspread by Taller Ruiz">${photo('room','Cotton bedspread')}<span>+</span></button>
  <div class="inset"><span class="label">Habitación 03</span><h3>Cantera</h3>
  <p>Double room · $3,200 MXN per night</p>
  <div class="object-list">${makers.map(([es,en,m],i)=>`<button data-maker="${i}">${en}<i>${m}</i> +</button>`).join('')}</div></div>
  <div class="object-card" hidden></div></div>
`)+phone('Book a stay',`<div class="booking inset"></div>`)+phone('House shop',`<div class="shop"></div>`);
const card=$('.object-card');
function openCard(i){
  card.innerHTML=makerLabel(i)+`<button class="label">Back to Cantera ×</button>`;
  card.hidden=false;
  const back=card.querySelector('button');
  back.onclick=()=>{card.hidden=true;$('.object-list').children[i].focus({preventScroll:true})};
  back.focus({preventScroll:true});
}
$('.bed').onclick=()=>openCard(0);
document.querySelectorAll('[data-maker]').forEach(b=>b.onclick=()=>openCard(+b.dataset.maker));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden)card.querySelector('button').click()});

let checkin=12,checkout=14,guests=2;
const amount=n=>'$'+n.toLocaleString('en-US')+' MXN';
function booking(review=false){
  const total=amount((checkout-checkin)*3200);
  const dates=`<div class="dates"><div><span class="label">Check-in</span>${checkin} Mar</div><div><span class="label">Check-out</span>${checkout?checkout+' Mar':'—'}</div><button aria-label="Change number of guests"><span class="label">Guests</span>${guests} ⌄</button></div>`;
  $('.booking').innerHTML=review?`
    <span class="label">Stay details</span><h3>Cantera</h3>
    ${photo('room','Room 3')}${dates}
    <p>${checkout-checkin} ${checkout-checkin===1?'night':'nights'} × $3,200 MXN</p>
    <div class="row">Stay total <strong>${total}</strong></div>
    <button class="action">Edit stay</button>`:`
    <span class="label">Cantera · Room 03</span><h3>Book a stay</h3>
    ${dates}
    <div class="month label">March 2027</div>
    <div class="calendar">${[...'MTWTFSS'].map(d=>`<span>${d}</span>`).join('')}
    ${repeat(31,i=>`<button aria-label="March ${i+1}" class="${[checkin,checkout].includes(i+1)?'chosen':i+1>checkin&&i+1<checkout?'between':''}">${i+1}</button>`)}
    </div><div class="row">Stay total <strong>${checkout?total:'—'}</strong></div>
    <button class="action" ${!checkout?'disabled':''}>${checkout?'Book this room':'Choose check-out'} ${arrow}</button>`;
  $('.dates button').onclick=()=>{guests=guests===2?1:2;booking(review)};
  $('.booking .action').onclick=()=>booking(!review);
  document.querySelectorAll('.calendar button').forEach((b,i)=>b.onclick=()=>{
    if(checkout||i+1<=checkin){checkin=i===30?30:i+1;checkout=i===30?31:0}else checkout=i+1;
    booking();
  });
}
booking();
let inBag=false;
function shop(){
  $('.shop').innerHTML=`
    <div class="cup">${photo('shop','Barro negro cups on the shelf')}</div>
    <div class="inset"><span class="label">House shop &nbsp; / &nbsp; 01</span><h3>Barro negro cup</h3>
    <p>Taller Cruz<br>San Bartolo Coyotepec</p>
    <div class="row">Workshop price <span>$400 MXN</span></div>
    <div class="row">House margin <span>$80 MXN</span></div>
    <button class="action">${inBag?'Remove from bag':'Add to bag'} <span>$480 MXN</span></button></div>`;
  $('.shop .action').onclick=()=>{inBag=!inBag;shop()};
}
shop();

const handle='casaalba.oaxaca';
const avatar=`<span class="avatar">${stamp}</span>`;
const account=`<div class="account">${avatar}<b>${handle}</b><span>•••</span></div>`;
const actions=`<div class="post-actions"><svg viewBox="0 0 278 24" fill="none" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" d="M12 21C-10 6 6-3 12 6 18-3 34 6 12 21ZM37 18a10 10 0 1 1 4 3l-6 1zM68 4l21-2-6 20-5-10zM78 12 89 2M259 3h16v19l-8-5-8 5z"/></svg></div>`;
const profile=`<div class="profile social-piece"><strong>${handle}</strong>
  <div>${avatar}<div><b>Casa Alba</b><p>Hotel · Oaxaca de Juárez</p></div></div>
  <p>Eight rooms around a courtyard in Oaxaca de Juárez. A few streets from Santo Domingo.</p>
  <div class="feed">${photo('door')}${photo('room')}<span>${brand}</span>${photo('loom')}${photo('shop')}${photo('board')}</div></div>`;
const launch=`<div class="post social-piece">${account}<div class="post-photo">${photo('door','Brass sign at the entrance')}</div>${actions}
  <p><b>${handle}</b> Casa Alba is open. Look for the brass sun beside the wooden doors. Your key is ready. <br>#CasaAlba #Oaxaca</p></div>`;
const socialPiece=(caption,inside)=>`<figure><div>${inside}</div><figcaption>${caption}</figcaption></figure>`;
$('.social-grid').innerHTML=socialPiece('Instagram profile',profile)+socialPiece('Launch post',launch)+socialPiece('Carousel · Cantera',`<div class="post social-piece">${account}<div class="slides"></div></div>`)+socialPiece('Story · House shop',`<div class="story social-piece"></div>`);
const frames=[
 ['room','Cantera','Four workshops in one room. Come inside Cantera.'],
 ['board','Taller López','Taller López makes the brass tag on your key.'],
 ['','Taller García','Taller García weaves the wool rug beside the bed.'],
 ['loom','Taller Ruiz','Taller Ruiz weaves the cotton bedspread in Mitla.'],
 ['shop','Taller Cruz','Taller Cruz shapes the barro negro cup by your bed.']
];
function carousel(i){
  const [pic,title,desc]=frames[i];
  $('.slides').innerHTML=`<div class="post-photo slide">${pic?photo(pic):icon('piece3','0 0 175 175')}
    <span class="label">${i+1} / 5</span><h3>${title}</h3>
    <button class="prev" aria-label="Previous slide">${arrow}</button><button class="next" aria-label="Next slide">${arrow}</button></div>
    ${actions}<p><b>${handle}</b> ${desc}</p>`;
  $('.prev').onclick=()=>carousel((i+4)%5);
  $('.next').onclick=()=>carousel((i+1)%5);
}
carousel(0);
function story(second){
  $('.story').innerHTML=`${photo(second?'shop':'room','Barro negro cup')} ${account}
    <button aria-label="${second?'First story':'Next story'}"><span class="label">0${second?2:1} / 02 &nbsp; →</span><h3>${second?'Find it in the house shop.':'See the cup beside the bed?'}</h3></button>
    ${second?'<a class="label" href="#product">Visit the shop ↗</a>':''}`;
  $('.story button').onclick=()=>story(!second);
}
story(false);

const glyphs={
  'Claude':repeat(12,i=>`<path d="M18 18l-1.6 -${12+i%4} 3 -1Z" transform="rotate(${i*30} 18 18)"/>`)+circle(18,18,3,'currentColor'),
  'Gmail':line('M4 29V9l14 11L32 9v20',5)+line('M3 6l15 11L33 6',2),
  'Cloudbeds':line('M9 26h16a7 7 0 0 0 1-14 9 9 0 0 0-17 3 5.5 5.5 0 0 0 0 11ZM11 20h14M11 18v5m14-5v5',2.4),
  'Google Sheets':line('M7 3h15l7 7v23H7zM21 3v8h8M12 16h12v11H12zM18 16v11M12 21h12',2),
  'Google Maps':line('M18 33C15 25 6 20 6 14a12 12 0 0 1 24 0c0 6-9 11-12 19Z',2.5)+circle(18,14,4,'currentColor'),
  'WhatsApp Business':line('M5 32l2-7a14 14 0 1 1 5 5Z',2.4)+type(18,24,18,'B','DM'),
  'Shopify':`<path d="M6 10 28 6l4 25-28 2Z"/>`+line('M11 13C11-1 23-2 23 12',2)+line('M21 15c-7-2-10 2-5 5s2 7-5 5',2.8,paper),
  'Approval':line('M4 19l9 9L32 7',3)
};
const glyph=app=>`<svg viewBox="0 0 36 36" aria-hidden="true">${glyphs[app]}</svg>`;
function email(to,subject,body){
  return `<div class="email output"><div class="mailbar">${glyph('Gmail')} Gmail <span>Draft</span></div><div class="mailrow">To &nbsp; ${to}</div><div class="mailrow"><b>${subject}</b></div><p>${body}</p><div class="signature">${stamp} Casa Alba</div></div>`;
}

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
