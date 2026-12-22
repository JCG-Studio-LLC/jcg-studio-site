const figure=(body,caption,cls='')=>`<figure class="${cls}">${body}<figcaption>${caption}</figcaption></figure>`
const row=(y,t,r,x=30,end=530,size=14)=>path(`M${x} ${y}H${end}`,.8)+txt(x,y+size*1.65,t,size)+txt(end,y+size*1.65,r,size,'end')
const sales=svg(560,792,rect(0,0,560,792,paper,0)+logo(30,28,170)+txt(530,49,'01  /  PRODUCT DATA',14,'end')+
 at(-52,175,2.4,cut(7,25,{wall:30,posts:[2,5]})+dim(46.5,-12,27,'27',10)+dim(73.5,-12,13,'13',10)+
 leader(100,8,134,-24,'Solid oak',5.5)+leader(149,25,184,-9,'Felt core',5.5)+vertical(170,55,25,'25',-10))+
 txt(30,452,'Baffle acoustic',39,'start',true)+txt(30,502,'wall and ceiling panel',39,'start',true)+
 row(545,'Oak slats','27 × 21 mm · 13 mm gaps')+row(582,'Panel','600 × 2400 or 2700 mm')+row(619,'Felt core','9 mm · Graphite or Chalk')+row(656,'Air gap','0, 25 or 50 mm')+
 path('M30 693H530')+txt(30,754,'Tested to ISO 354. Separate report for each mounting.',14),'Baffle acoustic wall and ceiling panel. Product data.')
