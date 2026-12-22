const symbols=[
 '<circle cx="60" cy="20" r="12" fill="currentColor"/>',
 '<circle cx="60" cy="20" r="11" stroke="currentColor" stroke-width="3" fill="none"/>',
 '<path d="M3 20h114" stroke="currentColor" stroke-width="3" stroke-dasharray="13 8"/>',
 '<path d="M3 20h114" stroke="#C99941" stroke-width="3"/>'
].map(s=>'<svg viewBox="0 0 120 40">'+s+'</svg>');
$('#key').innerHTML=['Known site','Disputed site','Unspecified route','Recorded route'].map((l,i)=>'<div>'+symbols[i]+l+'</div>').join('');
const shares=[560587,1088814,337736,63853,10755,18447];
$('#palette').innerHTML=[blue,paper,lake,olive,ink,gold].map((c,i)=>`<div style="background:${c};color:${[1,2,5].includes(i)?ink:paper};flex:${shares[i]}"><span>${['Lapis','Parchment','Lake','Olive','Ink','Gold'][i]}<br>${c}</span></div>`).join('');
const type=(x,y,s,t,c=blue,anchor='middle',extra='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${s}" fill="${c}" ${extra}>${t}</text>`;
const caps=(x,y,s,t,c=blue,anchor)=>type(x,y,s,t.toUpperCase(),c,anchor,'letter-spacing=".16em" font-weight="550"');
const italic=(x,y,s,t,c=blue,anchor)=>type(x,y,s,t,c,anchor,'font-style="italic"');
const box=(x,y,w,h,c,alpha=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${alpha}"/>`;
const stamp=(x,y,w,c=blue)=>`<use href="#lockup" x="0" y="0" transform="translate(${x-w/2} ${y}) scale(${w/320})" color="${c}"/>`;
const seal=(x,y,w,c=gold)=>`<use href="#mark" transform="translate(${x-w/2} ${y}) scale(${w/100})" color="${c}"/>`;
const thread=(x,y,w,c)=>box(x,y,w,1,c,.6);
const sites={
 Ur:[46.1,30.96,1],Haran:[39.03,36.87],Shechem:[35.28,32.21],Bethlehem:[35.2,31.705],Moab:[35.76,31.29,1],
 Rameses:[31.82,30.8,1],Sinai:[33.975,28.54,1],Galilee:[35.56,32.88],Jericho:[35.44,31.87],
 Jerusalem:[35.23,31.78],Babylon:[44.42,32.54],Beersheba:[34.8,31.25],Bethel:[35.24,31.93,1]
};
const waters=[
 [[35.49,31.79],[35.56,31.75],[35.59,31.55],[35.53,31.33],[35.49,31.31],[35.47,31.19],[35.37,31.04],[35.35,31.22],[35.41,31.36],[35.39,31.47],[35.46,31.64]],
 [[35.52,32.88],[35.57,32.9],[35.63,32.85],[35.64,32.78],[35.59,32.71],[35.56,32.705],[35.54,32.77],[35.51,32.82]],
 [[32.55,29.98],[32.8,29.87],[33.2,29.25],[33.4,28.95],[34.25,27.76],[34.45,28],[34.62,28.9],[34.96,29.54],[35.02,29.49],[34.87,28.7],[34.77,28.05],[35.55,27.49],[36,26],[32.9,26],[33.83,27.84],[32.65,29.6]]
];
const rivers=[
 [[35.62,33.2],[35.59,33.08],[35.62,32.98],[35.6,32.87],[35.57,32.71],[35.57,32.63],[35.55,32.55],[35.57,32.43],[35.55,32.35],[35.57,32.27],[35.54,32.16],[35.56,32.08],[35.54,31.98],[35.55,31.92],[35.54,31.82],[35.55,31.74]],
 [[38,38.25],[37.96,37.65],[38.2,37.35],[38.02,36.81],[38.22,36.54],[38.1,36.24],[38.61,35.97],[39,35.94],[39.77,35.87],[40.16,35.34],[40.77,34.92],[41,34.45],[42.37,34.39],[42.83,33.64],[43.6,33.42],[44.32,32.54],[44.4,32.12],[44.7,31.95],[45.32,31.35],[46.1,31],[47.4,30.9],[48.6,29.94]],
 [[40.1,38.1],[41,37.8],[42.1,37.16],[42.5,36.9],[43.13,36.34],[43.3,35.75],[43.25,35.44],[43.67,34.6],[44.35,33.3],[45.8,32.5],[46.9,32],[47.48,31]],
 [[31.2,29],[31.25,30.06],[31,30.3],[30.5,31.4]],[[31,30.3],[31.24,30.94],[31.8,31.49]]
];
function plate(x,y,w,h,lon,lat,z,names,labels,opts={}){
 const {sea=lake,land=paper,color=blue,r=5,fs=17,opacity=1,way=[],regions=[],grid=false}=opts;
 const xy=([a,b])=>[w/2+(a-lon)*z*.84,h/2+(lat-b)*z];
 const line=pts=>pts.map(xy).join(' ');
 let art=box(0,0,w,h,land);
 const [left,top]=xy([11,42.6]), sx=.84*z*25.6/1000, sy=z*12.2/593;
 art+=`<g transform="translate(${left} ${top}) scale(${sx} ${sy})">
 ${box(0,0,1000,592.7,sea,opacity)}<use href="#land" fill="${land}"/>
 ${tides.map((d,i)=>`<path d="${d}" fill="none" stroke="${land}" stroke-width=".45" opacity="${.53-.13*i}"/>`).join('')}</g>`;
 art+='<g opacity="'+opacity+'">'+waters.map(pts=>'<polygon fill="'+sea+'" points="'+line(pts)+'"/>').join('')+rivers.map(pts=>'<polyline fill="none" stroke-width="'+Math.max(1.4,r*.42)+'" stroke="'+sea+'" points="'+line(pts)+'"/>').join('')+'</g>';
 if(grid){
  const pitch=z*(z>200?.25:2);
  const gx=(w*.5-lon*.84*z)%(pitch*.84), gy=(h*.5+lat*z)%pitch;
  for(let a=gx;a<w;a+=pitch*.84)art+=box(a,0,.7,h,color,.18);
  for(let b=gy;b<h;b+=pitch)art+=box(0,b,w,.7,color,.18);
 }
 art+=regions.map(([a,b,t])=>caps(...xy([a,b]),fs*.65,t,color)).join('');
 art+=`<polyline points="${line(way.length?way:names.map(n=>sites[n]))}" fill="none" stroke="${gold}" stroke-width="${r*.56}" stroke-dasharray="${r*1.65} ${r*1.25}"/>`;
 names.forEach((n,i)=>{
  let [a,b,d]=sites[n],[tx,ty]=xy([a,b]),[dx,dy]=labels[i];
  art+=point(tx,ty,r,d,gold,land)+italic(tx+dx,ty+dy,fs,n,color,dx<-5?'end':dx>5?'start':'middle');
 });
 return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${art}</svg>`;
}
const border=(w,h,c,inset=15)=>`<rect fill="none" stroke="${c}" opacity=".63" x="${inset}" y="${inset}" width="${w-2*inset}" height="${h-2*inset}"/>`;
const cloth=`<defs>
 <pattern id="weave" width="3.6" height="4" patternUnits="userSpaceOnUse">
 <path d="M.4 0v4M2.2 0v4" stroke="${ink}" opacity=".23" stroke-width=".55"/>
 <path d="M0 1h3.6M0 3h3.6" stroke="${paper}" opacity=".18" stroke-width=".45"/>
 <path d="M0 1h1.5M1.8 3h1.6" stroke="${ink}" opacity=".23" stroke-width=".6"/>
 </pattern></defs>`;
const cover=cloth+box(0,0,530,620,blue)+box(0,0,530,620,"url(#weave)")+box(78,0,3,620,ink,.32)+box(85,0,1,620,paper,.18)
 +type(305,106,56,'Sunday',gold,'middle','letter-spacing="-2"')
 +type(305,562,18,'The Holy Bible · World English Bible',gold)
 +`<g transform="translate(12 190) scale(.52)">${routes(5.2)}${dots(8,gold,blue,[0,1,2,3,5,6,8,9,11,14])}</g>`
 +'<g transform="translate(30 38) rotate(90)">'+type(0,0,35,'Sunday',gold,'start')+caps(477,0,13,'Holy Bible',gold,'end')+'</g>'+seal(40,554,42);
const slip=box(0,0,455,600,paper)+plate(0,133,455,387,40.65,33.95,38,['Ur','Haran','Shechem'],[[-12,17],[0,-14],[11,6]],{fs:19,grid:true,opacity:.7,way:[sites.Ur,[44.5,32.2],[42.1,34.1],[40,35.4],sites.Haran,[37.8,36.1],[36.5,34.6],sites.Shechem],regions:[[36.1,31.4,'Canaan']]})
 +stamp(227,42,154)+thread(31,520,393,blue)+type(30,565,26,'Ur to Canaan',blue,'start')+caps(424,564,12,'Genesis 11–12',blue,'end')
 +'<path d="M455 270a30 30 0 0 0 0 60" fill="#113B85"/>';
const ribbon=box(0,0,190,630,olive)+border(190,630,paper,9)
 +'<circle cx="95" cy="40" r="8" fill="#F5EACF"/><path d="M95 40Q65 8 77 -82L96 -69L112 -90Q112 4 95 40" fill="#113B85"/>'
 +stamp(95,79,115,paper)+plate(10,150,170,308,35.49,31.5,246,['Bethlehem','Moab'],[[9,20],[-6,23]],{land:olive,sea:lake,color:paper,r:4,fs:16,way:[sites.Moab,[35.65,31.78],[35.49,31.83],sites.Bethlehem]})
 +type(95,492,23,'Moab to',paper)+italic(95,517,23,'Bethlehem',paper)+caps(95,580,12,'Ruth 1',paper);
const ranges=['1–6','7–12','13–18','19–24','25–30','31–40'];
const plan=box(0,0,450,601,paper)+caps(29,40,13,'Sunday   /   Reading plan',blue,'start')+seal(388,27,63)
 +thread(29,60,392,blue)+type(25,134,61,'Read Exodus',blue,'start','letter-spacing="-2"')
 +plate(225,173,225,391,33.13,29.63,81,['Rameses','Sinai'],[[10,6],[0,24]],{opacity:.72,way:[sites.Rameses,[32.5,30.4],[33.1,29.65],[33.45,29.1],sites.Sinai],regions:[[32,29.7,'Egypt']]})
 +ranges.map((n,i)=>thread(29,174+i*65,172,olive)+`<rect x="30" y="${198+i*65}" width="14" height="14" stroke="${olive}" fill="none"/>`+type(60,213+i*65,22,'Exodus '+n,ink,'start')).join('')+thread(29,564,392,blue);
const atlas=plate(0,0,1040,640,34.94,32.32,421,['Galilee','Jericho','Jerusalem'],[[23,-8],[17,-8],[-15,10]],{opacity:.94,grid:true,r:7,fs:26,way:[sites.Galilee,[35.45,32.57],[35.41,32.27],sites.Jericho,sites.Jerusalem],regions:[[34.3,32.11,'Mediterranean Sea'],[35.25,32.42,'Samaria'],[35.89,32.14,'Jordan']]})
 +italic(752,255,19,'Jordan River',blue,'start') +box(518,0,4,640,ink,.13)+box(522,0,2,640,paper,.47)+border(1040,640,paper,17)
 +caps(51,72,15,'Sunday   /   Atlas',paper,'start')+type(49,144,57,'Galilee to',paper,'start')+italic(49,201,57,'Jerusalem',paper,'start')
 +seal(86,548,70,paper)+caps(51,598,15,'Luke 17–19',paper,'start');
const display=box(0,0,420,830,blue)+stamp(210,43,182,paper)
 +plate(0,160,420,385,39.91,34.08,43,['Babylon','Jerusalem'],[[-12,24],[10,24]],{land:blue,color:paper,sea:lake,fs:19,grid:true,r:6,way:[sites.Babylon,[43.3,33.4],[41,34.5],[39.6,35.7],[37.1,36.1],[36.3,34.7],sites.Jerusalem]})
 +type(210,607,51,'Babylon to',paper)+italic(210,658,51,'Jerusalem',paper)+thread(40,695,340,paper)
 +type(210,741,21,'Open the book.',paper)+type(210,767,21,'Find the map in the margin.',paper);
const gift=plate(0,0,560,660,36.9,34.1,80,['Beersheba','Bethel','Haran'],[[12,9],[12,5],[-15,6]],{land:blue,color:paper,sea:lake,opacity:.42,r:6,fs:21,way:[sites.Beersheba,sites.Bethel,[35.6,32.7],[36.32,33.5],[36.68,34.84],[37.16,36.16],sites.Haran]})
 +border(560,660,gold,18)+border(560,660,gold,24)+stamp(148,70,174,paper)
 +caps(507,507,13,'Genesis 28',paper,'end')+type(508,556,39,'Beersheba',paper,'end')+italic(508,598,39,'to Haran',paper,'end');
const plates=[
 ['Cloth cover & spine','Paul’s voyage to Rome',530,620,cover],
 ['Slipcase','Abraham · Ur to Canaan',455,600,slip],
 ['Ribbon card','Ruth & Naomi · Moab to Bethlehem',190,630,ribbon],
 ['Reading-plan card','Israel · Egypt to Sinai',450,601,plan],
 ['Atlas endpapers','Jesus · Galilee to Jerusalem',1040,640,atlas],
 ['Church-lobby display','The return from Babylon',420,830,display],
 ['Gift box','Jacob · Beersheba to Haran',560,660,gift]
];
$('#pieces').innerHTML=plates.map(([title,desc,w,h,art],i)=>`<figure class="piece p${i}"><button class="field" aria-label="Enlarge ${title}"><svg class="print" role="img" aria-label="${title}, ${desc}" viewBox="0 0 ${w} ${h}">${art}</svg></button><figcaption><span class="label">0${i+1} &nbsp; ${title}</span><em>${desc}</em></figcaption></figure>`).join('');

const proof=$('#proof');
document.querySelectorAll('.field').forEach((el,i)=>el.onclick=()=>{
 const [title,desc,w,h,art]=plates[i];
 $('#enlargement').innerHTML=`<svg role="img" aria-label="${desc}" viewBox="0 ${i===2?-95:0} ${w} ${i===2?h+95:h}">${art}</svg><figcaption>${title} · ${desc}</figcaption>`;
 proof.showModal();
});
proof.addEventListener('click',e=>{if(e.target===proof)proof.close()});
proof.addEventListener('close',()=>$('#enlargement').replaceChildren());
