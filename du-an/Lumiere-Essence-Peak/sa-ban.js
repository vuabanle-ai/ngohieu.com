// Sa bàn 3D Lumière Essence Peak, đặt trên mặt bằng tổng thể của chủ đầu tư. Máy không có WebGL thì chạy bản 2D (sa-ban-2d.js).
// hinh-3d.json (tools/essence_peak_hinh.py): đơn vị mét, gốc ở giữa lô, trục x sang phải, z xuống dưới theo mặt bằng tổng thể (Bắc lệch 45 độ về bên trái). mb/*.webp: mặt bằng tầng của chủ đầu tư.
import * as T from 'three';
import '/assets/nhan-ngoai.js?v=7';
import { taoKhu } from './khu.js?v=2';
import { taoQuanh } from '/du-an/Vinhomes-Global-Gate-Co-Loa/quanh/quanh.js?v=4';
const $=i=>document.getElementById(i),tai=(u,o)=>fetch(u,o).then(r=>r.json());
let R=null;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){}
if(R)await chay();else await import('./sa-ban-2d.js?v=6');
async function chay(){
const [H,Q]=await Promise.all([tai('hinh-3d.json?v=1'),tai('quy-hang.json',{cache:'no-cache'})]);
const map=$('map');$('ve').remove();R.domElement.setAttribute('role','img');R.domElement.setAttribute('aria-label','Sa bàn 3D hai tòa Peak I và Peak II của Lumière Essence Peak');map.prepend(R.domElement);map.classList.add('b3');
const TOA={Y2:'Peak I',Y3:'Peak II'},TK=Object.keys(TOA),TT={con:'Còn hàng',check:'Check admin',ban:'Đã bán',na:'Không có trong bảng hàng'},MC={con:'#16874a',check:'#f2b705',ban:'#8f9499'};
// Hướng và tầm nhìn lấy thẳng từ bảng hàng
const HUONG={'ĐB':'Đông Bắc','ĐN':'Đông Nam','TB':'Tây Bắc','TN':'Tây Nam'},huong=h=>(h||'').split('-').map(x=>HUONG[x]||x).join(' – '),nhinRa=v=>{v=(v||'').replace(/^VIEW /,'').toLowerCase().replace('sông hồng','sông Hồng').replace('sông khu','sông, khu');return v&&v[0].toUpperCase()+v.slice(1)};
const so=(x,n=1)=>x.toLocaleString('vi-VN',{maximumFractionDigits:n}),ty=(g,n=3)=>so(g/1e9,n)+' tỷ',p2=f=>String(f).padStart(2,'0');
const lay=m=>Q.available[m]?['con',Q.available[m]]:Q.check[m]?['check',Q.check[m]]:Q.sold[m]?['ban',Q.sold[m]]:['na',{}];
// căn trong hinh-3d.json xếp theo vị trí, ghép với bảng hàng theo mã căn của từng nhóm tầng
const CAN={},O={};for(const t of TK){O[t]={};for(const g of Q.tang[t]){const B=Object.fromEntries(g.c.map(c=>[c[0],c]));for(const f of g.t){const n=H.toa[t].nhom.find(x=>x.t.includes(f));if(!n)continue;O[t][f]=n.o.map((o,i)=>{const c=B[o.c];if(!c)return o.c==='-'?['-','Duplex']:null;const ma=`${t}-${p2(f)}-${c[0]}`;CAN[ma]={t,f,i,ma,c:c[0],loai:c[1],dt:c[3],hg:huong(c[4]),vw:nhinRa(c[5])};return c})}}}
const CO=[...Object.keys(Q.available),...Object.keys(Q.check)].filter(m=>CAN[m]),nhom=(t,f)=>H.toa[t].nhom.find(n=>n.t.includes(f)),maO=(t,f,i)=>{const c=O[t][f]&&O[t][f][i];return c&&c[0]!=='-'?`${t}-${p2(f)}-${c[0]}`:null};
const nho=()=>map.clientWidth<700,S={f:null,xem:'all',ma:null,toa:'',tap:null,lan:0,d2:false};
const hop=ma=>!S.tap||ma===S.ma||S.tap.has(ma); // S.tap: các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
const hopL=m=>!S.tap||S.tap.has(m);

// ---------- cảnh ----------
const H1=6.2,HT=3.3,F0=2,F1=43,FM=46,yS=f=>H1+(f-F0)*HT,DINH=yS(FM);
const dtoi=matchMedia('(pointer:coarse)').matches;let net=Math.min(devicePixelRatio,2);R.setPixelRatio(net);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.localClippingEnabled=true;
const sc=new T.Scene,TR='#cfe0ea';sc.background=new T.Color(TR);sc.fog=new T.Fog(TR,900,3200);const cam=new T.PerspectiveCamera(34,1,3,9000);
sc.add(new T.HemisphereLight('#ffffff','#c9c3b2',1.75));const sun=new T.DirectionalLight('#fff0d8',2.5);sun.position.set(-210,330,190);sun.castShadow=true;
sun.shadow.mapSize.set(dtoi?2048:4096,dtoi?2048:4096);Object.assign(sun.shadow.camera,{left:-190,right:190,top:190,bottom:-170,near:20,far:900});sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;sc.add(sun,sun.target);sun.target.position.set(0,30,0);
const AN=R.capabilities.getMaxAnisotropy(),LD=new T.TextureLoader,anh=u=>{const t=LD.load(u,()=>ve());t.colorSpace=T.SRGBColorSpace;t.anisotropy=AN;return t};
const tam=(q,u,o,mo=1)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[p[0],0,p[1]]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:anh(u),side:T.DoubleSide,transparent:true,opacity:mo,depthWrite:false}));m.renderOrder=o;sc.add(m);return m};
const[nx0,nz0,nx1,nz1]=H.nen,qua=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],phang=(c,q,o)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[p[0],0,p[1]]),3));g.setIndex([0,3,2,0,2,1]);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,depthWrite:false}));m.renderOrder=o;sc.add(m)};
{const g=new T.Mesh(new T.CircleGeometry(28000,64),new T.MeshBasicMaterial({color:'#7d8a70',depthWrite:false}));g.rotation.x=-Math.PI/2;g.position.y=-1.2;g.renderOrder=-40;sc.add(g)}
// tổng mặt bằng dự án: chỉ lấy lô và nửa các đường quanh lô, mép mờ dần để liền vào bản đồ toàn khu Cổ Loa
{const k=H.kt,X=a=>(a-1700)/k,a0=430,a1=2960,u0=a0/3426,u1=a1/3426,g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([[X(a0),nz0],[X(a1),nz0],[X(a1),nz1],[X(a0),nz1]].flatMap(p=>[p[0],0,p[1]]),3));g.setAttribute('uv',new T.Float32BufferAttribute([u0,1,u1,1,u1,0,u0,0],2));g.setIndex([0,3,2,0,2,1]);
 const c=document.createElement('canvas');c.width=512;c.height=232;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,232);x.filter='blur(6px)';x.fillStyle='#fff';x.fillRect(14,14,484,204);const am=new T.CanvasTexture(c);am.repeat.set(1/(u1-u0),1);am.offset.set(-u0/(u1-u0),0);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:anh('nen.webp?v=1'),alphaMap:am,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));m.renderOrder=-7;sc.add(m)}
