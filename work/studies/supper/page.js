(()=>{ 

'use strict';
const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const svg = (id, cls='') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const logo = svg('logo','logo');
const dinners = [
 ['Tomato pappardelle','red','cream','Fresh pasta, tomato sauce, cheese and basil'],
 ['Lemon ricotta orecchiette','butter','red','Fresh pasta, lemon, ricotta and herbs'],
 ['Sausage and greens rigatoni','basil','cream','Fresh pasta, sausage, greens and garlic'],
 ['Chicken and white bean stew','cream','basil','Chicken, white beans, stock and rosemary'],
 ['Green curry noodles','ink','butter','Noodles, green curry, coconut milk and basil'],
 ['Pork and pineapple rice bowls','melon','ink','Pork, pineapple, rice and spring onions']
];
const steps = ['Cook the pappardelle in boiling salted water until tender, then drain.', 'Warm the sauce in the pan, then toss in the pasta and cheese.', 'Tear the basil leaves over the pasta.'];
function colors(i){
 const [,ground,print]=dinners[i];
 return `style="--ground:var(--${ground});--print:var(--${print})"`;
}
const menu = `<div><strong>What’s for</strong>${logo}<b>?</b></div><ol>${dinners.map(([dish],i)=>`<li ${colors(i)}>${dish}</li>`).join('')}</ol>`;
document.querySelectorAll('.menu').forEach(m=>m.innerHTML=menu);

const limit = n=>Math.max(0,Math.min(1,n));
function mechanism(surface,button,distance,draw,describe,duration,scrollable=false){
 let position=0, goal=0, pointer=null, frame=0, touched=false;
 function move(n){draw(position=limit(n))}
 function settle(to,ms=duration,done){
   cancelAnimationFrame(frame);
   goal=to;
   describe(to===1);
   const start=position, time=performance.now(), span=ms*Math.sqrt(Math.abs(to-start));
   if(reduced.matches||!span){move(to);done?.();return}
   function tick(now){
     const t=limit((now-time)/span);
     move(start+(to-start)*t*t*(3-2*t));
     if(t<1)frame=requestAnimationFrame(tick);
     else done?.();
   }
   frame=requestAnimationFrame(tick);
 }
 function toggle(){touched=true;settle(goal===1?0:1)}
 surface.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||pointer)return;
   touched=true;
   cancelAnimationFrame(frame);
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY,start:position,goal,drag:false};
   surface.setPointerCapture(e.pointerId);
 });
 surface.addEventListener('pointermove',e=>{
   if(e.pointerId!==pointer?.id)return;
   const dx=e.clientX-pointer.x;
   if(Math.abs(dx)<5&&!pointer.drag)return;
   if(scrollable&&!pointer.drag&&Math.abs(e.clientY-pointer.y)>Math.abs(dx))return;
   pointer.drag=true;
   if(!reduced.matches)move(pointer.start+dx/distance());
 });
 surface.addEventListener('pointerup',e=>{
   if(e.pointerId!==pointer?.id)return;
   const {drag,start}=pointer;
   pointer=null;
   if(!drag||reduced.matches)toggle();
   else settle(Math.abs(position-start)>.16 ? +(position>start) : +(position>.5));
 });
 surface.addEventListener('lostpointercapture',e=>{
   if(pointer?.id===e.pointerId){const previous=pointer.goal;pointer=null;settle(+(previous===1))}
 });
 surface.addEventListener('click',e=>{if(e.detail===0)toggle()});
 button.addEventListener('click',toggle);
 move(0);
 return ()=>{if(!touched&&!reduced.matches)settle(.26,1250,()=>settle(0,1430))};
}
const fridge=$('.appliance'),promptButton=$('.prompt'),kitchen=$('.kitchen'), hinge=$('.hinge');
const hint=mechanism(fridge,promptButton,()=>fridge.offsetWidth*.94,n=>{
  hinge.style.transform=`rotateY(${Math.acos(1-n)*180/Math.PI+7*n}deg)`;
  kitchen.style.setProperty('--light',limit(n*6));
  kitchen.classList.toggle("lit",n>.1);
},open=>{
  const text=open?'Close the fridge':'Open the fridge';
  fridge.setAttribute('aria-expanded',open);
  fridge.setAttribute('aria-label',text);
  promptButton.querySelector('span').textContent=text;
},860);
if(!reduced.matches){
 const start=performance.now();
 requestAnimationFrame(function idle(now){
   if(now-start<2600)requestAnimationFrame(idle);
   else if(kitchen.getBoundingClientRect().bottom>0)hint();
 });
}

