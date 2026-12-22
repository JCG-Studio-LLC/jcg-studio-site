(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const paper='#F1ECDF', ink='#14222D', shoal='#B9D7E1', sound='#3D6E86', pink='#C2257A';
const observers=['F/V Nell Arlow','Kettlewick Surf Club','Brindle Cut Oysters','Ternwick School Lab','F/V Etta Venn','S/V Mallow Finch','Ternwick Harbour Master','Anonymous'];
const range = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
function random(seed) {
  return () => (seed=seed*16807%2147483647)/2147483647;
}

const headland=[[-80,-80],[430,-80],[413,15],[372,33],[361,72],[339,89],[305,65],[276,78],[301,107],[281,126],[221,106],[219,133],[254,154],[229,165],[182,153],[172,187],[116,199],[99,225],[144,235],[123,253],[163,268],[190,258],[211,283],[267,275],[281,309],[332,335],[324,359],[271,353],[245,373],[215,337],[185,346],[203,380],[150,373],[102,405],[125,430],[164,422],[195,445],[177,465],[226,494],[206,531],[273,545],[302,635],[-80,640]];
const bank=[[-80,-80],[490,-80],[490,14],[427,49],[393,108],[370,141],[297,153],[262,190],[187,210],[208,233],[262,232],[314,273],[392,296],[426,331],[382,391],[310,404],[261,397],[239,427],[279,476],[338,492],[373,530],[370,630],[-80,640]];
function shore(w,h,compact=false) {
  const rand=random(7481), sx=w/1000*(compact?1.12:1), sy=h/560;
  function jagged(list,rough) {
    let d='';
    function split([x,y],[a,b],depth) {
      const dx=a-x,dy=b-y;
      if(depth>10||Math.hypot(dx*sx,dy*sy)<1.1){
        d+='L'+(a*sx).toFixed(2)+' '+(b*sy).toFixed(2);
        return;
      }
      const j=(rand()-.5)*rough, f=.36+rand()*.28;
      const mid=[x+dx*f+dy*j,y+dy*f-dx*j];
      split([x,y],mid,depth+1);split(mid,[a,b],depth+1);
    }
    for(let i=1;i<list.length;i++)split(list[i-1],list[i],0);
    return 'M'+list[0][0]*sx+' '+list[0][1]*sy+d+'Z';
  }
  let land=jagged(headland,.62), shallows=jagged(bank,.19);
  function island(x,y,a,b,angle,halo) {
    const form = scale=>Array.from({length:19},(_,i)=>{
      const t=i*Math.PI/9,u=Math.cos(t)*a*scale*(.7+rand()*.4),v=Math.sin(t)*b*scale*(.7+rand()*.4);
      return [x+u*Math.cos(angle)-v*Math.sin(angle),y+u*Math.sin(angle)+v*Math.cos(angle)];
    });
    land+=jagged(form(1),.48);
    if(halo)shallows+=jagged(form(halo),.22);
  }
  island(392,91,24,9,-.84);island(322,118,19,7,.62);
  island(315,295,12,5,.4);island(193,399,15,7,.23);
  island(489,412,54,19,-.57,1.88);island(542,389,13,7,-.7);
  island(443,449,14,7,-.9);island(517,430,7,4,.4);
  island(670,68,28,12,-.71,1.96);island(642,84,9,4,.3);
  for(let i=0;i<54;i++){
    const [x,y]=[[385,114],[553,382],[425,450],[302,279],[194,237],[258,500],[674,76]][i%7];
    island(x+rand()*52-26,y+rand()*39-19,1+rand()*3,1+rand()*2,-.6);
  }
  return {land,shallows};
}
function soundingChart(){
 const canvas=$('#sea'), ctx=canvas.getContext('2d');
 const base=document.createElement('canvas'), lines=document.createElement('canvas');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let measuredHeight,w,h,dpr,cell,rows,cols,compact,land,sea,frame,latest,keyboard,down;
 let readings=[],ripples=[],serial=0,ready=false,drawn=0;
 const now=()=>performance.now();
 const dist=(p,x,y)=>Math.hypot(x-p.x,y-p.y);
 function line(c,x,y,a,b,color,width=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=width;c.strokeStyle=color;c.stroke();
 }
 function circle(c,x,y,r,color,width=1,fill=false){
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=width;c.strokeStyle=color;c.stroke();
   if(fill){c.fillStyle=color;c.fill()}
 }
 function text(c,str,x,y,size,color=ink,align='center',halo=0,numeral=false){
   c.font=numeral?'italic 550 '+size+'px Crimson':'500 '+size+'px Red';
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
   if(halo){c.lineWidth=halo;c.strokeStyle=paper;c.lineJoin='round';c.strokeText(str,x,y)}
   c.fillText(str,x,y);
 }
 function background(){
   const c=base.getContext('2d'), coast=shore(w,h,compact);
   land=new Path2D(coast.land);
   sea=new Path2D();sea.rect(0,0,w,h);sea.addPath(land);
   c.fillStyle=paper;c.fillRect(0,0,w,h);
   c.save();c.clip(new Path2D(coast.shallows));c.fillStyle=shoal;c.fillRect(0,0,w,h);
   const rand=random(4421);
   c.fillStyle=sound;c.globalAlpha=.48;
   for(let i=0;i<w*h/42;i++)c.fillRect(rand()*w,rand()*h,1,1);
   c.restore();
   c.strokeStyle=sound;c.lineWidth=.6;c.stroke(new Path2D(coast.shallows));
   c.globalAlpha=.32;
   for(let i=1;i<cols;i++)line(c,i*cell,0,i*cell,h,sound,.7);
   for(let i=1;i<rows;i++)line(c,0,i*cell,w,i*cell,sound,.7);
   c.globalAlpha=1;
   c.fillStyle=paper;c.fill(land);
   c.save();c.clip(land);c.globalAlpha=.36;
   for(let i=-h;i<w;i+=5)line(c,i,h,i+h,0,ink,.5);
   c.restore();c.strokeStyle=ink;c.lineWidth=1.22;c.stroke(land);
   const u=w*(compact?1.12:1)/1000,v=h/560;
   c.save();c.translate(128*u,212*v);c.rotate(-.28);
   for(let i=0;i<4;i++)line(c,-17,i*5,4+8*(i%2),i*5,ink,1.6);
   c.restore();
   const ax=compact?45:132*u,ay=h*.37;
   text(c,'TERNWICK',ax,ay-15,compact?10:13,ink,'center',5);
   text(c,'HARBOUR',ax,ay,compact?10:13,ink,'center',5);
   c.save();c.translate(ax,ay+16);
   circle(c,0,-5,2,ink,1.3);line(c,0,-3,0,7,ink,1.3);line(c,-4,0,4,0,ink,1.3);
   c.beginPath();c.arc(0,0,7,.24,Math.PI-.24);c.stroke();c.restore();
   for(const [x,y] of [[332,335],[361,72],[225,494],[490,413]]){
     circle(c,x*u,y*v,3,ink,1);circle(c,x*u,y*v,1,ink);
     for(let i=0;i<8;i++)line(c,x*u+4*Math.cos(i*.7854),y*v+4*Math.sin(i*.7854),x*u+8*Math.cos(i*.7854),y*v+8*Math.sin(i*.7854),ink,.75);
   }
   if(!compact){
     text(c,'BRINDLE CUT',w*.209,h*.12,10,ink,'center',4);
     text(c,'THE SKERRIES',w*.49,h*.823,10,ink,'center',4);
   }
   border(c);
 }
 function compass(c){
   c.save();const r=compact?18:31;
   c.translate(w-r- (compact?22:42),r+(compact?34:48));
   circle(c,0,0,r*.81,ink,.7);circle(c,0,0,r*.69,ink,.5);
   for(let i=0;i<64;i++){
     line(c,0,-r*.81,0,-r*(i%4?.76:.62),ink,.6);
     if(!(i%8)){
       const len=i%16?r*.58:r*1.17;
       c.beginPath();c.moveTo(0,0);c.lineTo(-r*.11,-r*.11);c.lineTo(0,-len);c.closePath();c.fillStyle=ink;c.fill();
       line(c,0,-len,r*.11,-r*.11,ink,.75);line(c,0,0,r*.11,-r*.11,ink,.75);
     }
     c.rotate(Math.PI/32);
   }
   text(c,'N',0,-r*1.17-8,10);c.restore();
 }
 function border(c){
   c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(0,0,w,h);
   c.lineWidth=.65;c.strokeRect(5,5,w-10,h-10);
   for(let i=0;i<4;i++){
     c.save();c.translate(i===1||i===2?w:0,i>=2?h:0);c.rotate(i*Math.PI/2);
     let len=i%2?h:w, n=i%2?rows:cols;
     for(let j=0;j<n*5;j++){
       const x=j*cell/5;
       if(j%2===0){c.fillStyle=ink;c.fillRect(x,0,cell/5,3)}
       if(j%5===0&&j)line(c,x,5,x,11,ink,.95);
     }
     for(let j=compact?2:1;j<n;j+=3){
       const value=i%2?44*60+30-(i===1?j:n-j)*5:6*60+50-Math.round((i===0?j:n-j)*7);
       c.save();c.translate(j*cell,compact?13:18);if(i===2)c.rotate(Math.PI);
       text(c,Math.floor(value/60)+'°'+String(value%60).padStart(2,'0')+'′'+(i%2?'N':'W'),0,0,compact?9:10,ink,'center',3);c.restore();
     }
     c.restore();
   }
 }
 function scaleBar(c){
   const x=w-cell- (compact?28:48),y=h-(compact?33:42);
   c.strokeStyle=ink;c.fillStyle=ink;c.fillRect(x,y,cell/2,4);c.lineWidth=1;c.strokeRect(x,y,cell,4);
   text(c,'0',x,y-9,10);text(c,'5 NM',x+cell,y-9,10);
 }
 function point(i,j){
   const x=(i+.5)*cell,y=(j+.5)*cell;
   const t=11.8-2*(x/w)+.25*Math.sin(7*y/h+3*x/w)+.13*Math.cos(14*x/w-5*y/h);
   return {x,y,i,j,t:Math.round(t*10)/10};
 }
 function contours(){
   const c=lines.getContext('2d');c.clearRect(0,0,w,h);
   if(readings.length<2)return;
   const step=4,n=Math.ceil(w/step)+1,field=[],labels=[];
   const low=Math.min(...readings.map(p=>p.t)),high=Math.max(...readings.map(p=>p.t));
   const interval=compact?.3:.2;
   c.save();c.clip(sea,'evenodd');c.lineJoin='round';c.lineCap='round';
   for(let j=0;j<=Math.ceil(h/step);j++)for(let i=0;i<n;i++){
     const x=i*step,y=j*step;
     let sum=0,weights=0,near=Infinity;
     for(const p of readings){
       const d=(x-p.x)**2+(y-p.y)**2;
       near=Math.min(d,near);
       const weight=1/(d+.001);
       sum+=weight*(p.t+1.64*p.x/w);weights+=weight;
     }
     const distance=Math.sqrt(near)/cell;
     const value=sum/weights-1.64*x/w+Math.min(1,distance)*(.084*Math.sin(x/cell*2.5+y/cell*3.2)+.048*Math.cos(y/cell*5.2-x/cell));
     field.push(value);
     if(!i||!j||distance>(compact?1.46:2.03))continue;
     const idx=field.length-1;
     const a=field[idx-n-1],b=field[idx-n],d=field[idx-1];
     const start=Math.ceil(Math.min(a,b,value,d)/interval)*interval,end=Math.max(a,b,value,d);
     for(let level=start;level<end;level+=interval){
       if(level<low-.001||level>high+.001)continue;
       let points=[];
       if((a>level)!=(b>level))points.push([x-step*(b-level)/(b-a),y-step]);
       if((b>level)!=(value>level))points.push([x,y-step*(value-level)/(value-b)]);
       if((d>level)!=(value>level))points.push([x-step*(value-level)/(value-d),y]);
       if((a>level)!=(d>level))points.push([x-step,y-step*(d-level)/(d-a)]);
       c.globalAlpha=Math.max(0,Math.min(.87,((compact?1.45:2)-distance)*1.16));
       for(let k=1;k<points.length;k+=2)line(c,...points[k-1],...points[k],sound,1.05);
       if(distance>.69&&distance<1.13&&x>w*.29&&x<w-45&&y>45&&y<h-62&&points.length&&
         !labels.some(l=>Math.abs(l.level-level)<.01||dist(l,x,y)<cell*.85)&&!onLand(x,y)){
         labels.push({x,y,level});
       }
     }
   }
   c.globalAlpha=1;
   labels.forEach(l=>text(c,l.level.toFixed(1)+'°',l.x,l.y,compact?9:11,sound,'center',4));
   c.restore();drawn=now();
 }
 function onLand(x,y){return ctx.isPointInPath(land,x*dpr,y*dpr)}
 function draw(){
   cancelAnimationFrame(frame);
   const time=now(),motion=!reduce.matches;
   ctx.drawImage(base,0,0,w,h);ctx.globalAlpha=motion?Math.min(1,.48+(time-drawn)/540):1;
   ctx.drawImage(lines,0,0,w,h);ctx.globalAlpha=1;
   let animating=motion&&time-drawn<320;
   if(!readings.some(p=>p.i===cols-1&&p.j===0))compass(ctx);
   if(!readings.some(p=>p.i>=cols-2&&p.j===rows-1))scaleBar(ctx);
   const blank=compact?{x:w-68,y:h*.63}:{x:w-cell*1.03,y:h*.61};
   if(!readings.some(p=>dist(p,blank.x,blank.y)<(compact?.96:1.22)*cell))text(ctx,'No readings yet',blank.x,blank.y,compact?10:12,sound,'center',4);
   for(const p of readings){
     const selected=p===latest;
     const progress=motion?Math.min(1,(time-p.born)/360):1;
     if(progress<1)animating=true;
     ctx.save();ctx.globalAlpha=progress;
     ctx.strokeStyle=selected?pink:sound;ctx.lineWidth=selected?1.35:.8;
     ctx.strokeRect(p.i*cell+.5,p.j*cell+.5,cell-1,cell-1);
     const size=Math.min(cell*.32,40);
     text(ctx,p.t.toFixed(1),p.x,p.y-2-(1-progress)*10,size,selected?pink:ink,'center',4,true);
     const fs=Math.min(12,cell*.13);
     const name=p.name.split(' '),parts=[''];
     for(const word of name){
       if((parts.at(-1)+word).length>cell*.94/(fs*.61))parts.push('');
       parts[parts.length-1]+=word+' ';
     }
     const above=p.j===rows-1;
     const baseline=above?p.y-size*.61-fs*(parts.length-1):p.y+size*.56;
     parts.forEach((part,i)=>text(ctx,part.trim(),p.x,baseline+fs*1.045*i,fs,ink,'center',3));
     ctx.restore();
   }
   if(keyboard)circle(ctx,keyboard.x,keyboard.y,9,pink,2);
   ripples=ripples.filter(r=>time-r.start<1090);
   for(const r of ripples){
     const f=(time-r.start)/1090;
     ctx.globalAlpha=Math.min(1,(1-f)*2);
     circle(ctx,r.x,r.y,10+f*15,pink,1.3);circle(ctx,r.x,r.y,2,pink,1,true);
     text(ctx,'Your spot',Math.min(w-44,Math.max(44,r.x)),r.y<44?r.y+32:r.y-32,12,pink,'center',5);
     ctx.globalAlpha=1;animating=true;
   }
   if(animating)frame=requestAnimationFrame(draw);
 }
 function add(p,name,user){
   readings=readings.filter(r=>r.i!==p.i||r.j!==p.j);
   const reading={...p,name,born:now()};
   readings.push(reading);if(readings.length>30)readings.shift();
   if(user||!serial)latest=reading;
   if(user)$('#log').textContent=name+' · '+p.t.toFixed(1)+' °C';
   contours();draw();
 }
 function share(x,y){
   if(x<5||x>w-5||y<5||y>h-5||onLand(x,y))return;
   const p=point(Math.floor(x/cell),Math.floor(y/cell));
   if(!reduce.matches)ripples.push({x,y,start:now()});
   const name=observers[(serial++ + 4)%observers.length];
   const previousCell=cell;
   draw();setTimeout(()=>{if(cell===previousCell)add(p,name,true)},reduce.matches?0:420);
 }
 function size(){
   let W=canvas.parentElement.clientWidth,H=canvas.parentElement.clientHeight;
   if(!W||!H||w===W&&measuredHeight===H)return;
   measuredHeight=H;
   w=W;h=H;compact=w<660;
   cols=Math.max(4,Math.round(w/(compact?77:Math.max(98,Math.min(150,w/11)))));
   if(!compact)h=Math.min(h,Math.max(370,innerHeight-canvas.parentElement.offsetTop-55));
   rows=Math.max(4,Math.round(h/(w/cols)));
   if(!compact)cols=Math.max(cols,Math.ceil(w*rows/h));
   cell=w/cols;h=cell*rows;
   canvas.style.height=h+'px';canvas.parentElement.style.marginBottom=(h-H)+'px';
   dpr=Math.min(2.5,devicePixelRatio||1);
   for(const layer of [base,lines,canvas]){
     layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);
     layer.getContext('2d').scale(dpr,dpr);
   }
   background();readings=[];ripples=[];serial=0;keyboard=null;$('#log').textContent='';
   const seeds=compact?[[.52,.22],[.30,.36],[.72,.36],[.52,.65],[.74,.78],[.52,.47]]:
     [[.5,.22],[.64,.54],[.33,.31],[.75,.29],[.6,.72],[.48,.49]];
   const init=k=>{
     if(measuredHeight!==H||w!==W)return;
     const [x,y]=seeds[k],p=point(Math.floor(cols*x),Math.floor(rows*y));
     const free=q=>!readings.some(r=>r.i===q.i&&r.j===q.j)&&!onLand(q.x,q.y);
     let candidate=p;
     if(!free(p)){
       const choices=[];
       for(let i=1;i<cols-1;i++)for(let j=1;j<rows-1;j++)if(free(point(i,j)))choices.push(point(i,j));
       candidate=choices.sort((a,b)=>dist(a,p.x,p.y)-dist(b,p.x,p.y))[0];
     }
     if(candidate)add(candidate,observers[[1,4,2,5,3,0][k]],false);
   };
   if(ready||reduce.matches){seeds.forEach((_,i)=>init(i));finish()}
   else {
     draw();
     seeds.forEach((_,i)=>setTimeout(()=>init(i),210+i*340));
     setTimeout(finish,2320);
   }
   function finish(){ready=true;$('#prompt').textContent='Tap the sea to share'}
 }
 function coords(e){
   const b=canvas.getBoundingClientRect();
   return {x:(e.clientX-b.left)*w/b.width,y:(e.clientY-b.top)*h/b.height};
 }
 canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return;
   down=coords(e);canvas.setPointerCapture(e.pointerId);keyboard=null;
 });
 canvas.addEventListener('pointermove',e=>{const {x,y}=coords(e);if(down&&dist(down,x,y)>9)down=null});
 canvas.addEventListener('pointercancel',()=>down=null);
 canvas.addEventListener('pointerup',e=>{
   const {x,y}=coords(e);if(e.isPrimary&&down&&dist(down,x,y)<9)share(x,y);down=null;
 });
 canvas.addEventListener('keydown',e=>{
   const move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};
   if(!move[e.key]&&!['Enter',' '].includes(e.key))return;
   e.preventDefault();keyboard??=point(cols-2,Math.floor(rows/2));
   if(!move[e.key]){share(keyboard.x,keyboard.y);keyboard=null}
   else{const [dx,dy]=move[e.key];keyboard=point((keyboard.i+dx+cols)%cols,(keyboard.j+dy+rows)%rows)}
   draw();
 });
 canvas.addEventListener('blur',()=>{keyboard=null;draw()});
 new ResizeObserver(size).observe(canvas.parentElement);
 size();
 document.fonts.ready.then(()=>{if(w){background();contours();draw()}});
}
soundingChart();