const KHU=taoKhu({scene:sc,cam,r:R,can:()=>ve(),H:()=>map.clientHeight});
// các tòa chung cư, khách sạn, văn phòng quanh dự án: khối 3D có nhãn, bấm vào hiện tên và lối mở sa bàn của tòa đó
let QT=null;const NQ=[];taoQuanh({scene:sc,r:R,can:()=>ve(),ve:KHU.ve,nang:sun.position,bo:['ep']}).then(q=>{QT=q;for(const d of Object.values(q.da)){const b=document.createElement('button');b.type='button';b.className='lb qn';b.textContent=d.ten;b.onclick=()=>moQ(d);map.append(b);NQ.push({b,d,p:[d.x,d.h+20,d.z]});for(const t of d.toa){const e=document.createElement('span');e.className='lb qt';e.textContent=t.ten;map.append(e);NQ.push({b:e,d,t,p:[t.x,t.y,t.z]})}}ve()}).catch(e=>console.warn('các tòa quanh dự án',e));
const theQ=document.createElement('div');theQ.id='tq';theQ.hidden=true;map.append(theQ);theQ.onclick=e=>{if(e.target.closest('button'))theQ.hidden=true};
function moQ(d){theQ.innerHTML=`<b>${d.ten}</b><p>${d.mo}</p>${d.url?`<a class="nut" href="${d.url}">Mở sa bàn</a>`:''}<button type="button" aria-label="Đóng">×</button>`;theQ.hidden=false;const m=nho();den(d.x,d.z,S.d2?0:70,vuaK(m?230:330,m?300:270),d.ma==='ks'&&!S.d2?-1.15:oc.az,S.d2?.0001:Math.min(1.2,Math.max(.95,oc.ph)))}
{const b=new T.Mesh(new T.PlaneGeometry(420,330),new T.ShadowMaterial({opacity:.3,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.set(0,.02,0);b.receiveShadow=true;b.renderOrder=-5;sc.add(b)}

// ---------- dựng khối ----------
const dt=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
const chieu=p=>dt(p)>0?p:p.slice().reverse(); // đi theo chiều để pháp tuyến ngoài = (dz,-dx)
function no(p,d){const n=p.length;return p.map((a,i)=>{const z=p[(i+n-1)%n],b=p[(i+1)%n],u=dv(z,a),v=dv(a,b),k=Math.max(.35,1+u[0]*v[0]+u[1]*v[1]);return[a[0]+d*(u[1]+v[1])/k,a[1]-d*(u[0]+v[0])/k]})}
const dv=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]};
class Khoi{constructor(){this.p=[];this.n=[];this.u=[]}
 tuong(p,y0,y1,su=1,v0=0,v1=1){let s=0;const n=p.length;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.02)continue;const[x,z]=dv(a,b),N=[z,0,-x];
  for(const[q,y,t,v]of[[a,y0,s,v0],[b,y1,s+L,v1],[b,y0,s+L,v0],[a,y0,s,v0],[a,y1,s,v1],[b,y1,s+L,v1]]){this.p.push(q[0],y,q[1]);this.n.push(...N);this.u.push(t/su,v)}s+=L}return this}
 mat(p,y,len=1){const v=p.map(a=>new T.Vector2(a[0],a[1]));for(const t of T.ShapeUtils.triangulateShape(v,[]))for(const i of len>0?[t[0],t[2],t[1]]:t){this.p.push(v[i].x,y,v[i].y);this.n.push(0,len,0);this.u.push(0,0)}return this}
 hinh(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));return g}}
const ve2=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=AN;return t};
// mặt đứng: 4 nhịp x 4 tầng, tấm ốp xám đậm, kính, lan can, chỉ đồng
const MD=ve2(1024,1024,(x,w,h)=>{const c=w/4,r=h/4;x.fillStyle='#4a4e54';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=i*c,Y=j*r,b=(i+j)%2;
 const g=x.createLinearGradient(0,Y,0,Y+r);g.addColorStop(0,'#8fa9b8');g.addColorStop(.45,'#5d7786');g.addColorStop(1,'#3d525f');
 if(i%2){x.fillStyle='#2b3036';x.fillRect(X+14,Y+18,c-28,r-30);x.fillStyle=g;x.fillRect(X+26,Y+30,c-52,r-78);x.fillStyle=(i*7+j*5)%4?'#e9c88a':'#f6dfae';x.globalAlpha=(i+j*3)%3?.16:.5;x.fillRect(X+26,Y+30,c-52,r-78);x.globalAlpha=1;x.fillStyle='#9db3bf';x.globalAlpha=.75;x.fillRect(X+10,Y+r-92,c-20,66);x.globalAlpha=1;x.fillStyle='#c9a36a';x.fillRect(X+8,Y+r-98,c-16,7);x.fillStyle='#22262b';x.fillRect(X+c/2-3,Y+30,6,r-120)}
 else{x.fillStyle=g;x.fillRect(X+(b?30:44),Y+30,c-(b?60:88),r-62);x.fillStyle='#dfeaf0';x.globalAlpha=.22;x.beginPath();x.moveTo(X+60,Y+30);x.lineTo(X+120,Y+30);x.lineTo(X+70,Y+r-32);x.lineTo(X+44,Y+r-32);x.fill();x.globalAlpha=1;x.fillStyle='#2a2f34';x.fillRect(X+c/2-4,Y+30,8,r-62);x.fillRect(X+30,Y+r*.62,c-60,6)}
 x.fillStyle='#6a6e74';x.fillRect(X,Y+r-14,c,14)}
 x.fillStyle='#b98d52';for(const i of[0,2])x.fillRect(i*c-5+(i?0:5),0,9,h)});
