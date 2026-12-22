(() => {
  const svg=document.querySelector('.tracing'), hint=document.querySelector('.hint');
  const scale=(1303-138)/182, values=[0,2,1];
  const cm=v=>(v===0?'':v<0?'−':'+')+Math.abs(v).toFixed(1)+' cm';
  const arc=(i,d)=>{
    if(i===0) return 'M370 '+(731+d)+' Q400 '+(714+d)+' 444 '+(721+d);
    if(i===1) return 'M669 402 C678 443 '+(677+d)+' 507 '+(677+d)+' 555 S686 651 679 706';
    return 'M428 '+(749+d)+' Q474 '+(756+d)+' 492 '+(748+d)+' Q522 '+(738+d)+' 532 664 M599 665 Q611 '+(746+d)+' 640 '+(749+d)+' L690 '+(747+d);
  };
  const names=['Cuff','Waist','Hem'], limits=[5,4,7];
  const mobile=matchMedia('(min-width:760px) and (min-aspect-ratio: 1/1)');
  const anchor=i=>[[402,721+values[0]*scale],[677+values[1]*scale,555],[644,749+values[2]*scale]][i];
  const elements=names.map((name,i)=>{
    const shell=document.createElementNS(svg.namespaceURI,'g');
    shell.innerHTML=`<path stroke-dasharray="5 6" stroke-width="1.4" d="${arc(i,0)}"/>
      <g filter="url(#chalk)"><path stroke-width="7" opacity=".23"/><path stroke-width="3.5"/></g>
      <path opacity=".8" stroke-width="1"/>
      <text/><g role="slider" tabindex="0" aria-label="${name} change in centimetres" aria-orientation="${i===1?'horizontal':'vertical'}" aria-valuemin="-${limits[i]}" aria-valuemax="${limits[i]}" style="cursor:${i===1?'ew':'ns'}-resize">
      <circle fill="transparent" stroke="none"/><circle fill="#eeeae1" stroke="#eeeae1" stroke-width="1" r="12"/>
      <path d="M-6 0H6M0 -6V6" stroke="#a23e2e" stroke-width="2.6" transform="rotate(-9)"/></g>`;
    svg.appendChild(shell);
    const knob=shell.lastElementChild;
    let active;
    knob.onpointerdown=e=>{
      if(active||!e.isPrimary||e.button!==0)return;
      stop();knob.setPointerCapture(e.pointerId);
      active={at:i===1?e.clientX:e.clientY,start:values[i]};
    };
    knob.onpointermove=e=>{
      if(!active||!knob.hasPointerCapture(e.pointerId))return;
      const delta=((i===1?e.clientX:e.clientY)-active.at)/svg.getScreenCTM().a/scale;
      set(i,active.start+delta);
    };
    knob.onlostpointercapture=()=>active=null;
    knob.onkeydown=e=>{
      const step={ArrowLeft:-.5,ArrowRight:.5,ArrowDown:i===1?-.5:.5,ArrowUp:i===1?.5:-.5,Home:-limits[i]-values[i],End:limits[i]-values[i]}[e.key];
      if(step==null)return;
      e.preventDefault();stop();set(i,values[i]+step);
    };
    return {knob,lines:shell.children[1].children,label:shell.children[3],leader:shell.children[2]};
  });
  function set(i,v){
    values[i]=Math.min(limits[i],Math.max(-limits[i],Math.round(v*10)/10));
    render();
  }
  function render(){
    const desktop=mobile.matches, unit=1/svg.getScreenCTM().a;
    const edge=Math.min(370,document.documentElement.clientWidth*.45*unit);
    elements.forEach(({knob,lines,label,leader},i)=>{
      const [x,y]=anchor(i),side=i===0?-1:1;
      for(const line of lines)line.setAttribute('d',arc(i,values[i]*scale));
      knob.setAttribute('transform',`translate(${x},${y}) scale(${Math.max(.88,unit*1.04)})`);
      knob.setAttribute('aria-valuenow',values[i]);
      knob.setAttribute('aria-valuetext',cm(values[i]));
      knob.firstElementChild.setAttribute('r',Math.max(24,24*unit/Math.max(.88,unit*1.04)));
      const size=desktop?Math.max(10,unit*11):10*unit;
      const tx=desktop?561+side*306:561+side*edge;
      const ty=desktop?y:i===1?y-32*unit:y+40*unit;
      leader.setAttribute('d',desktop?`M${x} ${y} H${tx-side*10}`:`M${x} ${y} l${side*34} ${ty-y} H${tx-side*52*unit}`);
      label.setAttribute('x',tx);
      label.setAttribute('y',ty-size*.28);
      label.setAttribute('font-size',size);
      label.setAttribute('text-anchor',desktop?(i?'start':'end'):(i?'end':'start'));
      label.innerHTML=`<tspan>${names[i].toUpperCase()}</tspan><tspan x="${tx}" dy="1.36em">${cm(values[i])}</tspan>`;
    });
  }
  let frame;
  function stop(){
    cancelAnimationFrame(frame);hint.hidden=false;
    for(const l of elements[0].lines)l.style.strokeDasharray='';
  }
  document.getElementById('reset').onclick=()=>{stop();values.fill(0);render()};
  new ResizeObserver(render).observe(svg);
  mobile.addEventListener('change',render);
  function draw(t){
    const n=Math.min(1,Math.max(0,(t-begin-350)/850));
    set(0,-1.8*(1-(1-n)**2));
    for(const line of elements[0].lines)line.style.strokeDasharray=n<1?`${n*80} 90`:'';
    if(n<1)frame=requestAnimationFrame(draw);
    else stop();
  }
  const begin=performance.now();
  draw(matchMedia('(prefers-reduced-motion: reduce)').matches?begin+1300:begin);

})();