function pack(i){
 const [name,,,ingredients]=dinners[i];
 return `<div class="pack" ${colors(i)}><div class="front">
 ${logo}<div class="ingredients">${ingredients}</div>
 <div class="facts"><span>15 minutes · Serves 4</span><span>Recipe inside</span></div>
 <div class="ribbon"><b>${name}</b></div></div></div>`;
}
$('.range').innerHTML=dinners.map((_,i)=>`<div data-print>${pack(i)}</div>`).join('');
$('.stock').innerHTML=[2,0,1,5].map(i=>`<div>${pack(i)}</div>`).join('');
const tag=`<mark>Hungry?</mark>`;
const recipe=`<div class="recipe">
 <div class="mast">${logo}<strong>Tomato pappardelle</strong><span>Serves 4</span></div>
 <ol>${steps.map((s,i)=>`<li><b>${i+1}</b>${i===2?tag:''}<p>${s}</p></li>`).join('')}</ol>
</div>`;
$('.print-recipe').innerHTML=`<div data-print>${recipe}</div>`;
$('.outside').innerHTML=pack(0);
$('.base').innerHTML=recipe;
$('.reverse').innerHTML=recipe;
$('.reverse').setAttribute('aria-hidden','true');
const assembly=$('.assembly'),fold=$('.fold'),unwrap=$('.unwrap-button'),tray=$('.tray'),lid=$('.lid');
const wide=matchMedia('(min-width:720px)');
let travel=0;
function drawPaper(n){
 travel=n;
 const slide=limit(n/.46), follow=limit((n-.48)/.28), unfold=limit((n-.72)/.28);
 tray.style.transform=`translateX(${-97*follow-20*unfold}%)`;
 const shift=122*slide-122*follow;
 fold.style.transform=wide.matches
  ?`translateX(${shift-33.5*unfold}%) scale(${1-.33*unfold})`
  :`translate(${shift}%,${-53*unfold}%) scale(${1+.06*unfold})`;
 lid.style.transform=wide.matches?`rotateY(${unfold*180}deg)`:`rotateX(${-unfold*180}deg)`;
}
wide.addEventListener('change',()=>drawPaper(travel));
mechanism(fold,unwrap,()=>assembly.offsetWidth*1.38,drawPaper,open=>{
 unwrap.setAttribute('aria-expanded',open);
 unwrap.querySelector('span').textContent=open?'Slide it back':'Slide the sleeve off';
},1740,true);


$('.library defs').insertAdjacentHTML('beforeend',`
<symbol id="fork" viewBox="0 0 480 340">
 <g transform="rotate(-29 240 170)" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="var(--butter)">
  <path d="M-58 26Q4 127 150 66T275 137L309 156Q317 8 155 30T-25 -25Z"/>
  <path d="M-32 32Q11 105 145 57M170 47Q281 10 293 79" stroke-width="2" fill="none" stroke-dasharray="3 5"/>
  <path d="M294 121C171 251 442 135 422 275S302 340 321 412L269 393C265 279 355 352 381 276S148 300 249 108Z"/>
  <path d="M302 366Q402 325 403 262Q408 228 350 221" stroke-width="2.5" fill="none" stroke-dasharray="3 5"/>
  <path d="M203 74L203 192Q201 226 230 247L220 434H265L252 247Q281 226 279 192V74Q274 66 269 74L265 171Q262 179 258 171L257 74Q252 66 247 74L244 171Q241 179 237 171L235 74Q230 66 225 74L223 171Q219 179 216 171L213 74Q208 66 203 74Z"/>
  <path d="M190 82C108 105 150 166 252 151S360 66 281 77L280 118Q367 146 294 181C229 213 103 177 159 143L190 139Z"/>
  <path d="M190 88C178 146 368 106 327 186C302 229 107 193 153 131Q159 165 239 162Q100 157 162 89Z"/>
  <path d="M171 93C141 130 390 91 321 173C300 196 193 185 173 165C290 179 300 130 204 135Q121 133 171 93Z"/>
  <path d="M169 104C180 130 308 106 316 145M153 150Q169 188 260 184M301 75Q343 86 325 110" stroke-width="2.5" stroke-dasharray="3 5" fill="none"/>
  <path d="M231 257L230 361" stroke-width="3"/>
 </g>
 <g style="--vein:var(--butter)"><use href="#sprig" x="61" y="157" width="97" height="97"/></g>
</symbol>`);