const KINH=ve2(256,256,(x,w,h)=>{x.fillStyle='#6b5138';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f5d9a0');g.addColorStop(.5,'#a5b7bf');g.addColorStop(1,'#5f7480');x.fillStyle=g;x.fillRect(14,26,w-28,h-40);x.fillStyle='#4b3a28';x.fillRect(w/2-4,26,8,h-40)});
const DONG=new T.Color('#c19a5f');
const toaM={};
for(const t of TK){const b=chieu(H.toa[t].bao),cat=new T.Plane(new T.Vector3(0,-1,0),9999),cp=[cat],o=toaM[t]={b,cat,g:new T.Group,tren:new T.Group};sc.add(o.g);
 const them=(g,m,d=o.g,bong=true)=>{const k=new T.Mesh(g,m);k.castShadow=bong;k.receiveShadow=true;d.add(k);return k};
 const la=(c,e)=>new T.MeshLambertMaterial({color:c,clippingPlanes:cp,clipShadows:true,...e});
 them(new Khoi().tuong(no(b,-.9),0,H1,5,0,1).hinh(),new T.MeshLambertMaterial({map:KINH}));them(new Khoi().tuong(no(b,.9),H1-.9,H1-.05).mat(no(b,.9),H1-.05).mat(no(b,.9),H1-.9,-1).hinh(),new T.MeshLambertMaterial({color:'#b08a55',side:T.DoubleSide}));
 o.tuong=them(new Khoi().tuong(b,H1,DINH,14.4,0,(FM-F0)/4).hinh(),la('#fff',{map:MD}));
 const san=new Khoi,chi=new Khoi,v=no(b,.28),V=no(b,.5);for(let f=F0;f<=FM;f++){const y=yS(f);if(f===2||f===13||f===14||f===27||f===28||f===FM)chi.tuong(V,y-.42,y+.12).mat(V,y+.12).mat(V,y-.42,-1);else san.tuong(v,y-.26,y+.02).mat(v,y+.02).mat(v,y-.26,-1)}
 them(san.hinh(),la('#d8d4cc'));them(chi.hinh(),la(DONG,{side:T.DoubleSide}));
 // tầng kỹ thuật và viền mái xanh
 o.g.add(o.tren);const x=no(b,-1.6);them(new Khoi().tuong(x,DINH,DINH+3.4).mat(x,DINH+3.4).hinh(),new T.MeshLambertMaterial({color:'#575c61'}),o.tren);
 them(new Khoi().tuong(no(b,.45),DINH+.1,DINH+4.6).tuong(no(b,-.25).slice().reverse(),DINH+.1,DINH+4.6).hinh(),new T.MeshLambertMaterial({color:'#cdb98c',side:T.DoubleSide}),o.tren);them(new Khoi().tuong(no(b,.6),DINH+4.5,DINH+4.9).hinh(),new T.MeshLambertMaterial({color:DONG,side:T.DoubleSide}),o.tren,false);
 const c=b.reduce((s,a)=>[s[0]+a[0]/b.length,s[1]+a[1]/b.length],[0,0]);o.c=[(Math.min(...b.map(a=>a[0]))+Math.max(...b.map(a=>a[0])))/2,(Math.min(...b.map(a=>a[1]))+Math.max(...b.map(a=>a[1])))/2];
 const loi=t==='Y2'?[[-56.6,9.6,11,13],[-87,-2,7,7],[-26,-2,7,7]]:[[53.2,9,11,12],[29,15,7,7],[84,14,7,7]];for(const[X,Z,w,d]of loi){const k=new T.Mesh(new T.BoxGeometry(w,4.2,d),new T.MeshLambertMaterial({color:'#8d9297'}));k.position.set(X,DINH+5.4,Z);k.castShadow=true;o.tren.add(k)}
 // chia viền nhà theo căn: mỗi đoạn tường thuộc căn gần nhất
 o.doan=[];b.forEach((a,i)=>{const e=b[(i+1)%b.length],L=Math.hypot(e[0]-a[0],e[1]-a[1]),n=Math.max(1,Math.ceil(L/.7)),[x,z]=dv(a,e);for(let k=0;k<n;k++){const p=[0,1].map(j=>[a[0]+(e[0]-a[0])*(k+j)/n,a[1]+(e[1]-a[1])*(k+j)/n]);o.doan.push({p,n:[z,-x],m:[(p[0][0]+p[1][0])/2-z*.7,(p[0][1]+p[1][1])/2+x*.7]})}})}
const trong=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const xaP=(p,x,z)=>{let m=1e9;p.forEach((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-a[0]-k*dx,z-a[1]-k*dz))});return m};
const oTai=(t,f,x,z,gan=2.2)=>{const N=nhom(t,f);if(!N)return -1;const o=N.o;let i=o.findIndex(h=>h&&trong(h.p,x,z));if(i<0&&gan){let m=gan;o.forEach((h,k)=>{if(!h)return;const d=xaP(h.p,x,z);if(d<m){m=d;i=k}})}return i};
// tô màu căn trong bảng hàng lên mặt đứng
const tt3=new T.Group;sc.add(tt3);
function toMat(){for(const k of tt3.children)k.geometry.dispose();tt3.clear();for(const t of TK){const B={};for(const m of[...CO,...Object.keys(Q.sold)]){const u=CAN[m];if(!u||u.t!==t||(S.f&&u.f>=S.f))continue;const[st]=lay(m);if((S.toa&&S.toa!==t)||!hop(m))continue;const key=m===S.ma?'chon':st;(B[key]=B[key]||[]).push(u)}
 for(const k in B){const P=[],N=[];for(const u of B[k])for(const d of toaM[t].doan){if(oTai(t,u.f,...d.m)!==u.i)continue;const e=.62,[a,b]=d.p.map(q=>[q[0]+d.n[0]*e,q[1]+d.n[1]*e]),y0=yS(u.f)+.1,y1=yS(u.f+1)-.4;for(const[q,y]of[[a,y0],[b,y1],[b,y0],[a,y0],[a,y1],[b,y1]]){P.push(q[0],y,q[1]);N.push(d.n[0],0,d.n[1])}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  tt3.add(new T.Mesh(g,new T.MeshBasicMaterial({color:k==='chon'?'#e31b23':k==='con'?'#1fb561':MC[k],transparent:true,opacity:k==='ban'?.8:.86,side:T.DoubleSide})))}}}

// ---------- mặt bằng tầng trên lát cắt ----------
const PH={},ANH={};const taiAnh=n=>ANH[n]||(ANH[n]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=`mb/${n}.webp?v=1`}));
const KMB=H.km;
function tamMb(t){if(PH[t])return PH[t];const c=document.createElement('canvas'),x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=AN;const k=H.toa[t].khung,g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(k.flatMap(p=>[p[0],0,p[1]]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:x,transparent:true,side:T.DoubleSide}));m.renderOrder=2;m.visible=false;sc.add(m);
 const n=new T.Mesh(new Khoi().mat(no(toaM[t].b,.28),0).hinh(),new T.MeshBasicMaterial({color:'#f4f2ec'}));n.visible=false;sc.add(n);return PH[t]={c,x,m,n}}
