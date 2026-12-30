// Sa bàn 2D Lumière Essence Peak cho máy không có WebGL: mặt bằng tầng của chủ đầu tư trên nền mặt bằng tổng thể, nhãn căn nằm ngoài mép tòa (assets/nhan-ngoai.js).
import '/assets/nhan-ngoai.js?v=14';
const $=i=>document.getElementById(i),tai=u=>fetch(u,{cache:'no-cache'}).then(r=>r.json());
const [H,Q]=await Promise.all([tai('hinh-3d.json?v=1'),tai('quy-hang.json')]);
const TOA={Y2:'Peak I',Y3:'Peak II'},TK=Object.keys(TOA),TT={con:'Còn hàng',check:'Check admin',ban:'Đã bán',na:'Không có trong bảng hàng'};
// Hướng và tầm nhìn lấy thẳng từ bảng hàng
const HUONG={'ĐB':'Đông Bắc','ĐN':'Đông Nam','TB':'Tây Bắc','TN':'Tây Nam'},huong=h=>(h||'').split('-').map(x=>HUONG[x]||x).join(' – '),nhinRa=v=>{v=(v||'').replace(/^VIEW /,'').toLowerCase().replace('sông hồng','sông Hồng').replace('sông khu','sông, khu');return v&&v[0].toUpperCase()+v.slice(1)};
const so=(x,n=1)=>x.toLocaleString('vi-VN',{maximumFractionDigits:n}),ty=(g,n=3)=>so(g/1e9,n)+' tỷ',p2=f=>String(f).padStart(2,'0');
const lay=m=>Q.available[m]?['con',Q.available[m]]:Q.check[m]?['check',Q.check[m]]:Q.sold[m]?['ban',Q.sold[m]]:['na',{}];
// căn trong hinh-3d.json xếp theo vị trí, ghép với bảng hàng theo mã căn của từng nhóm tầng
const CAN={},O={};for(const t of TK){O[t]={};for(const g of Q.tang[t]){const B=Object.fromEntries(g.c.map(c=>[c[0],c]));for(const f of g.t){const n=H.toa[t].nhom.find(x=>x.t.includes(f));if(!n)continue;O[t][f]=n.o.map((o,i)=>{const c=B[o.c];if(!c)return o.c==='-'?['-','Duplex']:null;const ma=`${t}-${p2(f)}-${c[0]}`;CAN[ma]={t,f,i,ma,c:c[0],loai:c[1],dt:c[3],hg:huong(c[4]),vw:nhinRa(c[5])};return c})}}}
const CO=[...Object.keys(Q.available),...Object.keys(Q.check)].filter(m=>CAN[m]);
const nho=()=>$('map').clientWidth<700;
const S={f:7,xem:'all',ma:null,toa:'',tap:null,lan:0};

