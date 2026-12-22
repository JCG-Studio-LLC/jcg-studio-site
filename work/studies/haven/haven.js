(() => {
 const scene=document.querySelector('.scene'),handle=scene.querySelector('.handle'),prompt=scene.querySelector('.prompt')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let amount=0, locked=false, drag=null, frame=0, nudge
 function draw(p){
   amount=Math.min(1,Math.max(0,p))
   scene.style.setProperty('--p',amount)
 }
 function stop(){
   clearTimeout(nudge)
   cancelAnimationFrame(frame)
 }
 function move(to,ms,done){
   stop()
   const start=performance.now(),from=amount
   function step(t){
     const p=motion.matches?1:Math.min(1,Math.max(0,(t-start)/ms))
     draw(from+(to-from)*(.5-.5*Math.cos(Math.PI*p)))
     if(p<1)frame=requestAnimationFrame(step)
     else done()
   }
   frame=requestAnimationFrame(step)
 }
 function settle(down){
   locked=down
   scene.classList.add('busy')
   scene.classList.remove('is-down')
   move(+down, Math.max(240,Math.abs(+down-amount)*(down?1450:950)),()=>{
     scene.classList.toggle('is-down',down)
     scene.classList.remove('busy')
     handle.setAttribute('aria-pressed',down)
     handle.setAttribute('aria-label',down?'Roll the screen up':'Pull the screen down')
   })
 }
 handle.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   stop()
   handle.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,y:e.clientY,origin:amount,distance:scene.querySelector('.screen').getBoundingClientRect().height,moved:false}
   scene.classList.add('busy')
 }
 handle.onpointermove=e=>{
   if(e.pointerId!==drag?.id||locked)return
   const dy=e.clientY-drag.y
   if(Math.abs(dy)>3)drag.moved=true
   if(!drag.moved)return
   draw(drag.origin+dy/drag.distance)
   if(amount>=.93){drag=null;settle(true)}
 }
 handle.onpointerup=e=>{
   if(e.pointerId!==drag?.id)return
   const tap=!drag.moved
   drag=null
   settle(tap&&!locked)
 }
 handle.onlostpointercapture=handle.onpointercancel=e=>{
   if(e.pointerId===drag?.id){drag=null;settle(locked)}
 }
 handle.onclick=e=>{if(!e.detail&&!drag)settle(!locked)}
 prompt.onclick=()=>{handle.focus({preventScroll:true});settle(true)}
 if(!motion.matches)nudge=setTimeout(()=>move(7/scene.querySelector('.screen').offsetHeight,350,()=>move(0,500,()=>{})),850)
})()

