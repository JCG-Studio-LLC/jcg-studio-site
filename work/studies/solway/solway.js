(() => {
'use strict';
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const hero = $('.hero'), slider = $('#hour'), play = $('#play');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a=0, b=1) => Math.max(a, Math.min(v,b));
function ease(a,b,v) {
  const p=clamp((v-a)/(b-a));
  return p*p*(3-2*p);
}
const points=[[6,8],[7,10],[9,26],[12,63],[15,87],[17,96],[18,94],[19,86],[21,71],[24,49],[27,26],[30,8]];
function charge(t){
  const at=points.findIndex(p=>p[0]>=t);
  if(at<=0) return 8;
  const [a,v]=points[at-1], [b,w]=points[at];
  return v+(w-v)*(t-a)/(b-a);
}
function clock(m) {
  const h=Math.floor(m/60)%24;
  return (h%12 || 12)+':'+String(m%60).padStart(2,'0')+(h>=12?' PM':' AM');
}
function phase(t){
  if(t<7.5||t>=29) return ['Dawn','The town draws on the last of yesterday’s heat as the first light reaches the panels.'];
  if(t<11.5) return ['Morning','Electricity from the solar field heats the carbon blocks. The light behind the glass begins to rise.'];
  if(t<13.5) return ['Midday','The sun is high. The carbon core stores heat for the evening while the town goes about its day.'];
  if(t<17.4) return ['Afternoon','Inside the insulated core, the carbon blocks glow. The light column nears the top of the tower.'];
  if(t<18.6) return ['Sunset','As the solar field falls into shadow, the tower starts drawing on stored heat.'];
  if(t<20.5) return ['Dusk','The hot carbon blocks glow. Special cells convert their light into electricity as families turn on their lights.'];
  if(t<23.5) return ['Evening','Heat left over from power generation warms water for the town’s taps and showers.'];
  if(t<24.5) return ['Midnight','The tower still holds about half of the day’s heat. The light drops as the town draws on it.'];
  return ['Night','The town is quiet. The battery continues to supply power and hot water until sunrise.'];
}
$('#ticks').innerHTML='<i></i>'.repeat(97);
$('#gauge').innerHTML='<i></i>'.repeat(12);
const gauge=$$('#gauge i'), stops=$$('.stops button');
let lastMinute=-1;
function render(m) {
  const t=m/60;
  const sun=ease(5.4,8.6,t)*(1-ease(16.4,19.2,t))+.1*ease(28.8,30,t);
  const night=t<12 ? .92*(1-ease(5.25,7.35,t)):ease(18.9,21.4,t)*(1-.64*ease(28,30,t));
  const heat=charge(t);
  const css=hero.style;
  css.setProperty('--sunlight',sun.toFixed(3));
  css.setProperty('--darkness',night.toFixed(3));
  css.setProperty('--twilight',clamp(1-sun-night*.92,0,1).toFixed(3));
  css.setProperty('--level',heat+'%');
  css.setProperty('--cursor',((m-360)/14.4)+'%');
  const minute=Math.round(m);
  if(lastMinute===minute) return;
  lastMinute=minute;
  const percent=Math.round(heat), tm=clock(minute), [name,desc]=phase(t);
  slider.value=minute;
  $('#time').textContent=tm;
  $('#time').dateTime=String(Math.floor(minute/60)%24).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
  $('#phase').textContent=name;
  $('#description').textContent=desc;
  $('#percent').textContent=percent+'%';
  slider.setAttribute('aria-valuetext',tm+', '+name+', '+percent+' percent stored heat');
  gauge.forEach((el,i)=>el.classList.toggle('on',i<Math.round(heat*.12)));
  stops.forEach(b=>b.classList.toggle('current',Math.abs(m-Number(b.dataset.min))<=90));
}
let playing=false, raf=0, last=0, at=Number(slider.value), targetFrame=0;
function stop(){
  playing=false; cancelAnimationFrame(raf);cancelAnimationFrame(targetFrame);
  play.classList.remove('playing');
  play.title='Play 24-hour cycle';
  play.setAttribute('aria-label',play.title);
}
function tick(now){
  at+=Math.min(80,now-last)*1440/46000;
  last=now;
  if(at>1800) at-=1440;
  render(at);
  raf=requestAnimationFrame(tick);
}
play.addEventListener('click',()=>{
  if(playing){stop();return}
  stop(); playing=true;
  play.classList.add('playing');play.title='Pause cycle';
  play.setAttribute('aria-label',play.title);
  last=performance.now();raf=requestAnimationFrame(tick);
});
slider.addEventListener('pointerdown',stop);
slider.addEventListener('input',()=>{stop();at=Number(slider.value);render(at)});
stops.forEach(b=>b.addEventListener('click',()=>{
  stop();
  const from=at, to=Number(b.dataset.min), start=performance.now();
  function seek(now){
    const p=reduced.matches?1:clamp((now-start)/720);
    at=from+(to-from)*ease(0,1,p);render(at);
    if(p<1) targetFrame=requestAnimationFrame(seek);
  }
  seek(start);
}));
render(at);
const closeReadout=()=>{$('#reading').hidden=true;$('#explain').setAttribute('aria-expanded','false')};
$('#explain').addEventListener('click',()=>{
  const show=$('#reading').hidden;
  $('#reading').hidden=!show;
  $('#explain').setAttribute('aria-expanded',String(show));
});
document.addEventListener('click',e=>{if(!e.target.closest('.reserve'))closeReadout()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#reading').hidden){closeReadout();$('#explain').focus()}});
let sound, volume, active=false;
function soundscape(){
  sound = new (window.AudioContext || window.webkitAudioContext)();
  volume=sound.createGain();volume.gain.value=0;volume.connect(sound.destination);
  const air=sound.createBuffer(1,6*sound.sampleRate,sound.sampleRate);
  const data=air.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  const wind=sound.createBufferSource(),filter=sound.createBiquadFilter();
  wind.buffer=air;wind.loop=true;filter.type='lowpass';filter.frequency.value=420;
  const windLevel=sound.createGain();windLevel.gain.value=.12;
  wind.connect(filter).connect(windLevel).connect(volume);wind.start();
  [110,164.81,220.16,277.18,329.63,493.89].forEach((f,i)=>{
    const o=sound.createOscillator(),amp=sound.createGain(),swelling=sound.createOscillator(),scale=sound.createGain();
    o.frequency.value=f; amp.gain.value=.034/(1+i*.5);
    swelling.frequency.value=.032+i*.0097;scale.gain.value=amp.gain.value*.81;
    swelling.connect(scale).connect(amp.gain);o.connect(amp).connect(volume);o.start();swelling.start();
  });
}
const toggle=$('.sound');
function setAudio(on){
  active=on;
  if(on){if(!sound)soundscape();sound.resume().catch(()=>setAudio(false))}
  if(volume){
    const now=sound.currentTime;
    volume.gain.cancelScheduledValues(now);
    volume.gain.setTargetAtTime(on?1:0,now,on ? .35 : .08);
    if(!on) setTimeout(()=>{if(!active)sound.suspend()},500);
  }
  toggle.setAttribute('aria-pressed',String(on));
  toggle.title=on?'Turn ambient sound off':'Turn ambient sound on';
  toggle.setAttribute('aria-label',toggle.title);
}
if(!(window.AudioContext||window.webkitAudioContext))toggle.hidden=true;
toggle.addEventListener('click',()=>setAudio(!active));
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(active)setAudio(false)}});
const photos=$$('.photos img'), panes=$$('.panes details');
panes.forEach((pane,i)=>{
  pane.querySelector('summary').addEventListener('click',e=>{if(pane.open)e.preventDefault()});
  pane.addEventListener('toggle',()=>{
    if(!pane.open)return;
    panes.forEach((p,k)=>{if(i!==k)p.open=false});
    photos.forEach((image,k)=>{
      image.classList.toggle('shown',k===i);image.setAttribute('aria-hidden',String(k!==i));
    });
  });
});
$('#grid').addEventListener('click',e=>{
  const b=e.currentTarget;
  b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
});
const drawing=$('.drawing');
$('#assemble').addEventListener('click',()=>{
  drawing.classList.remove('assembling');
  drawing.getBoundingClientRect();
  drawing.classList.add('assembling');
});
drawing.addEventListener('animationend',()=>drawing.classList.remove('assembling'));
const choices=$$('.lockups button'), variations=$$('.logo-variants img');
choices.forEach((button,i)=>button.addEventListener('click',()=>{
  choices.forEach((item,k)=>item.setAttribute('aria-pressed',String(k===i)));
  variations.forEach((logo,k)=>logo.setAttribute('aria-hidden',String(k!==i)));
}));

