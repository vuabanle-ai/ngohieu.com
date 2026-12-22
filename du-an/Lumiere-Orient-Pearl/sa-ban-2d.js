// Sa bàn 2D vector Lumière Orient Pearl. hinh.json: hình từng vị trí theo nhóm tầng (tools/lumiere_hinh.py); quy-hang.json: quỹ căn (tools/auto_sync_lumiere.py).
const $=i=>document.getElementById(i),tai=u=>fetch(u,{cache:'no-cache'}).then(r=>r.json());
const [H,Q]=await Promise.all([tai('hinh.json?v=1'),tai('quy-hang.json')]);
const TOA={'L31-1':'Palma 1','L31M-1':'Palma 2'},TK=Object.keys(TOA),TT={con:'Còn hàng',check:'Check admin',ban:'Đã bán',na:'Không có trong bảng hàng'};
const MAU={'Studio':'#c9c3b8','1PN':'#b5c6a6','1PN+':'#b4cfcb','2PN':'#cfe3cf','2PN+':'#f1ede2','3PN':'#a9c4ae','3PN thang máy riêng':'#93b5a1','Duplex':'#d3bfb2','Penthouse Duplex':'#dcc9cf'};
// Hướng: chỉ ghi chỗ bảng hàng khớp la bàn trên bản vẽ chủ đầu tư (căn 01 theo phiếu chỉ căn). Còn lại chờ xác nhận.
const HG={'L31-1':['Đông Bắc',0,0,0,0,'Đông Nam – Tây Nam','Tây Nam','Tây Nam','Tây Nam','Tây Nam','Tây Nam','Tây Nam','Tây Bắc','Tây Bắc','Tây Bắc','Tây Bắc','Tây Bắc – Đông Bắc','Đông Bắc – Đông Nam','Đông Nam','Đông Nam','Đông Nam'],'L31M-1':[]};
const VIEW=(t,i)=>i<5?'Nội khu, biển hồ':i<17?(t==='L31-1'?'Thành phố':'Công viên The Foresta'):(t==='L31-1'?'Nội khu, biển hồ':'Nội khu');
const so=(x,n=1)=>x.toLocaleString('vi-VN',{maximumFractionDigits:n}),ty=(g,n=3)=>so(g/1e9,n)+' tỷ',p2=f=>String(f).padStart(2,'0');
const lay=m=>Q.available[m]?['con',Q.available[m]]:Q.check[m]?['check',Q.check[m]]:Q.sold[m]?['ban',Q.sold[m]]:['na',{}];
const CAN={};for(const t of TK)for(const g of Q.tang[t])for(const f of g.t)g.c.forEach((c,i)=>{if(c&&c[0]!=='-')CAN[`${t}-${p2(f)}-${c[0]}`]={t,f,i,ma:`${t}-${p2(f)}-${c[0]}`,c:c[0],loai:c[1],dt:c[2]}});
const CO=[...Object.keys(Q.available),...Object.keys(Q.check)];
const nho=()=>$('map').clientWidth<700;
const S={f:2,xem:'all',ma:null,toa:'',tap:null,lan:0};

