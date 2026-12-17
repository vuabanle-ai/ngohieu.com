// Sa bàn 3D Lumière Orient Pearl, đặt trên mặt bằng Vinhomes Ocean Park 1. Máy không có WebGL thì chạy bản 2D (sa-ban-2d.js).
// hinh-3d.json: đơn vị mét, gốc ở giữa lô The Palma, trục x sang phải, z xuống dưới theo mặt bằng tổng thể (Bắc lệch 30 độ theo chiều kim đồng hồ). mb/*.webp: mặt bằng tầng của chủ đầu tư.
import * as T from 'three';
const $=i=>document.getElementById(i),tai=(u,o)=>fetch(u,o).then(r=>r.json());
let R=null;try{R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){}
if(R)await chay();else await import('./sa-ban-2d.js?v=2');
async function chay(){
const [H,Q]=await Promise.all([tai('hinh-3d.json?v=2'),tai('quy-hang.json',{cache:'no-cache'})]);
const map=$('map');$('ve').remove();R.domElement.setAttribute('role','img');R.domElement.setAttribute('aria-label','Sa bàn 3D hai tòa Palma 1 và Palma 2 trên mặt bằng Vinhomes Ocean Park 1');map.prepend(R.domElement);map.classList.add('b3');
const TOA={'L31-1':'Palma 1','L31M-1':'Palma 2'},TK=Object.keys(TOA),TT={con:'Còn hàng',check:'Check admin',ban:'Đã bán',na:'Không có trong bảng hàng'},MC={con:'#16874a',check:'#f2b705',ban:'#8f9499'};
// Hướng theo la bàn trên bản vẽ chủ đầu tư, đúng thứ tự 21 vị trí: 01 02 03 05A 05 06 08A 08 09 10 11 12 12A 15A 15 16 18A 18 19 20 21
const l=(n,h)=>Array(n).fill(h),HG={'L31-1':[...l(4,'Đông Bắc'),'Đông Bắc – Đông Nam','Tây Nam – Đông Nam',...l(5,'Tây Nam'),...l(5,'Tây Bắc'),'Tây Bắc – Đông Bắc','Đông Bắc – Đông Nam',...l(3,'Đông Nam')],
 'L31M-1':[...l(3,'Nam'),'Nam – Tây','Bắc – Tây',...l(4,'Bắc'),...l(6,'Đông Bắc'),'Đông Bắc – Đông Nam','Tây Nam – Đông Nam',...l(4,'Tây Nam')]};
const VIEW=(t,i)=>i<5?'Nội khu, biển hồ':i<17?(t==='L31-1'?'Thành phố':'Công viên The Foresta'):(t==='L31-1'?'Nội khu, biển hồ':'Nội khu');
const so=(x,n=1)=>x.toLocaleString('vi-VN',{maximumFractionDigits:n}),ty=(g,n=3)=>so(g/1e9,n)+' tỷ',p2=f=>String(f).padStart(2,'0');
const lay=m=>Q.available[m]?['con',Q.available[m]]:Q.check[m]?['check',Q.check[m]]:Q.sold[m]?['ban',Q.sold[m]]:['na',{}];
const CAN={},O={};for(const t of TK){O[t]={};for(const g of Q.tang[t])for(const f of g.t){O[t][f]=[];g.c.forEach((c,i)=>{O[t][f][i]=c;if(c&&c[0]!=='-')CAN[`${t}-${p2(f)}-${c[0]}`]={t,f,i,ma:`${t}-${p2(f)}-${c[0]}`,c:c[0],loai:c[1],dt:c[2]}})}}
const CO=[...Object.keys(Q.available),...Object.keys(Q.check)],nhom=(t,f)=>H.toa[t].nhom.find(n=>n.t.includes(f)),maO=(t,f,i)=>{const c=O[t][f]&&O[t][f][i];return c&&c[0]!=='-'?`${t}-${p2(f)}-${c[0]}`:null};
const nho=()=>map.clientWidth<700,S={f:null,xem:'all',ma:null,toa:'',tap:null,lan:0,d2:false};
const hop=ma=>!S.tap||ma===S.ma||S.tap.has(ma); // S.tap: các căn khớp thanh lọc (assets/loc-can.js), null là không lọc
const hopL=m=>!S.tap||S.tap.has(m);

// ---------- cảnh ----------
const H1=6.2,HT=3.3,F0=2,F1=29,yS=f=>H1+(f-F0)*HT,DINH=yS(30);
const dtoi=matchMedia('(pointer:coarse)').matches;let net=Math.min(devicePixelRatio,2);R.setPixelRatio(net);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.localClippingEnabled=true;
const sc=new T.Scene,TR='#cfe0ea';sc.background=new T.Color(TR);sc.fog=new T.Fog(TR,1700,5200);const cam=new T.PerspectiveCamera(34,1,3,9000);
sc.add(new T.HemisphereLight('#ffffff','#c9c3b2',1.75));const sun=new T.DirectionalLight('#fff0d8',2.5);sun.position.set(-190,270,170);sun.castShadow=true;
sun.shadow.mapSize.set(dtoi?2048:4096,dtoi?2048:4096);Object.assign(sun.shadow.camera,{left:-210,right:330,top:260,bottom:-260,near:20,far:900});sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;sc.add(sun,sun.target);sun.target.position.set(30,0,0);
const AN=R.capabilities.getMaxAnisotropy(),LD=new T.TextureLoader,anh=u=>{const t=LD.load(u,()=>ve());t.colorSpace=T.SRGBColorSpace;t.anisotropy=AN;return t};
const tam=(q,u,o,mo=1)=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[p[0],0,p[1]]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:anh(u),side:T.DoubleSide,transparent:true,opacity:mo,depthWrite:false}));m.renderOrder=o;sc.add(m);return m};
const op=(x,y)=>[H.ocp[0][0]*x+H.ocp[0][1]*y+H.ocp[0][2],H.ocp[1][0]*x+H.ocp[1][1]*y+H.ocp[1][2]],hcn=(x,y,w,h)=>[op(x,y),op(x+w,y),op(x+w,y+h),op(x,y+h)];
{const b=new T.Mesh(new T.PlaneGeometry(16000,16000),new T.MeshBasicMaterial({color:'#e4e9dc',depthWrite:false}));b.rotation.x=-Math.PI/2;b.renderOrder=-9;sc.add(b)}
tam(hcn(0,0,5152,3628),'/du-an/vinhomes-ocean-park/nen-ocp1.webp',-8,.8);tam(hcn(1573,195,2048,1700),'nen-gan.webp?v=1',-7,.8);
const km=7.4,gx=x=>(x-905)/km,gz=y=>(y-695)/km;tam([[gx(0),gz(0)],[gx(3540),gz(0)],[gx(3540),gz(1232)],[gx(0),gz(1232)]],'nen-lumiere.webp?v=1',-6);
{const b=new T.Mesh(new T.PlaneGeometry(620,560),new T.ShadowMaterial({opacity:.3,depthWrite:false}));b.rotation.x=-Math.PI/2;b.position.set(60,.02,20);b.receiveShadow=true;b.renderOrder=-5;sc.add(b)}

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
 o.tuong=them(new Khoi().tuong(b,H1,DINH,14.4,0,28/4).hinh(),la('#fff',{map:MD}));
 const san=new Khoi,chi=new Khoi,v=no(b,.28),V=no(b,.5);for(let f=F0;f<=30;f++){const y=yS(f);if((f-2)%5===0||f===30)chi.tuong(V,y-.42,y+.12).mat(V,y+.12).mat(V,y-.42,-1);else san.tuong(v,y-.26,y+.02).mat(v,y+.02).mat(v,y-.26,-1)}
 them(san.hinh(),la('#d8d4cc'));them(chi.hinh(),la(DONG,{side:T.DoubleSide}));
 // tầng kỹ thuật và viền mái xanh
 o.g.add(o.tren);const x=no(b,-1.6);them(new Khoi().tuong(x,DINH,DINH+3.4).mat(x,DINH+3.4).hinh(),new T.MeshLambertMaterial({color:'#575c61'}),o.tren);
 them(new Khoi().tuong(no(b,.45),DINH+.1,DINH+4.6).tuong(no(b,-.25).slice().reverse(),DINH+.1,DINH+4.6).hinh(),new T.MeshLambertMaterial({color:'#2f6b4c',side:T.DoubleSide}),o.tren);them(new Khoi().tuong(no(b,.6),DINH+4.5,DINH+4.9).hinh(),new T.MeshLambertMaterial({color:DONG,side:T.DoubleSide}),o.tren,false);
 const c=b.reduce((s,a)=>[s[0]+a[0]/b.length,s[1]+a[1]/b.length],[0,0]);o.c=[(Math.min(...b.map(a=>a[0]))+Math.max(...b.map(a=>a[0])))/2,(Math.min(...b.map(a=>a[1]))+Math.max(...b.map(a=>a[1])))/2];
 const loi=t==='L31-1'?[[-36,-17,7,11],[-45,8,6,12],[-27,-28,6,6]]:[[35,-17,7,11],[46,8,6,12],[26,-28,6,6]];for(const[X,Z,w,d]of loi){const k=new T.Mesh(new T.BoxGeometry(w,4.2,d),new T.MeshLambertMaterial({color:'#8d9297'}));k.position.set(X,DINH+5.4,Z);k.castShadow=true;o.tren.add(k)}
 // mái đón sảnh màu đồng ở góc ngoài
 const m=new T.Mesh(new T.CylinderGeometry(1,1,.7,48),new T.MeshLambertMaterial({color:'#c9a064'}));m.scale.set(8,1,5);m.position.set(t==='L31-1'?-53.5:53.5,H1-1.6,-16.5);m.rotation.y=t==='L31-1'?1.05:-1.05;m.castShadow=true;o.g.add(m);
 // chia viền nhà theo căn: mỗi đoạn tường thuộc căn gần nhất
 o.doan=[];b.forEach((a,i)=>{const e=b[(i+1)%b.length],L=Math.hypot(e[0]-a[0],e[1]-a[1]),n=Math.max(1,Math.ceil(L/.7)),[x,z]=dv(a,e);for(let k=0;k<n;k++){const p=[0,1].map(j=>[a[0]+(e[0]-a[0])*(k+j)/n,a[1]+(e[1]-a[1])*(k+j)/n]);o.doan.push({p,n:[z,-x],m:[(p[0][0]+p[1][0])/2-z*.7,(p[0][1]+p[1][1])/2+x*.7]})}})}
