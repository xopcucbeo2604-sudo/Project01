{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^(https?:\/\/|img\/)/i.test(u)?esc(u):'#';
const n=(v,d=0)=>v.toLocaleString('vi-VN',{maximumFractionDigits:d});
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
const CON={bien:'Biển và nước','nghi-duong':'Đảo, golf và nghỉ dưỡng',song:'Ven sông sinh thái','trung-tam':'Trung tâm thương mại mới','cong-vien':'Công viên và xanh','tich-hop':'Đô thị tích hợp, TOD'};
const STAGE={'chap-thuan':'Chấp thuận','khoi-cong':'Khởi công','xay-dung':'Xây dựng','mo-ban':'Mở bán','thi-truong':'Thị trường'};
const REG={Bắc:'Miền Bắc',Trung:'Miền Trung',Nam:'Miền Nam'},RC={Bắc:'var(--s1)',Nam:'var(--s2)',Trung:'var(--s3)'};
const AST={'da-giao':'Đã hoặc đang bàn giao','sap-giao':'Sắp bàn giao','dang-xay':'Đang xây, đang bán','sap-ban':'Sắp mở bán'};
// Ngưỡng phân khúc do trang tự đặt, triệu đồng/m². Chỉnh ở đây nếu cần.
const SEG={apt:[['Vừa túi tiền',0,50],['Trung cấp',50,80],['Cao cấp',80,130],['Hạng sang',130,1e9]],low:[['Vừa túi tiền',0,70],['Trung cấp',70,120],['Cao cấp',120,200],['Hạng sang',200,1e9]]};
const NONE='<span class="none">Chưa có</span>';
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const mid=p=>p?(p[0]+p[1])/2:null;
const med=l=>{l=l.slice().sort((a,b)=>a-b);const h=l.length>>1;return l.length?(l.length%2?l[h]:(l[h-1]+l[h])/2):null};
const type=p=>p.apt?'apt':p.low?'low':null;
const segOf=(t,m)=>SEG[t].find(s=>m>=s[1]&&m<s[2])[0];
const seg=p=>{const t=type(p);return t?segOf(t,mid(p[t])):null};
const rng=(a,from)=>a?(from?'từ ':'')+(a[0]===a[1]?n(a[0],1):n(a[0],1)+'–'+n(a[1],1)):null;
const ext=(u,t)=>`<a href="${safeUrl(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
const srcs=p=>p.src.length?`<p class="src">Nguồn: ${p.src.map(([t,u])=>ext(u,t)).join('')}</p>`:'';
const opts=(o,all)=>(all?`<option value="">${all}</option>`:'')+Object.entries(o).map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('');
const vn=(d,o)=>new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',...o}).format(new Date(d));
const day=d=>vn(d,{day:'2-digit',month:'2-digit',year:'numeric'});
const pct=v=>v===0?'không đổi':`<span class="${v>0?'up':'dn'}">${v>0?'tăng':'giảm'} ${n(Math.abs(v),1)}%</span>`;
const legend=rs=>rs.map(r=>`<span><i style="background:${RC[r]}"></i>${REG[r]}</span>`).join('');
// Ảnh: big=true hiện đủ chú thích, ngược lại chỉ ghi nguồn.
const pic=(i,alt,big)=>`<figure><div class="ph${i?'':' off'}">${i?`<img src="${safeUrl(big?i.url:i.url.replace('thumb_w/1200/','thumb_w/640/'))}" alt="${esc(alt)}" ${big?'':'loading="lazy" '}decoding="async">`:''}</div>${i?`<figcaption>${big||i.render?esc(i.cap)+'. ':''}Ảnh: ${ext(i.link,i.credit)}</figcaption>`:''}</figure>`;
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){const p=e.target.closest('.ph');e.target.remove();p?.classList.add('off')}},true);
const facts=l=>`<dl class="facts">${l.map(([k,v])=>`<dt>${k}</dt><dd>${v||NONE}</dd>`).join('')}</dl>`;

const tip=$('tip');
document.addEventListener('pointermove',e=>{const t=e.target.closest?.('[data-tip]');tip.hidden=!t;if(t){tip.textContent=t.dataset.tip;const r=tip.getBoundingClientRect();tip.style.left=Math.min(e.clientX+14,innerWidth-r.width-8)+'px';tip.style.top=(e.clientY+r.height+26>innerHeight?e.clientY-r.height-12:e.clientY+18)+'px'}});
document.addEventListener('scroll',()=>tip.hidden=true,true);

const VIEWS=['tong-quan','tin-tuc','khu-do-thi','chung-cu','loai-can','so-sanh','the-gioi'];
const load=f=>fetch('data/'+f+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(f);return r.json()});
const show=(v,tab)=>{document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!=='v-'+v);
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const c=document.querySelector('nav a[aria-current]');if(c)c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-40};
{const h=location.hash.slice(1);show(VIEWS.includes(h)?h:VIEWS[0],VIEWS.includes(h)?h:VIEWS[0])}

Promise.all([...['news','projects','apartments','world','units'].map(load),load('auto').catch(()=>({}))]).then(([N,D,A,W,UN,AU])=>{
  const PJ=D.projects,AP=A.items,byId=Object.fromEntries(PJ.map(p=>[p.id,p]));
  // Số liệu tự động (data/auto.json) chỉ lấp ô còn trống, không đè số nhập tay.
  [...PJ,...AP].forEach(p=>Object.entries(AU.dien?.[p.id]||{}).forEach(([k,x])=>{if(p[k]==null&&!(k==='capital'&&p.capitalText)){p[k]=x.v;(p.auto??={})[k]=x;if(k==='units'&&x.note)p.unitsNote=x.note}}));
  const FN={ha:['Quy mô',' ha'],capital:['Vốn đầu tư',' tỷ đồng'],units:['Số căn',' căn'],population:['Dân số dự kiến',' người'],density:['Mật độ xây dựng','%'],green:['Cây xanh, mặt nước','%'],gla:['Diện tích cho thuê',' m²'],apt:['Giá căn hộ',' triệu/m²'],low:['Giá thấp tầng',' triệu/m²'],price:['Giá rao',' triệu/m²'],size:['Diện tích căn',' m²'],towers:['Số tòa',' tòa'],handover:['Bàn giao','']};
  const fv=(k,v)=>(Array.isArray(v)?rng(v):typeof v==='string'?esc(v):n(v,1))+FN[k][1];
  const autoBox=p=>{const a=Object.entries(p.auto||{}).filter(([k])=>FN[k]),l=Object.entries(AU.lech?.[p.id]||{}).filter(([k])=>FN[k]&&p[k]==null);
    return (a.length?`<h2>Số liệu tự động cập nhật</h2><p class="note">Máy đọc từ các nguồn dưới đây, chưa có người kiểm tra.</p>${facts(a.map(([k,x])=>[FN[k][0],`${fv(k,x.v)}${x.note?` (${esc(x.note)})`:''}<div class="meta">${x.src.map(([s,u])=>ext(u,s)).join(', ')}, ${day(x.d)}</div>`]))}`:'')+
      (l.length?`<h2>Các nguồn ghi khác nhau</h2><p class="note">Chưa đưa vào hồ sơ vì các nguồn lệch nhau.</p>${facts(l.map(([k,q])=>[FN[k][0],q.map(x=>`${fv(k,x.v)} <span class="meta">${ext(x.u,x.s)}, ${day(x.d)}</span>`).join('<br>')]))}`:'')};
  const items=N.items.slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
  const link=p=>`<a href="#du-an/${p.id}">${esc(p.name)}</a>`;
  const kname=a=>a.kdt?byId[a.kdt].name:'Độc lập';
  const aReg=a=>a.kdt?byId[a.kdt].region:a.region;
  const inKdt=id=>AP.filter(a=>a.kdt===id);
  // Quận, huyện cũ (trước 1/7/2025): cu.huyen[0] là địa bàn chính, dùng để xếp nhóm. Bộ lọc khớp mọi địa bàn của dự án.
  const cuOf=x=>x.kdt?byId[x.kdt].cu:x.cu,dkey=(c,h=c.huyen[0])=>c.tinh+'|'+h,inDist=(x,k)=>!k||cuOf(x).huyen.some(h=>dkey(cuOf(x),h)===k);
  const cuTxt=c=>`${c.huyen.join(', ')}, ${c.tinh}`,az=(a,b)=>a.localeCompare(b,'vi',{numeric:true});
  const distOpts=l=>{const m={};l.forEach(x=>cuOf(x).huyen.forEach(h=>{const t=m[cuOf(x).tinh]??={};t[h]=(t[h]||0)+1}));
    return '<option value="">Tất cả</option>'+Object.keys(m).sort(provOrd(l)).map(t=>`<optgroup label="${esc(t)}">${Object.keys(m[t]).sort(az).map(h=>`<option value="${esc(t+'|'+h)}">${esc(h)} (${m[t][h]})</option>`).join('')}</optgroup>`).join('')};
  const provOrd=l=>{const c=t=>l.filter(x=>cuOf(x).tinh===t).length;return(a,b)=>(b==='Hà Nội')-(a==='Hà Nội')||c(b)-c(a)||az(a,b)};
  // [[tỉnh, [[quận huyện, [dự án]]]]], giữ nguyên thứ tự dự án trong từng nhóm
  const byDist=l=>[...new Set(l.map(x=>cuOf(x).tinh))].sort(provOrd(l)).map(t=>{const q=l.filter(x=>cuOf(x).tinh===t);return[t,[...new Set(q.map(x=>cuOf(x).huyen[0]))].map(h=>[h,q.filter(x=>cuOf(x).huyen[0]===h)]).sort((a,b)=>b[1].length-a[1].length||az(a[0],b[0]))]});
  const kmed=id=>{const l=inKdt(id).filter(a=>a.price);return l.length>2?med(l.map(a=>mid(a.price))):null};
  // vạch khoảng giá: rows = [{href,name,p,c,on,from,tip}]
  const bars=(l,ref,un='triệu/m²')=>{const mx=Math.max(...l.map(r=>r.p[1]),ref||0);return l.map(r=>`<div class="rg${r.on?' on':''}" data-tip="${esc(r.name)}: ${rng(r.p,r.from)} ${un}${r.tip?'. '+esc(r.tip):''}">${r.href?`<a href="${r.href}">${esc(r.name)}</a>`:`<span>${esc(r.name)}</span>`}<div class="track">${ref?`<u style="left:${ref/mx*98}%"></u>`:''}<i style="left:${r.p[0]/mx*98}%;width:${(r.p[1]-r.p[0])/mx*98}%;${r.c?'--c:'+r.c:''}"></i></div><b>${rng(r.p,r.from)}</b></div>`).join('')};

  /* ---------- Tin ---------- */
  const card=(i,sm)=>`<article class="item${i.image?'':' no'}">${i.image?`<div class="ph"><img src="${safeUrl(i.image)}" alt="" loading="lazy" decoding="async"></div>`:''}<div><h3>${ext(i.url,i.title)}</h3>${i.summary&&!sm?`<p>${esc(i.summary)}</p>`:''}<small><b>${STAGE[i.stage]||STAGE['thi-truong']}</b>, ${esc(i.source)}${sm?', '+day(i.date):''}${i.region&&!sm?', '+REG[i.region].replace('Miền','miền'):''}</small></div></article>`;
  let stage='';
  $('newsMeta').textContent=`${items.length} tin về dự án từ ${new Set(items.map(i=>i.source)).size} nguồn báo. Cập nhật lần cuối ${vn(N.updated,{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})}.`;
  $('newsRegion').innerHTML=opts(REG,'Cả nước');
  const news=()=>{
    const q=fold($('newsQ').value.trim()),rg=$('newsRegion').value;
    const pre=items.filter(i=>(!rg||i.region===rg)&&(!q||fold(i.title+' '+i.summary).includes(q)));
    $('stageChips').innerHTML=[['','Tất cả'],...Object.entries(STAGE)].map(([k,t])=>`<button type="button" data-s="${k}" aria-pressed="${k===stage}">${t} ${pre.filter(i=>!k||i.stage===k).length}</button>`).join('');
    const by=new Map;pre.filter(i=>!stage||i.stage===stage).slice(0,150).forEach(i=>{const k=day(i.date);by.set(k,[...(by.get(k)||[]),i])});
    $('newsList').innerHTML=[...by].map(([d,l])=>`<div class="day"><h2>${d}</h2><div class="news">${l.map(i=>card(i)).join('')}</div></div>`).join('')||'<p>Không có tin nào khớp bộ lọc. Thử bỏ bớt điều kiện.</p>';
  };
  $('stageChips').onclick=e=>{const b=e.target.closest('button');if(b){stage=b.dataset.s;news();$('stageChips').querySelector(`[data-s="${stage}"]`).focus()}};
  $('newsQ').oninput=news;$('newsRegion').onchange=news;news();

  /* ---------- Tổng quan ---------- */
  const MK=D.market,PA=PJ.filter(p=>p.apt).sort((x,y)=>mid(y.apt)-mid(x.apt));
  $('ovLead').textContent=`Theo dõi ${PJ.length} khu đô thị, ${AP.length} dự án và phân khu chung cư, ${items.length} tin báo. Dữ liệu dự án cập nhật ${D.updated.split('-').reverse().join('/')}.`;
  $('kpi').innerHTML=MK.cities.flatMap(c=>[`<div><span>${c.name}, giá sơ cấp</span><b>${n(c.primary)} <small>triệu/m²</small></b><em>${pct(c.pq)} so với quý trước, ${pct(c.py)} so với cùng kỳ</em></div>`,`<div><span>${c.name}, giá thứ cấp</span><b>${n(c.secondary)} <small>triệu/m²</small></b><em>${pct(c.sq)} so với quý trước, ${pct(c.sy)} so với cùng kỳ</em></div>`]).join('')+`<div><span>Chung cư tồn kho cả nước</span><b>${n(MK.stock.v)} <small>căn</small></b><em>tăng hơn 300% so với cùng kỳ. ${ext(MK.stock.src[1],MK.stock.src[0])}</em></div>`;
  $('kpiNote').innerHTML=`Giá căn hộ trung bình ${MK.period.replace('Quý','quý')}. ${MK.cities.map(c=>c.name+': '+esc(c.extra)).join(' ')} Nguồn: ${ext(MK.src[1],MK.src[0])}.`;
  const regs=l=>['Bắc','Trung','Nam'].filter(r=>l.some(p=>p.region===r));
  $('lgA').innerHTML=$('lgB').innerHTML=legend(regs(PA));
  $('ovPrice').innerHTML=bars(PA.map(p=>({href:'#du-an/'+p.id,name:p.name,p:p.apt,c:RC[p.region],from:p.aptFrom})));
  { // quy mô × giá, trục x theo log vì quy mô chênh từ 117 tới 2.870 ha
    const w=innerWidth<700?340:560,h=innerWidth<700?340:400,L=40,R=12,T=14,B=40,l=PA.filter(p=>p.ha),x=v=>L+(Math.log(v)-Math.log(90))/(Math.log(3400)-Math.log(90))*(w-L-R),mx=Math.ceil(Math.max(...l.map(p=>mid(p.apt)))/40)*40,y=v=>h-B-v/mx*(h-T-B);
    const placed=[],lab=l.map(p=>({p,cx:x(p.ha),cy:y(mid(p.apt))})).map(o=>{const t=o.p.name.replace('Vinhomes ',''),wd=t.length*6.3;
      for(const [dx,dy] of [[10,4],[-wd-10,4],[-wd/2,-12],[-wd/2,20]]){const b=[o.cx+dx,o.cy+dy-11,o.cx+dx+wd,o.cy+dy+3];
        if(b[0]>L&&b[2]<w&&!placed.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1])&&!l.some(q=>q!==o.p&&x(q.ha)>b[0]-7&&x(q.ha)<b[2]+7&&y(mid(q.apt))>b[1]-7&&y(mid(q.apt))<b[3]+7)){placed.push(b);return{...o,t,tx:b[0],ty:o.cy+dy}}}
      return o});
    $('ovScatter').innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Biểu đồ quy mô và giá căn hộ">${[0,1,2,3,4].map(i=>i*mx/4).map(v=>`<line x1="${L}" x2="${w-R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${n(v)}</text>`).join('')}${[100,200,500,1000,3000].map(v=>`<text x="${x(v)}" y="${h-B+18}" text-anchor="middle">${n(v)}</text>`).join('')}<text x="${w-R}" y="${h-4}" text-anchor="end">Quy mô (ha, thang log)</text><text x="0" y="6">Triệu/m²</text>${lab.map(o=>`<a href="#du-an/${o.p.id}" data-tip="${esc(o.p.name)}: ${n(o.p.ha)} ha, căn hộ ${rng(o.p.apt)} triệu/m²" aria-label="${esc(o.p.name)}"><circle cx="${o.cx}" cy="${o.cy}" r="16" style="fill:transparent;stroke:none"/><circle cx="${o.cx}" cy="${o.cy}" r="6.5" style="fill:${RC[o.p.region]}"/></a>`).join('')}${lab.filter(o=>o.t).map(o=>`<text class="lb" x="${o.tx}" y="${o.ty}">${esc(o.t)}</text>`).join('')}</svg>`;
  }
  $('ovNews').innerHTML=items.slice(0,6).map(i=>card(i,1)).join('');

  /* ---------- Danh mục khu đô thị ---------- */
  const pcard=p=>`<article class="card">${pic(p.img,p.name)}<h3>${link(p)}</h3><p class="meta">${esc(p.place)}. ${esc(p.tagline)}</p>${facts([['Quận, huyện cũ',esc(cuTxt(p.cu))],['Quy mô',p.ha&&n(p.ha,1)+' ha'],['Căn hộ',p.apt&&rng(p.apt,p.aptFrom)+' tr/m²'],['Thấp tầng',p.low&&rng(p.low)+' tr/m²'],['Tình trạng',esc(p.status)]])}</article>`;
  $('ovBig').innerHTML=PJ.slice().sort((a,b)=>(b.ha||0)-(a.ha||0)).slice(0,4).map(pcard).join('');
  const GLA={y:'Có số liệu',s:'Dưới 50.000 m²',l:'Từ 50.000 m²'},segs=Object.fromEntries(SEG.apt.map(s=>[s[0],s[0]]));
  $('f-concept').innerHTML=opts(CON,'Tất cả');$('f-region').innerHTML=opts(REG,'Tất cả');$('f-gla').innerHTML=opts(GLA,'Tất cả');$('f-seg').innerHTML=opts(segs,'Tất cả');
  $('f-dist').innerHTML=distOpts(PJ);$('f-group').innerHTML=opts({d:'Quận, huyện cũ',n:'Không nhóm'});
  $('f-sort').innerHTML=opts({ha:'Quy mô lớn trước',hi:'Giá căn hộ cao trước',lo:'Giá căn hộ thấp trước',az:'Tên A–Z'});
  const lib=()=>{
    const c=$('f-concept').value,s=$('f-seg').value,r=$('f-region').value,g=$('f-gla').value,o=$('f-sort').value,dk=$('f-dist').value;
    const l=PJ.filter(p=>inDist(p,dk)&&(!c||p.concepts.includes(c))&&(!s||seg(p)===s)&&(!r||p.region===r)&&(!g||p.gla&&(g==='y'||(g==='s')===(p.gla<50000))))
      .sort((a,b)=>o==='az'?a.name.localeCompare(b.name,'vi'):o==='ha'?(b.ha||0)-(a.ha||0):!a.apt-!b.apt||(o==='hi'?-1:1)*(mid(a.apt)-mid(b.apt)));
    $('libMeta').textContent=`${l.length} trong ${PJ.length} khu đô thị. Bấm tên để mở hồ sơ gồm số liệu, chung cư bên trong, tin liên quan và nguồn.`;
    const gr=$('f-group').value==='d'&&l.length;$('lib').className=gr?'':'cards';
    $('lib').innerHTML=(gr?byDist(l).map(([t,ds])=>`<section class="prov"><h2>${esc(t)} <small>${ds.reduce((x,d)=>x+d[1].length,0)} khu đô thị</small></h2><div class="dists">${ds.map(([h,q])=>`<div class="dist" style="--n:${q.length}"><h3 class="dh">${esc(h)} <small>${q.length}</small></h3><div class="cards">${q.map(pcard).join('')}</div></div>`).join('')}</div></section>`).join(''):l.map(pcard).join(''))||'<p>Không có dự án nào khớp bộ lọc.</p>';
  };
  ['f-dist','f-group','f-concept','f-seg','f-region','f-gla','f-sort'].forEach(i=>$(i).onchange=lib);lib();

  const MOI=AU.moi||[];$('newP').hidden=!MOI.length;
  $('newList').innerHTML=MOI.slice(0,30).map(m=>`<tr><td><b>${esc(m.name)}</b></td><td>${esc(m.dev)||NONE}</td><td>${esc(m.place)||NONE}</td><td class="r">${m.ha?n(m.ha,1):NONE}</td><td>${m.src.slice(0,2).map(([t,u,s,d])=>`${ext(u,t)} <span class="meta">${esc(s)}, ${day(d)}</span>`).join('<br>')}</td></tr>`).join('');

  /* ---------- Chung cư ---------- */
  const kd=PJ.filter(p=>inKdt(p.id).length).sort((a,b)=>inKdt(b.id).length-inKdt(a.id).length);
  const devs=[...new Set(AP.map(a=>a.dev))].sort((a,b)=>a.localeCompare(b,'vi'));
  $('a-kdt').innerHTML=opts({in:'Trong khu đô thị',out:'Dự án độc lập',...Object.fromEntries(kd.map(p=>[p.id,`${p.name} (${inKdt(p.id).length})`]))},'Tất cả');
  $('a-dist').innerHTML=distOpts(AP);
  $('a-dev').innerHTML=opts(Object.fromEntries(devs.map(d=>[d,d])),'Tất cả');
  $('a-seg').innerHTML=opts({...segs,none:'Chưa có giá'},'Tất cả');$('a-st').innerHTML=opts(AST,'Tất cả');
  let as=store.get('asel',['masteri-west-heights','lumiere-evergreen','imperia-sola-park']).filter(i=>AP.some(a=>a.id===i)),sk='price',sd=-1;
  const COL=[['','',null],['name','Dự án',a=>a.name],['price','Giá, triệu/m²',a=>mid(a.price),1],['kdt','Khu đô thị',kname],['cu','Quận, huyện cũ',a=>cuOf(a).tinh+cuOf(a).huyen[0]],['dev','Chủ đầu tư',a=>a.dev],['yoy','Biến động 1 năm',a=>a.yoy,1],['units','Số căn',a=>a.units,1],['towers','Số tòa',a=>a.towers,1],['size','Diện tích căn, m²',a=>a.size&&a.size[0],1],['handover','Bàn giao',a=>a.handover&&(a.handover.match(/20\d\d/)||['2000'])[0]]];
  const aCell={name:a=>`<a href="#can-ho/${a.id}">${esc(a.name)}</a>`,kdt:a=>a.kdt?link(byId[a.kdt]).replace('<a','<a style="font-weight:400"'):esc(a.place),cu:a=>`${esc(cuOf(a).huyen.join(', '))}<div class="meta">${esc(cuOf(a).tinh)}</div>`,dev:a=>esc(a.dev),price:a=>a.price?rng(a.price):NONE,yoy:a=>a.yoy!=null?pct(a.yoy):'',units:a=>a.units?n(a.units):NONE,towers:a=>a.towers||NONE,size:a=>a.size?rng(a.size):NONE,handover:a=>esc(a.handover)||NONE};
  const apts=()=>{
    const k=$('a-kdt').value,d=$('a-dev').value,s=$('a-seg').value,t=$('a-st').value,dk=$('a-dist').value;
    const l=AP.filter(a=>inDist(a,dk)&&(!k||(k==='in'?a.kdt:k==='out'?!a.kdt:a.kdt===k))&&(!d||a.dev===d)&&(!t||a.st===t)&&(!s||(s==='none'?!a.price:a.price&&segOf('apt',mid(a.price))===s)));
    const priced=l.filter(a=>a.price).sort((x,y)=>mid(y.price)-mid(x.price)),m=med(priced.map(a=>mid(a.price)));
    $('aptMeta').textContent=`${l.length} dự án và phân khu${l.some(a=>a.units)?`, tổng cộng ít nhất ${n(l.reduce((x,a)=>x+(a.units||0),0))} căn`:''}. ${priced.length} dự án có giá${m?`, mức giữa của nhóm là ${n(m,1)} triệu/m²`:''}.`;
    const p=byId[k];
    $('aDist').innerHTML=l.length?`<h2>Tóm tắt theo quận, huyện cũ</h2><p class="note">Mức giữa chỉ tính khi có từ 3 chung cư có giá. Các quận, huyện có số mẫu khác nhau nên chưa đủ để xếp hạng giá.</p><div class="scroll"><table class="data"><thead><tr><th>Quận, huyện cũ</th><th>Tỉnh, thành cũ</th><th class="r">Số chung cư</th><th class="r">Số có giá</th><th class="r">Giá thấp nhất</th><th class="r">Mức giữa</th><th class="r">Giá cao nhất</th></tr></thead><tbody>${byDist(l).flatMap(([t,ds])=>ds.map(([h,q])=>{const c=q.filter(a=>a.price);return `<tr><td><button type="button" class="link" data-dist="${esc(t+'|'+h)}">${esc(h)}</button></td><td>${esc(t)}</td><td class="r">${q.length}</td><td class="r">${c.length}</td><td class="r">${c.length?n(Math.min(...c.map(a=>a.price[0])),1):NONE}</td><td class="r">${c.length>2?n(med(c.map(a=>mid(a.price))),1):'<span class="none">Ít mẫu</span>'}</td><td class="r">${c.length?n(Math.max(...c.map(a=>a.price[1])),1):NONE}</td></tr>`})).join('')}</tbody></table></div>`:'';
    $('aKdt').innerHTML=p?`<p class="note">Đang xem các chung cư trong ${link(p)}. Vạch đứt là mức giá giữa của nhóm.</p>`:
      k==='out'?'':`<h2>Tóm tắt theo khu đô thị</h2><div class="scroll"><table class="data"><thead><tr><th>Khu đô thị</th><th class="r">Số chung cư theo dõi</th><th class="r">Số căn đã biết</th><th class="r">Giá thấp nhất</th><th class="r">Giá cao nhất</th><th>Đắt nhất trong khu</th></tr></thead><tbody>${kd.map(p=>{const q=inKdt(p.id),c=q.filter(a=>a.price),top=c.slice().sort((x,y)=>mid(y.price)-mid(x.price))[0],u=q.reduce((x,a)=>x+(a.units||0),0);return `<tr><td><button type="button" class="link" data-k="${p.id}">${esc(p.name)}</button></td><td class="r">${q.length}</td><td class="r">${u?n(u):NONE}</td><td class="r">${c.length?n(Math.min(...c.map(a=>a.price[0])),1):NONE}</td><td class="r">${c.length?n(Math.max(...c.map(a=>a.price[1])),1):NONE}</td><td>${top?`<a style="font-weight:400" href="#can-ho/${top.id}">${esc(top.name)}</a>`:''}</td></tr>`}).join('')}</tbody></table></div>`;
    $('aPriceNote').textContent=priced.length?'Triệu đồng/m². Vạch đứt là mức giá giữa của nhóm đang lọc.':'Chưa có dự án nào có giá trong nhóm này.';
    $('aPrice').innerHTML=priced.length?bars(priced.map(a=>({href:'#can-ho/'+a.id,name:a.name,p:a.price,tip:[p?'':kname(a),a.pnote].filter(Boolean).join('. ')})),m):'';
    const f=COL.find(c=>c[0]===sk)[2];
    l.sort((x,y)=>{const a=f(x),b=f(y);return (a==null)-(b==null)||(a==null?0:typeof a==='string'?a.localeCompare(b,'vi'):a-b)*sd});
    $('aTable').innerHTML=`<table class="data"><thead><tr>${COL.map(([c,h,,r])=>c?`<th class="${r?'r':''}"${c===sk?` aria-sort="${sd>0?'ascending':'descending'}"`:''}><button type="button" data-sort="${c}">${h}</button></th>`:'<th><span class="none">Chọn</span></th>').join('')}</tr></thead><tbody>${l.map(a=>`<tr><td><input type="checkbox" data-a="${a.id}" aria-label="So sánh ${esc(a.name)}"${as.includes(a.id)?' checked':as.length>3?' disabled':''}></td>${COL.slice(1).map(([c,,,r])=>`<td class="${r?'r':''}">${aCell[c](a)}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="11">Không có chung cư nào khớp bộ lọc.</td></tr>'}</tbody></table>`;
    acmp();
  };
  const UTN={S:'Studio',1:'1PN','1+':'1PN+',2:'2PN','2+':'2PN+',3:'3PN','3+':'3PN+',4:'4PN',D:'căn 2 tầng'};
  const vsK=a=>{const m=a.kdt&&a.price&&kmed(a.kdt);if(!m)return null;const d=Math.round((mid(a.price)-m)/m*100);return d?`${d>0?'cao hơn':'thấp hơn'} mức giữa của khu ${Math.abs(d)}%`:'bằng mức giữa của khu'};
  const acmp=()=>{
    const l=as.map(i=>AP.find(a=>a.id===i)),mx=k=>Math.max(...l.map(a=>k==='price'?mid(a.price)||0:a[k]||0));
    const bar=(v,m)=>`<div class="cbar" style="width:${v/m*100}%"></div>`;
    const R=[['Khu đô thị',a=>a.kdt?link(byId[a.kdt]):esc(a.place)],['Quận, huyện cũ',a=>esc(cuTxt(cuOf(a)))],['Chủ đầu tư',a=>esc(a.dev)],['Giá rao',a=>a.price?`${rng(a.price)} triệu/m²${bar(mid(a.price),mx('price'))}${a.pnote?`<div class="meta">${esc(a.pnote)}</div>`:''}`:NONE],['So với cùng khu',a=>vsK(a)||'<span class="none">Chưa đủ dữ liệu</span>'],['Biến động 1 năm',a=>a.yoy!=null?pct(a.yoy):NONE],['Số căn',a=>a.units?n(a.units)+bar(a.units,mx('units')):NONE],['Số tòa, số tầng',a=>[a.towers&&a.towers+' tòa',a.floors&&a.floors+' tầng'].filter(Boolean).join(', ')||NONE],['Diện tích căn',a=>a.size?rng(a.size)+' m²':NONE],['Loại căn',a=>UN.items[a.id]?UN.items[a.id].types.map(x=>UTN[x.t]).join(', '):NONE],['Giá một căn nhỏ nhất, ước tính',a=>a.size&&a.price?`từ khoảng ${n(a.size[0]*a.price[0]/1000,1)} tỷ`:NONE],['Tình trạng',a=>AST[a.st]||NONE],['Bàn giao',a=>esc(a.handover)||NONE],['Giá thuê',a=>esc(a.rent)||NONE],['Chính sách bán hàng',a=>esc(a.policy)||NONE],['Ghi chú',a=>esc(a.note)]];
    $('aCmp').innerHTML=l.length?`<table class="cmp"><thead><tr><th class="name">Tiêu chí</th>${l.map(a=>`<th>${pic(a.img,a.name)}<a href="#can-ho/${a.id}">${esc(a.name)}</a><br><button type="button" class="link meta" data-a="${a.id}">Bỏ khỏi bảng</button></th>`).join('')}</tr></thead><tbody>${R.map(([t,f])=>`<tr><th class="name" scope="row">${t}</th>${l.map(a=>`<td>${f(a)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="note" style="padding:12px 0">Chưa chọn dự án nào. Đánh dấu ở bảng dữ liệu phía trên.</p>';
  };
  ['a-dist','a-kdt','a-dev','a-seg','a-st'].forEach(i=>$(i).onchange=apts);
  const pickK=id=>{['a-dist','a-dev','a-seg','a-st'].forEach(i=>$(i).value='');$('a-kdt').value=id;const t=inKdt(id).filter(a=>a.price).sort((x,y)=>mid(y.price)-mid(x.price)).slice(0,4).map(a=>a.id);if(t.length>1){as=t;store.set('asel',as)}apts()};
  apts();

  /* ---------- Loại căn hộ và mặt bằng ---------- */
  const UT={S:['Studio','Studio'],1:['1PN','1'],'1+':['1PN+','1 và phòng đa năng'],2:['2PN','2'],'2+':['2PN+','2 và phòng đa năng'],3:['3PN','3'],'3+':['3PN+','3 và phòng đa năng'],4:['4PN','4'],D:['Căn 2 tầng','']},UK=['S','1','1+','2','2+','3','3+','4','D'];
  const WS={bv:'đếm trên bản vẽ',src:'nguồn ghi',rao:'theo tin rao'},UL=AP.filter(a=>UN.items[a.id]).map(a=>({a,...UN.items[a.id]}));
  const uOf=(u,k)=>u.types.find(x=>x.t===k);
  const wc=x=>x.wc?rng(x.wc):null;
  const uPrice=(u,x)=>x.p?rng(x.p)+' tỷ':x.a&&u.a.price?`${rng([x.a[0]*u.a.price[0]/1000,x.a[1]*u.a.price[1]/1000])} tỷ <span class="meta">ước tính</span>`:NONE;
  const plan=(u,p,i,head)=>`<article class="card">${p.pdf?`<a class="ph pdf" href="${safeUrl(p.url)}" target="_blank" rel="noopener">Mở bản vẽ PDF</a>`:`<button type="button" class="ph plan" data-plan="${u.a.id},${i}" aria-label="Phóng to: ${esc(u.a.name)}, ${esc(p.cap)}"><img src="${safeUrl(p.url)}" alt="${esc(u.a.name)}, ${esc(p.cap)}" loading="lazy" decoding="async"${p.z?` style="transform-origin:${p.z[1]}% ${p.z[2]}%;transform:scale(${p.z[0]})"`:''}></button>`}${head||''}<p class="meta">${esc(p.cap)}. Nguồn: ${ext(p.link,p.credit)}</p></article>`;
  let ut='2',us=store.get('usel',['masteri-park-place','masteri-cosmo-central','masteri-grand-avenue']).filter(i=>UN.items[i]);
  $('u-kdt').innerHTML=opts({...Object.fromEntries(kd.filter(p=>UL.some(u=>u.a.kdt===p.id)).map(p=>[p.id,p.name])),out:'Dự án độc lập'},'Tất cả');
  $('u-wc').innerHTML=opts({'n1':'1 phòng tắm','n2':'2 phòng tắm','n3':'Từ 3 phòng tắm'},'Tất cả');$('u-plan').innerHTML=opts({y:'Có bản vẽ'},'Tất cả');
  $('u-sort').innerHTML=opts({a:'Diện tích nhỏ trước',z:'Diện tích lớn trước',p:'Giá một căn thấp trước'});
  $('uMeta').textContent=`${UL.length} chung cư, ${UL.reduce((s,u)=>s+u.types.length,0)} loại căn, ${UL.filter(u=>u.plans.length).length} dự án có bản vẽ mặt bằng. Chọn loại căn để so sánh diện tích, số phòng tắm và giá một căn giữa các dự án.`;
  const uCost=(u,x)=>x.p?mid(x.p):x.a&&u.a.price?mid(x.a)*mid(u.a.price)/1000:null;
  const units=()=>{
    const k=$('u-kdt').value,w=$('u-wc').value,pl=$('u-plan').value,so=$('u-sort').value;
    const ok=(u,x)=>x&&(!w||x.wc&&(w==='n3'?x.wc[1]>2:x.wc[0]<=w[1]&&x.wc[1]>=w[1]))&&(!pl||u.plans.some(p=>p.t.includes(x.t)));
    const base=UL.filter(u=>!k||(k==='out'?!u.a.kdt:u.a.kdt===k));
    $('uType').innerHTML=UK.map(t=>`<button type="button" data-u="${t}" aria-pressed="${t===ut}">${UT[t][0]} ${base.filter(u=>ok(u,uOf(u,t))).length}</button>`).join('');
    const f=r=>so==='p'?uCost(...r):mid(r[1].a);
    const l=base.map(u=>[u,uOf(u,ut)]).filter(r=>ok(...r)).sort((x,y)=>{const a=f(x),b=f(y);return(a==null)-(b==null)||(a==null?0:so==='z'?b-a:a-b)});
    const ar=l.filter(r=>r[1].a),m=med(ar.map(r=>mid(r[1].a))),nm=UT[ut][0].replace('Studio','studio').replace('Căn','căn');
    $('uAreaH').textContent=`Diện tích ${nm} ở từng dự án`;
    $('uAreaNote').textContent=ar.length?`Đơn vị m². Vạch đứt là mức giữa của nhóm, ${n(m,1)} m².`:'Chưa có dự án nào có diện tích trong nhóm này.';
    $('uArea').innerHTML=ar.length?bars(ar.map(([u,x])=>({href:'#can-ho/'+u.a.id,name:u.a.name,p:x.a,tip:x.wc?wc(x)+' phòng tắm':''})),m,'m²'):'';
    $('uTable').innerHTML=`<table class="data utab"><thead><tr><th><span class="none">Chọn</span></th><th>Dự án</th><th>Phòng ngủ</th><th>Phòng tắm</th><th class="r">Diện tích, m²</th><th class="r">Giá một căn</th><th>Mặt bằng</th></tr></thead><tbody>${l.map(([u,x])=>{const i=u.plans.findIndex(p=>!p.floor&&p.t.includes(ut)),j=i<0?u.plans.findIndex(p=>p.t.includes(ut)):i,p=u.plans[j];return `<tr><td><input type="checkbox" data-us="${u.a.id}" aria-label="Đặt cạnh nhau ${esc(u.a.name)}"${us.includes(u.a.id)?' checked':us.length>2?' disabled':''}></td><td><a href="#can-ho/${u.a.id}">${esc(u.a.name)}</a><div class="meta">${esc(kname(u.a))}</div></td><td>${UT[ut][1]||NONE}</td><td>${x.wc?`${wc(x)}<div class="meta">${WS[x.ws]}</div>`:NONE}</td><td class="r">${x.a?rng(x.a):NONE}</td><td class="r">${uPrice(u,x)}</td><td>${!p?NONE:p.pdf?ext(p.url,'Xem PDF'):`<button type="button" class="link" data-plan="${u.a.id},${j}">${p.floor?'Xem cả tầng':'Xem căn'}</button>`}</td></tr>`}).join('')||'<tr><td colspan="7">Không có căn nào khớp bộ lọc.</td></tr>'}</tbody></table>`;
    const g=l.flatMap(([u,x])=>{const q=u.plans.map((p,i)=>[u,x,p,i]).filter(r=>r[2].t.includes(ut)),o=q.filter(r=>!r[2].floor);return o.length?o:q.slice(0,1)}).sort((a,b)=>!!a[2].floor-!!b[2].floor);
    $('uPlanH').textContent=`Mặt bằng ${nm}`;
    $('uPlans').innerHTML=g.map(([u,x,p,i])=>plan(u,p,i,`<h3><a href="#can-ho/${u.a.id}">${esc(u.a.name)}</a></h3><p>${[p.pdf?'Bản vẽ trong tài liệu PDF':p.floor?'Mặt bằng cả tầng':'',x.wc&&wc(x)+' phòng tắm',x.a&&rng(x.a)+' m²'].filter(Boolean).join(', ')}</p>`)).join('')||'<p class="none">Chưa tìm được bản vẽ có nguồn cho nhóm này.</p>';
    ucmp();
  };
  const ucmp=()=>{
    const l=us.map(i=>UL.find(u=>u.a.id===i)),ks=UK.filter(k=>l.some(u=>uOf(u,k)));
    $('uCmp').innerHTML=l.length?`<table class="cmp ucmp"><thead><tr><th class="name">Loại căn</th>${l.map(u=>`<th><a href="#can-ho/${u.a.id}">${esc(u.a.name)}</a><div class="meta">${esc(kname(u.a))}. Diện tích ${esc(u.basis)}.</div><button type="button" class="link meta" data-us="${u.a.id}">Bỏ khỏi bảng</button></th>`).join('')}</tr></thead><tbody>${ks.map(k=>`<tr><th class="name" scope="row">${UT[k][0]}</th>${l.map(u=>{const x=uOf(u,k);if(!x)return '<td><span class="none">Không có trong nguồn</span></td>';const i=u.plans.findIndex(p=>!p.floor&&p.t.includes(k));return `<td><b>${x.a?rng(x.a)+' m²':'Chưa rõ diện tích'}</b><br>${x.wc?wc(x)+' phòng tắm':'Chưa rõ số phòng tắm'}<br>${uPrice(u,x)}${i<0?'':plan(u,u.plans[i],i)}</td>`}).join('')}</tr>`).join('')}<tr><th class="name" scope="row">Bản vẽ cả tầng</th>${l.map(u=>`<td>${u.plans.map((p,i)=>!p.floor?'':p.pdf?ext(p.url,p.cap):`<button type="button" class="link" data-plan="${u.a.id},${i}">${esc(p.cap)}</button>`).filter(Boolean).join('<br>')||NONE}</td>`).join('')}</tr></tbody></table>`:'<p class="note" style="padding:12px 0">Chưa chọn dự án nào. Đánh dấu ở bảng phía trên.</p>';
  };
  ['u-kdt','u-wc','u-plan','u-sort'].forEach(i=>$(i).onchange=units);units();
  const Z=$('zoom');
  const zoom=v=>{const [id,i]=v.split(','),u=UL.find(u=>u.a.id===id),p=u.plans[i];Z.innerHTML=`<div class="zh"><div><b>${esc(u.a.name)}</b><div class="meta">${esc(p.cap)}. Nguồn: ${ext(p.link,p.credit)}, ${ext(p.url.replace(/-1024x\d+(?=\.png)/,''),'ảnh gốc')}</div></div><button type="button" class="btn" data-close>Đóng</button></div><div class="zb"><img src="${safeUrl(p.url)}" alt="${esc(p.cap)}"></div>`;Z.showModal()};
  Z.onclick=e=>{if(e.target===Z||e.target.closest('[data-close]'))Z.close()};
  const uprofile=id=>{const u=UL.find(u=>u.a.id===id);if(!u)return '';
    return `<div class="sec"><h2>Các loại căn hộ</h2><button type="button" class="link" data-ugo="${id}">So sánh với dự án khác</button></div><div class="scroll"><table class="data"><thead><tr><th>Loại căn</th><th>Phòng ngủ</th><th>Phòng tắm</th><th class="r">Diện tích, m²</th><th class="r">Giá một căn</th></tr></thead><tbody>${UK.map(k=>uOf(u,k)).filter(Boolean).map(x=>`<tr><td><b>${UT[x.t][0]}</b></td><td>${UT[x.t][1]||NONE}</td><td>${x.wc?`${wc(x)} <span class="meta">${WS[x.ws]}</span>`:NONE}${x.note?`<div class="meta">${esc(x.note)}</div>`:''}</td><td class="r">${x.a?rng(x.a):NONE}</td><td class="r">${uPrice(u,x)}</td></tr>`).join('')}</tbody></table></div><p class="note">Diện tích ${esc(u.basis)}. Nguồn: ${u.src.map(([t,l])=>ext(l,t)).join(', ')}.</p>${u.plans.length?`<h2>Mặt bằng</h2><div class="cards plans" style="margin-top:14px">${u.plans.map((p,i)=>plan(u,p,i)).join('')}</div>`:''}`};

  /* ---------- So sánh khu đô thị ---------- */
  const MINE='mine',FIELDS=['name','concept','region','ha','units','apt','low','gla'];
  const saved=store.get('mine',{name:'Dự án của tôi',concept:'song',region:'Nam',ha:300,units:'',apt:55,low:100,gla:30000});
  $('m-concept').innerHTML=opts(CON);
  FIELDS.forEach(f=>$('m-'+f).value=saved[f]??'');
  const num=i=>{const v=parseFloat($(i).value);return v>0?v:null};
  const mine=()=>{const a=num('m-apt'),l=num('m-low');return{id:MINE,name:$('m-name').value.trim()||'Dự án của tôi',dev:'Bạn nhập',place:REG[$('m-region').value],region:$('m-region').value,concepts:[$('m-concept').value],ha:num('m-ha'),units:num('m-units'),apt:a&&[a,a],low:l&&[l,l],gla:num('m-gla'),green:null,density:null,src:[]}};
  const get=id=>id===MINE?mine():byId[id];
  const names=()=>`<option value="${MINE}">Nhập dự án của tôi</option>`+PJ.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
  $('base').innerHTML=names();$('wbase').innerHTML=names();
  $('base').value=get(store.get('base'))?store.get('base'):'global-city';
  $('wbase').value='grand-park';
  let sel=store.get('sel',['global-gate','ocean-park-2']).filter(i=>i!==MINE&&get(i));
  const gap=(a,b)=>Math.round(Math.abs(b-a)/a*100);
  const priceGap=(a,b)=>{const g=['apt','low'].filter(t=>a[t]&&b[t]).map(t=>[gap(mid(a[t]),mid(b[t])),t]);return g.length?g.sort((x,y)=>x[0]-y[0])[0]:null};
  const pickRow=(p,why)=>`<div class="pick"><div>${link(p)}<span>${why}</span></div><button type="button" class="btn" data-add="${p.id}" aria-pressed="${sel.includes(p.id)}" aria-label="So sánh ${esc(p.name)}">${sel.includes(p.id)?'Đã chọn':'So sánh'}</button></div>`;
  const ha=p=>p.ha?n(p.ha,1)+' ha':'chưa rõ quy mô';
  const groups=b=>{
    const o=PJ.filter(p=>p.id!==b.id);
    return{same:o.filter(p=>p.concepts.some(c=>b.concepts.includes(c))),
      price:o.map(p=>[p,priceGap(b,p)]).filter(x=>x[1]&&x[1][0]<=35).sort((x,y)=>x[1][0]-y[1][0]),
      reg:o.filter(p=>p.region===b.region).sort((x,y)=>Math.abs((x.ha||0)-(b.ha||0))-Math.abs((y.ha||0)-(b.ha||0))),
      gla:o.filter(p=>p.gla).sort((x,y)=>b.gla?Math.abs(x.gla-b.gla)-Math.abs(y.gla-b.gla):y.gla-x.gla)}};
  const options=b=>{
    const T={apt:'căn hộ',low:'thấp tầng'},{same,price,reg,gla}=groups(b);
    const col=(t,d,l)=>`<div class="opt"><h3>${t}</h3><p>${d}</p>${l.slice(0,3).join('')||'<p>Chưa có dự án phù hợp trong dữ liệu.</p>'}</div>`;
    $('options').innerHTML=
      col('Cùng concept',CON[b.concepts[0]],same.map(p=>pickRow(p,esc(p.tagline))))+
      col('Cùng phân khúc giá',type(b)?'Chênh lệch giá giữa khoảng không quá 35%':'Dự án gốc chưa có giá',price.map(([p,g])=>pickRow(p,`Giá ${T[g[1]]} ${rng(p[g[1]])} triệu/m², chênh ${g[0]}%`)))+
      col('Cùng khu vực',REG[b.region]+', ưu tiên quy mô gần nhất',reg.map(p=>pickRow(p,`${esc(p.place)}, ${ha(p)}`)))+
      col('Cùng quy mô cho thuê',b.gla?`Gần mức ${n(b.gla)} m²`:'Dự án gốc chưa có số liệu, xếp từ lớn xuống',gla.map(p=>pickRow(p,`${n(p.gla)} m² sàn thương mại`)));
  };
  const table=b=>{
    const l=[b,...sel.filter(i=>i!==b.id).map(get)],mx=k=>Math.max(...l.map(p=>p[k]||0));
    const bar=(k,u,d=0)=>p=>p[k]?`${n(p[k],d)} ${u}<div class="cbar" style="width:${p[k]/mx(k)*100}%"></div>`:NONE;
    const rows=[['Concept',p=>p.concepts.map(c=>CON[c]).join(', ')],['Vị trí',p=>esc(p.place)],['Quận, huyện cũ',p=>p.cu?esc(cuTxt(p.cu)):NONE],['Tình trạng',p=>esc(p.status)||NONE],['Quy mô',bar('ha','ha',1)],
      ['Vốn đầu tư',p=>p.capital?n(p.capital)+' tỷ đồng':esc(p.capitalText)||NONE],
      ['Số căn',p=>p.units?n(p.units)+(p.unitsNote?` (${esc(p.unitsNote)})`:''):NONE],
      ['Giá căn hộ',p=>p.apt?rng(p.apt,p.aptFrom)+' triệu/m²':NONE],['Giá thấp tầng',p=>p.low?rng(p.low)+' triệu/m²':NONE],['Phân khúc',p=>seg(p)||NONE],
      ['Chung cư trong khu',p=>inKdt(p.id).map(a=>`<a href="#can-ho/${a.id}">${esc(a.name)}</a>`).join(', ')||NONE],
      ['Diện tích cho thuê',p=>bar('gla','m²')(p)+(p.glaNote?`<div class="meta">${esc(p.glaNote)}</div>`:'')],
      ['Mật độ xây dựng',p=>p.density?n(p.density,1)+'%':NONE],['Cây xanh, mặt nước',p=>p.green?'khoảng '+p.green+'%':NONE],
      ['Chiến lược bán hàng (tóm tắt, nhận định)',p=>esc(p.sales)||NONE],['Tiến độ',p=>esc(p.progress)||NONE]];
    $('cmp').innerHTML=`<table class="cmp"><thead><tr><th class="name">Tiêu chí</th>${l.map((p,i)=>`<th>${p.id===MINE?'':pic(p.img,p.name)}${p.id===MINE?esc(p.name):link(p)}${i?`<br><button type="button" class="link meta" data-add="${p.id}">Bỏ khỏi bảng</button>`:'<div class="meta">Dự án gốc</div>'}</th>`).join('')}</tr></thead><tbody>${rows.map(([t,f])=>`<tr><th class="name" scope="row">${t}</th>${l.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    $('cmpHint').textContent=l.length<2?'Bấm “So sánh” ở một dự án phía trên để thêm vào bảng, tối đa 3 dự án.':'Tối đa 3 dự án bên cạnh dự án gốc. Phân khúc tính theo giá căn hộ, nếu chưa có thì theo giá thấp tầng.';
  };
  let pt='apt';
  const prices=b=>{
    $('priceType').innerHTML=[['apt','Căn hộ'],['low','Thấp tầng']].map(([k,t])=>`<button type="button" data-t="${k}" aria-pressed="${k===pt}">${t}</button>`).join('');
    const l=[...PJ,...(b.id===MINE?[b]:[])].filter(p=>p[pt]).sort((x,y)=>mid(y[pt])-mid(x[pt]));
    $('prices').innerHTML=bars(l.map(p=>({href:p.id===MINE?'':'#du-an/'+p.id,name:p.name,p:p[pt],on:p.id===b.id,c:p.id===b.id?'var(--acc)':'',from:pt==='apt'&&p.aptFrom})));
  };
  const cmpAll=()=>{const b=get($('base').value);$('mine').hidden=b.id!==MINE;options(b);table(b);prices(b)};
  $('base').onchange=()=>{store.set('base',$('base').value);cmpAll()};
  $('mine').onsubmit=e=>e.preventDefault();
  $('mine').oninput=()=>{store.set('mine',Object.fromEntries(FIELDS.map(f=>[f,$('m-'+f).value])));cmpAll();world()};
  $('priceType').onclick=e=>{const b=e.target.closest('button');if(b){pt=b.dataset.t;prices(get($('base').value));$('priceType').querySelector('[aria-pressed=true]').focus()}};

  document.addEventListener('click',e=>{
    const g=s=>e.target.closest(s);let x;
    if(x=g('[data-add]')){const i=x.dataset.add;sel=sel.includes(i)?sel.filter(y=>y!==i):[...sel,i].slice(-3);store.set('sel',sel);cmpAll();document.querySelector(`#options [data-add="${i}"]`)?.focus()}
    if(x=g('[data-sort]')){const k=x.dataset.sort;if(k===sk)sd=-sd;else{sk=k;sd=['name','kdt','cu','dev','handover'].includes(k)?1:-1}apts();document.querySelector(`[data-sort="${k}"]`).focus()}
    if(x=g('[data-a]')){const i=x.dataset.a;as=as.includes(i)?as.filter(y=>y!==i):[...as,i].slice(-4);store.set('asel',as);apts();document.querySelector(`#aTable [data-a="${i}"]`)?.focus({preventScroll:true})}
    if(x=g('[data-u]')){ut=x.dataset.u;units();document.querySelector(`[data-u="${ut}"]`).focus()}
    if(x=g('[data-us]')){const i=x.dataset.us;us=us.includes(i)?us.filter(y=>y!==i):[...us,i].slice(-3);store.set('usel',us);units();document.querySelector(`#uTable [data-us="${i}"]`)?.focus({preventScroll:true})}
    if(x=g('[data-ugo]')){const i=x.dataset.ugo;us=[i,...us.filter(y=>y!==i)].slice(0,3);store.set('usel',us);units();location.hash='#loai-can'}
    if(x=g('[data-plan]'))zoom(x.dataset.plan);
    if(x=g('[data-dist]')){$('a-dist').value=x.dataset.dist;apts();$('a-dist').focus()}
    if(x=g('[data-k]')){pickK(x.dataset.k);location.hash='#chung-cu';scrollTo(0,0)}
    if(x=g('[data-base]')){$('base').value=x.dataset.base;store.set('base',x.dataset.base);cmpAll();location.hash='#so-sanh'}
    if(!g('.search'))closeQ();
  });

  /* ---------- Hồ sơ ---------- */
  const gnews=q=>'https://news.google.com/search?hl=vi&gl=VN&ceid=VN:vi&q='+encodeURIComponent(q);
  const related=(kw,name)=>{const l=items.filter(i=>{const t=fold(i.title+' '+i.summary);return kw.some(k=>t.includes(k))}).slice(0,6);
    return `<h2>Tin liên quan</h2>${l.length?`<div class="news">${l.map(i=>card(i,1)).join('')}</div>`:'<p class="none">Chưa có tin nào trong kho tin của trang.</p>'}<p style="margin-top:14px">${ext(gnews('"'+name+'"'),'Tìm thêm trên Google News')}</p>`};
  const aptTable=l=>`<div class="scroll"><table class="data"><thead><tr><th>Dự án</th><th class="r">Giá, triệu/m²</th><th class="r">Số căn</th><th>Bàn giao</th></tr></thead><tbody>${l.map(a=>`<tr><td><a href="#can-ho/${a.id}">${esc(a.name)}</a></td><td class="r">${aCell.price(a)}</td><td class="r">${aCell.units(a)}</td><td>${aCell.handover(a)}</td></tr>`).join('')}</tbody></table></div>`;
  const sortP=l=>l.slice().sort((x,y)=>(mid(y.price)||0)-(mid(x.price)||0));
  const profile=p=>{
    const l=sortP(inKdt(p.id)),g=groups(p),sim=[...new Set([...g.same,...g.price.map(x=>x[0]),...g.reg])].slice(0,4);
    $('v-ho-so').innerHTML=`<p class="crumb"><a href="#khu-do-thi">Khu đô thị</a> / ${esc(p.name)}</p><div class="hero"><div>${pic(p.img,p.name,1)}</div><div><h1>${esc(p.name)}</h1><p class="lead">${esc(p.tagline)}. ${esc(p.dev)}, ${esc(p.place)}.</p>${facts([['Tình trạng',esc(p.status)],['Quận, huyện cũ',esc(cuTxt(p.cu))],['Quy mô',p.ha&&n(p.ha,1)+' ha'],['Vốn đầu tư',p.capital?n(p.capital)+' tỷ đồng':esc(p.capitalText)],['Số căn',p.units&&n(p.units)+(p.unitsNote?`<div class="meta">${esc(p.unitsNote)}</div>`:'')],['Dân số dự kiến',p.population&&n(p.population)+' người'],['Giá căn hộ',p.apt&&rng(p.apt,p.aptFrom)+' triệu/m²'],['Giá thấp tầng',p.low&&rng(p.low)+' triệu/m²'],['Diện tích cho thuê',p.gla&&n(p.gla)+' m²'+(p.glaNote?`<div class="meta">${esc(p.glaNote)}</div>`:'')],['Mật độ xây dựng',p.density&&n(p.density,1)+'%'],['Cây xanh, mặt nước',p.green&&'khoảng '+p.green+'%'],['Concept',p.concepts.map(c=>CON[c]).join(', ')]])}<div class="act"><button type="button" class="btn" data-base="${p.id}">So sánh với dự án khác</button>${l.length>1?`<button type="button" class="btn" data-k="${p.id}">So sánh ${l.length} chung cư trong khu</button>`:''}</div></div></div>
    <div class="cols"><div><h2>Chiến lược bán hàng</h2><p>${esc(p.sales)||NONE}</p><p class="note">Tóm tắt và nhận định từ các nguồn bên dưới.</p><h2>Tiến độ</h2><p>${esc(p.progress)||NONE}</p>${p.note?`<h2>Lưu ý số liệu</h2><p>${esc(p.note)}</p>`:''}${srcs(p)}${autoBox(p)}</div><div>${l.length?`<h2>Chung cư trong khu</h2>${aptTable(l)}`:''}${related(p.kw,p.name)}</div></div>
    <div class="sec"><h2>Dự án tương đồng</h2></div><div class="cards">${sim.map(pcard).join('')}</div>`;
  };
  const aprofile=a=>{
    const k=byId[a.kdt],l=k?sortP(inKdt(k.id)):[],img=a.img||(k&&{...k.img,cap:'Ảnh toàn khu '+k.name+', chưa có ảnh riêng của dự án này'}),c=l.filter(x=>x.price);
    $('v-ho-so').innerHTML=`<p class="crumb"><a href="#chung-cu">Chung cư</a> / ${k?link(k)+' / ':''}${esc(a.name)}</p><div class="hero"><div>${pic(img,a.name,1)}</div><div><h1>${esc(a.name)}</h1><p class="lead">${esc(a.dev)}, ${k?`trong ${link(k)}, ${esc(k.place)}`:esc(a.place)}.</p>${facts([['Tình trạng',AST[a.st]],['Quận, huyện cũ',esc(cuTxt(cuOf(a)))],['Giá rao',a.price&&rng(a.price)+' triệu/m²'+(a.pnote?`<div class="meta">${esc(a.pnote)}</div>`:'')],['So với cùng khu',vsK(a)],['Biến động giá 1 năm',a.yoy!=null&&pct(a.yoy)],['Số căn',a.units&&n(a.units)],['Số tòa',a.towers],['Số tầng',esc(a.floors)],['Diện tích căn',a.size&&rng(a.size)+' m²'],['Bàn giao',esc(a.handover)]])}${l.length>1?`<div class="act"><button type="button" class="btn" data-k="${k.id}">So sánh ${l.length} chung cư trong khu</button></div>`:''}</div></div>
    <div class="cols"><div><h2>Chính sách bán hàng</h2><p>${esc(a.policy)||NONE}</p><h2>Giá thuê</h2><p>${esc(a.rent)||NONE}</p>${a.note?`<h2>Ghi chú</h2><p>${esc(a.note)}</p>`:''}${srcs(a)}${autoBox(a)}</div><div>${c.length>1&&a.price?`<h2>Vị trí giá trong ${esc(k.name)}</h2><p class="note">Triệu đồng/m²</p>${bars(c.map(x=>({href:x===a?'':'#can-ho/'+x.id,name:x.name,p:x.price,on:x===a,c:x===a?'var(--acc)':''})))}`:''}${related([fold(a.name.replace(/ \(.*/,''))],a.name)}</div></div>`.replace('<div class="cols">',()=>uprofile(a.id)+'<div class="cols">');
  };

  /* ---------- Thế giới ---------- */
  const FX=D.fx,perUsd={AED:FX.aedPerUsd,SGD:FX.usdVnd/FX.sgdVnd};
  const usd=p=>p.psf?p.psf.map(v=>v*10.7639/perUsd[p.cur]):null,vusd=p=>{const t=type(p);return t?p[t].map(v=>v*1e6/FX.usdVnd):null};
  const per=p=>p.units&&p.ha?p.units/p.ha:null;
  const world=()=>{
    const b=get($('wbase').value),same=p=>p.concepts.some(c=>b.concepts.includes(c));
    const WL=W.projects.slice().sort((x,y)=>same(y)-same(x));
    const M=[['Quy mô, ha','Diện tích toàn dự án',b.ha,p=>p.ha,v=>n(v,0)],
      ['Số căn trên mỗi ha','Tổng số căn chia diện tích, cho thấy mức độ dày đặc',per(b),per,v=>n(v,0)],
      ['Cây xanh, không gian mở, %','Mỗi dự án có cách tính khác nhau',b.green,p=>p.green,v=>n(v)+'%'],
      ['Bán lẻ cho thuê, m²','Theo diện tích thương mại đã công bố',b.gla,p=>p.retail,v=>n(v)],
      ['Giá bán, USD/m²','Giữa khoảng giá '+(type(b)==='low'?'thấp tầng':'căn hộ')+' của dự án Việt Nam và giá công bố ở nước ngoài',mid(vusd(b)),p=>mid(usd(p)),v=>n(Math.round(v/10)*10)]];
    $('wcharts').innerHTML=M.map(([t,d,bv,f,fmt])=>{
      const rows=[[b.name,bv,'on'],...WL.map(p=>[p.name,f(p),same(p)?'same':''])],have=rows.filter(r=>r[1]),mx=Math.max(...have.map(r=>r[1])),miss=rows.filter(r=>!r[1]).map(r=>r[0]);
      return `<div><h3>${t}</h3><p class="note">${d}</p>${have.sort((x,y)=>y[1]-x[1]).map(r=>`<div class="hb ${r[2]}" data-tip="${esc(r[0])}: ${fmt(r[1])}"><span>${esc(r[0])}</span><div><i style="width:${r[1]/mx*100}%"></i></div><b>${fmt(r[1])}</b></div>`).join('')}${miss.length?`<p class="note">Chưa có số liệu: ${miss.map(esc).join(', ')}.</p>`:''}</div>`}).join('');
    $('wcards').innerHTML=WL.map(p=>`<article class="card" id="w-${p.id}">${pic(p.img,p.name,1)}<h3>${esc(p.name)}, ${esc(p.place)}</h3><p class="meta">${same(p)?'Cùng concept với '+esc(b.name)+': ':''}${p.concepts.map(c=>CON[c]).join(', ')}</p><p><strong>Cách làm.</strong> ${esc(p.idea)}</p><p><strong>Có thể học.</strong> ${esc(p.lesson)}</p>${p.retailNote?`<p class="note">Bán lẻ: ${esc(p.retailNote)}.</p>`:''}${srcs(p)}</article>`).join('');
  };
  $('wbase').onchange=world;
  $('fxNote').textContent=`Xanh đậm là dự án Việt Nam, xanh nhạt là dự án cùng concept, xám là các dự án còn lại. Quy đổi: 1 USD = ${n(FX.usdVnd)} đồng, 1 SGD = ${n(FX.sgdVnd)} đồng, 1 USD = 3,6725 AED. ${FX.note}.`;
  $('dataMeta').textContent=`Dữ liệu dự án cập nhật ${D.updated.split('-').reverse().join('/')}: ${PJ.length} khu đô thị và ${AP.length} chung cư trong nước, ${W.projects.length} dự án quốc tế.`;
  cmpAll();world();

  /* ---------- Tìm kiếm chung, không phân biệt dấu ---------- */
  const IX=[...PJ.map(p=>({g:'Khu đô thị',t:p.name,s:`${p.dev}, ${p.place}`,h:'#du-an/'+p.id,x:['khu đô thị',cuTxt(p.cu),p.tagline,p.kw.join(' '),p.concepts.map(c=>CON[c]).join(' '),REG[p.region],p.status].join(' ')})),
    ...AP.map(a=>({g:'Chung cư',t:a.name,s:`${a.dev}, ${a.kdt?kname(a):a.place}${a.price?', '+rng(a.price)+' tr/m²':''}`,h:'#can-ho/'+a.id,x:'chung cư căn hộ '+cuTxt(cuOf(a))+' '+(UN.items[a.id]?'mặt bằng loại căn '+UN.items[a.id].types.map(x=>UTN[x.t]+(+x.t[0]?` ${x.t[0]} phòng ngủ`:'')).join(' '):'')+' '+(a.kdt?byId[a.kdt].place+' '+byId[a.kdt].kw.join(' '):'')+' '+REG[aReg(a)]})),
    ...W.projects.map(p=>({g:'Thế giới',t:p.name,s:p.place,h:'#the-gioi',x:p.tagline,w:p.id})),
    ...items.map(i=>({g:'Tin tức',t:i.title,s:`${i.source}, ${day(i.date)}`,h:i.url,e:1,x:i.summary}))].map(o=>({...o,ft:fold(o.t),fa:fold(o.t+' '+o.s+' '+o.x)}));
  const Q=$('q'),RS=$('qres');let on=-1;
  const closeQ=()=>{RS.hidden=true;Q.setAttribute('aria-expanded','false');Q.removeAttribute('aria-activedescendant');on=-1};
  const mark=i=>{const l=[...RS.querySelectorAll('a')];if(!l.length)return;on=(i+l.length)%l.length;l.forEach((a,j)=>a.classList.toggle('on',j===on));l[on].scrollIntoView({block:'nearest'});Q.setAttribute('aria-activedescendant',l[on].id)};
  const search=()=>{
    const q=fold(Q.value.trim());if(!q)return closeQ();
    const tk=q.split(/\s+/),hit=IX.map(o=>[o,o.ft.startsWith(q)?4:o.ft.includes(q)?3:tk.every(t=>o.ft.includes(t))?2:tk.every(t=>o.fa.includes(t))?1:0]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
    let k=0;RS.innerHTML=['Khu đô thị','Chung cư','Thế giới','Tin tức'].map(g=>{const l=hit.filter(x=>x[0].g===g);return l.length?`<h4>${g} (${l.length})</h4>`+l.slice(0,6).map(([o])=>`<a role="option" id="q${k++}" href="${o.e?safeUrl(o.h):o.h}"${o.e?' target="_blank" rel="noopener"':''}${o.w?` data-w="${o.w}"`:''}>${esc(o.t)}<span>${esc(o.s)}</span></a>`).join(''):''}).join('')+
      `${hit.length?'':`<p>Chưa có “${esc(Q.value.trim())}” trong dữ liệu của trang.</p>`}<h4>Tìm bên ngoài</h4><a role="option" id="q${k}" href="${gnews(Q.value.trim())}" target="_blank" rel="noopener">Tìm “${esc(Q.value.trim())}” trên Google News</a>`;
    RS.hidden=false;Q.setAttribute('aria-expanded','true');on=-1;
  };
  Q.oninput=search;Q.onfocus=search;
  Q.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(RS.hidden)search();mark(on+(e.key==='ArrowDown'?1:on<0?0:-1))}else if(e.key==='Enter'){e.preventDefault();(RS.querySelectorAll('a')[Math.max(on,0)])?.click()}else if(e.key==='Escape')closeQ()};
  RS.onclick=e=>{const a=e.target.closest('a');if(!a)return;closeQ();Q.blur();if(a.dataset.w)setTimeout(()=>$('w-'+a.dataset.w).scrollIntoView(),50)};
  addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();Q.focus()}});

  /* ---------- Điều hướng ---------- */
  let first=true;
  const route=()=>{
    const [h,id]=location.hash.slice(1).split('/');let title='Bản đồ đô thị mới';
    if(h==='du-an'&&byId[id]){profile(byId[id]);show('ho-so','khu-do-thi');title=byId[id].name+' | '+title}
    else if(h==='can-ho'&&AP.some(a=>a.id===id)){const a=AP.find(a=>a.id===id);aprofile(a);show('ho-so','chung-cu');title=a.name+' | '+title}
    else{const v=VIEWS.includes(h)?h:VIEWS[0];show(v,v)}
    document.title=title;tip.hidden=true;if(!first)scrollTo(0,0);first=false};
  addEventListener('hashchange',route);route();
}).catch(e=>{console.error(e);$('newsMeta').textContent=$('ovLead').textContent='Không tải được dữ liệu. Nếu mở file trực tiếp trên máy, hãy chạy “python3 -m http.server” trong thư mục website rồi mở http://localhost:8000.'});
}
