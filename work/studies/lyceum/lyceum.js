(() => {
'use strict';
const questions = [
  {
    "line": 1,
    "q": "If you double “two feet”, do you get “twice the area”?",
    "wrong": "Yes, that doubles the area.",
    "right": "No, the square gets too big.",
    "back": "Put two copies side by side. Is the outline a square?"
  },
  {
    "line": 2,
    "q": "How many original squares fit if you “double the side”?",
    "wrong": "Two squares.",
    "right": "Four squares.",
    "back": "Look at the bottom row. How many rows fit above it?"
  },
  {
    "line": 3,
    "q": "At “three feet” a side, how many square feet do you get?",
    "wrong": "Eight square feet.",
    "right": "Nine square feet.",
    "back": "Count the little squares in one row. How many rows are there?"
  },
  {
    "line": 4,
    "q": "What’s the area of the square you draw on “the diagonal”?",
    "wrong": "Four square feet.",
    "right": "Eight square feet.",
    "back": "How many halves of the original square fit inside the tilted square?"
  }
];
const $ = selector => document.querySelector(selector);
const lines = [...document.querySelectorAll('.line')];
const letters = 'abcd';
const mono = (x,y,content,anchor='start',size=12) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="engrave" font-size="${size}">${content}</text>`;
const stroke = (d,color='currentColor',w=1,draw=false) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${draw?'class="trace" pathLength="1"':''}/>`;
const gold='var(--gilt)', rose='var(--rose)', wine='var(--claret)', ink='var(--plum)', cream='var(--vellum)';

function construction(stage, animate=false, dark=false, retry=false) {
  const main=dark?cream:wine, accent=dark?gold:retry?rose:wine;
  const side = [88,176,176,132,176,176][stage];
  const x=32, y=208-side, end=x+side;
  const dims = stage===3 ? 3 : stage===0 ? 2 : 4;
  const outline=`M32 208V${y}H${end}V208Z`;
  const labels=['A two-foot square','Four feet on each side','Four equal squares','A three-by-three grid','A diagonal cuts each square in half','A square built on the diagonal'];
  return `<svg class="construction step-${stage}" viewBox="${stage===0?'0 88 152 152':'0 0 240 240'}" role="img" aria-label="${labels[stage]}">
    <g fill="currentColor">
    ${stroke(`M32 216v12M${end} 216v12M26 222H${end+6}M22 ${y}H9M22 208H9M15 ${y-6}V214`,rose,.9)}
    ${stroke(`M28 226l8 -8M${end-4} 226l8 -8M11 ${y+4}l8 -8M11 212l8 -8`, 'currentColor',1.1)}
    <g transform="translate(${32+side/2} 222)">${dimension(dims)}</g>
    <g transform="translate(15 ${208-side/2}) rotate(-90)">${dimension(dims)}</g>
    <path d="M32 208V120H120V208Z" fill="url(#etch)"/>
    ${stroke('M32 208V120H120V208Z M32 198H42V208',main,1.5,animate&&stage===0)}
    ${stage?stroke(outline,rose,1.4,animate):''}
    ${retry && stage<=2 ? `<path d="M32 208V120H208V208Z" fill="${rose}" opacity=".17"/>`+stroke('M120 120H208V208H120Z',rose,2.2,true):''}
    ${retry && stage===5 ? `<path d="M32 120L120 208L208 120H32Z" fill="url(#etch)"/>`:''}
    ${stage===2||stage>=4?stroke('M32 120H208M120 32V208',rose,1.3,animate&&stage===2):''}
    ${stage===3?stroke('M76 76V208M120 76V208M32 120H164M32 164H164',rose,1.3,animate):''}
    ${stage>=4?stroke('M32 120L120 208',accent,2.4,animate&&stage===4):''}
    ${stage===5?`<path d="M32 120L120 208L208 120L120 32Z" fill="${gold}" fill-opacity=".17"/>`+stroke('M120 208L208 120L120 32L32 120',accent,2.4,animate):''}
    ${[[32,208],[32,y],[end,y],[end,208],...(stage>=4?[[32,120],[120,208],[208,120],[120,32]]:[])].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.6" fill="${stage>=4?accent:main}"/>`).join('')}
    ${mono(32,y-10,'A')}${mono(end+9,y+4,'B')}${mono(end+9,211,'C')}
    </g></svg>`;
  function dimension(n){
    return `<rect x="-19" y="-8" width="38" height="16" fill="var(--stock,var(--vellum))"/>${mono(0,4,n+' ft','middle')}`;
  }
}

const mobile = matchMedia('(max-width: 959px)');
const drawing = $('.drawing');
const finish = $('.finish');
const hint = $('#hint');
const notes = questions.map((q,i)=>{
  const note = document.createElement('div');
  note.id='gloss-'+letters[i];
  note.className='gloss';
  note.hidden=true;
  note.innerHTML=`<div class="query"><span class="key">${letters[i]}</span><i>${q.q}</i></div>
    <div class="options">${(i%2?[q.right,q.wrong]:[q.wrong,q.right]).map(a=>`<button>${a}</button>`).join('')}</div>
    <p class="back" hidden>${q.back}</p><p class="answer" hidden>${q.right}</p>`;
  note.querySelectorAll('button').forEach(btn=>btn.onclick=()=>answer(i,btn));
  return note;
});
let active=0, anchor=0;
const solved=new Set();
const position=()=>{
  notes.forEach((note,i)=>{
    if(mobile.matches){
      const line=lines[i?i+1:anchor];
      if(line.nextElementSibling!==note) line.after(note);
    }else if(note.parentElement!==$('.margin')) $('.margin').append(note);
  });
  if(mobile.matches) notes[active].querySelector('.query').after(drawing);
  else $('.reader').append(drawing);
};
mobile.addEventListener('change',position);
lines.forEach((line,j)=>{
  const i=Math.max(0,j-1);
  line.dataset.n='0'+(j+1);
  line.setAttribute('aria-controls',notes[i].id);
  line.onclick=event=>{
    openLine(j,true);
    if(!event.detail&&!solved.has(i)) notes[i].querySelector('button').focus({preventScroll:true});
  };
});

function draw(stage,motion=true,retry=false){
  drawing.innerHTML=construction(stage,motion,false,retry);
}
function reveal(node){
  const r=node.getBoundingClientRect();
  if(r.top<10 || r.bottom>innerHeight-10) node.scrollIntoView({block:'center'});
}
function openLine(j,manual=false){
  const i=active=Math.max(0,j-1);
  if(!i) anchor=j;
  if(manual) hint.style.visibility='hidden';
  lines.forEach((line,k)=>{
    const idx=Math.max(0,k-1);
    const marked=(idx===i||solved.has(idx))&&(k>1||k===anchor);
    line.classList.toggle('marked',marked);
    line.setAttribute('aria-expanded',marked);
    if(marked) line.querySelector('em').dataset.key=letters[idx];
  });
  notes.forEach((note,k)=>{
    note.hidden=k!==i&&!solved.has(k);
    note.classList.toggle('open',k===i);
    note.querySelector('.back').hidden=true;
    note.querySelector('.attempt')?.classList.remove('attempt');
  });
  position();
  draw(solved.size===4?5:solved.has(i)?[1,2,4,5][i]:[0,1,2,4][i]);
  $('.announce').textContent=questions[i].q;
  if(manual) reveal(notes[i]);
}
function answer(i,btn){
  const note=notes[i], q=questions[i];
  const keyboard=btn.matches(':focus-visible');
  hint.style.visibility='hidden';
  if(btn.textContent===q.wrong){
    btn.classList.add('attempt');
    note.querySelector('.back').hidden=false;
    draw([1,2,3,5][i],true,true);
    $('.announce').textContent=q.back;
    reveal(note);
    return;
  }
  solved.add(i);
  note.querySelector('.options').hidden=true;
  note.querySelector('.answer').hidden=false;
  if(solved.size===4){
    openLine(4);
    finish.hidden=false;
    $('.announce').textContent=finish.firstElementChild.textContent;
    if(keyboard) finish.querySelector('button').focus({preventScroll:true});
    reveal(finish);
  }else{
    let next=(i+1)%4;
    while(solved.has(next)) next=(next+1)%4;
    openLine(next?next+1:anchor);
    if(keyboard) notes[next].querySelector('button').focus({preventScroll:true});
    reveal(notes[next]);
  }
}
finish.querySelector('button').onclick=()=>{
  solved.clear();
  for(const note of notes){
    note.querySelector('.options').hidden=false;
    note.querySelector('.answer').hidden=true;
  }
  finish.hidden=true;
  hint.style.visibility='';
  openLine(0);
  lines[0].focus({preventScroll:true});
  reveal(lines[0]);
};
openLine(0);

const type=(x,y,s,t,anchor='start',style='')=>
  `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${anchor}" ${style}>${t}</text>`;
const block=(x,y,s,leading,lines,style='')=>lines.map((t,i)=>type(x,y+i*leading,s,t,'start',style)).join('');
const mark=(x,y,w)=>`<use href="#mark" x="${x}" y="${y}" width="${w}" height="${w*46/72}"/>`;
const signature=(x,y,w)=>`<use href="#signature" x="${x}" y="${y}" width="${w}" height="${w*100/530}"/>`;
const rules=(x,y,w,n,gap,c=rose)=>stroke(Array.from({length:n},(_,i)=>`M${x} ${y+i*gap}h${w}`).join(''),c,.8);
const italic='font-style="italic"';
const plate=(w,h,art,desc,bg=cream,fg=wine,id='')=>
  `<svg role="img" class="piece ${id}" aria-label="${desc}" viewBox="0 0 ${w} ${h}" style="background:${bg};color:${fg};fill:currentColor">${art}</svg>`;
const caption=(n,name)=>`<figcaption class="mono"><span>${n}</span>${name}</figcaption>`;
const mount=(n,name,art,cls)=>`<figure class="exhibit ${cls}"><div class="display">${art}</div>${caption(n,name)}</figure>`;
const keyRule=(x,y,key,len,color=rose)=>`<g transform="translate(${x} ${y})">
  ${mono(0,0,key,'start',16)}${stroke('M20 -5H'+len,color,1.2)}</g>`;

function proof(x,y,w,fg=wine,guide=rose){
  return `<g transform="translate(${x} ${y}) scale(${w/300})">
  <g fill="none" stroke="${guide}" stroke-width=".85">
    <circle cx="150" cy="150" r="119"/>
    <path d="M31 31H269V269H31ZM15 150H285M150 15V285M20 20L280 280M20 280L280 20"/>
    <path d="M31 150A119 119 0 0 1 150 269M150 31A119 119 0 0 1 269 150" stroke-dasharray="3 3"/>
  </g>
  <path fill="url(#etch)" d="M31 150H150V269H31Z"/>
  ${stroke('M31 150H150V269H31Z',fg,1.2)}
  ${stroke('M31 150L150 31L269 150L150 269Z',fg,2.2)}
  <g fill="${fg}">${[[31,150],[150,31],[269,150],[150,269],[150,150]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="3.3"/>`).join('')}
  ${mono(11,143,'a')}${mono(157,20,'b')}${mono(283,143,'c')}${mono(157,288,'d')}</g></g>`;
}
const cover=plate(540,760,`
  ${stroke('M57 0V760M76 0V760','#281523',1.2)}
  ${stroke('M60 0V760M79 0V760','#b37669',.7)}
  ${mark(13,36,30)}
  <g transform="translate(21 116) rotate(90)">${type(0,0,23,'Meno')}${stroke('M78 -6H105',gold)}${mono(126,-2,'READING EDITIONS')}</g>
  ${mono(28,721,'I','middle',16)}
  ${type(302,96,24,'LYCEUM','middle','letter-spacing="10"')}
  ${stroke('M278 119H320',rose)}
  <g opacity=".44" style="color:var(--plum)">${proof(157,222,285,ink,rose)}</g>
  ${type(298,674,36,'Meno','middle',italic)}
  ${stroke('M274 699H322',gold)}`, 'Claret reading edition. Gilt spine and front, Meno.',wine,gold,'cover');

function leaf(right){
  const running=mono(35,43,right?'MENO':'42')+mono(477,43,right?'43':'MENO','end')+stroke('M35 59H477',rose);
  const copy=right?`
    ${block(42,170,27,34,['Then let me try a side','of three feet.'])}
    ${block(42,278,27,34,['Now draw the diagonal','from corner to corner.'])}
    ${mono(282,297,'c')}${keyRule(334,277,'c',142)}
    ${block(334,303,18,21,['What does the','line cut in half?'],italic)}
    ${proof(60,349,229)}
    ${mono(174,612,'FIG. II','middle')}`:`
    ${type(194,158,46,'Meno','start',italic)}
    ${block(194,234,27,34,['Each side of this square','is two feet long.'])}
    ${mono(362,253,'a')}${keyRule(35,234,'a',129)}
    ${block(35,260,18,21,['What’s the','area now?'],italic)}
    ${block(194,345,27,34,['Can you draw a square','with twice the area?'])}
    ${mono(411,363,'b')}${keyRule(35,345,'b',129)}
    ${block(35,371,18,21,['Twice which','number?'],italic)}
    ${block(194,456,27,34,['I think I just double','the side.'])}
    ${stroke('M36 474h82v82H36Z M36 548h8v8',wine,1.3)}
    ${mono(77,585,'FIG. I','middle')}`;
  return plate(512,715,running+copy+stroke('M35 653H477',rose)+mono(256,681,'DOUBLING THE SQUARE','middle'),
    right?'Page 43. Now draw the diagonal from corner to corner. What does the line cut in half?':'Page 42. Each side of this square is two feet long. What’s the area now?',cream,ink,'leaf');
}
const prompts=['Which line do you mark?','What do you think it means?','Which word makes you think so?','Where might someone disagree?'];
const card=plate(640,434,`
  ${mark(38,31,47)}${mono(601,51,'LYCEUM    /    MENO','end',14)}
  ${stroke('M38 78H602',rose)}
  ${type(38,143,56,'Before seminar','start',italic)}
  ${prompts.map((s,i)=>keyRule(40,203+i*54,letters[i],78)+type(140,203+i*54,27,s)).join('')}
  ${stroke('M38 393H602',rose)}`, 'Before seminar. '+prompts.join(' '),cream,wine,'card');
const notebook=plate(480,650,`
  ${stroke('M17 0V650M22 0V650',rose,.65)}
  ${signature(46,27,114)}${mono(448,44,'MARGIN NOTES','end')}
  ${mono(47,93,'BOOK')}${stroke('M89 94H283M348 94H449',wine)}
  ${mono(305,93,'LINE')}${stroke('M46 121H449',wine)}
  ${mono(47,149,'PASSAGE')}${mono(318,149,'MARGIN')}
  ${stroke('M297 121V594',rose)}
  ${rules(46,163,403,14,33)}
  ${[0,1,2,3].map((n)=>mono(277,190+99*n,letters[n])).join('')}
  ${mono(248,622,'LYCEUM','middle')}`, 'Margin notebook with fields for book and line, a passage column and keyed outer margin.',cream,wine,'notebook');
const bookmarks=plate(154,590,`
  ${mark(52,37,50)}
  ${stroke('M25 98H129M25 501H129',gold)}
  <g transform="translate(53 458) rotate(-90)">${type(0,0,66,'For seminar','start',italic)}${keyRule(4,46,'a',293,gold)}</g>
  ${mono(77,549,'LYCEUM','middle',15)}`,'Claret bookmark, For seminar.',wine,gold,'ribbon')+
plate(154,590,`
  ${mono(22,54,'PAGE','start',15)}${mono(22,139,'LINE','start',15)}
  ${stroke('M22 93H132M22 178H132',wine)}
  ${keyRule(22,235,'a',110)}${rules(22,278,110,5,32)}
  ${proof(12,437,130)}`,'Back of bookmark. Space to note the page, line and question.',cream,wine,'ribbon');

const tote=plate(550,744,`
  ${stroke('M144 326V156C144 -25 406 -25 406 156V326',ink,49)}
  ${stroke('M144 326V156C144 -25 406 -25 406 156V326',cream,47)}
  <g stroke-dasharray="4 3">${stroke('M126 326V156C126 -50 424 -50 424 156V326M162 326V156C162 0 388 0 388 156V326',rose)}</g>
  <path d="M6 248H544V703L515 738H35L6 703Z" fill="${cream}" stroke="${ink}" stroke-width="2"/>
  ${stroke('M6 303H544M6 703L35 681V738M544 703L515 681V738M120 248V296H168V248L120 296M120 248L168 296M382 248V296H430V248L382 296M382 248L430 296',rose)}
  <g stroke-dasharray="4 3">${stroke('M6 297H544M14 249V695M536 249V695M35 729H515',rose)}</g>
  ${stroke('M169 350H381V622H169Z',wine,1.3)}
  ${block(184,384,19,24,['Each side of this','square is two feet','long. Can you draw','a square with twice','the area? I think I','just double the side.','Then let me try a','side of three feet.','Now draw the diagonal','from corner to corner.'])}
  ${keyRule(63,409,'a',97)}${keyRule(392,452,'b',94)}${keyRule(63,574,'c',97)}
  ${block(62,432,14,16,['What’s the','area now?'],italic)}
  ${block(392,475,14,16,['Twice which','number?'],italic)}
  ${block(62,597,14,16,['What does the','line cut in half?'],italic)}
  ${type(280,681,31,'LYCEUM','middle','letter-spacing="11"')}`,'Canvas tote printed with the passage and three glosses in claret.','transparent',wine,'tote');
const poster=plate(630,880,`
  ${signature(38,37,165)}${mono(591,59,'CLASSROOM    /    I','end',14)}
  ${stroke('M38 90H592',gold)}
  ${type(36,202,113,'Read with','start','letter-spacing="-5"')}${mono(485,146,'a','start',20)}
  ${type(36,301,113,'a pencil','start',italic+' letter-spacing="-5"')}${mono(353,249,'b','start',20)}
  ${type(36,400,113,'in your hand.','start','letter-spacing="-5"')}${mono(595,346,'c','start',20)}
  ${proof(15,453,336,gold,rose)}
  ${keyRule(383,503,'a',207,gold)}${block(383,537,23,25,['Which line do','you mark?'],italic)}
  ${keyRule(383,608,'b',207,gold)}${block(383,642,23,25,['What do you think','it means?'],italic)}
  ${keyRule(383,713,'c',207,gold)}${block(383,747,23,25,['Where might someone','disagree?'],italic)}
  ${stroke('M38 809H592',gold)}${mono(38,846,'MENO    /    DOUBLING THE SQUARE','start',14)}${mark(550,820,42)}`,'Read with a pencil in your hand. Classroom poster with three questions and the square on the diagonal.',wine,cream,'poster');
$('#paper').innerHTML=
  mount('01','Reading edition',cover,'binding')+
  mount('02','Inside the Meno',leaf(false)+leaf(true),'spread')+
  mount('03','Seminar card',card,'seminar')+
  mount('04','Margin notebook',notebook,'notes')+
  mount('05','Bookmark',bookmarks,'bookmarks')+
  mount('06','Canvas tote',tote,'bag')+
  mount('07','Classroom poster',poster,'wall');

const brand='<svg class="brand" viewBox="0 0 530 100" aria-label="Lyceum"><use href="#signature"/></svg>';
const glyph='<svg class="glyph" viewBox="0 0 72 46" aria-hidden="true"><use href="#mark"/></svg>';
const icon=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${stroke(d,'currentColor',1.35)}</svg>`;
const bookIcon=icon('M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20');
const saveIcon=icon('M5 3H19V21L12 16L5 21Z');
const prevIcon=icon('M11 5L4 12L11 19M4 12H21');
const nextIcon=icon('M13 5L20 12L13 19M20 12H3');
const spreadIcon=icon('M3 4H21V20H3ZM15 4V20M6 8H12M6 11H12M6 14H10');
const diagram=`<svg viewBox="0 0 300 300" aria-hidden="true">${proof(0,0,300)}</svg>`;
const head=(content,left=prevIcon,right=saveIcon)=>`<div class="uihead">${left}${content}${right}</div>`;
const bottom=(content)=>`<div class="uifoot">${prevIcon}${content}${nextIcon}</div>`;
const phone=(index,name,screen)=>`<figure><div class="phone"><div class="screen">${screen}</div></div>${caption(index,name)}</figure>`;
const titles=['Meno','Elements','Odyssey','Republic'];
const library=`
  ${head(brand,bookIcon,spreadIcon)}
  <div class="shelf"><h3>This term</h3><div class="ui-label">Continue reading</div>
    <div class="resume">${glyph}<i>Meno</i><span class="ui-label">Page 42</span>${nextIcon}</div>
    <div class="ui-label">All texts</div>
    ${titles.map((t,i)=>`<div class="book"><div>${glyph}</div>${t}<span class="ui-label">${['I','II','III','IV'][i]}</span></div>`).join('')}
  </div>`;
