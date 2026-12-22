const $=id=>document.getElementById(id)
const snowline='Snow is forecast on Monument Hill, so Elena knocks at 3:15 instead of 3:35.'
const legs=[
 ['den','Gate B32','6:25','Boarding for your 7:10 departure.'],
 ['security','Through security','6:00','Take the train to the B gates.'],
 ['bag','Bag drop','5:25','Check your suitcase here.'],
 ['curb','Departures curb','5:15','Elena carries your bags to the curb.'],
 ['city','E-470 North','4:45','Leave I-25 for the airport.'],
 ['rock','Castle Rock','4:28','The butte is on your right.'],
 ['hill','Monument Hill','4:02','Over the Palmer Divide.'],
 ['peak','Wood Avenue','3:40','Leave Colorado Springs.'],
 ['door','The knock','3:35','Elena R. meets you at your door.'],
 ['ice','Earlier knock','3:15',snowline]
]
function leg(i){
 const [key,title,time,note]=legs[i]
 return `<div class="leg ${i>=8?'night':''}">${slice(key,i,i>=8)}<div><b>${title}</b><time>${time}</time><p>${note}</p></div></div>`
}
const palette=[['Snow',snow,50.208],['Alpine',blue,10.016],['Saddle',clay,3.585],['Signal',orange,1.42],['Asphalt',ink,34.772]]
$('identity').innerHTML=`
<div class="brand night">${logo}</div>
<div class="columns">${palette.map(([name,hex,share])=>`<div style="--share:${share};background:${hex};color:${name==='Asphalt'?snow:ink}"><span class="label">${name}<br>${hex}</span></div>`).join('')}</div>
<div class="type"><div><div class="label">Bricolage Grotesque</div><h2>Monument Hill</h2></div><div><div class="label">Departure Mono</div><div class="mono">DEN → B32</div></div></div>`
const topStrip=`<div class="topband">${logo}<span class="label">Ride pass / DEN</span></div>`
const flat=`<div class="flat artifact">${topStrip}${series(9,leg)}<div class="label tail">Driver Elena R. &nbsp; / &nbsp; All times AM</div></div>`
const tag=svg(250,465,
 path('M28 0H222L250 29V465H0V29Z',snow)+dot(125,32,17,ink)+dot(125,32,10,blue)+
 g(24,67,.31,lockup)+mono(192,81,13,'B32')+line('M24 101H226',ink,1)+txt(16,190,101,'DEN',ink,790)+
 g(0,161,.625,terminal())+path('M0 254H250V333H0Z',ink)+g(10,265,.76,icon('peak',snow))+line('M60 286H90L101 298H163L176 285H191',snow,3)+dot(63,286,6,orange)+g(187,264,.85,icon('den',snow))+
 mono(20,360,14,'COLORADO SPRINGS →')+mono(20,379,14,'DENVER INTERNATIONAL')+stripe(20,394,210,39)+mono(20,452,12,'UA 1420     14 MAR   01'),'artifact','DEN bag tag, Colorado Springs to Denver International')
const keys=['den','city','rock','hill','peak']
const seat=svg(340,530,path('M0 0H340V530H0Z',snow)+g(23,25,.27,lockup)+mono(240,39,13,'I-25 N')+txt(20,102,42,'Your route',ink,680)+txt(20,144,42,'to DEN',ink,680)+g(245,110,.89,plane)+line('M22 169H318',ink,1)+strip(keys,40,210,64)+['DEN','Denver','Castle Rock','Monument Hill','Colorado Springs'].map((s,i)=>txt(125,217+i*64,23,s,ink,580)).join('')+path('M0 513H340V530H0Z',orange),'artifact','Seatback card showing the northbound route to DEN')
const sign=svg(410,540,path('M0 0H410V540H0Z',ink)+g(32,37,.54,'<g color="'+snow+'">'+lockup+'</g>')+
 line('M332 209V56M274 114L332 56L390 114',orange,18)+txt(23,217,108,'DEN',snow,730)+txt(27,292,62,'Departures',snow,630)+g(0,310,1.025,terminal())+line('M0 501H105L135 481H286L310 501H410',snow,4)+dot(329,501,10,orange),'artifact','Drift DEN departures, straight ahead')