// thế giới (mét) -> điểm ảnh bản vẽ
const vaoAnh=t=>{const[a,b,,d]=H.toa[t].khung,w=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/w,(b[1]-a[1])/w],h=Math.hypot(d[0]-a[0],d[1]-a[1]),v=[(d[0]-a[0])/h,(d[1]-a[1])/h];return p=>[((p[0]-a[0])*u[0]+(p[1]-a[1])*u[1])*KMB,((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1])*KMB]};
const ngan=l=>l.replace(' thang máy riêng',' L').replace('Penthouse Duplex','PH Duplex');
function veMb(t,f){const o=tamMb(t);if(!f){o.m.visible=o.n.visible=false;o.f=null;return}o.f=f;const N=nhom(t,f),y=yS(f)+.06;o.n.position.y=y-.02;o.m.position.y=y+.05;o.n.visible=true;if(!N){o.m.visible=false;return ve()}
 taiAnh(N.mb).then(im=>{if(o.f!==f)return;const W=im.naturalWidth,Hh=im.naturalHeight,k=Math.min(nho()?1.5:S.xem===t?2.2:1.7,4096/W),w=Math.round(W*k),h=Math.round(Hh*k);if(o.c.width!==w){o.c.width=w;o.c.height=h;o.x.dispose()}
  const x=o.c.getContext('2d'),q=vaoAnh(t);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);x.lineJoin='round';x.textAlign='center';x.textBaseline='middle';
  const duong=p=>{x.beginPath();p.forEach((a,i)=>{const b=q(a);x[i?'lineTo':'moveTo'](b[0]*k,b[1]*k)});x.closePath()};
  N.o.forEach((b,i)=>{if(!b)return;const c=O[t][f][i];if(!c||c[0]==='-')return;const ma=maO(t,f,i),[st]=ma?lay(ma):['na'],mo=(S.toa&&S.toa!==t)||!hop(ma);duong(b.p);if(!mo&&st!=='na'){x.fillStyle=MC[st]+(st==='ban'?'88':'38');x.fill();x.save();x.clip();x.lineWidth=15*k;x.strokeStyle=st==='con'?'#12b455':MC[st];x.stroke();x.restore()}x.lineWidth=2.4*k;x.strokeStyle='#14181b';x.stroke()});
  if(S.ma&&CAN[S.ma].t===t&&CAN[S.ma].f===f){duong(N.o[CAN[S.ma].i].p);x.lineWidth=9*k;x.strokeStyle='#e31b23';x.stroke()}
  o.x.needsUpdate=true;o.m.visible=true;ve()}).catch(()=>{});ve()}
function capNhat(){for(const t of TK){const o=toaM[t];o.cat.constant=S.f?yS(S.f)+.05:9999;o.tren.visible=!S.f;veMb(t,S.f)}toMat();R.shadowMap.needsUpdate=true;
 const n=CO.filter(m=>(!S.f||CAN[m].f===S.f&&(!TOA[S.xem]||CAN[m].t===S.xem))&&hopL(m)).length,cn=S.tap?'căn khớp điều kiện lọc':'căn trong bảng hàng';$('tieu').innerHTML=S.f?`${TOA[S.xem]?TOA[S.xem]+', tầng ':'Tầng '}${S.f}<small>${n?`${n} ${cn}`:S.tap?'Tầng này không có căn khớp':'Chưa có căn trong bảng hàng'}${TK.some(t=>!nhom(t,S.f))?'. Tầng này chỉ có căn ở Peak I':''}</small>`:`Lumière Essence Peak<small>${n} ${cn}</small>`;
 document.querySelectorAll('#tg button').forEach(x=>x.classList.toggle('on',(+x.dataset.f||null)===S.f));ve()}

// ---------- máy quay ----------
const oc={g:new T.Vector3,az:0,ph:.9,d:500,xoay(dx,dy){if(S.d2)return;const h=map.clientHeight;this.az-=dx*4.6/h;this.ph-=dy*3/h},
 keo(dx,dy){const k=2*this.d*Math.tan(cam.fov*Math.PI/360)/map.clientHeight,s=Math.sin(this.az),c=Math.cos(this.az),f=dy*k/Math.max(.35,Math.cos(this.ph));this.g.x-=c*dx*k+s*f;this.g.z-=-s*dx*k+c*f},
 up(){const A=S.d2?[260,60000]:[32,6500];this.ph=S.d2?.0001:Math.min(1.52,Math.max(.02,this.ph));this.d=Math.min(A[1],Math.max(A[0],this.d));this.g.x=Math.min(2600,Math.max(-2600,this.g.x));this.g.z=Math.min(2600,Math.max(-2600,this.g.z));
  const s=Math.sin(this.ph)*this.d;cam.position.set(this.g.x+s*Math.sin(this.az),this.g.y+Math.cos(this.ph)*this.d,this.g.z+s*Math.cos(this.az));cam.lookAt(this.g);const n=Math.max(1,this.d*.02);if(cam.near!==n){cam.near=n;cam.far=this.d*4+9000;cam.updateProjectionMatrix()}if(sc.fog){sc.fog.near=Math.max(900,this.d*3);sc.fog.far=Math.max(3200,this.d*9)}ve()}};
