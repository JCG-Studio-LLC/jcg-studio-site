(()=>{
'use strict';
const svg=(content,v="0 0 801 1126.8")=>`<svg viewBox="${v}" aria-hidden="true">${content}</svg>`;
const rule=y=>`<path d="M65 ${y}H736" stroke="#b37669" stroke-width="2"/>`;
const label=(x,y,t)=>`<text x="${x}" y="${y}" style="font:32px Plex" letter-spacing="2">${t}</text>`;
const text=(x,y,t)=>`<text x="${x}" y="${y}">${t.split('|').map((s,i)=>`<tspan x="${x}" dy="${i?61:0}">${s}</tspan>`).join('')}</text>`;
const logo=`<path d="M70 62h64M70 75h64M70 88h64M70 101h64M70 114h64" fill="none" stroke="#581932" stroke-width="6"/><path d="M142 81h22M142 89h22M142 97h12" stroke="#d6a055" stroke-width="4"/><text x="183" y="108" letter-spacing="7">LYCEUM</text>`;
const line=(y,n,t,k)=>label(66,y,n)+text(135,y,t)+(k?label(720,y-20,k):'');
const left=svg(logo+rule(157)+'<text x="63" y="320" style="font-size:147px;letter-spacing:-5px">Meno</text>'+
line(454,'03','I think I just double|the side.','b')+
line(644,'04','Then let me try a side|of three feet.')+
line(834,'05','Now draw the diagonal|from corner to corner.','d')+
'<path d="M135 847H660M135 910H641" stroke="#d6a055" stroke-width="3"/>'+rule(1001)+label(70,1071,'DOUBLING THE SQUARE')+label(680,1071,'42'));
const figure=`<g transform="translate(250 699)" fill="none" stroke="#b37669" stroke-width="3"><path d="M0 0H263V263H0ZM131.5 0V263M0 131.5H263"/><circle cx="131.5" cy="131.5" r="131.5" stroke-width="1.7"/><path d="M0 131.5L131.5 0L263 131.5L131.5 263Z" fill="#d6a055" fill-opacity=".18" stroke="#581932" stroke-width="6"/><path d="M0 131.5L131.5 263" stroke="#581932" stroke-width="9"/></g>`;
const note=(y,k,q,a)=>label(66,y,k)+'<g font-style="italic">'+text(124,y,q)+'</g>'+text(124,y+137,a);
const question='What’s the area of the|square on “the diagonal”?';
const choices=['Four square feet.','Eight square feet.'];
const spread=correct=>svg(rule(157)+note(237,'b','How many squares fit if|you “double the side”?','— Four squares.')+rule(421)+note(498,'d',question,'— '+choices[Number(correct)])+figure+rule(1001)+(!correct?text(76,1071,'How many halves fit?'):label(70,1071,'MARGIN')+label(668,1071,'05')));
const outer=svg(label(65,160,'MENO    /    05')+rule(195)+line(283,'05','Now draw the diagonal|from corner to corner.','d')+rule(435)+label(65,534,'d')+'<g font-style="italic">'+text(123,534,question)+'</g>',"0 0 801 1165.42");
function device(live=false,folded=false){
 const buttons=choices.map(s=>live?'<button type="button">'+s+'</button>':'<span>'+s+'</span>').join('');
 return `<div class="duo${folded?' shut':''}"><div class="leafL"><div>${left}</div></div><div class="wing"><div class="leafR"><div>${spread(true)}</div></div><div class="outer"><div>${outer}<div class="choices">${buttons}</div></div></div></div></div>`;
}
const host=document.querySelector('[data-duo]');
if(host.hasAttribute('data-tile')){host.innerHTML=device();return}
const find = selector => host.querySelector(selector);
find('.stage').innerHTML = device(true);
find('.compare').insertAdjacentHTML('afterbegin', device() + device(false, true));

const demo = find('.stage .duo');
const toggle = find('.toggle-duo');
const foldLabel = toggle.textContent;
const cover = find('.stage .outer');
const buttons = cover.querySelectorAll('button');
const prompt = 'Now draw the diagonal from corner to corner. ' + question.replace('|', ' ');
cover.setAttribute('role', 'group');
cover.setAttribute('aria-label', prompt);
let answer = 1;

function show(closed) {
  demo.classList.toggle('shut', closed);
  cover.inert = !closed;
  toggle.textContent = closed ? 'Open the Duo' : foldLabel;
  toggle.setAttribute('aria-expanded', String(!closed));
  find('.announce').textContent = closed ? prompt :
    'Meno, lines three to five. Four squares fit. ' + prompt + ' ' +
    choices[answer] + (answer === 0 ? ' How many halves fit?' : '');
}

toggle.addEventListener('click', () => show(cover.inert));
buttons.forEach((button, index) => {
  button.addEventListener('click', () => {
    answer = index;
    buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i === answer)));
    find('.stage .leafR>div').innerHTML = spread(answer === 1);
    show(false);
    toggle.focus({preventScroll:true});
  });
});
show(false);
})();
