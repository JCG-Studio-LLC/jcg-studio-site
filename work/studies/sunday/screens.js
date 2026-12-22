function miniature(view,ids,labels,size,route=0){
 return `<svg class="mini" viewBox="${view}">${water}${route===-1?'':route===0?routes(size*.62):'<polyline fill="none" stroke="'+gold+'" stroke-width="'+size*.62+'" points="'+legs[0].points.slice(0,route).join(' ')+'"/>'}${dots(size,blue,paper,ids)}${labels.map(([i,dx,dy])=>italic(stops[i].x+dx,stops[i].y+dy,size*3.8,stops[i].name,blue,dx<0?'end':'start')).join('')}</svg>`;
}
const havens=miniature('438 305 215 126',[4,5,6],[[5,7,16],[6,-8,-9],[4,-9,-12]],3.3,7);
const whole=miniature('0 0 1000 593',[0,1,2,3,5,6,8,9,11,14],[[14,28,12],[8,10,51],[1,-27,70],[5,-74,74]],12);
const sidon=miniature('718 337 282 169',[0,1],[[1,-9,0],[0,-12,0]],4.4,2);
const appText=ref=>'<p>'+verses[ref].replace(/(Fair Havens|Sidon|Cyprus|Crete|Salmone|Lasea|Cnidus)/g,'<u>$1</u>')+'</p>';
const screenContents=[
 ['Read Acts 27','Acts 27',sidon+appText('27:3')+appText('27:4')],
 ['Find Fair Havens','Acts 27',havens+'<div class="place">Fair Havens <i>Crete</i></div>'+appText('27:8')],
 ['See the whole voyage','Whole voyage',whole+'<div class="place">Caesarea to Rome</div><small>Acts 27–28</small>'+['Known site','Disputed site','Unspecified route'].map((l,i)=>'<div class="list">'+symbols[i]+l+'</div>').join('')],
 ['Keep reading','Reading plan','<div class="next"><small>Next reading</small><div>Exodus 13–18</div></div>'+ranges.map((r,i)=>'<div class="list"><span class="check '+(i<2?'done':'')+'"></span> Exodus '+r+'</div>').join('')]
];
$('#phones').innerHTML=screenContents.map(([caption,heading,content],i)=>`<figure><div class="phone"><div class="screen"><div class="mast">${mark}Sunday</div><div class="appTitle">${heading}</div>${content}<div class="tabs">${['Read','Margin map','Plan'].map((t,j)=>'<span class="'+(j===Math.max(0,i-1)?'on':'')+'">'+t+'</span>').join('')}</div></div></div><figcaption class="label">${caption}</figcaption></figure>`).join('');
const photo=(name,alt)=>`<img loading="lazy" src="img/${name}.webp" alt="${alt}">`;
const author='<div class="author"><div class="avatar">'+mark+'</div>readsunday</div>';
const slides=['A solid dot marks a known site.','A ring marks a disputed site.','Dashes mark an unspecified route.'];
const examples=[sidon,havens,miniature('50 175 535 321',[5,6,7,8],[[8,10,37]],7)];
const profile=`<div class="profile">${author}<b>Sunday</b><p>A cloth-bound reader’s Bible.<br>A map in every margin.</p><div class="tiles">${photo('book-cover','Sunday')}${logo}${photo('wild-table','Breakfast table')}${photo('wild-margin','Margin map')}${photo('wild-porch','Porch reading')}${mark}${photo('wild-shelf','Bookshelf')}${photo('wild-bag','Book bag')}${photo('book-spread','Open spread')}</div></div>`;
const launch=`<div>${author}${photo('book-cover','The launch photograph')}<p><b>readsunday</b> Meet Sunday, a reader’s Bible with a map on every spread. Open Acts and follow the voyage to Rome.</p></div>`;
const carousel=`<div>${author}<div class="carousel" tabindex="0" aria-label="Swipe through three map marks">${slides.map((t,i)=>`<article>${examples[i]}${symbols[i]}<p>${t}</p></article>`).join('')}</div><div class="controls"><button aria-label="Previous mark">←</button><span id="count">1 / 3</span><button aria-label="Next mark">→</button></div></div>`;
const story=`<div class="story">${author}${photo('wild-margin','The margin map')}<p>Open Acts 27.<br><i>The map is beside it.</i></p><a href="#reading">Read Acts 27</a></div>`;
$('#posts').innerHTML=[profile,launch,carousel,story].map((card,i)=>`<figure><div class="post">${card}</div><figcaption class="label">${['Instagram profile','Launch post','Map key · Carousel','Story'][i]}</figcaption></figure>`).join('');
const strip=$('.carousel');
const slideNumber=()=>Math.round(strip.scrollLeft/strip.clientWidth);
document.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>strip.scrollLeft=((slideNumber()+(i?1:2))%3)*strip.clientWidth);
strip.onscroll=()=>$('#count').textContent=(slideNumber()+1)+' / 3';
