import * as T from 'three';
import {K,CX,CY,W as RW,HH as RH,H1,H,LOI,NHAN,DE,VX,VY,veTinh as vtm,TREES} from './hinh-hoc.js?v=1';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"S2-2505A":{"tt":"con|check|ban","gia":4200}}} – gia tính theo triệu. Chỉ đưa căn chuyển nhượng, không đưa tên đại lý.
const tai=(u,o)=>fetch(u,o).then(r=>r.json()),G='nen-skylake.webp?v=1';
const [DATA,MB,QF]=await Promise.all([tai('du-lieu.json?v=1'),tai('mat-bang.json?v=1'),tai('quy-hang.json',{cache:'no-cache'}).catch(()=>({}))]);
const QH=QF.can||{}, coQH=Object.keys(QH).length>0;
const $=s=>document.getElementById(s), TW=Object.keys(DATA.u);
const COL={'1PN':'#5b64b5','2PN':'#4b86cf','3PN':'#d9777c','4PN':'#8d4f93','PH':'#7a5fc0','SV':'#c99a1c'}, TT={con:['Còn hàng','#1f9d4d'],check:['Check admin','#e0ad00'],ban:['Đã bán','#8b9095']}, TEN={PH:'Penthouse',SV:'Sky villa'};
const HU={'ĐB':'Đông Bắc','ĐN':'Đông Nam','TB':'Tây Bắc','TN':'Tây Nam'};
const huong=h=>h.split('-').map(x=>HU[x]).join(', '), vs=l=>TEN[l]||l.replace(/(\d)PN (\d)VS/,'$1 phòng ngủ, $2 vệ sinh');
const so=n=>String(n).replace('.',','), tang=f=>f.replace(/^0/,'');
const THU=[...'04 05 06 07 08 09 10 11 12 12A 13 14 15A'.split(' '),...Array.from({length:27},(_,i)=>15+i+'')],tangs=t=>THU.filter(f=>DATA.u[t][f]);
// tên bản vẽ theo toà và tầng
const ban=(t,f)=>t.toLowerCase()+(t!='S1'&&['23','40','41'].includes(f)?'-'+f:'');
const ap=(a,p)=>[a[0]*p[0]+a[1]*p[1]+a[2],a[3]*p[0]+a[4]*p[1]+a[5]];
const S={t:'S2',f:null,u:null,loai:new Set,huong:new Set,dt:null};
const DT=[['Dưới 50 m²',0,50],['50 đến 70 m²',50,70],['70 đến 100 m²',70,100],['100 đến 150 m²',100,150],['Từ 150 m²',150,9999]];
const dem=a=>new Set(a.map(u=>u[1])).size; // sky villa nằm trên 2 tầng, chỉ đếm 1 lần
const loc=()=>S.loai.size||S.huong.size||S.dt!=null;
const ok=u=>(!S.loai.size||S.loai.has(u[2].split(' ')[0]))&&(!S.huong.size||u[3].split('-').some(x=>S.huong.has(x)))&&(S.dt==null||(u[5]>=DT[S.dt][1]&&u[5]<DT[S.dt][2]));
const mau=u=>{const q=QH[u[1]];return q&&TT[q.tt]?TT[q.tt][1]:coQH?'#b9bec3':COL[u[2].split(' ')[0]]};

// ---------- 3D ----------
const map=$('map');let R;
try{R=new T.WebGLRenderer({antialias:true})}catch(e){ // máy không có WebGL: hiện mặt bằng tĩnh, bảng bên vẫn dùng bình thường
  const i=document.createElement('img');i.src=G;i.alt='Tổng mặt bằng Vinhomes Skylake';R={domElement:i,shadowMap:{},setPixelRatio(){},setSize(){},render(){}};map.classList.add('tinh')}
