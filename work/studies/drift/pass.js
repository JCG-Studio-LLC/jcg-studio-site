const host=document.querySelector('#ticket')
host.innerHTML=`<div class="paper">
 <div class="cover">
  <div class="topband">${logo}<span class="label">Trip details &nbsp; / &nbsp; 14 Mar</span></div>
  ${airport}
  <div class="details">
   <div class="gate"><span>Gate B32</span><span>6:25 <small>AM</small></span></div>
   <div class="flight label"><span>Flight UA 1420</span><span>Departs 7:10 AM</span></div>
  </div>
  <button class="weather" role="switch" aria-checked="false">${svg(64,52,icon('ice'))}Snow on Monument Hill<i></i></button>
 </div>
 <div class="origin">${svg(400,34,line('M84 34V17H20M84 17H380',ink,2)+dot(84,17,6,ink)+dot(84,17,3,snow)+path('M4 14H20V20H4Z',orange))}</div>
 <div id="folds">${legs.slice(0,9).map((l,i)=>i?leg(i)+(i===6?'<div class="extra"></div>':''):'').join('')}</div>
 <button class="pull label" aria-controls="folds" aria-expanded="false"><span>↓</span><b>Pull the pass down</b><span>↓</span></button>
 </div>
 <div class="example label">Colorado Springs → DEN &nbsp; · &nbsp; All times AM</div>`
const paper=host.querySelector('.paper'), folds=host.querySelector('#folds'), pull=host.querySelector('.pull')
const panels=[...folds.querySelectorAll('.leg')], extra=folds.querySelector('.extra'), weather=host.querySelector('.weather')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
extra.innerHTML=['top','bottom'].map(side=>`<div class="half ${side}">${leg(9)}</div>`).join('')
extra.lastElementChild.setAttribute('aria-hidden','true')
let follow=false, extent=0, target=0, storm=false, snowFold=0, raf, drag, h=0
function sizePass(){h=parseFloat(getComputedStyle(paper).width)*.265;paint()}
function paint(){
 const height=h*2
 let y=0
 function hinge(pair,amount,len,sign){
  const angle=Math.acos(Math.min(1,amount)), z=sign*len*Math.sin(angle)
  pair.forEach((p,j)=>{
   p.style.visibility=amount<.002?'hidden':'visible'
   p.style.transform=`translate3d(0,${y+j*len*amount}px,${j*z}px) rotateX(${sign*(j?-angle:angle)}rad)`
   p.style.setProperty('--shade',(.07+(1-amount)*(.27+j*.35)).toFixed(3))
  })
  y+=2*len*amount
 }
 for(let i=0;i<4;i++){
  const amount=Math.max(0,Math.min(1,extent-i))
  hinge(panels.slice(i*2,i*2+2),amount,h,i%2?1:-1)
  if(i===2)hinge([...extra.children],amount*snowFold,h/2,-1)
 }
 folds.style.height=y+'px'
 folds.style.perspectiveOrigin='50% '+(y-height*.5)+'px'
 host.querySelector('.origin').style.height=Math.min(1,extent)*h*.32+'px'
 host.style.setProperty('--tilt',Math.max(0,1-extent/2))
 paper.classList.toggle('open',extent>.01)
}
function animate(){
 cancelAnimationFrame(raf)
 const from=extent, before=snowFold, begin=performance.now(), duration=reduced.matches?0:440+Math.abs(target-from)*235
 const startScroll=scrollY
 const base=host.getBoundingClientRect().top+startScroll+paper.querySelector('.cover').offsetHeight+pull.offsetHeight
 const finish=target?base+(8.32+Number(storm))*h-innerHeight+55:Math.max(0,base-innerHeight+80)
 function frame(now){
  const p=duration?Math.min(1,Math.max(0,now-begin)/duration):1
  const t=p*p*(3-2*p)
  extent=from+(target-from)*t
  snowFold=before+(Number(storm)-before)*t
  paint()
  if(follow){
   const destination=target?Math.max(startScroll,finish):Math.min(startScroll,finish)
   scrollTo(0,startScroll+(destination-startScroll)*t)
  }
  pull.style.transform='translateY('+(Math.sin(p*4*Math.PI)*Math.pow(p,3)*(1-p)*80)+'px)'
  if(p<1)raf=requestAnimationFrame(frame)
  else {pull.style.transform='';if(!target)folds.inert=true}
 }
 raf=requestAnimationFrame(frame)
}
function setOpen(open,bringIntoView=false){
 follow=open?bringIntoView:window.scrollY>0
 target=open?4:0
 pull.setAttribute('aria-expanded',open)
 if(open)folds.inert=false
 pull.innerHTML=open?'<span>↑</span><b>Fold the pass up</b><span>↑</span>':'<span>↓</span><b>Pull the pass down</b><span>↓</span>'
 animate()
}
function changeWeather(e){
 e.stopPropagation()
 storm=!storm
 weather.setAttribute('aria-checked',storm)
 panels[6].querySelector('time').textContent=storm?'3:20':'3:40'
 panels[7].querySelector('time').textContent=storm?'3:15':'3:35'
 document.querySelector('#announce').textContent=storm?snowline:'Elena knocks at 3:35.'
 setOpen(true,true)
}
weather.addEventListener('click',changeWeather)
folds.inert=true
paper.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('.weather'))return
 if(e.target.closest('#folds')&&!e.target.closest('.slice')&&e.pointerType==='touch')return
 drag={start:e.clientY,initial:extent,id:e.pointerId,moved:false}
})
window.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||!e.buttons)return
 const delta=e.clientY-drag.start
 if(!drag.moved&&Math.abs(delta)<6)return
 if(!drag.moved&&e.isTrusted&&paper.hasPointerCapture(e.pointerId)===false)paper.setPointerCapture(e.pointerId)
 drag.moved=true
 cancelAnimationFrame(raf)
 extent=Math.max(0,Math.min(4,drag.initial+delta/(h*1.24)))
 paint()
})
addEventListener('wheel',()=>follow=false,{passive:true})
addEventListener('touchstart',()=>follow=false,{passive:true})
let suppress=false
function release(e){
 if(!drag||e.pointerId!==drag.id)return
 if(drag.moved){
  suppress=true
  setTimeout(()=>suppress=false,50)
  setOpen(e.clientY>drag.start,true)
 }
 drag=null
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
paper.addEventListener('click',e=>{
 if(suppress||e.target.closest('#folds'))return
 setOpen(!target,true)
})
new ResizeObserver(sizePass).observe(paper)
sizePass()

document.querySelector('.story a').addEventListener('click',e=>{
 e.preventDefault()
 host.scrollIntoView({block:'start'})
 if(!storm)weather.click()
 else setOpen(true,true)
})
