const colors={Marker:"#171413",Grape:"#D39BFD",Punch:"#FE5A76",Mint:"#84EAC6"};
function rand(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
function surface(canvas,w,h,density){
  canvas.width=Math.round(w*density); canvas.height=Math.round(h*density);
  const ctx=canvas.getContext('2d');
  ctx.scale(canvas.width/w,canvas.height/h);
  return ctx;
}
function nib(ctx,kind,color,size,seed=38){
  const rng=rand(seed),wax=kind==='crayon',felt=kind==='marker';
  const tile=document.createElement('canvas'),n=Math.min(192,Math.max(24,Math.ceil(size*3)));
  tile.width=tile.height=n;
  const g=tile.getContext('2d');
  g.fillStyle=colors[color]||color;
  if(wax){
    const sample=g.createImageData(n,n);
    const rgb=parseInt(g.fillStyle.slice(1),16);
    for(let i=0;i<n*n;i++){
      let x=i%n/n-.5,y=Math.floor(i/n)/n-.5,r=Math.hypot(x,y);
      sample.data.set([rgb>>16,rgb>>8&255,rgb&255,rng()<(.33+rng()*.23)*(1-Math.max(0,r-.31)*4.8)?100+rng()*140:0],i*4);
    }
    g.putImageData(sample,0,0);
  }else{
    g.translate(n/2,n/2);g.rotate(felt?-.53:.22);
    for(let i=-n*.43;i<n*.43;i++){
      let d=Math.abs(i/n),height=felt?.48-d*d:.78-d**4;
      g.globalAlpha=felt?.15+rng()*.12:.38+rng()*.52;
      if(!felt&&rng()<.084)g.globalAlpha=.05;
      g.fillRect(i,-n*(height*.5+rng()*(felt?.02:.085)),1,n*height);
    }
  }
  const step=Math.max(.47,size*(wax?.104:felt?.115:.19));
  let prev,carry=0;
  function stamp(x,y){
    let shake=size*(wax?.116:felt?.009:.04);
    const w=size*(.94+.12*rng());
    x+=shake*(rng()-.5);y+=shake*(rng()-.5);
    if(wax){
      ctx.save();ctx.translate(x,y);ctx.rotate(rng()*6.28);
      ctx.drawImage(tile,-w/2,-w/2,w,w);ctx.restore();
      ctx.fillStyle=colors[color]||color;
      for(let j=0;j<5;j++){
        let a=rng()*Math.PI*2,b=w*(.37+rng()*.19),z=.35+rng()*Math.min(1.65,w*.06);
        ctx.fillRect(x+b*Math.cos(a),y+b*Math.sin(a),z,z);
      }
    }else ctx.drawImage(tile,x-size/2,y-size/2,size,size);
  }
  return (x,y)=>{
    if(!prev)stamp(x,y);
    else{
      let dx=x-prev.x,dy=y-prev.y,len=Math.hypot(dx,dy);
      for(let s=step-carry;s<=len;s+=step)stamp(prev.x+dx*s/len,prev.y+dy*s/len);
      carry=(carry+len)%step;
    }
    prev={x,y};
  };
}

(()=>{
const $=s=>document.querySelector(s), canvas=$('#table'), rag=$('#cloth'), hint=$('#instruction');
const initial=hint.textContent,undo=$('#undo'),wipe=$('#wipe');
const colorsList=['Marker','Grape','Punch','Mint'],tools=['crayon','marker','paint'];
const names=['crayon','marker','paint stick'];
let pigments=['Punch','Marker','Mint'],tool=1,slim=false,ctx,w,h,active=null,history=[],animation,draw;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function choose(){
  const cloth=tool<0;
  wipe.setAttribute('aria-pressed',cloth);
  document.querySelectorAll('.colors button').forEach((b,i)=>b.setAttribute('aria-pressed',pigments[tool]===colorsList[i]));
  document.querySelectorAll('.tools button').forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===2*tool+Number(slim));
    b.style.setProperty('--tip',colors[pigments[i>>1]]);
  });
  hint.textContent=cloth?'Drag the cloth to wipe the table.':(slim?'Slim ':'Chunky ')+names[tool]+' · '+pigments[tool];
  canvas.style.cursor=cloth?'grab':'crosshair';
}
function add(cls,label,action){
 const b=document.createElement('button');b.setAttribute('aria-label',label);b.title=label;b.onclick=action;$(cls).append(b);return b;
}
colorsList.forEach(n=>add('.colors',n,()=>{if(tool===-1)tool=1;pigments[tool]=n;choose()}).style.setProperty('--swatch',colors[n]));
tools.forEach((kind,i)=>[false,true].forEach(s=>{
 const b=add('.tools',(s?'Slim ':'Chunky ')+names[i],()=>{tool=i;slim=s;choose()});
 b.innerHTML='<span class="pen '+kind+(s?' slim':'')+'"><i></i><img src="img/'+['star','loops','wave'][i]+'.webp" alt=""></span>';
}));
wipe.onclick=()=>{tool=-1;choose()};choose();hint.textContent=initial;