R.setPixelRatio(Math.min(devicePixelRatio,2));map.prepend(R.domElement);
const sc=new T.Scene;sc.background=new T.Color('#cfd9df');
const cam=new T.PerspectiveCamera(38,1,2,7000);sc.fog=new T.Fog('#cfd9df',1100,3400);
sc.add(new T.HemisphereLight('#ffffff','#b9bfae',1.9));const sun=new T.DirectionalLight('#fff3df',2.1);sun.position.set(330,330,-70);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-330,right:330,top:300,bottom:-300,near:10,far:1100});sun.shadow.bias=-.0006;sun.shadow.normalBias=.3;sc.add(sun);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;
const X=p=>(p[0]-CX)/K,Z=p=>(p[1]-CY)/K;
const base=new T.Mesh(new T.PlaneGeometry(14000,14000),new T.MeshBasicMaterial({color:'#6d7a62'}));base.rotation.x=-Math.PI/2;base.position.y=-1.2;sc.add(base);
const nen=(u,vt)=>{const t=new T.TextureLoader().load(u,()=>ve());t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const o=new T.Mesh(new T.PlaneGeometry(RW/K,RH/K),new T.MeshLambertMaterial({map:t,transparent:vt,depthWrite:!vt}));o.rotation.x=-Math.PI/2;o.position.set((RW/2-CX)/K,0,(RH/2-CY)/K);o.receiveShadow=true;o.renderOrder=-1;sc.add(o);return o};
const deTex=new T.TextureLoader().load(G,()=>ve());deTex.colorSpace=T.SRGBColorSpace;deTex.anisotropy=8;
// Ảnh vệ tinh Esri quanh dự án
const VT=new T.Group,tinh=map.classList.contains('tinh');sc.add(VT);
const mb=nen('nen-op.webp?v=1',true);let mb0=null,veTinh=true;
if(!tinh){const ld=new T.TextureLoader;ld.setCrossOrigin('anonymous');
 const vung=(z,n)=>{const q=2**(18-z),cx=Math.floor((VX+400/256)/q),cy=Math.floor((VY+294/256)/q);return{q,cx,cy,k:[(cx-n)*q,(cy-n)*q,(cx+n+1)*q,(cy+n+1)*q]}};
 for(const[z,n,y,tr]of[[15,2,-1.1,17],[17,3,-.8,18],[18,3,-.45,0]]){const{q,cx,cy}=vung(z,n),k=tr&&vung(tr,3).k,N=z==15?2:8;
  for(let i=cx-n;i<=cx+n;i++)for(let j=cy-n;j<=cy+n;j++)if(!(k&&i*q>=k[0]&&j*q>=k[1]&&(i+1)*q<=k[2]&&(j+1)*q<=k[3]))ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`,t=>{toNuoc(t,z,i,j);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
   const P=[],U=[],I=[],g=new T.BufferGeometry;for(let b=0;b<=N;b++)for(let a=0;a<=N;a++){const p=vtm(((i+a/N)*q-VX)*256,((j+b/N)*q-VY)*256);P.push(X(p),y,Z(p));U.push(a/N,1-b/N);if(a<N&&b<N){const o=b*(N+1)+a;I.push(o,o+N+1,o+1,o+1,o+N+1,o+N+2)}}
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);
   VT.add(new T.Mesh(g,new T.MeshBasicMaterial({map:t,side:T.DoubleSide})));ve()})}}
function doiNen(b){veTinh=b;$('vt').classList.toggle('on',b);$('vt').setAttribute('aria-pressed',b);VT.visible=mb.visible=b;$('ng').hidden=!b;if(!b&&!mb0)mb0=nen(G,false);if(mb0)mb0.visible=!b;base.material.color.set(b?'#6d7a62':'#cfd9df');ve()}
function tex(fn){const c=document.createElement('canvas');c.width=c.height=64;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const win=tex(x=>{x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='#4c6880';x.fillRect(7,8,50,45);x.fillStyle='#86a5bc';x.fillRect(7,8,50,11);x.fillStyle='#e4e9ec';x.fillRect(30,8,3,45);x.fillStyle='#c3cdd3';x.fillRect(4,44,56,3)});
const glass=tex(x=>{x.fillStyle='#f3f4f4';x.fillRect(0,0,64,64);x.fillStyle='#6b8899';x.fillRect(6,8,52,50);x.fillStyle='#8da9b8';x.fillRect(6,8,52,14)});
const MW=new T.MeshLambertMaterial({map:win,vertexColors:true}),MS=new T.MeshLambertMaterial({color:'#f6f5f2'}),MG=new T.MeshLambertMaterial({map:glass,vertexColors:true});
// lăng trụ: mặt bên có cửa sổ, mặt trên trơn
function khoi(list){const P=[],N=[],U=[],C=[],own=[];
  for(const{p,y0,y1,c,id}of list){const q=p.map(a=>new T.Vector2(X(a),Z(a))),cw=T.ShapeUtils.area(q)>0,v=cw?q:q.slice().reverse();
    const push=(x,y,z,n,u,w)=>{P.push(x,y,z);N.push(...n);U.push(u,w);C.push(c.r,c.g,c.b)};
    v.forEach((a,i)=>{const b=v[(i+1)%v.length],l=a.distanceTo(b);if(l<.05)return;const n=[(b.y-a.y)/l,0,-(b.x-a.x)/l],m=Math.max(1,Math.round(l/3.4));
      for(const[k,yy,w]of[[a,y0,0],[b,y1,1],[b,y0,0],[a,y0,0],[a,y1,1],[b,y1,1]])push(k.x,yy,k.y,n,k===a?0:m,w);own.push(id,id)});
    for(const tr of T.ShapeUtils.triangulateShape(v,[])){for(const i of[tr[0],tr[2],tr[1]])push(v[i].x,y1,v[i].y,[0,1,0],.03,.03);own.push(id)}}
  const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));b.setAttribute('uv',new T.Float32BufferAttribute(U,2));b.setAttribute('color',new T.Float32BufferAttribute(C,3));b.userData=own;return b}
const no=(p,d)=>{const c=p.reduce((s,a)=>[s[0]+a[0]/p.length,s[1]+a[1]/p.length],[0,0]);return p.map((a,i)=>{const b=p[(i+1)%p.length],z=p.at(i-1);const u=dv(z,a),v=dv(a,b),s=sg(p);return[a[0]+s*d*(u[1]+v[1])/(1+u[0]*v[0]+u[1]*v[1]),a[1]-s*d*(u[0]+v[0])/(1+u[0]*v[0]+u[1]*v[1])]})};
const dv=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]},sg=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)>0?1:-1;
const mesh=(l,m,cast=true)=>{const o=new T.Mesh(khoi(l),m);o.castShadow=cast;o.receiveShadow=true;sc.add(o);return o};
const W=new T.Color('#f4f1ea'),W2=new T.Color('#d9cfc4'),NAU=new T.Color('#8a6a58'),DO=new T.Color('#e0161c'),c0=new T.Color;
let d2=false;const F={},LAY={},ID={},FL=[],lbl=[];
// khối đế 3 tầng: mặt trên lấy hình sân vườn, bể bơi trên tổng mặt bằng
for(const p of DE){mesh([{p,y0:0,y1:4.6,c:NAU},{p,y0:4.6,y1:9.7,c:W},{p,y0:9.7,y1:H1-.1,c:W}],MG);const q=p.map(a=>new T.Vector2(X(a),-Z(a))),g=new T.ShapeGeometry(new T.Shape(q)),v=g.attributes.position,u=g.attributes.uv;
 for(let i=0;i<v.count;i++)u.setXY(i,(v.getX(i)*K+CX)/RW,1-(-v.getY(i)*K+CY)/RH);const o=new T.Mesh(g,new T.MeshLambertMaterial({map:deTex}));o.rotation.x=-Math.PI/2;o.position.y=H1;o.receiveShadow=true;sc.add(o)}
for(const t of TW){F[t]={};LAY[t]={};const fs=tangs(t);let y=H1+.15;
  fs.forEach(f=>{const us=DATA.u[t][f],bv=MB[ban(t,f)],L=LAY[t][f]={foot:bv.f.map(q=>ap(bv.a,q)),poly:Object.fromEntries(Object.entries(bv.c).map(([k,p])=>[k,p.map(q=>ap(bv.a,q))]))};us.forEach(u=>ID[u[1]]||(ID[u[1]]={u,t,f}));
    const m=mesh(us.map(u=>({p:L.poly[u[0]],y0:y,y1:y+H-.3,c:W,id:u[1]})),MW);
    const loi=mesh([{p:no(L.foot,-2.2),y0:y,y1:y+H-.36,c:W}],MS,false),san=mesh([{p:no(L.foot,1.2),y0:y+H-.3,y1:y+H,c:W}],MS);
    F[t][f]={m,loi,san,y};FL.push(m,loi);y+=H});
  F[t].tum=mesh([{p:LOI[t],y0:y,y1:y+6,c:W2}],MS);
  const b=document.createElement('button');b.className='lb';b.textContent=t;b.onclick=()=>chonToa(t);map.append(b);
  lbl.push({b,t,v:new T.Vector3(X(NHAN[t]),y+10,Z(NHAN[t]))})}
{const ta=new T.InstancedMesh(new T.IcosahedronGeometry(3.2,1),new T.MeshLambertMaterial({color:'#4f8a43'}),TREES.length),tb=new T.InstancedMesh(new T.CylinderGeometry(.3,.4,3.4),new T.MeshLambertMaterial({color:'#7a5c43'}),TREES.length),M=new T.Matrix4;
 TREES.forEach((p,i)=>{const s=.8+(i*7%5)*.1;M.makeScale(s,s*1.15,s).setPosition(X(p),5.4,Z(p));ta.setMatrixAt(i,M);M.makeTranslation(X(p),1.7,Z(p));tb.setMatrixAt(i,M)});ta.castShadow=true;sc.add(ta,tb)}
const PH={},ANH={},MO='a6'; // MO: độ phủ màu căn lên bản vẽ gốc
const taiAnh=n=>ANH[n]||(ANH[n]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=`mb/op-${n}.webp?v=1`}));
function tamPhu(t){ // bản vẽ CĐT làm nền mờ, ranh căn + số căn + diện tích vẽ bằng nét vector trên canvas lớn cho sắc
  const o=PH[t]||(PH[t]={c:document.createElement('canvas')});if(!o.m){o.x=new T.CanvasTexture(o.c);o.x.colorSpace=T.SRGBColorSpace;o.x.anisotropy=R.capabilities?R.capabilities.getMaxAnisotropy():8;o.m=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({map:o.x,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sc.add(o.m)}return o}
function phu(t,f){const o=tamPhu(t);if(!f){o.m.visible=false;o.f=null;return}
  const n=ban(t,f),b=MB[n],[x0,y0,w,h]=b.b,us=DATA.u[t][f];o.f=f;
  taiAnh(n).then(im=>{if(o.f!=f)return;const k=S.t==t&&S.f?Math.min(innerWidth<821?2:2.8,4096/Math.max(w,h)):1.2,c=o.c,W0=Math.round(w*k),H0=Math.round(h*k);if(c.width!=W0||c.height!=H0){c.width=W0;c.height=H0;o.x.dispose()}
    const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    for(const u of us){const p=b.c[u[0]].map(q=>[(q[0]-x0)*k,(q[1]-y0)*k]),chon=u[1]==S.u,q=QH[u[1]];x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();
      if(chon){x.fillStyle='rgba(227,27,35,.5)';x.fill()}else if(loc()&&!ok(u)){x.fillStyle='rgba(255,255,255,.78)';x.fill()}else{x.fillStyle=q&&TT[q.tt]?TT[q.tt][1]+'99':b.m[u[0]]+MO;x.fill()}
      x.lineJoin='round';x.lineWidth=(chon?3.2:1.5)*k;x.strokeStyle=chon?'#e31b23':'#22262a';x.stroke();}
    const y=F[t][f].y+H-.3+.12,q=[[x0,y0],[x0+w,y0],[x0+w,y0+h],[x0,y0+h]].map(p=>ap(b.a,p)),g=o.m.geometry;
    g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[X(p),y,Z(p)]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);g.computeBoundingSphere();
    o.x.needsUpdate=true;o.m.visible=true;ve()}).catch(()=>{})}
function to(){for(const t of TW){const fs=tangs(t),cut=S.f&&(S.t==t||!d2)?(S.t==t?fs.indexOf(S.f):Math.min(fs.length-1,tangs(S.t).indexOf(S.f))):d2?fs.indexOf(t=='S1'?'36':'39'):99;F[t].tum.visible=cut==99;if(!tinh)phu(t,cut==99?null:fs[cut]);
  fs.forEach((f,n)=>{const o=F[t][f],vis=n<=cut;o.m.visible=o.loi.visible=vis;o.san.visible=vis&&n!=cut;if(!vis)return;
    const c=o.m.geometry.attributes.color,own=o.m.geometry.userData;own.forEach((id,i)=>{const u=ID[id].u;let k;
      if(id==S.u)k=DO;else if(loc())k=ok(u)?c0.set(mau(u)):W;else k=c0.set(mau(u));/* mọi tầng tô màu căn: theo bảng hàng, chưa có thì theo loại căn */
      for(let j=0;j<3;j++)c.setXYZ(i*3+j,k.r,k.g,k.b)});c.needsUpdate=true})}
  R.shadowMap.needsUpdate=true;ve()}
// ---------- máy quay ----------
// Điều khiển riêng: 1 ngón xoay và nghiêng (2D: kéo), 2 ngón phóng, kéo, vặn xoay; chuột phải hoặc Shift để kéo, lăn để phóng.
const oc={target:new T.Vector3,az:0,ph:.9,d:560,min:50,max:1300,getAzimuthalAngle(){return this.az},
  update(){this.ph=d2?.0001:Math.min(1.5,Math.max(.03,this.ph));this.d=Math.min(this.max,Math.max(this.min,this.d));for(const k of['x','z'])this.target[k]=Math.min(600,Math.max(-600,this.target[k]));
    const s=Math.sin(this.ph)*this.d;cam.position.set(this.target.x+s*Math.sin(this.az),this.target.y+Math.cos(this.ph)*this.d,this.target.z+s*Math.cos(this.az));cam.lookAt(this.target);ve()},
  xoay(dx,dy){const h=map.clientHeight;if(d2)return;this.az-=dx*5/h;this.ph-=dy*3.2/h},
  keo(dx,dy){const k=2*this.d*Math.tan(cam.fov*Math.PI/360)/map.clientHeight,s=Math.sin(this.az),c=Math.cos(this.az),f=dy*k/Math.max(.35,Math.cos(this.ph));this.target.x-=c*dx*k+s*f;this.target.z-=-s*dx*k+c*f}};
let xin=0,v3=new T.Vector3;
const ng=new Map;let dn=null,vt=null,tr=0,chuot=0;
const dung=()=>{vt=null;cancelAnimationFrame(tr)};
const truot=()=>{if(!vt)return;vt[0]*=.92;vt[1]*=.92;if(Math.hypot(...vt)<.25){vt=null;return}oc[vt[2]](vt[0],vt[1]);oc.update();tr=requestAnimationFrame(truot)};
const doi2=()=>{const[a,b]=[...ng.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,l:Math.max(10,Math.hypot(b.x-a.x,b.y-a.y)),g:Math.atan2(b.y-a.y,b.x-a.x)}};
map.addEventListener('pointerdown',e=>{if(tinh||e.target.closest('#ct,#tg,#xo'))return;
  if(e.isPrimary)ng.clear(); // ngón đầu tiên: xoá dấu vết ngón cũ nếu trình duyệt quên báo nhấc tay
  dung();ng.set(e.pointerId,{x:e.clientX,y:e.clientY,t:e.timeStamp});dn=ng.size==1?[e.clientX,e.clientY]:null;chuot=e.pointerType=='mouse'&&(e.button==2||e.button==1||e.shiftKey);
  if(e.pointerType=='mouse')e.preventDefault();document.activeElement?.blur?.()});
addEventListener('pointermove',e=>{const p=ng.get(e.pointerId);if(!p)return;if(e.pointerType=='mouse'&&!e.buttons){ng.clear();return}
  if(ng.size==1){const dx=e.clientX-p.x,dy=e.clientY-p.y;if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<7)return;dn=null;const k=d2||chuot?'keo':'xoay';oc[k](dx,dy);
    const n=Math.max(.5,(e.timeStamp-p.t)/16.7);vt=[dx/n,dy/n,k];p.x=e.clientX;p.y=e.clientY;p.t=e.timeStamp}
  else{const a=doi2();p.x=e.clientX;p.y=e.clientY;const b=doi2();let g=b.g-a.g;if(g>Math.PI)g-=2*Math.PI;if(g<-Math.PI)g+=2*Math.PI;oc.d*=a.l/b.l;oc.az+=g;oc.keo(b.x-a.x,b.y-a.y);vt=null}
  oc.update()});
const nha=e=>{if(!ng.delete(e.pointerId))return;if(ng.size){vt=null;for(const p of ng.values())p.t=e.timeStamp;return}
  if(dn&&e.type=='pointerup')cham(e);else if(vt&&e.type=='pointerup'){vt=vt.map(v=>typeof v=='number'?Math.max(-45,Math.min(45,v)):v);tr=requestAnimationFrame(truot)}dn=null};
addEventListener('pointerup',nha);addEventListener('pointercancel',nha);addEventListener('blur',()=>ng.clear());
map.addEventListener('wheel',e=>{if(tinh||e.target.closest('#tg'))return;e.preventDefault();dung();oc.d*=Math.exp(Math.max(-60,Math.min(60,e.deltaY*(e.deltaMode?20:1)))*.0035);oc.update()},{passive:false});
map.addEventListener('contextmenu',e=>e.preventDefault());
for(const k of['gesturestart','gesturechange'])map.addEventListener(k,e=>e.preventDefault(),{passive:false});
map.addEventListener('touchmove',e=>{if(!e.target.closest('#tg')&&e.cancelable)e.preventDefault()},{passive:false});
// nút xoay: giữ để xoay liên tục
{let h=0;const di={t:[-7,0],p:[7,0],l:[0,6],x:[0,-6]};const het=()=>{cancelAnimationFrame(h);h=0};
 $('xo').addEventListener('pointerdown',e=>{const k=di[e.target.closest('button')?.dataset.x];if(!k)return;e.preventDefault();dung();het();const b=()=>{oc.xoay(...k);oc.update();h=requestAnimationFrame(b)};b()});
 for(const k of['pointerup','pointercancel','blur'])addEventListener(k,het);
 $('xo').onclick=e=>{const k=di[e.target.closest('button')?.dataset.x];if(k&&!e.detail){oc.xoay(k[0]*8,k[1]*8);oc.update()}}}
// quay lại tab hoặc máy thu hồi bộ nhớ đồ hoạ: vẽ lại
const lai=()=>{if(document.hidden)return;ng.clear();cancelAnimationFrame(xin);xin=0;R.shadowMap.needsUpdate=true;ve()};
document.addEventListener('visibilitychange',lai);addEventListener('pageshow',lai);R.domElement.addEventListener('webglcontextrestored',()=>setTimeout(lai,50));
// máy yếu: tự giảm độ nét khi xoay bị giật
let truoc=0,cham3=0,net=Math.min(devicePixelRatio,2);
function doToc(t){const x=t-truoc;truoc=t;if(x>250||x<1||!(ng.size||vt))return;cham3=x>30?cham3+1:Math.max(0,cham3-1);if(cham3>12&&net>1){cham3=0;net=Math.max(1,net-.5);R.setPixelRatio(net)}}
// mã căn, diện tích nằm ngoài mép toà, có đường gióng vào căn (assets/nhan-ngoai.js)
const NN=tinh?null:NhanNgoai.tao(map,{chon:c=>chonCan(c,false),boQua:'.lb'});
function nhanCan(w,h){if(!NN)return;const t=S.t,f=S.f||(d2&&PH[t]?PH[t].f:null);if(!f){NN.dat('',null);return}
  const b=MB[ban(t,f)],y=PH[t]&&PH[t].m&&PH[t].m.geometry.attributes.position?PH[t].m.geometry.attributes.position.getY(0):F[t][f].y;
  NN.dat([t,f,S.u,[...S.loai],[...S.huong],S.dt].join('|'),DATA.u[t][f].map(u=>{const q=QH[u[1]];return{ma:u[1],ten:u[0],phu:so(u[5])+' m²'+(q&&+q.gia?'</i><i>'+(q.gia/1000).toLocaleString('vi')+' tỷ':''),tt:q&&TT[q.tt]?q.tt:'',on:u[1]==S.u,mo:loc()&&!ok(u),uu:u[1]==S.u?9:q&&q.tt=='con'?5:q&&q.tt=='check'?4:1,p:b.c[u[0]].map(p=>ap(b.a,p))}}),LAY[t][f].foot&&[LAY[t][f].foot]);
  NN.xep(p=>{v3.set(X(p),y,Z(p)).project(cam);return[(v3.x+1)/2*w,(1-v3.y)/2*h]})}
function ve(){if(!xin)xin=requestAnimationFrame(t=>{xin=0;doToc(t);R.render(sc,cam);const w=map.clientWidth,h=map.clientHeight;
  for(const l of lbl){v3.copy(l.v);if(S.f&&l.t&&!d2)v3.y=Math.min(v3.y,F[S.t][S.f].y+8);v3.project(cam);l.b.style.transform=`translate(${(v3.x+1)/2*w}px,${(1-v3.y)/2*h}px) translate(-50%,-50%)`;l.b.style.display=v3.z<1&&!(l.t==S.t&&S.f)?'':'none'}
  nhanCan(w,h);$('kim').setAttribute('transform',`rotate(${oc.getAzimuthalAngle()*180/Math.PI})`)})}
const le=()=>tinh?0:76/Math.max(map.clientWidth,300);
function xa(w=210,h=150){const a=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/a,w/2/a/cam.aspect/(1-le()))}
function nhin(tx,tz,d,dir,y=0){oc.target.set(tx,y,tz);dung();oc.d=d;oc.az=Math.atan2(dir.x,dir.z);oc.ph=Math.acos(dir.y/dir.length());oc.update()}
const D3=new T.Vector3(.8,.62,-.95),D4=new T.Vector3(.5,1.5,1),DD=new T.Vector3(0,1,.0001);
function toan(){nhin(d2?18:10,d2?0:-6,xa(d2?330:285,d2?190:255),d2?DD:D3,d2?0:52)}
function gan(t){const p=LAY[t][S.f||tangs(t)[0]].foot,c=i=>(Math.min(...p.map(a=>a[i]))+Math.max(...p.map(a=>a[i])))/2,q=[c(0),c(1)],y=!d2&&S.f?F[t][S.f].y:d2?0:70;nhin(X(q),Z(q),xa(...(S.f||d2?[124,104]:[170,205])),d2?DD:S.f?D4:D3,y)}
function kieu(b){d2=b;$('b2').classList.toggle('on',b);$('b3').classList.toggle('on',!b);$('xo').hidden=b;cam.fov=b?6:38;cam.far=b?12000:7000;cam.near=b?200:2;oc.min=b?400:50;oc.max=b?7000:1300;sc.fog=b?null:new T.Fog('#cfd9df',1100,3400);cam.updateProjectionMatrix();to();toan()}
$('b2').onclick=()=>kieu(true);$('b3').onclick=()=>kieu(false);$('br').onclick=()=>{S.f=S.u=null;toan();cap()};$('vt').onclick=()=>doiNen(!veTinh);
let first=true;const ro=new ResizeObserver(()=>{const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;R.setSize(w,h,false);if(map.classList.contains('tinh'))return;R.domElement.style.width=w+'px';R.domElement.style.height=h+'px';cam.aspect=w/h;tinh||cam.setViewOffset(w,h,-38,0,w,h);cam.updateProjectionMatrix();if(first){first=false;S.f?gan(S.t):toan()}ve()});ro.observe(map);
function cham(e){for(const l of lbl){if(!l.t||l.b.style.display=='none')continue;const q=l.b.getBoundingClientRect();if(e.clientX>q.left-4&&e.clientX<q.right+4&&e.clientY>q.top-6&&e.clientY<q.bottom+6)return chonToa(l.t)}
  const r=R.domElement.getBoundingClientRect(),rc=new T.Raycaster;
  rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=rc.intersectObjects(FL.filter(m=>m.visible))[0];if(h&&h.object.geometry.userData[h.faceIndex])chonCan(h.object.geometry.userData[h.faceIndex],false)}
// ---------- bảng bên ----------
function chonToa(t){S.t=t;S.f=S.u=null;gan(t);cap()}
function chonCan(c,bay=true){const x=ID[c];if(!x)return;const doi=S.t!=x.t,giu=!doi&&S.f&&DATA.u[x.t][S.f].some(u=>u[1]==c);S.t=x.t;if(!giu)S.f=x.f;S.u=c;window.__track&&window.__track('xem_can');if(bay||doi)gan(x.t);cap()}
const chip=(id,a,on,cb)=>{$(id).innerHTML=a.map(([k,h])=>`<button data-k="${k}" class="${on(k)?'on':''}" aria-pressed="${!!on(k)}">${h}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b){cb(b.dataset.k);cap()}}};
const bat=(s,k)=>s.has(k)?s.delete(k):s.add(k);
function phong(src,ten){const p=$('phong');p.querySelector('img').src=src;p.querySelector('img').alt=ten;p.querySelector('b').textContent=ten;p.hidden=false;p.querySelector('button').focus()}
function cap(){to();document.querySelectorAll('#toa>div').forEach(e=>e.hidden=e.dataset.toa!=(['40','41'].includes(S.f)?'PH':S.t));const D=DATA.u[S.t],fs=tangs(S.t),all=fs.flatMap(f=>D[f]);
  for(const l of lbl)if(l.t)l.b.classList.toggle('on',l.t==S.t);
  $('tabs').innerHTML=TW.map(t=>{const n=dem(Object.values(DATA.u[t]).flat().filter(ok));return`<button data-t="${t}" class="${t==S.t?'on':''}">${t}<small>${n} căn</small></button>`}).join('');$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)chonToa(b.dataset.t)};
  const f=S.f||fs[0],us=D[f],L=LAY[S.t][f];
  $('ten').textContent=`Toà ${S.t}, tầng ${tang(f)}`;$('mo').textContent=`${us.length} căn trên tầng này, cả toà ${dem(all)} căn. Tầng 1 đến 3 là trung tâm thương mại và dịch vụ. Bấm một căn để xem thông số.`;
  const tg=$('tg');if(tg.dataset.k!=S.t+(S.f||'')){tg.dataset.k=S.t+(S.f||'');
    tg.innerHTML=`<b>${S.t}</b><button data-f="" class="${S.f?'':'on'}">Cả toà</button>`+fs.slice().reverse().map(x=>`<button data-f="${x}" class="${x==S.f?'on':''}" aria-label="Tầng ${tang(x)}">${tang(x)}<small class="sl">${D[x].length}</small></button>`).join('');
    const o=tg.querySelector('.on');if(o)tg.scrollTop=o.offsetTop-tg.clientHeight/2}
  tg.onclick=e=>{const b=e.target.closest('button');if(!b)return;S.f=b.dataset.f||null;S.u=null;gan(S.t);cap()};
  chip('tang',fs.map(x=>[x,tang(x)]),x=>x==S.f,x=>{S.f=x;S.u=null;gan(S.t)});
  const bn=ban(S.t,f),bv=MB[bn],[bx,by,bw,bh]=bv.b,s=$('plan'),fz=bw/40,m=fz*1.7;
  s.setAttribute('viewBox',`${bx-m} ${by-m} ${bw+2*m} ${bh+2*m}`);
  const nh=(x,y,k,g=0)=>`<text transform="translate(${x} ${y}) rotate(${g})" font-size="${fz}" style="fill:#5c6166;stroke:none">${HU[k]}</text>`;
  s.innerHTML=`<image href="mb/op-${bn}.webp?v=1" x="${bx}" y="${by}" width="${bw}" height="${bh}"/>`+us.map(u=>{const p=bv.c[u[0]],c=p.reduce((m,a)=>[m[0]+a[0]/p.length,m[1]+a[1]/p.length],[0,0]),cl=u[1]==S.u,qh=QH[u[1]]&&TT[QH[u[1]].tt];
    return`<polygon class="u" tabindex="0" role="button" aria-label="Căn ${u[1]}" data-c="${u[1]}" points="${p.map(a=>a.join()).join(' ')}" style="${cl?'fill:#e31b2380;stroke:#e31b23;stroke-width:3':!ok(u)?'fill:#ffffffd0':qh?`fill:${qh[1]}88`:`fill:${bv.m[u[0]]}${MO}`}"/><text x="${c[0]}" y="${c[1]-fz*.4}" font-size="${fz*1.1}">${u[0]}</text><text x="${c[0]}" y="${c[1]+fz*.6}" font-size="${Math.min(fz*.8,(Math.max(...p.map(a=>a[0]))-Math.min(...p.map(a=>a[0])))/4.6)}" style="stroke-width:.18em">${Math.round(u[5])} m²</text>`}).join('')
    +nh(bx+bw/2,by-m/2,'TB')+nh(bx+bw/2,by+bh+m/2,'ĐN')+nh(bx-m/2,by+bh/2,'TN',-90)+nh(bx+bw+m/2,by+bh/2,'ĐB',90);
  s.onclick=e=>{const c=e.target.dataset.c;if(c)chonCan(c)};s.onkeydown=e=>{if(e.key=='Enter'&&e.target.dataset.c)chonCan(e.target.dataset.c)};
  const x=S.u&&us.find(u=>u[1]==S.u),Q=x&&QH[x[1]],dt=i=>x&&x[2]=='SV'?['40','41'].map(g=>so(D[g].find(u=>u[1]==x[1])[i])).join(' + ')+' m² (tầng 40 + 41)':x?(i==5&&x[6]||so(x[i]))+' m²':'';
  $('card').innerHTML=x?`<b class="m">${x[1]}</b><dl>${[['Loại căn',vs(x[2])],['Hướng ban công',huong(x[3])],['Thông thuỷ',dt(5)],['Tim tường',dt(4)],['Vị trí',`Toà ${S.t}, tầng ${tang(f)}, căn ${x[0]}`],['Chuyển nhượng',Q&&TT[Q.tt]?TT[Q.tt][0]+(+Q.gia?', '+(Q.gia/1000).toLocaleString('vi')+' tỷ':''):'Chưa có tin chuyển nhượng']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${TEN[x[2]]?'':`<button type="button" class="lay" aria-label="Phóng to mặt bằng căn ${x[1]}"><img src="layout/${(S.t+'-'+x[0]).toLowerCase()}.webp?v=1" alt="Mặt bằng căn ${x[0]} toà ${S.t}"></button>`}`:'';$('card').hidden=!x;$('card').onclick=e=>{const b=e.target.closest('.lay');if(b)phong(b.querySelector('img').src,'Căn '+x[0]+' toà '+S.t)};
  const im=$('mbt'),src=`mb/op-${bn}.webp?v=1`;
  im.onclick=()=>phong(src,`Toà ${S.t}, tầng ${tang(f)}`);
  chip('loai',Object.keys(COL).map(k=>[k,`<i style="background:${COL[k]}"></i>${TEN[k]||k}`]),k=>S.loai.has(k),k=>bat(S.loai,k));
  chip('huong',Object.entries(HU),k=>S.huong.has(k),k=>bat(S.huong,k));chip('dt',DT.map((d,i)=>[i,d[0]]),k=>S.dt===k,k=>S.dt=S.dt===+k?null:+k);
  const n=dem(TW.flatMap(t=>Object.values(DATA.u[t]).flat()).filter(ok));$('kq').textContent=loc()?`${n.toLocaleString('vi')} căn phù hợp, ${dem(all.filter(ok))} căn ở toà ${S.t}.`:'Chọn loại, hướng hoặc diện tích thông thuỷ để tô màu căn trên sa bàn.';
  const ks=D[fs[0]].map(u=>u[0]);
  $('grid').innerHTML=`<tr><th>Tầng</th>${ks.map(k=>`<th>${k}</th>`).join('')}</tr>`+fs.slice().reverse().map(f=>{const m=Object.fromEntries(D[f].map(u=>[u[0],u]));if(TEN[D[f][0][2]])return`<tr><th>${f}</th><td colspan="${ks.length}" class="ph">${D[f].map(u=>`<button data-c="${u[1]}" class="${u[1]==S.u?'sel':''} ${ok(u)?'':'off'}" style="background:${mau(u)}" aria-label="${u[1]}, tầng ${f}">${u[0]}</button>`).join('')}</td></tr>`;return`<tr><th>${tang(f)}</th>${ks.map(k=>{const u=m[k];return u?`<td class="${ok(u)?'':'off'}"><button data-c="${u[1]}" class="${u[1]==S.u?'sel':''}" style="background:${mau(u)}" aria-label="${u[1]}">${Math.round(u[5])}</button></td>`:'<td></td>'}).join('')}</tr>`}).join('');
  $('grid').onclick=e=>{const c=e.target.dataset.c;if(c)chonCan(c)}}
