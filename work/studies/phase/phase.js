(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const paper = '#ECE9E2', ink = '#17181A', concrete = '#9A958C', slate = '#3A3D42', red = '#E4472A';
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const line = (d, w = 1, color = 'currentColor', opacity = 1, dash = '') =>
    `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" opacity="${opacity}" stroke-dasharray="${dash || 'none'}"/>`;
  const rect = (x, y, w, h, color, opacity = 1, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" opacity="${opacity}"/>`;
  const point = (x, y, r, color = red) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const type = (x, y, size, str, mono = false, anchor = 'start', weight = 500) =>
    `<text x="${x}" y="${y}" class="${mono ? 'technical' : 'grotesk'}" font-weight="${weight}" font-size="${size}" text-anchor="${anchor}">${str}</text>`;
  const use = (id, x, y, w, h) => `<use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const logo = (x,y,w) => use('logo',x,y,w,w/3.42);
  const word = (x,y,w) => use('word',x,y,w,w*.205);
  const art = (name, w, h, content, color = ink) =>
    `<svg role="img" aria-label="${name}" viewBox="0 0 ${w} ${h}" style="color:${color}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  const grid = (x,y,w,h,cols,rows,opacity=.18) =>
    line(range(cols+1,i=>`M${x+i*w/cols} ${y}v${h}`) + range(rows+1,i=>`M${x} ${y+i*h/rows}h${w}`),1,'currentColor',opacity);
  function arcs(x,y,start,gap,n,weight,angle=Math.PI/2,color=red) {
    return range(n, i => {
      const r = start + gap*i, dx = r*Math.cos(angle), dy = r*Math.sin(angle);
      return line(`M${x+dx} ${y-dy}a${r} ${r} 0 0 1 0 ${2*dy}`,weight * .84**i,color,.9**i);
    });
  }
  function wall(x,y,h,material,w=9) {
    let result = rect(x-w/2,y,w,h,ink);
    if (material === 'Wood') result += range(Math.floor(h/12),i=>rect(x-w/3,y+5+i*12,w*2/3,2,paper));
    if (material === 'Felt') result += range(Math.floor(h/7),i=>point(x+(i%2?2:-2),y+4+i*7,1.35,paper));
    return result;
  }

  const room = $('[data-room]'), plan = $('.plan'), [right,left] = all('.room-wall');
  function drawPlan() {
    const w = room.clientWidth, h = room.clientHeight, pad = Math.max(14,w*.04);
    const two = !left.hidden, source = two ? w/2 : pad+(w-2*pad)*.04, mid = h/2+10;
    const wallX = el => parseFloat(el.style.left);
    const narrow = two && w < 535;
    room.classList.toggle('compact', narrow);
    const labels = narrow ? range(4,i=>[1,-1].map(sign=>
      type(source + sign * (i+1) * (w-2*pad)/8.7,22,12,['¼','½','¾','1'][i],true,'middle')
    ).join('')) + type(source,22,11,'beat',true,'middle') : '';
    const material = $('[data-material][aria-pressed=true]').dataset.material;
    const count = {stone:9,wood:5,felt:1}[material];
    const plane = (handle, sign) => {
      const d = Math.abs(wallX(handle)-source);
      const spread = Math.max(0,d-18);
      const edge = Math.min(spread,Math.max(h*.78, spread*.94));
      const guides = d>49 ? line(`M${d-14} -5l-5 5 5 5M${d+14} -5l5 5-5 5`,1.45) : '';
      return `<g transform="translate(${source} ${mid}) scale(${sign} 1)">` +
        (edge>10 ? arcs(0,0,edge*.25,edge*.75/Math.max(1,count-1),count, w>700?2.6:1.85,1.33) : '') +
        guides + '</g>';
    };
    plan.setAttribute('viewBox',`0 0 ${w} ${h}`);
    plan.innerHTML = `<defs><clipPath id="floor"><rect x="${pad}" y="34" width="${w-2*pad}" height="${h-48}"/></clipPath></defs>
      <g clip-path="url(#floor)">` +
      line(range(3,i=>`M${pad} ${34+(h-48)*(i+1)/4}H${w-pad}`),.65,concrete,.52) +
      plane(right,1) + (two ? plane(left,-1) : '') + '</g>' + labels;
  }
  new ResizeObserver(drawPlan).observe(room);
  new MutationObserver(drawPlan).observe(room,{attributes:true,subtree:true,attributeFilter:['style','hidden','aria-valuetext']});
  let moves=0, moved=false;
  function registerMove() {
    if (++moves === 3) $('.result').textContent = 'The further the wall, the later the return.';
  }
  room.addEventListener('phase:move',()=>{
    if (room.classList.contains('dragging')) moved = true;
    else registerMove();
  });
  room.addEventListener('phase:clap',()=>{
    if (moved) { registerMove(); moved=false; }
  });
  drawPlan();

  const rooms = [
    ['stairs','Stairwell','21.4','¼','Stone'],
    ['kitchen','Tiled kitchen','10.7','⅛','Stone'],
    ['hall','Wooden hall','42.9','½','Wood'],
    ['corridor','Carpeted corridor','85.8','1','Felt']
  ];
  function roomCard([id,name,metres,beat,material], i) {
    const x = 58+[96,48,192,384][i], y = 361;
    const outlines = [
      'M29 504V196H272V289H471V526H228M184 526H29V504M218 196V436H340',
      'M29 451V196H471V526H29V497M231 196V282H471M333 282V426H471',
      'M29 502V220H471V502H272M222 502H29M349 220V254M349 468V502',
      'M29 306H471V416H29ZM136 306V196H29V306M341 416V526H471V416'
    ];
    const details = [
      grid(264,319,178,86,10,1,.53)+line('M228 526v-44a44 44 0 0 0-44 44M353 303V420',1.4),
      grid(233,197,237,84,6,2,.48)+grid(333,282,136,144,3,3,.45)+line('M29 451h46a46 46 0 0 1-46 46',1.4),
      line('M222 502v-50a50 50 0 0 1 50 50M55 220v18h40v-18M399 502v-18h40v18',1.5),
      line('M91 306v-45a45 45 0 0 1 45 45M386 416v45a45 45 0 0 1-45-45',1.5)
    ];
    const n=[9,9,5,1][i], span=(x-58)*.84;
    return art(name+', '+metres+' metres, '+beat+' beat, '+material,500,730,
      rect(0,0,500,730,paper)+word(29,34,117)+type(162,55,19,'/ Rooms',true)+type(471,55,19,'0'+(i+1),true,'end')+
      type(26,140,52,name,false,'start',570)+grid(58,169,384,384,4,4,.13)+
      details[i]+line(outlines[i],4)+line(`M58 ${y}H${x}`,1,ink,.5,'4 4')+
      arcs(58,y,i===3?46:span*.32,span*.68/Math.max(1,n-1),n,i===1?1.85:3,i===2?.95:1.2)+
      point(58,y,6)+wall(x,i===3?318:y-69,i===3?86:138,material)+
      line('M29 583H471')+type(29,635,28,metres+' m',true)+type(200,635,28,beat+' beat',true)+type(471,635,28,material,true,'end')+
      type(29,701,17,'Distances shown at 120 beats per minute.',true));
  }

  const pieces = {
    sleeve: art('Black sleeve and licence card front',720,348,
      '<g transform="translate(204 23)">'+rect(0,0,516,302,paper,1,14)+word(139,32,126)+
      line('M133 302A300 300 0 0 1 516 89',3,red)+'</g>'+
      '<path fill="'+ink+'" d="M0 0H317V138a36 36 0 0 0 0 72V348H0Z"/>'+
      use('mark',36,140,52,68)+line('M12 10H306M12 338H306',1,paper,.14),paper),
    licence: art('Your licence. Bought once, yours to keep. Keep your licence file. It works offline for good. No subscription. No account. No online check.',616,360,
      rect(0,0,616,360,paper,1,14)+word(32,32,110)+type(584,51,18,'Your licence',true,'end')+
      line('M32 82H584')+type(30,157,42,'Bought once, yours to keep.',false,'start',590)+
      type(32,202,23,'Keep your licence file. It works offline for good.')+
      line('M32 292H584')+point(39,326,6)+type(62,332,18,'No subscription. No account. No online check.',true)),
    manual: art('Phase quick start. Place a wall. Choose a material. Listen to the return.',640,890,
      rect(0,0,640,890,paper)+line('M15 0V890M20 0V890',1,concrete,.5)+word(48,44,190)+
      type(596,76,19,'AU · VST3 · AAX',true,'end')+line('M48 113H596')+type(41,226,103,'Quick start',false,'start',560)+
      grid(48,276,548,364,6,4,.16)+line('M48 458H504',1,ink,.65,'5 5')+
      arcs(111,458,173,0,1,4,1.47)+point(111,458,10)+rect(493,304,12,308,ink)+
      line('M48 705H596')+type(48,754,29,'Place a wall.')+type(48,794,29,'Choose a material.')+
      type(48,834,29,'Listen to the return.')+use('mark',543,769,53,70)),
    poster: art('Phase studio poster',640,936,
      rect(0,0,640,936,paper)+arcs(104,450,158,82,3,4.3)+rect(101,76,6,748,ink)+point(104,450,9)+word(257,867,126)),
    tote: art('Phase canvas tote',600,828,
      line('M175 379V152C175 -26 425 -26 425 152V379',43,paper)+
      line('M175 379V152C175 -26 425 -26 425 152V379',35,concrete,.67,'1 5')+
      '<path d="M20 300H580L570 807Q570 820 557 820H43Q30 820 30 807Z" fill="'+paper+'"/>'+
      line('M22 342H578M38 305L48 804H552L562 305M154 302V366H196V302L154 366M154 302L196 366M404 302V366H446V302L404 366M404 302L446 366',1.3,concrete,.8,'4 3')+
      word(77,407,135)+arcs(97,620,62,31,5,4,1.06)+point(97,632,11)+rect(457,501,10,262,ink)),
    show: art('Phase. Clap once. Move the wall. Hear the return.',1600,698,
      rect(0,0,1600,698,ink)+grid(0,0,1600,698,12,6,.095)+logo(64,60,269)+
      type(58,376,85,'Clap once.')+type(58,463,85,'Move the wall.')+type(58,550,85,'Hear the return.')+
      type(64,644,20,'AUDIO DELAY    /    AU · VST3 · AAX',true)+
      line('M800 349H1476',1,paper,.6,'6 6')+arcs(800,349,137,57,9,7,1.47)+point(800,349,21)+rect(1463,89,18,520,paper)+
      line('M533 0V698M1067 0V698',3,paper,.26),paper),
    download: art('Download Phase. Current release and all previous versions for AU, VST3 and AAX.',1400,660,
      rect(0,0,1400,660,paper)+logo(66,38,188)+type(1334,74,21,'AU · VST3 · AAX',true,'end')+line('M66 126H1334')+
      type(60,285,100,'Download Phase',false,'start',580)+arcs(977,255,37,12,9,3,.9)+point(977,255,10)+rect(1289,172,9,166,ink)+
      line('M66 387H1334M700 387V603M66 603H1334')+
      type(66,456,38,'Current release')+type(744,456,38,'Previous versions')+
      type(744,505,24,'Every previous version stays here.')+
      rect(66,519,256,60,ink,1,4)+'<g color="'+paper+'">'+type(90,559,25,'Download')+line('M287 534v27m-11-11 11 11 11-11M272 568h30',2)+'</g>'+
      type(744,574,24,'All versions')+use('arrow',883,551,29,29)),
    launch: art('Phase launch artwork',640,640,
      rect(0,0,640,640,ink)+grid(0,0,640,640,5,5,.12)+word(40,42,268)+
      arcs(64,384,99,43,9,5,.65)+point(64,384,13)+rect(566,112,12,465,paper),paper)
  };
  rooms.forEach((r,i)=>pieces[r[0]]=roomCard(r,i));

  const descriptions = [
    'Stone gives bright, repeated echoes. Wood gives fewer, warmer ones. Felt gives one dark return.',
    'A second wall sends the returns to opposite ears.',
    'Start in a named room, then move its wall or change the material.',
    'Every control works from the keyboard. The screen reader says “Wall, 42.9 metres, ½ beat, Stone.”'
  ];
  function plugin(view) {
    const two = view === 1, presets = view === 2, keys = view === 3;
    const x = two ? 540 : 106, step = two ? 113 : 218, y = 295;
    const label = (x,y,str) => type(x,y,19,str,true);
    const switcher = (x,on,name) => rect(x,566,45,24,on?paper:slate,1,12)+point(x+(on?33:12),578,8,on?ink:paper)+type(x+57,585,21,name);
    const button = (x,w,str,active) => rect(x,553,w,50,active?paper:slate,1,5)+
      '<g color="'+(active?ink:paper)+'">'+type(x+w/2,585,21,str,false,'middle',570)+'</g>';
    const side = sign => '<g transform="translate('+x+' '+y+') scale('+sign+' 1)">'+
      '<svg x="0" y="-134" width="457" height="268" overflow="hidden">'+
      arcs(0,134,two?44:96,two?(sign>0?18:42):37,9,3.4,1.37)+'</svg>'+
      range(4,i=>'<g transform="translate('+step*(i+1)+' -150) scale('+sign+' 1)">'+
      type(0,0,16,['¼','½','¾','1'][i]+' beat',true,'middle')+'</g>')+'</g>';
    const movingWall = x => wall(x,161,268,'Stone',9)+rect(x-15,293,30,4,ink);
    let canvas = rect(28,104,1024,384,paper,1,5)+'<g color="'+ink+'">'+
      grid(two ? 88 : 106,161,step*(two?8:4),268,two?8:4,4,.26)+
      line('M60 161H1020V429H60Z',1,concrete)+side(1)+point(x,y,8)+movingWall(x+step*2)+
      (two ? side(-1)+movingWall(x-step*4) : rect(60,161,4,268,ink))+
      label(60,466,two?'L   85.8 m · 1 beat':'Wall   42.9 m · ½ beat')+
      type(1020,466,19,two?'R   42.9 m · ½ beat':keys?'':'Stone',true,'end')+'</g>';
    if (presets) {
      canvas = rect(28,104,1024,384,paper,1,5)+'<g color="'+ink+'">'+
        ['Preset rooms','Distance','Beat','Material'].map((str,i)=>label([60,473,681,854][i],156,str)).join('')+
        rooms.map(([,name,m,b,mat],i)=>{
          const y=212+i*76;
          return line('M60 '+(y-35)+'H1020',1,concrete)+(i===0?point(71,y,7):'')+
            type(96,y+9,27,name)+label(473,y+7,m+' m')+label(681,y+7,b)+type(854,y+9,25,mat);
        }).join('')+'</g>';
    }
    let body = rect(0,0,1080,650,ink,1,12)+logo(32,23,194)+label(468,60,'120 BPM')+
      type(1018,60,21,presets?'Stairwell':'Preset rooms',false,'end')+line('M1029 48l7 7 7-7',2)+canvas+
      button(28,110,'Clap',false)+button(164,101,'Stone',true)+button(269,101,'Wood',false)+button(374,89,'Felt',false)+
      switcher(499,two,'Second wall')+switcher(720,true,'Beat snap')+label(937,585,'Mix  35%');
    if (keys) {
      const stops = [[873,77],[543,183],[82,537],[214,537],[319,537],[418,537],[522,537],[743,537],[1008,537]];
      body += line('M528 152h29v286h-29Z',2.3,ink)+
        stops.map(([x,y],i)=>point(x,y,14,i===1?ink:paper)+'<g color="'+(i===1?paper:ink)+'">'+type(x,y+6,17,i+1,true,'middle',650)+'</g>').join('')+
        rect(581,243,435,99,ink,1,6)+label(604,284,'“Wall, 42.9 metres, ½ beat,')+label(604,316,'Stone.”')+
        '<g color="'+ink+'">'+type(1020,466,17,'Tab   Next control     Arrows   Adjust',true,'end')+'</g>';
    }
    return art(descriptions[view],1080,650,body,paper);
  }

  const dialog = $('dialog');
  function mountArtwork(el, svg) {
    el.innerHTML = svg;
    const name = $('svg', el).getAttribute('aria-label');
    const zoom = document.createElement('button');
    zoom.className = 'enlarge';
    zoom.setAttribute('aria-label','Enlarge — '+name);
    zoom.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">'+line('M5 19 19 5M9 5h10v10M15 19H5V9',1.5)+'</svg>';
    zoom.onclick = () => {
      const proof = $('.proof');
      proof.innerHTML = svg;
      const box = $('svg',proof).viewBox.baseVal;
      proof.style.background = ['sleeve','tote'].includes(el.dataset.art) ? concrete : 'transparent';
      proof.style.setProperty('--ratio',box.width/box.height);
      dialog.showModal();
      dialog.scrollTop=dialog.scrollLeft=0;
    };
    el.append(zoom);
  }
  dialog.addEventListener('click', e=>{ if (e.target===dialog) dialog.close(); });
  all('[data-art]:not(.window)').forEach(el=>mountArtwork(el,pieces[el.dataset.art]));
  all('[data-mini]').forEach(el=>{
    el.innerHTML=pieces[el.dataset.mini];
    if (el.dataset.mini !== 'launch') {
      const tile = $('svg',el);
      tile.setAttribute('viewBox','0 66 500 500');
    }
  });

  const views = all('.views button');
  function setView(i) {
    views.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
    mountArtwork($('.window'),plugin(i));
    $('#view-copy').textContent=descriptions[i];
  }
  views.forEach((btn,i)=>btn.onclick=()=>setView(i));
  setView(0);

  const slides = [
    ['A delay you set','by placing a wall.'],
    ['Move it further away.','Hear it come back later.'],
    ['Stone returns bright.','Wood warmer.','Felt once and dark.'],
    ['Add a second wall.','Left, right, left.'],
    ['Bought once.','Works offline.','Every control works','by keyboard.']
  ];
  function slide(i) {
    const dark=i===3||i===4, fg=dark?paper:ink;
    const drawings=[
      arcs(64,382,68,41,9,4,.61)+point(64,382,10)+rect(486,258,11,302,ink),
      arcs(64,400,110,46,9,4,.47)+point(64,400,10)+rect(582,275,11,286,ink),
      ['Stone','Wood','Felt'].map((mat,j)=>wall(176+j*189,289,240,mat,12)+arcs(66+j*189,409,30,8,[9,5,1][j],4,1.4)+point(66+j*189,409,8)).join(''),
      rect(67,237,10,322,paper)+rect(520,237,10,322,paper)+point(320,398,10)+arcs(320,398,53,28,5,4,1.4)+'<g transform="translate(640 0) scale(-1 1)">'+arcs(320,398,60,33,6,4,1.4)+'</g>',
      logo(195,396,250)
    ];
    return art(slides[i].join(' '),640,640,rect(0,0,640,640,dark?ink:paper)+
      grid(0,0,640,640,5,5,.11)+drawings[i]+
      slides[i].map((s,j)=>type(32,72+j*53,49,s,false,'start',560)).join('')+
      word(34,590,96)+type(605,610,20,'0'+(i+1)+' / 05',true,'end'),fg);
  }
  function sequence(node,n,paint) {
    const [prev,next]=all('button',node);
    let index=0;
    function update(delta) {
      index=(index+n+delta)%n;
      $('.count',node).textContent=(index+1)+' / '+n;
      paint(index);
    }
    prev.innerHTML=next.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#arrow"/></svg>';
    prev.onclick=()=>update(-1);
    next.onclick=()=>update(1);
    let start;
    node.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
    node.addEventListener('touchend',e=>{
      if (!start) return;
      const t=e.changedTouches[0], dx=t.clientX-start.clientX;
      if (Math.abs(dx)>Math.max(42,Math.abs(t.clientY-start.clientY))) update(dx<0?1:-1);
      start=null;
    });
    update(0);
  }
  sequence($('.slides').parentNode,slides.length,i=>$('.slides').innerHTML=slide(i));
  sequence($('.story').parentNode,2,i=>{
    $('.story p').textContent=['Clap once. Hear the wall.','Move the wall. Hear the difference.'][i];
    $('.story').style.setProperty('--photo',`url("img/wild-${i?'studio':'stairwell'}.webp")`);
  });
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
