(() => {
const wood='#291911', brick='#963f28', paper='#f5eee2', light='#ffae50'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const line=(d,c=wood,w=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`
const type=(x,y,str,s=18,c=wood,mono=false,align="start")=>`<text x="${x}" y="${y}" fill="${c}" font-family="${mono?'Red':'Hanken'}" font-weight="510" font-size="${s}" letter-spacing="${mono?'.03em':'-.045em'}" text-anchor="${align}">${str}</text>`
const label=(x,y,str,s=13,c=wood,align)=>type(x,y,str,s,c,true,align)
const logo=(x,y,w,c=wood)=>`<use href="#logo" x="${x}" y="${y}" width="${w}" height="${w*194/544}" color="${c}"/>`
const group=(x,y,inner,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${inner}</g>`
const gradients = {beam:['#7d2c1c',brick,'#e37330',light,'#ffe6af'],glow:[light,'#ffca77','#ffdfad',paper],brass:['#a67036','#ffda8d','#db9f54','#f9cd81','#a36a35'],rim:['#684224','#e7ad62','#79411d','#492712'],walnut:['#321b11','#673c22','#704427','#522f1c','#2c1810']}
document.querySelector('.defs defs').insertAdjacentHTML('beforeend',Object.entries(gradients).map(([id,colors],i)=>`<linearGradient id="${id}" x2="${i<2?0:1}" y2="${i<2?1:.22}">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`).join('')+`
<pattern id="grain" width="160" height="160" patternUnits="userSpaceOnUse"><filter id="noise" x="0" y="0" width="100%" height="100%"><feTurbulence baseFrequency=".68" numOctaves="3" stitchTiles="stitch" type="fractalNoise"/><feColorMatrix type="saturate" values="0"/></filter><rect width="160" height="160" filter="url(#noise)"/></pattern>
<pattern id="cut" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="${wood}" stroke-width=".7"/></pattern>`)
const grain=(x,y,w,h)=>`<g opacity=".28">${rect(x,y,w,h,'url(#grain)')}</g>`
function piece(cls,name,desc,w,h,art,action=''){
const svg=`<svg data-piece viewBox="0 0 ${w} ${h}" role="img" aria-label="${name}">${art}</svg>`
document.querySelector('#works').insertAdjacentHTML('beforeend',`<figure class="${cls}"><div class="mount">${action?`<button aria-label="${action}">${svg}</button>`:svg}</div><figcaption>${name} <span>${desc}</span></figcaption></figure>`)
}
const lift=(c=wood)=>line('M0 0l106 -22 68 30 -106 24zM0 0v8l68 32 106 -24V8M68 32v8M16 15v45l52 25 90 -20V20M22 18v39l46 22 84 -18V21M68 40v39m6 -41v39M9 60l-9 2 68 32 106 -24 -15 -7M0 62v8l68 32 106 -24v-8M68 94v8M24 58V39l42 19v20M75 75V55l75 -17v20z',c,2)+`<ellipse cx="127" cy="53" rx="9" ry="8" fill="none" stroke="${c}" stroke-width="2"/>`+line('M82 60l28 -6m-28 10 28 -6m-28 10 28 -6',c,1.5)
const box=`
${rect(0,0,903,460,wood)}${rect(920,0,280,460,brick)}
${rect(43,35,817,3,paper)}${rect(495,38,318,422,'url(#beam)')}${grain(495,38,318,422)}
${logo(45,89,362,paper)}
${type(43,365,'Living room cinema',39,paper)}
${type(45,405,'Screen, projector and lighting controls',21,paper)}
${line('M540 244h228m-202 0v117h176V244M566 351h176M623 225v-22h62v22zM640 203v-17h30v17',wood,2.5)}
${rect(0,32,903,3,'#110906')}${rect(920,32,280,4,wood)}${rect(1027,36,66,74,light)}
${label(950,167,'INSIDE',14,paper)}
${['Screen cassette','Projector and lift','Lighting hub','Dial and remote'].map((t,i)=>label(950,210+32*i,'0'+(i+1),13,paper)+type(995,210+32*i,t,19,paper)).join('')}
${line('M950 350h220M1115 419v-38l-9 10m9 -10 9 10m24 28v-38l-9 10m9 -10 9 10',paper,2)}
${logo(950,381,104,paper)}`
piece('box wide','01 / The box','Front and side',1200,460,box)

const drawings=[
line('M0 38l119 -27 83 39 -118 28zM0 38v115l84 41 118 -28V50M84 78v116M10 39l102 -23 7 4 -102 23zM97 53l32 -8 18 9 -32 7z',wood,2)+line('M18 42v65m92 -87v69m7 -27v58m30 -67v60',brick,1.5),
line('M0 20l164 -17 34 14 -165 19zM0 20v10l33 15 165 -18V17M33 36v9M10 36v92l124 -11V34M10 123l124 -11',wood,2)+group(124,116,lift(),.5),
line('M6 38l64 -15 33 16 -63 16zM6 38v70l34 17 63 -16V39M40 55v70M104 70h35V43h51v74h-51V70M167 117v43H67v-41m82 -57h31M161 62v9h7v-9',wood,2)+circle(72,83,18,wood)+circle(72,83,16,paper)+line('M72 73v-5',wood,2)]
let guide=rect(0,0,294,443,brick)+rect(0,20,294,3,wood)+rect(22,23,249,279,'url(#beam)')+grain(22,23,249,279)+type(35,102,'Fitting',60,paper)+type(35,156,'Haven',60,paper)+label(24,413,'INSTALL GUIDE',13,paper)+logo(190,389,80,paper)+rect(328,0,882,443,paper)+rect(328,20,882,3,wood)
;[['Mark the slot','and hatch.'],['Fit the screen','and projector lift.'],['Connect the dial','and lighting hub.']].forEach(([a,b],i)=>{
 guide+=group(328+i*294,0,rect(25,23,46,50,light)+label(38,57,'0'+(i+1),17)+group(46,99,drawings[i])+type(25,360,a,26)+type(25,389,b,26)+line('M25 415H270')+(i?line('M0 0V443','#b3a695',1):''))
})
piece('guide wide','02 / Fitting Haven','Cover and foldout',1210,443,guide)

const knob=(x,y,r)=>group(x,y,circle(1,6,100,'#462510')+circle(0,0,100,'url(#rim)')+circle(0,0,96,'url(#brass)')+
 Array.from({length:90},(_,i)=>`<path transform="rotate(${4*i})" d="M0 -99v4" stroke="#57371f" stroke-width=".8"/>`).join('')+
 circle(0,0,94,'url(#brass)')+line('M0 -85v18',wood,3),r/100)
let dial=circle(250,250,249,'url(#rim)')+circle(250,249,246,'url(#brass)')+rect(198,37,104,3,wood)+rect(233,40,34,26,light)+
[['Room',108,126],['Film',250,96],['Pause',392,126]].map(([t,x,y])=>type(x,y,t,23,wood,false,'middle')).join('')+line('M142 139l12 12m96 -45v16m108 17 -12 12',wood,3)+`<g id="knob" style="transform:rotate(-44deg)">${knob(250,250,121)}</g>`+logo(195,406,110)
piece('dial','03 / Dial and wall plate','Tap to turn',500,500,dial,'Turn the dial · Room')
let pos=0
document.querySelector('.dial button').onclick=function(){
 pos=(pos+1)%3
 this.querySelector('#knob').style.transform='rotate('+[-44,0,44][pos]+'deg)'
 this.setAttribute('aria-label','Turn the dial · '+['Room','Film','Pause'][pos])
}

let remote=rect(0,0,180,734,'url(#rim)',90)+rect(4,3,172,722,'url(#walnut)',86)+rect(38,45,104,4,'#1a0e07')+rect(62,49,56,596,'url(#beam)')+knob(90,152,67)+logo(55,660,70,paper)
;['Play','Pause','Lamps','Volume +','Volume −','End film'].forEach((t,i)=>{
 const y=268+67*i
 remote+=circle(90,y,26,'#2b180f')+circle(90,y-2,24,'#47291a')+line(['M85 -12l16 10 -16 10z','M85 -12V8m10 -20V8','M78 -2a12 12 0 0 1 24 0zM90 -2V9m-6 0h12','M80 -2h20M90 -12V8','M80 -2h20','M82 -10h16V6H82z'][i],paper,3).replace('<path','<path transform="translate(0 '+y+')"')+
 line('M118 '+y+'h82',wood,1.3)+label(211,y+6,t,18)
})
piece('remote','04 / Remote','Button layout',320,734,remote)
const screw=(x,y)=>circle(x,y,7,'#c7b59b')+line(`M${x-4} ${y+4}l8 -8`,wood,1)
const plate=rect(0,0,600,480,'#bdae98',10)+rect(1,1,598,474,paper,10)+screw(25,25)+screw(575,25)+screw(25,451)+screw(575,451)+rect(58,48,484,3,wood)+rect(352,51,190,285,'url(#glow)')+logo(58,82,191)+group(84,256,lift(),1.15)+label(370,92,'LIFT / 02',15)+type(368,241,'Projector',36)+type(368,278,'module',36)+line('M58 390h484')+label(58,423,'CEILING HATCH',16)+label(542,423,'SLIDE TO RELEASE  →',16,wood,'end')
piece('hatch','05 / Ceiling hatch','Module plate',600,480,plate)
const card=rect(0,0,550,487,paper)+`<image href="img/room-prints.webp" x="0" y="0" width="550" height="367"/><clipPath id="opening">${rect(100,30,350,300,wood)}</clipPath>
<g clip-path="url(#opening)"><g id="paper-screen">${rect(121,30,308,218,light)}<image href="img/film-still.webp" x="121" y="75" width="308" height="129"/>${rect(245,248,60,39,light)}${line('M275 257v19m-8 -8 8 8 8 -8',wood,2)}</g></g>`+rect(111,26,328,4,wood)+logo(27,397,151)+type(232,420,'Pull down to see the screen.',23)+type(232,449,'Try the brass dial by the door.',23)
piece('card','06 / Showroom card','Tap the tab',550,487,card,'Lower the paper screen')
const tab=document.querySelector('.card button')
tab.setAttribute('aria-pressed','false')
tab.onclick=()=>{
 const open=tab.getAttribute('aria-pressed')==='true'
 tab.setAttribute('aria-pressed',!open)
 tab.setAttribute('aria-label',open?'Lower the paper screen':'Raise the paper screen')
}
const section=rect(0,0,640,900,paper)+rect(36,35,568,3,wood)+logo(36,67,168)+rect(417,38,187,105,light)+label(432,68,'SECTION  A—A',15)+label(432,118,'Living room',16)+
 type(36,202,'Ceiling and screen',40)+label(604,202,'NTS',14,wood,'end')+
 rect(50,263,533,17,'url(#cut)')+rect(50,280,17,329,'url(#cut)')+rect(50,609,533,12,'url(#cut)')+
 line('M50 263H583v17H67v329h516v12H50zM67 349h39v-52h46v52h248v-52h130v52h53M67 354h44m34 0h261m118 0h59',wood,2)+
 rect(112,349,32,218,light)+rect(109,346,38,5,wood)+rect(110,564,36,5,wood)+circle(129,321,16,wood)+circle(129,321,14,paper)+circle(129,321,5,wood)+
 line('M411 304v125h108V304zM411 313h108M425 313l77 73m-77 0 77 -73M405 389h120v34H405zM400 430h130M428 398h33v16h-33zM475 402h39m-39 5h39m-39 5h39M405 399h-8v15h8',wood,2)+
 '<g stroke-dasharray="5 4">'+line('M397 407L144 362M397 407L144 561M397 419V528M144 569h59M144 354h59',brick)+'</g>'+
 line('M180 355v214m-5 -6 10 10m-10 -223 10 10M144 515h253m-5 -5 10 10m-263 -10 10 10M264 280v69m-5 -74 10 10m-10 59 10 10M549 350v80m-5 -85 10 10m-10 70 10 10M519 430h45')+
 label(276,319,'01')+label(191,472,'02')+label(267,502,'03')+label(558,398,'04')+
 label(76,594,'SLOT',12)+label(519,456,'HATCH',12,wood,'end')+
 ['Ceiling depth','Screen drop','Throw distance','Hatch clearance','Power','Lighting'].map((t,i)=>{
 const x=i<3?36:334,y=681+i%3*55
 return line(`M${x} ${y}h270`)+label(x,y+31,'0'+(i+1),14,brick)+type(x+40,y+32,t,21)+line(`M${x+196} ${y+34}h74`,'#ad9680')
 }).join('')+line('M36 846h568')+label(36,875,'SITE SURVEY',13)+label(604,875,'FIELD NOTES  /  01',13,wood,'end')
piece('sheet','07 / Architect’s sheet','Site survey',640,900,section)
const poster=rect(0,0,640,900,brick)+rect(26,29,588,4,wood)+rect(62,33,516,810,'url(#beam)')+
 `<defs><linearGradient id="horizon" x2="0" y2="1"><stop stop-color="black"/><stop offset=".32" stop-color="white"/><stop offset=".8" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="mist">${rect(62,330,516,510,'url(#horizon)')}</mask></defs>
 <image href="img/film-still.webp" x="62" y="330" width="516" height="510" preserveAspectRatio="xMidYMid slice" mask="url(#mist)"/>`+
 grain(62,33,516,810)+logo(87,64,118,paper)+label(552,99,'FRIDAY IN THE FRONT ROOM',15,paper,'end')+
 type(80,261,'Film',186,paper)+type(76,406,'night',186,paper)+line('M87 769H552',wood,2)+type(86,821,'Film starts at 8',42)+label(550,817,'FRONT ROOM',15,wood,'end')
piece('poster','08 / Film night','Front room poster',640,900,poster)
})()

;(() => {
 const detail=document.createElement('dialog')
 detail.className='detail'
 detail.innerHTML='<form method="dialog"><span class="mono"></span><button>Close ×</button></form><div class="inspection"></div>'
 document.body.append(detail)
 const view=detail.querySelector('.inspection')
 document.querySelectorAll('.mount>svg').forEach(art=>{
   const control=document.createElement('button')
   const title=art.getAttribute('aria-label')
   control.setAttribute('aria-label','Enlarge '+title)
   art.replaceWith(control)
   control.append(art)
   control.onclick=()=>{
     detail.querySelector('span').textContent=title
     const big=art.cloneNode(true)
     big.style.minWidth=Math.max(390,big.viewBox.baseVal.width)+'px'
     view.replaceChildren(big)
     detail.showModal()
     view.scrollTo(0,0)
   }
 })
 detail.onclick=e=>{if(e.target===detail)detail.close()}
 detail.onclose=()=>view.replaceChildren()
})()
document.querySelectorAll('figure:not(.dial,.card) .mount').forEach(panel=>{
 panel.addEventListener('click',e=>{if(e.target===panel)panel.querySelector('button').click()})
})