const trong=(p,x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const xaP=(p,x,z)=>{let m=1e9;p.forEach((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));m=Math.min(m,Math.hypot(x-a[0]-k*dx,z-a[1]-k*dz))});return m};
const oTai=(t,f,x,z,gan=2.2)=>{const o=nhom(t,f).o;let i=o.findIndex(h=>h&&trong(h.p,x,z));if(i<0&&gan){let m=gan;o.forEach((h,k)=>{if(!h)return;const d=xaP(h.p,x,z);if(d<m){m=d;i=k}})}return i};
// tô màu căn trong bảng hàng lên mặt đứng
const tt3=new T.Group;sc.add(tt3);
function toMat(){for(const k of tt3.children)k.geometry.dispose();tt3.clear();for(const t of TK){const B={};for(const m of[...CO,...Object.keys(Q.sold)]){const u=CAN[m];if(!u||u.t!==t||(S.f&&u.f>=S.f))continue;const[st]=lay(m);if((S.toa&&S.toa!==t)||!hop(m))continue;const key=m===S.ma?'chon':st;(B[key]=B[key]||[]).push(u)}
 for(const k in B){const P=[],N=[];for(const u of B[k])for(const d of toaM[t].doan){if(oTai(t,u.f,...d.m)!==u.i)continue;const e=.62,[a,b]=d.p.map(q=>[q[0]+d.n[0]*e,q[1]+d.n[1]*e]),y0=yS(u.f)+.1,y1=yS(u.f+1)-.4;for(const[q,y]of[[a,y0],[b,y1],[b,y0],[a,y0],[a,y1],[b,y1]]){P.push(q[0],y,q[1]);N.push(d.n[0],0,d.n[1])}}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  tt3.add(new T.Mesh(g,new T.MeshBasicMaterial({color:k==='chon'?'#e31b23':k==='con'?'#1fb561':MC[k],transparent:true,opacity:k==='ban'?.8:.86,side:T.DoubleSide})))}}}