const svg=(w,h,content,attrs='')=>`<svg viewBox="0 0 ${w} ${h}" ${attrs} xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
const rect=(x,y,w,h,fill='none',stroke='none',sw=1,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const path=(d,stroke=ink,sw=1,fill='none',attr='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attr}/>`;
const dot=(x,y,r,fill=ink,stroke='none',sw=1,attr='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${attr}/>`;
const type=(x,y,s,t,color=ink,anchor='start',style='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" fill="${color}" ${style}>${t}</text>`;
const mono=(x,y,s,t,color=ink,anchor='start')=>type(x,y,s,t,color,anchor,'class="readout"');
const num=(x,y,s,t,color=ink,outline='none')=>type(x,y,s,t,color,'middle',`class="temp" stroke="${outline}" stroke-width="${s*.16}" paint-order="stroke"`);
const title=(x,y,s,t,color=ink,anchor='start')=>type(x,y,s,t,color,anchor,'letter-spacing="-.05em" font-weight="600"');
const logo=(x,y,h,color=ink,mark=false)=>`<use href="#${mark?'mark':'signature'}" x="${x}" y="${y}" width="${h*(mark?1:4.64)}" height="${h}" color="${color}"/>`;
const signature=svg(464,100,'<use href="#signature"/>','aria-label="Fathom" role="img"');
const avatar=svg(100,100,'<use href="#mark"/>','aria-label="Fathom" role="img"');
const grid=(w,h,step,color=sound)=>`<g opacity=".42">${range(Math.ceil(w/step),i=>path('M'+i*step+' 0V'+h,color,.8))}${range(Math.ceil(h/step),i=>path('M0 '+i*step+'H'+w,color,.8))}</g>`;
const clip=(id,shape,art)=>`<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${art}</g>`;

function engraving(w,h,seed,step=23,color=sound,ground=paper,weight=1.4){
 const rand=random(seed*1043), phase=rand()*6.28;
 const traces=[],numbers=[];
 for(let j=-5;j<h/step+6;j++){
   const y=x=>j*step+h*(.14*Math.sin(x/w*5+phase+j*.049)+.042*Math.sin(x/w*11+phase+j*.12)+.015*Math.cos(x/w*19+j*.23));
   const d='M'+range(101,i=>((w*i/100).toFixed(1)+' '+y(w*i/100).toFixed(2)+' '));
   traces.push(path(d,color,weight));
   if(j%3===0){
     const x=(.09+.82*rand())*w,b=y(x);
     const value=(11.4+(j-Math.round(h/step/2))*.1).toFixed(1);
     if(seed!==13 && b>10&&b<h-10)numbers.push(num(x,b+step*.26,Math.min(32,step*1.12),value,color,ground));
   }
 }
 return svg(w,h,grid(w,h,w/6,color)+traces.join('')+numbers.join(''));
}
let chartIndex=0;
function printedChart(w,h,unit,variant=0){
 const id='section'+chartIndex++,coast=shore(w,h),rand=random(121+variant);
 const flip=variant%2?`translate(0 ${h}) scale(1 -1)`:'';
 const land=path(coast.land,ink,1.2,'url(#hatch)');
 const x=unit*(Math.floor(w/unit*.45)+.5),y=unit*(Math.floor(h/unit*.45)+.5);
 const drift=t=>unit*(.84*Math.sin(t*6.3/h+variant)+.25*Math.sin(t*11/h+variant)+.08*Math.cos(t*23/h));
 const origin=x-drift(y);
 const coverage=id+'-coverage',fade=id+'-fade';
 const sample=(u,v)=>`<circle cx="${u}" cy="${v}" r="${unit*1.37}" fill="url(#${fade})"/>`;
 let pts='',mask=sample(x,y);
 const terrain=new Path2D(coast.land),probe=document.createElement('canvas').getContext('2d');
 for(let u=unit*1.5;u<w-12;u+=unit){
   for(let v=unit*.5;v<h-unit*.26;v+=unit){
     if(rand()<.22||u<w*.35||Math.hypot(u-x,v-y)<unit*.65||v>h-unit*.74&&u>w-unit*1.65||probe.isPointInPath(terrain,u,variant%2?h-v:v))continue;
     pts+=num(u,v+unit*.1,unit*.34,(11.4-2.7*(u-origin-drift(v))/w).toFixed(1),ink,paper);
     mask+=sample(u,v);
   }
 }
 const contourLayer=`<defs><radialGradient id="${fade}"><stop offset=".4" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient><mask id="${coverage}">${mask}</mask></defs>
 <g mask="url(#${coverage})">`+range(23,i=>path('M'+range(81,k=>(origin+(i-9)*w/13.5+drift(h*k/80)).toFixed(1)+' '+(k*h/80).toFixed(1)+' '),sound,1.12))+'</g>';
 const art=rect(0,0,w,h,paper)+`<g transform="${flip}">`+path(coast.shallows,sound,.8,shoal)+'</g>'+grid(w,h,unit)+
  contourLayer+`<g transform="${flip}">${land}</g>`;
 return svg(w,h,clip(id,rect(0,0,w,h),art+pts)+rect(x-unit/2,y-unit/2,unit,unit,paper,pink,1.6)+num(x,y+unit*.12,unit*.46,'11.4',pink)+
   mono(w*.035,h*.39,unit*.16,'TERNWICK')+mono(w*.035,h*.39+unit*.2,unit*.16,'HARBOUR')+
   path(`M${w-unit*1.35} ${h-18}h${unit}`,ink,3)+mono(w-unit*.35,h-24,unit*.14,'5 NM',ink,'end')+rect(0,0,w,h,'none',ink,2));
}
function place(x,y,w,h,art){
 return `<g transform="translate(${x} ${y})">${art.replace('<svg ',`<svg width="${w}" height="${h}" `)}</g>`;
}
function printRun(){
 const decal=svg(540,360,`<g transform="translate(27 18) scale(.9) rotate(-13 270 180)">`+
   rect(35,112,470,136,ink,ink,4,64)+rect(11,145,64,70,'none',ink,19,29)+rect(82,112,378,136,ink,paper,2,17)+
   [91,423].map(x=>rect(x,100,28,160,ink,ink,3,5)+rect(x+3,103,22,154,'none',sound,2,4)+range(23,j=>path(`M${x+6} ${111+j*6.3}h16`,sound,1.6))).join('')+
   range(9,i=>path(`M${459+i*4} ${128+i*2}v${104-4*i}`,sound,1.6))+
   rect(150,124,242,112,paper,'none',0,4)+rect(155,129,232,102,'none',ink,1,2)+
   logo(171,144,43)+path('M171 200H371')+mono(171,219,12,'SEA TEMPERATURE')+mono(369,219,12,'°C',ink,'end')+
   '</g>');
 const sticker=svg(540,360,`<g transform="rotate(8 270 180)">`+
   rect(31,70,478,220,paper,'none',0,29)+clip('sticker',rect(40,79,460,202,ink,'none',0,22),
   rect(40,79,460,202,shoal)+place(40,79,460,202,engraving(460,202,1,17,sound,shoal,1.5))+
   rect(65,113,410,134,paper,ink,2)+logo(112,132,68)+title(270,229,23,'This boat shares sea temperatures.',ink,'middle'))+
   rect(40,79,460,202,'none',ink,2.5,22)+'</g>');
 const patch=svg(540,360,
   dot(270,180,155,ink)+dot(270,180,149,'none',shoal,7,'stroke-dasharray="1.6 1.6"')+
   dot(270,180,139,'none',paper,1.8,'stroke-dasharray="4 3"')+dot(270,180,96,paper,shoal,4)+
   clip('patch',dot(270,180,94),place(173,83,194,194,engraving(194,194,13,22,sound,paper,2.6))+
   rect(225,135,90,90,paper)+logo(233,143,74,ink,true))+
   '<defs><path id="upper" d="M164 180a106 106 0 0 1 212 0"/><path id="lower" d="M143 180a127 127 0 0 0 254 0"/></defs>'+
   '<text font-size="36" letter-spacing="1" font-weight="680" text-anchor="middle" fill="'+paper+'"><textPath href="#upper" startOffset="50%">Fathom</textPath></text>'+
   '<text class="readout" font-size="21" letter-spacing="2.7" text-anchor="middle" fill="'+paper+'"><textPath href="#lower" startOffset="50%">F/V NELL ARLOW</textPath></text>'+
   dot(154,175,5,paper)+dot(386,175,5,paper));
 const sheet=svg(600,840,
   rect(0,0,600,840,paper)+logo(28,26,36)+mono(572,50,15,'WEEKLY CHART   /   °C',ink,'end')+
   path('M28 84H572',ink,2)+title(26,150,65,'Ternwick Harbour')+title(26,206,52,'Sea temperature',sound)+
   mono(28,245,17,'Week ending Friday 11 December 2026')+place(28,268,544,368,printedChart(544,368,68,1))+
   ['The inner basin warms to 11.4 °C.','Water off the east pier cools to 10.8 °C.','No readings yet beyond the breakwater.'].map((t,i)=>
   path('M28 '+(657+i*50)+'H572')+mono(28,688+i*50,15,'0'+(i+1),sound)+type(78,690+i*50,22,t)).join('')+path('M28 807H572',ink,2));
 const card=svg(580,352,rect(0,0,580,352,ink)+logo(24,24,32,paper)+mono(556,46,15,'10 December 2026',paper,'end')+
   path('M24 76H556',shoal)+title(24,126,40,'Where your readings went',paper)+title(24,174,40,'F/V Nell Arlow',shoal)+
   place(0,198,580,77,engraving(580,77,5,14,shoal,ink,1))+
   rect(24,198,220,77,paper)+num(111,255,76,'11.4',pink)+mono(181,244,24,'°C')+
   type(24,319,21,'Ternwick Harbour forecast',paper)+mono(556,318,15,'11 December 2026',paper,'end'));
 const cite=svg(580,352,rect(0,0,580,352,paper)+logo(24,24,32)+mono(556,46,15,'OPEN LICENCE',ink,'end')+path('M24 76H556')+
  title(24,130,39,'Cite the name on the reading.')+type(24,183,24,'F/V Nell Arlow, sea temperature, 11.4 °C,')+
  type(24,216,24,'Ternwick Harbour, 10 December 2026, Fathom.')+
  place(0,244,580,108,engraving(580,108,17,18,sound,paper))+rect(457,252,76,76,paper,pink,1.7)+num(495,302,40,'11.4',pink));
 const banner=svg(1320,369,rect(0,0,1320,369,shoal)+place(0,0,1320,369,engraving(1320,369,26,26,sound,shoal,1.5))+
   rect(20,20,1280,329,'none',ink,1)+rect(61,50,1198,269,ink)+num(341,259,292,'11.4',paper)+mono(573,164,76,'°C',shoal)+
   path('M710 77V292',shoal)+logo(756,88,78,paper)+title(756,229,43,'Ternwick Harbour',paper)+
   mono(758,274,21,'10 DECEMBER 2026  /  F/V NELL ARLOW',shoal)+
   [20,330,660,990,1300].map(x=>[20,349].map(y=>dot(x,y,10,ink,paper,3)).join('')).join(''));
 const bagPath='M82 276H518L512 772Q512 792 492 792H108Q88 792 88 772Z';
 const handle='M187 313V172C187 8 413 8 413 172V313';
 const tote=svg(600,840,path(handle,ink,39)+path(handle,paper,36)+path(handle,sound,28,'none','stroke-dasharray="1 3" opacity=".3"')+
   path(bagPath,ink,1.5,paper)+path('M88 290H512M88 308H512M98 777H500',sound,1,'none','stroke-dasharray="4 3"')+
   [169,395].map(x=>rect(x,275,36,50,paper,sound,1)+path(`M${x} 275l36 50m0-50-36 50`,sound)).join('')+
   clip('bag',path(bagPath),place(83,373,435,303,gridArt())+
   path('M82 612 C180 610 92 495 230 522S330 654 409 548S459 438 518 453',sound,3)+
   num(178,543,38,'11.4',ink,paper)+num(453,504,38,'11.4',ink,paper)+
   rect(228,449,144,144,paper,pink,2)+num(293,549,83,'11.4',pink)+mono(346,493,18,'°C',pink)+logo(133,672,72)));
 function gridArt(){return svg(435,303,grid(435,303,72))}
 const pieces=[['Gear decal',decal],['Boat sticker',sticker],['Crew patch',patch],['Harbour sheet',sheet],['Reading card',card],['Citation card',cite],['Dock banner',banner],['Tote',tote]];
 $('#pieces').innerHTML=pieces.map(([name,art],i)=>`<figure class="piece p${i}"><div class="proof"><div data-print>${art}</div></div><figcaption>${name}</figcaption></figure>`).join('');
}
printRun();

function product(){
 const names=['Log a reading','Choose the position','Shared chart','Your readings'];
 const heading=i=>`<div class="brandrow">${signature}<span class="readout">0${i+1} / 04</span></div><h3>${names[i]}</h3>`;
 const next=(to,t)=>`<button class="advance" data-screen="${to}">${t}<span>→</span></button>`;
 const opts=(id,first,second)=>`<div class="switch" id="${id}"><button aria-pressed="true">${first}</button><button aria-pressed="false">${second}</button></div>`;
 const radio=(set,name,help,checked)=>`<label><input type="radio" name="${set}" ${checked?'checked':''}><span>${name}</span><small class="readout">${help}</small></label>`;
 const readout='<span data-degree>11.4</span> °C';
 const credit='<span data-credit>F/V Nell Arlow</span>';
 const map=(height,unit,variant)=>printedChart(306,height,unit,variant);
 const screens=[
   heading(0)+`<div>Sea temperature</div>${opts('sensor','Hull sensor','Enter by hand')}
   <div class="big-reading"><input type="number" aria-label="Sea temperature in degrees Celsius" value="11.4" min="-2" max="40" step=".1" readonly> °C</div>
   <div class="credit">Credit as</div>${radio('name','F/V Nell Arlow','',true)}${radio('name','Anonymous','')}${next(1,'Continue')}`,
   heading(1)+`<div class="position-map">${map(245,61.2,2)}<b></b></div>
   ${radio('precision','Cell centre','Default',true)}<div class="sub readout">5 nautical miles</div>${radio('precision','Exact spot','')}${next(2,'Share reading')}`,
   heading(2)+`<div class="bigmap">${map(267,61.2,3)}</div>
   <div class="place">Ternwick Harbour</div><div class="data">Your reading <strong>${readout}</strong></div>
   <div class="data">Observer ${credit}</div>${next(3,'Your readings')}`,
   heading(3)+`<div class="ticket"><div class="readout">10 December 2026</div><div>${credit}</div><div class="value">${readout}</div>
   ${engraving(306,90,11,18,shoal,ink)}</div><div class="credit">Cited in</div>
   <div class="place">Ternwick Harbour forecast</div><div class="readout">11 December 2026</div>${next('forecast','View forecast')}`
 ];
 const row=$('#phones');
 row.innerHTML=screens.map((s,i)=>`<div class="phone"><div class="screen" data-screen-art>${s}</div></div>`).join('');
 const laptop=$('#laptop');
 laptop.innerHTML=`<div class="computer"><div class="display" data-screen-art>
  <div class="brandrow">${signature}<span>Shared chart</span><span>Open API</span><span class="readout">10 December 2026</span></div>
  <div class="desktopmap">${printedChart(806,564,80.6,4)}
  <aside><div class="readout">SEA TEMPERATURE</div><h3>Ternwick Harbour</h3><div class="value">${readout}</div>
  <div class="data">Observer ${credit}</div><div class="data">Position <span data-precision>Cell centre</span></div>
  <div class="data">Source <span data-source>Hull sensor</span></div>
  <div class="key readout"><span>Equal temperature</span><span>No readings yet</span></div>
  <div class="cite">Cite the name on the reading.</div></aside></div>
  </div></div><div class="base"></div>`;
 const zoom=document.createElement('button');
 zoom.className='enlarge mono';zoom.textContent='Enlarge chart +';
 const detail=document.createElement('dialog');
 detail.className='detail';
 detail.innerHTML='<button aria-label="Close chart">×</button><div class="detail-chart"></div>';
 document.body.append(detail);laptop.after(zoom);
 zoom.onclick=()=>{
    const clone=$('.desktopmap').cloneNode(true);
    const id=clone.querySelector('clipPath').id;
    $('.detail-chart').innerHTML=clone.outerHTML.replaceAll(id,'enlargedChart');
    detail.showModal();
 };
 detail.firstElementChild.onclick=()=>detail.close();
 const nav=$('.phone-nav');
 let current=0;
 function show(i){
   current=(i+4)%4;
   const phone=row.children[current];
   row.scrollLeft=phone.offsetLeft-(row.clientWidth-phone.clientWidth)/2;
   nav.querySelector('span').textContent=names[current];
 }
 row.addEventListener('scroll',()=>{
   const center=row.scrollLeft+row.clientWidth/2;
   for(let i=0;i<4;i++){
     const el=row.children[i];
     if(Math.abs(el.offsetLeft+el.clientWidth/2-center)<el.clientWidth*.5){
       current=i;nav.querySelector('span').textContent=names[current];
     }
   }
 });
 nav.firstElementChild.onclick=()=>show(current-1);
 nav.lastElementChild.onclick=()=>show(current+1);
 const value=$('.big-reading input');
 function update(){
   const set=(selector,val)=>document.querySelectorAll(selector).forEach(el=>el.textContent=val);
   const exact=!$('[name=precision]').checked;
   const temp=value.valueAsNumber;
   if(Number.isFinite(temp)&&value.validity.valid){
     set('[data-degree],.product svg text[fill="'+pink+'"]',temp.toFixed(1));
   }
   set('[data-credit]',$('[name=name]').checked?'F/V Nell Arlow':'Anonymous');
   set('[data-precision]',exact?'Exact spot':'Cell centre');
   set('[data-source]',value.readOnly?'Hull sensor':'By hand');
   $('.position-map').classList.toggle('exact',exact);
   for(const el of document.querySelectorAll('.bigmap svg rect[stroke="'+pink+'"],.desktopmap svg rect[stroke="'+pink+'"]')){
     el.setAttribute('stroke-opacity',exact?'0':'1');
     el.nextElementSibling.setAttribute('transform',exact?'translate(-13 -12)':'');
   }
 }
 row.oninput=update;
 value.required=true;
 $('#sensor').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
   for(const el of btn.parentElement.children)el.setAttribute('aria-pressed',el===btn);
   value.readOnly=!i;
   if(i){value.focus();value.select()}else value.value='11.4';
   update();
 });
 const forecast=document.createElement('dialog');
 forecast.innerHTML=`<button aria-label="Close forecast">×</button><span class="mono">11 December 2026</span><h2>Ternwick Harbour forecast</h2><p>The inner basin warms to 11.4 °C. Water off the east pier cools to 10.8 °C.</p><p class="mono">Cited reading · <span data-credit>F/V Nell Arlow</span> · <span data-degree>11.4</span> °C · 10 December 2026</p>`;
 document.body.append(forecast);forecast.firstElementChild.onclick=()=>forecast.close();
 row.querySelectorAll('[data-screen]').forEach(btn=>btn.onclick=()=>{
   if(!value.reportValidity()){show(0);return}
   const target=btn.dataset.screen;
   if(target==='forecast')forecast.showModal();
   else {
     show(+target);
     const dest=row.children[+target].querySelector('input,button');
     dest.focus({preventScroll:true});
   }
 });
}
product();


