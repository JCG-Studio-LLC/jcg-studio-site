const find=s=>document.querySelector(s);
const put=(s,v)=>find(s).innerHTML=v;
put('#stamp',mark());
const menuIndex=find('#index');
document.addEventListener('click',e=>{if (!menuIndex.querySelector('summary').contains(e.target)) menuIndex.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuIndex.open){menuIndex.open=false;menuIndex.querySelector('summary').focus()}});
(()=>{
const tin=find('#tin'), flat=find('#flat'), curl=find('#curl'), ring=find('#tab'), choices=find('#varieties');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0,progress=0,drag=null,frame,busy=false,opened=false;
put('#tab',tabArt());
choices.innerHTML=tins.map((t,i)=>`<button type="button" aria-label="Peel ${t.en}" title="${t.en}">${face(i)}</button>`).join('');
function loadTin(i){
 const t=tins[index=i];
 put('#flat',face(i,true));
 find('#food').src='img/open-'+t.file+'.webp';
 put('#lot',`Pesca ${t.year} · ${t.port}`);
 tin.setAttribute('aria-label',`Open ${t.en}. Pull right, tap or press Enter.`);
 [...choices.children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
}
function paint(p){
 progress=Math.max(0,Math.min(1,p));
 const x=100*progress;
 const w=Math.min(1,progress*5.5)*(18-progress*10);
 const fade=reduced.matches;
 flat.style.clipPath=fade?'none':`inset(0 0 0 ${x}%)`;
 flat.style.opacity=fade?1-progress:1;
 ring.style.opacity=fade?1-progress:Math.max(0,1-progress*6);
 ring.style.transform=fade?"none":`perspective(30cqw) rotateY(-${Math.min(90,540*progress)}deg)`;
 ring.style.left=(fade?3:3+x*.64)+'%';
 curl.style.display=fade||!p?'none':'block';
 curl.style.width=w+'%';
 curl.style.left=(x-w*.76)+'%';
 curl.style.borderRadius=(10+15*progress)+'% / 4%';
 find('#hint').hidden=p>0||busy;
}
function settle(to,after){
 cancelAnimationFrame(frame);
 const from=progress,start=performance.now();
 const duration=reduced.matches?170:230+Math.abs(to-from)*380;
 function tick(now){
  const t=Math.min(1,Math.max(0,(now-start)/duration));
  const ease=to||reduced.matches?1-(1-t)**3:1-Math.exp(-7*t)*(1+7*t)*(1-t);
  paint(t===1?to:from+(to-from)*ease);
  if(t<1) frame=requestAnimationFrame(tick);
  else {
   opened=!!to;
   choices.hidden=!opened;
   tin.setAttribute('aria-expanded',opened);
   if(opened){
    const t=tins[index];
    const desc=`${t.en} · ${t.port} · ${t.year}`;
    find('#status').textContent=desc;
    tin.setAttribute('aria-label',desc+'. Close tin');
   } else {loadTin(index);find('#status').textContent=tins[index].en+' ready to peel.'}
   after?.();
  }
 }
 frame=requestAnimationFrame(tick);
}
function tugOff(){ring.classList.remove('tug')}
function toggle(){
 if(busy||drag)return;
 tugOff();
 choices.hidden=true;
 settle(opened?0:1);
}
tin.onpointerdown=e=>{
 if(busy||opened||drag||e.button!==0)return;
 tugOff();cancelAnimationFrame(frame);
 tin.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,start:progress,width:tin.clientWidth*.84,moved:false};
};
tin.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(Math.abs(dx)>4)drag.moved=true;
 if(drag.moved)paint(drag.start+dx/drag.width);
};
tin.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const tap=!drag.moved;
 drag=null;
 settle(tap||progress>.5?1:0);
};
tin.onlostpointercapture=tin.onpointercancel=e=>{
 if(drag?.id===e.pointerId){drag=null;settle(0)}
};
tin.onclick=e=>{if(e.detail===0||opened)toggle()};
find('#hint').onclick=()=>{tin.focus({preventScroll:true});toggle()};
[...choices.children].forEach((btn,i)=>btn.onclick=()=>{
 if(busy)return;
 busy=true;choices.hidden=true;
 tin.focus({preventScroll:true});
 settle(0,()=>{
  function finish(){busy=false;loadTin(i);paint(0);find('#status').textContent=tins[i].en+' ready to peel.'}
  if(reduced.matches||i===index)return finish();
  tin.animate([{transform:'none'},{transform:'translateX(-14%)',opacity:0}],{duration:165}).onfinish=()=>{
   finish();tin.animate([{transform:'translateX(14%)',opacity:0},{transform:'none'}],{duration:185})
  }
 });
});
loadTin(0);paint(0);
ring.classList.add('tug');
})();