let bay=0;function den(x,z,y,d,az,ph,ngay){cancelAnimationFrame(bay);vt=null;const a=[oc.g.x,oc.g.z,oc.g.y,oc.d,oc.az,oc.ph];let da=(az-a[4])%(2*Math.PI);if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;const b=[x,z,y,d,a[4]+da,ph],t0=performance.now(),L=ngay||matchMedia('(prefers-reduced-motion:reduce)').matches?1:750;
 const di=()=>{const k=Math.min(1,(performance.now()-t0)/L),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2,v=a.map((p,i)=>p+(b[i]-p)*e);oc.g.set(v[0],v[2],v[1]);oc.d=v[3];oc.az=v[4];oc.ph=v[5];oc.up();if(k<1)bay=requestAnimationFrame(di)};di()}
const vuaK=(w,h)=>{const a=Math.tan(cam.fov*Math.PI/360),W=map.clientWidth,tr=nho()?66:84;return Math.max(h/2/a,w/2/a/(W/map.clientHeight)/(1-tr/W))};
function nhin(x=S.xem,ngay){S.xem=x;document.querySelectorAll('#ct [data-x]').forEach(b=>b.classList.toggle('on',b.dataset.x===x));const y=S.f?yS(S.f):0,D=S.d2,m=nho();
 if(x==='cl'){const v=KHU.khung,a=Math.tan(cam.fov*Math.PI/360),W=map.clientWidth/map.clientHeight,d=Math.max(v.h/2/a,v.w/2/a/W)*(D?1:1.08);den(v.x,v.z,0,d,Math.PI/2,D?.0001:.45,ngay)}
 else if(x==='tq'){const D2=D;m?den(-165,40,D2?0:40,vuaK(620,1480),Math.PI/2,D2?.0001:.72,ngay):den(D2?-70:-45,D2?-60:-190,D2?0:40,vuaK(D2?1420:1480,D2?640:560),D2?0:.06,D2?.0001:1.12,ngay)}
 else if(x==='khu')den(D?0:8,0,0,vuaK(m?330:460,D?170:250),-.3,.85,ngay);
 else if(x==='all')den(0,S.f?-1:2,S.f?y:D?0:72,vuaK(m?S.f?200:228:S.f?222:215,S.f?118:m?196:232),S.f?0:-.36,S.f?.36:1.14,ngay);
 else{const c=toaM[x].c,L=S.ma&&S.f;den(c[0]+(L&&!m?17:0),c[1]+(L&&m?24:0),S.f?y:D?0:74,vuaK(S.f?m?92:106:m?92:105,S.f?m?88:98:190),S.f?0:x==='Y2'?-.5:.45,S.f?.26:1.16,ngay)}}
function kieu(b){S.d2=b;cam.fov=b?5:34;sc.fog=b?null:new T.Fog(TR,900,3200);cam.updateProjectionMatrix();$('k2').textContent=b?'3D':'2D';$('k2').setAttribute('aria-label',b?'Chuyển sang 3D':'Chuyển sang 2D');$('xo').classList.toggle('d2',b);nhin(S.xem,true)}
const ng=new Map;let dn=null,vt=null,tr=0,chuot=false,xin=0;
const dung=()=>{vt=null;cancelAnimationFrame(tr);cancelAnimationFrame(bay)},truot=()=>{if(!vt)return;vt[0]*=.92;vt[1]*=.92;if(Math.hypot(vt[0],vt[1])<.25){vt=null;return}oc[vt[2]](vt[0],vt[1]);oc.up();tr=requestAnimationFrame(truot)};
const doi=()=>{const[a,b]=[...ng.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,l:Math.max(10,Math.hypot(b.x-a.x,b.y-a.y)),g:Math.atan2(b.y-a.y,b.x-a.x)}};
const C=R.domElement;C.addEventListener('pointerdown',e=>{if(e.isPrimary)ng.clear();dung();ng.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});dn=ng.size===1?[e.clientX,e.clientY]:null;chuot=e.pointerType==='mouse'&&(e.button>0||e.shiftKey);if(e.pointerType==='mouse')e.preventDefault();document.activeElement?.blur?.()});
addEventListener('pointermove',e=>{const p=ng.get(e.pointerId);if(!p)return;if(e.pointerType==='mouse'&&!e.buttons){ng.clear();return}
 if(ng.size===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<7)return;dn=null;const k=S.d2||chuot?'keo':'xoay';oc[k](dx,dy);const n=Math.max(.5,(e.timeStamp-p.t)/16.7);vt=[dx/n,dy/n,k];p.x=e.clientX;p.y=e.clientY;p.t=e.timeStamp}
 else{const a=doi();p.x=e.clientX;p.y=e.clientY;const b=doi();let g=b.g-a.g;if(g>Math.PI)g-=2*Math.PI;if(g<-Math.PI)g+=2*Math.PI;oc.d*=a.l/b.l;oc.az+=g;oc.keo(b.x-a.x,b.y-a.y);vt=null}oc.up()});
const nha=e=>{if(!ng.delete(e.pointerId))return;if(ng.size){vt=null;for(const p of ng.values())p.t=e.timeStamp;return}if(dn&&e.type==='pointerup')cham(e);else if(vt&&e.type==='pointerup'){vt=vt.map(v=>typeof v==='number'?Math.max(-45,Math.min(45,v)):v);tr=requestAnimationFrame(truot)}dn=null};
addEventListener('pointerup',nha);addEventListener('pointercancel',nha);addEventListener('blur',()=>ng.clear());
map.addEventListener('wheel',e=>{if(e.target.closest('#tg'))return;e.preventDefault();dung();oc.d*=Math.exp(Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode?20:1)))*.0032);oc.up()},{passive:false});
C.addEventListener('contextmenu',e=>e.preventDefault());for(const k of['gesturestart','gesturechange'])map.addEventListener(k,e=>e.preventDefault(),{passive:false});C.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
function cham(e){const r=C.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,nb=S.f&&NN.tai(px,py);if(nb)return chon(nb,false);const rc=new T.Raycaster;rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);let h=null;
 for(const t of TK){const o=toaM[t];if(S.f){const k=rc.intersectObject(PH[t].n)[0];if(k&&(!h||k.distance<h.d))h={d:k.distance,t,f:S.f,x:k.point.x,z:k.point.z,g:.5}}const k=rc.intersectObject(o.tuong)[0];if(k&&(!S.f||k.point.y<yS(S.f))&&(!h||k.distance<h.d)){const n=k.face.normal;h={d:k.distance,t,f:Math.min(F1,Math.max(F0,Math.floor((k.point.y-H1)/HT)+F0)),x:k.point.x-n.x*.7,z:k.point.z-n.z*.7,g:2.5}}}
 const q=QT&&QT.bam(rc);if(q&&(!h||q.d<h.d))return moQ(q.da);theQ.hidden=true;
 if(!h)return;const i=oTai(h.t,h.f,h.x,h.z,h.g);if(i<0)return;const ma=maO(h.t,h.f,i);if(ma)chon(ma,S.f!==h.f)}