$('.van-stage').innerHTML=`<svg viewBox="0 0 1120 520" role="img" aria-label="Supper. On the way to the shops">
<defs>
 <linearGradient id="bodywork" x2="0" y2="1">
  <stop stop-color="#fffbe4"/><stop offset=".12" stop-color="#fff1be"/><stop offset=".7" stop-color="#fff1be"/><stop offset=".9" stop-color="#d9bb89"/><stop offset="1" stop-color="#fff1be"/>
 </linearGradient>
 <linearGradient id="window" x2=".3" y2="1"><stop stop-color="#312723"/><stop offset=".56" stop-color="#433834"/><stop offset=".57" stop-color="#544640"/><stop offset="1" stop-color="#201d1d"/></linearGradient>
 <g id="wheel">
  <circle r="83" fill="#181517"/><circle r="74" fill="#282326" stroke="#413537" stroke-width="2"/>
  <circle r="57" fill="#151211"/><circle r="53" fill="url(#bodywork)"/><circle r="46" fill="#807365"/>
  <circle r="40" fill="#322825" stroke="#ede0bf" stroke-dasharray="9 12" stroke-width="13"/>
  <circle r="29" fill="url(#bodywork)"/><circle r="20" fill="var(--red)"/>
  <svg x="-9" y="-13" width="18" height="26" color="var(--cream)"><use href="#monogram"/></svg>
 </g>
 <clipPath id="paint"><path d="M34 56H727L790 224L877 231V304H34Z"/></clipPath>
</defs>
<ellipse cx="544" cy="485" rx="523" ry="10" opacity=".35"/>
<path fill="#191517" d="M48 378H1055V418H48Z"/>
<path fill="url(#bodywork)" d="M30 390V88Q30 34 84 34H721Q792 34 838 91L930 211L1047 249Q1080 263 1080 319V386Q1080 417 1030 417H1010A102 102 0 0 0 806 417H318A102 102 0 0 0 114 417H47Z"/>
<g data-print clip-path="url(#paint)">
 <path fill="var(--red)" d="M34 56H726V232H877V304H34Z"/>
 <g fill="var(--cream)">${Array.from({length:9},(_,i)=>`<path d="M${50+i*17} 56h9v250h-9z"/>`).join('')}</g>
 <use href="#logo" x="219" y="66" width="467" height="194" color="var(--cream)"/>
 <text x="452" y="287" text-anchor="middle" fill="var(--cream)" style="font:700 26px DM;letter-spacing:-1px">On the way to the shops</text>
</g>
<path fill="url(#window)" stroke="#231f20" stroke-width="7" d="M750 80Q784 74 809 100L896 215H752Q743 213 743 204V88Z"/>
<path d="M828 93L921 214H907Z" fill="#282421"/>
<path fill="none" stroke="#3a2b2566" stroke-width="3" d="M729 46V386H792Q800 322 886 294V222L812 106Q797 82 765 67L729 64ZM37 353H108M334 356H707M390 58V395M419 58H692V391H420"/>
<path fill="#2c2625" d="M28 371H109L100 423H34Q16 404 28 371M1020 351H1084V396Q1076 421 1023 421Z"/>
<path fill="#eee3c6" stroke="#a8805f" stroke-width="2" d="M1001 269L1054 277Q1078 285 1079 314L1023 305Z"/>
<path fill="#ffad3c" d="M1001 269L1023 305L1037 308L1019 272Z"/>
<path fill="#80110c" d="M24 241H45V347H24Z"/><path fill="#f9b347" d="M24 298H45V315H24Z"/>
<g fill="#252020"><rect x="740" y="239" width="45" height="11" rx="5"/><rect x="638" y="318" width="45" height="11" rx="5"/>
<path d="M870 218L864 194L846 184V156Q846 147 856 147H878Q888 147 888 159V188L879 197L883 218Z"/></g>
<use href="#wheel" x="216" y="402"/><use href="#wheel" x="908" y="402"/>
</svg>`;


