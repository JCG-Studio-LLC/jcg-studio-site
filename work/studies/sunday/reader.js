const $ = s => document.querySelector(s);
const paper='#F5EACF', blue='#113B85', gold='#C99941', lake='#6089BC', olive='#645C33', ink='#1B1A17';
const logo='<svg viewBox="0 0 320 148" aria-label="Sunday" role="img"><use href="#lockup"/></svg>';
const mark='<svg viewBox="0 0 100 24" aria-hidden="true"><use href="#mark"/></svg>';
$('#land').setAttribute('d',coast);
const stops=voyage.places;
const legs=voyage.route;
const engraving=tides.map((d,i)=>`<path d="${d}" fill="none" stroke="${blue}" opacity="${.36-i*.08}" stroke-width=".48"/>`).join('');
const water=`<rect width="1000" height="593" fill="${lake}" opacity=".5"/><rect width="1000" height="593" fill="url(#waves)"/>${engraving}<use href="#land" fill="${paper}"/><rect width="1000" height="593" fill="url(#graticule)"/>`;
const routes=(size,cl='')=>legs.map(l=>`<polyline class="${cl}" fill="none" stroke="${gold}" stroke-width="${size}" stroke-linejoin="round" ${l.style==='dashed'?'stroke-dasharray="'+size*2.4+' '+size*1.8+'"':''} points="${l.points.join(' ')}"/>`).join('');
function point(x,y,r,ring=false,fill=blue,bg=paper){
 return `<circle cx="${x}" cy="${y}" r="${r}" fill="${ring?bg:fill}" stroke="${fill}" stroke-width="${r*.48}"/>`;
}
const dots=(r,fill=blue,bg=paper,ids=stops.map((_,i)=>i))=>ids.map(i=>{let p=stops[i];return point(p.x,p.y,r,p.mark==='disputed',fill,bg)}).join('');
const chart=$('#chart');
chart.innerHTML=water+'<g>'+routes(2.6,'road')+'</g><g id="pins"></g>';
const stages=[
 [1,0,1],['Cyprus',0,2],[2,0,3],[2,0,3],[4,0,5],[5,0,6],[6,0,6],[5,0,6],[7,1,2],
 ['Adrift',2,0.2],['Adrift',2,1.15],[8,2,2],[8,2,2],[9,3,1],[11,3,3],[14,3,6],[13,3,5],[14,3,6]
];
const extra={Cyprus:[33.1,35.05],Cilicia:[34.75,36.95],Pamphylia:[31,36.92],Lycia:[29.7,36.65],Alexandria:[29.91,31.2],Italy:[14.1,41],Crete:[25,35.2],Lasea:[24.84,34.93],Syrtis:[19,30.7],'Adriatic Sea':[19.3,35.3]};
function place(key){
 if(typeof key==='number')return stops[key];
 const [lon,lat]=extra[key]||[19.5,35.1];
 return {name:key,x:(lon-11)*1000/25.6,y:(42.6-lat)*593/12.2};
}
const names={...Object.fromEntries(stops.map((p,i)=>[p.name,i])),...Object.fromEntries(Object.keys(extra).map(k=>[k,k])),Clauda:7,'The Market of Appius':12,'The Three Taverns':13};
const matchNames=new RegExp('\\b('+Object.keys(names).sort((a,b)=>b.length-a.length).join('|')+')\\b([.,]?)','g');
const groups=[0,6,8,10,11,13];
const references=['27:3–8','27:12–13','27:16–17','27:27','27:44 – 28:1','28:12–16'];
$('#verses').innerHTML=Object.values(verses).map((v,i)=>{
 let group=groups.indexOf(i);
 return (group>=0?`<div class="ref label">Acts ${references[group]}</div>`:'')+`<span class="verse" data-i="${i}">${v.replace(matchNames,(_,name,after)=>'<span class="location"><button>'+name+'</button>'+after+'</span>')}</span> `;
}).join('');
const spans=[...document.querySelectorAll('.verse')];
const lengths=legs.map(({points})=>points.reduce((a,[x,y],i)=>[...a,i?a[i-1]+Math.hypot(x-points[i-1][0],y-points[i-1][1]):0],[]));
const start=lengths.map((_,i)=>lengths.slice(0,i).reduce((s,a)=>s+a.at(-1),0));
const roads=[...chart.querySelectorAll('.road')];
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let state,animation,current=-1,lastTap=null;
const offsets=[[-9,6],[-9,4],[0,-11],[8,-8],[10,4],[5,17],[-9,-7],[-9,12],[-10,4],[10,4],[10,2],[10,4],[10,12],[10,-5],[10,-9]];
function draw([x,y,w,h,dist],key){
 chart.setAttribute('viewBox',[x,y,w,h].join(' '));
 let u=w/chart.clientWidth;
 roads.forEach((el,i)=>{
   let d=clamp(dist-start[i],0,lengths[i].at(-1));
   el.setAttribute('stroke-width',3*u);
   if(i!==2)el.setAttribute('stroke-dasharray',d+' 3000');
   else {
     let pts=legs[i].points, j=d>lengths[i][1]?1:0, f=(d-lengths[i][j])/(lengths[i][j+1]-lengths[i][j]);
     el.setAttribute('points',[...pts.slice(0,j+1),pts[j].map((v,k)=>v+f*(pts[j+1][k]-v))].join(' '));
     el.setAttribute('stroke-dasharray',7*u+' '+5*u);
   }
 });
 const focus=place(key);
 let pins='',labels='',boxes=[];
 if(key===1&&lastTap===null&&w>280){
  const f=Math.min(w*.043,u*17);
  labels+=`<text x="${x+.3*w}" y="${y+.68*h}" text-anchor="middle" letter-spacing=".1em" fill="${blue}" font-size="${f}" font-style="italic">Mediterranean Sea</text>`;
 }
 const px=chart.clientWidth<450?14:18;
 function label(p,dx,dy,active){
   const t=p.name==='Cauda'?'Clauda':p.name;
   let size=px*(active?1.13:1), width=t.length*size*.5, ax=(p.x-x)/u,ay=(p.y-y)/u;
   let tx=ax+dx-width*(dx<0?1:dx===0?.5:0), ty=ay+dy;
   if(active){tx=clamp(tx,6,w/u-width-8);ty=clamp(ty,size+4,h/u-7)}
   let box=[tx-4,ty-size,tx+width+4,ty+7];
   if(!active&&(box[0]<0||box[1]<0||box[2]>w/u||box[3]>h/u||boxes.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1])))return;
   boxes.push(box);
   labels+=`<text x="${x+tx*u}" y="${y+ty*u}" font-size="${size*u}" font-weight="${active?660:480}" font-style="italic" fill="${active?blue:ink}" stroke="${paper}" stroke-width="${3*u}" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
 }
 label(focus,...(offsets[key]||[0,-11]),true);
 stops.forEach((p,i)=>{
   if(i===key||key==='Lasea'&&i===5)return;
   if(p.x<x+5*u||p.x>x+w-5*u||p.y<y+5*u||p.y>y+h-5*u)return;
   if(w>240&&[12,13].includes(i))return;
   pins+=point(p.x,p.y,3*u,p.mark==='disputed');
   label(p,...offsets[i],false);
 });
 if(key!=='Cyprus')label(place('Cyprus'),0,4,false);
 if(w>240&&key!=='Crete')label(place('Crete'),0,-15,false);
 if(typeof key==='number'||['Alexandria','Lasea'].includes(key)){
   let open=focus.mark==='disputed'||key==='Lasea';
   pins+=`<circle cx="${focus.x}" cy="${focus.y}" r="${6*u}" fill="${open?paper:blue}" stroke="${gold}" stroke-width="${2.8*u}"/>`;
 }
 $('#pins').innerHTML=pins+labels;
}
function select(i,key=stages[i][0],tap=false){
 current=i;
 const [_,leg,v]=stages[i], a=lengths[leg], k=Math.floor(v);
 let d=start[leg]+a[k]+(v-k)*((a[k+1]||0)-a[k]);
 if(tap&&typeof key==='number'&&key!==6){
   const index=legs.findIndex(l=>l.points.some(pt=>pt[0]===stops[key].x&&pt[1]===stops[key].y));
   if(index>=0)d=start[index]+lengths[index][legs[index].points.findIndex(pt=>pt[0]===stops[key].x&&pt[1]===stops[key].y)];
 }
 const p=place(key),ratio=chart.clientHeight/chart.clientWidth;
 let w=Math.min(960,585/ratio,(key==='Adrift'?515:key===1?334:[5,6,7,'Lasea','Crete'].includes(key)?176:key>=12?140:285)*(tap?.75:1)),h=w*ratio;
 if(ratio<.65&&key===1&&!tap){w=Math.min(620,201/ratio);h=w*ratio}
 const goal=[clamp(p.x-w*.5,0,1000-w),clamp((key===1&&!tap?417:p.y)-h*.5,0,593-h),w,h,d];
 $('#chapter').textContent='Acts '+Object.keys(verses)[i];
 $('#where').textContent=key===7?'Clauda':key===8?'Malta · disputed bay':key===6?'Phoenix · unreached':p.name;
 const previous=state||goal,begin=performance.now();
 cancelAnimationFrame(animation);
 function frame(t){
  const f=motion.matches?1:clamp((t-begin)/620,0,1);
  state=goal.map((n,j)=>previous[j]+(n-previous[j])*f*f*(3-2*f));
  draw(state,key);
  if(f<1)animation=requestAnimationFrame(frame);
 }
 frame(begin);
}
$('#verses').onclick=e=>{
 if(e.target.tagName!=='BUTTON')return;
 const i=+e.target.closest('.verse').dataset.i;
 lastTap=scrollY;
 select(i,names[e.target.textContent],true);
};
function follow(){
 if(lastTap!==null&&Math.abs(scrollY-lastTap)<55)return;
 lastTap=null;
 const dock=$('#margin').getBoundingClientRect();
 const line=innerWidth<800?Math.max(dock.bottom+35,innerHeight*.51):innerHeight*.46;
 let i=spans.findLastIndex(el=>el.getBoundingClientRect().top<line);
 if(i<0)i=0;
 if(i!==current)select(i);
}
addEventListener('scroll',follow,{passive:true});
new ResizeObserver(()=>{state=null;current=-1;lastTap=null;follow()}).observe(chart);
document.fonts.ready.then(follow);