const TIM=Object.fromEntries(Object.keys(ID).map(c=>[c.replace(/-/g,''),c]));
$('f').onsubmit=e=>{e.preventDefault();const s=TIM[$('q').value.toUpperCase().replace(/[^0-9A-Z]/g,'')];if(s){$('q').setCustomValidity('');chonCan(s);$('q').blur();$('panel').scrollTop=0}else{$('q').setCustomValidity('Không có mã căn này. Ví dụ: S1-1202, S2-2505A, S3-SV01');$('q').reportValidity()}};
$('q').oninput=()=>$('q').setCustomValidity('');
$('phong').querySelector('button').onclick=()=>$('phong').hidden=true;addEventListener('keydown',e=>{if(e.key=='Escape')$('phong').hidden=true});
cap();
{const c=location.hash.slice(1).toUpperCase();if(ID[c])chonCan(c)}
// thanh tiêu chí tìm căn trên cùng (điện thoại): chưa có bảng hàng nên lọc trên đủ căn theo mặt bằng, giá ghi "Hỏi giá"; đang bán thì tt, giá lấy ở quy-hang.json
if(window.LocCan)LocCan.tao({khung:map,lop:'thap',them:['toa','dt'],can:()=>Object.entries(ID).map(([ma,{u,t,f}])=>{const q=QH[u[1]]||{};return{ma,ten:u[1],toaMa:t,toa:t,tang:String(f).slice(0,3).replace(/[-–].*/,''),tt:q.tt==='ban'?'na':'con',gia:q.gia?(q.gia>1e6?q.gia:q.gia*1e6):null,loai:u[2].split(' ')[0],dt:u[5],huong:u[3]}}),chon:m=>chonCan(m)});