const extract=(k)=>`<div class="extract">${lines.slice(0,3).map((line,i)=>
  `<div class="${i===k?'quoted':''}"><span class="ui-label">0${i+1}</span><span>${line.textContent}${i===k?`<sup>${letters[k-1]}</sup>`:''}</span></div>`).join('')}</div>`;
const reading=`
  ${head('Meno')}
  ${extract(1)}
  <div class="ui-note"><div class="ui-label"><span style="text-transform:none">a</span> &nbsp; Margin</div>
    <i>Does doubling the side give you “twice the area”?</i>
    <div class="reply">Yes, that doubles the area.</div>
    <div class="reply">No, the square gets too big.</div>
    <div class="ui-label">Write your own</div>
  </div>${bottom('42')}`;
const student=`
  ${head('Meno')}
  <div class="extract"><div class="quoted"><span class="ui-label">03</span><span>I think I just double the side.<sup>b</sup></span></div></div>
  <div class="ui-note"><div class="ui-label"><span style="text-transform:none">b</span> &nbsp; Margin</div>
    <i>${questions[1].q}</i>
    <div class="ui-label">Your answer</div>
    <div class="reply sent">Two squares.</div>
    <i>${questions[1].back}</i>
    ${construction(2)}
  </div>${bottom('42')}`;
