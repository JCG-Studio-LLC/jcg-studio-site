'use strict';
const $ = selector => document.querySelector(selector);
const icon = (id, box='0 0 200 164') => `<svg viewBox="${box}" aria-hidden="true"><use href="#${id}"/></svg>`;
const arrow = icon('arrow','0 0 24 16');
const rooms = [
  ['Jacaranda','door','93%','A view through the courtyard trees.'],
  ['Maguey','breakfast','80% 0','Breakfast by the agave.'],
  ['Cantera','room','40%','A cotton bedspread from Mitla.'],
  ['Grana','room','90%','Red plaster and a black clay cup.'],
  ['Ocote','door','100%','Wooden doors open to the patio.'],
  ['Telar','loom','50%','Cotton from the pedal loom at Taller Ruiz.'],
  ['Barro','shop','15%','Barro negro from Taller Cruz.'],
  ['Nopal','breakfast','34%','Hot chocolate in the courtyard.']
];

function board(){
  const wide = matchMedia('(min-width:700px)'), medium = matchMedia('(min-width:570px)');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const hooks = [207,438,668,899,1129,1360,1591,1821];
  const stage = $('.board'), info = $('#room');
  let keys = [], selected = -1, frame, last;
  function show(n){
    selected = n;
    keys.forEach((k,i)=>{
      const active = n===i;
      if(active!==k.active) {
        k.active=active;
        k.slot.classList.toggle('taken',active);
        k.button.setAttribute('aria-pressed',active);
        k.omega += (i%2 ? -1 : 1)*(active ? 1.8 : -.95);
      }
    });
    $('.intro').style.visibility=n===-1?'':'hidden';
    $('.prompt span').textContent=n===-1?'Take a key':'Tap again to return';
    info.hidden = n===-1;
    if(n!==-1){
      const [name,photo,pos,detail]=rooms[n];
      info.innerHTML=`<img src="img/wild-${photo}.webp" alt="" style="object-position:${pos}"><div><span class="label">Room 0${n+1}</span><h2>${name}</h2><p>${detail}</p></div><button aria-label="Return key">×</button>`;
      info.querySelector('button').onclick=close;
      if (info.getBoundingClientRect().top < 0) info.scrollIntoView({block:"start"});
    }
    play();
  }
  function close(){
    keys[selected]?.button.focus({preventScroll:true});
    show(-1);
  }
  function animate(now){
    const dt=Math.min((now-last)/1000,.04);
    last=now; frame=null;
    let moving=false;
    for(const k of keys){
      const target=k.drag ?? (k.active ? 1 : 0);
      if(still.matches){k.angle=k.omega=k.v=0;k.lift=target}
      else {
        for(let t=0;t<dt;t+=1/180){
          const step=Math.min(1/180,dt-t);
          k.omega+=(-72*Math.sin(k.angle)-2.65*k.omega)*step;
          k.angle+=k.omega*step;
          k.v+=(195*(target-k.lift)-23*k.v)*step;
          k.lift+=k.v*step;
        }
      }
      if(Math.abs(k.angle)+Math.abs(k.omega)+Math.abs(target-k.lift)+Math.abs(k.v)>.001) moving=true;
      else {k.angle=k.omega=k.v=0;k.lift=target}
      const y=still.matches ? 10*k.lift : 10*k.lift-18*Math.sin(Math.PI*k.lift);
      k.swing.style.transform=`translate(${k.lift*4}%,${y}%) rotate(${k.angle}rad) scale(${1+k.lift*.09})`;
    }
    if(moving)frame=requestAnimationFrame(animate);
  }
  function play(){if(!frame){last=performance.now();frame=requestAnimationFrame(animate)}}
  function mount(){
    stage.replaceChildren();keys=[];
    let rail;
    const count=wide.matches?8:4;
    const unit = wide.matches ? .05 : medium.matches ? .094 : .1;
    rooms.forEach(([name],i)=>{
      if(i%count===0){
        rail=document.createElement('div');rail.className='rail';stage.append(rail);
      }
      const hook=hooks[i%count+(count===8?0:2)];
      const slot=document.createElement('div');
      slot.className='slot';
      slot.style.setProperty('--x',(50+(hook-1000)*unit)+'%');
      slot.style.setProperty('--offset',`calc(${107.5-hook} * var(--u))`);
      slot.innerHTML=`<button aria-label="Room ${i+1}, ${name}" aria-pressed="false" aria-controls="room"><span class="swing"><img src="img/key-tag.webp" alt="" draggable="false"><span class="face"></span><svg viewBox="0 0 700 1050" aria-hidden="true"><use href="#stamp" transform="translate(173 397) scale(1.12)"/><text x="284" y="866">${i+1}</text></svg></span></button><span class="hook"></span>`;
      rail.append(slot);
      const button=slot.querySelector('button');
      const k={slot,button,swing:slot.querySelector('.swing'),angle:0,omega:0,lift:0,v:0,active:false};
      keys.push(k);
      let start,dragged=false;
      button.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return;
        button.setPointerCapture(e.pointerId);
        start={x:e.clientX,y:e.clientY};dragged=false;
      };
      button.onpointermove=e=>{
        if(!start||!e.isPrimary)return;
        const dy=e.clientY-start.y;
        if(dy>8||dragged){
          dragged=true;k.drag=Math.min(1.2,Math.max(0,dy/50));
          k.omega+=Math.max(-.4,Math.min(.4,(start.x-e.clientX)*.03));
          start.x=e.clientX;play();
        }
      };
      button.onpointercancel=()=>{start=null;k.drag=null;play()};
      button.onpointerup=e=>{
        if(!start||!e.isPrimary)return;
        if(dragged&&e.clientY-start.y>18)show(i===selected?-1:i);
        start=null;k.drag=null;play();
      };
      button.onclick=e=>{if(!dragged||!e.detail)show(i===selected?-1:i);dragged=false};
    });
    show(selected);
  }
  mount();wide.onchange=medium.onchange=mount;still.onchange=play;
  keys[2].angle=.14;
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&selected!==-1)close()});
}
board();
const menu=$('.mast button');
function toggleMenu(open){
  $('#index').hidden=!open;
  menu.setAttribute('aria-expanded',open);
  menu.querySelector('span').textContent=open?'−':'+';
}
menu.onclick=()=>toggleMenu($('#index').hidden);
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