// ---------- vẽ (1 đơn vị svg = 0,1 m) ----------
const u10=p=>p.map(a=>[a[0]*10,a[1]*10]),d10=p=>'M'+u10(p).map(a=>a.map(x=>x.toFixed(1)).join(' ')).join('L')+'Z',MC={con:'#16874a',check:'#f2b705',ban:'#8f9499'};
const [x0,z0,x1,z1]=H.nen.map(v=>v*10);
$('ve').innerHTML=`<rect x="-9000" y="-9000" width="18000" height="18000" fill="#8b9283"/><image href="nen.webp?v=1" x="${x0}" y="${z0}" width="${x1-x0}" height="${z1-z0}" preserveAspectRatio="none"/><g id="gc"></g>`;
const hop=ma=>!S.tap||ma===S.ma||S.tap.has(ma); // S.tap: các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
const NN=NhanNgoai.tao($('map'),{chon:m=>chon(m),xa:30,le:1});
function veTang(){let a='';const ds=[];
  for(const t of TK){const T=H.toa[t],N=T.nhom.find(n=>n.t.includes(S.f));a+=`<path d="${d10(T.bao)}" fill="#f4f2ec" stroke="#1d2023" stroke-width="3"/>`;if(!N)continue;
    const[p,q,,r]=u10(T.khung);a+=`<image href="mb/${N.mb}.webp?v=1" x="${p[0]}" y="${p[1]}" width="${q[0]-p[0]}" height="${r[1]-p[1]}" preserveAspectRatio="none"/>`;const D=[];
    N.o.forEach((o,i)=>{const c=O[t][S.f][i];if(!c||c[0]==='-')return;const ma=`${t}-${p2(S.f)}-${c[0]}`,[st,e]=lay(ma),mo=(S.toa&&S.toa!==t)||!hop(ma);
      a+=`<path class="u${ma===S.ma?' on':''}" data-m="${ma}" d="${d10(o.p)}" style="fill:${MC[st]||'#fff'};fill-opacity:${mo||st==='na'?0:.22};stroke:${ma===S.ma?'#e31b23':'#22262a'};stroke-width:${ma===S.ma?7:2}" tabindex="${st==='na'?-1:0}" role="button" aria-label="${ma}, ${c[1]}, ${TT[st]}"><title>${ma}</title></path>`;
      D.push({ma,ten:ma,phu:so(c[3])+' m²'+(st==='na'?'':'</i><i>'+(st==='ban'?'Đã bán':e.gia||e.vay?ty(e.gia||e.vay,2):st==='con'?'Hỏi giá':'Check admin')),tt:ma===S.ma?st+' on':mo||st==='na'?'':st,uu:st==='na'?3:1,p:u10(o.p)})});ds.push(D)}
  $('gc').innerHTML=a;NN.dat([S.f,S.toa,S.lan,S.ma].join(),ds);ap();
  const n=CO.filter(m=>CAN[m].f===S.f).length;$('tieu').innerHTML=`Tầng ${S.f}<small>${n?`${n} căn trong bảng hàng`:'Chưa có căn trong bảng hàng'}</small>`;
  document.querySelectorAll('#tg button').forEach(x=>x.classList.toggle('on',+x.dataset.f===S.f));
}
const DS=[];for(let f=43;f>1;f--)if(f!==13)DS.push(f);
$('tg').innerHTML='<b>Tầng</b>'+DS.map(f=>{const c=Object.keys(Q.available).filter(m=>CAN[m]?.f===f).length,k=Object.keys(Q.check).filter(m=>CAN[m]?.f===f).length;return`<button type="button" data-f="${f}" aria-label="Tầng ${f}, ${c+k} căn">${f}${c+k?`<i${c?'':' class="c"'}>${c+k}</i>`:''}</button>`}).join('');
$('tg').onclick=e=>{const b=e.target.closest('button');if(b){S.f=+b.dataset.f;S.ma=null;$('card').hidden=true;veTang()}};

// ---------- kéo, phóng ----------
const KH={all:[-1010,-420,1010,460],Y2:[-990,-330,-150,400],Y3:[150,-330,1000,420]},V={x:0,y:0,k:1};
const ap=()=>{const w=$('map').clientWidth,h=$('map').clientHeight;$('ve').setAttribute('viewBox',`${V.x} ${V.y} ${w/V.k} ${h/V.k}`);NN.xep(p=>[(p[0]-V.x)*V.k,(p[1]-V.y)*V.k])};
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
 const d=[],g=st==='ban'||st==='na'?{}:e;if(g.gia)d.push([g.gc?'Giá trên bảng hàng':'Giá gồm VAT, KPBT',ty(g.gia),'big']);else if(g.vay)d.push(['Giá theo gói vay',ty(g.vay),'big']);
 d.push(['Loại căn',u.loai],['Thông thủy',so(u.dt)+' m²'],['Tòa',`${TOA[u.t]} (${u.t})`],['Tầng',u.f]);if(g.gia)d.push(['Đơn giá thông thủy',so(g.gia/u.dt/1e6)+' triệu/m²']);d.push(['Hướng',u.hg],['Tầm nhìn',u.vw]);
 if(g.vay&&g.gia)d.push(['Vay hỗ trợ lãi suất',ty(g.vay)]);if(g.tttd)d.push(['Thanh toán theo tiến độ',ty(g.tttd)]);if(g.tts)d.push(['Thanh toán sớm',ty(g.tts)]);
 const csg=g.vay||g.tttd||g.tts?` Giá theo từng phương án thanh toán tính theo chính sách ${g.cs?'tháng '+g.cs.replace(/^0/,''):'đại lý đang dùng'}, có thể đã thay đổi.`:'';
 const cau=st==='con'?(g.gia||g.vay?`${g.gc?'Bảng hàng không ghi rõ giá đã gồm VAT hay chưa. ':''}Giá theo bảng hàng cập nhật ${Q.updated}. Cần kiểm tra lại căn trước khi đặt cọc.`:`Căn còn trong bảng hàng cập nhật ${Q.updated} nhưng chưa ghi giá. Hỏi qua Zalo để nhận giá.`)+csg:st==='check'?'Căn này chưa có bảng hàng mới nào xác nhận còn, cần kiểm tra lại tình trạng và giá trước khi báo khách.'+csg:st==='ban'?'Căn này không còn trong bảng hàng.':'Căn này không có trong bảng hàng hiện tại.';
  $('card').innerHTML=`<b class="m">${ma}</b><span class="tag ${st}">${TT[st]}</span><dl>${d.map(x=>`<div><dt>${x[0]}</dt><dd class="${x[2]||''}">${x[1]}</dd></div>`).join('')}</dl><p class="mut">${cau}</p><p><a class="nut" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi căn này qua Zalo</a></p>`;
  $('card').hidden=false}
