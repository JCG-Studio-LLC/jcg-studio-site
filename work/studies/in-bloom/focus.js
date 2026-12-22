(() => {
  const lens = document.querySelector('.lens');
  const photo = lens.querySelector('img'), depth = new Image();
  const frame = document.querySelector('#frame'), prompt = document.querySelector('.prompt span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let canvas = lens.querySelector('canvas');
  depth.src = 'img/hero-depth.webp';

  function bounds(w,h) {
    const wide = w >= 700, ratio = w/h/.75;
    const x = Math.min(1,ratio)/(wide ? 1.37 : 1.15), y = x / ratio;
    return [Math.min(1-x,Math.max(0,.49-x*(wide?.67:.57))),Math.max(0,.55-y*(wide?.54:.61)),x,y];
  }

  function glRenderer() {
    const gl = canvas.getContext('webgl2',{alpha:false, antialias:false, preserveDrawingBuffer:true});
    if (!gl) throw Error('WebGL unavailable');
    const program = gl.createProgram();
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, '#version 300 es\n'+source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
    }
    compile(gl.VERTEX_SHADER,`
      uniform vec4 crop;
      out vec2 uv;
      void main(){
        vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
        gl_Position=vec4(2.*p-1.,0.,1.);
        uv=crop.xy+vec2(p.x,1.-p.y)*crop.zw;
      }`);
    compile(gl.FRAGMENT_SHADER,`
      precision highp float;
      uniform sampler2D iris, map;
      uniform float plane, aperture;
      in vec2 uv;
      out vec4 pixel;
      void main(){
        float d=texture(map,uv).r;
        float radius=max(0.,abs(d-plane)-.022)*aperture;
        vec3 color=textureLod(iris,uv,0.).rgb;
        if(radius>0.4){
          float mip=max(0.,log2(radius*.62));
          vec3 sum=vec3(0.);
          vec2 ray=vec2(1.,0.);
          for(int i=0; i<12; i++){
            vec2 delta=ray*radius*sqrt((float(i)+.5)/12.)/vec2(textureSize(iris,0));
            sum+=textureLod(iris,uv+delta,mip).rgb;
            ray=mat2(-.737369,.67549,-.67549,-.737369)*ray;
          }
          color=mix(color,sum/12.,smoothstep(.4,1.8,radius));
        }
        pixel=vec4(color,1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const loc = n => gl.getUniformLocation(program,n);
    [photo,depth].forEach((im,i)=>{
      const t = gl.TEXTURE_2D;
      gl.activeTexture(gl.TEXTURE0+i);
      gl.bindTexture(t,gl.createTexture());
      gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(t,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
      gl.generateMipmap(t);
      gl.uniform1i(loc(i?'map':'iris'),i);
    });
    const plane = loc('plane'), aperture = loc('aperture');
    return {
      resize(w,h,box) {
        const scale=Math.min(devicePixelRatio,1800/Math.max(w,h));
        canvas.width=w*scale; canvas.height=h*scale;
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform4fv(loc('crop'),box);
      },
      draw(f,a) {
        gl.uniform1f(plane,f); gl.uniform1f(aperture,a*54);
        gl.drawArrays(gl.TRIANGLES,0,3);
      }
    };
  }

  function cpuRenderer() {
    const fresh=canvas.cloneNode();
    canvas.replaceWith(fresh); canvas=fresh;
    const ctx=canvas.getContext('2d',{alpha:false});
    const scratch=document.createElement('canvas'), c=scratch.getContext('2d',{willReadFrequently:true});
    let levels, z, result, rect;
    return {
      resize(w,h,box) {
        const k = Math.min(1,850/Math.max(w,h));
        scratch.width=w*k; scratch.height=h*k;
        rect=box.map((n,i)=>n*(i%2?1600:1200));
        const read=(im,blur)=>{
          const {width,height}=scratch;
          c.filter=blur?'blur('+blur+'px)':'none';
          c.drawImage(im,...rect,0,0,width,height);
          return c.getImageData(0,0,width,height);
        };
        z=read(depth,0).data;
        levels=[0,1.5,4,9,18,32].map(n=>read(photo,n*scratch.width/rect[2]).data);
        result=c.createImageData(scratch.width,scratch.height);
        canvas.width=w*Math.min(2,devicePixelRatio); canvas.height=h*Math.min(2,devicePixelRatio);
      },
      draw(f,a){
        if(!a){ctx.drawImage(photo,...rect,0,0,canvas.width,canvas.height);return}
        const pixels=result.data;
        for(let i=0;i<pixels.length;i+=4){
          const v=Math.min(5,Math.max(0,Math.abs(z[i]/255-f)-.022)*a*10);
          const j=Math.min(4,v|0), mix=v-j, l=levels[j], r=levels[j+1];
          for(let b=i;b<i+3;b++) pixels[b]=l[b]+(r[b]-l[b])*mix;
          pixels[i+3]=255;
        }
        c.putImageData(result,0,0);ctx.drawImage(scratch,0,0,canvas.width,canvas.height);
      }
    };
  }

  Promise.all([photo.decode(),depth.decode()]).then(()=>{
    let renderer, position=0, aperture=1, motion, drag=null;
    try { renderer=glRenderer() } catch { renderer=cpuRenderer() }
    const clamp=x=>Math.min(1,Math.max(0,x));
    function paint(){
      frame.textContent='frame '+String(Math.round(position*63)+1).padStart(2,'0')+' / 64';
      renderer.draw(1-position*.91,aperture);
      canvas.style.visibility="visible";
    }
    function resize(){
      const {clientWidth:w,clientHeight:h}=lens;
      renderer.resize(w,h,bounds(w,h));paint();
    }
    canvas.addEventListener('webglcontextlost',()=>{renderer=cpuRenderer();resize()});
    new ResizeObserver(resize).observe(lens);
    resize();
    function animate(length,fn,end){
      cancelAnimationFrame(motion);
      const start=performance.now();
      function next(now){
        const t=reduced.matches?1:clamp((now-start)/length);
        fn(t*t*(3-2*t));paint();
        if(t<1) motion=requestAnimationFrame(next); else end();
      }
      motion=requestAnimationFrame(next);
    }
    const invite=()=>{prompt.textContent='Drag down to focus'};
    function merge(){
      prompt.textContent='Stacking frames';
      const from=position;
      animate(620,t=>{aperture=1-t;position=from+(1-from)*t},invite);
    }
    if(reduced.matches){position=1;aperture=0;paint();invite()}
    else animate(3400,t=>{position=t},merge);
    function pull(p){
      cancelAnimationFrame(motion);aperture=1;position=clamp(p);
      prompt.textContent='Release to stack';paint();
    }
    lens.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      lens.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,y:e.clientY};pull(0);
    });
    lens.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId)return;
      pull(position+(e.clientY-drag.y)/(lens.clientHeight*.46));
      drag.y=e.clientY;
    });
    function endPull(e) {
      if(e.pointerId!==drag?.id)return;
      drag=null;
      merge();
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])lens.addEventListener(event,endPull);
    lens.addEventListener('keydown',e=>{
      if(!['ArrowDown','ArrowUp'].includes(e.key))return;
      e.preventDefault();pull((aperture===0&&e.key==='ArrowDown'?0:position)+(e.key==='ArrowDown'?1:-1)/63);
    });
    lens.addEventListener('keyup',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)) merge()});
  }).catch(()=>{photo.style.filter='none';canvas.style.display='none';prompt.parentElement.style.display='none'});
})();