const board=svg(1150,354,path('M0 0H1150V354H0Z',snow)+g(40,43,1.06,lockup)+txt(625,68,46,'Colorado Springs to DEN',ink,640)+txt(626,117,46,'by electric car',ink,640)+g(0,120,1.44,range()),'artifact','Drift billboard. Colorado Springs to DEN by electric car')
const sleeve=svg(440,215,path('M0 0H440V215H0Z',snow)+g(32,37,.45,lockup)+mono(285,57,17,'I-25 NORTH')+g(0,103,.55,range())+line('M0 204H440',orange,15),'artifact','Drift cup sleeve, I-25 North')
const badge=svg(320,450,path('M0 0H320V450H0Z',ink)+path('M123 22H197V33H123Z',snow)+g(25,65,.4,'<g color="'+snow+'">'+lockup+'</g>')+mono(25,154,16,'DRIFT DRIVER',orange)+txt(20,225,72,'Elena R.',snow,690)+mono(25,259,16,'COLORADO SPRINGS',snow)+line('M28 301H292',blue,1)+g(22,336,1,icon('peak',snow))+line('M90 360H118L134 377H196L212 360H235',snow,3)+dot(95,360,7,orange)+g(234,334,1,icon('den',snow))+path('M0 425H320V450H0Z',orange),'artifact','Elena R., Drift driver in Colorado Springs')
function piece(n,name,cls,design){
 return `<figure class="${cls}"><div class="mount">${design}</div><figcaption class="label">0${n} / ${name}</figcaption></figure>`
}
$('pieces').innerHTML=[
 piece(1,'The pass · Airport transfer','ticketPrint',flat),
 piece(2,'Bag tag','tag','<div class="cord"></div>'+tag),
 piece(3,'Car door','car',car()),
 piece(4,'Curb sign · DEN','sign',sign),
 piece(5,'Seatback card','seat',seat),
 piece(6,'I-25 billboard','board',board),
 piece(7,'Cup sleeve','cup','<div class="takeaway">'+sleeve+'</div>'),
 piece(8,'Driver’s badge','badge',badge)
].join('')
const photo=(f,alt='')=>`<img loading="lazy" src="img/wild-${f}.webp" alt="${alt}">`
const heading=(label,title)=>`<div class="label">${label}</div><div class="big">${title}</div>`
const appHead=`<div class="appnav between">${logo}<span class="mono">14 MAR</span></div>`
function screen(i,name,body){
 return `<figure><div class="mount"><div class="device"><div class="screen">${appHead}${body}</div></div></div><figcaption class="label">0${i} / ${name}</figcaption></figure>`
}
const fields=[['Flight number','UA 1420'],['Departure date','14 March'],['Pickup address','Wood Avenue, Colorado Springs'],['Checked bags','1']]
const fare='<div class="between fare"><span>Fixed fare</span><span class="mono">$145</span></div>'
const form=heading('To DEN','Enter your flight')+fields.map(([l,v])=>`<div class="field"><div class="label">${l}</div>${v}</div>`).join('')+fare+'<div class="cta">Find flight ↗</div>'
function itinerary(snowing){
 const ids=snowing?[5,6,9,7,8]:[0,1,2,3,4,5,6,7,8]
 return `<div class="itinerary">${ids.map(i=>`<div class="row ${i===9?'alert':''}">${slice(legs[i][0],i)}<span>${legs[i][1]}</span><time>${snowing&&i===7?'3:20':snowing&&i===8?'3:15':legs[i][2]}</time></div>`).join('')}</div>`
}
const plan=heading('UA 1420 / AM','Your pass')+itinerary(false)+'<button class="cta" id="plan" aria-expanded="true">Fold pass ↑</button>'
const forecast=heading('Trip update / AM','Snow forecast')+svg(320,97,rangeArt())+'<p>'+snowline+'</p>'+itinerary(true)+fare+'<div class="cta">Open your pass</div>'
function rangeArt(){return '<g transform="translate(-25 -4) scale(.58)">'+range()+'</g>'}
const door=heading('Wood Avenue','At your door')+photo('door','The car outside')+'<div class="driver">'+svg(64,52,icon('door'))+'<div><div class="label">Your driver</div>Elena R.</div></div><p>Elena takes your bags to the departures curb.</p>'+fare+'<div class="cta">Call driver</div>'
$('phones').innerHTML=screen(1,'Find flight',form)+screen(2,'Unfold the pass',plan)+screen(3,'Snow on Monument Hill',forecast)+screen(4,'At your door',door)
$('plan').onclick=e=>{
 const btn=e.currentTarget,closed=btn.getAttribute('aria-expanded')==='true'
 btn.setAttribute('aria-expanded',!closed)
 btn.textContent=closed?'Unfold pass ↓':'Fold pass ↑'
 const rows=[...btn.previousElementSibling.children].slice(1)
 rows.forEach((r,i)=>{
  r.style.setProperty('--delay',(closed?7-i:i)*55+'ms')
  r.classList.toggle('shut',closed)
  r.setAttribute('aria-hidden',closed)
 })
}
const avatar='<div class="avatar">'+mark+'</div>'
const socialHead=`<div class="ighead">${avatar}<b>ridedrift</b><span>•••</span></div>`
const icons=svg(300,23,line('M11 20C-11 5 7 -3 11 6C16 -3 32 5 11 20ZM46 3A8 8 0 1 0 46 19L53 21L52 15Q57 5 46 3ZM65 3H85L79 21L75 12ZM75 12L85 3M281 2H296V21L289 16L281 21Z',ink,1.7))
const grid=photo('i25')+'<div>'+mark+'</div>'+photo('monument')+photo('boot')+photo('door')+photo('curb')
const profile=`<div class="social profile"><div class="between"><b>ridedrift</b> ≡</div>${avatar}<b>Drift</b><p>Electric cars from Colorado Springs and Monument to DEN. Door to departures. Your fare is fixed when you book.</p><div class="iggrid">${grid}</div></div>`
const launch=`<div class="social launch">${socialHead}<div class="post">${photo('i25','Drift on I-25')}${logo}</div>${icons}<p><b>ridedrift</b> &nbsp; Drift now runs from Colorado Springs and Monument to DEN. Give Drift your flight and it tells you when to expect a knock.</p></div>`
const slides=[
 ['Start with the time your flight boards.','den'],
 ['Allow time to get from security to your gate.','security'],
 ['Add bag drop and the walk from the curb.','bag'],
 ['Check the drive and the forecast on Monument Hill.','hill'],
 ['The last fold tells you when your driver knocks.','door']
]
const carousel=`<div class="social carousel">${socialHead}<div id="slide" aria-live="polite"></div><div class="controls"><button aria-label="Previous slide">←</button><span class="label"></span><button aria-label="Next slide">→</button></div></div>`
const story=`<div class="social story">${photo('monument','Snow on Monument Hill')}${socialHead}<div class="big">Snow is forecast on Monument Hill.</div><p>Your driver knocks earlier.<br>Your fare stays put.</p><a href="#ticket">Open your pass ↗</a></div>`
$('social').innerHTML=[profile,launch,carousel,story].map((design,i)=>piece(i+1,['Instagram profile','Launch post','Carousel','Story'][i],'ig',design)).join('')
let slide=0,origin
function showSlide(direction){
 slide=(slide+direction+slides.length)%slides.length
 const [copy,key]=slides[slide]
 $('slide').innerHTML=`<div class="label">Your ride to DEN &nbsp; / &nbsp; 0${slide+1}</div><div class="big">${copy}</div>`+svg(340,130,line('M0 70H63L76 57H102M238 57H270L284 70H340',snow,4)+dot(103,57,7,orange)+dot(238,57,7,orange)+g(121,16,1.55,icon(key,snow)))
 document.querySelector('.controls span').textContent='0'+(slide+1)+' / 05'
}
document.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>showSlide(i?1:-1))
$('slide').addEventListener('touchstart',e=>origin=e.touches[0].pageX,{passive:true})
$('slide').addEventListener('touchend',e=>{const delta=e.changedTouches[0].pageX-origin;if(Math.abs(delta)>32)showSlide(delta<0?1:-1)})
showSlide(0)

;(() => {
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
