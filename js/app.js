{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https?:\/\//i.test(u)?esc(u):'#';
const n=(v,d=0)=>v.toLocaleString('vi-VN',{maximumFractionDigits:d});
const CON={bien:'Biển và nước','nghi-duong':'Đảo, golf và nghỉ dưỡng',song:'Ven sông sinh thái','trung-tam':'Trung tâm thương mại mới','cong-vien':'Công viên và xanh','tich-hop':'Đô thị tích hợp, TOD'};
const STAGE={'chap-thuan':['Chấp thuận','#7a5ea8'],'khoi-cong':['Khởi công','#c4261d'],'xay-dung':['Xây dựng','#8a5a12'],'mo-ban':['Mở bán','#1b6f94'],'thi-truong':['Thị trường','#5b584a']};
const REG={Bắc:'Miền Bắc',Trung:'Miền Trung',Nam:'Miền Nam'};
// Ngưỡng phân khúc do trang tự đặt, triệu đồng/m². Chỉnh ở đây nếu cần.
const SEG={apt:[['Vừa túi tiền',0,50],['Trung cấp',50,80],['Cao cấp',80,130],['Hạng sang',130,1e9]],low:[['Vừa túi tiền',0,70],['Trung cấp',70,120],['Cao cấp',120,200],['Hạng sang',200,1e9]]};
const NONE='<span class="none">Chưa có</span>';
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const mid=p=>p?(p[0]+p[1])/2:null;
const type=p=>p.apt?'apt':p.low?'low':null;
const seg=p=>{const t=type(p);if(!t)return null;const m=mid(p[t]);return SEG[t].find(s=>m>=s[1]&&m<s[2])[0]};
const rng=(a,from)=>a?(from?'từ ':'')+(a[0]===a[1]?n(a[0],1):n(a[0],1)+'–'+n(a[1],1)):null;
const srcs=p=>`<p class="src">Nguồn: ${p.src.map(([t,u])=>`<a href="${safeUrl(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</p>`;
const opts=(o,all)=>(all?`<option value="">${all}</option>`:'')+Object.entries(o).map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('');

const VIEWS=['tin-tuc','so-sanh','the-gioi'];
const route=()=>{const h=location.hash.slice(1),v=VIEWS.includes(h)?h:VIEWS[0];
  VIEWS.forEach(x=>$('v-'+x).hidden=x!==v);
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  scrollTo(0,0)};
addEventListener('hashchange',route);route();
$('skyline').innerHTML=skyline();

const load=f=>fetch('data/'+f+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(f);return r.json()});
Promise.all(['news','projects','world'].map(load)).then(([N,D,W])=>{
  /* ---------- Cửa sổ 1 ---------- */
  let stage='';
  const items=N.items.slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
  const vn=(d,o)=>new Intl.DateTimeFormat('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',...o}).format(new Date(d));
  const dayKey=d=>vn(d,{day:'2-digit',month:'2-digit',year:'numeric'});
  $('newsMeta').textContent=`${items.length} tin về dự án từ ${new Set(items.map(i=>i.source)).size} nguồn báo. Cập nhật lần cuối ${vn(N.updated,{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'})}.`;
  $('newsRegion').innerHTML=opts(REG,'Cả nước');
  const news=()=>{
    const q=$('newsQ').value.trim().toLowerCase(),rg=$('newsRegion').value;
    const pre=items.filter(i=>(!rg||i.region===rg)&&(!q||(i.title+' '+(i.summary||'')).toLowerCase().includes(q)));
    $('stageChips').innerHTML=[['','Tất cả'],...Object.entries(STAGE).map(([k,v])=>[k,v[0]])].map(([k,t])=>`<button type="button" data-s="${k}" aria-pressed="${k===stage}">${t} ${pre.filter(i=>!k||i.stage===k).length}</button>`).join('');
    const by=new Map;pre.filter(i=>!stage||i.stage===stage).slice(0,150).forEach(i=>{const k=dayKey(i.date);by.set(k,[...(by.get(k)||[]),i])});
    $('newsList').innerHTML=[...by].map(([d,l])=>`<div class="day"><h2>${d}</h2><div>${l.map(i=>{const s=STAGE[i.stage]||STAGE['thi-truong'];return `<article class="item"><span class="tag" style="--c:${s[1]}">${s[0]}</span><div><h3><a href="${safeUrl(i.url)}" target="_blank" rel="noopener">${esc(i.title)}</a></h3>${i.summary?`<p>${esc(i.summary)}</p>`:''}<small>${esc(i.source)}${i.region?', '+REG[i.region].toLowerCase().replace('miền b','miền B').replace('miền t','miền T').replace('miền n','miền N'):''}</small></div></article>`}).join('')}</div></div>`).join('')||'<p>Không có tin nào khớp bộ lọc. Thử bỏ bớt điều kiện.</p>';
  };
  $('stageChips').onclick=e=>{const b=e.target.closest('button');if(b){stage=b.dataset.s;news();$('stageChips').querySelector(`[data-s="${stage}"]`).focus()}};
  $('newsQ').oninput=news;$('newsRegion').onchange=news;news();

  /* ---------- Cửa sổ 2 ---------- */
  const PJ=D.projects,MINE='mine';
  const FIELDS=['name','concept','region','ha','units','apt','low','gla'];
  const saved=store.get('mine',{name:'Dự án của tôi',concept:'song',region:'Nam',ha:300,units:'',apt:55,low:100,gla:30000});
  $('m-concept').innerHTML=opts(CON);
  FIELDS.forEach(f=>$('m-'+f).value=saved[f]??'');
  const num=i=>{const v=parseFloat($(i).value);return v>0?v:null};
  const mine=()=>{const a=num('m-apt'),l=num('m-low');return{id:MINE,name:$('m-name').value.trim()||'Dự án của tôi',dev:'Bạn nhập',place:REG[$('m-region').value],region:$('m-region').value,concepts:[$('m-concept').value],ha:num('m-ha'),units:num('m-units'),apt:a&&[a,a],low:l&&[l,l],gla:num('m-gla'),green:null,density:null,src:[]}};
  const get=id=>id===MINE?mine():PJ.find(p=>p.id===id);
  const names=()=>`<option value="${MINE}">Nhập dự án của tôi</option>`+PJ.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');
  $('base').innerHTML=names();$('wbase').innerHTML=names();
  $('base').value=get(store.get('base'))?store.get('base'):'global-city';
  $('wbase').value='grand-park';
  let sel=store.get('sel',['global-gate','ocean-park-2']).filter(i=>i!==MINE&&get(i));
  const gap=(a,b)=>Math.round(Math.abs(b-a)/a*100);
  const priceGap=(a,b)=>{const g=['apt','low'].filter(t=>a[t]&&b[t]).map(t=>[gap(mid(a[t]),mid(b[t])),t]);return g.length?g.sort((x,y)=>x[0]-y[0])[0]:null};
  const pickRow=(p,why)=>`<div class="pick"><div><button type="button" class="link" data-open="${p.id}">${esc(p.name)}</button><span>${why}</span></div><button type="button" class="btn" data-add="${p.id}" aria-pressed="${sel.includes(p.id)}" aria-label="So sánh ${esc(p.name)}">${sel.includes(p.id)?'Đã chọn':'So sánh'}</button></div>`;
  const options=b=>{
    const o=PJ.filter(p=>p.id!==b.id),T={apt:'căn hộ',low:'thấp tầng'};
    const same=o.filter(p=>p.concepts.some(c=>b.concepts.includes(c)));
    const price=o.map(p=>[p,priceGap(b,p)]).filter(x=>x[1]&&x[1][0]<=35).sort((x,y)=>x[1][0]-y[1][0]);
    const reg=o.filter(p=>p.region===b.region).sort((x,y)=>Math.abs((x.ha||0)-(b.ha||0))-Math.abs((y.ha||0)-(b.ha||0)));
    const gla=o.filter(p=>p.gla).sort((x,y)=>b.gla?Math.abs(x.gla-b.gla)-Math.abs(y.gla-b.gla):y.gla-x.gla);
    const col=(t,d,l)=>`<div class="opt"><h3>${t}</h3><p>${d}</p>${l.slice(0,3).join('')||'<p>Chưa có dự án phù hợp trong dữ liệu.</p>'}</div>`;
    $('options').innerHTML=
      col('Cùng concept',CON[b.concepts[0]],same.map(p=>pickRow(p,esc(p.tagline))))+
      col('Cùng phân khúc giá',type(b)?'Chênh lệch giá giữa khoảng không quá 35%':'Dự án gốc chưa có giá',price.map(([p,g])=>pickRow(p,`Giá ${T[g[1]]} ${rng(p[g[1]])} triệu/m², chênh ${g[0]}%`)))+
      col('Cùng khu vực',REG[b.region]+', ưu tiên quy mô gần nhất',reg.map(p=>pickRow(p,`${esc(p.place)}, ${n(p.ha,1)} ha`)))+
      col('Cùng quy mô cho thuê',b.gla?`Gần mức ${n(b.gla)} m²`:'Dự án gốc chưa có số liệu, xếp từ lớn xuống',gla.map(p=>pickRow(p,`${n(p.gla)} m² sàn thương mại`)));
  };
  const table=b=>{
    const l=[b,...sel.filter(i=>i!==b.id).map(get)],mx=k=>Math.max(...l.map(p=>p[k]||0));
    const bar=(k,u,d=0)=>p=>p[k]?`${n(p[k],d)} ${u}<div class="cbar" style="width:${p[k]/mx(k)*100}%"></div>`:NONE;
    const rows=[['Concept',p=>p.concepts.map(c=>CON[c]).join(', ')],['Vị trí',p=>esc(p.place)],['Tình trạng',p=>esc(p.status)||NONE],['Quy mô',bar('ha','ha',1)],
      ['Vốn đầu tư',p=>p.capital?n(p.capital)+' tỷ đồng':esc(p.capitalText)||NONE],
      ['Số căn',p=>p.units?n(p.units)+(p.unitsNote?` (${esc(p.unitsNote)})`:''):NONE],
      ['Giá căn hộ',p=>p.apt?rng(p.apt,p.aptFrom)+' triệu/m²':NONE],['Giá thấp tầng',p=>p.low?rng(p.low)+' triệu/m²':NONE],['Phân khúc',p=>seg(p)||NONE],
      ['Diện tích cho thuê',p=>bar('gla','m²')(p)+(p.glaNote?`<div class="meta">${esc(p.glaNote)}</div>`:'')],
      ['Mật độ xây dựng',p=>p.density?n(p.density,1)+'%':NONE],['Cây xanh, mặt nước',p=>p.green?'khoảng '+p.green+'%':NONE],
      ['Chiến lược bán hàng (tóm tắt, nhận định)',p=>esc(p.sales)||NONE],['Tiến độ',p=>esc(p.progress)||NONE]];
    $('cmp').innerHTML=`<table><thead><tr><th class="name">Tiêu chí</th>${l.map((p,i)=>`<th>${esc(p.name)}${i?`<br><button type="button" class="link meta" data-add="${p.id}">Bỏ khỏi bảng</button>`:'<div class="meta">Dự án gốc</div>'}</th>`).join('')}</tr></thead><tbody>${rows.map(([t,f])=>`<tr><th class="name" scope="row">${t}</th>${l.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    $('cmpHint').textContent=l.length<2?'Bấm “So sánh” ở một dự án phía trên để thêm vào bảng, tối đa 3 dự án.':'Tối đa 3 dự án bên cạnh dự án gốc. Phân khúc tính theo giá căn hộ, nếu chưa có thì theo giá thấp tầng.';
  };
  let pt='apt';
  const prices=b=>{
    $('priceType').innerHTML=[['apt','Căn hộ'],['low','Thấp tầng']].map(([k,t])=>`<button type="button" data-t="${k}" aria-pressed="${k===pt}">${t}</button>`).join('');
    const l=[...PJ,...(b.id===MINE?[b]:[])].filter(p=>p[pt]).sort((x,y)=>mid(y[pt])-mid(x[pt])),mx=Math.max(...l.map(p=>p[pt][1]));
    $('prices').innerHTML=l.map(p=>`<div class="rg${p.id===b.id?' on':''}"><span>${esc(p.name)}</span><div class="track"><i style="left:${p[pt][0]/mx*98}%;width:${(p[pt][1]-p[pt][0])/mx*98}%"></i></div><b>${rng(p[pt],pt==='apt'&&p.aptFrom)} tr/m²</b></div>`).join('');
  };
  const GLA={y:'Có số liệu',s:'Dưới 50.000 m²',l:'Từ 50.000 m²'};
  $('f-concept').innerHTML=opts(CON,'Tất cả');$('f-region').innerHTML=opts(REG,'Tất cả');$('f-gla').innerHTML=opts(GLA,'Tất cả');
  $('f-seg').innerHTML=opts(Object.fromEntries(SEG.apt.map(s=>[s[0],s[0]])),'Tất cả');
  const lib=()=>{
    const c=$('f-concept').value,s=$('f-seg').value,r=$('f-region').value,g=$('f-gla').value;
    const l=PJ.filter(p=>(!c||p.concepts.includes(c))&&(!s||seg(p)===s)&&(!r||p.region===r)&&(!g||p.gla&&(g==='y'||(g==='s')===(p.gla<50000))));
    $('lib').innerHTML=l.map(p=>`<article class="card">${scene(p.concepts[0],p.id,'Minh họa concept '+CON[p.concepts[0]].toLowerCase())}<h3><button type="button" class="link" data-open="${p.id}">${esc(p.name)}</button></h3><p>${esc(p.tagline)}</p><p class="meta">${esc(p.place)}, ${n(p.ha,1)} ha${seg(p)?', '+seg(p).toLowerCase():''}</p></article>`).join('')||'<p>Không có dự án nào khớp bộ lọc.</p>';
  };
  ['f-concept','f-seg','f-region','f-gla'].forEach(i=>$(i).onchange=lib);lib();
  const cmpAll=()=>{const b=get($('base').value);$('mine').hidden=b.id!==MINE;options(b);table(b);prices(b)};
  $('base').onchange=()=>{store.set('base',$('base').value);cmpAll()};
  $('mine').onsubmit=e=>e.preventDefault();
  $('mine').oninput=()=>{store.set('mine',Object.fromEntries(FIELDS.map(f=>[f,$('m-'+f).value])));cmpAll();world()};
  $('priceType').onclick=e=>{const b=e.target.closest('button');if(b){pt=b.dataset.t;prices(get($('base').value));$('priceType').querySelector('[aria-pressed=true]').focus()}};
  const open=id=>{const p=get(id);if(!p||id===MINE)return;
    $('dlgBody').innerHTML=`<div class="dl"><header><div><h2 id="dlgT">${esc(p.name)}</h2><p class="meta">${esc(p.dev)}, ${esc(p.place)}</p></div><button type="button" class="btn" data-close>Đóng</button></header>${scene(p.concepts[0],p.id,'Minh họa concept')}<p>${esc(p.tagline)}. ${esc(p.status)}.</p><dl class="kv"><dt>Quy mô</dt><dd>${n(p.ha,1)} ha</dd><dt>Vốn đầu tư</dt><dd>${p.capital?n(p.capital)+' tỷ đồng':esc(p.capitalText)||NONE}</dd><dt>Dân số</dt><dd>${p.population?n(p.population)+' người':NONE}</dd><dt>Giá căn hộ</dt><dd>${p.apt?rng(p.apt,p.aptFrom)+' triệu/m²':NONE}</dd><dt>Giá thấp tầng</dt><dd>${p.low?rng(p.low)+' triệu/m²':NONE}</dd><dt>Diện tích cho thuê</dt><dd>${p.gla?n(p.gla)+' m². '+esc(p.glaNote):NONE}</dd></dl><h3>Chiến lược bán hàng (tóm tắt, nhận định)</h3><p>${esc(p.sales)}</p><h3>Tiến độ</h3><p>${esc(p.progress)}</p>${p.note?`<p class="note">Lưu ý số liệu: ${esc(p.note)}</p>`:''}${srcs(p)}</div>`;
    $('dlg').showModal()};
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-add]'),o=e.target.closest('[data-open]');
    if(e.target.closest('[data-close]')||e.target===$('dlg'))$('dlg').close();
    if(o)open(o.dataset.open);
    if(a){const i=a.dataset.add;sel=sel.includes(i)?sel.filter(x=>x!==i):[...sel,i].slice(-3);store.set('sel',sel);cmpAll();document.querySelector(`#options [data-add="${i}"]`)?.focus()}
  });

  /* ---------- Cửa sổ 3 ---------- */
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
      return `<div class="wc"><h3>${t}</h3><p class="note">${d}</p>${have.sort((x,y)=>y[1]-x[1]).map(r=>`<div class="hb ${r[2]}"><span>${esc(r[0])}</span><i style="width:${r[1]/mx*100}%"></i><b>${fmt(r[1])}</b></div>`).join('')}${miss.length?`<p class="note">Chưa có số liệu: ${miss.map(esc).join(', ')}.</p>`:''}</div>`}).join('');
    $('wcards').innerHTML=WL.map(p=>`<article class="card">${scene(p.concepts[0],p.id,'Minh họa concept')}<h3>${esc(p.name)}, ${esc(p.place)}</h3><p class="meta">${same(p)?'Cùng concept với '+esc(b.name)+': ':''}${p.concepts.map(c=>CON[c]).join(', ')}</p><p><strong>Cách làm.</strong> ${esc(p.idea)}</p><p><strong>Có thể học.</strong> ${esc(p.lesson)}</p>${p.retailNote?`<p class="note">Bán lẻ: ${esc(p.retailNote)}.</p>`:''}${srcs(p)}</article>`).join('');
  };
  $('wbase').onchange=world;
  $('fxNote').textContent=`Đỏ là dự án Việt Nam, lam là dự án cùng concept. Quy đổi: 1 USD = ${n(FX.usdVnd)} đồng, 1 SGD = ${n(FX.sgdVnd)} đồng, 1 USD = 3,6725 AED. ${FX.note}.`;
  $('dataMeta').textContent=`Dữ liệu dự án cập nhật ${D.updated.split('-').reverse().join('/')}: ${PJ.length} dự án trong nước, ${W.projects.length} dự án quốc tế.`;
  cmpAll();world();
}).catch(e=>{console.error(e);$('newsList').innerHTML='<p>Không tải được dữ liệu. Nếu mở file trực tiếp trên máy, hãy chạy “python3 -m http.server” trong thư mục website rồi mở http://localhost:8000.</p>'});
}