const tabs=['This week’s dinners','Where to find it','Tonight’s recipe','Shopping list'];
const nav=['Week','Shops','Recipe','List'];
const nights=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const icons={
 Week:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h1M12 14h1M16 14h1M8 17h1M12 17h1',
 Shops:'M12 22S4 14 4 10a8 8 0 1 1 16 0q0 5-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 Recipe:'M4 3v6q0 4 3 4t3-4V3M7 3v18M18 3q-5 3-4 11h4V3v18',
 List:'M5 8h14l2 13H3zM9 10V6a3 3 0 0 1 6 0v4M9 15l2 2 4-4',
 heart:'M12 21S2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3q0 5-10 13Z',
 chat:'M5 18A9 9 0 1 1 9 21L2 22Z',
 send:'M2 4L22 2 16 22 11 12ZM11 12L22 2',
 save:'M5 3H19V22L12 17L5 22Z'
};
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[id]}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
const plan=[0,1,2,4],basket=new Set([0]);
const thumbnail=i=>`<span class="thumb" ${colors(i)}>${logo}</span>`;
const map=`<svg class="map" viewBox="0 0 320 254" role="img" aria-label="Shops on Market Street and Park Road">
 <rect width="320" height="254" fill="#f3d990"/>
 <path fill="#aac282" d="M211 0H320V103L260 95ZM0 132L62 156L19 254H0Z"/>
 <g stroke="var(--cream)" stroke-width="7" fill="none">
 <path d="M0 44L157 104L329 151M0 92L135 143L320 180M0 130L320 239M35 0L0 90M109 0L4 260M179 0L58 260M238 0L125 260M310 0L203 260M332 71L281 260M0 188L169 253M214 -10L331 166"/>
 <path stroke-width="14" d="M-8 160L326 77M100 -10L178 259"/></g>
 <path stroke="var(--basil)" stroke-width="5" stroke-dasharray="8 4" fill="none" d="M153 195L130 125L83 136"/>
 <g fill="var(--ink)" style="font:12px Mono;letter-spacing:0"><text transform="translate(166,112) rotate(-14)">MARKET ST</text><text transform="translate(33,147) rotate(-66)">PARK RD</text></g>
 <circle cx="153" cy="195" r="8" fill="var(--basil)" stroke="var(--cream)" stroke-width="4"/>
 ${[[83,136],[249,95]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path fill="${i?'var(--basil)':'var(--red)'}" d="M0 0Q-25-21-25-38a25 25 0 0 1 50 0Q25-20 0 0Z"/><use href="#monogram" x="-11" y="-52" width="22" height="29" color="var(--cream)"/></g>`).join('')}