// hai tòa còn lại (mờ), biệt thự, nhà liền kề, cây
{const m=new T.MeshLambertMaterial({color:'#dfe9f1',transparent:true,opacity:.34,depthWrite:false}),e=new T.LineBasicMaterial({color:'#ffffff',transparent:true,opacity:.75});for(const q of H.mo){const b=chieu(q),k=new T.Mesh(new Khoi().tuong(b,0,DINH+3).mat(b,DINH+3).hinh(),m);k.renderOrder=3;sc.add(k);
  const P=[];for(const y of[.2,DINH+3])b.forEach((a,i)=>{const c=b[(i+1)%b.length];P.push(a[0],y,a[1],c[0],y,c[1])});b.forEach(a=>P.push(a[0],.2,a[1],a[0],DINH+3,a[1]));const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));const ls=new T.LineSegments(g,e);ls.renderOrder=4;sc.add(ls)}
 const M=new T.Matrix4,q=new T.Quaternion,v=new T.Vector3,s=new T.Vector3,hop3=new T.BoxGeometry(1,1,1).translate(0,.5,0),non=new T.ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(Math.PI/4).translate(0,.5,0);
 const I=(g,c,n,fn,bong)=>{const k=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:c,flatShading:true}),n);for(let i=0;i<n;i++){fn(i);M.compose(v,q,s);k.setMatrixAt(i,M)}k.castShadow=bong;k.receiveShadow=true;k.frustumCulled=false;sc.add(k);return k};
 I(hop3,'#f1ece1',H.bt.length,i=>{const b=H.bt[i];v.set(b[0],0,b[1]);s.set(b[2],7.2,b[3])},true);I(non,'#8c6a58',H.bt.length,i=>{const b=H.bt[i];v.set(b[0],7.2,b[1]);s.set(b[2]+1.2,3,b[3]+1.2)},true);
 I(hop3,'#ece7dc',H.sh.length,i=>{const b=H.sh[i];v.set(b[0],0,b[1]);s.set(b[2],b[4],b[3])},true);
 const cy=H.cay,n=cy.length,r=i=>(i*37%11)/11;I(new T.IcosahedronGeometry(1,1),'#5d8f45',n,i=>{const k=1.5+r(i)*1.1;v.set(cy[i][0],2.3+k*.75,cy[i][1]);s.set(k,k*1.15,k)},true);I(new T.CylinderGeometry(.16,.22,1,5).translate(0,.5,0),'#7a5c43',n,i=>{v.set(cy[i][0],0,cy[i][1]);s.set(1,2.6,1)},false)}

// ---------- mặt bằng tầng trên lát cắt ----------
const PH={},ANH={};const taiAnh=n=>ANH[n]||(ANH[n]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=`mb/${n}.webp?v=1`}));
const KMB=22.4;
function tamMb(t){if(PH[t])return PH[t];const c=document.createElement('canvas'),x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=AN;const k=H.toa[t].khung,g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(k.flatMap(p=>[p[0],0,p[1]]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:x,transparent:true,side:T.DoubleSide}));m.renderOrder=2;m.visible=false;sc.add(m);
 const n=new T.Mesh(new Khoi().mat(no(toaM[t].b,.28),0).hinh(),new T.MeshBasicMaterial({color:'#f4f2ec'}));n.visible=false;sc.add(n);return PH[t]={c,x,m,n}}