const spiral=new Image(),mask=document.createElement('canvas');mask.width=259;mask.height=285;
const mg=mask.getContext('2d'),path=document.createElementNS('http://www.w3.org/2000/svg','path');
path.setAttribute('d','M116 116 C141 99 154 143 112 155 C41 174 57 79 123 70 C221 54 211 205 99 213 C-32 224 -21 41 115 19 C278 -17 299 221 107 274');
const len=path.getTotalLength();
function base(f=1){
 ctx.clearRect(0,0,w,h);
 const small=w<740, size=small?Math.min(w*.24,h*.22):Math.min(w*.142,h*.26);
 const x=small?w*.66:w*.834,y=small?h*.64:h*.315;
 mg.clearRect(0,0,259,285);
 mg.globalCompositeOperation='source-over';
 mg.lineCap='round';mg.lineWidth=46;mg.strokeStyle=colors.Marker;
 mg.setLineDash([len*f,len+1]);mg.stroke(new Path2D(path.getAttribute('d')));
 mg.globalCompositeOperation='source-in';mg.drawImage(spiral,0,0);
 ctx.save();ctx.translate(x,y);ctx.rotate(.21);
 ctx.drawImage(f===1?spiral:mask,0,0,size,size*285/259);ctx.restore();
}
function stop(){
 if(animation){cancelAnimationFrame(animation);animation=0;base()}
}
function brush(s){
 if(s.kind!=='wipe')return nib(ctx,s.kind,s.color,s.size);
 let prev;
 return (x,y)=>{
   ctx.save();ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';
   ctx.lineWidth=s.size;ctx.beginPath();ctx.moveTo(prev?.x??x,prev?.y??y);ctx.lineTo(x,y);ctx.stroke();ctx.restore();
   prev={x,y};
 };
}
function replay(){
 stop();base();
 for(const s of history){const fn=brush(s);for(const [x,y] of s.points)fn(x*w,y*h)}
 undo.disabled=!history.length;
}
undo.onclick=()=>{if(!ctx)return;history.pop();replay()};
$('#reset').onclick=()=>{if(!ctx)return;tool=1;slim=false;pigments=['Punch','Marker','Mint'];choose();hint.textContent=initial;history=[];replay()};
function move(e){
 if(e.pointerId!==active)return;
 const r=canvas.getBoundingClientRect(),events=e.getCoalescedEvents?.();
 for(const ev of events?.length?events:[e]){
   const x=ev.clientX-r.left,y=ev.clientY-r.top,s=history.at(-1);
   s.points.push([x/w,y/h]);draw(x,y);
   if(s.kind==='wipe'){rag.hidden=false;rag.style.left=x+'px';rag.style.top=y+'px'}
 }
}
canvas.onpointerdown=e=>{
 if(active!==null||e.button!==0||!ctx)return;
 stop();active=e.pointerId;
 if(canvas.hasPointerCapture(active)||e.isTrusted)canvas.setPointerCapture(active);
 const s={kind:tools[tool]||'wipe',color:pigments[tool],size:tool<0?78:[23,27,45][tool]*(slim?.36:1),points:[]};
 history.push(s);draw=brush(s);undo.disabled=false;move(e);
};
canvas.onpointermove=move;
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===active){active=null;rag.hidden=true}};
spiral.onload=()=>{
 new ResizeObserver(()=>{
  if(w===canvas.clientWidth&&h===canvas.clientHeight)return;
  const intro=!ctx&&!reduced;
  w=canvas.clientWidth;h=canvas.clientHeight;ctx=surface(canvas,w,h,Math.min(devicePixelRatio,2));
  if(!intro){replay();return}
  const start=performance.now();
  function frame(now){let f=Math.min(1,(now-start)/1150);base(f);animation=f<1?requestAnimationFrame(frame):0}
  frame(start);
 }).observe(canvas);
};
spiral.src='img/spiral.webp';
})();