const gallery=$('#artwork'), pieces=$$('.piece'), artView=$('.art-view');
const originals=$$('.piece img');
let selected=0, touchStart=null;
function displayPiece(n){
  selected=(n+pieces.length)%pieces.length;
  const img=originals[selected].cloneNode(false);
  img.loading='eager';
  img.draggable=false;
  artView.replaceChildren(img);
  $('#piece-title').textContent=pieces[selected].dataset.title;
  $('#piece-number').textContent=String(selected+1).padStart(2,'0')+' / '+String(pieces.length).padStart(2,'0');
  $('#piece-format').textContent=selected<2?'Applications':'Town poster series';
}
pieces.forEach((button,i)=>button.addEventListener('click',()=>{
  if(!gallery.showModal){window.open(originals[i].src,'_blank','noopener');return}
  displayPiece(i);
  gallery.showModal();
}));
$$('.art-arrows button').forEach((b,i)=>b.addEventListener('click',()=>displayPiece(selected+(i===0?-1:1))));
$('.art-close').addEventListener('click',()=>gallery.close());
artView.addEventListener('click',()=>gallery.close());
gallery.addEventListener('keydown',e=>{
  if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
  e.preventDefault();
  displayPiece(selected+(e.key==='ArrowRight'?1:-1));
});
artView.addEventListener('touchstart',e=>{
  touchStart=e.touches.length===1?e.touches[0]:null;
},{passive:true});
artView.addEventListener('touchcancel',()=>touchStart=null);
artView.addEventListener('touchend',e=>{
  if(!touchStart)return;
  const end=e.changedTouches[0],dx=end.clientX-touchStart.clientX,dy=end.clientY-touchStart.clientY;
  touchStart=null;
  if(Math.abs(dx)>44&&Math.abs(dx)>1.35*Math.abs(dy)){
    if(e.cancelable)e.preventDefault();
    displayPiece(selected+(dx<0?1:-1));
  }
},{passive:false});
gallery.addEventListener('close',()=>{touchStart=null;artView.replaceChildren()});

const modes=$$('.modes button');
modes.forEach(button=>button.addEventListener('click',()=>{
  const h=Number(button.dataset.hour), heat=Math.round(charge(h||24));
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $('.phone-value').textContent=heat+'%';$('.mobile-product').style.setProperty('--heat',heat+'%');
  $('.phone-time').textContent=clock(h*60).split(' ')[0];
  $('.phone-clock').textContent=clock(h*60);
  $('.phone-status').textContent=h===9?'Storing heat':'Supplying town';
}));
const next=$('.next'), project=$('#next-project');
if(location.pathname.includes('/work/studies/solway/')){
  next.href='../baffle/';
  $('footer .jcg').href='../../../';
} else if(project.showModal){
  next.setAttribute('aria-haspopup','dialog');
  next.addEventListener('click',event=>{
    event.preventDefault();
    project.showModal();
  });
  project.addEventListener('click',event=>{
    const box=project.getBoundingClientRect();
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom) project.close();
  });
}
if(window.IntersectionObserver){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.target===hero){if(!entry.isIntersecting)stop()}
    else if(entry.isIntersecting){entry.target.classList.add('show');observer.unobserve(entry.target)}
  }));
  observer.observe(hero);observer.observe($('.lastlight'));
}
})();