// ---------- nút trên sa bàn ----------
$('ct').innerHTML='<button type="button" data-x="cl">Toàn khu<span class="an"> Cổ Loa</span></button><button type="button" data-x="tq">Các tòa 3D</button><button type="button" data-x="khu" class="an">Cả dự án</button><button type="button" data-x="all">Cả hai</button><button type="button" data-x="Y2">Peak I</button><button type="button" data-x="Y3">Peak II</button>';
const sv=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
{const x=document.createElement('div');x.id='xo';x.setAttribute('role','group');x.setAttribute('aria-label','Điều khiển góc nhìn');x.innerHTML=`<button type="button" id="k2" aria-label="Chuyển sang 2D">2D</button><button type="button" data-z=".74" aria-label="Phóng to">${sv('<path d="M12 5v14M5 12h14"/>')}</button><button type="button" data-z="1.35" aria-label="Thu nhỏ">${sv('<path d="M5 12h14"/>')}</button><button type="button" data-r="-1" class="r" aria-label="Xoay trái">${sv('<path d="M4 4v6h6"/><path d="M4.6 10A8 8 0 1 1 4 14"/>')}</button><button type="button" data-r="1" class="r" aria-label="Xoay phải">${sv('<path d="M20 4v6h-6"/><path d="M19.4 10A8 8 0 1 0 20 14"/>')}</button>`;map.append(x);
 x.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='k2')return kieu(!S.d2);const d=b.dataset;den(oc.g.x,oc.g.z,oc.g.y,oc.d*(+d.z||1),oc.az+(+d.r||0)*Math.PI/6,oc.ph)}}
