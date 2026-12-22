(()=>{
const D=JCGDither, scenes=Object.fromEntries(JCG_SCENES.map(s=>[s.name,s]));
function theme(){D.setInk(document.documentElement.dataset.theme==='dark'?'colour':'black')}
theme();new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.querySelectorAll('[data-scene]').forEach(el=>{
 const sc=scenes[el.dataset.scene];
 const tile=D.mount(el,sc);
 if(sc.name==='Moon')tile.S.px=.7;
 tile.size()
});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const hero=document.querySelector('#top .sky');
if(hero&&!motion.matches){
 function fade(){hero.style.opacity=Math.max(0,1-Math.pow(scrollY/Math.max(1,hero.clientHeight),1.65))}
 addEventListener('scroll',fade,{passive:true});fade()
}
document.querySelectorAll('.mq.pics').forEach((box,i)=>{
 box.removeAttribute('aria-hidden');box.tabIndex=0;box.setAttribute('role','region');box.setAttribute('aria-label',i?'Automation examples':'Design examples');
 const ul=box.querySelector('ul');let start,offset;
 function shift(d){const a=ul.getAnimations()[0];if(!a){box.scrollLeft+=d;return}
 const t=a.effect.getTiming();a.currentTime=(a.currentTime+d*t.duration/(ul.scrollWidth/2)*(t.direction==='reverse'?-1:1)+t.duration)%t.duration}
 box.addEventListener('pointerdown',e=>{start=e.clientX;box.setPointerCapture(e.pointerId)});
 box.addEventListener('pointermove',e=>{if(start==null)return;shift(start-e.clientX);start=e.clientX});
 box.addEventListener('lostpointercapture',()=>start=null);
 box.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();shift(e.key==='ArrowLeft'?-250:250)}})
})
})();