function technical(){
 let s=rect(0,0,560,792,paper,0)+rect(18,18,524,756)+txt(32,46,'W   /   WALL SECTIONS',14)+txt(528,46,'DIMENSIONS IN MM',12,'end')
 ;[0,25,50].forEach((depth,i)=>{
  s+=at(0,59+i*207,1,path('M18 0H542')+txt(32,29,`0${i+1}`,13)+txt(78,29,depth?depth+' mm air gap':'Direct fixing',17,'start',true)+txt(526,29,'W–'+String(depth).padStart(2,0),13,'end')+
   at(81,74,1.1,cut(6,depth,{wall:20,posts:[1,5],sw:.82})+dim(6.5,-10,27,'27',9,7,.6)+dim(33.5,-10,13,'13',9,7,.6)+vertical(-10,21,21,21,10,6,.6)+vertical(-10,30,9,9,10,5,.6)+(depth?vertical(-10,30+depth,depth,depth,10,6,.6):'')+vertical(-30,30+depth,30+depth,30+depth,30,7,.6))+
   leader(279,84,372,62,'Solid oak · 21',10)+leader(257,102,372,87,'Felt core · 9',10)+
   (depth?leader(312,107+depth*.54,372,112,'Batten · '+depth,10)+leader(234,106+depth*.67,372,137,'Air gap · '+depth,10):leader(301,100,372,112,'Panel screw',10))+
   leader(260,118+depth*1.1,372,162,'Concrete wall',10))
 })
 return svg(560,792,s+path('M18 680H542M214 680V774M420 680V774M214 728H542')+logo(33,715,162)+txt(228,699,'DRAWING',10)+txt(228,717,'Mounting details',13)+txt(228,747,'SHEET',10)+txt(228,765,'BFL–W–01',13)+txt(434,699,'SCALE',10)+txt(434,717,'NTS',13)+txt(434,747,'REVISION',10)+txt(434,765,'01',13),'Wall sections at 0, 25 and 50 mm')
}
function lid(front=true){
 const h=front?536:430
 return svg(610,h,rect(0,0,610,430,paper,0)+
 (front?rect(0,430,610,106,chalk,0):'')+
 logo(31,30,279)+txt(33,111,'Four oak finishes',18)+txt(33,136,'and two felts',18)+
 txt(32,394,'BFL  /  Sample set',15)+txt(33,183,'Felt core · 9 mm',14)+path('M187 178H266L415 146',.85)+dot(415,146,2.8)+
 g('translate(341 594) rotate(-90) scale(2.9)',cut(6,25,{posts:[1,4],wall:45})+dim(86.5,-13,27,'27',12)+dim(113.5,-13,13,'13',12))+
 (front?path('M0 430H610M0 437H610',1)+logo(32,469,174)+txt(310,490,'01',15,'end')+rect(0,430,610,106,ink,0,'opacity=".065"')+path('M0 430l6 6v100M610 430l-6 6v100',.7):''),'Baffle sample box. Four oak finishes and two felts.')
}
const finishes=['Natural oak','Smoked oak','White-oiled oak','Black-stained oak']
function wood(i,width,height){
 let seed=i+12
 const random=()=> (seed=seed*48271%2147483647)/2147483647
 const bg=[oak,oak,paper,'#252525'][i]
 return rect(0,0,width,height,bg,0)+rect(0,0,width,height,[paper,ink,oak,ink][i],0,`opacity="${[.18,.57,.27,.13][i]}"`)+
 repeat(Math.floor(width*.8),j=>{
  const x=width*random(),y=height*random(),amp=Math.min(x,width-x,random()*9)
  return path(`M${x} 0 C${x+amp} ${y*.6} ${x-amp} ${y} ${x} ${height}`,random()*1.5,'none',`stroke="${j%3?ink:paper}" opacity="${random()*.31}"`)
 })+path(`M1 0V${height}`,2,'none','stroke="#F9F8F3" opacity=".42"')+path(`M${width-1} 0V${height}`,2,'none','opacity=".35"')
}
function swatches(){
 return svg(610,536,rect(0,0,610,536,paper,0)+logo(26,25,175)+txt(584,48,'OAK  /  01—04',15,'end')+
 repeat(4,i=>at(27+i*144,94,1,wood(i,123,150)+rect(0,150,123,12,i<2?ink:chalk,0)+
 txt(0,185,'0'+(i+1),12)+txt(0,208,finishes[i],12)+
 txt(0,230,['Clear oil over','Deep brown','Pale oil in','Grain visible'][i],11)+txt(0,245,['the grain','grain','the pores','through the stain'][i],11)+txt(0,263,i<2?'Graphite felt':'Chalk felt',11)))+
 at(16,375,3.6,cut(4,25,{posts:[1,3]})+vertical(164,21,21,21,-9,3.6,.35)),'Oak samples with Graphite and Chalk felt')
}
const steps=['Mark batten positions on the wall.','Fix horizontal battens to the wall.','Set the first panel plumb.','Screw through the felt into each batten.','Keep 13 mm between slats at joints.']
function installer(){
 return svg(560,680,rect(0,0,560,680,'#252525',0)+logo(25,26,155)+txt(536,47,'SITE  /  W–25',13,'end')+txt(25,109,'Fitting the panel',34,'start',true)+
 steps.map((s,i)=>{
 const pic=rect(0,55,120,16,'url(#hatch)')+
 (i===0?path('M25 70V12M55 70V12',1,'none','stroke-dasharray="4 3"')+dim(25,20,30,'30',30,8,1):batten(40,30,25,1)+fixing(48,30,38,.7))+
 (i>=2?at(0,i===2?-9:0,1,rect(0,21,120,9,core,0)+repeat(3,k=>at(k*40+6.5,0,1,slat(k,'none',1)))):'')+
 (i>=3?fixing(40,21,30,.9):'')+(i===4?dim(73.5,-8,13,'13',8,8,.8)+path('M80 21v9'):'')
 return at(0,140+105*i,1,path('M25 0H535')+txt(25,38,'0'+(i+1),14)+txt(25,69,s,13)+at(410,24,1,pic))
 }).join(''),'Installer card in five steps')
}
function stand(){
 return svg(560,680,rect(0,0,560,680,felt,0)+rect(0,587,560,93,chalk,0)+path('M0 586H560M24 628H540M0 666H560M134 587L72 680M419 587L492 680',.6)+
 rect(36,73,488,525,paper,1.3)+logo(66,105,234)+txt(65,164,'Baffle wall panel at full scale',13)+
 at(55,226,6,slat(0,'none',.23)+rect(-3.16,21,53.33,9,core,0)+dim(0,-4,27,'27',4,2.2,.16)+vertical(32,21,21,'21',-5,2,.16)+dot(18,12,.42)+path('M18 12L36 8H39',.16)+txt(40,8.7,'Oak',2.1)+
 batten(32,30,25,.2)+rect(-3.16,55,53.33,6.8,'url(#fine)',.22)+fixing(32,21,30,.2))+
 rect(356,73,168,525,ink,0)+repeat(10,i=>at(359+i*16.7,74,1,wood(0,12,522)))+
 rect(36,597,488,6,ink)+rect(81,524,165,82,paper)+rect(78,520,171,5,ink)+logo(94,569,116)+
 repeat(3,i=>at(96+i*143,72,1,path('M0 0l-14 -20h-20',2)+rect(-43,-24,31,8,ink))),'Trade-show stand with an enlarged cut through a single slat and full-size oak on display')
}
function hoarding(){
 const bg=rect(0,0,1440,530,chalk,0)+repeat(6,i=>at(i*246-25,0,1,rect(0,0,235,240,paper,.65)+rect(16,-2,203,200,'none',.65)+path('M116 0V170M125 0V170M16 88H220M16 82H220M0 50H16M0 93H16M219 50H235M219 93H235',.7)))+
 rect(0,416,1440,114,felt,0)+path('M0 450H1440M0 487H1440M0 498H1440'+repeat(13,i=>`M${i*125} 416l${(i-6)*10} 34M${i*125-60} 450l${(i-6)*12} 37`),1)
 const art=rect(0,0,1440,324,paper,0)+logo(46,50,386)+txt(47,269,'Dining room wall in section',22)+
 at(513,99,1.46,cut(15,50,{wall:60,posts:[1,5,9,13]})+dim(6.5,-16,27,'27',14,10,.8)+dim(33.5,-16,13,'13',14,8,.8)+
 leader(140,10,179,-25,'Solid oak',12)+leader(260,25,299,-25,'Felt core',12)+leader(420,49,468,-25,'Air gap',12)+vertical(614,80,50,'50',-14,10,.9))+
 repeat(12,i=>path(`M${i*120} 0v324`,.6,'none','opacity=".5"')+dot(i*120+7,7)+dot(i*120+7,317))+
 path('M0 0H1440M0 324H1440',4)
 return svg(1440,530,bg+at(0,98,1,art)+[48,1380].map(x=>at(x,371,1,rect(0,0,16,93,ink,1,'rx="4"')+rect(0,9,16,5,paper))).join(''),'Dining room wall in section, site hoarding')
}
function tote(reverse){
 const cloth=reverse?ink:paper
 const handles=path('M120 263V112C120 -5 280 -5 280 112V263',26,'none',`stroke="${cloth}"`)+path('M112 250V109C112 -12 288 -12 288 109V250',.6,'none','stroke-dasharray="3 3" stroke="#B5B4AC"')
 const face=path('M0 232H400L396 631Q396 650 384 650H16Q4 650 4 631Z',.9,cloth)+path('M2 257H398M107 233l26 23m-26 0l26-23M267 233l26 23m-26 0l26-23',.8,'none','stroke="#B5B4AC" stroke-dasharray="3 2"')
 const print=reverse?
 logo(23,291,352)+at(-24,432,2.8,cut(4,25,{grain:false,wall:17})):
 logo(25,286,202)+txt(25,354,'Oak and felt in section',14)+at(3,421,1.64,cut(6,25,{wall:43})+dim(6.5,-10,27,'27',9,7)+dim(33.5,-10,13,'13',9,6)+leader(140,13,171,-12,'Solid oak',8))+txt(25,620,'BFL / W–25',13)
 return svg(400,652,handles+face+g('',print,reverse?'style="color:#F9F8F3"':''),'Baffle tote in '+(reverse?'Ink':'Paper'))
}
const objects=[
 ['Sales sheet',sales,'sheet'],['Section sheet',technical(),'sheet'],
 ['Sample box',lid(),'box'],['Swatch card',swatches(),'box'],
 ['Installer card',installer(),'card'],['Trade-show wall',stand(),'booth'],
 ['Site hoarding',hoarding(),'street full'],['Tote',tote(false)+tote(true),'bags full']
]
$('#objects').innerHTML=objects.map(([name,body,cls],i)=>figure(
 `<button class="stage" aria-label="Enlarge ${name}"><span class="artwork">${body}</span></button>`,`<span>0${i+1} / ${name}</span><span aria-hidden="true">↗</span>`,cls)).join('')
const viewer=document.createElement('dialog')
document.body.append(viewer)
viewer.innerHTML='<div></div><button autofocus>Close ×</button>'
viewer.querySelector('button').onclick=()=>viewer.close()
document.querySelectorAll('.stage').forEach((btn,i)=>btn.onclick=()=>{
 viewer.className=objects[i][2]
 viewer.setAttribute('aria-label',objects[i][0])
 viewer.firstChild.innerHTML=btn.innerHTML
 viewer.showModal()
 viewer.firstChild.scrollTo(0,0)
})
viewer.onclick=e=>{if(!e.target.closest('.artwork'))viewer.close()}
const photos=[
 ['room-meeting','Baffle on the meeting room’s end wall.','full'],
 ['panel-face','A full panel in natural oak.',''],
 ['install','An installer screws the panel to the battens.',''],
 ['sample-box','Four oak finishes on an architect’s desk.','full'],
 ['reuse','Oak slats stacked for the next fit-out.','full']
]
$('#wild').innerHTML=photos.map(([src,caption,cls])=>figure(`<div class="photo"><img src="img/${src}.webp" alt="${caption}">${src==='sample-box'?lid(false):''}</div>`,caption,cls)).join('')
