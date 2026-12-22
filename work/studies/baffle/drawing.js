const $=selector=>document.querySelector(selector)
const ink='currentColor', paper='#F9F8F3',chalk='#ECEBE6',oak='#B8844F',felt='#B5B4AC',core='#FF5123'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const svg=(w,h,body,title='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" fill="none" stroke="currentColor" stroke-width="1" ${title?'role="img" aria-label="'+title+'"':'aria-hidden="true"'}>${body}</svg>`
const g=(transform,body,attrs='')=>`<g transform="${transform}" ${attrs}>${body}</g>`
const at=(x,y,s,body,attrs='')=>g(`translate(${x} ${y}) scale(${s})`,body,attrs)
const rect=(x,y,w,h,f='none',sw=1,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke-width="${sw}" ${attrs}/>`
const path=(d,sw=1,f='none',attrs='')=>`<path d="${d}" stroke-width="${sw}" fill="${f}" ${attrs}/>`
const dot=(x,y,r=2,f=ink,sw=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke-width="${sw}"/>`
const txt=(x,y,t,size=12,anchor='start',bold=false)=>`<text x="${x}" y="${y}" font-family="${bold?'Archivo':'Departure'},sans-serif" style="${bold?'font-weight:650;font-variation-settings:&quot;wdth&quot; 125;letter-spacing:-.052em':'letter-spacing:0'}" font-size="${size}" text-anchor="${anchor}" fill="currentColor" stroke="none">${t}</text>`
const logo=(x,y,w,mark=false)=>at(x,y,w/(mark?90:422),`<use href="#${mark?'mark':'logo'}" stroke="none"/>`)
const word=svg(422,70,logo(0,0,422),'Baffle')
const mark=svg(90,43,logo(0,0,90,true),'Baffle section mark')
const leader=(x,y,end,base,t,size=12)=>dot(x,y,size/7)+path(`M${x} ${y}L${end-14} ${base}H${end}`,size/16)+txt(end+6,base+size*.33,t,size)
function dim(x,y,length,label,offset=0,size=5,sw=.38){
 return path(`M${x-4} ${y}h${length+8}`+[x,x+length].map(k=>`M${k} ${y+offset}V${y+(offset>0?-4:4)}M${k-2} ${y+2}l4-4`).join(''),sw)+txt(x+length/2,y-size*.54,label,size,'middle')
}
const vertical=(x,y,length,...args)=>g(`translate(${x} ${y}) rotate(-90)`,dim(0,0,length,...args))
function slat(i=0,fill='none',sw=.48,grain=true){
 let lines=''
 if(grain){
  const d=(i*7)%12
  for(let j=0;j<6;j++)lines+=path(`M${1+j*3.1} 20.5Q${8+j*4-d/3} ${18-j} ${9+j*3.3} .5`,sw*.36)
 }
 return rect(0,0,27,21,fill,sw)+g(i%2?'translate(27 0) scale(-1 1)':'',lines,'opacity=".58"')
}
function fixing(x,y,length=28,sw=.4){
 return at(x,y,1,path(`M-4 0H4L1.25 3.8V${length-4}L0 ${length}L-1.25 ${length-4}V3.8Z`,sw,paper)+path('M-1 0v1h2v-1'+repeat(Math.max(1,(length-8)/2),i=>`M-1.8 ${4.5+2*i}l3.6 1.2`),sw))
}
const batten=(x,y,depth,sw=.45)=>at(x-15,y,1,rect(0,0,30,depth,'none',sw)+path(`M0 0l30 ${depth}M30 0L0 ${depth}`,sw*.6))
function cut(n,depth=25,{wall=24,sw=.48,fill='none',posts=[1,n-1],grain=true,screws=true}={}){
 const w=40*n
 return rect(0,30+depth,w,wall,sw>=.45?'url(#hatch)':'url(#fine)',sw)+
 (depth?[...new Set(posts)].map(i=>batten(i*40,30,depth,sw)).join(''):'')+
 rect(0,21,w,9,core,0)+repeat(n,i=>at(6.5+i*40,0,1,slat(i,fill,sw,grain)))+
 (screws?[...new Set(posts)].map(i=>fixing(i*40,21,depth?Math.min(depth+5,35):24,sw)).join(''):'')
}
function scales(n=4,depth=25){
 return dim(6.5,-10,27,'27',9)+dim(33.5,-10,13,'13',9)+vertical(40*n+10,21,21,'21',-9)+vertical(40*n+10,30,9,'9',-9,4)+
 (depth?vertical(40*n+10,30+depth,depth,depth,-9):'')
}
function portraitDims(n,depth){
 return dim(6.5,-10,27,'27',9)+dim(33.5,-10,13,'13',9)+
 g('translate('+40*n+' 0) rotate(90)',dim(0,-10,21,'21',10)+dim(21,-10,9,'9',10,4)+dim(30,-10,depth,depth,10))
}
$('#detail').innerHTML=svg(430,630,txt(25,38,'A—A   /   Wall section',13)+txt(405,38,'mm',13,'end')+
 g('translate(45 515) rotate(-90) scale(2.1)',cut(5)+portraitDims(5,25))+
 leader(80,151,239,120,'Solid oak  21')+leader(98,233,239,210,'Felt core   9')+
 leader(130,314,239,300,'Air gap    25')+leader(130,424,239,390,'Batten     25')+
 leader(188,495,239,480,'Concrete wall')+path('M25 565H405')+logo(25,588,118)+txt(405,605,'BFL / W–25',13,'end'),'Wall section with 25 mm air gap')
const layers=[
 ['Solid oak','Screws hold each slat to the felt without glue.'],
 ['Felt core','The felt absorbs sound that passes between the slats.'],
 ['Timber battens','Panel screws pass through the felt into the battens.'],
 ['Air gap','The battens hold the felt 25 mm off the wall.'],
 ['Concrete wall','The battens screw directly to the concrete.']
]
const key=$('#key'),pull=$('#pull'),assembly=$('#assembly')
key.innerHTML=layers.map(([name,line],i)=>`<li><span class="mono">0${i+1}</span><b>${name}</b><p>${line}</p></li>`).join('')
function drawPanel(){
 const f=+pull.value/100
 const y=96-64*f,back=151+61*f,b=117+12*f,fc=117-26*f,air=b+9+34*f
 const tags=(i,x,a,x2,y2)=>path(`M${x} ${a}V${(a+y2)/2}L${x2} ${y2}`,.55)+dot(x,a,1)+txt(x2,y2+(a>y2?-5:10),'0'+i,8,'middle')
 assembly.innerHTML=svg(298,270,
  at(29,0,1,rect(0,back,240,24,'url(#hatch)',.7)+
   [40,200].map(x=>batten(x,b+9,25,.7)+fixing(x+8,b+9,40,.5)).join('')+
   rect(0,fc,240,9,core,0)+repeat(6,i=>at(i*40+6.5,y,1,slat(i,'none',.7))+
   g(`translate(${20+i*40} ${fc+9}) rotate(180)`,fixing(0,0,20)))+
   [40,200].map(x=>fixing(x,fc,30,.6)).join('')+
   vertical(-11,y+21,21,21,10,6)+vertical(-11,fc+9,9,9,10,5)+vertical(253,air+25,25,25,-12,6)+
   tags(1,20,y+7,20,13)+tags(2,80,fc+4,80,13)+tags(3,31,b+23,32,251)+tags(4,120,air+12.5,120,251)+tags(5,191,back+12,203,251)+
   path('M115 '+air+'h10m-5 0v25m-5 0h10',.6)+(f?path('M0 '+air+'h240m0 25H0',.32,'none','stroke-dasharray="3 2"'):'')+
   (f>0?path([40,200].map(x=>`M${x} ${fc+30}V${b+32}M${x+8} ${b+49}V${back+16}`).join(''),.4,'none','stroke-dasharray="2 2"'):'')),'Panel in section, from oak face to concrete')
 pull.setAttribute('aria-valuetext',!f?'Assembled':f===1?'Fully separated':'Partly separated')
}
drawPanel()
pull.oninput=drawPanel
let start
assembly.onpointerdown=e=>{assembly.setPointerCapture(e.pointerId);start=[e.clientX,+pull.value]}
assembly.onpointermove=e=>{
 if(!assembly.hasPointerCapture(e.pointerId))return
 pull.value=start[1]+(e.clientX-start[0])*140/assembly.offsetWidth
 drawPanel()
}
const menu=$('details')
document.addEventListener('click',e=>{if(!e.target.closest('summary'))menu.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false})

const colours=[
 ['Ink','#252525',1158821],['Paper',paper,3839975],['Chalk',chalk,713704],
 ['Felt',felt,742970],['Oak',oak,386479],['Core',core,182176]
]
const palette=$('#palette')
palette.style.gridTemplateColumns=colours.map(([, ,pixels])=>'minmax(var(--label), '+pixels+'fr)').join(' ')
palette.innerHTML=colours.map(([name,hex])=>`<div style="background:${hex};color:${name==='Ink'?paper:'#252525'}"><span class="mono">${name} <span>${hex}</span></span></div>`).join('')
