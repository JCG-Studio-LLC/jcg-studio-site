;(()=>{
const room=$('#room'), buttons=[...document.querySelectorAll('.toggle button')]
let on=true,mobile,canvas,ctx,W,H,left,top,w,h,raf,ac,pulses=[]
function plant(){
 let seed=18
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function twig(x,y,len,ang,level){
  const u=x+len*Math.sin(ang),v=y-len*Math.cos(ang)
  let out=path(`M${x} ${y}Q${(x+u)/2+rand()*7-3} ${(y+v)/2} ${u} ${v}`,.55+level*.38)
  if(level){
   for(let i=-1;i<=1;i++)out+=twig(u,v,len*(.53+rand()*.29),ang+i*(.28+rand()*.56),level-1)
  }else{
   for(let i=-1;i<=1;i++)out+=g(`translate(${u} ${v}) rotate(${ang*57+i*50+rand()*35-18}) scale(${.55+rand()*.7})`,path('M0 0Q-6 -9 0 -18Q6 -9 0 0Z',.75,rand()<.19?ink:paper)+path('M0 0V-12',.5))
  }
  return out
 }
 return twig(0,-40,63,.05,4)+twig(0,-65,47,-.56,3)+path('M-35 -54H35L29 -3Q28 0 24 0H-24Q-28 0-29 -3Z',1.65,paper)+rect(-36,-55,72,5,paper,1.5)+path('M-29 -49L-24 -4M-26 -49L-21 -4M-23 -49L-18 -4',.6)
}
const chair=path('M-27 -58L-38 -1H-34L-21 -58M26 -58L33 -1H37L32 -58',1.4,ink)+
 path('M-27 -59L-47 -111Q-50 -118-44 -119Q-41 -120-39 -115L-17 -60H27Q34 -60 35 -53L42 -1H38L29 -51H-21L-28 -1H-32L-26 -54',1.6,paper)+
 path('M-52 -117Q-55 -124 -48 -126Q-42 -128 -39 -121L-28 -90Q-27 -86 -32 -84Q-37 -82 -39 -87Z',1.3,ink)+
 path('M-24 -56Q-29 -65-20 -67Q1 -70 29 -67Q37 -66 36 -57Q2 -54 -24 -56Z',1.4,ink)+
 path('M-34 -88H6Q12 -88 12 -82V-59H9V-81Q9 -85 5 -85H-33Z',1.4,paper)
function lamp(x,len){
 return at(x,0,1,path('M0 0V'+len,1.4)+rect(-8,0,16,4,ink)+at(0,len,1,rect(-5,-8,10,13,ink)+path('M-48 28C-40 22 -26 18 -16 7Q0 -11 16 7C26 18 40 22 48 28Z',1.4,ink)+path('M-47 29Q0 32 47 29M-9 31Q0 44 9 31',1.2)))
}
function table(x,width){
 const l=width/2
 return at(x,h,1,rect(-l,-96,width,7,paper,1.7)+rect(9-l,-89,width-18,4,ink)+
 [-1,1].map(side=>g(`scale(${side} 1)`,path(`M${l-23} -85l-7 84h-6l4-84Z`,1.6,paper)+at(-l-27,0,1,chair))).join('')+
 at(0,-96,1,path('M-9 0Q-18 -12-6 -21V-32H6V-21Q18 -12 9 0Z',1.2,paper)+
 path('M0 -31q0-24 -17-37M2 -32q1-18 16-21M-7 -55l2-10M0 -43l-15-5M9 -47l2-14',1.2)+dot(-17,-68,3.5)+dot(18,-53,3)+dot(-15,-48,2.6)+dot(11,-61,2.8)+
 [-1,1].map(side=>g(`scale(${side} 1)`,path(`M${l-27} -1v-8q-12 -2-7 -19h14q5 17-7 19M${l-32} -1h10M${l-35} -20h16`,1.1)+rect(l-60,-4,22,3,paper,1))).join('')))
}
function scene(){
 mobile=innerWidth<760
 W=mobile?414:1440;H=mobile?386:472;left=mobile?31:95;top=mobile?52:60;h=mobile?290:357
 const edge=mobile?W-40:W-100,scale=h/((mobile?22:24)*40),total=55*scale
 w=edge-left-(on?total:0)
 const x=(edge-left-total)*(mobile?.50:.54)
 let bg=rect(-left,-23,W,23,'url(#hatch)',1.4)+rect(-left,h,W,27,'url(#hatch)',1.4)+
 rect(-left,h-5,w+left,5,paper,1)+path(`M${-left} -1H${W-left}M${-left} ${h}H${W-left}`,2)+
 rect(-10,0,10,h,paper,1.6)+rect(-7,0,4,h,'none',.8)+rect(-13,0,16,14,ink)+rect(-13,h-15,16,15,ink)+
 at(-9,h*.36,1,path('M0 9L8 1M0 15L8 7M0 21L8 13',.9))+
 rect(edge-left,0,W-edge,h,'url(#hatch)',1.7)
 if(on)bg+=g(`translate(${w} ${h}) rotate(-90) scale(${scale})`, cut(mobile?22:24,25,{wall:0,sw:2.9,posts:[1,6,11,16,21],grain:false,fill:chalk}))
 const decor=mobile?lamp(x,68)+table(x,135):at(156,h,1.03,plant())+
 lamp(x-135,121)+lamp(x+135,121)+table(x,503)+[-1,1].map(side=>at(x+side*105,h-2,1,
 path('M-31 1L-25 -59H-21L-27 1ZM31 1L25 -59H21L27 1Z',1.6,paper)+rect(-32,-113,4,58,ink)+rect(28,-113,4,58,ink)+rect(-38,-66,76,10,ink,1,'rx="4"')+
 path('M-37 -115Q-36 -124-30 -125Q0 -128 30 -125Q36 -124 37 -115L35 -95Q34 -89 26 -89H-26Q-34 -89-35 -95Z',1.4,ink))).join('')
 const label=mobile?11:14
 bg+=at(0,-32,1,txt(0,0,'Glass',label)+path('M-5 43V-5H-1',1)+dot(-5,43,2)+txt(w-10,0,on?'Baffle':'Concrete',label,'end')+
 path(`M${w-6} -5H${w+(on?25*scale:6)}V46`,1)+dot(w+(on?25*scale:6),46,2))
 if(!mobile)bg+=vertical(-45,h,h,'2700',31,13,1)+path(`M-11 0H${w}M-11 ${h-5}H${w}`,1.6)
 room.innerHTML=svg(W,H,at(left,top,1,bg+decor))+'<canvas aria-hidden="true"></canvas>'
 canvas=room.lastChild;ctx=canvas.getContext('2d')
 const ratio=room.clientWidth/W*Math.min(devicePixelRatio,2)
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio)
 ctx.scale(ratio,ratio);ctx.translate(left,top)
 pulses=[];cancelAnimationFrame(raf)
}
function render(now){
 ctx.clearRect(-left,-top,W,H)
 let glow=0
 pulses=pulses.filter(p=>now-p.start<(on?2850:6800))
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
 for(const p of pulses){
  const t=Math.max(0,now-p.start),r=t*(mobile?.275:.54)
  const age=t/(on?2850:6800)
  if(on&&r>w-p.x)glow=Math.max(glow,Math.exp(-(r-w+p.x)/(mobile?85:200)))
  ctx.strokeStyle='#252525';ctx.lineWidth=mobile?1:1.35
  const nx=on?0:Math.ceil(r/(2*w)),ny=Math.ceil(r/(2*h))
  for(let i=-nx;i<=nx;i++)for(let j=-ny;j<=ny;j++){
   for(const x of [2*w*i+p.x,2*w*i-p.x])for(const y of [2*h*j+p.y,2*h*j-p.y]){
    const near=Math.hypot(Math.max(0,-x,x-w),Math.max(0,-y,y-h)),far=Math.hypot(Math.max(w-x,x),Math.max(h-y,y))
    for(let k=0;k<3;k++){
     const radius=r-k*(mobile?10:20)
     if(radius<near||radius>far)continue
     ctx.globalAlpha=(1-age)**1.3*[.94,.57,.29][k]
     ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke()
    }
   }
  }
 }
 ctx.restore()
 if(glow>.004){
  ctx.save();ctx.globalAlpha=glow;ctx.fillStyle=ctx.shadowColor=core
  ctx.shadowBlur=22;ctx.fillRect(w+21*h/(mobile?880:960),0,9*h/(mobile?880:960),h);ctx.fillRect(w+21*h/(mobile?880:960),0,9*h/(mobile?880:960),h);ctx.restore()
 }
 if(pulses.length)raf=requestAnimationFrame(render)
}
function sound(){
 if(!window.AudioContext)return
 ac??=new AudioContext();ac.resume()
 const sr=ac.sampleRate,buf=ac.createBuffer(1,sr*(on?.42:1.55),sr),data=buf.getChannelData(0)
 for(let i=0;i<data.length;i++){
  const t=i/sr
  const attack=Math.exp(-t*120)+.52*Math.exp(-Math.abs(t-.009)*370)+.38*Math.exp(-Math.abs(t-.017)*390)
  data[i]=(Math.random()-.5)*.68*(attack+.22*Math.exp(-t*(on?18:4)))
 }
 const source=ac.createBufferSource(),filter=ac.createBiquadFilter()
 filter.type='bandpass';filter.frequency.value=1420;filter.Q.value=.62
 source.buffer=buf;source.connect(filter);filter.connect(ac.destination);source.start()
}
function clap(e,auto=false){
 const b=room.getBoundingClientRect(),manual=e?.detail&&e.currentTarget===room
 const x=manual?(e.clientX-b.left)*W/b.width-left:w*.39,y=manual?(e.clientY-b.top)*H/b.height-top:h*.43
 pulses.push({x:Math.max(.1,Math.min(x,w-.1)),y:Math.max(.1,Math.min(y,h-.1)),start:performance.now()})
 if(pulses.length>3)pulses.shift()
 cancelAnimationFrame(raf);raf=requestAnimationFrame(render)
 if(!auto)sound()
}
room.onclick=$('#clap').onclick=clap
buttons.forEach((btn,i)=>btn.onclick=()=>{
 on=!!i;buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn));scene();clap()
})
scene()
let width=innerWidth
addEventListener('resize',()=>{if(width!==innerWidth){width=innerWidth;scene()}})
requestAnimationFrame(()=>clap(null,true))
})()
