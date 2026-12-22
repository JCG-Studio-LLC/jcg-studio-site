const ink='#142536', snow='#E8EDF1', blue='#7094B6', orange='#FF5E24', clay='#A56944'
const series=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const svg=(w,h,art,cls='',label='')=>`<svg class="${cls}" viewBox="0 0 ${w} ${h}" ${label?'role="img" aria-label="'+label+'"':'aria-hidden="true"'} xmlns="http://www.w3.org/2000/svg">${art}</svg>`
const path=(d,fill='currentColor')=>`<path d="${d}" fill="${fill}"/>`
const line=(d,color='currentColor',size=2)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${size}" stroke-linejoin="round"/>`
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const g=(x,y,s,a)=>`<g transform="translate(${x} ${y}) scale(${s})">${a}</g>`
const txt=(x,y,size,t,c=ink,weight=500,mono=false)=>`<text x="${x}" y="${y}" font-family="${mono?'Departure':'Bricolage'}" font-size="${size}" font-weight="${weight}" letter-spacing="${mono?0:-size*.026}" fill="${c}">${t}</text>`
const mono=(x,y,s,t,c)=>txt(x,y,s,t,c,400,true)
const roof=path('M0 50Q38 42 48 0Q54 34 76 38Q98 34 104 0Q114 42 152 50Z')
const letters=path('M0 0H34C78 0 78 54 34 54H0ZM19 15V39H32C51 39 51 15 32 15Z M71 0H109C137 0 139 29 121 35L137 54H114L100 38H90V54H71ZM90 14V25H106C115 25 115 14 106 14Z M141 0H160V54H141Z M168 0H222V15H187V23H218V37H187V54H168Z M226 0H285V15H265V54H246V15H226Z').replace('<path','<path fill-rule="evenodd"')
const lockup=g(0,2,1,roof)+g(166,0,1,letters)
const logo=svg(451,54,lockup,'logo','Drift'), mark=svg(152,50,roof,'mark','Drift')
const plane=path('M0 14H12L26 0H32L25 14H43Q56 17 43 20H25L32 34H26L12 20H0L-7 10H-3Z',orange)
function terminal(width=400){
 return path('M0 103L22 93L39 90L70 73L79 76L92 71L108 80L122 78L146 89L191 71L218 78L241 65L278 76L311 53L327 59L351 48L357 51L367 48L400 64V145H0Z',blue)
 +path('M57 81L70 73L79 76L92 71L108 80L91 76L87 80L85 77L75 81L70 77ZM280 75L311 53L327 59L351 48L357 51L367 48L400 64L366 54L353 59L353 54L326 67L312 59L309 63L305 62Z',snow)
 +path('M0 104L48 98L92 86L140 99L218 94L302 71L324 75L365 66L400 82V134H0Z',ink)
 +path('M0 114H400V145H0Z',snow)
 +series(8,i=>{
 let x=i*52-8,y=[92,81,64,74,53,68,82,89][i]
 return line(`M${x+26} ${y-10}V121`,ink,1.5)+path(`M${x} 112Q${x+19} 107 ${x+26} ${y}Q${x+33} 107 ${x+52} 112Z`,snow)+path(`M${x+26} ${y}Q${x+33} 107 ${x+52} 112H${x+17}Q${x+27} 101 ${x+26} ${y}`,blue)+line(`M${x} 112Q${x+19} 107 ${x+26} ${y}Q${x+33} 107 ${x+52} 112`,ink,1.6)
 })+path('M0 112H400V131H0Z',ink)+series(50,i=>path(`M${8*i} 115h6v${i%5?10:14}h-6Z`,i%5?blue:snow))+line('M0 121H400',ink,1.5)+line('M0 135H400',ink,2)+line('M0 142H400',ink,1)
}
const airport=svg(400,144,terminal()+txt(20,69,82,'DEN',ink,800)+'<g transform="translate(316 29) rotate(-20) scale(.84)">'+plane+'</g>'+line('M219 78L300 38',orange,1.7),'airport','Denver International Airport')
const glyphs={
 den:'M1 34Q12 32 16 12Q21 32 32 34Q44 32 48 6Q51 32 63 34M5 35H59V45H5ZM16 34V45M32 34V45M48 34V45M0 50H64',
 security:'M9 47V9H42V47H36V16H15V47ZM20 39L24 43L31 32M46 33H61V43H46ZM51 33V29H56V33M1 48H63',
 bag:'M19 43V19Q19 15 23 15H41Q45 15 45 19V43ZM27 15V5H37V15M26 22V37M38 22V37M22 44V48M42 44V48M3 49H61',
 curb:'M2 48H62M8 39V33L13 28H43L53 34V39H47M36 39H26M15 28L21 20H35L42 28M31 20V28M4 9H59V47M1 14H46M25 39a5 5 0 1 1-10 0a5 5 0 1 1 10 0M47 39a5 5 0 1 1-10 0a5 5 0 1 1 10 0',
 city:'M0 47H64M4 46V29H13V20H21V46M25 46V11H29V5H35V11H39V46M44 46V17H53V32H60V46M12 35V41M32 18V23M32 28V33M49 24V27',
 rock:'M0 46H64M1 41L15 35L22 27L20 22V13H43V18H48L46 26L42 27L49 36L63 41M22 27H42M26 20H35M23 40L30 33H39M32 12V4H40V7H32',
 hill:'M0 44Q32 24 64 44M7 37L16 22H11L19 8L27 22H22L29 34M19 32V36M37 34L43 25H39L46 13L53 25H49L57 38M46 34V37M24 46H43',
 peak:'M0 45H64M1 39L13 25L18 29L31 9L38 19L43 16L63 39M20 26L28 23L32 28L38 19M40 34L45 28L54 39M21 39L27 31',
 door:'M3 46H61M10 45V20L32 4L54 20V45M23 45V23H41V45M35 34H38M2 26L32 4L62 26',
 ice:'M32 2V50M25 8L32 15L39 8M25 44L32 37L39 44M11 14L53 38M13 23L22 20L21 11M43 41L42 32L51 29M11 38L53 14M13 29L22 32L21 41M43 11L42 20L51 23'
}
const icon=(key,c=ink)=>line(glyphs[key],c,2.5)
function slice(key,i,night=false){
 const end=i===8, c=night?snow:ink
 const x=[84,84,76,84,98,87,70,76,84,70][i]
 const road=`M84 0V24L${x} 42V65L84 83V${end?84:106}`
 const slopes=series(3,n=>line(`M${14*n} 0 Q${20*n-4} 18 0 ${16+n*10}M0 ${94-10*n} Q${12+n*15} 75 ${14*n} 106`,blue,.9))
 
 return svg(120,106,line('M92 0V12Q92 17 97 22L103 28Q107 32 107 38V67Q107 74 101 80L96 85Q92 89 92 95V106',night?blue:'#7094B6',1)+slopes+g(5,28,.9,icon(key,key==='rock'?clay:c))+line(road,c,3)+dot(x,53,7,c)+dot(x,53,4,end?orange:night?ink:snow)+(end?path('M78 81H90V93H78Z',orange):''),'slice')
}
function range(w=800){
 const ridge=path('M0 65L63 36L84 45L148 5L197 40L224 29L280 56L360 32L400 47L490 29L552 48L612 25L679 43L730 25L800 44V116H0Z',blue)
 +path('M29 53L63 36L84 45L148 5L197 40L151 20L147 28L136 23L116 41L129 26L86 54L60 41ZM312 47L360 32L400 47L365 38L344 45L347 40Z',snow)
 const forest=series(88,i=>{let x=i*9.2,y=110-10*Math.sin(i/3)-14*Math.cos(i/8),s=.25+(i*29%37)/100
 return g(x,y,s,path('M0 7V-10L-12 -10L-4 -26H-10L0 -51L10 -26H4L12 -10H3V7Z',ink))})
 return ridge+path('M0 75L76 48L176 76L225 57L299 73L380 64L486 76L561 62L684 71L733 59L800 78V135H0Z',clay)+forest+path('M0 88L40 95L80 112L140 117L180 93L240 90L310 117L428 112L519 91L620 115L800 88V177H0Z',ink)+line('M0 142H120L135 127H240L259 146H370L388 128H543L556 141H620L630 131H800',snow,4)+[76,205,465,730].map((x,i)=>dot(x,[142,127,128,131][i],8,snow)+dot(x,[142,127,128,131][i],4,i?ink:orange)).join('')+g(595,26,.57,terminal())
}
function strip(keys,x,y,d,c=ink){
 return line(`M${x} ${y}`+series(keys.length-1,i=>`v${.3*d}l-10 10v${.4*d-20}l10 10v${.3*d}`),c,3)+keys.map((k,i)=>dot(x,y+i*d,6,c)+dot(x,y+i*d,3,i===keys.length-1?orange:snow)+g(x+14,y+i*d-20,.78,icon(k,c))).join('')
}
const stripe=(x,y,w,h,c=ink)=>g(x,y,1,series(51,i=>path(`M${i*w/51} 0h${w/51*(.18+((i*133)%11)*.061)}v${h}h-${w/51*(.18+((i*133)%11)*.061)}Z`,c)))
function car(){
 const wheel=dot(0,0,78,'#0b1723')+dot(0,0,71,ink)+dot(0,0,56,'#0b1723')+dot(0,0,52,'#314355')+series(5,i=>`<g transform="rotate(${i*72})">${path('M-9 0L-25 -44L1 -51L17 -48L4 -19L26 -12Z','#0b1723')}${path('M-25 -44L-9 0L-17 -45Z',blue)}</g>`)+dot(0,0,14,ink)+dot(0,0,8,'#475e70')
 return svg(1200,435,
 '<ellipse cx="600" cy="362" rx="536" ry="10" fill="#142536" opacity=".19"/>'+
 path('M70 314L42 291L40 255L47 242L45 176L63 155L118 94L95 80Q384 47 722 71Q762 74 806 103L906 166Q1042 182 1118 218L1144 248L1154 312L1116 333H90Z',ink)+
 path('M54 173L118 94L146 83Q450 55 710 78Q760 82 800 111L885 165L626 158L330 161Z','#0b1723')+
 path('M166 104L200 99L163 145L121 149ZM226 97L257 94L236 140L187 144ZM286 94L425 87L415 140H262ZM446 87L568 86L571 144L436 141ZM614 87L710 91Q737 94 776 117L822 152L623 145Z',blue)+
 path('M328 92L411 88L384 140H291ZM479 86H514L474 142H440ZM666 90L702 92L659 146L629 145Z','#94adc3')+
 line('M46 201L336 176L653 171L924 179L1061 205L1122 230M328 289L841 289L871 279','#425a70',2)+
 path('M55 271H139Q190 157 288 219L341 252L820 256L911 239L862 294L347 300L314 268Z','#1b3044')+
 line('M412 157L396 191L408 264L424 302H827L844 272L840 185L824 158M596 156L606 302M302 179V208','#091726',2)+
 path('M45 181L211 173L177 185H45M1065 209L1118 225L1136 245L1104 226Z',orange)+path('M920 193L1060 209L1102 224L976 205Z',snow)+
 path('M347 304H874L861 310H350Z','#455c72')+
 g(492,163,.59,path('M0 0H54V258H0Z',orange)+line('M26 0V45L38 57V116L17 137V207L27 217V258',ink,4)+g(3,6,.75,icon('den'))+g(1,147,.8,icon('hill'))+dot(38,90,7,ink)+dot(27,237,7,ink))+
 g(642,223,.34,'<g color="'+snow+'">'+lockup+'</g>')+mono(645,261,12,'ELECTRIC AIRPORT CAR',snow)+
 line('M432 192H469M633 192H670','#0b1723',8)+line('M432 190H469M633 190H670','#526779',2)+
 path('M842 173L803 164Q775 118 823 135L846 153Z',ink)+
 [233,980].map(x=>g(x,292,1,path('M-101 42V3A101 101 0 0 1 101 3V42Z','#0b1723')+line('M-95 36V0A95 95 0 0 1 95 0V36','#304357',6)+wheel)).join(''),
 'artifact','Drift electric airport car with a vertical strip map on the rear door')
}