$('ct').onclick=e=>{const b=e.target.closest('button');if(!b)return;theQ.hidden=true;if(['khu','cl','tq'].includes(b.dataset.x)&&S.f){S.f=S.ma=null;$('card').hidden=true;capNhat()}nhin(b.dataset.x);if(S.f)capNhat()};
const NH=[['Peak I',toaM.Y2.c,()=>S.f?yS(S.f)+5:DINH+14,'Y2'],['Peak II',toaM.Y3.c,()=>S.f?yS(S.f)+5:DINH+14,'Y3'],['Hồ trung tâm 32 ha',[192,79],()=>2],['Bể bơi ngoài trời',[(1735-1700)/H.kt,0],()=>2]].map(([s,p,y,t])=>{const b=document.createElement('span');b.className='lb'+(t?' t':'');b.textContent=s;map.append(b);return{b,p,y,t}});
const DS=[];for(let f=F1;f>=F0;f--)if(f!==13)DS.push(f);
const veTg=()=>{$('tg').innerHTML='<b>Tầng</b><button type="button" data-f="" class="ca">Cả tòa</button>'+DS.map(f=>{const c=Object.keys(Q.available).filter(m=>CAN[m]?.f===f&&hopL(m)).length,k=Object.keys(Q.check).filter(m=>CAN[m]?.f===f&&hopL(m)).length;return`<button type="button" data-f="${f}" aria-label="Tầng ${f}, ${c+k} căn">${f}${c+k?`<i${c?'':' class="c"'}>${c+k}</i>`:''}</button>`}).join('');};veTg();
$('tg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const cu=S.f;S.f=+b.dataset.f||null;S.ma=null;$('card').hidden=true;if(['khu','cl','tq'].includes(S.xem))S.xem='all';if(!cu||!S.f)nhin(S.xem);else den(oc.g.x,oc.g.z,yS(S.f),oc.d,oc.az,oc.ph);capNhat()};
const v3=new T.Vector3;let truoc=0,giat=0;
// mọi căn của tầng đều có nhãn ngoài mép tòa: mã đủ tòa-tầng-căn, diện tích, giá. Đang lọc thì chỉ căn khớp được tô màu, căn khác vẫn giữ nhãn nền trắng
const NN=NhanNgoai.tao(map,{boQua:'.lb',xa:30,le:1,thuNho:70});let nhKey='';
function dungNhan(){const key=[S.f,S.toa,S.lan,S.ma,S.xem,Q.updated].join();if(key===nhKey)return;nhKey=key;map.classList.toggle('mot',!!TOA[S.xem]);if(!S.f)return NN.dat('',null);const ds=[],nen=[];
 for(const t of[...TK].sort((a,b)=>(b===S.xem)-(a===S.xem))){const N=nhom(t,S.f);if(!N)continue;nen.push(toaM[t].b);ds.push(N.o.map((b,i)=>{if(!b)return null;const ma=maO(t,S.f,i);
  if(!ma){const j=oTai(t,S.f-1,b.x[0],b.x[1]),d=maO(t,S.f-1,j);return d&&/Duplex/.test(CAN[d].loai)?{ma:d,ten:d,phu:'Duplex, tầng trên',tt:'',uu:1,p:b.p}:null}
  const u=CAN[ma],[st,e]=lay(ma),sang=ma===S.ma||((!S.toa||S.toa===t)&&hop(ma)),g=e.gia||e.vay;
  return{ma,ten:ma,phu:so(u.dt)+' m²'+(st==='na'?'':'</i><i>'+(st==='ban'?'Đã bán':g?ty(g,2):st==='con'?'Hỏi giá':'Check admin')),tt:sang&&st!=='na'?st:'',on:ma===S.ma,uu:ma===S.ma?9:!sang?1:st==='con'?5:st==='check'?4:st==='ban'?2:1,p:b.p}}).filter(Boolean))}
 NN.dat(key,ds,nen)}
function xepNhan(){dungNhan();if(!S.f)return;const w=map.clientWidth,h=map.clientHeight,y=yS(S.f)+.1;NN.xep(p=>{v3.set(p[0],y,p[1]).project(cam);return v3.z>1?null:[(v3.x+1)/2*w,(1-v3.y)/2*h]})}
function ve(){if(!xin)xin=requestAnimationFrame(t=>{xin=0;const x=t-truoc;truoc=t;if((ng.size||vt)&&x>1&&x<250){giat=x>34?giat+1:Math.max(0,giat-1);if(giat>14&&net>1){giat=0;net=Math.max(1,net-.5);R.setPixelRatio(net)}}
 const dq=oc.d*Math.tan(cam.fov*Math.PI/360)/Math.tan(17*Math.PI/180);KHU.cap(dq,dq>1150);R.render(sc,cam);const w=map.clientWidth,h=map.clientHeight;xepNhan(w,h);for(const n of NH){v3.set(n.p[0],n.y(),n.p[1]).project(cam);const an=dq>1150||v3.z>1||Math.abs(v3.x)>.97||Math.abs(v3.y)>.97||(n.t&&S.f&&S.xem!=='khu'&&oc.ph<.8)||(!n.t&&S.f&&oc.ph<.8);n.b.style.display=an?'none':'';if(!an)n.b.style.transform=`translate(${(v3.x+1)/2*w}px,${(1-v3.y)/2*h}px) translate(-50%,-50%)`}
 xepQ(dq,w,h);
 $('bac').querySelector('g').setAttribute('transform',`rotate(${-45+oc.az*180/Math.PI})`)})}
// nhãn tòa quanh dự án: xa thì ghi tên dự án, gần thì ghi tên từng tòa; nhãn chạm nhau hay đè nút thì nhường nhãn gần hơn
function xepQ(dq,w,h){const da=[];for(const n of NH)if(n.b.style.display!=='none'){const a=n.b.getBoundingClientRect(),k=map.getBoundingClientRect();da.push([a.left-k.left,a.top-k.top,a.right-k.left,a.bottom-k.top])}
 const ds=[];for(const n of NQ){v3.set(...n.p);const kc=v3.distanceTo(cam.position)*(S.d2?dq/oc.d:1);v3.project(cam);const an=S.f||v3.z>1||Math.abs(v3.x)>1||Math.abs(v3.y)>1||(n.t?kc>620:kc<=560||kc>4200);n.b.style.display=an?'none':'';if(!an)ds.push([kc,n,(v3.x+1)/2*w,(1-v3.y)/2*h])}
 ds.sort((a,b)=>a[0]-b[0]);for(let[,n,x,y]of ds){n.w=n.w||n.b.offsetWidth;const tr=78+n.w/2,ph=w-(y<310?66:8)-n.w/2;if(!n.t&&x>60&&x<w-20&&tr<ph)x=Math.min(ph,Math.max(tr,x));const o=[x-n.w/2,y-15,x+n.w/2,y+15];if(o[0]<76||o[2]>w-(y<310?62:6)||da.some(q=>q[0]<o[2]+4&&q[2]>o[0]-4&&q[1]<o[3]+3&&q[3]>o[1]-3)){n.b.style.display='none';continue}da.push(o);n.b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`}}
let dau=true;new ResizeObserver(()=>{const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;const k=nho()?33:42;cam.setViewOffset(w,h,-k,0,w,h);cam.updateProjectionMatrix();if(dau){dau=false;nhin(S.xem,true)}ve()}).observe(map);
const lai=()=>{if(document.hidden)return;ng.clear();cancelAnimationFrame(xin);xin=0;R.shadowMap.needsUpdate=true;ve()};document.addEventListener('visibilitychange',lai);addEventListener('pageshow',lai);C.addEventListener('webglcontextrestored',()=>setTimeout(lai,50));
document.fonts?.ready.then(()=>{nhKey='';ve()});

// ---------- thẻ căn ----------
function chon(ma,dua){const u=CAN[ma];if(!u)return;const[st,e]=lay(ma);S.f=u.f;S.ma=ma;if(S.toa&&S.toa!==u.t){S.toa='';veDs()}if(dua)nhin(u.t);capNhat();
 const d=[],g=st==='ban'||st==='na'?{}:e;if(g.gia)d.push([g.gc?'Giá trên bảng hàng':'Giá gồm VAT, KPBT',ty(g.gia),'big']);else if(g.vay)d.push(['Giá theo gói vay',ty(g.vay),'big']);
 d.push(['Loại căn',u.loai],['Thông thủy',so(u.dt)+' m²'],['Tòa',`${TOA[u.t]} (${u.t})`],['Tầng',u.f]);if(g.gia)d.push(['Đơn giá thông thủy',so(g.gia/u.dt/1e6)+' triệu/m²']);d.push(['Hướng',u.hg],['Tầm nhìn',u.vw]);
 if(g.vay&&g.gia)d.push(['Vay hỗ trợ lãi suất',ty(g.vay)]);if(g.tttd)d.push(['Thanh toán theo tiến độ',ty(g.tttd)]);if(g.tts)d.push(['Thanh toán sớm',ty(g.tts)]);
 const csg=g.vay||g.tttd||g.tts?` Giá theo từng phương án thanh toán tính theo chính sách ${g.cs?'tháng '+g.cs.replace(/^0/,''):'đại lý đang dùng'}, có thể đã thay đổi.`:'';
 const cau=st==='con'?(g.gia||g.vay?`${g.gc?'Bảng hàng không ghi rõ giá đã gồm VAT hay chưa. ':''}Giá theo bảng hàng cập nhật ${Q.updated}. Cần kiểm tra lại căn trước khi đặt cọc.`:`Căn còn trong bảng hàng cập nhật ${Q.updated} nhưng chưa ghi giá. Hỏi qua Zalo để nhận giá.`)+csg:st==='check'?'Căn này chưa có bảng hàng mới nào xác nhận còn, cần kiểm tra lại tình trạng và giá trước khi báo khách.'+csg:st==='ban'?'Căn này không còn trong bảng hàng.':'Căn này không có trong bảng hàng hiện tại.';
 $('card').innerHTML=`<b class="m">${ma}</b><span class="tag ${st}">${TT[st]}</span><div class="cc"><div><dl>${d.map(x=>`<div><dt>${x[0]}</dt><dd class="${x[2]||''}">${x[1]}</dd></div>`).join('')}</dl><p class="mut">${cau}</p><p><a class="nut" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi căn này qua Zalo</a></p></div><canvas id="mbc" role="img" aria-label="Mặt bằng căn ${ma}"></canvas></div>`;$('card').hidden=false;veCan(u)}
// cắt riêng mặt bằng căn từ bản vẽ tầng, phần ngoài căn làm mờ
const gocCan=p=>{let L=0,g=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>L){L=l;g=Math.atan2(b[1]-a[1],b[0]-a[0])}});const q=Math.PI/2;return g-Math.round(g/q)*q};
function veCan(u){const N=nhom(u.t,u.f),b=N.o[u.i];taiAnh(N.mb).then(im=>{const c=$('mbc');if(!c)return;const g=gocCan(b.p),q=vaoAnh(u.t),p=b.p.map(q),co=Math.cos(-g),si=Math.sin(-g),r=p.map(a=>[a[0]*co-a[1]*si,a[0]*si+a[1]*co]),x0=Math.min(...r.map(a=>a[0]))-14,x1=Math.max(...r.map(a=>a[0]))+14,y0=Math.min(...r.map(a=>a[1]))-14,y1=Math.max(...r.map(a=>a[1]))+14,k=3;
 c.width=(x1-x0)*k;c.height=(y1-y0)*k;const x=c.getContext('2d');x.imageSmoothingQuality='high';const ve1=()=>{x.setTransform(k,0,0,k,-x0*k,-y0*k);x.rotate(-g)};x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);ve1();x.globalAlpha=.16;x.drawImage(im,0,0);x.globalAlpha=1;x.beginPath();p.forEach((a,i)=>x[i?'lineTo':'moveTo'](...a));x.closePath();x.save();x.clip();x.drawImage(im,0,0);x.restore();x.lineWidth=2.4;x.strokeStyle='#e31b23';x.lineJoin='round';x.stroke()}).catch(()=>{})}
$('f').onsubmit=e=>{e.preventDefault();const t=$('q').value.toUpperCase().replace(/[^0-9A-Z]/g,''),k=m=>m.replace(/-/g,'');if(!t)return;
 const d=Object.keys(CAN),m=d.find(x=>k(x)===t)||CO.find(x=>k(x).endsWith(t))||d.find(x=>k(x).endsWith(t));$('q').setCustomValidity('');
 if(m){$('q').blur();chon(m,1)}else{$('q').setCustomValidity('Không tìm thấy mã căn. Ví dụ: Y2-07-01');$('q').reportValidity();setTimeout(()=>$('q').setCustomValidity(''),2500)}};

// ---------- danh sách ----------
const LO=['Studio','1PN','1PN+','2PN','2PN+','3PN','4PN','Duplex'].filter(l=>CO.some(m=>CAN[m].loai.replace(' thang máy riêng','').replace('Penthouse ','')===l));
$('loc').innerHTML=[['toa','','Cả hai tòa'],['toa','Y2','Peak I'],['toa','Y3','Peak II'],['loai','','Mọi loại'],...LO.map(l=>['loai',l,l])].map(([k,v,t])=>`<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('');
function veDs(){document.querySelectorAll('#loc button').forEach(b=>{const{k,v}=b.dataset,l=LC.tt.loai,on=k==='toa'?S.toa===v:v?l.includes(v):!l.length;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 const d=CO.filter(m=>(!S.toa||CAN[m].t===S.toa)&&hopL(m)).map(m=>[m,lay(m)]).sort((a,b)=>(a[1][1].gia||a[1][1].vay||1e15)-(b[1][1].gia||b[1][1].vay||1e15));
 $('kq').textContent=`${d.filter(x=>x[1][0]==='con').length} căn còn hàng, ${d.filter(x=>x[1][0]==='check').length} căn cần check admin. Giá gồm VAT và KPBT, theo bảng hàng cập nhật ${Q.updated}. Căn chưa ghi giá thì hỏi qua Zalo.`;
 const gon=d.length>24&&!S.het;$('them').hidden=!gon;$('them').textContent=`Xem tất cả ${d.length} căn`;$('quy').innerHTML='<thead><tr><th>Mã căn</th><th>Tòa</th><th class="r">Tầng</th><th>Loại</th><th class="r">Thông thủy</th><th class="r">Giá</th></tr></thead><tbody>'+(gon?d.slice(0,20):d).map(([m,[st,e]])=>`<tr><td><button type="button" data-m="${m}">${m}</button>${st==='check'?'<span class="c">Check admin</span>':''}</td><td>${TOA[CAN[m].t]}</td><td class="r">${CAN[m].f}</td><td>${CAN[m].loai}</td><td class="r">${so(CAN[m].dt)} m²</td><td class="r"><b>${e.gia||e.vay?ty(e.gia||e.vay):'Hỏi giá'}</b></td></tr>`).join('')+'</tbody>'}
$('them').onclick=()=>{S.het=true;veDs()};
$('loc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{k,v}=b.dataset;if(k==='loai')return LC.dat({loai:v?[v]:[]});S.toa=v;LC.capNhat();veDs();capNhat()};
$('quy').onclick=e=>{const b=e.target.closest('button');if(b)chon(b.dataset.m,1)};
const LC=LocCan.tao({khung:map,can:()=>LocCan.tuQuy(Q,m=>CAN[m]?{loai:CAN[m].loai.replace('Penthouse ',''),dt:CAN[m].dt,tang:CAN[m].f,huong:CAN[m].hg}:{}).filter(u=>CAN[u.ma]&&(!S.toa||CAN[u.ma].t===S.toa)),chon:m=>chon(m,1),loc:t=>{S.tap=t;S.lan++;veTg();veDs();capNhat()}});
veDs();capNhat();const m0=decodeURIComponent(location.hash.slice(1));if(CAN[m0])chon(m0,1);
window.__lop={S,oc,cam,CAN,chon,nhin,kieu,oTai,toaM,H,dem:()=>tt3.children.length};
}