</svg>`;
const screens=[
 ()=>`<div class="week">${plan.map((i,j)=>`<button class="night" data-night="${j}" ${colors(i)}><span>${nights[j]}</span><b>${dinners[i][0]}</b><em>+</em></button>`).join('')}</div><p>Pick a night to change dinner.</p>`,
 ()=>`${map}<div class="shops"><b>Park Road</b><span>All trays in stock</span></div><div class="shops"><b>Market Street</b><span>Some trays in stock</span></div>`,
 ()=>`<img class="recipe-photo" src="img/wild-basil.webp" loading="lazy" alt="Tearing basil"><b class="dish">${dinners[0][0]}</b><ol>${steps.map((step,i)=>`<li><b>${i+1}</b><div>${i===2?tag:''}${step}</div></li>`).join('')}</ol>`,
 ()=>`<div class="items">${plan.map((i,j)=>`<label>${thumbnail(i)}<span>${dinners[i][0]}</span><input aria-label="${dinners[i][0]} in the basket" type="checkbox" data-item="${j}" ${basket.has(j)?'checked':''}></label>`).join('')}</div><p>In the basket</p><button class="stock-button" data-tab="1">Check stock ${svg('arrow')}</button>`
];
$('.phones').innerHTML=tabs.map((title,i)=>`<figure class="phone"><div data-screen class="screen" data-view="${i}"></div></figure>`).join('');
function render(phone,i){
 phone.dataset.view=i;
 phone.innerHTML=`<div class="app-head">${logo}</div><div class="app-body"><strong>${tabs[i]}</strong>${screens[i]()}</div>
 <div class="app-tabs">${nav.map((item,j)=>`<button data-tab="${j}" aria-pressed="${i===j}">${icon(item)}${item}</button>`).join('')}</div>`;
}
const phones=[...document.querySelectorAll('.screen')];
phones.forEach((phone,i)=>render(phone,i));
$('.phones').addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button)return;
 const phone=button.closest('.screen'),{night,tab,choice}=button.dataset;
 if(tab!=null){render(phone,+tab);phone.querySelector(`.app-tabs [data-tab="${tab}"]`).focus({preventScroll:true})}
 if(night!=null){
  phone.querySelector('.app-body').innerHTML=`<strong>${nights[night]} dinner</strong><div class="choices">${dinners.map(([name],i)=>`<button data-choice="${i}" data-day="${night}" ${colors(i)}>${name}</button>`).join('')}</div>`;
  phone.querySelector('.choices button').focus({preventScroll:true});
 }
 if(choice!=null){
  const day=+button.dataset.day;
  plan[day]=+choice;basket.delete(day);
  phones.forEach(p=>{if(['0','3'].includes(p.dataset.view))render(p,+p.dataset.view)});
  phone.querySelector(`[data-night="${day}"]`).focus({preventScroll:true});
 }
});
$('.phones').addEventListener('change',e=>{
 const day=+e.target.dataset.item;
 if(e.target.checked)basket.add(day);else basket.delete(day);
 document.querySelectorAll(`[data-item="${day}"]`).forEach(box=>box.checked=basket.has(day));
});

const avatar=`<span class="avatar">${logo}</span>`;
const handle='supperforfour';
const account=`<div class="account">${avatar}<b>${handle}</b><span>•••</span></div>`;
const photo=(name,alt='')=>`<img loading="lazy" src="img/${name}.webp" alt="${alt}">`;
const actions=`<div class="actions">${['heart','chat','send','save'].map(icon).join('')}</div>`;
steps.forEach(text=>{const line=document.createElement("span");line.className="instruction";line.textContent=text;$(".countertop").append(line)});
const dinnerPhoto=$(".countertop").outerHTML;
const slides=[
 ['When can we eat?','fridge'],
 ['In fifteen minutes.','wild-table'],
 ['Slide the sleeve off the tray.','sleeve'],
 ['Open it flat for all three steps.','unfolded'],
 ['Can you tear the basil while I stir?','wild-basil']
];
$('.kit').innerHTML=`
 <article class="profile" data-screen>
  <div class="user">${avatar}<div><b>${handle}</b><span>Supper</span></div></div>
  <p>Chilled dinner kits for four. Fifteen minutes from fridge to table. No subscription.</p>
  <div class="feed">${photo('wild-basil')}<div>${logo}</div>${photo('sleeve')}<div>What’s for<br>dinner?</div>${photo('wild-table')}<div>${svg('tomato')}</div>${photo('wild-tote')}<div>${svg('sprig')}</div>${photo('wild-chiller')}</div>
 </article>
 <article class="post" data-screen>${account}${photo('sleeve','Tomato pappardelle launch post')}${actions}
 <p><b>${handle}</b> Supper is in the grocery fridge. Pick up tomato pappardelle on your way home. Whoever asks first gets the basil.</p></article>
 <article class="carousel" data-screen>${account}<div class="cards" aria-live="polite">${slides.map(([text,name],i)=>`<div class="card card${i}" ${i?'hidden':''}>${i===3?dinnerPhoto:photo(name)}<b>${text}</b></div>`).join('')}</div>
 <div class="controls"><button aria-label="Previous slide">${svg('arrow')}</button>Carousel<button aria-label="Next slide">${svg('arrow')}</button></div></article>
 <article class="story" data-screen>${account}
 <button aria-label="Change story frame" aria-live="polite"><span>${photo('wild-table')}<b>Who’s asking when dinner’s ready?</b></span><span hidden>${photo('wild-basil')}<b>Hand them the basil.</b></span></button>
 <a href="#shops">${icon('Shops')}Find a shop</a></article>`;
function advance(frameList,delta){
 const frames=[...frameList],next=(frames.findIndex(item=>!item.hidden)+delta+frames.length)%frames.length;
 frames.forEach((frame,i)=>frame.hidden=i!==next);
}
document.querySelectorAll('.controls button').forEach((btn,i)=>btn.onclick=()=>advance(document.querySelectorAll('.card'),i?1:-1));
$('.story button').onclick=()=>advance(document.querySelectorAll('.story button span'),1);
phones[1].parentElement.id='shops';
$('.story a').onclick=()=>render(phones[1],1);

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
