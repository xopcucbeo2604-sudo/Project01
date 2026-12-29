// Hình minh họa concept, vẽ bằng SVG. Không mô phỏng mặt bằng thật của dự án.
{
const C={sky:'#bfe3ef',sun:'#ffd23f',far:'#9cc7d6',w1:'#fffaf0',w2:'#e4dcc4',roof:'#c4261d',roof2:'#e2694a',water:'#3b9fc4',water2:'#7cc7e0',green:'#3d9a50',green2:'#74b95f',sand:'#f2dc9d',ink:'#2c3a3f'};
const rnd=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>((h=Math.imul(h^h>>>15,2246822507)^Math.imul(h^h>>>13,3266489909))>>>0)/4294967296};
const R=(x,y,w,h,f,o='')=>`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${f}" ${o}/>`;
const P=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const tower=(x,b,w,h,f=C.w1)=>{let s=R(x,b-h,w,h,f)+R(x+w*.68,b-h,w*.32,h,C.w2);for(let y=b-h+6;y<b-5;y+=7)s+=R(x+3,y,w*.68-6,2.4,C.far);return s};
const house=(x,b,w=14)=>R(x,b-9,w,9,C.w1)+P(`M${x-2} ${b-9}L${x+w/2} ${b-18}L${x+w+2} ${b-9}Z`,C.roof)+R(x+w/2-1.5,b-6,3,6,C.ink);
const tree=(x,b,r=6)=>R(x-.8,b-r,1.6,r,C.ink)+`<circle cx="${x}" cy="${b-r*1.5}" r="${r}" fill="${C.green}"/><circle cx="${x-r*.3}" cy="${b-r*1.8}" r="${r*.55}" fill="${C.green2}"/>`;
const palm=(x,b,h=22)=>`<path d="M${x} ${b}Q${x+3} ${b-h/2} ${x+1} ${b-h}" stroke="${C.ink}" stroke-width="1.6" fill="none"/>`+[-1,1].map(d=>P(`M${x+1} ${b-h}q${d*7} -7 ${d*13} 3q${-d*7} -3 ${-d*13} -3Z`,C.green)).join('')+P(`M${x+1} ${b-h}q-3 -9 2 -11q3 5 -2 11Z`,C.green2);
const boat=(x,y)=>P(`M${x} ${y}h20l-4 5h-12Z`,C.w1)+P(`M${x+9} ${y-1}v-17l9 17Z`,C.w1);
const row=(r,x0,x1,b,hmin,hmax,f)=>{let s='';for(let x=x0;x<x1;){const w=10+r()*9;s+=f?R(x,b-hmin-r()*(hmax-hmin),w,200,f):tower(x,b,w,hmin+r()*(hmax-hmin));x+=w+(f?0:4+r()*7)}return s};
const ripple=(r,W,y0,y1)=>{let s='';for(let i=0;i<W/26;i++)s+=R(r()*W,y0+r()*(y1-y0),10+r()*18,1.5,C.water2);return s};
const draw={
 bien:(r,W)=>row(r,W*.42,W,104,28,74)+P(`M${W*.34} 118Q${W*.5} 98 ${W} 102V140H${W*.2}Z`,C.sand)+P(`M0 106Q${W*.3} 104 ${W*.45} 122Q${W*.6} 134 ${W} 130V160H0Z`,C.water)+[.55,.66,.8,.93].map(k=>palm(W*k,116,20+r()*8)).join('')+boat(W*.12,122)+ripple(r,W*.5,112,155),
 'nghi-duong':(r,W)=>R(0,104,W,60,C.water)+P(`M${W*.1} 128Q${W*.2} 92 ${W*.5} 94Q${W*.86} 92 ${W*.92} 128Z`,C.green2)+P(`M${W*.44} 128Q${W*.5} 108 ${W*.7} 110Q${W*.86} 112 ${W*.88} 128Z`,C.green)+[.2,.28,.36,.44].map(k=>house(W*k,106)).join('')+`<ellipse cx="${W*.68}" cy="118" rx="15" ry="3.5" fill="#a8d98a"/><path d="M${W*.68} 118v-24" stroke="${C.ink}" stroke-width="1.4"/>`+P(`M${W*.68} 94l11 4l-11 4Z`,C.roof)+[.14,.52,.82].map(k=>palm(W*k,110,24)).join('')+boat(W*.03,138)+boat(W*.78,142)+ripple(r,W,134,156),
 song:(r,W)=>P(`M0 88Q${W*.3} 78 ${W*.6} 88T${W} 82V160H0Z`,C.green2)+row(r,W*.62,W*.95,96,24,50)+[.04,.12,.2,.28,.36,.44,.52].map(k=>house(W*k,100+Math.sin(k*9)*3)).join('')+P(`M0 122Q${W*.26} 104 ${W*.52} 118T${W} 106V142Q${W*.7} 136 ${W*.5} 150T0 152Z`,C.water)+[.08,.24,.4,.56,.7,.88].map(k=>tree(W*k,112-(k>.5?4:0),6)).join('')+boat(W*.44,128)+ripple(r,W,126,140),
 'trung-tam':(r,W)=>row(r,0,W*.36,112,40,84)+row(r,W*.66,W,112,40,90)+tower(W*.45,112,24,98)+R(0,112,W,50,C.sand)+P(`M${W*.3} 112H${W*.72}L${W*.86} 160H${W*.14}Z`,C.water)+[-22,-11,0,11,22].map(d=>`<path d="M${W*.5} 136Q${W*.5+d*.7} ${92+Math.abs(d)} ${W*.5+d*1.5} 134" stroke="#fff" stroke-width="1.6" fill="none"/>`).join('')+R(W*.02,101,W*.24,11,C.roof)+R(W*.75,101,W*.23,11,C.roof)+ripple(r,W*.1,120,150),
 'cong-vien':(r,W)=>row(r,0,W,98,30,64)+P(`M0 100Q${W*.3} 86 ${W*.6} 98T${W} 94V160H0Z`,C.green2)+P(`M0 124Q${W*.4} 106 ${W} 122V160H0Z`,C.green)+`<ellipse cx="${W*.56}" cy="124" rx="${W*.2}" ry="11" fill="${C.water}"/>`+P(`M${W*.06} 160Q${W*.2} 122 ${W*.34} 118L${W*.36} 121Q${W*.24} 128 ${W*.13} 160Z`,C.sand)+[.05,.14,.25,.82,.9,.97].map(k=>tree(W*k,116+r()*10,8+r()*3)).join('')+[.42,.72].map(k=>tree(W*k,144,9)).join(''),
 'tich-hop':(r,W)=>row(r,0,W,112,34,82)+R(0,112,W,50,C.green2)+R(0,100,W,5,C.ink)+[...Array(Math.ceil(W/46))].map((_,i)=>R(i*46+12,105,4,26,C.ink)).join('')+R(W*.3,88,96,12,C.w1,'rx="4"')+R(W*.3+4,91,88,4,C.water)+R(W*.3,97,96,2,C.roof)+R(0,131,W,16,'#d8cfb4')+[.06,.2,.5,.66,.84,.95].map(k=>tree(W*k,131,7)).join('')
};
const inner=(c,id,W)=>{const r=rnd(id);return R(0,0,W,160,C.sky)+`<circle cx="${W*(.15+r()*.6)}" cy="32" r="14" fill="${C.sun}"/>`+row(r,0,W,98,14,44,C.far)+draw[c](r,W)};
window.scene=(c,id,label)=>`<svg viewBox="0 0 320 160" role="img" aria-label="${label}">${inner(c,id,320)}</svg>`;
window.skyline=()=>{const r=rnd('ha noi sai gon'),W=1200;return `<svg viewBox="0 0 1200 160" preserveAspectRatio="xMidYMax slice">`+row(r,0,W,112,20,62,'#f0b91f')+[['cong-vien',0],['trung-tam',300],['song',600],['bien',900]].map(([c,x])=>`<g transform="translate(${x})"><svg width="301" height="160" viewBox="0 0 300 160">${draw[c](r,300)}</svg></g>`).join('')+'</svg>'};
}
