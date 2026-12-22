const transcriptSegments = [{"t": "Um, ", "cut": true}, {"t": "Mia, is that thing on? ", "cut": true}, {"t": "In ", "cut": false}, {"t": "nineteen fifty-one—no, ", "cut": true}, {"t": "nineteen fifty-two, my father ", "cut": false}, {"t": "had these—", "cut": true}, {"t": "lit the smudge pots on frost nights. ", "cut": false}, {"t": "On frost nights, yes. ", "cut": true}, {"t": "The smoke ", "cut": false}, {"t": "you know, ", "cut": true}, {"t": "got into our sleeves. I carried his coffee between the trees ", "cut": false}, {"t": "and, um, ", "cut": true}, {"t": "with both hands around the cup. By morning ", "cut": false}, {"t": "it was—", "cut": true}, {"t": "the oranges smelled warm, even in the cold. He saved the crate labels for me. ", "cut": false}, {"t": "I mean, ", "cut": true}, {"t": "I kept them under my mattress, ", "cut": false}, {"t": "under my mattress, ", "cut": true}, {"t": "flat as Sunday shirts. Each one had a different picture: a bear, a mountain, a girl holding an orange.", "cut": false}];
(() => {
'use strict';
const holder=document.querySelector('#transcript');
if(!holder)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const manuscript=document.querySelector('#manuscript'),setPage=document.querySelector('#set-page');
const status=document.querySelector('#edit-status'),rule=document.querySelector('#edit-rule');
const removed=new Set(),pending=new Map();let touched=false,demo;
const deleteSVG='<svg class="delete-mark" viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true"><path d="M3 26Q65 20 126 24q31 3 24 -14Q132 -7 126 14q-6 18 29 27"/></svg>';
transcriptSegments.forEach((seg,i)=>{
 const parts=seg.cut?[seg.t]:(seg.t.match(/\S+\s*/g)||[]);
 parts.forEach(part=>{
 const b=document.createElement('button');b.type='button';b.className='segment '+(seg.cut?'cuttable':'kept');b.dataset.index=i;
 const t=document.createElement('span');t.textContent=part.trimEnd();b.append(t);
 b.setAttribute('aria-label',seg.cut?'Cut: '+seg.t:'Kept word: '+part.trim());if(seg.cut){b.setAttribute('aria-pressed','false');b.insertAdjacentHTML('beforeend',deleteSVG)}
 b.addEventListener('click',()=>{touched=true;clearTimeout(demo);if(seg.cut)toggle(i);else{b.classList.remove('refusal');void b.offsetWidth;b.classList.add('refusal');setTimeout(()=>b.classList.remove('refusal'),400)}});holder.append(b);
 if(/\s$/.test(part))holder.append(document.createTextNode(' '));
 });
});
const buttons=transcriptSegments.map((_,i)=>holder.querySelector('[data-index="'+i+'"]'));
setPage.querySelector('p').textContent=transcriptSegments.filter(s=>!s.cut).map(s=>s.t).join('');
function update(){
 const done=removed.size===transcriptSegments.filter(s=>s.cut).length;
 manuscript.classList.toggle('finished',done);holder.hidden=done;setPage.hidden=!done;
 document.querySelector('#page-heading').textContent=done?'ROSA':'Rosa Delgado · raw transcript';document.querySelector('#page-folio').textContent=done?'23':'Only her words.';
 status.textContent=done?'Same words. A page ready to set.':'The editor can cut words, never add them.';rule.hidden=!done;
 if(done)document.querySelector('#reset').focus({preventScroll:true});
}
function toggle(i){
 const b=buttons[i];if(pending.has(i)){clearTimeout(pending.get(i));pending.delete(i)}
 if(removed.has(i)||b.classList.contains('folding')){removed.delete(i);b.classList.remove('removed','folding');b.classList.add('stet-feedback');b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Cut: '+transcriptSegments[i].t);setTimeout(()=>b.classList.remove('stet-feedback'),1100);update();return;}
 b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Restore: '+transcriptSegments[i].t);
 const finish=()=>{pending.delete(i);b.classList.remove('folding');b.classList.add('removed');removed.add(i);update()};
 if(reduced.matches)finish();else{b.classList.add('folding');pending.set(i,setTimeout(finish,610))}
}
document.querySelector('#reset').addEventListener('click',()=>{touched=true;clearTimeout(demo);pending.forEach(clearTimeout);pending.clear();removed.clear();buttons.forEach((b,i)=>{b.classList.remove('removed','folding','stet-feedback');if(transcriptSegments[i].cut){b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Cut: '+transcriptSegments[i].t)}});update();buttons[0].focus({preventScroll:true})});
const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();if(!reduced.matches)demo=setTimeout(()=>{if(!touched)toggle(0)},1500)}},{threshold:.35});observer.observe(holder);
const carousel=document.querySelector('#carousel'),slides=[...carousel.children];let active=0;
const previous=document.querySelector('#prev-slide'),next=document.querySelector('#next-slide');
function navigate(dir){active=Math.max(0,Math.min(slides.length-1,active+dir));carousel.scrollTo({left:slides[active].offsetLeft-slides[0].offsetLeft,behavior:reduced.matches?'instant':'smooth'})}
previous.addEventListener('click',()=>navigate(-1));next.addEventListener('click',()=>navigate(1));
carousel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();navigate(e.key==='ArrowRight'?1:-1)}});
function syncCarousel(){const stride=slides[1].offsetLeft-slides[0].offsetLeft;active=Math.round(carousel.scrollLeft/stride);document.querySelector('#slide-status').textContent=`${active+1} / 5`;previous.disabled=carousel.scrollLeft<4;next.disabled=carousel.scrollLeft+carousel.clientWidth>=carousel.scrollWidth-4}
carousel.addEventListener('scroll',syncCarousel,{passive:true});syncCarousel();
})();
(() => {
 const palette=document.querySelector('#palette');if(!palette)return;
 const shares=palette.dataset.shares.split(',').map(Number);
 function sizePalette(){
  const width=palette.clientWidth,min=Math.min(70,Math.max(40,width*.045))/width*100;
  const fixed=shares.map(v=>v<min);const remainder=100-fixed.filter(Boolean).length*min;
  const sum=shares.reduce((s,v,i)=>s+(fixed[i]?0:v),0);
  [...palette.children].forEach((el,i)=>{el.style.flex='none';el.style.minWidth='0';el.style.width=(fixed[i]?min:shares[i]/sum*remainder)+'%';el.title=shares[i].toFixed(2)+'% of measured artwork pixels';});
 }
 new ResizeObserver(sizePalette).observe(palette);sizePalette();
})();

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