// ---------- cảnh quan ----------
const rd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77),cay=(x,y,r)=>`<circle cx="${x+4}" cy="${y+5}" r="${r}" fill="#0003"/><circle cx="${x}" cy="${y}" r="${r}" fill="${['#5f8a4c','#6f9a58','#527c43'][rd()*3|0]}"/>`;
const hang=(x0,y0,x1,y1,n,r=19)=>Array.from({length:n},(_,i)=>cay(x0+(x1-x0)*i/(n-1)+rd()*10-5,y0+(y1-y0)*i/(n-1)+rd()*10-5,r+rd()*7)).join('');
const NEN=`<rect x="-3000" y="-3000" width="8000" height="8000" fill="#8b9283"/>
<path d="M-3000-70H5000V62H-3000ZM-3000 1470H5000V1610H-3000ZM-70-3000H72V5000H-70Z" fill="#4c525a"/>
<path d="M-3000-4H5000M-3000 1540H5000M1-3000V5000" stroke="#fff" stroke-width="4" stroke-dasharray="46 34" fill="none" opacity=".7"/>
<path d="M170 78H1770V1456H250Q88 1440 88 1290V160Q88 78 170 78Z" fill="#e9e1d2"/>
<path d="M1800 78H2700V1456H1800Z" fill="#7fa566"/><path d="M1850 240Q2050 180 2180 330T2480 560T2230 900T1900 1250" fill="none" stroke="#e5dcc8" stroke-width="34"/><ellipse cx="2290" cy="690" rx="180" ry="120" fill="#5fb0cf"/><circle cx="2040" cy="1100" r="90" fill="#d9a072"/><rect x="2330" y="1010" width="210" height="120" rx="8" fill="#4d87b0"/>
<path d="M620 1440V930Q620 840 700 780L990 590Q1010 580 1030 590L1320 780Q1400 840 1400 930V1440" fill="none" stroke="#c9bda8" stroke-width="74"/>
<path d="M668 1425V940Q668 865 735 820L990 655Q1010 645 1030 655L1285 820Q1352 865 1352 940V1425Z" fill="#8fb277"/>
<path d="M960 650Q1005 590 1050 650L1065 760Q1180 790 1160 890Q1130 960 1000 940Q905 1000 800 960Q735 930 755 850Q800 800 850 830Q850 720 960 700Z" fill="#49a9d2" stroke="#f4efe4" stroke-width="10"/>
<rect x="822" y="1010" width="104" height="350" rx="22" fill="#49a9d2" stroke="#f4efe4" stroke-width="10"/><path d="M1005 1010Q1080 1080 1005 1180V1340" fill="none" stroke="#49a9d2" stroke-width="34" stroke-linecap="round"/>
<g fill="#f4efe4"><circle cx="1130" cy="1020" r="44"/><circle cx="1170" cy="1300" r="62"/><rect x="1245" y="1000" width="92" height="370"/></g><path d="M1245 1018h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92m-92 22h92" stroke="#b79b76" stroke-width="7"/>
<path d="M430 110Q600 90 700 130L420 300Q330 240 430 110ZM1330 110H1690V330L1560 370L1320 230Z" fill="#8fb277"/>
${hang(120,130,120,1350,13)}${hang(220,110,820,110,7)}${hang(1200,110,1700,110,6)}${hang(690,960,690,1400,6,17)}${hang(740,830,940,700,3,17)}${hang(1330,900,1200,790,3,17)}${hang(1340,1395,960,1410,5,16)}${hang(1770,450,1770,1400,9)}${hang(430,230,640,140,4)}${hang(1430,250,1640,300,4)}${hang(300,1420,560,1400,4)}${hang(1440,1410,1720,1420,4)}
${Array.from({length:42},()=>{const x=1830+rd()*800,y=100+rd()*1330;return (x-2290)**2/44000+(y-690)**2/21000<1?'':cay(x,y,20+rd()*12)}).join('')}
<g class="ch" font-size="30"><text x="2290" y="690">Công viên The Foresta</text><text x="1010" y="880" font-size="22">Bể bơi nội khu</text></g>`;
const nhan=(x,y,t)=>`<g class="tn"><rect x="${x-105}" y="${y-25}" width="210" height="50"/><text x="${x}" y="${y+1}" font-size="27">${t}</text></g>`;
$('ve').innerHTML=`<g>${NEN}</g>${TK.map(t=>`<path d="${H.nen[t]}" fill="#0004" transform="translate(12 14)"/><path d="${H.nen[t]}" fill="#b9bcbf"/>`).join('')}<g id="gc"></g>${nhan(455,1365,'PALMA 1')}${nhan(1600,1365,'PALMA 2')}`;

