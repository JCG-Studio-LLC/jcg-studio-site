(()=>{
const mark=art(100,100,use(0,0,100,ink,'mark'));
const logo=art(550,100,use(0,0,550));
const photo=(id,alt='')=>`<img loading="lazy" alt="${alt}" src="img/wild-${id}.webp">`;
const stamp=s=>`<span class="tag">FW · ${s}</span>`;
const action=t=>`<div class="action">${t} <span>↗</span></div>`;
const mobile=[
 ['Home',`<h3>Give the kitchen table back to dinner.</h3>${photo('yard')}<p>Prefab backyard offices made in Los Angeles.</p>${action('Find a studio')}`],
 ['Model',`${stamp('192 · D-01')}<h3>Formwork 192</h3>${art(230,133,group(35,8,elevation(160))+dim(35,121,160,'16′–0″',9))}<div class="meta mono">192 SQ FT <span>12 × 16 FT</span></div><p>A desk by the window. A separate table for drawings.</p><div class="finish"><i></i>Cedar</div>${action('Place the 192')}`],
 ['Yard check',`<h3>Check my yard</h3><p>See which studios fit behind your house.</p><div class="form"><div>Street address, city and ZIP</div><div>Email</div><b>Yard photo</b>Stand at the kitchen door. Include the back fence.<span>＋ &nbsp; Choose a photo</span></div>${action('Check my yard')}`],
 ['Confirmation',`${stamp('LA · S-01')}<h3>Thanks for the view.</h3><div class="confirm">${art(270,186,use(17,15,62,ink,'mark')+walk('M44 77V137H230V102',44,77,230,102,ink,1)+group(147,41,elevation(120),0,.66)+label(138,163,'21 STEPS',12,ink,'middle'))}</div><p>Your photo is ready for review. Look for a reply by email.</p>${action('Back to studios')}`]
];
get('phones').innerHTML=mobile.map(([s,d],i)=>`<figure><div class="phone" data-count="Site ${s}" role="img" aria-label="Formwork mobile site, ${s}"><div class="glass"><div class="pnav">${logo}<span></span></div>${d}</div></div><figcaption class="mono">0${i+1} / ${s}</figcaption></figure>`).join('');
const user=`<div class="user"><span class="avatar">${mark}</span><b>formwork.la</b><span class="dots">•••</span></div>`;
const icons=art(300,29,line('M13 24L3 13C-4 3 9 0 13 8C17 0 30 3 23 13ZM55 19A10 10 0 1 0 50 23L57 25ZM70 5H93L83 25L80 15ZM80 15L93 5M281 5H297V25L289 19L281 25Z',ink,1.8));
const slides=[['yard','Start at the kitchen door.'],['path','Follow the stones past the lemon tree.'],['detail','Open the studio door.'],['desk','Look back at the house.']];
const profile=`<div class="profile"><div class="user"><b>formwork.la</b><span class="dots">≡</span></div><div class="bio"><span class="avatar">${mark}</span><div><b>Formwork</b><br>Prefab backyard offices.<br>Made in Los Angeles, assembled in your yard.</div></div>
<div class="follow"><span>Follow</span><span>Message</span></div><div class="tabs">${art(270,26,line('M34 4H52V22H34ZM34 10H52M34 16H52M40 4V22M46 4V22M126 4H144V22H126ZM133 9L139 13L133 17ZM217 5H235V22H217ZM221 21Q226 12 231 21',ink,1.5)+dot(226,11,3,'none',ink))}</div>
<div class="tiles">${photo('yard')}<div>${mark}</div>${photo('desk')}${photo('shop')}${photo('detail')}<div>${art(200,120,group(20,17,elevation(160)))}</div>${photo('charred')}<div class="mono">21<br>steps</div>${photo('path')}</div></div>`;
const launch=`${user}<div class="postimg">${photo('yard','Cedar office from the kitchen step')}<div>${logo}</div></div>${icons}<p><b>formwork.la</b> Meet Formwork 192 in cedar. From the kitchen door you can see the desk. Pull up a chair and you can see all the way back.</p>`;
const carousel=`${user}<div class="carousel" aria-live="polite"></div><div class="change"><button aria-label="Previous slide">←</button><span class="mono"></span><button aria-label="Next slide">→</button></div>`;
const story=`<div class="story">${photo('charred','Charred pine office under an oak')}${user}<h3>How many steps from your kitchen door to here?</h3><span class="reply">Send message</span></div>`;
get('feed').innerHTML=[[profile,'Profile'],[launch,'Launch post'],[carousel,'Carousel'],[story,'Story']].map(([s,t])=>`<figure><div class="insta" data-count="Instagram ${t}">${s}</div><figcaption class="mono">${t}</figcaption></figure>`).join('');
let slide=0;
function show(i){
 slide=(i+slides.length)%slides.length;
 const [image,desc]=slides[slide];
 document.querySelector('.carousel').innerHTML=photo(image)+`<div class="slide joints">${stamp('192 · 0'+(slide+1))}<h3>${desc}</h3></div>`;
 document.querySelector('.change span').textContent='0'+(slide+1)+' / 04';
}
show(0);
document.querySelectorAll('.change button').forEach((b,i)=>b.onclick=()=>show(slide+(i?1:-1)));
let first;
const swipe=document.querySelector('.carousel');
swipe.ontouchstart=e=>first=e.touches[0];
swipe.ontouchend=e=>{if(!first)return;const dx=e.changedTouches[0].clientX-first.clientX;if(Math.abs(dx)>Math.max(30,Math.abs(e.changedTouches[0].clientY-first.clientY)))show(slide-Math.sign(dx));first=null};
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
