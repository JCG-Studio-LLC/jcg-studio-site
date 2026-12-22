(()=>{
const view=document.querySelector('#turn'),surface=document.querySelector('#model');
const pieces=[],N=24;
function loft(rows,s=1){
  let last;
  for(const [y,x,z,rx,rz] of rows){
    const ring=Array.from({length:N},(_,i)=>{
      const a=i*Math.PI*2/N;
      return [x*s+rx*Math.cos(a),y,z+rz*Math.sin(a)];
    });
    if(last)ring.forEach((point,i)=>{
      const j=(i+1)%N;
      pieces.push([last[i],last[j],ring[j],point]);
    });
    last=ring;
  }
}
loft([[0,0,0,.5,.5],[1,0,0,4.6,5.4],[3,0,0,6.6,8.5],[6,0,0,7.5,9.4],[10,0,0,7.7,9.5],[14,0,.5,7.3,9],[18,0,2,6,7.6],[21,0,5,4.4,5],[22,0,7,2.5,3],[22.4,0,8,.3,.3]]);
loft([[9,0,9,.4,.4],[14,0,10.1,1.5,2],[15,0,9,2,1],[16,0,8,1,1]]);
loft([[13,0,0,5,6],[22,0,0,5.6,6.5],[25,0,-.5,7,7],[29,0,-1,15,9],[32,0,-1,20,10],[36,0,0,21,11],[42,0,.5,19,12.4],[48,0,.4,18,12],[55,0,.4,16,10.9],[63,0,.8,15.1,10.7],[68,0,.9,15.8,11.7],[75,0,0,17,12],[82,0,-.7,17.4,12.8],[88,0,-1,17,12.5],[94,0,-1,13,10],[97,0,0,6,5],[98,0,0,1,1]]);
for(const s of [-1,1]){
 loft([[10,7,0,.3,1],[12,7.5,0,1.1,2],[16,7.3,0,.6,1],[17,7,0,.2,.4]],s);
 loft([[29,17,0,1,1],[31,19,0,4.8,5],[35,20,0,6,6.6],[41,21,0,5.9,6],[47,22,-.7,5,5.9],[55,24,-1,4.7,5.1],[60,25,-2,3.8,4.3],[65,26,-1,4.3,4.7],[71,27,0,4.2,4.4],[81,29,2,2.9,3.6],[88,30,4,2.3,2.9],[92,30.5,4,2.5,4.1],[96,30,4,2,4],[103,29,4,1.6,3],[106,28,4,.7,1.3],[106.5,28,4,.2,.3]],s);
 loft([[92,29,7,.8,.5],[97,28,9,1.3,1.1],[100,27,9,.7,.6]],s);
 loft([[78,8,0,5,7],[84,8,-1,9,12],[91,8.4,-1,9.2,12],[100,9.1,0,8.9,10.9],[111,10,.6,7.7,9.2],[120,10.7,1,6,7.8],[128,11,1.5,5,6.3],[132,11,1,5.2,6.1],[137,11.2,-.2,5.1,6],[144,11.6,-1.6,5.9,7.5],[149,12,-2,5.8,7.4],[160,12.6,-1.5,4.3,5.3],[171,13,0,3,4],[175,13,0,3.5,5.3],[178,14,4,4.1,10],[180,15,6,4.8,12.7],[182,15,6,4.8,12.8],[182,15,6,.1,.1]],s);
}
let angle=-22,start;
function render(a){
  angle=(a%360+360)%360;
  view.setAttribute('aria-valuenow',Math.floor(angle));
  const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);
  const visible=[];
  for(const quad of pieces){
    const points=quad.map(([x,y,z])=>[x*c+z*s,y,z*c-x*s]);
    const [[x,y,z],[u,v,w],[p,q,r]]=points;
    const nx=-(w-z)*(q-y), ny=(w-z)*(p-x)-(u-x)*(r-z), nz=(u-x)*(q-y);
    if(nz>=0)continue;
    const brightness=Math.round(139+88*(nx*.56+ny*.44-nz*.7)/Math.hypot(nx,ny,nz));
    visible.push({z:z+r,d:points.map(([x,y])=>x.toFixed(2)+','+y).join(' '),b:brightness});
  }
  surface.innerHTML=visible.sort((a,b)=>a.z-b.z).map(({d,b})=>`<polygon points="${d}" fill="rgb(${b},${b},${b})" stroke="rgb(${b},${b},${b})" stroke-width=".38"/>`).join('');
}
render(angle);
let pending;
view.onpointerdown=e=>{
 if(!e.isPrimary)return;
 view.setPointerCapture(e.pointerId);
 start=[angle,e.clientX];
};
view.onpointermove=e=>{
 if(!start||!view.hasPointerCapture(e.pointerId))return;
 const next=start[0]+(e.clientX-start[1])*290/view.clientWidth;
 cancelAnimationFrame(pending);
 pending=requestAnimationFrame(()=>render(next));
};
view.onlostpointercapture=()=>start=null;
view.onkeydown=e=>{
 const a={ArrowLeft:-15,ArrowRight:15,ArrowUp:15,ArrowDown:-15,Home:-angle,End:359-angle}[e.key];
 if(a!==undefined){e.preventDefault();render(angle+a)}
};
})();