// ---------- vẽ tầng ----------
const hop=ma=>!S.tap||ma===S.ma||S.tap.has(ma); // S.tap: các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
function veTang(){
  let a='',b='';
  for(const t of TK){const o=H.nhom[t].find(n=>n.t.includes(S.f)).o,g=Q.tang[t].find(n=>n.t.includes(S.f));
    o.forEach((h,i)=>{if(!h)return;const c=g.c[i];if(!c)return;
      if(c[0]==='-'){a+=`<path class="u vo" d="${h.d}" fill="#d9cfc8"/>`;b+=`<text x="${h.x}" y="${h.y-9}" font-size="15">Duplex</text><text x="${h.x}" y="${h.y+10}" font-size="13">tầng trên</text>`;return}
      const ma=`${t}-${p2(S.f)}-${c[0]}`,[st,e]=lay(ma),mo=(S.toa&&S.toa!==t)||!hop(ma)?' mo':'',trang=mo?'':st==='con'||st==='ban'?' s':'',gia=(st==='con'||st==='check')&&e.gia;
      a+=`<path class="u ${st}${mo}${ma===S.ma?' on':''}" data-m="${ma}" d="${h.d}"${st==='na'?` fill="${MAU[c[1]]}"`:''} tabindex="${st==='na'?-1:0}" role="button" aria-label="${ma}, ${c[1]}, ${TT[st]}"><title>${ma}</title></path>`;
      const r=h.r,hep=r<30,k=hep?17:22;
      b+=`<text class="${trang}${mo}" x="${h.x}" y="${h.y-(hep?8:11)}" font-size="${k}">${c[0]}</text><text class="${trang}${mo}" x="${h.x}" y="${h.y+(hep?10:13)}" font-size="${gia?(hep?14:19):(hep?12:15)}">${gia?ty(gia,hep?1:2):st==='ban'?'Đã bán':st==='check'?'Check':so(c[2])+' m²'}</text>`})}
  $('gc').innerHTML=a+b;
  const n=CO.filter(m=>CAN[m].f===S.f).length;$('tieu').innerHTML=`Tầng ${S.f}<small>${n?`${n} căn trong bảng hàng`:'Chưa có căn trong bảng hàng'}</small>`;
  document.querySelectorAll('#tg button').forEach(x=>x.classList.toggle('on',+x.dataset.f===S.f));
}
const DS=[];for(let f=29;f>1;f--)DS.push(f);
$('tg').innerHTML='<b>Tầng</b>'+DS.map(f=>{const c=Object.keys(Q.available).filter(m=>CAN[m].f===f).length,k=Object.keys(Q.check).filter(m=>CAN[m].f===f).length;return`<button type="button" data-f="${f}" aria-label="Tầng ${f}, ${c+k} căn">${f}${c+k?`<i${c?'':' class="c"'}>${c+k}</i>`:''}</button>`}).join('');
$('tg').onclick=e=>{const b=e.target.closest('button');if(b){S.f=+b.dataset.f;S.ma=null;$('card').hidden=true;veTang()}};

// ---------- kéo, phóng ----------
const KH={all:[150,205,1790,1400],'L31-1':[225,215,900,1400],'L31M-1':[1095,215,1800,1400]},V={x:0,y:0,k:1};
const ap=()=>{const w=$('map').clientWidth,h=$('map').clientHeight;$('ve').setAttribute('viewBox',`${V.x} ${V.y} ${w/V.k} ${h/V.k}`)};
function vua(x){S.xem=x;const w=$('map').clientWidth,h=$('map').clientHeight,[a,b,c,d]=KH[x],L=nho()?64:78,T=nho()?50:8,B=nho()?60:62;
  V.k=Math.min((w-L-8)/(c-a),(h-T-B)/(d-b));V.x=(a+c)/2-(L+(w-L)/2)/V.k;V.y=(b+d)/2-(T+(h-T-B)/2)/V.k;ap();
  document.querySelectorAll('#ct [data-x]').forEach(y=>y.classList.toggle('on',y.dataset.x===x))}