// thế giới (mét) -> điểm ảnh bản vẽ
const vaoAnh=t=>{const[a,b,,d]=H.toa[t].khung,w=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/w,(b[1]-a[1])/w],h=Math.hypot(d[0]-a[0],d[1]-a[1]),v=[(d[0]-a[0])/h,(d[1]-a[1])/h];return p=>[((p[0]-a[0])*u[0]+(p[1]-a[1])*u[1])*KMB,((p[0]-a[0])*v[0]+(p[1]-a[1])*v[1])*KMB]};
const GOC={'L31-1':Math.PI/6,'L31M-1':-Math.PI/6},ngan=l=>l.replace(' thang máy riêng','+').replace('3PN+','3PN L').replace('Penthouse Duplex','PH Duplex');
function veMb(t,f){const o=tamMb(t);if(!f){o.m.visible=o.n.visible=false;o.f=null;return}o.f=f;const N=nhom(t,f),y=yS(f)+.06;o.n.position.y=y-.02;o.m.position.y=y+.05;o.n.visible=true;
 taiAnh(N.mb).then(im=>{if(o.f!==f)return;const W=im.naturalWidth,Hh=im.naturalHeight,k=Math.min(nho()?1.5:S.xem===t?2.2:1.7,4096/W),w=Math.round(W*k),h=Math.round(Hh*k);if(o.c.width!==w){o.c.width=w;o.c.height=h;o.x.dispose()}
  const x=o.c.getContext('2d'),q=vaoAnh(t);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);x.lineJoin='round';x.textAlign='center';x.textBaseline='middle';
  const duong=p=>{x.beginPath();p.forEach((a,i)=>{const b=q(a);x[i?'lineTo':'moveTo'](b[0]*k,b[1]*k)});x.closePath()};
  N.o.forEach((b,i)=>{if(!b)return;const c=O[t][f][i];if(!c)return;const ma=maO(t,f,i),[st]=ma?lay(ma):['na'],mo=(S.toa&&S.toa!==t)||!hop(ma);duong(b.p);if(mo){x.fillStyle='rgba(255,255,255,.72)';x.fill()}else if(st!=='na'){x.fillStyle=MC[st]+(st==='ban'?'88':'38');x.fill();x.save();x.clip();x.lineWidth=15*k;x.strokeStyle=st==='con'?'#12b455':MC[st];x.stroke();x.restore()}x.lineWidth=2.4*k;x.strokeStyle='#14181b';x.stroke()});
  if(S.ma&&CAN[S.ma].t===t&&CAN[S.ma].f===f){duong(N.o[CAN[S.ma].i].p);x.lineWidth=9*k;x.strokeStyle='#e31b23';x.stroke()}
  o.x.needsUpdate=true;o.m.visible=true;ve()}).catch(()=>{});ve()}
function capNhat(){for(const t of TK){const o=toaM[t];o.cat.constant=S.f?yS(S.f)+.05:9999;o.tren.visible=!S.f;veMb(t,S.f)}toMat();R.shadowMap.needsUpdate=true;
 const n=CO.filter(m=>(!S.f||CAN[m].f===S.f)&&hopL(m)).length,cn=S.tap?'căn khớp điều kiện lọc':'căn trong bảng hàng';$('tieu').innerHTML=S.f?`Tầng ${S.f}<small>${n?`${n} ${cn}`:S.tap?'Tầng này không có căn khớp':'Chưa có căn trong bảng hàng'}</small>`:`Lumière Orient Pearl<small>${n} ${cn}</small>`;
 document.querySelectorAll('#tg button').forEach(x=>x.classList.toggle('on',(+x.dataset.f||null)===S.f));ve()}

// ---------- máy quay ----------
const oc={g:new T.Vector3,az:0,ph:.9,d:500,xoay(dx,dy){if(S.d2)return;const h=map.clientHeight;this.az-=dx*4.6/h;this.ph-=dy*3/h},
 keo(dx,dy){const k=2*this.d*Math.tan(cam.fov*Math.PI/360)/map.clientHeight,s=Math.sin(this.az),c=Math.cos(this.az),f=dy*k/Math.max(.35,Math.cos(this.ph));this.g.x-=c*dx*k+s*f;this.g.z-=-s*dx*k+c*f},
 up(){const A=S.d2?[260,21000]:[38,2600];this.ph=S.d2?.0001:Math.min(1.52,Math.max(.02,this.ph));this.d=Math.min(A[1],Math.max(A[0],this.d));this.g.x=Math.min(1700,Math.max(-1700,this.g.x));this.g.z=Math.min(1500,Math.max(-700,this.g.z));
  const s=Math.sin(this.ph)*this.d;cam.position.set(this.g.x+s*Math.sin(this.az),this.g.y+Math.cos(this.ph)*this.d,this.g.z+s*Math.cos(this.az));cam.lookAt(this.g);const n=Math.max(1,this.d*.02);if(cam.near!==n){cam.near=n;cam.far=this.d*4+6000;cam.updateProjectionMatrix()}ve()}};
let bay=0;function den(x,z,y,d,az,ph,ngay){cancelAnimationFrame(bay);vt=null;const a=[oc.g.x,oc.g.z,oc.g.y,oc.d,oc.az,oc.ph];let da=(az-a[4])%(2*Math.PI);if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;const b=[x,z,y,d,a[4]+da,ph],t0=performance.now(),L=ngay||matchMedia('(prefers-reduced-motion:reduce)').matches?1:750;
 const di=()=>{const k=Math.min(1,(performance.now()-t0)/L),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2,v=a.map((p,i)=>p+(b[i]-p)*e);oc.g.set(v[0],v[2],v[1]);oc.d=v[3];oc.az=v[4];oc.ph=v[5];oc.up();if(k<1)bay=requestAnimationFrame(di)};di()}
const vuaK=(w,h)=>{const a=Math.tan(cam.fov*Math.PI/360),W=map.clientWidth,tr=nho()?66:84;return Math.max(h/2/a,w/2/a/(W/map.clientHeight)/(1-tr/W))};
function nhin(x=S.xem,ngay){S.xem=x;document.querySelectorAll('#ct [data-x]').forEach(b=>b.classList.toggle('on',b.dataset.x===x));const y=S.f?yS(S.f):0,D=S.d2,m=nho();
 if(x==='ocp')den(70,D?230:60,0,vuaK(m?620:980,D?1100:560),-.35,.95,ngay);
 else if(x==='all')den(0,S.f?4:2,S.f?y:D?0:50,vuaK(m?S.f?158:170:S.f?152:190,S.f?118:m?170:182),S.f?0:-.42,S.f?.42:1.12,ngay);
 else{const c=toaM[x].c;den(c[0],c[1]+(S.f?1:0),S.f?y:D?0:52,vuaK(S.f?m?84:72:m?88:100,S.f?100:165),S.f?0:x==='L31-1'?-.75:.62,S.f?.32:1.15,ngay)}}
