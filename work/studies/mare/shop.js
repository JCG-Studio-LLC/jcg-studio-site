put('#lockup',mark(blue,biscuit,red)+svg(625,200,word(0,0,625),'Maré'));
function colors(shares){
 const total=shares.reduce((a,b)=>a+b);
 const widths=shares.map(v=>Math.max(v/total,0.105));
 put('#palette',[['Cobalt',blue,shell],['Biscuit',biscuit,blue],['Shell',shell,blue],['Harbor',harbor,blue],['Paprika',red,shell]].map(([name,hex,ink],i)=>
 `<div class="swatch mono" style="background:${hex};color:${ink};flex:${widths[i]}"><span title="${(shares[i]*100/total).toFixed(2)}%">${name}<br>${hex}</span></div>`).join(''));
}
colors([355610,443261,561897,164159,62827]);
const plinth=(title,bg,content,sty='')=>`<figure class="board ${sty}" style="background:${bg}"><div class="piece">${content}</div><figcaption lang="en" class="mono">${title}</figcaption></figure>`;
const ring=(x,y,w,color=red)=>`<g fill="${color}">${use('ring',x,y,w,w*100/146)}</g>`;
const rule=(x,y,w,sw=2)=>`<path stroke="currentColor" stroke-width="${sw}" d="M${x} ${y}h${w}"/>`;
const sign=svg(780,650,stock(shell,blue,`
<path fill="none" stroke="currentColor" stroke-width="15" d="M45 0V650M49 41H761M51 210L210 41"/>
${[230,620].map(x=>repeat(5,i=>`<rect x="${x-9}" y="${45+i*23}" width="18" height="35" rx="9" fill="none" stroke="currentColor" stroke-width="6"/>`)).join('')}
<g transform="translate(96 160)">
${rim(654,416,105,shell,10,20)}
${ring(30,171,134)}${word(171,53,402)}${fish(0,183,177,398,143)}
${txt(327,360,'CONSERVAS   ·   MATOSINHOS',24)}
</g>`),'Maré · Conservas · Matosinhos');
function tile(i,w=300,h=180){
 const t=tins[i];
 return stock(t.base,t.ink,rim(w,h,45,t.base,4,10)+ring(13,h/2-17,51,i===2?shell:red)+fish(i,71,24,205,130));
}
const wall=svg(1200,1000,`<defs>${repeat(5,i=>`<g id="tile${i}">${tile(i)}</g>`)}</defs>`+
 repeat(9,r=>repeat(6,c=>`<use href="#tile${[[0,0,3,0,0,3],[0,3,2,3,0,0],[3,0,3,0,3,0],[0,0,0,0,0,3]][r%4][c]}" transform="translate(${c*218-160} ${r*131-74}) scale(.715)"/>`)),'Parede de conservas');
const plates=[
 ['Sardinhas em azeite','Broa de milho, limão e vinho branco'],
 ['Filetes de cavala','Pão torrado, tomate e cerveja'],
 ['Polvo com alho e colorau','Pão de centeio, salsa e vinho tinto'],
 ['Mexilhão em escabeche','Pão de trigo, pepino e água com gás'],
 ['Ventresca de atum','Pão torrado, pimentos assados e vinho branco']];
const counter=svg(650,958,stock(shell,blue,rim(650,958,93,shell,5,16)+word(204,39,242)+
 txt(325,178,'Ao balcão',54,'middle',790)+
 plates.map(([name,side],i)=>`<g transform="translate(36 ${210+i*131})">
 ${rim(578,121,41,shell,3,8)}${fish(i,20,20,114,77)}
 ${txt(146,54,name,26,'start',730)}${txt(146,81,side,i===4?15:17,'start',490)}
 ${ring(468,29,94)}${txt(529,68,tins[i].plate+'€',17)}</g>`).join('')+
 txt(325,904,'Abrimos qualquer lata ao balcão.',24,'middle',620)),'Maré · Ao balcão');
const price=svg(610,360,stock(biscuit,blue,
 rim(610,360,72,biscuit,6,15)+ring(23,42,75)+fish(0,110,25,260,92)+word(417,45,137)+
 txt(305,175,'Sardinhas em azeite',49,'middle',775)+
 txt(305,213,'MATOSINHOS   ·   2026   ·   120 g',21)+rule(42,235,526)+
 txt(48,295,'Lata',28,'start',650)+txt(219,304,'5 €',59,'end',780)+
 txt(284,295,'Ao balcão',28,'start',650)+txt(559,304,'8 €',59,'end',780)),'Sardinhas em azeite · Lata 5 € · Ao balcão 8 €');