const zoom=(f,cx,cy)=>{const k=Math.min(7,Math.max(.22,V.k*f));V.x+=cx/V.k-cx/k;V.y+=cy/V.k-cy/k;V.k=k;ap()};
const tro=new Map;let di=0,nhan0=null;const M=$('map'),vt=e=>{const r=M.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
$('ve').addEventListener('pointerdown',e=>{tro.set(e.pointerId,vt(e));if(tro.size===1){di=0;nhan0=e.target.closest('[data-m]')}else di=99});
addEventListener('pointermove',e=>{const c=tro.get(e.pointerId);if(!c)return;const m=vt(e);
  if(tro.size===1){di+=Math.hypot(m[0]-c[0],m[1]-c[1]);if(di>6){V.x-=(m[0]-c[0])/V.k;V.y-=(m[1]-c[1])/V.k;ap()}}
  else{const o=[...tro].find(([i])=>i!==e.pointerId)[1],a=Math.hypot(c[0]-o[0],c[1]-o[1]),b=Math.hypot(m[0]-o[0],m[1]-o[1]);V.x-=(m[0]-c[0])/2/V.k;V.y-=(m[1]-c[1])/2/V.k;if(a>5)zoom(b/a,(m[0]+o[0])/2,(m[1]+o[1])/2)}
  tro.set(e.pointerId,m)});
const tha=e=>{if(!tro.delete(e.pointerId))return;if(e.type==='pointerup'&&di<=6&&nhan0&&!tro.size)chon(nhan0.dataset.m)};addEventListener('pointerup',tha);addEventListener('pointercancel',tha);
M.addEventListener('wheel',e=>{if(e.target.closest('#tg'))return;e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),...vt(e))},{passive:false});
$('ve').addEventListener('keydown',e=>{const u=e.target.closest('[data-m]');if(u&&(e.key==='Enter'||e.key===' ')){e.preventDefault();chon(u.dataset.m)}});
$('ct').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x)vua(b.dataset.x);else zoom(+b.dataset.z,M.clientWidth/2,M.clientHeight/2)};
new ResizeObserver(()=>vua(S.xem)).observe(M);

// ---------- thẻ căn ----------
function chon(ma,dua){const u=CAN[ma];if(!u)return;const[st,e]=lay(ma);S.f=u.f;S.ma=ma;if(S.toa&&S.toa!==u.t)S.toa='';veTang();if(dua&&nho())vua(u.t);
  const d=[],g=st==='ban'||st==='na'?{}:e;if(g.gia)d.push(['Giá gồm VAT, KPBT',ty(g.gia),'big']);
  if(g.vay)d.push(['Giá theo gói vay',ty(g.vay),'big']);if(g.tts)d.push(['Giá thanh toán sớm',ty(g.tts),'big']);
  d.push(['Loại căn',u.loai],['Thông thủy',so(u.dt)+' m²'],['Tòa',TOA[u.t]],['Tầng',u.f]);
  if(g.gia)d.push(['Đơn giá thông thủy',so(g.gia/u.dt/1e6)+' triệu/m²']);
  d.push(['Hướng',HG[u.t][u.i]||'Chờ xác nhận'],['Tầm nhìn',VIEW(u.t,u.i)]);
  const cau=st==='con'?`Giá theo bảng hàng ngày ${Q.updated}. Cần kiểm tra lại căn trước khi đặt cọc.`:st==='check'?(g.gia?'Căn này cần admin xác nhận lại mã căn và giá trước khi báo khách.':'Giá tạm tính theo chính sách tháng 10/2025. Cần admin xác nhận căn còn hay không.'):st==='ban'?'Căn này đã bán.':'Căn này không có trong bảng hàng hiện tại.';
  $('card').innerHTML=`<b class="m">${ma}</b><span class="tag ${st}">${TT[st]}</span><dl>${d.map(x=>`<div><dt>${x[0]}</dt><dd class="${x[2]||''}">${x[1]}</dd></div>`).join('')}</dl><p class="mut">${cau}</p><p><a class="nut" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi căn này qua Zalo</a></p>`;
  $('card').hidden=false}