function kieu(b){S.d2=b;cam.fov=b?5:34;sc.fog=b?null:new T.Fog(TR,1700,5200);cam.updateProjectionMatrix();$('k2').textContent=b?'3D':'2D';$('k2').setAttribute('aria-label',b?'Chuyển sang 3D':'Chuyển sang 2D');$('xo').classList.toggle('d2',b);nhin(S.xem,true)}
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
function cham(e){const r=C.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,nb=S.f&&NH2.find(n=>n.r&&px>=n.r[0]-4&&px<=n.r[2]+4&&py>=n.r[1]-4&&py<=n.r[3]+4);if(nb)return chon(nb.ma,false);const rc=new T.Raycaster;rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);let h=null;
 for(const t of TK){const o=toaM[t];if(S.f){const k=rc.intersectObject(PH[t].n)[0];if(k&&(!h||k.distance<h.d))h={d:k.distance,t,f:S.f,x:k.point.x,z:k.point.z,g:.5}}const k=rc.intersectObject(o.tuong)[0];if(k&&(!S.f||k.point.y<yS(S.f))&&(!h||k.distance<h.d)){const n=k.face.normal;h={d:k.distance,t,f:Math.min(F1,Math.max(F0,Math.floor((k.point.y-H1)/HT)+F0)),x:k.point.x-n.x*.7,z:k.point.z-n.z*.7,g:2.5}}}
 if(!h)return;const i=oTai(h.t,h.f,h.x,h.z,h.g);if(i<0)return;const ma=maO(h.t,h.f,i);if(ma)chon(ma,S.f!==h.f)}

// ---------- nút trên sa bàn ----------
$('ct').innerHTML='<button type="button" data-x="ocp">Ocean Park 1</button><button type="button" data-x="all">Cả hai</button><button type="button" data-x="L31-1">Palma 1</button><button type="button" data-x="L31M-1">Palma 2</button>';
const sv=d=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
{const x=document.createElement('div');x.id='xo';x.setAttribute('role','group');x.setAttribute('aria-label','Điều khiển góc nhìn');x.innerHTML=`<button type="button" id="k2" aria-label="Chuyển sang 2D">2D</button><button type="button" data-z=".74" aria-label="Phóng to">${sv('<path d="M12 5v14M5 12h14"/>')}</button><button type="button" data-z="1.35" aria-label="Thu nhỏ">${sv('<path d="M5 12h14"/>')}</button><button type="button" data-r="-1" class="r" aria-label="Xoay trái">${sv('<path d="M4 4v6h6"/><path d="M4.6 10A8 8 0 1 1 4 14"/>')}</button><button type="button" data-r="1" class="r" aria-label="Xoay phải">${sv('<path d="M20 4v6h-6"/><path d="M19.4 10A8 8 0 1 0 20 14"/>')}</button>`;map.append(x);
 x.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='k2')return kieu(!S.d2);const d=b.dataset;den(oc.g.x,oc.g.z,oc.g.y,oc.d*(+d.z||1),oc.az+(+d.r||0)*Math.PI/6,oc.ph)}}
$('ct').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.x==='ocp'&&S.f){S.f=S.ma=null;$('card').hidden=true;capNhat()}nhin(b.dataset.x);if(S.f)capNhat()};
const NH=[['Palma 1',toaM['L31-1'].c,()=>S.f?yS(S.f)+5:DINH+14,'L31-1'],['Palma 2',toaM['L31M-1'].c,()=>S.f?yS(S.f)+5:DINH+14,'L31M-1'],['Công viên The Foresta',[145,0],()=>9],['Lumière Orient Pearl',[0,0],()=>DINH+26,'*'],['2 tòa còn lại',[286,-8],()=>DINH+12],['Biệt thự đảo Ngọc Trai',[110,190],()=>18]].map(([s,p,y,t])=>{const b=document.createElement('span');b.className='lb'+(t?' t':'');b.textContent=s;map.append(b);return{b,p,y,t}});
const DS=[];for(let f=F1;f>=F0;f--)DS.push(f);
const veTg=()=>{$('tg').innerHTML='<b>Tầng</b><button type="button" data-f="" class="ca">Cả tòa</button>'+DS.map(f=>{const c=Object.keys(Q.available).filter(m=>CAN[m].f===f&&hopL(m)).length,k=Object.keys(Q.check).filter(m=>CAN[m].f===f&&hopL(m)).length;return`<button type="button" data-f="${f}" aria-label="Tầng ${f}, ${c+k} căn">${f}${c+k?`<i${c?'':' class="c"'}>${c+k}</i>`:''}</button>`}).join('');};veTg();
$('tg').onclick=e=>{const b=e.target.closest('button');if(!b)return;const cu=S.f;S.f=+b.dataset.f||null;S.ma=null;$('card').hidden=true;if(S.xem==='ocp')S.xem='all';if(!cu||!S.f)nhin(S.xem);else den(oc.g.x,oc.g.z,yS(S.f),oc.d,oc.az,oc.ph);capNhat()};
const v3=new T.Vector3;let truoc=0,giat=0;
// tên căn và giá nằm ngoài mép căn, có vạch nối, chữ luôn đứng thẳng theo màn hình
const NSV='http://www.w3.org/2000/svg',vach=document.createElementNS(NSV,'svg');vach.id='vach';vach.setAttribute('aria-hidden','true');const khNhan=document.createElement('div');khNhan.id='nhan';R.domElement.after(vach,khNhan);
const gan2=(b,x,z,m)=>xaP(b,x,z)<m||trong(b,x,z),MEP={};
// điểm neo: giữa mặt tường ngoài dài nhất của căn mà phía trước thoáng
function mep(t,f,i){const N=nhom(t,f),key=N.mb+i;if(MEP[key])return MEP[key];const b=toaM[t].b,G={};for(const d of toaM[t].doan){if(oTai(t,f,...d.m)!==i)continue;const k=Math.round(Math.atan2(d.n[1],d.n[0])/(Math.PI/6));const g=G[k]=G[k]||{n:0,x:0,z:0,u:0,v:0};g.n++;g.x+=(d.p[0][0]+d.p[1][0])/2;g.z+=(d.p[0][1]+d.p[1][1])/2;g.u+=d.n[0];g.v+=d.n[1]}
 let c=null;for(const g of Object.values(G)){const x=g.x/g.n,z=g.z/g.n,l=Math.hypot(g.u,g.v)||1,u=g.u/l,v=g.v/l,thoang=!gan2(b,x+u*5,z+v*5,3.2),d=g.n*(thoang?1:.02);if(!c||d>c.d)c={d,x,z,u,v}}
 const q=N.o[i];return MEP[key]=c?{p:[c.x,c.z],n:[c.u,c.v]}:{p:q.x,n:[0,1]}}
