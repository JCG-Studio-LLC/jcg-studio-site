const photo=(name,alt='')=>`<img loading="lazy" alt="${alt}" src="img/wild-${name}.webp">`;
const logo=svg(625,200,word(0,0,625),'Maré');
const icon=d=>svg(24,24,`<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`);
const bagIcon=icon('M4 7H20L21 22H3ZM8 9V6a4 4 0 0 1 8 0V9');
const phone=(title,screen)=>`<figure><div class="phone"><div class="mobile">
<div class="mobile-head">${icon('M2 8H22M2 16H22')}${logo}${bagIcon}</div>${screen}</div></div><figcaption class="mono">${title}</figcaption></figure>`;
const serve=['Cornbread, lemon and a glass of white wine.','Toast, ripe tomato and a cold beer.','Rye bread, parsley and a glass of red wine.','Wheat bread, cucumber and sparkling water.','Toast, roasted peppers and a glass of white wine.'];
const packing=[
 [1,2,3],[1,2,3],[1,3],[1,3],[0,1,4],[0,1,2,4],[0,1,2,3,4],[0,1,3,4],[0,1,2,3],[0,2,3],[0,1,2],[1,2,3]
];
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const seasons=['Spring','Summer','Autumn','Winter'];
const basketRow=i=>`<div class="order">${face(i)}<div>${tins[i].en}<br><small>1 × ${tins[i].g} g</small></div><span>€${tins[i].price}</span></div>`;
put('#phones',
 phone('01 / The wall',`<h3>The wall</h3><div id="season" class="select">${seasons.map((name,i)=>`<button aria-pressed="${i===1}">${name}</button>`).join('')}</div><div class="catalog"></div>`)+
 phone('02 / Inside the tin',`<div class="inside"></div>`)+
 phone('03 / Season calendar',`<h3>Packing now</h3><div class="sub">Cannery calendar &nbsp; · &nbsp; 2026</div><div id="months" class="select">${months.map((m,i)=>`<button aria-pressed="${i===6}">${m}</button>`).join('')}</div><div class="packing"></div>`)+
 phone('04 / Gift checkout',`<h3>Checkout</h3>${basketRow(0)}${basketRow(2)}<label class="option"><input type="checkbox" checked>Add gift wrap</label>
 <div class="wrapped">${photo('wrap','Wrapped by hand')}<div class="note">For Ana,<br>a little of Matosinhos.</div></div>
 <div class="total"><span>Subtotal</span><span>€14</span></div><div class="action">Continue to delivery →</div>`));
function choose(selector,callback,initial){
 const row=find(selector);
 [...row.children].forEach((btn,i)=>btn.onclick=()=>{
  for(const b of row.children)b.setAttribute('aria-pressed',btn===b);
  callback(i);
 });
 callback(initial);
}
const littleFish=i=>svg(240,108,stock(shell,blue,fish(i,0,0,240,108)));
choose('#months',n=>{
 put('.packing',tins.map((t,i)=>`<div>${littleFish(i)}${t.en}<small>${packing[n].includes(i)?'Packing':'On shelf'}</small></div>`).join(''))
},6);
function inside(i){
 const t=tins[i];
 put('.inside',`<div class="sub">Conservas / ${t.en}</div><div class="mini-tin"><img alt="${t.en}" loading="lazy" src="img/open-${t.file}.webp"></div>
 <h3 lang="pt">${t.name}</h3>
 <div class="sub">${t.style} &nbsp; · &nbsp; ${t.g} g</div>
 <div class="data"><div><small>Catch year</small>${t.year}</div><div><small>Port</small>${t.port}</div></div>
 <b>How to serve</b><p>${serve[i]}</p>
 <div class="action">Add to basket &nbsp; · &nbsp; €${t.price}</div>`);
}
choose('#season',season=>{
 const order=[[1,3,0,2],[0,1,2,3,4],[4,0,2,3],[1,2,3,0]][season];
 put('.catalog',order.map(i=>{
  const t=tins[i];
  return `<button data-item="${i}" aria-label="View ${t.en}"><span>${face(i)}</span><b>${t.en} &nbsp; €${t.price}</b><small>${t.port} · 2026</small></button>`
 }).join(''));
 find('.catalog').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  inside(+btn.dataset.item);
  const phone=find('.inside').closest('figure');
  phone.scrollIntoView({block:'nearest',inline:'center'});
 };
},1);
inside(0);
find('.option input').onchange=e=>find('.wrapped').style.visibility=e.target.checked?'visible':'hidden';

