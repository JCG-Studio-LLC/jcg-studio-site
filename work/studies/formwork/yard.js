(()=>{
const rand=seeded(431);
function lemon(){
 const point=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
 const canopy='M'+times(35,i=>{
  const a=i*Math.PI*2/35, r=64+rand()*9;
  return (i?' L':'')+point(a,r)+' Q'+point(a+.09,r+10)+' '+point(a+.16,r-2);
 })+'Z';
 let leaves='',branches='';
 for(let k=0;k<11;k++){
  const angle=k*2*Math.PI/11;
  branches+=group(0,0,line('M0 0Q23 -10 50 4M22 -3L34 -20M34 -1L51 22M9 -2L23 15',ink,1.15),angle*180/Math.PI);
 }
 for(let i=0;i<280;i++){
  let [x,y]=point(rand()*Math.PI*2,Math.sqrt(rand())*65);
  leaves+=group(x,y,line('M0 0Q-4 -4 0 -9Q5 -5 0 0Z',ink,.68,i%4? sage:paper)+line('M0 2v-7',ink,.5),rand()*360,.7+rand()*.7,.34+rand()*.5);
 }
 return group(0,0,group(6,8,line(canopy,'none',0,'url(#hatch)'),0,1,.4)+
 line(canopy,ink,1.2,sage)+group(0,0,branches,0,1,.58)+leaves+dot(0,0,4,birch,ink)+
 times(15,i=>{const [x,y]=point(i*2.4,22+rand()*40);return group(x,y,box(-3.1,-4.5,6.2,9,cedar,ink,.8,3)+line('M0 -4v-3',ink),rand()*180)}));
}
function agave(x,y,k){
 return group(x,y,times(22,i=>group(0,0,line('M0 0Q-6 -11 1 -26Q1 -14 3 -9Z',ink,.85,i%3?sage:paper)+line('M0 0L1 -21',ink,.6),i*137.5,1-i*.033)),0,k);
}
function kitchen(){
 return box(0,400,560,90,birch)+box(0,400,560,90,'url(#hatch)')+box(8,408,544,82,paper)+
 box(0,397,560,10,ink)+box(0,403,8,87,ink)+box(552,403,8,87,ink)+
 box(164,396,32,12,paper)+line('M164 400V434A34 34 0 0 0 198 400',ink)+line('M164 400V434',ink,3)+
 box(44,398,78,8,paper,ink)+box(366,398,129,8,paper,ink)+line('M44 402H122M366 402H495')+
 box(8,408,140,24,birch,ink)+box(8,432,24,58,birch,ink)+box(54,410,34,19,paper,ink,1,2)+dot(71,417,2)+line('M71 407v7M38 408v24M98 408v24M124 408v24M8 462h24')+
 box(522,407,30,83,birch,ink)+line('M522 444h30M522 474h30')+
 times(4,i=>dot(530+14*(i%2),416+17*Math.floor(i/2),6,'none',ink))+
 times(4,i=>group(383+52*(i%2),i<2?437:485,box(-12,-8,24,16,birch,ink,1,5)+line('M-11 -5q11 -6 22 0',ink,2),i<2?0:180))+
 box(359,444,100,34,paper,ink,1,16)+dot(410,461,7,birch,ink)+dot(410,461,4,'none',ink)+
 label(180,467,'KITCHEN',15,ink,'middle');
}
get('site').innerHTML=box(0,0,560,400,'url(#grid)')+group(0,0,box(520,0,40,400,birch)+
 times(430,i=>dot(521+38*rand(),rand()*398,.4+rand()*1.2,i%5?'none':ink,ink,.5)),0,1,.58)+
 line('M520 0V400',sage)+agave(537,46,.98)+agave(543,88,.53)+agave(541,282,.65)+agave(534,317,1.09)+agave(544,362,.52)+
 group(544,185,label(0,0,'GRAVEL',13,ink,'middle'),-90)+
 line('M-4 400V-4H564V400M0 400V0H560V400',ink,1.3)+
 times(15,i=>box(i*40-4,-5,6,6,paper,ink))+
 times(9,i=>box(-5,i*40+36,6,6,paper,ink)+box(559,i*40+36,6,6,paper,ink))+
 group(98,100,lemon())+label(98,199,'LEMON TREE',14,ink,'middle')+
 dim(0,-18,560,"56′–0″",14)+dim(-18,400,400,"40′–0″",14,-90)+
 group(581,32,label(0,-14,'N',14,ink,'middle')+line('M0 23V-6L-8 14L0 10L8 14L0 -6',ink,1.2)+line('M0 -6L8 14L0 10Z',ink,1,ink))+kitchen();
const lot=get('lot'), studio=get('studio'),route=get('route');
let model=1, current, pointer=null, startTime, frame;
const door=180;
get('models').innerHTML=models.map(({n,w,h},i)=>`<button data-model="${i}" aria-label="Formwork ${n}, ${h/10} by ${w/10} feet">${art(236,112,group((236-w)/2,10,elevation(w,'currentColor','var(--face)')))}<span>${n}</span><small class="mono">${h/10} × ${w/10} ft</small></button>`).join('');
function sites({w,h}){
 const list=[];
 for(let y=0;y<400;y+=40)for(let x=0;x<520;x+=40){
  const dx=x+w/2-door, dy=400-y-h/2;
  const a=Math.abs(dx)>dy?(dx>0?90:-90):0;
  const W=a?h:w,H=a?w:h;
  if(x+W>520||y+H>360)continue;
  if(Math.hypot(Math.max(x-98,98-x-W,0),Math.max(y-100,100-y-H,0))<80)continue;
  list.push({x,y,a,W,H,cx:x+W/2,cy:y+H/2});
 }
 return list;
}
const locations=models.map(sites);
function nearest(x,y){
 const cost=p=>(p.cx-x)**2+(p.cy-y)**2;
 return locations[model].reduce((p,q)=>cost(p)<cost(q)?p:q);
}
function draw(p){
 const {x,y,a,W,H}=p,{n,w,h}=models[model];
 const sx=a===90?x:a===-90?x+W:x+w-21,sy=a===90?y+H-21:a===-90?y+21:y+h;
 const bend=a?sy:sy+(400-sy)*.54;
 const length=400-sy+Math.abs(sx-door);
 const count=Math.round(length/25),desc=count+' '+(count===1?'step':'steps');
 studio.innerHTML=group(8,8,box(0,0,W,H,'url(#hatch)'),0,1,.58)+
 group(a===90?W:0,a===-90?H:0,plan(w,h,true),a)+
 group(W/2,H/2-9,dot(0,0,17,ink)+line('M-11 0H11M0 -11V11M-7 -4L-11 0L-7 4M7 -4L11 0L7 4M-4 -7L0 -11L4 -7M-4 7L0 11L4 7',paper,1.5)+dot(0,0,17, 'none',paper,1),0,1);
 studio.setAttribute('transform',`translate(${x} ${y})`);
 const left=sx>410||sx<door;
 let tx=sx+(left?-60:60),ty=sy+20;
 if(a){tx=sx+(a===90?-55:55);ty=sy-22}
 if(sx<110&&!a)tx=sx+60;
 if(!a&&400-sy<78)ty=sy+17;
 route.innerHTML=
 line(`M${door} 400V${bend}H${sx}V${sy}`,cedar,3.5,'none','8 6')+
 dot(door,400,6,cedar,ink,1)+dot(sx,sy,6,paper,cedar,3)+
 group(tx,ty,box(-49,-14,98,28,birch)+label(0,5,desc.toUpperCase(),15,ink,'middle'));
 if(get('steps').value!==desc)get('steps').value=desc;
 get('plantag').textContent='FW · '+n+' · S-01';
 studio.setAttribute('aria-label',`Formwork ${n}, ${desc}. Use arrow keys to move or Enter to change size.`);
}
function stop(){cancelAnimationFrame(frame);draw(current)}
function change(i){
 model=i;
 current=nearest(current?.cx??400,current?.cy??100);
 Array.from(get('models').children).forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
 stop();
}
get('models').onclick=e=>{const b=e.target.closest('button');if(b)change(+b.dataset.model)};
function coords(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(lot.getScreenCTM().inverse())}
studio.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 stop();
 const pos=coords(e);
 pointer={id:e.pointerId,x:pos.x-current.cx,y:pos.y-current.cy};
 studio.setPointerCapture(e.pointerId);
};
studio.onpointermove=e=>{
 if(pointer?.id!==e.pointerId)return;
 const pos=coords(e),next=nearest(pos.x-pointer.x,pos.y-pointer.y);
 if(current!==next)draw(current=next);
};
studio.onpointerup=studio.onpointercancel=studio.onlostpointercapture=e=>{if(e.pointerId===pointer?.id)pointer=null};
studio.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();change((model+1)%3);return}
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();stop();
 const dx=(e.key==='ArrowRight')-(e.key==='ArrowLeft'),dy=(e.key==='ArrowDown')-(e.key==='ArrowUp');
 const options=locations[model].filter(p=>(p.cx-current.cx)*dx+(p.cy-current.cy)*dy>=20);
 const cost=p=>Math.hypot((p.cx-current.cx)*(1+Math.abs(dy)),(p.cy-current.cy)*(1+Math.abs(dx)));
 if(options.length)draw(current=options.sort((a,b)=>cost(a)-cost(b))[0]);
};
change(1);
const trail=route.querySelector('path'), distance=trail.getTotalLength();
function intro(t){
 startTime??=t;
 const f=Math.max(0,t-startTime-140);
 const progress=Math.min(1,Math.max(0,(f-580)/850));
 const shown=distance*progress;
 const dashes='8 6 '.repeat(Math.floor(shown/14));
 trail.setAttribute('stroke-dasharray',dashes+Math.min(8,shown%14)+' '+(distance+10));
 route.lastElementChild.setAttribute('opacity',progress===1?1:0);
 route.children[2].setAttribute('opacity',progress===1?1:0);
 studio.setAttribute('transform',`translate(${current.x-80*Math.pow(Math.max(0,1-f/600),3)} ${current.y})`);
 if(f<1430)frame=requestAnimationFrame(intro);
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)intro(performance.now());
})();