let NH2=[],nhKey='';
function dungNhan(){const key=[S.f,S.toa,S.lan,S.ma].join();if(key===nhKey)return;nhKey=key;khNhan.textContent='';vach.textContent='';NH2=[];if(!S.f)return;
 for(const t of TK)nhom(t,S.f).o.forEach((b,i)=>{const ma=b&&maO(t,S.f,i);if(!ma)return;const u=CAN[ma],[st,e]=lay(ma);if((S.toa&&S.toa!==t)||!hop(ma))return;const g=document.createElement('span');g.className='nh '+st+(ma===S.ma?' chon':'');
  g.innerHTML=`<b>${u.c}</b>`+(st==='na'?`<small>${ngan(u.loai)} · ${so(u.dt)} m²</small>`:`<i>${st==='ban'?'Đã bán':e.gia?ty(e.gia,2):'Check admin'}</i>`);khNhan.append(g);const l=document.createElementNS(NSV,'path');l.setAttribute('class',st+(ma===S.ma?' chon':''));vach.append(l);NH2.push({g,l,ma,st,m:mep(t,S.f,i),b,w:0,h:0,uu:ma===S.ma?0:st==='con'?1:st==='check'?2:st==='ban'?3:4})});
 NH2.sort((a,b)=>a.uu-b.uu)}
// vùng các nút, thẻ đang nằm trên sa bàn: nhãn phải né
let vat=[],vatT=-1e9;new MutationObserver(()=>{vatT=-1e9;ve()}).observe(map,{childList:true});function docVat(){const t=performance.now();if(t-vatT<400)return;vatT=t;const m=map.getBoundingClientRect();vat=[...map.children].flatMap(e=>{if(e===R.domElement||e===vach||e===khNhan||e.classList.contains('lb'))return[];const q=e.getBoundingClientRect();return q.width&&q.height&&getComputedStyle(e).display!=='none'?[[q.left-m.left-3,q.top-m.top-3,q.right-m.left+3,q.bottom-m.top+3]]:[]})}
const tia=new T.Raycaster,tam2=new T.Vector2,mpC=new T.Plane(new T.Vector3(0,1,0),0);
function treNha(X,Y,w,h,y){tia.setFromCamera(tam2.set(X/w*2-1,1-Y/h*2),cam);mpC.constant=-y;const q=tia.ray.intersectPlane(mpC,v3);return!!q&&TK.some(t=>trong(toaM[t].b,q.x,q.z))}
function xepNhan(w,h){dungNhan();if(!NH2.length)return;docVat();const y=yS(S.f)+.1,ch=(x,z)=>{v3.set(x,y,z).project(cam);return v3.z>1?null:[(v3.x+1)/2*w,(1-v3.y)/2*h]},a0=ch(oc.g.x,oc.g.z),c=Math.cos(oc.az),s=Math.sin(oc.az),a1=ch(oc.g.x+c*8,oc.g.z-s*8),tl=a0&&a1?Math.hypot(a1[0]-a0[0],a1[1]-a0[1]):0,to=tl>(nho()?78:92);
 if(khNhan.classList.contains('to')!==to){khNhan.classList.toggle('to',to);for(const n of NH2)n.w=0}
 for(const n of NH2)if(!n.w){n.g.style.display='';n.w=n.g.offsetWidth;n.h=n.g.offsetHeight}
 const da=vat.slice(),an=n=>{n.g.style.display=n.l.style.display='none';n.r=null};
 for(const n of NH2){const{p,n:[u,v]}=n.m,A=ch(p[0]-u*1.1,p[1]-v*1.1),B=ch(p[0]+u*2.6,p[1]+v*2.6);if(!A||!B||B[0]<-60||B[0]>w+60||B[1]<-60||B[1]>h+60){an(n);continue}
  let dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;const nua=Math.min(n.w/2/Math.max(.01,Math.abs(dx)),n.h/2/Math.max(.01,Math.abs(dy)));let ok=null;
  const buoc=n.uu<4?9:2;const ra=q=>n.uu<4&&(q[0]<0||q[1]<0||q[2]>w||q[3]>h);tim:for(let k=0;k<buoc;k++)for(const e of k?[0,1,-1]:[0]){const D=L+4+nua+k*15,lech=e*k*9,X=A[0]+dx*D-dy*lech,Y=A[1]+dy*D+dx*lech,q=[X-n.w/2-2,Y-n.h/2-2,X+n.w/2+2,Y+n.h/2+2];if(!ra(q)&&!da.some(d=>q[0]<d[2]&&q[2]>d[0]&&q[1]<d[3]&&q[3]>d[1])){ok=[X,Y,q];break tim}}
  if(!ok&&n.uu<3&&B[0]>0&&B[0]<w&&B[1]>0&&B[1]<h)tim2:for(const D of[34,52,72,96,124])for(let j=0;j<16;j++){const g=Math.atan2(dy,dx)+(j%2?1:-1)*Math.ceil(j/2)*Math.PI/8,X=Math.min(w-n.w/2-4,Math.max(n.w/2+4,A[0]+Math.cos(g)*(D+n.w/2))),Y=Math.min(h-n.h/2-4,Math.max(n.h/2+4,A[1]+Math.sin(g)*D)),q=[X-n.w/2-2,Y-n.h/2-2,X+n.w/2+2,Y+n.h/2+2];
   if(!da.some(d=>q[0]<d[2]&&q[2]>d[0]&&q[1]<d[3]&&q[3]>d[1])&&![[q[0],q[1]],[q[2],q[1]],[q[0],q[3]],[q[2],q[3]],[X,Y]].some(c=>treNha(c[0],c[1],w,h,y))){ok=[X,Y,q];break tim2}}
  if(!ok){an(n);continue}da.push(ok[2]);n.r=ok[2];n.g.style.display=n.l.style.display='';n.g.style.transform=`translate(${Math.round(ok[0]-n.w/2)}px,${Math.round(ok[1]-n.h/2)}px)`;n.l.setAttribute('d',`M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${ok[0].toFixed(1)} ${ok[1].toFixed(1)}`)}}
