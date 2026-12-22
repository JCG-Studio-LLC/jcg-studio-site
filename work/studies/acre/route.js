(function(root){
 const n=v=>Math.round(v*10)/10;
 const rect=(l,t,r,b,rx)=>{rx=Math.max(0,Math.min(rx,(r-l)/2,(b-t)/2));return `M${n(l+rx)} ${n(t)}H${n(r-rx)}A${n(rx)} ${n(rx)} 0 0 1 ${n(r)} ${n(t+rx)}V${n(b-rx)}A${n(rx)} ${n(rx)} 0 0 1 ${n(r-rx)} ${n(b)}H${n(l+rx)}A${n(rx)} ${n(rx)} 0 0 1 ${n(l)} ${n(b-rx)}V${n(t+rx)}A${n(rx)} ${n(rx)} 0 0 1 ${n(l+rx)} ${n(t)}Z`};
 function passes(x0,x1,y0,y1,g){
  if(y1<y0||x1-x0<g*2.6)return '';
  const rows=Math.floor((y1-y0)/g)+1,step=rows>1?(y1-y0)/(rows-1):0,r=step/2;
  let d=`M${n(x0+r)} ${n(y0)}`;
  for(let i=0;i<rows;i++){
   const y=y0+i*step,right=i%2===0;
   d+=`H${n(right?x1-r:x0+r)}`;
   if(i<rows-1)d+=`A${n(r)} ${n(r)} 0 0 ${right?1:0} ${n(right?x1-r:x0+r)} ${n(y+step)}`;
  }
  return d;
 }
 root.acreRoute=function(o){
  const vertical=Math.abs(o.angle||0)>45,g=o.gap;
  const W=vertical?o.h:o.w,H=vertical?o.w:o.h;
  const obs=(o.obstacles||[]).map(b=>vertical?{x:b.y,y:b.x,w:b.h,h:b.w,r:b.r}:b);
  const edge=g*.5,inner=g*1.15;
  let laps=rect(edge,edge,W-edge,H-edge,g*1.4),fill='';
  const L=inner,T=inner,R=W-inner,B=H-inner;
  if(obs.length){
   const b=obs[0],lap={l:b.x-g*.55,t:b.y-g*.55,r:b.x+b.w+g*.55,b:b.y+b.h+g*.55};
   laps+=rect(lap.l,lap.t,lap.r,lap.b,(b.r||0)+g*.55);
   const z={l:lap.l-g*.6,t:lap.t-g*.6,r:lap.r+g*.6,b:lap.b+g*.6};
   if(z.t>T+g*.5)fill+=passes(L,R,T,z.t-g*.5,g);
   fill+=passes(L,z.l,Math.max(T,z.t),Math.min(B,z.b),g);
   fill+=passes(z.r,R,Math.max(T,z.t),Math.min(B,z.b),g);
   if(z.b<B-g*.5)fill+=passes(L,R,z.b+g*.5,B,g);
  }else fill=passes(L,R,T,B,g);
  const tf=vertical?' transform="matrix(0 1 1 0 0 0)"':'';
  return `<g${tf}><path class="route-lap" d="${laps}"/><path class="route-fill" d="${fill}"/></g>`;
 };
})(typeof window!=='undefined'?window:globalThis);