;(() => {
 const logo='<svg class="mini" role="img" aria-label="Haven" viewBox="0 0 544 194"><use href="#logo"/></svg>'
 const mark='<svg class="avatar" role="img" aria-label="Haven" viewBox="-22 -42 144 144"><use href="#mark" width="100" height="60"/></svg>'
 const photo=(file,alt='')=>`<img loading="lazy" src="img/${file}.webp" alt="${alt}">`
 const motionDelay=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?0:610
 const phones=document.querySelector('.phones')
 const diagram=`<svg viewBox="0 0 320 230" class="module" role="img" aria-label="Projector cartridge sliding out of the lowered ceiling cradle">
 <g stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round">
   <path d="M18 32H218V48H18zM28 48v125h9V48M199 48v125h9V48M37 53l162 62M37 115l162-62M37 63l162 62M37 125l162-62"/>
   <path fill="var(--paper)" d="M18 173h200v13H18z"/>
   <g class="cartridge">
     <rect x="42" y="119" width="152" height="54" rx="4" fill="var(--paper)"/>
     <circle cx="158" cy="146" r="18"/><circle cx="158" cy="146" r="12" fill="var(--wood)"/>
     <path d="M56 136h65m-65 7h65m-65 7h65m-65 7h65"/>
   </g>
   <path d="M220 95h61l-9-9m9 9-9 9"/>
 </g></svg>`
 const states=[
   ['Room','room-prints','Screen up','Projector off','Set up film',1],
   ['Film','wild-drop','Dim lamps','Reading lamp','Start film',4],
   ['Pause','wild-family','Paused','Lamps up','Resume',4],
   ['Change projector','wild-hatch','Lower lift','Release module','Slide module out',5],
   ['Playing','film-still','Screen down','Projector on','Pause',2],
   ['Change projector','wild-hatch','Cradle open','Slide new module in','Fit module',6],
   ['Change projector','wild-hatch','Module in place','Lift ready','Test picture',7],
   ['Picture test','film-still','Projector on','Picture ready','Finish test',3]
 ]
 const row=(t,val)=>`<div class="row">${t}<span>${val}</span></div>`
 for(const initial of [0,1,2,3]){
   const phone=document.createElement('article')
   phone.className='phone'
   phones.append(phone)
   let keep=true,dim=true
   function render(i){
     const [title,img,a,b,action,next]=states[i]
     const module=[3,5,6,7].includes(i)
     phone.classList.toggle('dark',i===2||i===4)
     phone.innerHTML=`<div class="app" data-piece>
       <div class="speaker"></div>
       <div class="apphead">${logo}<span>${module?'Equipment':'Living room'}</span></div>
       <div class="appname">${title}</div>
       <div class="preview">${module&&i!==7?diagram:photo(img)}${i===2?'<i></i>':''}</div>
       <div class="settings">${i===1?`<button class="row" aria-pressed="${dim}">${a}<span>${dim?'On':'Off'}</span></button>
       <button class="row" aria-pressed="${keep}">${b}<span>${keep?'Keep on':'Dim'}</span></button>`:row(a,'✓')+row(b,i===3||i===5?'→':'✓')}</div>
       <button class="primary">${action}</button>
       <button class="secondary">${module?'Restart':i===0?'Change projector':i===1?'Cancel':'End film'}</button>
     </div>`
     phone.querySelector('.primary').onclick=()=>{
       if(i===3||i===5){
         phone.querySelector('.module').classList.toggle('out',i===3)
         phone.querySelector('.primary').disabled=true
         setTimeout(()=>{if(phone.querySelector('.primary').disabled)render(next)},motionDelay())
       }else render(next)
     }
     if(i===5)phone.querySelector('.module').classList.add('out')
     phone.querySelector('.secondary').onclick=()=>render(module?3:i===0?3:0)
     phone.querySelectorAll('button.row').forEach((btn,k)=>btn.onclick=()=>{
       if(k)keep=!keep
       else dim=!dim
       render(i)
       phone.querySelectorAll('button.row')[k].focus({preventScroll:true})
     })
     if(i===4)phone.querySelector('.row:nth-child(2)').innerHTML=`Reading lamp<span>${keep?'On':dim?'Dimmed':'On'}</span>`
   }
   render(initial)
 }
 const slides=[
   ['wild-day','The prints hang above the sideboard.'],
   ['product-dial','Turn the brass dial by the door.'],
   ['wild-drop','The screen comes down in front of the prints.'],
   ['wild-family','The film starts. One reading lamp stays on.'],
   ['room-prints','The screen rolls up and the prints reappear.']
 ]
 const header=`<div class="ighead">${mark} haven.cinema <span>•••</span></div>`
 const controls=`<div class="turn"><button aria-label="Previous">←</button><span></span><button aria-label="Next">→</button></div>`
 const actions=`<svg class="actions" viewBox="0 0 300 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 21C-10 5 7 0 12 7 17 0 34 5 12 21ZM37 18a9 9 0 1 1 4 3l-6 1zM65 4h21l-6 17-5-9zM75 12l11-8M282 3h15v18l-7.5-5-7.5 5z"/></svg>`
 document.querySelector('.social').innerHTML=`
 <figure><div class="ig profile" data-piece>
 <div class="ighead">haven.cinema<span>☰</span></div>
 <div class="bio">${mark}<p><b>Haven</b><br>Living room cinema. The screen and projector tuck into the ceiling. Haven dims the lamps you already own.</p></div>
 <div class="grid">${photo('wild-drop')}<div>${logo}</div>${photo('product-dial')}${photo('wild-slot')}${photo('room-prints')}<div>Film<br>night</div>${photo('product-remote')}${photo('wild-hatch')}${photo('wild-family')}</div>
 </div><figcaption>Profile</figcaption></figure>
 <figure><div class="ig launch">${header}<div class="tile" data-piece>${logo}<div class="tilephoto">${photo('room-prints','The living room with the screen up.')}</div><div>Living room<br>cinema</div></div>
 ${actions}<p><b>haven.cinema</b> A local electrician fits Haven in a day. Turn the brass dial to start the film. #HavenCinema</p>
 </div><figcaption>Launch post</figcaption></figure>
 <figure><div class="ig carousel">${header}<div class="tile" data-piece aria-live="polite"></div>${actions}${controls}</div><figcaption>Carousel</figcaption></figure>
 <figure><div class="ig story"><div class="storyart" data-piece aria-live="polite"></div>${header}${controls}</div><figcaption>Story</figcaption></figure>`
 function browse(selector,frames,html){
   const panel=document.querySelector(selector)
   let idx=0
   function draw(dir){
     idx=(idx+dir+frames.length)%frames.length
     panel.querySelector('[data-piece]').innerHTML=html(...frames[idx],idx)
     panel.querySelector('.turn span').textContent='0'+(idx+1)+' / 0'+frames.length
   }
   panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>draw(i?1:-1))
   let x
   panel.ontouchstart=e=>x=e.touches[0].clientX
   panel.ontouchend=e=>{
     const dx=e.changedTouches[0].clientX-x
     if(Math.abs(dx)>42)draw(dx<0?1:-1)
   }
   draw(0)
 }
 browse('.carousel',slides,(img,line,i)=>`<div class="slidecopy"><small>0${i+1}</small>${line}</div>${photo(img,line)}`)
 browse('.story',[['wild-family','Someone on the sofa is still reading.'],['room-prints','Leave their lamp on for the film.']],(img,line,i)=>`${photo(img,line)}<div class="storyline">${line}</div>${i?'<span class="sticker">Choose a lamp</span>':''}`)
})()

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