function ve(){if(!xin)xin=requestAnimationFrame(t=>{xin=0;const x=t-truoc;truoc=t;if((ng.size||vt)&&x>1&&x<250){giat=x>34?giat+1:Math.max(0,giat-1);if(giat>14&&net>1){giat=0;net=Math.max(1,net-.5);R.setPixelRatio(net)}}
 R.render(sc,cam);const w=map.clientWidth,h=map.clientHeight;xepNhan(w,h);for(const n of NH){v3.set(n.p[0],n.y(),n.p[1]).project(cam);const xa=oc.d>700,an=(n.t==='*')!==(xa&&!!n.t)||v3.z>1||Math.abs(v3.x)>.97||Math.abs(v3.y)>.97||(n.t&&S.f&&S.xem!=='ocp'&&oc.ph<.8)||(!n.t&&S.f&&oc.ph<.8);n.b.style.display=an?'none':'';if(!an)n.b.style.transform=`translate(${(v3.x+1)/2*w}px,${(1-v3.y)/2*h}px) translate(-50%,-50%)`}
 $('bac').querySelector('g').setAttribute('transform',`rotate(${30+oc.az*180/Math.PI})`)})}
let dau=true;new ResizeObserver(()=>{const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;const k=nho()?33:42;cam.setViewOffset(w,h,-k,0,w,h);cam.updateProjectionMatrix();if(dau){dau=false;nhin(S.xem,true)}ve()}).observe(map);
const lai=()=>{if(document.hidden)return;ng.clear();cancelAnimationFrame(xin);xin=0;R.shadowMap.needsUpdate=true;ve()};document.addEventListener('visibilitychange',lai);addEventListener('pageshow',lai);C.addEventListener('webglcontextrestored',()=>setTimeout(lai,50));
document.fonts?.ready.then(()=>{nhKey='';ve()});

// ---------- thẻ căn ----------
function chon(ma,dua){const u=CAN[ma];if(!u)return;const[st,e]=lay(ma);S.f=u.f;S.ma=ma;if(S.toa&&S.toa!==u.t){S.toa='';veDs()}if(dua)nhin(nho()||S.xem!=='all'?u.t:'all');capNhat();
 const d=[],g=st==='ban'||st==='na'?{}:e;if(g.gia)d.push(['Giá gồm VAT, KPBT',ty(g.gia),'big']);if(g.vay)d.push(['Giá theo gói vay',ty(g.vay),'big']);if(g.tts)d.push(['Giá thanh toán sớm',ty(g.tts),'big']);
 d.push(['Loại căn',u.loai],['Thông thủy',so(u.dt)+' m²'],['Tòa',TOA[u.t]],['Tầng',u.f]);if(g.gia)d.push(['Đơn giá thông thủy',so(g.gia/u.dt/1e6)+' triệu/m²']);d.push(['Hướng theo la bàn bản vẽ',HG[u.t][u.i]],['Tầm nhìn',VIEW(u.t,u.i)]);
 const cau=st==='con'?`Giá theo bảng hàng ngày ${Q.updated}. Cần kiểm tra lại căn trước khi đặt cọc.`:st==='check'?(g.gia?'Căn này cần admin xác nhận lại mã căn và giá trước khi báo khách.':'Giá tạm tính theo chính sách tháng 10/2025. Cần admin xác nhận căn còn hay không.'):st==='ban'?'Căn này đã bán.':'Căn này không có trong bảng hàng hiện tại.';
 $('card').innerHTML=`<b class="m">${ma}</b><span class="tag ${st}">${TT[st]}</span><div class="cc"><div><dl>${d.map(x=>`<div><dt>${x[0]}</dt><dd class="${x[2]||''}">${x[1]}</dd></div>`).join('')}</dl><p class="mut">${cau}</p><p><a class="nut" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi căn này qua Zalo</a></p></div><canvas id="mbc" role="img" aria-label="Mặt bằng căn ${ma}"></canvas></div>`;$('card').hidden=false;veCan(u)}