$('f').onsubmit=e=>{e.preventDefault();const t=$('q').value.toUpperCase().replace(/[^0-9A-Z]/g,''),k=m=>m.replace(/-/g,'');if(!t)return;
  const d=Object.keys(CAN),m=d.find(x=>k(x)===t)||CO.find(x=>k(x).endsWith(t))||d.find(x=>k(x).endsWith(t));$('q').setCustomValidity('');
  if(m){$('q').blur();chon(m,1)}else{$('q').setCustomValidity('Không tìm thấy mã căn. Ví dụ: Y2-07-01');$('q').reportValidity();setTimeout(()=>$('q').setCustomValidity(''),2500)}};

// ---------- danh sách ----------
const LO=['Studio','1PN','1PN+','2PN','2PN+','3PN','4PN','Duplex'].filter(l=>CO.some(m=>CAN[m].loai.replace(' thang máy riêng','').replace('Penthouse ','')===l));
$('loc').innerHTML=[['toa','','Cả hai tòa'],['toa','Y2','Peak I'],['toa','Y3','Peak II'],['loai','','Mọi loại'],...LO.map(l=>['loai',l,l])].map(([k,v,t])=>`<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('');
function veDs(){document.querySelectorAll('#loc button').forEach(b=>{const{k,v}=b.dataset,l=LC.tt.loai,on=k==='toa'?S.toa===v:v?l.includes(v):!l.length;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 const d=CO.filter(m=>(!S.toa||CAN[m].t===S.toa)&&(!S.tap||S.tap.has(m))).map(m=>[m,lay(m)]).sort((a,b)=>(a[1][1].gia||a[1][1].vay||1e15)-(b[1][1].gia||b[1][1].vay||1e15));
 $('kq').textContent=`${d.filter(x=>x[1][0]==='con').length} căn còn hàng, ${d.filter(x=>x[1][0]==='check').length} căn cần check admin. Giá gồm VAT và KPBT, theo bảng hàng cập nhật ${Q.updated}. Căn chưa ghi giá thì hỏi qua Zalo.`;
 const gon=d.length>24&&!S.het;$('them').hidden=!gon;$('them').textContent=`Xem tất cả ${d.length} căn`;$('quy').innerHTML='<thead><tr><th>Mã căn</th><th>Tòa</th><th class="r">Tầng</th><th>Loại</th><th class="r">Thông thủy</th><th class="r">Giá</th></tr></thead><tbody>'+(gon?d.slice(0,20):d).map(([m,[st,e]])=>`<tr><td><button type="button" data-m="${m}">${m}</button>${st==='check'?'<span class="c">Check admin</span>':''}</td><td>${TOA[CAN[m].t]}</td><td class="r">${CAN[m].f}</td><td>${CAN[m].loai}</td><td class="r">${so(CAN[m].dt)} m²</td><td class="r"><b>${e.gia||e.vay?ty(e.gia||e.vay):'Hỏi giá'}</b></td></tr>`).join('')+'</tbody>'}
$('them').onclick=()=>{S.het=true;veDs()};
$('them').onclick=()=>{S.het=true;veDs()};
$('loc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{k,v}=b.dataset;if(k==='loai')return LC.dat({loai:v?[v]:[]});S.toa=v;LC.capNhat();veDs();veTang()};
$('quy').onclick=e=>{const b=e.target.closest('button');if(b)chon(b.dataset.m,1)};
const LC=LocCan.tao({khung:$('map'),can:()=>LocCan.tuQuy(Q,m=>CAN[m]?{loai:CAN[m].loai.replace('Penthouse ',''),dt:CAN[m].dt,tang:CAN[m].f,huong:CAN[m].hg}:{}).filter(u=>CAN[u.ma]&&(!S.toa||CAN[u.ma].t===S.toa)),chon:m=>chon(m,1),loc:t=>{S.tap=t;S.lan++;veTang();veDs()}});
S.xem=nho()?'Y2':'all';vua(S.xem);veTang();veDs();
const m0=decodeURIComponent(location.hash.slice(1));if(CAN[m0])chon(m0,1);