$('f').onsubmit=e=>{e.preventDefault();const t=$('q').value.toUpperCase().replace(/[^0-9A-Z]/g,''),k=m=>m.replace(/-/g,'');if(!t)return;
  const d=Object.keys(CAN),m=d.find(x=>k(x)===t)||CO.find(x=>k(x).endsWith(t))||d.find(x=>k(x).endsWith(t));$('q').setCustomValidity('');
  if(m){$('q').blur();chon(m,1)}else{$('q').setCustomValidity('Không tìm thấy mã căn. Ví dụ: L31-1-07-02');$('q').reportValidity();setTimeout(()=>$('q').setCustomValidity(''),2500)}};

// ---------- danh sách ----------
const LO=['Studio','1PN+','2PN+','3PN'];
$('loc').innerHTML=[['toa','','Cả hai tòa'],['toa','L31-1','Palma 1'],['toa','L31M-1','Palma 2'],['loai','','Mọi loại'],...LO.map(l=>['loai',l,l])].map(([k,v,t])=>`<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('');
function veDs(){document.querySelectorAll('#loc button').forEach(b=>{const{k,v}=b.dataset,l=LC.tt.loai,on=k==='toa'?S.toa===v:v?l.includes(v):!l.length;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const d=CO.filter(m=>(!S.toa||CAN[m].t===S.toa)&&(!S.tap||S.tap.has(m))).map(m=>[m,lay(m)]).sort((a,b)=>(a[1][1].gia||a[1][1].vay)-(b[1][1].gia||b[1][1].vay));
  $('kq').textContent=!CO.length?'Hiện chưa có bảng hàng mới. Anh chị nhắn Zalo để hỏi căn còn bán.':`${d.filter(x=>x[1][0]==='con').length} căn còn hàng, ${d.filter(x=>x[1][0]==='check').length} căn cần check admin. Giá gồm VAT và KPBT, theo bảng hàng ngày ${Q.updated}.`;
  $('quy').innerHTML='<thead><tr><th>Mã căn</th><th>Tòa</th><th class="r">Tầng</th><th>Loại</th><th class="r">Thông thủy</th><th class="r">Giá</th></tr></thead><tbody>'+d.map(([m,[st,e]])=>`<tr><td><button type="button" data-m="${m}">${m}</button>${st==='check'?'<span class="c">Check admin</span>':''}</td><td>${TOA[CAN[m].t]}</td><td class="r">${CAN[m].f}</td><td>${CAN[m].loai}</td><td class="r">${so(CAN[m].dt)} m²</td><td class="r"><b>${e.gia?ty(e.gia):'Hỏi admin'}</b></td></tr>`).join('')+'</tbody>'}
$('loc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{k,v}=b.dataset;if(k==='loai')return LC.dat({loai:v?[v]:[]});S.toa=v;LC.capNhat();veDs();veTang()};
$('quy').onclick=e=>{const b=e.target.closest('button');if(b)chon(b.dataset.m,1)};
const LC=LocCan.tao({khung:$('map'),can:()=>LocCan.tuQuy(Q,m=>CAN[m]?{loai:CAN[m].loai.replace('Penthouse ',''),dt:CAN[m].dt,tang:CAN[m].f,huong:''}:{}).filter(u=>CAN[u.ma]&&(!S.toa||CAN[u.ma].t===S.toa)),chon:m=>chon(m,1),loc:t=>{S.tap=t;S.lan++;veTang();veDs()}});
S.xem=nho()?'L31M-1':'all';vua(S.xem);veTang();veDs();
const m0=decodeURIComponent(location.hash.slice(1));if(CAN[m0])chon(m0,1);
