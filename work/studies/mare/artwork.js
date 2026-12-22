const blue='#14348F', shell='#FFF5DC', red='#CD301B', biscuit='#FAE2B7', harbor='#7496B1';
const tins=[
 ['sardinhas','Sardinhas','em azeite','Matosinhos',120,5,8,blue,biscuit,'Sardines'],
 ['cavala','Filetes de cavala','em azeite','Peniche',120,6,9,harbor,blue,'Mackerel'],
 ['polvo','Polvo','em azeite com alho e colorau','Olhão',120,9,12,red,shell,'Octopus'],
 ['mexilhao','Mexilhão','em escabeche','Peniche',110,4,7,biscuit,blue,'Mussels'],
 ['atum','Ventresca de atum','em azeite','Olhão',120,11,14,shell,blue,'Tuna belly']
].map(([file,name,style,port,g,price,plate,base,ink,en])=>({file,name,style,port,g,price,plate,base,ink,en,year:2026}));
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const svg=(w,h,content,label='')=>`<svg viewBox="0 0 ${w} ${h}" fill="currentColor" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${content}</svg>`;
const use=(id,x,y,w,h)=>`<use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const word=(x,y,w)=>use('word',x,y,w,w*.32);
const fish=(i,x,y,w,h)=>use('fish'+i,x,y,w,h);
const txt=(x,y,s,sz,anchor='middle',weight=0,extra='')=>`<text x="${x}" y="${y}" font-size="${sz}" text-anchor="${anchor}" ${weight?`font-weight="${weight}" letter-spacing="-.02em"`:'class="mono"'} ${extra}>${s}</text>`;
const stock=(base,ink,content)=>`<g style="color:${ink};--paper:${base}">${content}</g>`;
function rim(w,h,r,base,line=4,gap=12){
 return `<rect width="${w}" height="${h}" rx="${r}" fill="${base}"/>`+[line*.52,gap].map((a,i)=>`<rect x="${a}" y="${a}" width="${w-2*a}" height="${h-2*a}" rx="${r-a}" fill="none" stroke="currentColor" stroke-width="${i?line*.56:line}"/>`).join('')
}
const scales=repeat(5,row=>repeat([8,11,14,11,7][row],j=>{
 const x=[235,184,138,191,249][row]+j*27, y=75+row*16+Math.sin(j*1.75+row)*2;
 return `M${x} ${y}q-22 9 0 18q-10 -10 0 -18`
}));
const gills=`<path d="M502 72Q459 121 514 152Q475 121 502 58M513 76Q496 129 533 138Q505 119 513 76M602 108L564 111L600 115Z"/>
<circle cx="544" cy="102" r="19"/><circle cx="544" cy="102" r="11" fill="currentColor"/><circle cx="549" cy="98" r="3.8"/>`;
const fork=`M90 119Q57 121 8 152L57 110L8 63Q50 97 90 103Q38 88 24 83L64 110L28 135Z`;
const feelers=[
 'M294 98C207 112 229 22 153 32S109 125 63 112S50 50 78 71',
 'M281 114C190 159 183 33 142 79S138 180 65 169Q12 158 18 125',
 'M294 118C214 201 189 112 171 159S93 222 72 191',
 'M307 125C290 226 197 210 221 176Q235 163 246 178',
 'M324 120C334 228 427 202 399 178Q386 166 377 183',
 'M335 122C411 185 431 114 454 161S521 222 556 182',
 'M343 106C433 159 437 46 478 74S499 201 591 137Q616 115 592 104',
 'M335 95C411 115 403 13 476 29S509 121 556 95S555 30 540 58'
];
function octopus(){
 let arms='',dots='';
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');
 feelers.forEach(d=>{
  p.setAttribute('d',d);
  const l=p.getTotalLength(),edges=[[],[]];
  for(let k=0;k<=100;k++){
   const pos=l*k/100,a=p.getPointAtLength(pos),b=p.getPointAtLength(pos+.5),c=p.getPointAtLength(pos-.5);
   const t=Math.atan2(b.y-c.y,b.x-c.x),r=18-.159*k;
   const point=m=>[(a.x+Math.sin(t)*m*r).toFixed(1),(a.y-Math.cos(t)*m*r).toFixed(1)];
   edges[0].push(point(1));edges[1].unshift(point(-1));
   if(k>10 && k%5===0){let [x,y]=point(.42);dots+=`<circle cx="${x}" cy="${y}" r="${(r*.32).toFixed(1)}"/>`}
  }
  arms+=`<path d="M${edges.flat().join(' ')}Z"/>`
 });
 return arms+`<path d="M264 104C283 81 243 62 265 28C284 -3 355 -4 368 34C381 68 349 79 366 106L341 134L310 145L279 128Z"/>
 <g fill="var(--paper)">${dots}<path d="M283 57Q265 21 318 16Q280 27 283 57M300 123L321 114L316 129Z"/>
 <circle cx="293" cy="92" r="11"/><circle cx="342" cy="92" r="11"/>
 <path fill="currentColor" d="M285 92Q294 82 301 92Q294 102 285 92M334 92Q342 82 350 92Q342 102 334 92"/></g>`
}
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="word" viewBox="0 0 625 195" fill-rule="evenodd">
<path d="M42 194C-3 194 -10 161 15 141C34 125 36 109 36 74C36 41 15 55 15 32C15 9 45 7 74 7C107 7 110 17 123 52C131 74 136 77 145 54C158 19 160 6 196 6C228 6 239 17 239 31C239 54 218 42 218 87C218 155 232 130 232 158C232 181 215 192 183 192C151 192 142 181 142 166C142 143 162 153 162 111C162 85 155 93 146 115L133 149C125 176 103 181 95 152L80 108C71 82 66 98 66 113C66 151 85 138 85 162C85 183 65 194 42 194Z"/>
<path transform="translate(6)" d="M266 192C221 192 216 133 260 117C286 107 303 116 303 92C303 74 286 73 284 88C281 123 235 115 240 90C246 60 294 49 325 56C373 66 335 146 364 139C375 136 370 190 331 192C316 192 309 184 306 169C299 183 285 192 266 192ZM303 130C303 113 278 130 282 146C286 161 305 151 303 130Z"/>
<path transform="translate(12)" d="M367 84C367 60 424 37 428 76C447 37 487 54 486 82C485 115 453 127 443 106C437 91 428 98 428 116C428 149 449 141 449 166C449 198 366 202 366 171C366 151 382 156 382 116C382 81 367 103 367 84Z"/>
<path transform="translate(15)" d="M547 193C449 193 459 56 552 55C623 54 627 133 544 124C526 122 546 147 571 144C588 142 593 122 604 130C620 145 599 193 547 193ZM534 100C534 116 560 102 560 86C560 68 534 74 534 100ZM522 38C543 26 531 1 563 1C612 1 568 52 527 50Q511 49 522 38Z"/>
</symbol>
<symbol id="fish0" viewBox="0 0 620 220">
<path d="M0 43Q42 54 98 96C159 91 213 54 327 48Q295 28 281 31L300 22L283 11Q344 17 377 47C500 46 544 79 618 105Q607 113 598 115Q604 115 607 119Q550 157 454 174Q427 202 381 209L403 178Q337 182 265 168Q240 188 193 188L223 160Q151 139 98 126Q31 174 0 174L41 110Z"/>
<g fill="var(--paper)"><path d="${scales}${fork}M128 107Q319 37 477 72Q336 49 128 107M155 134Q346 181 466 158Q353 193 155 134M326 31L359 47L339 45ZM237 164L222 178L253 166ZM419 177L403 199L441 175Z"/>${gills}
<path d="M482 123Q448 116 417 147Q458 153 482 123M477 130Q457 154 430 151Q466 162 477 130"/></g></symbol>
<symbol id="fish1" viewBox="0 0 620 220">
<path d="M4 36L106 100L152 88L140 76L174 82L169 69L200 75L237 66Q207 48 177 45Q229 31 266 59L372 42L343 6Q402 9 432 43Q514 44 618 104L598 117L605 120Q496 190 354 175L294 168L231 202L240 157L187 143L165 153L167 137L133 145L143 131L108 121L0 184L47 108Z"/>
<g fill="var(--paper)"><path d="${fork}${repeat(13,i=>`M${186+i*23} ${80-33*Math.sin(i/8)}q35 6 17 31t11 37q-37 -8 -22 -33t-6 -35`)}
M139 114Q331 166 470 141Q374 196 139 114M485 107L378 127Q450 147 485 107"/>${gills}</g></symbol>
<symbol id="fish2" viewBox="0 0 620 220">${octopus()}</symbol>
<symbol id="fish3" viewBox="0 0 620 220">
<path d="M40 168C27 149 121 78 193 55C330 12 504 -9 570 69C632 146 491 228 343 192C198 156 165 199 65 179Z"/>
<g fill="var(--paper)"><path d="M53 161Q289 -9 522 54Q308 9 53 161M81 158Q376 26 536 76Q357 43 81 158M105 159Q442 68 554 96Q409 85 105 159M127 163Q333 124 477 157Q347 139 127 163M315 159Q486 214 560 124Q498 227 315 159M103 129Q239 21 435 30Q249 35 103 129Z"/>
${repeat(9,i=>`<ellipse cx="${381+i*19}" cy="${121-i*.6}" rx="6" ry="3" />`)}</g></symbol>
<symbol id="fish4" viewBox="0 0 620 220">
<path d="M8 3Q43 85 113 101L156 87L135 75L179 79L159 64L211 69L192 50L248 56L246 24L283 49L355 37L325 1Q409 0 450 43Q533 55 620 111L598 116L606 122Q522 174 404 185L364 219L367 185L291 177L221 209L238 165L185 172L196 155L147 158L163 140L121 142L135 125C69 129 41 173 10 216L50 112Z"/>
<g fill="var(--paper)"><path d="M96 112Q274 41 478 64Q322 56 96 112M126 115Q296 171 449 154Q348 208 126 115M480 113L278 100Q344 128 480 113M480 117L340 132Q426 151 480 117"/>${gills}
${repeat(9,i=>`<circle cx="${257+i*24}" cy="${106-Math.sin(i*.4)*15}" r="4"/>`)}</g></symbol>
<symbol id="ring" viewBox="0 0 146 100">
<path fill-rule="evenodd" d="M22 22L82 2A50 50 0 1 1 82 98L22 78C-7 70 -7 30 22 22ZM96 17A33 33 0 1 0 96 83A33 33 0 1 0 96 17M28 37A13 13 0 1 0 28 63A13 13 0 1 0 28 37"/><circle cx="28" cy="50" r="8"/></symbol>
<linearGradient id="steel" x1="0" x2=".15" y2="1"><stop stop-color="#fff"/><stop offset=".22" stop-color="#999083"/><stop offset=".28" stop-color="#fff"/><stop offset=".75" stop-color="#e0dacf"/><stop offset=".96" stop-color="#887d6a"/><stop offset="1" stop-color="#fff"/></linearGradient>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter>
</defs></svg>`);
function mark(base=shell,ink=blue,tab=red){
 return svg(400,188,stock(base,ink,rim(400,188,66,base,7,16)+`<g fill="${tab}">${use('ring',17,68,76,52)}</g>`+fish(0,97,27,278,134)),'Maré');
}
function tabArt(){
 return svg(164,118,`<g fill="url(#steel)" stroke="#4d4031" stroke-width="3">${use('ring',8,11,146,100)}</g>
 <g fill="${red}" stroke="#ff9880" stroke-width="1.6">${use('ring',8,7,146,100)}</g>
 <circle cx="36" cy="57" r="13" fill="url(#steel)" stroke="#574335"/><circle cx="36" cy="57" r="9" stroke="white" fill="url(#steel)"/>`);
}
function face(i,hero=false){
 const t=tins[i];
 return svg(900,606,stock(t.base,t.ink,
 rim(900,606,135,t.base,5,22)+word(183,47,534)+
 fish(i,196,211,641,228)+
 txt(450,497,t.name+' '+t.style,i===2?42:i===0?55:48,'middle',780)+
 `<path d="M98 518H802" stroke="currentColor" stroke-width="2"/>`+
 txt(105,555,hero?'CONSERVAS · PORTUGAL':t.port.toUpperCase()+' · '+t.year,25,'start')+
 txt(795,555,t.g+' g',25,'end')+
 (hero?`<rect x="0" y="0" width="900" height="606" filter="url(#grain)" opacity=".115" style="mix-blend-mode:soft-light"/>`:
 `<g fill="${i===2?shell:red}">${use('ring',39,266,141,98)}</g>`)),`Maré · ${t.name} ${t.style} · ${t.port} · ${t.year} · ${t.g} g`)
}