const teacher=`
  ${head('Seminar',bookIcon,spreadIcon)}
  <div class="shelf"><h3>Class margins</h3>
    <div class="ui-label">Meno &nbsp; / &nbsp; By line</div>
    <div class="classline"><span class="ui-label">03</span>I think I just double the side.</div>
    ${['I get two squares. One on each side.','I get four. I need another row on top.','Two side by side make a rectangle. Does it have to be a square?'].map((s,i)=>`<div class="entry"><div class="ui-label">Reader 0${i+1}</div><i>${s}</i></div>`).join('')}
  </div>${bottom('Line 03')}`;
$('.devices').innerHTML=[library,reading,student,teacher].map((s,i)=>phone('0'+(i+1),['Library','Reading','Your answer','Before seminar'][i],s)).join('');

const account=`<div class="account"><span class="avatar">${glyph}</span>readlyceum</div>`;
const photo=(slug,alt='')=>`<img loading="lazy" width="1600" height="2000" src="img/${slug}.webp" alt="${alt}">`;
const profile=`<div class="profile">
  ${account}
  <p>An AI tutor for the classics. Mark a line and Lyceum asks a question in the margin.</p>
  <div class="grid-icon">${icon('M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21')}</div>
  <div class="feed">
    ${photo('wild-library')}<div>Read with<br><i>a pencil.</i></div>${photo('wild-tote')}
    <div>${diagram}</div>${photo('wild-seminar')}<div><i>Meno</i>${glyph}</div>
    ${photo('spread')}<div>Twice<br>the area?</div>${photo('edition')}
  </div>
</div>`;
const post=`<div class="post">
  ${account}
  <div class="launch">${photo('edition','The first reading edition.')}
    <div>${brand}<i>The Meno is open.</i></div>
  </div>
  <div class="actions">${icon('M12 21L3 12C-3 4 8 0 12 7C16 0 27 4 21 12Z')}${icon('M7 20Q2 17 2 12A10 9 0 1 1 12 21L3 22L5 18')}${saveIcon}</div>
  <p>Can you draw a square with twice the area? Tap the line in Lyceum and try it.</p>
</div>`;
const carousel=`<div class="carousel" role="region" aria-label="Doubling the square">
  <div class="slide" aria-live="polite"></div>
  <div class="turn"><button aria-label="Previous card">${prevIcon}</button>${brand}<button aria-label="Next card">${nextIcon}</button></div>
</div>`;
const story=`<div class="story">
  ${account}
  <div class="story-text">Each side of a square measures two feet.</div>
  <div class="poll-art">${construction(0,false,true)}</div>
  <div class="story-text"><i>Double each side. What happens to the area?</i></div>
  <div class="vote"><button aria-pressed="false">Twice</button><button aria-pressed="false">Four times</button></div>
  <div class="response" role="status"></div>
</div>`;
$('.kit').innerHTML=[profile,post,carousel,story].map((content,i)=>
  `<figure><div class="sample">${content}</div>${caption('0'+(i+1),['Instagram profile','Launch post','Carousel','Story'][i])}</figure>`).join('');