const avatar=`<div class="avatar">${mark(blue,shell,red)}</div>`;
const handle=`<div class="handle">${avatar}<b>mare.matosinhos</b><span>•••</span></div>`;
const toolsRow=`<div class="icons">${icon('M12 21L3 12C-2 5 7 -1 12 6C17 -1 26 5 21 12Z')}${icon('M4 18A10 10 0 1 1 9 21L2 22Z')}${icon('M2 4H22L15 22L11 13ZM11 13L22 4')}${icon('M5 3H19V22L12 16L5 22Z')}</div>`;
const kit=(title,content,cls)=>`<figure><div class="post ${cls}">${content}</div><figcaption class="mono">${title}</figcaption></figure>`;
const socialCopy='Maré is open on the harbour road. Pick any tin for the counter. Bread and a drink come with it.';
put('#feed',
 kit('Profile',`<div class="handle"><b>mare.matosinhos</b><span>•••</span></div>
 <div class="bio">${avatar}<div><b>Maré · Conservas</b><br>Shop &amp; counter<br>Matosinhos, Portugal</div></div>
 <div class="gallery">${['wall',0,'table',2,'boat',3,'wrap',4,'shopfront'].map(v=>typeof v==='string'?photo(v):`<div style="background:${tins[v].base}">${face(v)}</div>`).join('')}</div>`,'profile')+
 kit('Launch post',`${handle}<div class="opening">${photo('shopfront','Maré on the harbour road')}</div>${toolsRow}<p><b>mare.matosinhos</b> ${socialCopy}</p>`,'launch')+
 kit('Carousel',`${handle}<div id="slides" aria-live="polite"></div><div class="buttons"><button aria-label="Previous slide">←</button><span class="mono" id="count"></span><button aria-label="Next slide">→</button></div>`,'carousel')+
 kit('Story',`${photo('table','Sardines and white wine')}${handle}<div class="storyline">Today at<br>the counter</div><a href="#counter-menu">Sardines &amp; white wine · €8 ↗</a>`,'story'));
find('.menu').id='counter-menu';
let current=0;
const frames=[
 ['How to read a Maré tin',face(0)],
 ['The drawing tells you which fish.',littleFish(0)],
 ['Em azeite means in olive oil.',photo('table','Sardines in olive oil')],
 ['2026 is the year of the catch.',photo('boat','Landing a catch')],
 ['Matosinhos is the port where it comes ashore.',photo('shopfront','The harbour road')]
];
function slide(n){
 current=(n+frames.length)%frames.length;
 put('#count',`0${current+1} / 05`);
 const [copy,art]=frames[current];
 put('#slides',`<div class="slide s${current}"><strong>${copy}</strong>${art}</div>`);
}
slide(0);
find('.buttons button').onclick=()=>slide(current-1);
find('.buttons button:last-child').onclick=()=>slide(current+1);
let touchStart;
find('#slides').ontouchstart=e=>touchStart=e.touches[0].clientX;
find('#slides').ontouchend=e=>{
 const diff=e.changedTouches[0].clientX-touchStart;
 if(Math.abs(diff)>40)slide(current-Math.sign(diff));
};

for(const id of ['phones','feed']){
 const track=find('#'+id),items=[...track.children];
 track.insertAdjacentHTML('afterend','<div class="browse"><button aria-label="Previous example">←</button><span class="mono"></span><button aria-label="Next example">→</button></div>');
 const nav=track.nextElementSibling;
 let selected=0;
 function indicator(){
  const step=items[1].offsetLeft-items[0].offsetLeft;
  selected=Math.max(0,Math.min(3,Math.round(track.scrollLeft/step)||0));
  nav.querySelector('span').textContent='0'+(selected+1)+' / 04';
 }
 track.addEventListener('scroll',indicator,{passive:true});
 nav.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
  const item=items[(selected+(i?1:3))%4];
  track.scrollLeft=item.offsetLeft-(track.clientWidth-item.offsetWidth)/2;
 });
 indicator();
}
