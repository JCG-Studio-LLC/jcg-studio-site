(() => {
const C={r:'#103D2E',c:'#F0EFDC',m:'#95B982',f:'#20332C',y:'#F6AC30'};
let uid=0;
const svg=(w,h,body,label)=>`<svg class="object-svg" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${body}</svg>`;
const text=(x,y,s,cls='',fill='')=>`<text x="${x}" y="${y}" class="${cls}"${fill?` style="fill:${fill}"`:''}>${s}</text>`;
const logo=(x,y,w=160,color=C.c)=>`<use href="#lockup" x="${x}" y="${y}" width="${w}" height="${w/3.9}" style="color:${color}"/>`;
const word=(x,y,w=160,color=C.c)=>`<use href="#word" x="${x}" y="${y}" width="${w}" height="${w*90/280}" style="color:${color}"/>`;
const mark=(x,y,w=50,color=C.c)=>`<use href="#mark" x="${x}" y="${y}" width="${w}" height="${w}" style="color:${color}"/>`;
const route=(x,y,w,h,gap=15,angle=0,color=C.m,obstacles=[])=>`<g transform="translate(${x} ${y})" style="color:${color}">${acreRoute({w,h,gap,angle,obstacles,id:'piece-route-'+uid++})}</g>`;
const barcode=(x,y,w=95,h=24,color=C.r)=>`<g fill="${color}">${Array.from({length:31},(_,i)=>`<rect x="${x+i*w/31}" y="${y}" width="${i%3===0?2.3:1}" height="${h}"/>`).join('')}</g>`;
const qr=(x,y,size=40)=>{let cells='';for(let a=0;a<13;a++)for(let b=0;b<13;b++){let corner=(a<5&&b<5)||(a>7&&b<5)||(a<5&&b>7);let u=a>7?a-8:a,v=b>7?b-8:b;let on=corner?(u===0||u===4||v===0||v===4||(u===2&&v===2)):((a*7+b*11+a*b)%5<2);if(on)cells+=`<rect x="${x+a*size/13}" y="${y+b*size/13}" width="${size/13}" height="${size/13}"/>`;}return `<g fill="${C.r}">${cells}</g>`;};
const mount=(id,w,h,body,label)=>{document.getElementById(id).innerHTML=svg(w,h,body,label)};
mount('box-stage',1100,540,`
<ellipse cx="530" cy="470" rx="470" ry="20" fill="${C.f}" opacity=".10"/>
<g data-palette-sample style="color:${C.c}"><path d="M55 105L745 105L745 460L55 460Z" fill="${C.r}"/><path d="M745 105L1035 72V426L745 460Z" fill="${C.c}"/>
<path d="M55 105L345 72H1035L745 105Z" fill="${C.m}"/>
<path d="M55 105H745V460M745 105L1035 72" stroke="${C.f}" stroke-width="1" fill="none"/>
${route(425,123,300,314,17,90,C.m,[{x:65,y:100,w:170,h:70,r:35}])}
${word(83,140,290)}${text(90,290,'Robot lawn mower','medium')}${text(90,317,'For one to three acres','label')}
<path d="M90 359H385" stroke="${C.c}" stroke-width=".7"/>${text(90,385,'A LAWN BY THE HOUSE.','smono label')}${text(90,405,'PATHS THROUGH THE MEADOW.','smono label')}
${mark(535,229,65)}${text(95,443,'ACRE / 01','smono small')}${text(635,443,'THIS WAY UP ↑','smono small')}
<g transform="matrix(1,-.115,0,1,767,124)" style="color:${C.r}">${logo(10,0,150,C.r)}${text(10,76,'Acre / 01','medium')}${text(10,99,'Autonomous lawn mower','label')}
<path d="M10 126H236" stroke="${C.r}" stroke-width=".7"/>${text(10,153,'INSIDE','smono small')}${text(10,177,'01   Acre mower','label')}${text(10,197,'02   Charging dock','label')}${text(10,217,'03   Power supply','label')}${text(10,237,'04   Setup &amp; care','label')}
${barcode(10,271,115,27)}${text(10,311,'ACRE—01 / RACING','smono small')}${text(179,299,'↑ ↑','medium')}
</g><path d="M370 73L402 73L112 105H80Z" fill="${C.c}" opacity=".8"/></g>`, 'Acre shipping box: racing-green front with a fresh mowing route and cream inventory side panel');
mount('quick-stage',550,570,`
<path d="M43 45H505V526H43Z" fill="${C.f}" opacity=".08" transform="translate(6 8)"/>
<g data-palette-sample style="color:${C.r}"><rect x="43" y="45" width="462" height="481" fill="${C.c}"/>
${logo(68,68,120,C.r)}${text(385,93,'START HERE','smono small')}
<path d="M68 120H478" stroke="${C.r}" stroke-width=".7"/>
${text(68,165,'A little setup.','big')}${text(68,207,'A lot of outside.','big')}
${route(65,235,205,185,13,0,C.m,[{x:55,y:47,w:92,h:90,r:14}])}
<rect x="132" y="290" width="68" height="58" rx="10" fill="${C.r}"/><rect x="140" y="296" width="52" height="13" rx="4" fill="${C.f}"/><path d="M143 348V376H190V348" fill="none" stroke="${C.r}" stroke-width="3"/><path d="M155 360H178" stroke="${C.y}" stroke-width="3"/>
${text(296,253,'01','smono label')}${text(296,276,'Set up the dock.','medium')}${text(296,296,'Keep the approach clear.','small')}
${text(296,326,'02','smono label')}${text(296,349,'Mark your boundaries.','medium')}${text(296,369,'Show Acre where to mow.','small')}
${text(296,399,'03','smono label')}${text(296,422,'Draw your paths.','medium')}${text(296,442,'Leave the rest to grow.','small')}
<path d="M68 466H478" stroke="${C.r}" stroke-width=".7"/>${text(68,492,'OPEN THE ACRE APP →','smono label')}${text(383,492,'01 / SETUP','smono small')}
</g>`, 'Cream quick-start card with dock illustration and three printed setup steps');
mount('manual-stage',550,570,`
<path d="M111 44H456V530H111Z" fill="${C.f}" opacity=".12" transform="translate(8 8)"/>
<g data-palette-sample style="color:${C.c}"><path d="M98 40H450V522H98Z" fill="${C.r}"/><path d="M98 40H109V522H98Z" fill="${C.f}"/>
${word(132,65,180)}${text(137,177,'Setup','big')}${text(137,222,'&amp; care.','big')}${text(137,252,'A little attention goes a long way.','label')}
${route(130,280,288,180,14,0,C.m,[{x:95,y:43,w:95,h:85,r:40}])}${mark(246,330,56)}
<path d="M134 480H414" stroke="${C.c}" stroke-width=".6"/>${text(137,502,'ACRE / OWNER’S MANUAL','smono small')}${text(382,502,'01','smono small')}
</g>`, 'Acre setup and care manual with racing-green cover and continuous route motif');
mount('dock-stage',1100,450,`
<g style="color:${C.r}">${text(25,35,'HOME, AT THE END OF EVERY ROUTE.','smono label')}
<ellipse cx="550" cy="386" rx="420" ry="16" fill="${C.f}" opacity=".12"/>
<g data-palette-sample><path d="M175 330H925L975 372Q982 382 968 383H132Q118 382 125 372Z" fill="${C.f}"/><path d="M196 334H904L936 362H164Z" fill="none" stroke="${C.m}" stroke-width="1.2"/>
${text(470,357,'KEEP APPROACH CLEAR','smono small',C.c)}<path d="M430 352L446 344L462 352M446 344V362" fill="none" stroke="${C.c}" stroke-width="1.6"/>
<path d="M392 330V170Q392 128 434 128H666Q708 128 708 170V330Z" fill="${C.r}"/>
<path d="M368 150Q368 104 414 100H686Q732 104 732 150Q732 160 722 160H378Q368 160 368 150Z" fill="${C.c}"/>
${route(410,174,280,140,12,0,C.m,[{x:52,y:28,w:176,h:52,r:8}])}${word(472,205,156)}
<rect x="512" y="296" width="76" height="4" rx="2" fill="${C.y}"/>
<rect x="470" y="318" width="26" height="12" rx="2" fill="${C.c}"/><rect x="604" y="318" width="26" height="12" rx="2" fill="${C.c}"/>
</g><path d="M734 132H860V112" stroke="${C.r}" stroke-width=".8" fill="none"/><circle cx="734" cy="132" r="3" fill="${C.r}"/>
${text(815,80,'The home line.','medium')}${text(815,104,'The route wraps the housing.','small')}
<path d="M630 324H860V300" stroke="${C.r}" stroke-width=".8" fill="none"/><circle cx="630" cy="324" r="3" fill="${C.r}"/>${text(815,268,'Two contacts.','medium')}${text(815,292,'Acre parks itself to charge.','small')}
${text(25,420,'ACRE / CHARGING DOCK','smono small')}${text(966,420,'FRONT ELEVATION','smono small')}</g>`, 'Charging dock: a racing-green tower with a cream canopy, route artwork round the wordmark, marigold charging light and a low ramp with a clear approach');
mount('decal-stage',550,570,`
<g style="color:${C.r}">${text(25,32,'BODY / IDENTITY &amp; STATUS','smono small')}
<g data-palette-sample><path d="M55 96Q42 75 80 67H463Q488 68 484 98L452 290Q448 314 418 319L128 348Q95 352 89 325Z" fill="${C.r}"/><path d="M80 67H463L449 111L94 140Z" fill="${C.c}"/>
${route(115,154,322,145,12,0,C.m,[{x:103,y:24,w:192,h:66,r:12}])}${word(224,185,180)}<rect x="118" y="149" width="72" height="4" rx="2" fill="${C.y}"/>
<path d="M89 325L128 348L418 319L452 290" fill="none" stroke="${C.f}" stroke-width="7"/>
<circle cx="84" cy="91" r="3" fill="${C.f}"/><circle cx="462" cy="88" r="3" fill="${C.f}"/>
</g><path d="M155 152L62 383H26" fill="none" stroke="${C.r}" stroke-width=".7"/>
${text(25,412,'ONE THIN LINE.','smono label')}${text(25,437,'A visible status, without the noise.','label')}
<rect x="25" y="467" width="108" height="3" rx="2" fill="${C.y}"/>${text(25,495,'MOWING','smono small')}
<rect x="207" y="467" width="108" height="3" rx="2" fill="${C.y}" opacity=".5"/>${text(207,495,'CHARGING','smono small')}
<rect x="389" y="467" width="108" height="3" rx="2" fill="${C.f}"/>${text(389,495,'RESTING','smono small')}
${text(25,545,'DECAL / MATTE CREAM ON RACING GREEN','smono small')}</g>`, 'Robot body panel with Acre decal, route artwork and thin marigold status light');
mount('sign-stage',550,570,`
<ellipse cx="277" cy="536" rx="150" ry="11" fill="${C.f}" opacity=".1"/><path d="M176 275V534M376 275V534" stroke="${C.f}" stroke-width="7"/>
<g data-palette-sample style="color:${C.c}"><rect x="64" y="56" width="424" height="320" rx="3" fill="${C.r}"/>
${word(88,76,135)}${text(92,173,'The long','big')}${text(92,218,'grass stays.','big')}
${route(321,78,143,198,14,90,C.m)}
<path d="M64 290H488V376H64Z" fill="${C.c}"/>${text(90,326,'A lawn where you walk.','medium',C.r)}${text(90,351,'A meadow everywhere else.','medium',C.r)}
<circle cx="79" cy="71" r="3" fill="${C.c}"/><circle cx="473" cy="71" r="3" fill="${C.c}"/>
</g>`, 'Acre yard sign on two dark stakes, reading The long grass stays');
mount('retail-stage',1100,700,`
<g style="color:${C.r}">${text(26,34,'ACRE / MEET THE MOWER','smono label')}
<ellipse cx="535" cy="650" rx="448" ry="20" fill="${C.f}" opacity=".12"/>
<g data-palette-sample><path d="M112 65H617V514H112Z" fill="${C.r}"/><path d="M617 65L650 79V528L617 514Z" fill="${C.f}"/>
${word(151,95,240)}${text(155,231,'Keep a lawn','big',C.c)}${text(155,277,'near the house.','big',C.c)}${text(155,319,'Mow paths through the rest.','medium',C.c)}
${route(145,355,439,135,12,0,C.m,[{x:286,y:20,w:115,h:85,r:5}])}${mark(460,388,55)}
<path d="M112 514H650L837 615H62Z" fill="${C.m}"/><path d="M62 615H837V647H62Z" fill="${C.r}"/><path d="M837 615L862 588V625L837 647Z" fill="${C.f}"/>
<path d="M128 538H603L726 595H132Q101 595 109 580L128 552H591L659 584H174Q154 584 162 573H568" fill="none" stroke="${C.r}" stroke-width="1.5"/>
${text(90,637,'MEET YOUR NEW SATURDAY.','smono small',C.c)}${text(658,637,'ACRE / 01','smono small',C.c)}
</g><g data-palette-sample><rect x="262" y="508" width="58" height="92" rx="18" fill="${C.f}"/><rect x="500" y="508" width="58" height="92" rx="18" fill="${C.f}"/>
<path d="M298 520Q298 486 334 482H486Q522 486 522 520V572Q522 588 506 588H314Q298 588 298 572Z" fill="${C.r}"/>
<path d="M330 484Q340 452 372 450H448Q480 452 490 484Z" fill="${C.c}"/><rect x="392" y="432" width="36" height="20" rx="6" fill="${C.f}"/>
<rect x="372" y="532" width="76" height="4" rx="2" fill="${C.y}"/>${word(375,548,70)}</g>
<path d="M852 325L878 339V600H852Z" fill="${C.f}"/><path d="M758 269H967L1002 367H791Z" fill="${C.r}"/>
<g data-palette-sample><path d="M768 274H959L987 355H795Z" fill="${C.c}"/>${word(788,281,70,C.r)}${text(870,304,'YOUR GROUNDS.','smono small')}${text(875,320,'YOUR WAY.','smono small')}<path d="M802 326H851L858 342H807Z" fill="${C.m}"/>${text(871,341,'Draw a path →','small')}</g>
${text(895,437,'Try the route.','medium')}${text(895,464,'Draw on the in-store screen.','label')}${text(895,486,'See how Acre finds its way.','label')}
</g>`, 'Retail display with a green Acre backboard, route-covered base, real mower and app demonstration pedestal');
const mapBase=()=>`<rect width="260" height="245" fill="#dce2c9"/><path d="M16 18L190 9L244 48L236 213L189 231L24 220Z" fill="${C.m}" stroke="${C.r}" stroke-width="1.5" stroke-dasharray="4 3"/>
<path d="M27 28H100V82H143V135H26Z" fill="${C.c}" opacity=".85"/><rect x="35" y="39" width="53" height="35" rx="3" fill="${C.r}"/><path d="M34 38L62 24L90 38" fill="${C.f}"/><text x="45" y="62" fill="${C.c}" font-family="Departure" font-size="7">HOME</text>
<g class="map-tree"><circle cx="191" cy="54" r="20"/><circle cx="210" cy="73" r="16"/><circle cx="196" cy="83" r="17"/><circle cx="57" cy="173" r="17"/><circle cx="45" cy="190" r="15"/><circle cx="69" cy="195" r="18"/></g>
<g fill="${C.r}" opacity=".2">${Array.from({length:65},(_,i)=>{let x=110+(i*37)%115,y=90+(i*23)%120;return `<path d="M${x} ${y}v-3m0 2l-2-2" fill="none" stroke="${C.r}" stroke-width=".65"/>`}).join('')}</g>
<rect x="90" y="77" width="12" height="10" rx="2" fill="${C.f}"/><text x="27" y="240" font-family="Departure" font-size="7" fill="${C.r}">N ↑</text><path d="M209 233H238M209 230V236M238 230V236" stroke="${C.r}" stroke-width="1"/>`;
let saved='M97 86C134 83 173 106 179 138S214 190 185 203S113 205 122 173S145 136 108 125';
const titles=['Your grounds','Draw a path','Mowing','Back at the dock'];
const subtitles=['LAWN + MEADOW PATHS','TRACE WHERE YOU WANT TO WALK','ACRE IS FOLLOWING YOUR ROUTE','READY WHEN YOU ARE'];
const buttons=['Draw path','Save path','Pause mowing','Start mowing'];
const secondary=['Edit boundaries','Undo path','Return to dock','View saved route'];
const states=['01 / The grounds','02 / Make a path','03 / Follow along','04 / Home again'];
const phones=document.getElementById('phones');
phones.innerHTML=titles.map((title,i)=>`<div class="phone-unit" id="phone-${i}"><div class="phone-label mono"><span>${states[i]}</span><span>↘</span></div><article class="phone" data-palette-sample><div class="phone-status mono">9:41 <span>▰ ▰</span></div><div class="phone-header"><svg viewBox="0 0 280 90" aria-label="Acre"><use href="#word"/></svg><span>MY ACRE ○</span></div><h3 class="phone-title">${title}</h3><p class="phone-subtitle">${subtitles[i]}</p><div class="phone-map"><svg viewBox="0 0 260 245" ${i===1?'data-draw tabindex="0" role="img" aria-label="Draw a path on this map with a finger or pointer. Use arrow keys to extend the path."':'role="img" aria-label="Map of the lawn and meadow paths"'}>${mapBase()}<path class="saved-route" d="${saved}" fill="none" stroke="${C.c}" stroke-width="15" stroke-linecap="round"/><path class="route-trace" d="${saved}" fill="none" stroke="${C.r}" stroke-width="1.5" stroke-dasharray="${i===1?'4 4':'none'}"/>${i===2?`<g id="app-robot" transform="translate(179 138)"><circle r="10" fill="${C.r}"/><rect x="-5" y="-6" width="10" height="12" rx="3" fill="${C.c}"/><path d="M-4-5H4" stroke="${C.y}" stroke-width="2"/></g>`:''}${i===3?`<circle cx="96" cy="82" r="12" fill="${C.r}"/><path d="M90 82l4 4 7-8" stroke="${C.c}" stroke-width="2" fill="none"/>`:''}</svg></div><div class="phone-info"><span>${i===2?'● Mowing':i===3?'● Docked':'── Lawn   ··· Boundary'}</span><span>${i===1?'One continuous route':i===3?'Charging':'Home grounds'}</span></div><button data-action="primary" data-phone="${i}">${buttons[i]}</button><button class="secondary" data-action="secondary" data-phone="${i}">${secondary[i]}</button></article></div>`).join('');
const phone=i=>document.querySelector(`#phone-${i} .phone`);
const announce=(i,t)=>{phone(i).querySelector('.phone-subtitle').textContent=t};
const go=i=>{document.getElementById('phone-'+i).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});phone(i).querySelector('button').focus({preventScroll:true})};
let points=[],previous=[],drawing=false,running=false,paused=false,progress=0,lastTime=0,raf=0,returning=false,returnFrom=1;
const drawMap=document.querySelector('[data-draw]');
const drawPath=()=>points.length>1?'M'+points.map(p=>p.join(' ')).join('L'):saved;
const setDraw=()=>{for(const p of drawMap.querySelectorAll('.saved-route,.route-trace'))p.setAttribute('d',drawPath())};
const point=e=>{const r=drawMap.getBoundingClientRect();return [Math.max(20,Math.min(233,(e.clientX-r.left)*260/r.width)),Math.max(90,Math.min(216,(e.clientY-r.top)*245/r.height))]};
drawMap.addEventListener('pointerdown',e=>{previous=points.slice();points=[[97,86],point(e)];drawing=true;drawMap.setPointerCapture(e.pointerId);setDraw();announce(1,'DRAWING YOUR PATH')});
drawMap.addEventListener('pointermove',e=>{if(drawing){const p=point(e),last=points.at(-1);if(Math.hypot(p[0]-last[0],p[1]-last[1])>3){points.push(p);setDraw()}}});
for(const ev of ['pointerup','pointercancel'])drawMap.addEventListener(ev,()=>{drawing=false;announce(1,'PATH DRAWN · SAVE WHEN READY')});
drawMap.addEventListener('keydown',e=>{const moves={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]};if(!moves[e.key])return;e.preventDefault();if(!points.length)points=[[97,86]];previous=points.slice();const last=points.at(-1),d=moves[e.key];points.push([Math.max(20,Math.min(233,last[0]+d[0])),Math.max(90,Math.min(216,last[1]+d[1]))]);setDraw();announce(1,'PATH DRAWN · SAVE WHEN READY')});
function syncRoute(){for(const p of document.querySelectorAll('.saved-route,.route-trace'))p.setAttribute('d',saved)}
function setMowingState(label){phone(2).querySelector('.phone-title').textContent=label;phone(2).querySelector('.phone-info>span').textContent='● '+label;phone(2).querySelector('[data-action="primary"]').textContent=running&&!paused?'Pause mowing':'Resume mowing'}
function tick(now){if(!running||paused)return;const path=phone(2).querySelector('.route-trace'),len=path.getTotalLength();const dt=lastTime?Math.min(now-lastTime,60):0;lastTime=now;progress=Math.min(1,progress+dt/(returning?5000:20000));const p=path.getPointAtLength((returning?returnFrom*(1-progress):progress)*len);document.getElementById('app-robot').setAttribute('transform',`translate(${p.x} ${p.y})`);if(progress<1)raf=requestAnimationFrame(tick);else if(!returning){returning=true;returnFrom=1;progress=0;setMowingState('Returning');announce(2,'ROUTE COMPLETE · HEADING HOME');raf=requestAnimationFrame(tick)}else{running=false;setMowingState('Docked');phone(2).querySelector('[data-action="primary"]').textContent='Start mowing';announce(2,'BACK AT THE DOCK');announce(3,'ROUTE COMPLETE · CHARGING');phone(3).querySelector('.phone-title').textContent='Back at the dock';phone(3).querySelector('.phone-info>span').textContent='● Docked';phone(3).querySelector('[data-action="primary"]').textContent='Start mowing'}}
function start(){cancelAnimationFrame(raf);running=true;paused=false;returning=false;progress=0;lastTime=0;setMowingState('Mowing');announce(2,'ACRE IS FOLLOWING YOUR ROUTE');announce(3,'ACRE IS OUT MOWING');phone(3).querySelector('.phone-title').textContent='Out on the grounds';phone(3).querySelector('.phone-info>span').textContent='● Mowing';phone(3).querySelector('[data-action="primary"]').textContent='View live route';raf=requestAnimationFrame(tick)}
phones.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.phone,primary=b.dataset.action==='primary';if(i===0){if(primary)go(1);else{const boundary=phone(0).querySelector('.phone-map svg>path');const edit=b.textContent==='Edit boundaries';boundary.setAttribute('stroke-width',edit?'4':'1.5');b.textContent=edit?'Save boundaries':'Edit boundaries';announce(0,edit?'TAP THE MAP TO SET YOUR BOUNDARY':'BOUNDARY SAVED');if(!edit){const d=boundary.getAttribute('d');for(let j=1;j<4;j++)phone(j).querySelector('.phone-map svg>path').setAttribute('d',d)}}}if(i===1){if(primary){saved=drawPath();syncRoute();cancelAnimationFrame(raf);running=false;paused=false;setMowingState('Ready to mow');phone(2).querySelector('[data-action="primary"]').textContent='Start mowing';announce(1,'PATH SAVED · READY TO MOW');announce(2,'YOUR NEW ROUTE IS READY');b.textContent='Path saved ✓';setTimeout(()=>b.textContent='Save path',2200)}else{points=previous;previous=[];setDraw();announce(1,points.length?'LAST STROKE UNDONE':'READY FOR A NEW PATH')}}if(i===2){if(primary){if(!running){start();return}paused=!paused;lastTime=0;setMowingState(paused?'Paused':returning?'Returning':'Mowing');announce(2,paused?'ROUTE PAUSED · READY TO RESUME':'ACRE IS FOLLOWING YOUR ROUTE');if(!paused)raf=requestAnimationFrame(tick)}else{cancelAnimationFrame(raf);returnFrom=running?(returning?returnFrom*(1-progress):progress):0;running=true;paused=false;returning=true;progress=0;lastTime=0;setMowingState('Returning');announce(2,'RETURNING TO THE DOCK');raf=requestAnimationFrame(tick)}}if(i===3){if(primary){if(!running)start();go(2)}else{go(0);announce(0,'YOUR SAVED ROUTE')}}});
phone(0).querySelector('.phone-map svg').addEventListener('click',e=>{if(phone(0).querySelector('.secondary').textContent!=='Save boundaries')return;const r=e.currentTarget.getBoundingClientRect();const x=Math.max(235,Math.min(245,(e.clientX-r.left)/r.width*260));e.currentTarget.querySelector('path').setAttribute('d',`M16 18L${x-45} 9L${x} 48L${x-8} 213L${x-55} 231L24 220Z`);announce(0,'BOUNDARY ADJUSTED · SAVE WHEN READY')});
if(typeof IntersectionObserver!=='undefined'){const liveObserver=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){if(!matchMedia('(prefers-reduced-motion: reduce)').matches)start();else{setMowingState('Ready to mow');phone(2).querySelector('[data-action="primary"]').textContent='Start mowing'}liveObserver.disconnect()}},{threshold:.5});liveObserver.observe(phone(2));}
const slides=['Start with the<br>lawn you use.','Leave the grass<br>beyond it to grow.','Draw paths through<br>the longer grass.','Acre plans a route<br>and mows it.','Keep the edges crisp<br>as the meadow grows.'];
let slide=0;
function renderSlide(){const canvas=slide%2===1;const fg=canvas?C.r:C.c,bg=canvas?C.c:C.r;document.getElementById('carousel-art').style.background=bg;document.getElementById('carousel-art').style.color=fg;document.getElementById('carousel-art').innerHTML=svg(800,420,route(390,14,390,330,18,slide%2?0:90,canvas?C.m:C.m,[{x:70,y:85,w:200,h:130,r:60}]),'Mowing route illustration')+`<p>${slides[slide]}</p><span class="mono">THE ACRE WAY / ${String(slide+1).padStart(2,'0')}</span><svg class="logo-small" viewBox="0 0 280 90" aria-label="Acre"><use href="#word"/></svg>`;document.getElementById('slide-count').textContent=`0${slide+1} / 05`}
document.getElementById('slide-prev').addEventListener('click',()=>{slide=(slide+4)%5;renderSlide()});document.getElementById('slide-next').addEventListener('click',()=>{slide=(slide+1)%5;renderSlide()});renderSlide();
(() => {
  const list = document.querySelector('[data-autos]'); if (!list) return;
  const tiles = [...list.querySelectorAll('.auto')], seen = new Set(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = null, timer = 0, last = -1;
  const first = (t) => JSON.parse(t.dataset.path)[0][1];
  const clear = (t) => { t.classList.remove('run'); t.querySelectorAll('.hit, .cur, .full').forEach((n) => n.classList.remove('hit', 'cur', 'full')); const e = t.querySelector('em'); e.classList.remove('in'); e.textContent = first(t); };
  const stop = () => { clearTimeout(timer); if (cur) clear(cur); cur = null; };
  function run(t) {
    stop(); cur = t; last = tiles.indexOf(t); t.classList.add('run');
    const nds = [...t.querySelectorAll('.nd')], lns = [...t.querySelectorAll('.ln')], em = t.querySelector('em'), path = JSON.parse(t.dataset.path);
    const say = (x) => { em.classList.remove('in'); void em.offsetWidth; em.textContent = x; em.classList.add('in'); };
    const go = (s) => { const [i, x] = path[s]; nds.forEach((n, k) => n.classList.toggle('cur', k === i)); nds[i].classList.add('hit'); say(x);
      if (s === path.length - 1) { timer = setTimeout(next, 2600); return; }
      const j = path[s + 1][0];
      timer = setTimeout(() => { for (let k = Math.min(i, j); k < Math.max(i, j); k++) lns[k].classList.add('full'); timer = setTimeout(() => go(s + 1), 400); }, 1500); };
    timer = setTimeout(() => go(0), 260);
  }
  function next() { stop(); if (calm) return; for (let k = 1; k <= tiles.length; k++) { const t = tiles[(last + k) % tiles.length]; if (seen.has(t)) return run(t); } }
  const io = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); if (cur && !seen.has(cur)) stop(); if (!cur && seen.size) next(); }, { threshold: .7 });
  tiles.forEach((t) => { io.observe(t); t.addEventListener('click', () => run(t)); t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && t !== cur) run(t); }); });
})();

const heroCanvas=document.querySelector('[data-meadow]');
heroCanvas.addEventListener('acre:draw',()=>{document.getElementById('draw-prompt').textContent='Your path. Acre’s next move.';document.querySelector('.hero-live').innerHTML='<i class="status-dot"></i> Following your route'});
document.getElementById('demo-path').addEventListener('click',()=>heroCanvas.dispatchEvent(new CustomEvent('acre:demo')));
})();