const seal=`<g transform="translate(250 250)">
<circle r="248" fill="${blue}"/><circle r="233" stroke="${shell}" fill="none" stroke-width="4"/>
<path fill="none" id="sealTop" d="M-173 0A173 173 0 0 1 173 0"/>
<path fill="none" id="sealFoot" d="M-205 0A205 205 0 0 0 205 0"/>
<g fill="${shell}" font-size="41" font-weight="720" letter-spacing="3">
<text><textPath href="#sealTop" startOffset="50%" text-anchor="middle">Conservas de peixe</textPath></text>
<text><textPath href="#sealFoot" startOffset="50%" text-anchor="middle">Matosinhos · Portugal</textPath></text>
${word(-160,-92,320)}</g>${stock(blue,shell,fish(0,-119,16,238,91))}
<g fill="${red}"><circle cx="-193" r="13"/><circle cx="193" r="13"/></g></g>`;
const paper=svg(1370,810,stock(shell,blue,`
<defs><pattern id="print" width="420" height="284" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
${repeat(4,i=>`<g transform="translate(${i%2*210+5} ${Math.floor(i/2)*142+6})">
${rim(200,130,37,shell,3,8)}${ring(10,52,38,blue)}${fish([0,2,3,1][i],51,26,132,78)}
${txt(113,104,'MARÉ · MATOSINHOS',10)}</g>`)}
</pattern></defs>
<rect width="1370" height="810" fill="${shell}"/><rect width="1370" height="810" fill="url(#print)"/>
<path d="M0 0L370 405L0 810M1370 0L1000 405L1370 810" fill="${biscuit}" opacity=".6"/>
<path d="M0 0L370 405L0 810M1370 0L1000 405L1370 810M0 405H1370" fill="none" stroke="${blue}" stroke-width="4"/>
<g transform="translate(435 155)">${seal}</g>`),'Maré · Conservas de peixe · Matosinhos, Portugal');
const tote=svg(700,990,stock(biscuit,blue,`
<path stroke="${biscuit}" stroke-width="51" fill="none" d="M206 361V182C206 -15 494 -15 494 182V361"/>
<path d="M42 316H658L640 928L592 969H108L60 928Z" fill="${biscuit}"/>
<g stroke="currentColor" fill="none" stroke-width="1.6" stroke-dasharray="6 5">
<path d="M43 378H657M60 928L126 969M640 928L574 969M181 317V377L231 317V377ZM469 317V377L519 317V377Z"/>
<path d="M186 316V182C186 -42 514 -42 514 182V316M226 316V182C226 11 474 11 474 182V316"/></g>
<g transform="translate(98 455)">${rim(504,333,78,biscuit,8,18)}
${word(96,42,312)}${ring(20,169,93,blue)}${fish(0,120,141,342,143)}
</g>${txt(350,839,'MATOSINHOS, PORTUGAL',23)}`),'Maré · Matosinhos, Portugal');
const bill=svg(420,720,stock(shell,blue,`
<path fill="${shell}" d="M0 0H420V708${'l-7 11 -7 -11'.repeat(30)}Z"/>
<g transform="translate(14 14)">${rim(392,676,58,shell,4,11)}</g>
${ring(174,42,72,blue)}${word(98,111,224)}
${txt(210,220,'MATOSINHOS · PORTUGAL',19)}
${rule(43,249,334)}${txt(43,293,'Ao balcão',28,'start',740)}
${txt(43,331,'1 × Sardinhas',21,'start')}${txt(377,331,'8,00 €',21,'end')}
${txt(43,390,'Para levar',28,'start',740)}
${txt(43,428,'1 × Sardinhas',21,'start')}${txt(377,428,'5,00 €',21,'end')}
${rule(43,457,334)}${txt(43,512,'Total',38,'start',760)}${txt(377,512,'13,00 €',38,'end',760)}
${fish(0,126,533,168,63)}${txt(210,637,'Obrigado pela visita.',21)}`),'Maré · Sardinhas · Total 13,00 €');
put('#collateral',`<div class="lineup">${tins.map((t,i)=>`<button aria-label="Ampliar · ${t.name}" data-enlarge="${i}">${face(i)}</button>`).join('')}</div>
<div class="pair">${plinth('Hanging sign',biscuit,sign,'sign')}${plinth('Wall of tins',shell,wall,'tiles')}</div>
<div class="pair">${plinth('Counter menu',blue,counter,'menu')}${plinth('Shelf card',harbor,price,'price')}</div>
${plinth('Wrapping paper & seal',biscuit,paper,'parcel')}
<div class="pair">${plinth('Canvas tote',harbor,tote,'bag')}${plinth('Receipt',blue,bill,'bill')}</div>
<dialog id="enlarge"><button aria-label="Fechar">×</button><div></div></dialog>`);
const enlarged=find('#enlarge');
document.querySelectorAll('[data-enlarge]').forEach(b=>b.onclick=()=>{
 put('#enlarge div',face(+b.dataset.enlarge));enlarged.showModal();
});
enlarged.onclick=()=>enlarged.close();
document.querySelectorAll('.board .piece').forEach(piece=>{
 const art=piece.querySelector('svg');
 const button=document.createElement('button');
 button.className='inspect';
 button.type='button';
 button.setAttribute('aria-label','Ampliar · '+art.getAttribute('aria-label'));
 piece.parentElement.append(button);
 button.onclick=()=>{
  const slot=enlarged.querySelector('div');
  const {width,height}=art.viewBox.baseVal;
  piece.style.aspectRatio=width+"/"+height;
  enlarged.style.maxWidth=(78*width/height)+'svh';
  slot.replaceChildren(art);
  enlarged.onclose=()=>{
   piece.append(art);
   piece.style.aspectRatio="";
   enlarged.style.maxWidth='';
   enlarged.onclose=null;
  };
  enlarged.showModal();
 };
});
