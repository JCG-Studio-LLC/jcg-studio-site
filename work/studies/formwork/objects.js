(()=>{
const thin=ink+'55';
const field=(w,h,c,n=4)=>box(0,0,w,h,c)+seam(0,0,w,h,n,c===ink?paper:ink,.16);
const screw=(x,y,r=4)=>dot(x,y,r,birch,ink,.8)+line(`M${x-r*.6} ${y}h${r*1.2}M${x} ${y-r*.6}v${r*1.2}`,ink,.9);
const plate=(name,id,content,wide=false)=>`<figure class="piece ${wide?'full':''}"><div data-count="${id}">${content}</div><figcaption class="legend mono"><span>${name}</span><span>FW · 192 · ${id}</span></figcaption></figure>`;
const leaf=(x,y,w,h,c)=>box(x+8,y+9,w,h,ink+'36')+box(x+3,y+4,w,h,birch,ink,.7)+box(x+1,y+2,w,h,paper,ink,.6)+box(x,y,w,h,c,ink,.8);
function grain(w,h,base=birch,dark=cedar,boards=4,seed=113){
 const r=seeded(seed),bw=w/boards;
 return box(0,0,w,h,base)+times(boards,i=>{
  const cx=bw*(.28+r()*.45),cy=h*(.18+r()*.64);
  return group(bw*i,0,box(0,0,bw,h,i%3===0?paper+'16':ink+'08')+
   times(Math.floor(bw/3),j=>{
    const x=3+j*3+r()*1.6,disp=Math.sign(x-cx)*Math.exp(-Math.abs(x-cx)*.06)*13;
    return group(0,0,line(`M${x} 0 Q${x+3} ${cy*.6} ${x+disp*.2} ${cy-49} C${x+disp*1.6} ${cy-5} ${x+disp*1.3} ${cy+4} ${x+disp*.2} ${cy+51} Q${x-2} ${cy+(h-cy)*.5} ${x} ${h}`,dark,.3+r()*1.5),0,1,.09+r()*.22);
   })+group(cx,cy,times(5,j=>line(`M0 ${-9*j} q${5*j} ${10*j} 0 ${18*j} q${-5*j} ${-10*j} 0 ${-18*j}`,dark,1.1)),0,1,.43)+line(`M0 0v${h}`,ink,1.5));
 });
}
function axon(explode=0,c=ink,f=paper,side=birch){
 const plane=(m,data)=>`<g transform="matrix(${m})">${data}</g>`;
 const wall=(w,h,fill)=>box(0,0,w,h,fill,c,1.6)+seam(0,0,w,h,w/40,c,.85)+seam(0,0,w,h,w/5,c,.22);
 const sidewall=plane('1 -.5 0 1 160 -80',wall(120,92,side));
 const face=plane('1 .5 0 1 0 -160',wall(160,92,f)+box(10,15,94,53,side,c,1.6)+box(13,18,88,47,f,c,1)+
 line('M13 60V18H101L88 25H26Z',c,1,side)+line('M13 60H101M72 58v-9l-6 -3',c,1.4)+
 box(125,14,30,78,side,c,1.5)+box(129,16,26,76,f,c)+line('M134 53v10',c,2));
 const roof=group(0,-explode,line('M0 -160l120 -60 160 80 -120 60Z',c,1.6,f)+
 times(3,i=>line(`M${40*(i+1)} ${-140+20*i}l120 -60`,c,.85))+
 line('M0 -160v-5l120 -60 160 80v5L120 -220Z',c,1.2,side)+line('M0 -165l160 80 120 -60M160 -85v5',c,1.6));
 const floor=line('M0 -68L120 -128L280 -48L160 12Z',c,1.3,side)+line('M0 -68v7L160 19L280 -41V-48L160 12Z',c,1.2,f)+line('M160 12v7',c,1.2);
 return floor+(explode?group(0,0,line('M0 -68v-92l120 -60v92M120 -220l160 80v92M160 12v-92L0 -160M280 -140L160 -80',c,.9,'none','4 3')+
 times(3,i=>line(`M${160+40*i} ${12-i*20}l${explode} ${explode*.5}M${160+40*i} ${-80-i*20}l${explode} ${explode*.5}`,c,.9,'none','4 3'))+
 line(`M0 -160v${-explode}M280 -140v${-explode}M160 -80v${-explode}M0 -68l${-explode} ${explode/2}M160 12l${-explode} ${explode/2}`,c,.9,'none','4 3')):'')+
 (explode?times(3,i=>group(explode-i*12,(explode-i*12)*.5,plane(`1 -.5 0 1 ${160+40*i} ${-80-20*i}`,wall(40,92,side)+box(3,3,34,86,'none',c)+screw(5,9,1.8)+screw(5,81,1.8)))):sidewall)+
 group(-explode,explode*.5,face)+roof;
}
get('grammar').innerHTML=[
 ['Panel tag',tag(40,82,'FW · 192 · W-03',ink,20)],
 ['Walk line',walk('M36 134H126V68H244',36,134,244,68,ink,1.1)+label(250,102,'21 STEPS',15,ink,'end')],
 ['4 ft module',times(3,i=>box(60+i*60,71,60,114,i===1?sage:'none',ink,1.4))+dim(120,50,60,'4′',15)],
 ['Door swing',use(97,47,106,ink,'mark')+line('M74 47H229M74 153H229M97 25V175M203 25V175',ink,.7,'none','4 3')]
].map(([s,d])=>`<figure>${art(300,210,d,s)}<figcaption class="mono">${s}</figcaption></figure>`).join('');
function landscape(w,h){
 const rand=seeded(118);
 const bush=(x,y,k,c)=>group(x,y,times(85,i=>{
  const a=rand()*6.28,r=Math.sqrt(rand())*45;
  return dot(Math.cos(a)*r,Math.sin(a)*r*.66,3+rand()*9,c);
 }),0,k);
 function palm(x,y,k){
  return group(x,y,line('M-8 350Q-9 176 0 0Q1 175 8 350Z',ink,2,ink)+
  times(17,i=>group(0,0,line('M0 0Q40 -62 94 -20Q52 -43 0 0',ink,2,ink)+
   times(25,j=>{const t=j/25,l=6+Math.sin(t*3.1)*19;return group(80*t+14*t*t,104*t*t-124*t,line(`M0 0l5 ${l}l-1 ${-l+1}Z`,ink,.8,ink),-52+t*90)}),i*21,.56+rand()*.58)),0,k);
 }
 return box(0,0,w,h,birch)+line(`M0 110L106 84L149 91L262 53L377 109L471 77L678 167L810 125L900 135L1120 75L1200 100V${h}H0Z`,sage,0,sage)+
 group(0,0,times(14,i=>bush(90*i,156+rand()*50,1.7,sage)))+
 palm(887,76,.84)+palm(950,95,.53)+palm(174,64,.67)+
 times(15,i=>bush(i*87,225+rand()*50,1.6,ink))+
 times(8,i=>bush(rand()*105,rand()*130,1.8,ink))+
 times(7,i=>bush(1150+rand()*60,210+rand()*180,1.9,ink));
}
const sign=art(1200,570,landscape(1200,570)+box(0,440,1200,130,sage)+
 box(0,471,1200,99,birch)+line('M0 531H1200M0 547H1200M190 471l-60 60M541 471l-13 60M885 471l39 60M1100 471l63 60',ink,1.6)+
 line('M120 462H1060L1180 504H249Z','none',0,ink+'45')+
 times(6,i=>box(100+i*193,130,18,337,cedar,ink,1.5)+box(115+i*193,133,6,334,ink))+
 group(60,119,field(1080,306,ink,6)+times(6,i=>times(2,j=>screw(i*180+12,j*282+12,2.5)+screw(i*180+168,j*282+12,2.5)))+
 use(42,46,562,paper)+label(42,226,'A backyard office goes here.',38,paper,'start',510)+label(44,270,'MADE IN LOS ANGELES',14,paper)+
 walk('M563 216H680V109H763',563,216,763,109,birch,1.4)+label(755,92,'21 STEPS',14,paper,'end')+
 group(800,237,axon(0,ink,paper,sage),0,.84)+tag(842,263,'FW · 192 · LA',paper,12)), 'Six-panel yard sign. A backyard office goes here. Made in Los Angeles.');
const panel=art(600,650,grain(600,650,birch,cedar,3)+
 times(3,i=>screw(22+i*200,25,7)+screw(177+i*200,25,7)+screw(22+i*200,625,7)+screw(177+i*200,625,7))+
 group(70,192,box(0,0,460,266,'none',ink,4)+box(8,8,444,250,'none',ink,1.2)+use(27,25,210)+
 label(428,55,'LOS ANGELES',16,ink,'end')+line('M8 82H452M8 183H452M306 183V258',ink,2.5)+label(230,148,'FW · 192 · W-03',42,ink,'middle')+
 label(30,231,'DESK WALL',29)+label(380,230,'↑ UP',24,ink,'middle'),-1.5),'Cedar wall panel mill stamp, FW 192 W-03, desk wall');
function barcode(){
 const codes=['nwnnwnwnn','nnwnwwnnn','wwwnnnnnn','wnnwnnnnw','nnwwnnwnn','nwnnwnnnw','nwnnwnwnn'];
 let x=0;
 return codes.map(str=>str.split('').map((d,i)=>{const w=d==='w'?5:2;const bar=i%2?'':box(x,0,w,42,ink);x+=w+(i===8?2:0);return bar}).join('')).join('');
}
const crate=art(600,650,group(600,0,grain(650,600,cedar,ink,4),90)+box(34,0,50,650,ink)+box(520,0,50,650,ink)+seam(34,0,50,650,8,paper,.18)+seam(520,0,50,650,8,paper,.18)+
 group(114,98,box(4,6,380,460,ink+'44')+box(0,0,380,460,paper)+use(22,24,164)+tag(238,25,'FW · 192 · C-01',ink,11)+
 line('M22 77H358M22 234H358M22 320H358M190 234V320',ink,1.6)+
 label(20,140,'Formwork 192',50,ink,'start',630)+label(20,194,'Wall panels',49,ink,'start',470)+
 label(24,259,'FINISH',13)+label(23,298,'Cedar',31,ink,'start',520)+label(210,259,'MODEL',13)+label(209,298,'12 × 16 ft',31,ink,'start',520)+
 group(22,351,barcode())+label(23,418,'* F W 1 9 2 *',14)+line('M276 391V350M320 391V350M261 365L276 350L291 365M305 365L320 350L335 365M256 399H340',ink,4)+label(298,421,'THIS SIDE UP',12,ink,'middle'),-1.3),'Strapped crate with a paper shipping label for Formwork 192 wall panels, cedar');
function wheel(x){
 return group(x,429,dot(0,0,58,ink)+dot(0,0,51,'none',sage)+dot(0,0,36,birch,paper,2)+dot(0,0,30,'none',ink,2)+
 times(10,i=>group(0,0,dot(0,24,3.9,ink)+dot(0,14,2,ink),i*36))+dot(0,0,9,sage,ink,2));
}
const van=art(1200,564,field(1200,564,sage,8)+box(0,442,1200,122,birch)+line('M0 484H1200M0 498H1200M145 442L84 484M691 442l13 42M920 442l48 42',ink)+
 line('M90 454L1050 454L1175 473L277 477Z','none',0,ink+'55')+
 box(114,361,934,61,ink)+box(397,386,202,60,birch,ink,3,5)+seam(397,386,202,60,4)+
 box(617,395,117,44,sage,ink,2,5)+box(98,406,117,15,paper,ink,2)+
 box(99,83,746,281,paper,ink,3)+seam(100,84,744,280,8)+
 times(39,i=>dot(109+i*19,89,1.3)+dot(109+i*19,357,1.3))+
 box(98,364,751,14,sage,ink,2)+box(92,87,8,295,birch,ink,2)+
 use(146,126,559)+label(150,319,'Backyard offices made in Los Angeles',32,ink,'start',540)+
 walk('M689 310H775V232H817',689,310,817,232,cedar,1.18)+label(802,214,'21 STEPS',14,ink,'end')+
 line('M863 417V172Q863 158 881 158H972Q1001 158 1012 184L1052 283L1103 312Q1113 318 1113 337V423H1073Q1069 351 1009 351Q940 351 938 427H863Z',ink,3,birch)+
 line('M879 414V178H981Q993 178 1004 203L1032 282V335Q936 333 925 413Z',ink,1.5,paper)+
 line('M891 188H978Q989 188 999 212L1020 275H891Z',ink,3,ink)+line('M904 195H976Q987 195 992 212L1011 266H904Z',sage,1,sage)+
 line('M1015 207L1045 278H1039L1008 207Z',ink,2,ink)+line('M977 187V275M1090 325h20M1077 332h33M1079 339h30',ink,3)+
 box(1020,213,16,39,ink,ink,2,4)+box(890,287,24,6,ink)+use(895,308,34,ink,'mark')+
 tag(880,383,'FW · LA',ink,7)+box(1082,400,41,25,sage,ink,2,3)+box(1090,363,23,13,cedar,ink,2)+
 box(874,426,62,11,birch,ink,2)+wheel(291)+wheel(1006)+box(133,377,12,30,cedar,ink,2),'Formwork delivery truck. Backyard offices made in Los Angeles.');
const cover=art(600,700,field(600,700,birch)+group(94,71,leaf(0,0,416,556,ink)+seam(0,0,416,556,4,paper,.2)+line('M12 0V556',paper,.65)+
 use(31,28,207,paper)+tag(266,33,'FW · 192 · A-01',paper,11)+
 label(29,145,'Assembly',65,paper,'start',550)+label(29,205,'manual',65,paper,'start',550)+
 group(124,444,axon(55,ink,paper,sage),0,.71)+line('M31 484H389',paper)+label(30,528,'Formwork 192',31,paper,'start',550)+label(385,525,'12 × 16 FT',15,paper,'end'),-1.5),'Formwork 192 assembly manual cover');
const spread=art(1200,740,field(1200,740,birch,8)+group(91,52,leaf(0,0,1018,628,paper)+seam(0,0,1018,628,8,ink,.13)+
 line('M509 0V628',ink)+box(500,0,9,628,ink+'0c')+box(492,0,8,628,ink+'08')+box(509,0,5,628,ink+'10')+
 use(34,32,136)+tag(350,32,'FW · 192 · A-02',ink,11)+label(544,52,'WALL ASSEMBLY',14)+label(980,52,'FORMWORK 192',14,ink,'end')+
 line('M34 76H473M544 76H981M34 566H473M544 566H981',ink)+
 label(34,159,'Joining the',61,ink,'start',560)+label(34,216,'wall panels',61,ink,'start',560)+
 group(123,467,axon(61),0,.77)+
 line('M118 323H54V278H113M365 403H398V345H472M172 473V505H110',ink,1.1)+
 label(54,255,'ROOF',12)+label(467,335,'W-03',12,ink,'end')+label(55,510,'BASE',12)+
 times(3,i=>group(545,113+151*i,label(0,14,'0'+(i+1),16)+
 label(51,17,['Match the stamps.','Line up the holes.','Bolt the panels together.'][i],26,ink,'start',560)+
 (i===0?tag(54,48,'FW · 192 · W-02',ink,12)+tag(239,48,'FW · 192 · W-03',ink,12)+line('M221 36V89',ink,1,'none','3 4'):
 group(59,39,bolt(i===2),0,.83))+(i<2?line('M0 119H434',thin):'')))+
 label(34,599,'04',14)+label(477,599,'ASSEMBLY MANUAL',14,ink,'end')+label(544,599,'LOS ANGELES',14)+label(981,599,'05',14,ink,'end')),'Assembly manual, pages 4 and 5. Joining the wall panels, exploded assembly and bolt detail.');
function bolt(locked=false){
 const thread=locked?115:8;
 return box(125,0,60,72,birch,ink,1.5)+box(185,0,60,72,birch,ink,1.5)+
 box(125,27,120,18,paper,ink)+line('M0 36H370',ink,.8,'none','8 4')+
 group(thread,0,box(0,28,153,16,paper,ink,1.6)+box(-8,19,18,34,sage,ink,1.6)+line('M-8 26H10M-8 46H10')+times(11,i=>line(`M${110+i*4} 28l-4 16`,ink)))+
 group(locked?245:295,0,box(0,18,5,36,sage,ink)+box(locked?5:25,20,13,32,paper,ink,1.5)+line(locked?'M5 26H18M5 46H18':'M25 26H38M25 46H38'));
}
const folder=art(600,700,field(600,700,sage)+group(62,83,leaf(0,0,446,555,cedar)+
 group(61,40,leaf(0,0,382,490,paper)+seam(0,0,382,490,4,ink,.13)+use(25,25,178)+tag(231,29,'FW · 192 · O-01',ink,11)+
 label(25,131,'Your Formwork 192',38,ink,'start',570)+group(103,170,plan(160,120),0,1.17)+dim(103,326,187,'16′–0″'),4)+
 line('M0 293H163L195 326H446V555H0Z',ink,1,ink)+seam(0,326,446,229,4,paper,.2)+use(25,351,334,paper)+
 walk('M24 456H378V378H412',24,456,412,378,cedar,1.1)+label(25,517,'YARD PLAN · ORDER · DELIVERY NOTES',16,paper),-5),'Cedar and Pine order folder with yard plan, order and delivery notes');
const key=art(600,580,field(600,580,cedar)+group(236,108,
 group(0,0,line('M-29 25H29L40 48V116L16 132V254L3 270L-13 249V227L-3 216L-13 205V180L-4 171L-17 157V132L-41 115V48Z',ink,3,birch)+
 dot(0,51,10,cedar,ink,2)+box(-27,72,54,37,'none',ink,2,8)+line('M6 137V244M11 137V228',ink,2),31,1.24)+
 group(0,0,line('M-69 64L-34 29H34L69 64V352L46 375H-46L-69 352Z',ink,2,ink)+dot(0,54,13,cedar,birch,3)+use(-32,129,64,paper,'mark')+
 line('M-69 201H69M-69 316H69',sage)+label(0,231,'FORMWORK',17,paper,'middle')+label(-3,296,'192',75,paper,'middle',550)+label(0,349,'STUDIO DOOR',15,paper,'middle')+tag(-34,91,'FW · K-01',paper,10),-27,1.21)+
 line('M27 62A45 45 0 1 0 -33 56',ink,14)+line('M27 62A45 45 0 1 0 -33 56',birch,9)+line('M27 62A45 45 0 1 0 -33 56',ink,1)),'Door key with a cut Pine tag for studio 192');
const cards=art(600,580,field(600,580,birch)+group(85,48,leaf(0,0,368,206,ink)+seam(0,0,368,206,4,paper)+use(39,77,290,paper),-5)+
 group(166,281,leaf(0,0,368,206,paper)+seam(0,0,368,206,4)+use(20,20,39,ink,'mark')+tag(231,21,'FW · LA · B-01',ink,11)+
 label(19,110,'Backyard studios',36,ink,'start',580)+label(19,147,'Los Angeles',36,ink,'start',580)+
 walk('M248 138H311V86H347',248,138,347,86,cedar,.9)+label(20,187,'@FORMWORK.LA',13),7),'Front and back of the Los Angeles studio card');
const tote=art(600,710,field(600,710,sage)+group(3,-8,
 times(2,i=>group(i*9,i*-11,line('M203 253V163C203 14 397 14 397 163V253',ink,36)+line('M203 253V163C203 14 397 14 397 163V253',i?paper:birch,33)+
 line('M190 253V163C190 -3 410 -3 410 163V253M216 253V163C216 31 384 31 384 163V253',ink,1,'none','3 3')))+
 line('M104 211Q300 220 496 211L489 616L450 662Q300 669 150 662L111 616Z',ink,2,paper)+
 line('M105 242Q300 250 495 242M115 246L123 612L156 653H445L478 612L485 246',ink,1.3,'none','3 3')+
 line('M111 616L147 591L150 662ZM489 616L453 591L450 662Z',ink,1.2,birch)+
 seam(106,245,388,348,4,ink,.2)+use(151,300,294)+group(228,566,axon(0,ink,birch,sage),0,.73)+
 walk('M150 551H183V478H218',150,551,218,478,cedar,1.1)+label(150,583,'21 STEPS',13)+tag(150,612,'FW · 192 · T-01',ink,12)+label(443,629,'LOS ANGELES',13,ink,'end')+
 times(2,i=>group(195+i*194,211,box(0,0,34,35,birch,ink)+line('M0 0L34 35M0 35L34 0',ink,1,'none','3 2')))),'Canvas tote with the walk line and cabin drawing');
const poster=art(600,710,field(600,710,ink)+group(78,74,leaf(0,0,444,562,birch)+seam(0,0,444,562,4)+
 use(25,24,212)+tag(300,27,'FW · LA · P-01',ink,11)+
 label(24,150,'Stand at',66,ink,'start',550)+label(24,211,'the desk.',66,ink,'start',550)+
 group(29,262,elevation(160),0,1.2)+walk('M196 374V410H367V284',196,374,367,284,cedar,1.45)+
 use(336,217,68,ink,'mark')+label(345,398,'21 STEPS',14,ink,'end')+
 label(24,482,'Which way is your',37,ink,'start',520)+label(24,522,'kitchen door?',37,ink,'start',520)),'Showroom poster asking which way the kitchen door faces');
get('pieces').innerHTML=[
 ['Yard sign','Y-01',sign,true],['Panel stamp','W-03',panel],['Crate label','C-01',crate],['Delivery truck','V-01',van,true],
 ['Assembly manual','A-01',cover],['Order folder','O-01',folder],['Joining the wall panels','A-02',spread,true],
 ['Studio key','K-01',key],['Business cards','B-01',cards],['Canvas tote','T-01',tote],['Showroom poster','P-01',poster]
].map(a=>plate(...a)).join('');
const read=get('read'),book=get('book');
const spreadPiece=document.querySelector('[data-count="A-02"]');
spreadPiece.closest('figure').append(read);
const pageArt=spreadPiece.querySelector('svg').cloneNode(true);
book.prepend(pageArt);
let page;
function openPage(n){
 page=n;
 pageArt.setAttribute('viewBox',(n===4?91:600)+' 52 509 628');
 const title=n===4?'Joining the wall panels':'Match the stamps. Line up the holes. Bolt the panels together.';
 pageArt.setAttribute('aria-label',title);
 get('folio').textContent='Page 0'+n;
 get('turn').textContent=n===4?'Next page →':'← Previous page';
}
read.onclick=()=>{openPage(4);book.showModal()};
get('turn').onclick=()=>openPage(page===4?5:4);
get('shut').onclick=()=>book.close();
get('plans').innerHTML=models.map(({w,h,n},i)=>`<figure>
<div class="legend mono"><span class="tag">FW · ${n} · D-01</span><span>${n} sq ft</span></div>
${art(320,402,group((320-w)/2,25,elevation(w))+group((320-w)/2,265-h/2,plan(w,h))+
 dim((320-w)/2,363,w,w/10+'′–0″')+dim((320-w)/2-18,265+h/2,h,h/10+'′–0″',12,-90),'Formwork '+n+' front elevation and plan')}
<figcaption>Formwork ${n} <span class="mono">${h/10} × ${w/10} ft</span></figcaption>
</figure>`).join('');
get('finishes').innerHTML=['Cedar','Charred pine'].map((s,i)=>`<figure>${art(600,250,grain(600,250,i?black:cedar,i?sage:ink,6,105+i),s)}<figcaption class="mono">${s}</figcaption></figure>`).join('');
get('facts').innerHTML=[
 [group(80,60,plan(160,120))+line('M126 151L75 250H190L126 151Z','none',0,cedar+'55')+line('M50 250H114M150 250H270',ink,6)+line('M114 252v36a36 36 0 0 0 36 -36',ink,1.4)+dot(126,151,3,cedar)+label(203,277,'KITCHEN',12),'The desk faces the house.','The big window goes on the house side. From your desk you can see the kitchen door.'],
 [group(30,128,bolt(),0,.71)+dim(118,95,86,'JOINT',11)+label(50,206,'BOLT',11)+label(250,206,'NUT',11,'middle'),'Every panel unbolts.','The LA shop makes the 4 ft panels. The crew bolts them together in the yard. Take the studio with you or return it for another yard.']
].map(([d,t,p])=>`<figure>${art(320,320,d,t)}<figcaption><b>${t}</b> ${p}</figcaption></figure>`).join('');
get('stamps').innerHTML=times(5,i=>`<span style="top:${30.1+i*12.8}%">FW · 192 · W-0${i+1}</span>`);
})();
