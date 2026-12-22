const frame=(body,cls='')=>`<div class="phone ${cls}"><div class="screen">${body}</div></div>`
const bar=`<div class="appbar">${word}<span>Menu ＋</span></div>`
const action=t=>`<div class="action">${t}<span>↗</span></div>`
const option=(id,title,values,i=0)=>`<fieldset data-opt="${id}"><legend>${title}</legend>${values.map((v,j)=>`<button aria-pressed="${j===i}" data-i="${j}">${id==='finish'?svg(42,42,wood(j,42,42)):''}${v}</button>`).join('')}</fieldset>`
const screenTitle=t=>`<h3>${t}</h3>`
const config=`<div class="browser">
 <div class="chrome"><span>● ● ●</span><span>baffle / spec library</span><span>＋</span></div>
 <div class="screen">
 <div class="appbar">${word}<span>Panels　 /　 Spec library</span><span>Firm projects ↗</span></div>
 <div class="config">
  <div id="preview"></div>
  <div class="options">
   ${screenTitle('Choose a panel')}
   ${option('finish','Oak finish',finishes)}
   ${option('felt','Felt colour',['Graphite','Chalk'])}
   ${option('depth','Air gap',['0 mm','25 mm','50 mm'],1)}
   <a href="#build" class="action">View section and files <span>↓</span></a>
  </div>
 </div></div></div>`
const sample=`${bar}<div class="content">${screenTitle('Order a sample box')}<div class="package">${lid()}</div>
<p>Four oak finishes and both felts.</p>
${['Studio / Site','Field Architecture','24 Mill Lane, Bristol'].map(t=>`<div class="input">${t}</div>`).join('')}
${action('Order sample box')}</div>`
const projects=`${bar}<div class="content">${screenTitle('Firm projects')}<p>Field Architecture</p>
${['Mill Yard','West Library','Quay House'].map((name,i)=>`<div class="project"><b>${name}</b><span>${['Dining room','Reading room','Meeting room'][i]}</span>
${svg(280,60,at(-4,2,.6,cut(12,[25,50,0][i],{wall:12,posts:[1,5,9],sw:1.1,grain:false})))}
<span>${finishes[i]} / ${i===2?'Chalk':'Graphite'} / ${[25,50,0][i]} mm</span></div>`).join('')}
${action('New project')}</div>`
$('#devices').innerHTML=`<div class="deviceField">${config}</div><div class="phones" id="build">${frame('<div id="files"></div>')}${frame(sample)}${frame(projects)}</div>`
const selected={finish:0,felt:0,depth:1}
function updateConfig(){
 const {finish,felt:f,depth}=selected,d=depth*25
 const preview=svg(500,527,
 rect(0,0,500,527,chalk,0)+txt(24,32,'BFL  /  W–'+String(d).padStart(2,'0'),13)+txt(476,32,'600 × 2400 mm',13,'end')+
 at(0,68,1,rect(0,0,500,214,f?paper:ink,0)+repeat(7,i=>at(i*80-17,0,1,wood(finish,54,214)+rect(54,0,6,214,ink,0,'opacity=".26"'))))+
 at(-30,340,2,cut(7,d,{wall:14,posts:[2,5],sw:.65})+dim(46.5,-12,27,'27',11,6)+dim(73.5,-12,13,'13',11,6)+
 leader(140,12,169,-12,'Solid oak',6)+leader(220,24,239,-12,'Felt',6)))
 $('#preview').innerHTML=preview
 $('#files').innerHTML=bar+`<div class="content">${screenTitle(d+' mm air gap')}<p>${finishes[finish]} / ${f?'Chalk':'Graphite'} felt</p>
 ${svg(300,216,rect(0,0,300,216,chalk,0)+at(23,70,1.46,cut(4,d,{wall:17,sw:.7})+scales(4,d))+txt(20,24,'W–'+String(d).padStart(2,'0'),11)+txt(280,24,'mm',11,'end'),'Wall section')}
 ${['Section drawing','Test report','Revit file'].map((t,i)=>`<div class="input">${t}<span>${i===2?'RFA':'PDF'} ↓</span></div>`).join('')}
 ${action('Download all three')}<div class="save">＋ Save to project</div></div>`
}
document.querySelectorAll('.options button').forEach(btn=>btn.onclick=()=>{
 const field=btn.parentElement
 selected[field.dataset.opt]=+btn.dataset.i
 field.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
 updateConfig()
})
updateConfig()
const handle='baffle.panels'
const avatar=`<div class="avatar">${mark}</div>`
const account=`<div class="account">${avatar}<b>${handle}</b><span>•••</span></div>`
const pic=(name,alt='')=>`<img src="img/${name}.webp" alt="${alt}">`
const profile=`<div class="handle">@${handle}</div><div class="profile">${avatar}<b>Baffle</b></div>
 <p>Oak and felt acoustic panels for walls and ceilings. Free section drawings, test reports and Revit files.</p>
 <div class="follow"><span>Follow</span><span>Message</span></div>
 <div class="tiles">${pic('room-meeting')}${svg(100,100,rect(0,0,100,100,chalk,0)+at(-10,17,.8,cut(4)))}${pic('panel-corner')}${pic('install')}${pic('reuse')}${pic('room-restaurant')}${svg(100,100,rect(0,0,100,100,chalk,0)+g('translate(20 110) rotate(-90)',cut(3)))}${pic('panel-face')}${pic('sample-box')}</div>`