function social(){
 const photo=(n,alt)=>`<img src="img/wild-${n}.webp" alt="${alt}">`;
 const user=`<div class="user"><span class="avatar">${avatar}</span>fathomchart</div>`;
 const cover=`<div class="cover">${signature}${printedChart(360,289,60,7)}</div>`;
 const launch=`<div class="post">${user}${cover}<div class="postcopy"><b>fathomchart</b> The Fathom chart is open. Add a sea temperature from your boat or the shore. Your reading appears at the centre of a cell so your spot stays private. #Fathom</div></div>`;
 const profile=`<div class="profile"><div class="handle">@fathomchart</div><div class="bio"><span class="avatar">${avatar}</span><div><b>Fathom</b><br>An open chart of sea temperatures. Share a reading from the gear you already use.</div></div>
 <div class="feed">${cover}${photo('deck','On deck')}${photo('oyster','Oyster farmer')}<div class="sample temp">11.4</div>${photo('harbour','On the quay')}${photo('lab','A school lab')}</div></div>`;
 const slides=[
  ['What’s the water temperature off your bow?',photo('deck','A reading on deck')],
  ['Use your hull sensor or type in a reading.',photo('trap','A sensor on a trap')],
  ['Give the boat credit or choose Anonymous.',svg(360,245,rect(0,0,360,245,ink)+place(0,0,360,245,engraving(360,245,3,25,shoal,ink))+rect(61,41,238,163,ink,shoal)+num(180,141,110,'11.4',paper)+mono(180,181,17,'F/V Nell Arlow',paper,'middle'))],
  ['Your reading lands at the cell centre by default.',printedChart(360,245,72,5)],
  ['See which forecasts cite your reading.',photo('harbour','The weekly chart')]
 ];
 const controls=(label,count)=>`<div class="slide-nav"><button aria-label="Previous ${label}">←</button><span class="readout" aria-live="polite">01 / 0${count}</span><button aria-label="Next ${label}">→</button></div>`;
 const carousel=`<div class="carousel">${slides.map(([line,art],i)=>`<div class="slide" ${i?'hidden':''}><div class="slide-text">${signature}<p>${line}</p></div>${art}</div>`).join('')}${controls('slide',5)}</div>`;
 const story=`<div class="story"><div class="slide">${user}<p>What does your thermometer say this morning?</p>${photo('oyster','A thermometer in the oyster beds')}</div>
 <div class="slide" hidden>${user}<p>Add your reading to the shared chart.</p>${printedChart(360,390,72,6)}<a href="#sea">Share a reading ↗</a></div>${controls('story frame',2)}</div>`;
 $('#kit').innerHTML=[['Instagram profile',profile],['Launch post',launch],['Carousel',carousel],['Story',story]].map(([name,art])=>`<figure><div class="social-proof">${art}</div><figcaption>${name}</figcaption></figure>`).join('');
 for(const el of document.querySelectorAll('.slide-nav')){
   const set=el.parentElement.querySelectorAll('.slide');let index=0;
   const go=n=>{
     index=(index+n+set.length)%set.length;
     set.forEach((s,i)=>s.hidden=index!==i);
     el.querySelector('span').textContent='0'+(index+1)+' / 0'+set.length;
   };
   el.firstElementChild.onclick=()=>go(-1);
   el.lastElementChild.onclick=()=>go(1);
   let x;
   el.parentElement.onpointerdown=e=>x=e.clientX;
   el.parentElement.onpointerup=e=>{if(Math.abs(x-e.clientX)>35)go(x>e.clientX?1:-1)};
 }
}
social();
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
