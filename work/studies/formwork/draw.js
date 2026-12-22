const ink='#25312B', paper='#F3F0E7', birch='#E7D9C2', cedar='#B87948', sage='#91A08C', black='#262522';
const models=[{n:120,w:120,h:100},{n:192,w:160,h:120},{n:280,w:200,h:140}];
const get=id=>document.getElementById(id);
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const box=(x,y,w,h,c=paper,s='none',b=1,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${s}" stroke-width="${b}" rx="${r}"/>`;
const line=(d,s=ink,b=1,c='none',dash='')=>`<path d="${d}" stroke="${s}" stroke-width="${b}" fill="${c}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
const dot=(x,y,r,c=ink,s='none',b=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${b}"/>`;
const group=(x,y,content,a=0,k=1,alpha=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" opacity="${alpha}">${content}</g>`;
const label=(x,y,t,size=14,c=ink,anchor='start',weight=0)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="${anchor}" ${weight?'font-weight="'+weight+'" letter-spacing="-.029em"':'class="draft"'}>${t}</text>`;
const use=(x,y,w,c=ink,id='logo')=>`<use x="${x}" y="${y}" width="${w}" height="${id==='mark'?w:w/5.5}" href="#${id}" color="${c}"/>`;
const art=(w,h,content,alt='')=>`<svg viewBox="0 0 ${w} ${h}" ${alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"'}>${content}</svg>`;
const tag=(x,y,id,c=ink,size=13,bg='none')=>box(x,y,id.length*size*.61+size*1.4,size*1.95,bg,c,size*.075)+label(x+size*.7,y+size*1.32,id,size,c);
const seam=(x,y,w,h,n,c=ink,a=.28)=>group(x,y,times(n-1,i=>line(`M${(i+1)*w/n} 0v${h}`,c,.9)),0,1,a);
const dim=(x,y,width,txt,size=12,angle=0,c=ink)=>group(x,y,line(`M0 -7V7M${width} -7V7M-4 4L4 -4M${width-4} 4l8 -8M0 0H${width}`,c,.9)+label(width/2,-7,txt,size,c,'middle'),angle);
const walk=(d,x,y,u,v,c=cedar,k=1)=>line(d,c,2.5*k,'none',6*k+' '+5*k)+dot(x,y,4*k,c)+dot(u,v,5*k,paper,c,2.5*k);
function seeded(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function elevation(w,c=ink,f=paper){
 const glass=w-74;
 return box(-2,-4,w+4,6,c)+box(0,2,w,86,f,c,2)+seam(0,2,w,86,w/40,c,.85)+
 seam(0,2,w,86,w/4,c,.22)+box(14,15,glass,50,f,c,2.3)+box(17,18,glass-6,44,'none',c)+
 line('M21 55h'+(glass-14)+'m-16 0v-8l-5 -4m1 3l-4 -5',c,1.1)+
 box(w-37,15,33,73,f,c,2)+box(w-34,18,27,70,'none',c)+box(w-31,51,1.8,10,c)+
 line(`M-13 89H${w+14}M${w-40} 89v4h39v-4`,c,1.4);
}
function plan(w,h,reverse=false){
 const c=reverse?paper:ink,f=reverse?ink:paper;
 const desk=w-70;
 const chair=box(-11,-9,22,16,f,c,1,4)+line('M-11 -6Q0 -12 11 -6',c,2);
 return box(0,0,w,h,f,c,reverse?0:2)+box(5,5,w-10,h-10,'none',c,1.3)+
 seam(0,0,w,5,w/40,c,1)+seam(0,h-5,w,5,w/40,c,1)+
 box(w-36,h-7,30,9,f)+line(`M${w-6} ${h-3}v-30a30 30 0 0 0 -30 30`,c,1.2)+
 line(`M${w-6} ${h-3}v-30`,c,2.7)+box(13,h-6,w-72,7,reverse?cedar:paper,c,1.4)+
 line(`M13 ${h-2.5}h${w-72}`,c,1)+
 box(13,h-28,desk,21,f,c)+group(12+desk/2,h-38,chair)+
 box(12+desk/2-9,h-26,18,11,f,c,.8,1)+line(`M${12+desk/2-9} ${h-17}h18`,c,1.7)+
 dot(20,h-19,3,'none',c)+box(6,6,12,h*.46,f,c)+times(3,i=>line('M6 '+(6+h*.115*(i+1))+'h12',c,.8))+
 (w>=160?box(w-51,6,45,20,f,c)+line(`M${w-49} 6v20m12 0v-20m20 0v20`,c):'')+
 (w===200?dot(147,68,20,f,c)+group(147,42,chair)+group(147,94,chair,180):'');
}
const menu=get('menu');
document.addEventListener('click',e=>{if(!menu.querySelector('summary').contains(e.target))menu.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