const icons=svg(280,23,path('M12 21L3 12C-3 4 7 -3 12 5C17 -3 27 4 21 12ZM50 18A9 9 0 1 0 45 20L52 21ZM64 3H84L76 21L73 12ZM73 12L84 3M263 2H277V21L270 16L263 21Z',1.55,'none','stroke-linejoin="round"'))
const launch=account+`<div class="postPhoto">${pic('panel-corner','Screws in the felt backing and the end grain of the oak.')}${word}</div><div class="postCut">${svg(300,50,at(-10,4,.69,cut(12,25,{wall:12,posts:[1,6,11],sw:1,grain:false})))}</div><div class="icons">${icons}</div>
 <p><b>${handle}</b> The Baffle spec library is open. Choose the air gap in your drawing and download the matching files. No sign-up.</p>`
const slides=['Read the section from the room towards the wall.','The first rectangles are solid oak slats, 21 mm deep.','The orange line marks 9 mm of felt.','Follow the screw through the felt into the batten.','The ticks show the gap from felt to wall.']
function slide(i){
 const diagram=[
  at(28,313,1.8,cut(6,25)+scales(6,25)),
  at(7,325,5,cut(3,25)+dim(46.5,-12,27,'27',11,4.4)+vertical(38,21,21,21,-4,4.4)),
  at(-24,241,4,cut(4,25)+leader(58,26,90,-7,'9 mm',5.5)),
  at(-30,204,7,cut(3,25,{posts:[1],sw:.28})),
  at(32,248,3.25,cut(3,50,{posts:[1]})+vertical(132,80,50,'50',-10,6))
 ][i]
 return svg(500,610,rect(0,0,500,610,i===2?chalk:paper,0)+logo(28,28,132)+txt(472,47,'0'+(i+1)+' / 05',17,'end')+
 (i===0?txt(27,135,'How to read',53,'start',true)+txt(27,190,'a section',53,'start',true):'')+
 diagram+
 [ ['Read the section from the room','towards the wall.'],['The first rectangles are solid','oak slats, 21 mm deep.'],['The orange line marks','9 mm of felt.'],['Follow the screw through the','felt into the batten.'],['The ticks show the gap','from felt to wall.'] ][i].map((t,j)=>txt(28,(i===0?536:112)+j*34,t,25,'start',true)).join(''),slides[i])
}
const story1=`<div class="storyPhoto">${pic('room-restaurant')}${account}<h3>Which air gap is on your drawing?</h3>${svg(300,125,at(-15,0,1.4,cut(6,25,{fill:paper,wall:36,sw:.9})))}</div>`
const story2=`<div class="storyText">${account}<h3>Find the test report for that mounting.</h3>${svg(300,253,g('translate(65 246) rotate(-90) scale(1.35)',cut(4,50,{wall:32})+portraitDims(4,50)))}<a href="#library">Open spec library ↗</a></div>`
$('#feed').innerHTML=`<div class="pair">${figure(frame(profile,'ig'),'Profile')}${figure(frame(launch,'ig'),'Launch post')}</div>
 <div class="carousel"><div class="swipe" aria-label="How to read a section" role="group">${slides.map((t,i)=>`<div class="socialSlide">${slide(i)}</div>`).join('')}</div>
 <div class="controls mono"><button aria-label="Previous slide">←</button><span aria-live="polite">01 / 05</span><button aria-label="Next slide">→</button></div></div>
 <div class="pair stories">${figure(frame(story1,'ig'),'Story / 01')}${figure(frame(story2,'ig'),'Story / 02')}</div>`
const strip=$('.swipe')
const arrows=[...document.querySelectorAll('.controls button')]
function position(){
 if(!strip.clientWidth)return
 const step=strip.children[1].offsetLeft-strip.children[0].offsetLeft
 const index=Math.min(4,Math.max(0,Math.round(strip.scrollLeft/step)))
 $('.controls span').textContent=strip.clientWidth>step*2?'How to read a section':'0'+(index+1)+' / 05'
 arrows[0].disabled=index===0;arrows[1].disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-1
}
arrows.forEach((b,i)=>b.onclick=()=>strip.scrollBy({left:(i?1:-1)*(strip.children[1].offsetLeft-strip.children[0].offsetLeft)}))
strip.onscroll=position
new ResizeObserver(position).observe(strip)
