'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const bindLastWords = text => text.replace(/\s+(\S+)\s*$/, '\u00a0$1');
const put = (element, text) => { element.textContent = bindLastWords(text); };

const header = $('header.top.nav');
const burger = $('.burger', header);
function closeMenu() { header.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); $('.menu', header).inert = matchMedia('(max-width:699px)').matches; }
function syncMenu() { $('.menu', header).inert = matchMedia('(max-width:699px)').matches && !header.classList.contains('is-open'); }
burger.addEventListener('click', () => { const open = !header.classList.contains('is-open'); header.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open)); syncMenu(); });
window.addEventListener('resize', () => { if (innerWidth >= 700) closeMenu(); syncMenu(); });
$$('.links a', header).forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && header.classList.contains('is-open')) { closeMenu(); burger.focus(); } });
syncMenu();
const themeButton = $('#sun');
function drawTheme() { const dark = document.documentElement.dataset.theme === 'dark'; themeButton.setAttribute('aria-pressed', String(dark)); const canvas = $('canvas', themeButton); const c = canvas.getContext('2d'); c.clearRect(0,0,11,11); c.fillStyle = dark ? '#e6e9ed' : '#0b0c0e'; const pixels = dark ? [[5,1],[4,2],[3,3],[3,4],[3,5],[3,6],[4,7],[5,8],[6,8],[7,7],[8,6],[8,3]] : [[5,0],[5,1],[5,9],[5,10],[0,5],[1,5],[9,5],[10,5],[1,1],[2,2],[8,8],[9,9],[1,9],[2,8],[8,2],[9,1],[4,3],[5,3],[6,3],[3,4],[3,5],[3,6],[7,4],[7,5],[7,6],[4,7],[5,7],[6,7],[4,4],[5,4],[6,4],[4,5],[5,5],[6,5],[4,6],[5,6],[6,6]]; pixels.forEach(([x,y])=>c.fillRect(x,y,1,1)); }
try { document.documentElement.dataset.theme = localStorage.getItem('jcg-next-theme') || 'light'; } catch (_) {}
themeButton.addEventListener('click', () => { document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('jcg-next-theme', document.documentElement.dataset.theme); } catch (_) {} drawTheme(); });
drawTheme();

const hero = $('.hero');
$('#logo-invert').addEventListener('click', e => { const on = $('.logo-board').classList.toggle('inverted'); e.currentTarget.setAttribute('aria-pressed', String(on)); });
const frecklePositions = [[9,27,9],[15,57,12],[23,20,6],[27,74,9],[31,40,15],[38,12,7],[42,61,10],[47,35,8],[54,81,6],[58,16,14],[65,48,11],[72,72,8],[77,25,7],[84,55,14],[90,16,6],[6,81,6],[53,53,5],[22,52,5],[70,9,5],[91,80,8]];
frecklePositions.forEach(([x,y,size]) => { const dot = document.createElement('i'); dot.style.cssText=`--x:${x}%;--y:${y}%;--size:${size}px`; $('.freckles').append(dot); });

const photoDialog = $('#photo-dialog');
$$('.photo-open').forEach(button => button.addEventListener('click', () => { const source = $('img', button); $('#dialog-image').src = source.src; $('#dialog-image').alt = source.alt; put($('#dialog-caption'), source.alt); photoDialog.showModal(); }));
$('.dialog-close').addEventListener('click', () => photoDialog.close());
photoDialog.addEventListener('click', e => { const r = photoDialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) photoDialog.close(); });

const products = {
 ginger: {name:'SPF Ginger', copy:'Sun milk. The hair brings enough heat.', image:'pool-bottles', alt:'Paleside SPF Ginger orange SPF 50+ bottle in pool water'},
 nose: {name:'Nose job', copy:'Pocket stick. For noses, ears and other sticking-out bits.', image:'nose-stick', alt:'Nose job SPF 50+ twist-up stick on wet pool tile'}
};
$$('[data-product]').forEach(button => button.addEventListener('click', () => { const p = products[button.dataset.product]; $$('[data-product]').forEach(b => b.setAttribute('aria-pressed', String(b === button))); put($('#product-name'),p.name); put($('#product-copy'),p.copy); $('#product-image').src=`assets/${p.image}.webp`; $('#product-image').alt=p.alt; }));


let slide=0;
function showSlide(next){slide=(next+3)%3;$$('[data-slide]').forEach((el,i)=>el.hidden=i!==slide);$('#carousel-count').textContent=`${slide+1} / 3`;}
$('#carousel-prev').addEventListener('click',()=>showSlide(slide-1));$('#carousel-next').addEventListener('click',()=>showSlide(slide+1));
let touchX=0,touchY=0;
$('.carousel-art').addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY;},{passive:true});
$('.carousel-art').addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX;const dy=e.changedTouches[0].clientY-touchY;if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy))showSlide(slide+(dx<0?1:-1));},{passive:true});


function preventOrphans(root=document){$$('p,h1,h2,h3',root).forEach(el=>{const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())if(walker.currentNode.textContent.trim())nodes.push(walker.currentNode);const last=nodes.at(-1);if(last && /\S+\s+\S+\s*$/.test(last.textContent))last.textContent=bindLastWords(last.textContent);});}
preventOrphans();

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
