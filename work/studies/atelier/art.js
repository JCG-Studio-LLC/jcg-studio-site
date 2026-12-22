(()=>{
const ink='#22252a',chalk='#eeeae1',olive='#5c6246',kraft='#b8996d',red='#a23e2e';
const put=(s,html)=>document.querySelector(s).innerHTML=html;
const svg=(w,h,art,label='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="${label}" color="${ink}">${art}</svg>`;
const rect=(x,y,w,h,c,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${more}/>`;
const line=(d,c=ink,w=1,dash='',fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}" fill="${fill}"/>`;
const txt=(x,y,str,size=12,c=ink,align='start',font='Mono')=>`<text xml:space="preserve" x="${x}" y="${y}" fill="${c}" font-family="${font}" font-size="${size}" letter-spacing="${font==='Instrument'?-.046:font==='DM'?-.01:.04}em" text-anchor="${align}">${str}</text>`;
const group=(tr,art)=>`<g transform="${tr}">${art}</g>`;
const mark=(x,y,w,c=ink)=>`<use href="#mark" x="${x}" y="${y}" width="${w}" height="${w*.8}" color="${c}"/>`;
const word=(x,y,n,c=ink)=>txt(x,y,'Atelier',n,c,'middle','Instrument');
const cross=(x,y,r=7,c=red)=>line(`M${x-r} ${y}h${r*2}m-${r} -${r}v${r*2}`,c,2);
const grain=(x,y,l,c=ink)=>line(`M${x} ${y}v${l}m-5 -10l5 10 5 -10M${x-5} ${y+10}l5 -10 5 10`,c,1.3);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const dust=(w,h)=>rect(0,0,w,h,'url(#paper)');
const ground=(c=olive,w=600,h=676)=>rect(0,0,w,h,c)+dust(w,h);
const ruler=(x,y,l,c=ink)=>line(`M${x} ${y}v${l*8}`,c,.8)+repeat(l+1,i=>line(`M${x} ${y+i*8}h${i%5?4:10}`,c,.75));
const label=(x,y,w)=>group(`translate(${x} ${y}) scale(${w/400})`,
  rect(0,0,400,205,chalk)+line('M8 5H392V200H8Z',ink,1.3,'5 4')+
  mark(177,20,46)+word(200,128,86)+txt(200,171,'MADE TO MEASURE',13,ink,'middle')+
  line('M0 154H61L71 164 81 154H117M283 154H400',ink,1.3)+cross(71,142)+rect(0,0,400,205,'url(#weave)'));
const woven=ground(ink)+line('M0 140Q300 207 600 142M0 151Q300 217 600 153','#43464a',2)+
  line('M0 520Q300 469 600 519',chalk,1.5,'8 8')+line('M0 538Q300 487 600 537',chalk,2.2)+
  rect(0,0,600,676,'url(#weave)')+label(66,213,468)+cross(458,505,12)+line('M126 489l-7 49',chalk,2);
const tag=ground()+line('M268 0C255 85 343 119 303 168Q279 195 292 133L317 0',ink,4)+
  line('M160 162L202 120H398L440 162V584H160Z',kraft,1,'',kraft)+
  rect(160,164,280,420,'url(#paper)')+`<circle cx="300" cy="156" r="15" fill="${ink}"/><circle cx="300" cy="156" r="9" fill="${olive}"/>`+
  line('M303 80Q274 162 301 158L314 118',ink,4)+mark(273,204,54)+word(300,318,66)+
  line('M160 367H328L339 379 350 367H440M180 512Q298 493 440 516',ink,1.2)+cross(339,351)+
  txt(184,406,'PATTERN      CM–014')+txt(184,432,'CLOTH        CHARCOAL')+txt(184,458,'FIBRE        PURE WOOL')+
  line('M180 524Q292 505 440 528',ink,1,'6 5')+line('M207 495l4 48',chalk,3)+txt(414,559,'01 / 01',11,ink,'end');
const head='M-13 43L-13 34Q-18 29 -17 22L-19 19V12L-16 13Q-17 -2 0 0Q17 -2 16 13L19 12V19L17 22Q18 29 13 34V43M-13 34Q0 48 13 34';
const half='M-12 40L-40 53Q-46 55 -49 78L-58 174L-39 176L-32 96L-31 123L-36 179Q-28 181 0 180M-39 56Q-32 63 -32 96M-34 139L-14 137V145L-35 147M-57 169L-39 171M-54 175L-54 187L-47 200L-42 198L-45 187L-40 191L-42 177M-33 180L-31 251L-26 329L-7 329L0 188M-25 329L-31 342Q-24 347 -9 343L-9 330M-15 185L-16 324';
function drawing(view,marks=true){
 const side=view===1,back=view===2;
 const seam=back?half.replace('M-34 139L-14 137V145L-35 147',''):half;
 let d=side?'M-8 42L-8 36L-16 35L-17 24L-22 23L-17 13Q-15 -4 6 1Q24 5 16 26L10 33L12 44L24 56Q32 67 26 103L22 125L29 177L-17 182L-18 116Q-28 78 -19 61L-8 42L10 55M-18 61L-10 66L-16 70L-20 91M-15 182L-17 254L-10 330L11 330L18 263L24 178M-9 330Q-12 336 -27 339V344H12L10 330M5 180L1 254L3 329M-17 135L-10 133V140L-17 142':
 head+seam;
 let body=line(d,ink,1.15)+(side?line('M-8 79Q-5 49 10 59Q19 65 17 103L7 174L-12 172L-4 112ZM-9 173L-15 187L-13 191L-10 186L-10 200L-5 201L2 191L4 174M-11 166L8 168M11 78L11 112L3 168',ink,1,'',kraft):group('scale(-1 1)',line(seam,ink,1.15)));
 if(!side)body+=line(back?'M-17 43Q0 39 17 43L22 51Q0 45 -22 51ZM0 48V180M-32 88Q0 79 32 88M-21 120L-24 180M21 120L24 180':
  'M-12 40L3 121L-27 66L-19 63L-26 59ZM12 40L-1 100L27 66L19 63L26 59ZM-13 43L0 57L13 43M3 120V162Q3 174 -7 180M-2 166Q-1 179 9 180M14 91L29 89V93L14 95ZM-17 99L-20 134M18 100L20 135M-2 126h5m-5 15h5',ink,1);
 if(marks)body+=side?line('M-24 81Q-10 124 -22 183',ink,1.3,'4 3')+line('M-23 80Q-21 128 -27 184',chalk,3)+cross(-23,126):
 back?line('M-36 75Q0 64 36 75M-34 184H35',ink,1,'4 3')+line('M-42 69Q0 55 42 69M-39 188H40',chalk,3)+cross(25,187)+cross(-38,69):
 line('M-61 179L-37 181M31 89L31 137',ink,1.4,'4 3')+line('M-63 165L-36 167M31 82Q37 111 35 134',chalk,3)+cross(-50,165)+cross(35,119);
 return body;
}
const print=ground(kraft,900,654)+mark(38,28,58)+word(204,66,50)+txt(856,60,'FITTING SHEET     /     CM–014',16,ink,'end')+
 line('M38 95H862M38 493H862M38 599H862M621 95V493',ink)+ruler(39,127,42)+
 ['FRONT','SIDE','BACK'].map((v,i)=>group(`translate(${146+i*185} 120)`,drawing(i)+txt(0,362,v,12,ink,'middle'))).join('')+
 txt(650,142,'How do you wear it?',25,ink,'start','Instrument')+
 ['Open','Buttoned','Over a shirt','Over a knit','Room to reach'].map((v,i)=>{
 const y=184+i*38;return line(`M650 ${y}v-15h15v15Z`)+txt(680,y,v,17,ink,'start','DM')+
 ([0,3,4].includes(i)?line(`M650 ${y-10}l7 8 15 -21`,chalk,3):'')}).join('')+
 txt(650,396,'SHIRT CUFF SHOWING',13)+txt(650,430,'1.5 cm',21)+line('M650 444H848',ink,.7)+
 ['SLEEVE   −1.8 cm','WAIST    +2.0 cm','LENGTH   +1.0 cm'].map((v,i)=>txt(40+284*i,553,v,18)).join('')+
 line('M40 626h51',ink,1.5,'5 4')+txt(105,630,'ORIGINAL PATTERN',12)+line('M280 626h51',chalk,3)+txt(345,630,'YOUR CHALK',12)+txt(855,630,'KEEP WITH YOUR PATTERN',12,ink,'end');
const bagOutline='M88 618V226Q87 164 243 124L251 112H349L357 124Q513 164 512 226V618Q512 635 495 635H105Q88 635 88 618Z';
const bag=ground(kraft)+line('M275 67A26 26 0 1 1 300 91V126',ink,6)+
 line(bagOutline,ink,2,'',ink)+`<clipPath id="bag-outline"><path d="${bagOutline}"/></clipPath>`+
 rect(82,108,444,540,'url(#weave)','clip-path="url(#bag-outline)" opacity=".3"')+
 line('M101 612V226Q102 174 256 134H344Q498 174 499 226V622H101Z',kraft,1,'4 5')+
 line('M140 180V619','#111315',9)+line('M140 181V619',kraft,2,'1 3')+
 rect(136,195,8,33,kraft)+mark(281,225,78,chalk)+word(320,364,90,chalk)+
 line('M168 544Q335 475 512 508',chalk,1.5,'8 6')+
 line('M168 571Q329 493 512 522M437 490l-4 58',chalk,3)+cross(436,518,9)+
 grain(189,409,73,chalk)+txt(473,590,'CM–014  /  CHARCOAL',14,chalk,'end');
const panel='M0 0L65 -18C62 43 95 78 132 55Q110 170 133 302L28 310Q16 302 14 275Z';
const pattern=group('translate(33 40)',line(panel,ink,1.6)+line('M8 6L58 -8Q67 84 122 67Q104 170 125 295L34 302L22 285Z',ink,1,'6 4')+
 grain(87,91,162)+line('M115 180h20m-18 6h18M4 131h18M123 250l-12 5 14 5',ink,1.8)+
 group('translate(56 268) rotate(-90)',txt(0,0,'FRONT   /   CUT TWO',12)));
const box=ground(olive)+rect(35,48,530,580,ink)+rect(46,59,508,558,kraft)+rect(55,68,490,540,ink)+
 group('translate(94 114) rotate(-6 200 175)',rect(0,0,410,385,chalk)+dust(410,385)+pattern+
 line('M217 15Q244 63 362 25L385 302L352 322L205 305Q241 200 217 15Z',ink,1.5)+
 line('M375 292L348 309L219 294Q251 190 227 40',ink,1,'6 5')+grain(298,63,227)+
 mark(231,332,37)+txt(382,353,'CM–014 / BACK',12,ink,'end'))+
 rect(55,232,490,127,kraft)+rect(55,232,490,127,'url(#paper)')+
 word(203,309,69)+txt(482,281,'YOUR PAPER',14,ink,'end')+txt(482,306,'PATTERN',14,ink,'end')+
 line('M55 340H353L366 353 379 340H545')+cross(366,327)+txt(300,578,'KEEP FLAT  /  TAKE TO ANY TAILOR',15,chalk,'middle');
const swatch=ground(ink)+rect(76,53,448,570,chalk)+rect(76,53,448,570,'url(#paper)')+
 mark(104,82,55)+word(264,120,49)+txt(494,116,'CLOTH / 03',13,ink,'end')+
 line('M105 149H418L429 160 440 149H495')+cross(429,136)+
 ['Camel','Olive','Charcoal'].map((v,i)=>group(`translate(110 ${191+i*125})`,
 line('M0 0h192v98'+repeat(16,()=> 'l-6 6 -6 -6')+'Z','none',0,'',[kraft,olive,ink][i])+
 rect(0,0,192,98,'url(#weave)')+rect(0,0,192,98,'url(#paper)')+line('M77 10h38',chalk,3)+
 txt(226,26,'W–0'+(i+1),13)+txt(226,71,v,36,ink,'start','Instrument')+(i===2?cross(374,21,9):''))).join('')+
 line('M110 565H490')+txt(110,596,'PURE WOOL',13)+txt(492,596,'TWILL',13,ink,'end');
const inlay=ground(ink)+line('M48 0L108 676M66 0L126 676M490 0L548 676','#47494d',3)+line('M56 0L116 676',chalk,1,'6 6')+
 group('rotate(-4 300 338)',rect(89,99,422,496,kraft)+rect(89,99,422,496,'url(#paper)')+
 line('M92 116H507',ink,2,'7 5')+mark(123,148,52)+txt(477,175,'INLAYS / CM–014',14,ink,'end')+
 txt(122,261,'There’s extra cloth',46,ink,'start','Instrument')+txt(122,310,'in these seams.',46,ink,'start','Instrument')+
 txt(124,355,'Show this card to your tailor.',20,ink,'start','DM')+
 ['SIDE SEAMS     3 cm EACH','CENTRE BACK    4 cm','SLEEVE HEMS    5 cm'].map((v,i)=>txt(125,424+i*40,v,17)).join('')+
 rect(433,386,37,137,'url(#hatch)')+line('M433 386V523M123 384H478')+line('M470 386V523',ink,1,'6 4')+cross(433,456))+
 line('M0 572L600 528V676H0Z','#121418',4,'',ink)+line('M0 585L600 541',kraft,1,'6 4')+rect(0,589,600,87,'url(#weave)','opacity=".46"');
const shop=ground(olive,1200,700)+rect(53,44,1094,581,ink)+rect(68,60,651,550,'#343831')+
 `<image href="img/hero-man.webp" x="742" y="60" width="390" height="550" preserveAspectRatio="xMidYMid slice"/>`+
 line('M182 60H347L100 610H68V310ZM405 60H456L210 610H159ZM884 60H1038L795 610H742V380Z','none',0,'','#eeeae10b')+
 mark(341,156,105,chalk)+word(392,379,158,chalk)+txt(394,454,'MADE-TO-MEASURE JACKETS',18,chalk,'middle')+
 line('M68 546Q292 484 719 533M742 535Q926 550 1132 503',chalk,1.7,'10 6')+
 line('M68 574Q304 508 719 559M742 561Q963 572 1132 522M616 521L612 580',chalk,4)+cross(614,550,13)+
 rect(719,45,23,573,olive)+rect(1060,319,8,121,kraft)+rect(24,623,1152,21,'#454a35')+line('M0 675H1200','#414632',3)+
 line('M28 622V20H1172V622M730 45V618','#767c60',2);
const pieces=[['Woven label',woven],['Hang tag',tag],['Fitting sheet',print,900,654],['Garment bag',bag],['Pattern box',box],['Swatch card',swatch],['Inlay card',inlay],['Shop window',shop,1200,700]];
put('#pieces',pieces.map(([title,art,w=600,h=676],i)=>`<figure class="${w>600?'wide':''}"><button class="inspect" aria-label="Enlarge ${title}"><span data-measure>${svg(w,h,art,title)}</span></button><figcaption class="row">0${i+1} &nbsp; / &nbsp; ${title}<span aria-hidden="true">↗</span></figcaption></figure>`).join(''));
const modal=document.createElement('dialog');
modal.innerHTML='<form method="dialog" class="row mono"><span></span><button>Close ×</button></form><div></div>';
document.body.appendChild(modal);
document.querySelectorAll('.inspect').forEach(btn=>btn.onclick=()=>{
 const src=btn.querySelector('svg'),copy=src.cloneNode(true);
 const title=src.getAttribute('aria-label');
 modal.setAttribute('aria-label',title);
 modal.querySelector('span').textContent=title;
 modal.lastElementChild.replaceChildren(copy);
 modal.showModal();
 modal.scrollTop=0;
 modal.lastElementChild.scrollLeft=0;
 if(modal.lastElementChild.scrollWidth>modal.lastElementChild.clientWidth)
   modal.querySelector('span').textContent+='   /   Swipe ↔';
});
modal.onclick=e=>{if(e.target===modal)modal.close()};
put('#ideaSheet',svg(600,750,ground(kraft,600,750)+ruler(38,78,72)+txt(570,48,'CM–014  /  FRONT',15,ink,'end')+
 group('translate(283 47) scale(1.79)',drawing(0))+line('M187 344H94M350 261H460M351 372H460',ink)+
 txt(94,325,'−1.8 cm',16)+txt(464,257,'+2.0 cm',16)+txt(464,368,'+1.0 cm',16)+
 mark(32,676,53)+line('M225 700H280',ink,2,'6 5')+txt(290,704,'PATTERN',14)+line('M410 700H465',chalk,3)+txt(475,704,'CHALK',14),'Front view with a shorter sleeve, more room at the waist and a longer hem.'));
document.querySelector('.labelphoto').insertAdjacentHTML('beforeend',svg(561,701,
 group('matrix(.463 .053 -.113 .502 291 167)',label(0,0,400))+
 group('matrix(.97 .16 -.2 .94 269 322)',mark(15,18,26)+txt(135,33,'INLAYS / CM–014',8,ink,'end')+
 txt(14,74,'There’s extra cloth',17,ink,'start','Instrument')+txt(14,96,'in these seams.',17,ink,'start','Instrument')+
 line('M14 112H134',ink,.65)+txt(14,132,'SIDE SEAMS    3 cm',8)+txt(14,149,'CENTRE BACK   4 cm',8)+txt(14,166,'SLEEVE HEMS   5 cm',8)),'Woven Atelier label and inlay record'));
document.querySelector('.bagphoto').insertAdjacentHTML('beforeend',svg(561,701,group('matrix(1 0 .2 1 259 206)',mark(7,11,10)+word(12,28,6)+line('M0 41H24',ink,.5,'2 1')+txt(12,53,'CM–014',3,ink,'middle')),'Printed pattern number'));
const phoneHead=(i,title,c)=>mark(24,43,29,c)+txt(295,61,'FITTING   0'+i+' / 04',11,c,'end')+
 txt(23,127,title,42,c,'start','Instrument');
const action=(title,c=ink,bg=chalk)=>rect(20,582,280,51,bg,'rx="26"')+txt(160,613,title,16,c,'middle','DM');
const scanFrame=line('M49 218V193H73M247 193H271V218M49 486V511H73M247 511H271V486',chalk,2)+
 line('M49 326H271M160 193V501',chalk,.8,'4 5')+cross(160,326,8);
const stages=[
 ground(ink,320,665)+phoneHead(1,'Take your scan',chalk)+
 `<image href="img/hero-man.webp" x="20" y="158" width="280" height="377" preserveAspectRatio="xMidYMid slice"/>`+scanFrame+
 txt(160,561,'Stand back until your feet show.',14,chalk,'middle','DM')+action('Start scan'),
 ground(chalk,320,665)+phoneHead(2,'Your shape',ink)+ruler(24,165,44)+
 txt(46,171,'182 cm',12)+line('M40 517H295',ink,.65)+
 '<g id="model" transform="translate(165 165) scale(1.92)"></g>'+
 txt(160,555,'←   DRAG TO TURN   →',12,ink,'middle')+action('Mark fitting sheet',chalk,ink),
 ground(kraft,320,665)+phoneHead(3,'Your fitting sheet',ink)+
 group('translate(162 149) scale(1.58)',drawing(0))+
 rect(0,456,320,209,kraft)+rect(0,456,320,209,'url(#paper)')+
 line('M19 456H301M20 505H300M20 549H300',ink,.7)+txt(20,488,'SLEEVE',12)+txt(297,488,'−1.8 cm',15,ink,'end')+
 txt(20,533,'WORN',12)+txt(297,533,'Open, over a knit',15,ink,'end','DM')+
 action('Send to workroom',chalk,ink),
 ground(olive,320,665)+phoneHead(4,'Sent to the',chalk)+txt(23,172,'workroom',42,chalk,'start','Instrument')+
 group('translate(99 210) scale(.59)',rect(0,0,216,300,chalk)+dust(216,300)+group('translate(13 24) scale(.70)',pattern)+mark(151,237,45))+
 ['Body scan','Fitting sheet','Paper pattern'].map((v,i)=>line('M20 '+(421+i*46)+'H300',chalk,.7)+txt(20,451+i*46,v,16,chalk,'start','DM')+txt(298,451+i*46,['OBJ','PDF','PDF'][i],12,chalk,'end')).join('')+
 action('Download files  ↓')
];
put('#phones',stages.map((a,i)=>`<div class="phone"><div data-measure ${i===1?'id="turn" tabindex="0" role="slider" aria-label="Rotate the body scan" aria-valuemin="0" aria-valuemax="359"':''}>${svg(320,665,a,['Take your scan','Your shape','Mark your fitting sheet','Sent to the workroom. Download files.'][i])}</div></div>`).join(''));
const avatar=svg(64,64,rect(0,0,64,64,chalk)+mark(9,14,46),'Atelier');
const profileTop=`<div class="account">${avatar}<strong>atelier</strong><span>•••</span></div>`;
const photo=(name,alt)=>`<img loading="lazy" src="img/wild-${name}.webp" alt="${alt}">`;
const socialPrint=(i)=>svg(480,600,ground([olive,kraft,ink][i],480,600)+
 (i===0?mark(192,212,96,chalk)+word(240,374,108,chalk):i===1?group('translate(245 59) scale(1.4)',drawing(0)):
 line('M0 345Q240 254 480 302',chalk,3,'12 8')+line('M0 394Q210 286 480 323M306 269L301 357',chalk,6)+cross(304,316,19)),['Atelier','The fitting sheet','Chalk line'][i]);
const profile=`<div class="profile media" data-measure>
<div class="row"><strong>atelier</strong><span>•••</span></div>
<div class="bio">${avatar}<div><strong>Atelier</strong><br>Made-to-measure jackets.<br>Fittings by phone.</div></div>
<div class="feed">${photo('open','Jacket worn open')+socialPrint(1)+photo('chalk','Cutting the cloth')+socialPrint(2)+photo('years','Inside the lining')+socialPrint(0)+photo('bag','At the door')+socialPrint(0)+photo('sheet','The printed sheet')}</div></div>`;
const launch=`<div class="media" data-measure>${profileTop}<div class="post">${photo('open','Launch portrait')}<span>Atelier</span></div><p><b>atelier</b> &nbsp; The jacket you wear open. Cut that way from the start.</p></div>`;
const slides=[
 photo('sheet','The fitting sheet on the workbench'),
 socialPrint(1),photo('chalk','A cutter follows the new line')];
const carousel=`<div class="media" data-measure>${profileTop}<div class="post slides">${slides.map((v,i)=>`<div ${i?'hidden':''}>${v}</div>`).join('')}</div>
<div class="row"><button aria-label="Previous slide">←</button><output>01 / 03</output><button aria-label="Next slide">→</button></div>
<p aria-live="polite">Start with a jacket you love.</p></div>`;
const story=`<div class="story media" data-measure>${photo('open','Jacket over a knit')}${profileTop}
<div>How much<br><em>cuff?</em></div>${svg(320,570,line('M0 454Q54 425 141 435',chalk,1,'4 4')+line('M0 446Q59 414 141 425',chalk,2)+cross(79,422,8)+txt(160,528,'MARK YOUR SHEET   ↗',12,chalk,'middle'),'Sleeve chalk')}</div>`;
put('#kit',[profile,launch,carousel,story].map((v,i)=>`<figure><div class="stage">${v}</div><figcaption>${['Profile','Launch post','Carousel','Story'][i]}</figcaption></figure>`).join(''));
let current=0;
document.querySelectorAll('.media button').forEach((b,i)=>b.onclick=()=>{
 current=(current+(i?1:2))%3;
 document.querySelectorAll('.slides>div').forEach((s,n)=>s.hidden=n!==current);
 document.querySelector('.media output').value='0'+(current+1)+' / 03';
 document.querySelector('.media p[aria-live]').textContent=['Start with a jacket you love.','Mark how much cuff you show.','The cutter follows your line.'][current];
});
})();
