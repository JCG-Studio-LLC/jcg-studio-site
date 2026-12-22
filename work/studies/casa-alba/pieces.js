const clay='#73331E', cotton='#F1D9B2', brass='#B87543', cacao='#35190F', paper='#F8ECDD';
const makers=[
  ['Colcha de algodón','Cotton bedspread','Taller Ruiz','San Pablo Villa de Mitla','Tejida en telar de pedal','Woven on a pedal loom','loom'],
  ['Taza de barro negro','Barro negro cup','Taller Cruz','San Bartolo Coyotepec','Barro bruñido a mano','Clay polished by hand','shop'],
  ['Llavero de latón','Brass key tag','Taller López','Oaxaca de Juárez','Latón estampado','Stamped brass','board'],
  ['Tapete de lana','Wool rug','Taller García','Teotitlán del Valle','Lana tejida a mano','Handwoven wool','room']
];
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function use(id,x,y,s=1,c='currentColor'){
  return `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})" fill="${c}"/>`;
}
function type(x,y,size,str,font='Crimson',track=0,anchor='middle',extra=''){
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" letter-spacing="${track}" text-anchor="${anchor}" ${extra}>${str}</text>`;
}
const mono=(x,y,size,str,track=1,anchor)=>type(x,y,size,str,'DM',track,anchor);
const line=(d,w=1,c='currentColor',extra='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const rect=(x,y,w,h,fill,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`;
const circle=(x,y,r,c,stroke='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`;
const artwork=(title,w,h,color,art)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}" color="${color}" fill="${color}"><title>${title}</title>${art}</svg>`;
const defs=$('.library defs');
const clothPattern=repeat(18,i=>`<path transform="translate(${i*60} 0)" d="M0 0h10v7h10v7h20V7h10V0h10v12h-5v3H45v7H15v-7H5v-3H0z"/>`);
defs.insertAdjacentHTML('beforeend',`
<pattern id="weave" width="6" height="6" patternUnits="userSpaceOnUse">
<path d="M0 1h3M4 4h2" stroke="${cacao}" opacity=".11"/><path d="M1 2v4M5 0v2" stroke="${paper}" opacity=".42"/></pattern>
<pattern id="thread" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="4" height="4" fill="${clay}"/><path d="M1 0v4" stroke="${brass}"/></pattern>
<g id="border">${clothPattern}<g transform="translate(0 49) scale(1 -1)">${clothPattern}</g></g>
<g id="agave">
${repeat(13,i=>`<g transform="rotate(${(i-6)*12}) scale(${.96-Math.abs(6-i)*.062})"><path d="M0 0Q-22-35 0 -112Q-3-44 0 0M2 0Q3-45 1-95Q20-25 2 0"/></g>`)}
</g>
<g id="court">
${line('M20 358V147a130 130 0 0 1 260 0v211M28 358V147a122 122 0 0 1 244 0v211M12 358h276M0 371h300M30 156h240M30 161h240M29 263h243M29 268h243',2)}
${repeat(4,i=>line(`M${36+i*59} 259v-59a25 25 0 0 1 50 0v59m-47 0v-59a22 22 0 0 1 44 0v59`,1.5))}
${repeat(7,i=>line(`M${35+38*i} 358l${(3-i)*16} -90`))}
${line('M29 283h242M29 304h242M29 329h242M28 151h244')}
${use('sun',83,32,.67)}
${use('agave',147,321,.87)}
<path d="M125 319h47l-6 24h-35z"/>
${line('M116 345h66M110 349h78',2)}
</g>
<g id="piece0">
${line('M35 160Q94 124 103 60M65 134Q52 90 31 91M90 103Q106 82 136 93',3)}
<path d="M70 131Q35 138 30 110Q55 111 70 131M87 114Q121 147 143 111Q116 99 87 114M95 84Q66 83 64 56Q84 58 95 84M97 81Q122 82 140 61Q111 59 97 81"/>
${line('M87 65C55 56 73 23 88 32C102 3 131 19 126 35C149 43 126 69 110 64M90 33Q82 49 101 66Q101 36 124 35M22 107C-9 88 12 74 20 77C21 51 49 58 46 78C67 78 58 103 49 109M20 77Q38 82 40 102Q36 80 46 78',3)}
</g>
<g id="piece1">
${line('M37 36C33 66 11 80 24 117Q32 143 62 148H109Q144 141 148 109C154 80 135 68 132 36M37 36a48 9 0 1 1 96 0a48 9 0 1 1-96 0M36 44Q81 60 134 44M32 59Q84 74 138 59M34 131Q84 145 136 131',3)}
${repeat(11,i=>line(`M${32+i*10} 72q${(i-5)*4} 25 1 54`,1.6))}
<ellipse cx="85" cy="36" rx="37" ry="5"/></g>
<g id="piece2" transform="rotate(22 85 90)">
${circle(77,31,22,'none','currentColor',4)}${line('M70 50v12M97 41l14 10M111 73v66h12m-12-12h10',5)}
${circle(114,62,13,'none','currentColor',4)}<rect x="46" y="57" width="51" height="108" rx="13" fill="none" stroke="currentColor" stroke-width="3"/>${use('stamp',52,85,.195)}
</g>
<g id="piece3" transform="translate(32 19)">
${line('M0 0h108v138H0zM6 0v138M102 0v138M55 26l40 42-40 43-42-43zM55 39l28 29-28 30-29-30zM54 53l16 15-16 16-16-16zM0 12h108M0 18h108M0 120h108M0 126h108',3)}
${repeat(17,i=>line(`M${6+i*6} 0v-12m0 150v12`,2))}
</g>`);

function plate(target,name,art,wide=false){
  $(target).insertAdjacentHTML('beforeend',`<figure class="plate ${wide?'wide':''}"><div class="art">${art}</div><figcaption>${name}</figcaption></figure>`);
}

plate('#hardware','01 &nbsp; Street sign &nbsp; / &nbsp; Cast brass',artwork('Casa Alba, Oaxaca · Entrance sign',1200,650,cotton,`
${rect(0,0,1200,650,clay)}
${use('brand',287,136,.8,cacao)}
${use('brand',284,132,.8,brass)}
${use('brand',282,128,.8,cotton)}
`),true);

function tag(x,front){
  return `<g transform="translate(${x} 225)">
  ${rect(3,6,205,410,cacao,48)}${rect(0,0,205,410,brass,48)}
  <rect x="3" y="3" width="199" height="404" fill="none" stroke="${cotton}" stroke-width="2" rx="46"/>
  ${circle(103,29,14,cacao,cotton,2)}
  ${circle(103,-74,71,'none',cacao,19)}${circle(103,-75,71,'none',brass,14)}${circle(103,-76,71,'none',cotton,2)}
  ${line('M103 31q-16-26 0-47',19,cacao,'stroke-linecap="round"')}${line('M103 29q-16-26 0-45',14,brass,'stroke-linecap="round"')}${line('M99 29q-16-26 0-45',2,cotton)}
  ${front ? use('stamp',34,126,.68)+use('letters',31,278,.18) : mono(103,93,12,'LLAVE / KEY',2)+type(102,266,208,'3','Instrument')+type(103,326,34,'Cantera','Crimson',1)}
  </g>`;
}
plate('#hardware','02 &nbsp; Room key &nbsp; / &nbsp; Both faces',artwork('Key 3, Cantera, front and back of brass tag',760,710,cacao,`
  ${rect(0,0,760,710,cotton)}
  ${tag(87,true)}${tag(476,false)}
  <g transform="translate(313,193) rotate(-13)" stroke="${cacao}" stroke-width="2">
  <path fill="${brass}" fill-rule="evenodd" d="M-12 60a48 48 0 1 1 24 0v241h32v22H28v18h16v22H12v6h-24zM-29 14a29 29 0 1 0 58 0a29 29 0 1 0-58 0"/>
  ${rect(-20,65,40,11,brass,5)}${rect(-20,79,40,11,brass,5)}
  ${line('M-6 94v270',3,cotton)}
  </g>
  ${line('M247 119Q285 122 310 172',15,cacao,'stroke-linecap="round"')}${line('M247 119Q285 122 310 172',11,brass,'stroke-linecap="round"')}
`));
plate('#hardware','03 &nbsp; Room door &nbsp; / &nbsp; Cantera',artwork('Brass door number 3, Cantera',760,710,brass,`
  ${rect(0,0,760,710,cacao)}
  ${line('M73 710V46h614v664M78 710V51h604v659M101 710V75h558v635',3,clay)}
  ${line('M93 710V64h574v646',1,brass)}
  ${use('stamp',317,113,.63)}
  ${type(380,491,348,'3','Instrument')}
  ${line('M306 527h148M273 540h214',5)}
  ${mono(380,596,23,'CANTERA',6)}
`));

plate('#paperwork','04 &nbsp; Letterhead &amp; envelope',artwork('Letterhead and envelope, Centro, Oaxaca de Juárez, México',800,810,clay,`
  ${rect(0,0,800,810,brass)}
  <g transform="translate(235,61)">
  ${rect(5,6,493,687,clay)}${rect(0,0,493,687,paper)}
  ${use('brand',180,39,.17)}
  ${line('M32 620h429M32 626h429',1)}
  ${type(246,655,17,'Centro, Oaxaca de Juárez, México')}
  </g>
  <g transform="translate(53 289) rotate(-8 255 137)">
  ${rect(5,6,508,274,cacao)}${rect(0,0,508,274,clay)}
  ${line('M0 274 194 126M508 274 314 126',1.5,brass)}
  <path d="M0 0h508v12L277 161q-23 15-46 0L0 12Z" fill="${cacao}"/>
  <path d="M0 0h508v7L277 155q-23 15-46 0L0 7Z" fill="${clay}"/>
  ${line('M0 7 231 155q23 15 46 0L508 7',1.5,brass)}
  ${circle(254,144,43,cotton)}${use('stamp',224,115,.30)}
  </g>
`));
plate('#paperwork','05 &nbsp; Welcome card &nbsp; / &nbsp; Room 3',artwork('Bilingual welcome card with an engraving of the courtyard',800,810,cotton,`
  ${rect(0,0,800,810,cacao)}
  <g transform="translate(36 126)">
  ${rect(0,0,364,558,clay)}${rect(364,0,364,558,paper)}
  ${use('court',40,65,.95)}
  ${use('letters',65,443,.295)}
  ${type(182,500,17,'OAXACA','Crimson',7)}
  <g fill="${clay}">
  ${use('stamp',516,33,.30,clay)}
  ${type(546,138,42,'Bienvenidos')}
  ${type(546,178,42,'a Casa Alba')}
  ${type(546,209,23,'Welcome to Casa Alba','Crimson',0,'middle','font-style="italic"')}
  ${line('M405 279h282M405 321h282m-266 6h250',1,clay)}
  ${mono(546,307,15,'HABITACIÓN 3 / ROOM 3 · CANTERA',.25)}
  ${['Por favor, al salir, cuelguen la','llave en el gancho 3 junto','a la entrada.','Please hang your key on hook 3','by the entrance when you go out.'].map((t,i)=>type(546,371+i*26+(i>2?18:0),21,t,'Crimson',0,'middle',i>2?'font-style="italic"':'')).join('')}
  </g></g>
`));
function makerLabel(i,back=false){
  const [es,en,workshop,town,tech,method]=makers[i];
  const ground=back?clay:[paper,cotton,paper,cotton][i];
  const ink=back?cotton:clay;
  return artwork(workshop+' · '+en,340,564,ink,`
    <path d="M0 564V170a170 170 0 0 1 340 0v394z" fill="${ground}"/>
    ${line('M14 550V170a156 156 0 0 1 312 0v380z',1.2)}
    ${circle(170,44,12,brass,ink,1)}${circle(170,44,8,cacao)}
    ${back?use('brand',56,176,.287)+mono(170,430,13,'HECHO EN OAXACA',2)+type(170,458,21,'Made in Oaxaca'):`
    ${use('piece'+i,105,74,.75)}
    ${type(170,251,47,workshop,'Instrument')}
    ${type(170,283,20,town+', Oaxaca')}
    ${line('M38 309h264M58 315h224',1.6)}
    ${type(170,350,26,es)}
    ${type(170,377,22,en,'Crimson',0,'middle','font-style="italic"')}
    ${type(170,422,18,tech)}
    ${type(170,444,18,method,'Crimson',0,'middle','font-style="italic"')}
    ${line('M38 470h264')}
    ${type(170,500,17,'Disponible en la tienda de la casa')}
    ${type(170,522,17,'Available in the house shop','Crimson',0,'middle','font-style="italic"')}`}
  `);
}
$('#labels').innerHTML=makers.map((m,i)=>`<button class="maker" aria-pressed="false" aria-label="Turn label for ${m[2]}"><span class="art">${makerLabel(i)}</span><span class="reverse">${makerLabel(i,true)}</span><span class="label">0${i+1} &nbsp; / &nbsp; Turn label ↻</span></button>`).join('');
document.querySelectorAll('.maker').forEach(el=>el.onclick=()=>el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')==='false'));

plate('#textiles','06 &nbsp; Bathrobe &amp; cloth &nbsp; / &nbsp; Cotton thread',artwork('Cotton bathrobe with embroidered cuff and woven cloth',1200,810,clay,`
${rect(0,0,1200,810,clay)}
<g transform="translate(105 80)">
${rect(8,56,550,608,cacao,12)}
${rect(0,48,550,608,cotton,12)}
<path d="M0 239h550v417H0z" fill="${paper}"/>
<path d="M93 46 152 0h246l59 46-231 446z" fill="${cotton}"/>
${rect(143,37,263,20,brass)}
${rect(205,48,140,85,paper)}
${use('letters',218,69,.143)}${type(275,106,15,'Algodón / Cotton')}
<path d="M150 3 351 380l-50 92L82 48z" fill="${paper}" stroke="${brass}" stroke-width="2"/>
<path d="M398 3 48 656h93L468 48z" fill="${paper}" stroke="${brass}" stroke-width="2"/>
${line('M95 52 228 300M455 52 132 656M0 246h180m184 0h186',2,brass)}
${rect(0,486,550,83,cotton)}${line('M0 495h550M0 560h550',2,brass)}
<g transform="translate(421,236) rotate(19)">
${rect(5,7,149,370,brass,4)}${rect(0,0,149,370,paper,4)}
${line('M5 5v359h139V5',2,brass)}${line('M16 339h117M16 346h117',3,clay)}
${use('stamp',25,233,.5,'url(#thread)')}
</g>
${rect(0,48,550,608,'url(#weave)')}
</g>
<g transform="translate(747 169)">
${rect(5,6,361,488,cacao)}
${rect(0,0,361,488,paper)}
${rect(0,0,361,411,cotton)}
${use('sun',105,115,.76,'url(#thread)')}
${use('letters',75,258,.265,clay)}
${mono(181,317,13,'HECHO EN OAXACA',2)}
${type(181,342,17,'Made in Oaxaca')}
${line('M0 380h361M0 386h361M0 422h361M0 455h361',2)}
${use('border',0,430,.334)}
${repeat(60,i=>line(`M${2+i*6} 488v${22+i%4*2}`,4,paper))}
${rect(0,0,361,488,'url(#weave)')}
</g>
`),true);

plate('#textiles','07 &nbsp; House shop &nbsp; / &nbsp; Cotton bag',artwork('Casa Alba shop bag, made in Oaxaca',760,820,clay,`
${rect(0,0,760,820,brass)}
${line('M280 293V183a103 103 0 0 1 206 0v110',34,clay)}
${line('M279 293V159a103 103 0 0 1 206 0v134',34,cotton)}
${rect(146,223,481,538,clay,5)}
${rect(138,216,484,537,cotton,4)}
${line('M147 223v522h466V223M139 252h483',1,brass,'stroke-dasharray="4 3"')}
${use('sun',190,290,1.9)}
${use('letters',190,620,.48)}
${type(380,698,18,'OAXACA','Crimson',8)}
${mono(380,732,13,'HECHO EN OAXACA / MADE IN OAXACA',1.4)}
${rect(138,216,484,537,'url(#weave)')}
`));
plate('#textiles','08 &nbsp; Departure &nbsp; / &nbsp; Bill',artwork('Casa Alba · Cantera, two nights, total $6,400 MXN',760,820,clay,`
${rect(0,0,760,820,cotton)}
${rect(148,70,480,700,brass)}
${rect(140,60,480,700,paper)}
${use('brand',290,104,.226)}
${mono(380,275,17,'CUENTA / BILL',3)}
${type(380,334,48,'Cantera','Instrument')}
${mono(380,367,15,'HABITACIÓN 3 / ROOM 3',1)}
${line('M184 395h392M184 401h392M184 515h392',1.4)}
${type(184,446,25,'Habitación doble / Double room','Crimson',0,'start')}
${mono(184,485,17,'2 noches / 2 nights × $3,200 MXN',0,'start')}
${type(184,568,31,'Total','Crimson',0,'start')}
${mono(576,568,26,'$6,400 MXN',0,'end')}
${type(380,669,23,'Gracias por su visita')}
${type(380,697,21,'Thank you for staying with us','Crimson',0,'middle','font-style="italic"')}
`));

const palette=[['Terracotta',clay,33.278],['Cotton',cotton,22.235],['Brass',brass,13.259],['Cacao',cacao,11.714],['Paper',paper,19.514]];
$('.palette').innerHTML=palette.map(([name,hex,share])=>`<div class="label" style="--color:${hex};color:${[clay,cacao].includes(hex)?paper:cacao};width:${Math.max(10,share)}%" title="${share}%"><span>${name}</span><span>${hex}</span></div>`).join('');

const reader=document.createElement('dialog');
reader.className='reader';
reader.innerHTML='<form method="dialog"><button class="label">Close ×</button></form>';
document.body.append(reader);
reader.onclick=e=>{if(e.target===reader)reader.close()};
function readable(selector,label,box){
  const figure=$(selector), source=figure.querySelector('svg');
  const control=document.createElement('button');
  control.textContent=label+' +';
  control.setAttribute('aria-haspopup','dialog');
  figure.querySelector('figcaption').append(control);
  control.onclick=()=>{
    const focus=source.cloneNode(true);
    focus.setAttribute('viewBox',box);
    reader.querySelector('svg')?.remove();
    reader.append(focus);
    reader.setAttribute('aria-label',source.getAttribute('aria-label'));
    reader.showModal();
  };
}
readable('#paperwork .plate:last-child','Read card','400 126 364 558');
readable('#textiles .plate:last-child','Read bill','140 60 480 700');