// cắt riêng mặt bằng căn từ bản vẽ tầng, phần ngoài căn làm mờ
function veCan(u){const N=nhom(u.t,u.f),b=N.o[u.i];taiAnh(N.mb).then(im=>{const c=$('mbc');if(!c)return;const g=GOC[u.t]+(u.t==='L31-1'?(u.i<11?0:-Math.PI/6):(u.i>8&&u.i!==9?0:Math.PI/6)),q=vaoAnh(u.t),p=b.p.map(q),co=Math.cos(-g),si=Math.sin(-g),r=p.map(a=>[a[0]*co-a[1]*si,a[0]*si+a[1]*co]),x0=Math.min(...r.map(a=>a[0]))-14,x1=Math.max(...r.map(a=>a[0]))+14,y0=Math.min(...r.map(a=>a[1]))-14,y1=Math.max(...r.map(a=>a[1]))+14,k=3;
 c.width=(x1-x0)*k;c.height=(y1-y0)*k;const x=c.getContext('2d');x.imageSmoothingQuality='high';const ve1=()=>{x.setTransform(k,0,0,k,-x0*k,-y0*k);x.rotate(-g)};x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);ve1();x.globalAlpha=.16;x.drawImage(im,0,0);x.globalAlpha=1;x.beginPath();p.forEach((a,i)=>x[i?'lineTo':'moveTo'](...a));x.closePath();x.save();x.clip();x.drawImage(im,0,0);x.restore();x.lineWidth=2.4;x.strokeStyle='#e31b23';x.lineJoin='round';x.stroke()}).catch(()=>{})}
$('f').onsubmit=e=>{e.preventDefault();const t=$('q').value.toUpperCase().replace(/[^0-9A-Z]/g,''),k=m=>m.replace(/-/g,'');if(!t)return;
 const d=Object.keys(CAN),m=d.find(x=>k(x)===t)||CO.find(x=>k(x).endsWith(t))||d.find(x=>k(x).endsWith(t));$('q').setCustomValidity('');
 if(m){$('q').blur();chon(m,1)}else{$('q').setCustomValidity('Không tìm thấy mã căn. Ví dụ: L31-1-07-02');$('q').reportValidity();setTimeout(()=>$('q').setCustomValidity(''),2500)}};

// ---------- danh sách ----------
const LO=['Studio','1PN+','2PN+','3PN'];
$('loc').innerHTML=[['toa','','Cả hai tòa'],['toa','L31-1','Palma 1'],['toa','L31M-1','Palma 2'],['loai','','Mọi loại'],...LO.map(l=>['loai',l,l])].map(([k,v,t])=>`<button type="button" data-k="${k}" data-v="${v}">${t}</button>`).join('');
function veDs(){document.querySelectorAll('#loc button').forEach(b=>{const{k,v}=b.dataset,l=LC.tt.loai,on=k==='toa'?S.toa===v:v?l.includes(v):!l.length;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 const d=CO.filter(m=>(!S.toa||CAN[m].t===S.toa)&&hopL(m)).map(m=>[m,lay(m)]).sort((a,b)=>(a[1][1].gia||a[1][1].vay)-(b[1][1].gia||b[1][1].vay));
 $('kq').textContent=`${d.filter(x=>x[1][0]==='con').length} căn còn hàng, ${d.filter(x=>x[1][0]==='check').length} căn cần check admin. Giá gồm VAT và KPBT, theo bảng hàng ngày ${Q.updated}.`;
 $('quy').innerHTML='<thead><tr><th>Mã căn</th><th>Tòa</th><th class="r">Tầng</th><th>Loại</th><th class="r">Thông thủy</th><th class="r">Giá</th></tr></thead><tbody>'+d.map(([m,[st,e]])=>`<tr><td><button type="button" data-m="${m}">${m}</button>${st==='check'?'<span class="c">Check admin</span>':''}</td><td>${TOA[CAN[m].t]}</td><td class="r">${CAN[m].f}</td><td>${CAN[m].loai}</td><td class="r">${so(CAN[m].dt)} m²</td><td class="r"><b>${e.gia?ty(e.gia):'Hỏi admin'}</b></td></tr>`).join('')+'</tbody>'}
$('loc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{k,v}=b.dataset;if(k==='loai')return LC.dat({loai:v?[v]:[]});S.toa=v;LC.capNhat();veDs();capNhat()};
$('quy').onclick=e=>{const b=e.target.closest('button');if(b)chon(b.dataset.m,1)};
const LC=LocCan.tao({khung:map,can:()=>LocCan.tuQuy(Q,m=>CAN[m]?{loai:CAN[m].loai.replace('Penthouse ',''),dt:CAN[m].dt,tang:CAN[m].f,huong:''}:{}).filter(u=>CAN[u.ma]&&(!S.toa||CAN[u.ma].t===S.toa)),chon:m=>chon(m,1),loc:t=>{S.tap=t;S.lan++;veTg();veDs();capNhat()}});
veDs();capNhat();const m0=decodeURIComponent(location.hash.slice(1));if(CAN[m0])chon(m0,1);
window.__lop={S,oc,cam,CAN,chon,nhin,kieu,oTai,toaM,H,dem:()=>tt3.children.length};
}