const cards=['Draw a square, two feet on each side.','Now draw one with twice the area.','Try doubling the side. How many squares fit?','Try three feet. How many square feet is that?','Go back to the first square. Draw the diagonal.'];
let cardIndex=0;
function turn(amount){
  cardIndex=(cardIndex+amount+cards.length)%cards.length;
  const k=cardIndex;
  $('.slide').innerHTML=`<div class="ui-label">Meno &nbsp; / &nbsp; Fig. 0${k+1}</div>
  <p>${cards[k]}</p>
  ${construction([0,0,2,3,5][k])}
  <div class="ui-label">Doubling the square</div>`;
}
turn(0);
$('.turn button').onclick=()=>turn(-1);
$('.turn button:last-child').onclick=()=>turn(1);
let origin;
$('.slide').onpointerdown=e=>{origin=e.clientX; e.currentTarget.setPointerCapture(e.pointerId)};
$('.slide').onpointerup=e=>{
  if(Math.abs(origin-e.clientX)>40) turn(origin>e.clientX?1:-1);
};
const votes=[...document.querySelectorAll('.vote button')];
votes.forEach((button,i)=>button.onclick=()=>{
  votes.forEach(b=>b.setAttribute('aria-pressed',b===button));
  $('.poll-art').innerHTML=construction(2,true,true);
  $('.response').textContent=i?'Which line cuts each square in half?':'How many rows fit above the first?';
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
