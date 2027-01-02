import * as T from 'three';
import {K,CX,CY,H1,H,layout,OFFICE,TREES} from './hinh-hoc.js?v=2';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"S6A0812":{"tt":"con|check|ban","gia":4200}}} – gia tính theo triệu. Chỉ đưa căn chuyển nhượng, không đưa tên đại lý.
const tai=(u,o)=>fetch(u,o).then(r=>r.json()),G='nen-symphony.webp?v=1';
const [DATA,MB,QF]=await Promise.all([tai('du-lieu.json?v=2'),tai('mat-bang.json?v=2'),tai('quy-hang.json',{cache:'no-cache'}).catch(()=>({}))]);
const QH=QF.can||{}, coQH=Object.keys(QH).length>0;
const $=s=>document.getElementById(s), TW=Object.keys(DATA.u);
const COL={'Studio':'#d98a3d','1PN':'#9a8bd0','2PN 1VS':'#6cb0dc','2PN 2VS':'#3f78bd','2PN':'#3f78bd','3PN':'#6b3f94'}, TT={con:['Còn hàng','#1f9d4d'],check:['Check admin','#e0ad00'],ban:['Đã bán','#8b9095']};
const HU={'ĐB':'Đông Bắc','ĐN':'Đông Nam','TB':'Tây Bắc','TN':'Tây Nam'};
const huong=h=>h.split('-').map(x=>HU[x]).join(', '), vs=l=>l.replace(' 1VS',', 1 vệ sinh').replace(' 2VS',', 2 vệ sinh').replace('PN',' phòng ngủ');
const so=n=>String(n).replace('.',','), tang=f=>f.replace(/^0/,'');
const THU='02 03 5A 05 06 8A 08 09 10 11 12 12A 15A 15'.split(' '),tangs=t=>THU.filter(f=>DATA.u[t][f]);
// tên bản vẽ theo toà và tầng
const ban=(t,f)=>t[1]=='6'?'s6'+t[2].toLowerCase()+'-'+({'02':2,'03':3,'5A':3,'05':5,'06':6}[f]||7):t=='S3'&&(f=='11'||f=='12')?'s3-11':t=='S5'&&!['02','03','5A','05'].includes(f)?'s5-6':t.toLowerCase();
const ap=(a,p)=>[a[0]*p[0]+a[1]*p[1]+a[2],a[3]*p[0]+a[4]*p[1]+a[5]];
// Tầng 1 = shop chân đế: tờ mặt bằng shop (mb/shop-t1.webp, cùng khung nen-symphony) trải lên nền khi chọn tầng 1. S5 tờ này vẽ tầng căn hộ nên không có.
const T1='01',coT1=t=>t!='S5',VA=2,SHOP='mb/shop-t1.webp?v=2'; // VA: bản ảnh mặt bằng tầng (tools/symphony_op_net.py)
const S={t:'S6A',f:null,u:null,loai:new Set,huong:new Set,dt:null};
const DT=[['Dưới 40 m²',0,40],['40 đến 60 m²',40,60],['60 đến 70 m²',60,70],['Từ 70 m²',70,999]];
const loc=()=>S.loai.size||S.huong.size||S.dt!=null;
const ok=u=>(!S.loai.size||S.loai.has(u[2].split(' ')[0]))&&(!S.huong.size||u[3].split('-').some(x=>S.huong.has(x)))&&(S.dt==null||(u[5]>=DT[S.dt][1]&&u[5]<DT[S.dt][2]));
const mau=u=>{const q=QH[u[1]];return q&&TT[q.tt]?TT[q.tt][1]:coQH?'#b9bec3':COL[u[2]]};

// ---------- 3D ----------
const map=$('map');let R;
try{R=new T.WebGLRenderer({antialias:true})}catch(e){ // máy không có WebGL: hiện mặt bằng tĩnh, bảng bên vẫn dùng bình thường
  const i=document.createElement('img');i.src=G;i.alt='Tổng mặt bằng Vinhomes Symphony';R={domElement:i,shadowMap:{},setPixelRatio(){},setSize(){},render(){}};map.classList.add('tinh')}
R.setPixelRatio(Math.min(devicePixelRatio,2));map.prepend(R.domElement);
const sc=new T.Scene;sc.background=new T.Color('#cfd9df');
const cam=new T.PerspectiveCamera(38,1,2,5000);sc.fog=new T.Fog('#cfd9df',700,1900);
sc.add(new T.HemisphereLight('#ffffff','#b9bfae',1.9));const sun=new T.DirectionalLight('#fff3df',2.1);sun.position.set(-140,245,155);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-190,right:190,top:190,bottom:-190,near:10,far:640});sun.shadow.bias=-.0006;sun.shadow.normalBias=.3;sc.add(sun);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;
const X=p=>(p[0]-CX)/K,Z=p=>(p[1]-CY)/K;
const base=new T.Mesh(new T.PlaneGeometry(9000,9000),new T.MeshBasicMaterial({color:'#6d7a62'}));base.rotation.x=-Math.PI/2;base.position.y=-1.2;sc.add(base);
const nen=(u,vt)=>{const t=new T.TextureLoader().load(u,()=>ve());t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const o=new T.Mesh(new T.PlaneGeometry(1580/K,1145/K),new T.MeshLambertMaterial({map:t,transparent:vt,depthWrite:!vt}));o.rotation.x=-Math.PI/2;o.position.set(0,0,-.07);o.receiveShadow=true;o.renderOrder=-1;sc.add(o);return o};
// Ảnh vệ tinh Esri: web mercator -> điểm ảnh tổng mặt bằng (căn theo đài phun nước, bể bơi, 4 sân thể thao)
const VT=new T.Group,tinh=map.classList.contains('tinh');sc.add(VT);
const mb=nen('nen-op.webp?v=1',true);let mb0=null,veTinh=true;
if(!tinh){const R0=20037508.342789244,X0=11790693.3,Y0=2397674.6,px=(x,y)=>{const dx=x-X0,dy=y-Y0;return[952.9041+2.2392363*dx-4.2443411*dy,543.2529-4.2443411*dx-2.2392363*dy]};
 const ld=new T.TextureLoader;ld.setCrossOrigin('anonymous');
 const vung=(z,n)=>{const m=2*R0/2**z,cx=Math.floor((X0+R0)/m),cy=Math.floor((R0-Y0)/m);return{m,cx,cy,k:[(cx-n)*m,(cy-n)*m,(cx+n+1)*m,(cy+n+1)*m]}};
 for(const[z,n,y,tr]of[[16,3,-1,18],[18,3,-.7,19],[19,3,-.4,0]]){const{m,cx,cy}=vung(z,n),k=tr&&vung(tr,3).k;
  for(let i=cx-n;i<=cx+n;i++)for(let j=cy-n;j<=cy+n;j++)if(!(k&&i*m>=k[0]&&j*m>=k[1]&&(i+1)*m<=k[2]&&(j+1)*m<=k[3]))ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`,t=>{toNuoc(t,z,i,j);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
   const x0=i*m-R0,y0=R0-j*m,q=[[x0,y0],[x0+m,y0],[x0+m,y0-m],[x0,y0-m]].map(p=>px(...p)),g=new T.BufferGeometry;
   g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[X(p),y,Z(p)]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);
   VT.add(new T.Mesh(g,new T.MeshBasicMaterial({map:t,side:T.DoubleSide})));ve()})}}
function doiNen(b){veTinh=b;$('vt').classList.toggle('on',b);$('vt').setAttribute('aria-pressed',b);VT.visible=mb.visible=b;$('ng').hidden=!b;if(!b&&!mb0)mb0=nen(G,false);if(mb0)mb0.visible=!b;base.material.color.set(b?'#6d7a62':'#cfd9df');ve()}
function tex(fn){const c=document.createElement('canvas');c.width=c.height=64;fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const win=tex(x=>{x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='#5f7482';x.fillRect(12,12,40,40);x.fillStyle='#8fa6b3';x.fillRect(12,12,40,9);x.fillStyle='#e9ecee';x.fillRect(31,12,3,40);x.fillRect(8,44,48,4)});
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
for(const t of TW){F[t]={};LAY[t]={};const fs=tangs(t);let y=H1;
  const l1=layout(t,fs[0],DATA.u[t][fs[0]]);
  F[t].de=[mesh([{p:no(l1.foot,2),y0:0,y1:H1-.35,c:NAU}],MG),mesh([{p:no(l1.foot,5),y0:H1-.35,y1:H1,c:W}],MS)];F[t][T1]={y:0};F[t].khung=l1.foot;
  fs.forEach((f,n)=>{const us=DATA.u[t][f],L=LAY[t][f]=layout(t,f,us),bv=MB[ban(t,f)];L.poly=Object.fromEntries(Object.entries(bv.c).map(([k,p])=>[k,p.map(q=>ap(bv.a,q))]));us.forEach(u=>ID[u[1]]={u,t,f});
    const m=mesh(us.map(u=>({p:L.poly[u[0]],y0:y,y1:y+H-.3,c:W,id:u[1]})),MW);
    const loi=mesh([{p:no(L.foot,-3),y0:y,y1:y+H-.36,c:W}],MS,false),san=mesh([{p:no(L.foot,3),y0:y+H-.3,y1:y+H,c:W}],MS);
    F[t][f]={m,loi,san,y};FL.push(m,loi);y+=H});
  const f=LAY[t][fs.at(-1)].foot,cx=(Math.min(...f.map(a=>a[0]))+Math.max(...f.map(a=>a[0])))/2,cy=(Math.min(...f.map(a=>a[1]))+Math.max(...f.map(a=>a[1])))/2;
  F[t].tum=mesh([{p:[[cx-22,cy-22],[cx+22,cy-22],[cx+22,cy+22],[cx-22,cy+22]].map(a=>t=='S5'?[a[0]-60,a[1]-5]:t[1]=='6'?[a[0]+(t=='S6A'?50:-35),a[1]-85]:a),y0:y,y1:y+2.6,c:W2}],MS);
  const b=document.createElement('button');b.className='lb';b.textContent=t;b.onclick=()=>chonToa(t);map.append(b);
  lbl.push({b,t,v:new T.Vector3(X([t=='S5'?270:cx]),y+7,Z([0,t=='S5'?220:t[1]=='6'?190:cy]))})}
{let y=H1;mesh([{p:OFFICE,y0:0,y1:H1-.3,c:NAU}],MG);const l=[];for(let i=0;i<9;i++,y+=3.9)l.push({p:OFFICE,y0:y,y1:y+3.9,c:W});mesh(l,MG);
 const b=document.createElement('span');b.className='lb vp';b.textContent='Văn phòng';map.append(b);lbl.push({b,v:new T.Vector3(X([330]),y+4,Z([0,640]))})}
{const ta=new T.InstancedMesh(new T.IcosahedronGeometry(2.5,1),new T.MeshLambertMaterial({color:'#4f8a43'}),TREES.length),tb=new T.InstancedMesh(new T.CylinderGeometry(.25,.35,3),new T.MeshLambertMaterial({color:'#7a5c43'}),TREES.length),M=new T.Matrix4;
 TREES.forEach((p,i)=>{const s=.85+(i*7%5)*.08;M.makeScale(s,s*1.15,s).setPosition(X(p),4.6,Z(p));ta.setMatrixAt(i,M);M.makeTranslation(X(p),1.5,Z(p));tb.setMatrixAt(i,M)});ta.castShadow=true;sc.add(ta,tb)}
const PH={},ANH={},MO='a6'; // MO: độ phủ màu căn lên bản vẽ gốc
const taiAnh=n=>ANH[n]||(ANH[n]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=`mb/op-${n}.webp?v=${VA}`}));
function tamPhu(t){ // bản vẽ CĐT làm nền mờ, ranh căn + số căn + diện tích vẽ bằng nét vector trên canvas lớn cho sắc
  const o=PH[t]||(PH[t]={c:document.createElement('canvas')});if(!o.m){o.x=new T.CanvasTexture(o.c);o.x.colorSpace=T.SRGBColorSpace;o.x.anisotropy=R.capabilities?R.capabilities.getMaxAnisotropy():8;o.m=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({map:o.x,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sc.add(o.m)}return o}
function phu(t,f){const o=tamPhu(t);if(!f){o.m.visible=false;o.f=null;return}
  const n=ban(t,f),b=MB[n],[x0,y0,w,h]=b.b,us=DATA.u[t][f];o.f=f;
  taiAnh(n).then(im=>{if(o.f!=f)return;const k=S.t==t&&S.f?Math.min(5,4096/Math.max(w,h)):2,c=o.c,W0=Math.round(w*k),H0=Math.round(h*k);if(c.width!=W0||c.height!=H0){c.width=W0;c.height=H0;o.x.dispose()}
    const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    for(const u of us){const p=b.c[u[0]].map(q=>[(q[0]-x0)*k,(q[1]-y0)*k]),chon=u[1]==S.u,q=QH[u[1]];x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();
      if(chon){x.fillStyle='rgba(227,27,35,.5)';x.fill()}else if(loc()&&!ok(u)){x.fillStyle='rgba(255,255,255,.78)';x.fill()}else{x.fillStyle=q&&TT[q.tt]?TT[q.tt][1]+'99':b.m[u[0]]+MO;x.fill()}
      x.lineJoin='round';x.lineWidth=(chon?3.2:1.5)*k;x.strokeStyle=chon?'#e31b23':'#22262a';x.stroke();}
    const y=F[t][f].y+H-.3+.12,q=[[x0,y0],[x0+w,y0],[x0+w,y0+h],[x0,y0+h]].map(p=>ap(b.a,p)),g=o.m.geometry;
    g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[X(p),y,Z(p)]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);g.computeBoundingSphere();
    o.x.needsUpdate=true;o.m.visible=true;ve()}).catch(()=>{})}
let tam1=null;
function shop(t){if(tinh)return;if(!t){if(tam1)tam1.visible=false;return}
  if(!tam1){const x=new T.TextureLoader().load(SHOP,()=>ve());x.colorSpace=T.SRGBColorSpace;x.anisotropy=R.capabilities?R.capabilities.getMaxAnisotropy():8;tam1=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({map:x,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));tam1.renderOrder=1;sc.add(tam1)}
  const[x0,y0,x1,y1]=khung1(t),q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],g=tam1.geometry;
  g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[X(p),.3,Z(p)]),3));g.setAttribute('uv',new T.Float32BufferAttribute(q.flatMap(p=>[(p[0]-80)/1580,1-(p[1]-17.5)/1145]),2));g.setIndex([0,3,2,0,2,1]);g.computeBoundingSphere();tam1.visible=true}
function khung1(t){const f=F[t].khung,m=46,xs=f.map(a=>a[0]),ys=f.map(a=>a[1]);return[Math.min(...xs)-m,Math.min(...ys)-m,Math.max(...xs)+m,Math.max(...ys)+m]}
function to(){const t1=S.f==T1;shop(t1?S.t:null);for(const t of TW){F[t].de.forEach(o=>o.visible=!(t1&&t==S.t));const fs=tangs(t),cut=S.t==t&&S.f?fs.indexOf(S.f):d2?fs.length-1:99;F[t].tum.visible=cut==99;if(!tinh)phu(t,cut==99?null:fs[cut]);
  fs.forEach((f,n)=>{const o=F[t][f],vis=n<=cut;o.m.visible=o.loi.visible=vis;o.san.visible=vis&&n!=cut;if(!vis)return;
    const c=o.m.geometry.attributes.color,own=o.m.geometry.userData;own.forEach((id,i)=>{const u=ID[id].u;let k;
      if(id==S.u)k=DO;else if(loc())k=ok(u)?c0.set(mau(u)):W;else k=c0.set(mau(u));/* mọi tầng tô màu căn: theo bảng hàng, chưa có thì theo loại căn */
      for(let j=0;j<3;j++)c.setXYZ(i*3+j,k.r,k.g,k.b)});c.needsUpdate=true})}
  R.shadowMap.needsUpdate=true;ve()}
// ---------- máy quay ----------
// Điều khiển riêng: 1 ngón xoay và nghiêng (2D: kéo), 2 ngón phóng, kéo, vặn xoay; chuột phải hoặc Shift để kéo, lăn để phóng.
const oc={target:new T.Vector3,az:0,ph:.9,d:360,min:40,max:800,getAzimuthalAngle(){return this.az},
  update(){this.ph=d2?.0001:Math.min(1.5,Math.max(.03,this.ph));this.d=Math.min(this.max,Math.max(this.min,this.d));for(const k of['x','z'])this.target[k]=Math.min(420,Math.max(-420,this.target[k]));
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
// máy yếu: tự giảm độ nét khi xoay bị giật, CHỈ trong lúc đang kéo; dừng tay là vẽ lại đủ nét (netDu)
const NET0=Math.min(devicePixelRatio,2);let truoc=0,cham3=0,net=NET0,netHien=NET0,netCho=0;
function netDu(){const dang=ng.size||vt,m=dang?net:NET0;if(m!=netHien){netHien=m;R.setPixelRatio(m);R.shadowMap.needsUpdate=true}clearTimeout(netCho);if(net<NET0&&dang)netCho=setTimeout(function f(){if(ng.size||vt)netCho=setTimeout(f,200);else ve()},200)}
function doToc(t){const x=t-truoc;truoc=t;if(x>250||x<1||!(ng.size||vt))return;cham3=x>30?cham3+1:Math.max(0,cham3-1);if(cham3>12&&net>1){cham3=0;net=Math.max(1,net-.5)}}
// mã căn, diện tích nằm ngoài mép toà, có đường gióng vào căn (assets/nhan-ngoai.js)
const NN=tinh?null:NhanNgoai.tao(map,{chon:c=>chonCan(c,false),boQua:'.lb'});
function nhanCan(w,h){if(!NN)return;const t=S.t,f=S.f||(d2&&PH[t]?PH[t].f:null);if(!f||f==T1){NN.dat('',null);return}
  const b=MB[ban(t,f)],y=PH[t]&&PH[t].m&&PH[t].m.geometry.attributes.position?PH[t].m.geometry.attributes.position.getY(0):F[t][f].y;
  NN.dat([t,f,S.u,[...S.loai],[...S.huong],S.dt].join('|'),DATA.u[t][f].map(u=>{const q=QH[u[1]];return{ma:u[1],ten:u[0],phu:so(u[5])+' m²'+(q&&+q.gia?'</i><i>'+(q.gia/1000).toLocaleString('vi')+' tỷ':''),tt:q&&TT[q.tt]?q.tt:'',on:u[1]==S.u,mo:loc()&&!ok(u),uu:u[1]==S.u?9:q&&q.tt=='con'?5:q&&q.tt=='check'?4:1,p:b.c[u[0]].map(p=>ap(b.a,p))}}),LAY[t][f].foot&&[LAY[t][f].foot]);
  NN.xep(p=>{v3.set(X(p),y,Z(p)).project(cam);return[(v3.x+1)/2*w,(1-v3.y)/2*h]})}
function ve(){if(!xin)xin=requestAnimationFrame(t=>{xin=0;doToc(t);netDu();R.render(sc,cam);const w=map.clientWidth,h=map.clientHeight;
  for(const l of lbl){v3.copy(l.v);if(l.t==S.t&&S.f&&l.t)v3.y=F[S.t][S.f].y+8;v3.project(cam);l.b.style.transform=`translate(${(v3.x+1)/2*w}px,${(1-v3.y)/2*h}px) translate(-50%,-50%)`;l.b.style.display=v3.z<1&&!(l.t==S.t&&S.f)?'':'none'}
  nhanCan(w,h);$('kim').setAttribute('transform',`rotate(${-45+oc.getAzimuthalAngle()*180/Math.PI})`)})}
const le=()=>tinh?0:76/Math.max(map.clientWidth,300);
function xa(w=210,h=150){const a=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/a,w/2/a/cam.aspect/(1-le()))}
function nhin(tx,tz,d,dir,y=0){oc.target.set(tx,y,tz);dung();oc.d=d;oc.az=Math.atan2(dir.x,dir.z);oc.ph=Math.acos(dir.y/dir.length());oc.update()}
const D3=new T.Vector3(.42,.78,1),D4=new T.Vector3(.16,1.5,1),D5=new T.Vector3(1,1.7,.3),DD=new T.Vector3(0,1,.0001);
function toan(){nhin(d2?-12:-12,d2?0:6,xa(d2?318:262,d2?232:192),d2?DD:D3)}
function gan(t){const l=lbl.find(x=>x.t==t);const y=!d2&&S.f?F[t][S.f].y:0;nhin(l.v.x*.95,l.v.z*.95+(t[1]=='6'?8:0),xa(...(S.f?[122,104]:[160,122])),d2?DD:S.f?(t=='S5'?D5:D4):D3,y)}
function kieu(b){d2=b;$('b2').classList.toggle('on',b);$('b3').classList.toggle('on',!b);$('xo').hidden=b;cam.fov=b?6:38;cam.far=b?9000:5000;cam.near=b?200:2;oc.min=b?400:40;oc.max=b?6000:800;sc.fog=b?null:new T.Fog('#cfd9df',700,1900);cam.updateProjectionMatrix();to();toan()}
$('b2').onclick=()=>kieu(true);$('b3').onclick=()=>kieu(false);$('br').onclick=()=>{S.f=S.u=null;toan();cap()};$('vt').onclick=()=>doiNen(!veTinh);
let first=true;const ro=new ResizeObserver(()=>{const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;R.setSize(w,h,false);if(map.classList.contains('tinh'))return;R.domElement.style.width=w+'px';R.domElement.style.height=h+'px';cam.aspect=w/h;tinh||cam.setViewOffset(w,h,-38,0,w,h);cam.updateProjectionMatrix();if(first){first=false;S.f?gan(S.t):toan()}ve()});ro.observe(map);
function cham(e){for(const l of lbl){if(!l.t||l.b.style.display=='none')continue;const q=l.b.getBoundingClientRect();if(e.clientX>q.left-4&&e.clientX<q.right+4&&e.clientY>q.top-6&&e.clientY<q.bottom+6)return chonToa(l.t)}
  const r=R.domElement.getBoundingClientRect(),rc=new T.Raycaster;
  rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=rc.intersectObjects(FL.filter(m=>m.visible))[0];if(h&&h.object.geometry.userData[h.faceIndex])chonCan(h.object.geometry.userData[h.faceIndex],false)}
// ---------- bảng bên ----------
function chonToa(t){S.t=t;S.f=S.u=null;gan(t);cap()}
function chonCan(c,bay=true){const x=ID[c];if(!x)return;const doi=S.t!=x.t;S.t=x.t;S.f=x.f;S.u=c;window.__track&&window.__track('xem_can');if(bay||doi)gan(x.t);cap()}
const chip=(id,a,on,cb)=>{$(id).innerHTML=a.map(([k,h])=>`<button data-k="${k}" class="${on(k)?'on':''}" aria-pressed="${!!on(k)}">${h}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b){cb(b.dataset.k);cap()}}};
const bat=(s,k)=>s.has(k)?s.delete(k):s.add(k);
function cap(){to();const D=DATA.u[S.t],fs=tangs(S.t),all=fs.flatMap(f=>D[f]);
  for(const l of lbl)if(l.t)l.b.classList.toggle('on',l.t==S.t);
  $('tabs').innerHTML=TW.map(t=>{const n=Object.values(DATA.u[t]).flat().filter(ok).length;return`<button data-t="${t}" class="${t==S.t?'on':''}">${t}<small>${n} căn</small></button>`}).join('');$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)chonToa(b.dataset.t)};
  const t1=S.f==T1,f=t1?fs[0]:S.f||fs[0],us=D[f],L=LAY[S.t][f];
  $('ten').textContent=t1?`Toà ${S.t}, tầng 1: shop chân đế`:`Toà ${S.t}, tầng ${tang(f)}`;$('mo').textContent=t1?`${DATA.shops[S.t]} shop ở tầng 1. Mã shop và diện tích in trên sơ đồ, bấm "Phóng to" để xem cả dự án.`:`${us.length} căn trên tầng này, cả toà ${all.length} căn và ${DATA.shops[S.t]} shop tầng 1. Bấm một căn để xem thông số.`;
  const tg=$('tg');if(tg.dataset.k!=S.t+(S.f||'')){tg.dataset.k=S.t+(S.f||'');
    tg.innerHTML=`<b>${S.t}</b><button data-f="" class="${S.f?'':'on'}">Cả toà</button>`+fs.slice().reverse().map(x=>`<button data-f="${x}" class="${x==S.f?'on':''}" aria-label="Tầng ${tang(x)}">${tang(x)}<small class="sl">${D[x].length}</small></button>`).join('')+(coT1(S.t)?`<button data-f="${T1}" class="${t1?'on':''}" aria-label="Tầng 1, shop chân đế">1<small class="sl">shop</small></button>`:'');
    const o=tg.querySelector('.on');if(o)tg.scrollTop=o.offsetTop-tg.clientHeight/2}
  tg.onclick=e=>{const b=e.target.closest('button');if(!b)return;S.f=b.dataset.f||null;S.u=null;gan(S.t);cap()};
  chip('tang',(coT1(S.t)?[[T1,'1 (shop)']]:[]).concat(fs.map(x=>[x,tang(x)])),x=>x==S.f,x=>{S.f=x;S.u=null;gan(S.t)});
  const bn=ban(S.t,f),bv=MB[bn],[bx,by,bw,bh]=bv.b,s=$('plan'),fz=Math.max(11,bw/52),q=S.t[1]!='6',m=fz*1.7;
  if(t1){const[x0,y0,x1,y1]=khung1(S.t);s.setAttribute('viewBox',`${x0} ${y0} ${x1-x0} ${y1-y0}`);s.innerHTML=`<image href="${SHOP}" x="80" y="17.5" width="1580" height="1145"/>`;s.onclick=s.onkeydown=null;const n=s.parentElement;(n.__nn||[]).forEach(e=>e.remove());n.__nn=null;s.style.maxWidth=s.style.minWidth='';s.style.width=`min(100%,calc(78vh*${(x1-x0)/(y1-y0)}))`;s.style.margin='0 auto'}else{if(s.style.width.startsWith('min('))s.style.width=s.style.margin='';
  s.setAttribute('viewBox',`${bx} ${by-m} ${bw} ${bh+2*m}`);
  const ten=q?['TB','ĐN']:['ĐB','TN'],nh=(y,k)=>`<text x="${bx+bw/2}" y="${y}" font-size="${fz}" style="fill:#5c6166;stroke:none">${HU[k]}</text>`;
  s.innerHTML=`<image href="mb/op-${bn}.webp?v=${VA}" x="${bx}" y="${by}" width="${bw}" height="${bh}"/>`+us.map(u=>{const p=bv.c[u[0]],c=p.reduce((m,a)=>[m[0]+a[0]/p.length,m[1]+a[1]/p.length],[0,0]),cl=u[1]==S.u,qh=QH[u[1]]&&TT[QH[u[1]].tt];
    return`<polygon class="u" tabindex="0" role="button" aria-label="Căn ${u[1]}" data-c="${u[1]}" points="${p.map(a=>a.join()).join(' ')}" style="${cl?'fill:#e31b2380;stroke:#e31b23;stroke-width:3':!ok(u)?'fill:#ffffffd0':qh?`fill:${qh[1]}88`:`fill:${bv.m[u[0]]}${MO}`}"/><text x="${c[0]}" y="${c[1]-fz*.4}" font-size="${fz*1.1}">${u[0]}</text><text x="${c[0]}" y="${c[1]+fz*.6}" font-size="${Math.min(fz*.66,(Math.max(...p.map(a=>a[0]))-Math.min(...p.map(a=>a[0])))/4.6)}" style="stroke-width:.18em">${so(u[5])} m²</text>`}).join('')
    +nh(by-m/2,ten[0])+nh(by+bh+m/2,ten[1]);
  s.onclick=e=>{const c=e.target.dataset.c;if(c)chonCan(c)};s.onkeydown=e=>{if(e.key=='Enter'&&e.target.dataset.c)chonCan(e.target.dataset.c)}}
  const x=S.u&&ID[S.u].u,Q=x&&QH[x[1]];
  $('card').innerHTML=x?`<b class="m">${x[1]}</b><dl>${[['Loại căn',vs(x[2])],['Hướng',huong(x[3])],['Thông thuỷ',so(x[5])+' m²'],['Tim tường',so(x[4])+' m²'],['Vị trí',`Toà ${S.t}, tầng ${tang(f)}, căn ${x[0]}`],['Chuyển nhượng',Q&&TT[Q.tt]?TT[Q.tt][0]+(+Q.gia?', '+(Q.gia/1000).toLocaleString('vi')+' tỷ':''):'Chưa có tin chuyển nhượng']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:'';$('card').hidden=!x;
  const im=$('mbt'),src=t1?SHOP:`mb/${bn.replace(/^s6[ab]/,'s6')}.webp?v=${VA}`;
  im.onclick=()=>{$('phong').querySelector('img').src=src;$('phong').querySelector('b').textContent=t1?'Mặt bằng shop chân đế tầng 1':`Toà ${S.t}, tầng ${tang(f)}`;$('phong').hidden=false;$('phong').querySelector('button').focus()};
  chip('loai',['Studio','1PN','2PN','3PN'].map(k=>[k,`<i style="background:${COL[k]}"></i>${k}`]),k=>S.loai.has(k),k=>bat(S.loai,k));
  chip('huong',Object.entries(HU),k=>S.huong.has(k),k=>bat(S.huong,k));chip('dt',DT.map((d,i)=>[i,d[0]]),k=>S.dt===k,k=>S.dt=S.dt===+k?null:+k);
  const n=TW.flatMap(t=>Object.values(DATA.u[t]).flat()).filter(ok).length;$('kq').textContent=loc()?`${n.toLocaleString('vi')} căn phù hợp, ${all.filter(ok).length} căn ở toà ${S.t}.`:'Chọn loại, hướng hoặc diện tích thông thuỷ để tô màu căn trên sa bàn.';
  const ks=D[fs[0]].map(u=>u[0]);
  $('grid').innerHTML=`<tr><th>Tầng</th>${ks.map(k=>`<th>${k}</th>`).join('')}</tr>`+fs.slice().reverse().map(f=>{const m=Object.fromEntries(D[f].map(u=>[u[0],u]));return`<tr><th>${tang(f)}</th>${ks.map(k=>{const u=m[k];return u?`<td class="${ok(u)?'':'off'}"><button data-c="${u[1]}" class="${u[1]==S.u?'sel':''}" style="background:${mau(u)}" aria-label="${u[1]}">${Math.round(u[5])}</button></td>`:'<td></td>'}).join('')}</tr>`}).join('');
  $('grid').onclick=e=>{const c=e.target.dataset.c;if(c)chonCan(c)}}
$('f').onsubmit=e=>{e.preventDefault();const s=$('q').value.toUpperCase().replace(/[^0-9A-Z]/g,'');if(ID[s]){$('q').setCustomValidity('');chonCan(s);$('q').blur();$('panel').scrollTop=0}else{$('q').setCustomValidity('Không có mã căn này. Ví dụ: S10206, S6A0812');$('q').reportValidity()}};
$('q').oninput=()=>$('q').setCustomValidity('');
$('phong').querySelector('button').onclick=()=>$('phong').hidden=true;addEventListener('keydown',e=>{if(e.key=='Escape')$('phong').hidden=true});
cap();
{const c=location.hash.slice(1).toUpperCase(),m=c.match(/^(S\d[AB]?)-1$/);if(ID[c])chonCan(c);else if(m&&F[m[1]]&&coT1(m[1])){S.t=m[1];S.f=T1;gan(S.t);cap()}}
// thanh tiêu chí tìm căn trên cùng (điện thoại): chưa có bảng hàng nên lọc trên đủ căn theo mặt bằng, giá ghi "Hỏi giá"; đang bán thì tt, giá lấy ở quy-hang.json
if(window.LocCan)LocCan.tao({khung:map,lop:'thap',them:['toa','dt'],can:()=>Object.entries(ID).map(([ma,{u,t,f}])=>{const q=QH[u[1]]||{};return{ma,ten:u[1].includes('-')?u[1]:u[1].slice(0,t.length)+'-'+u[1].slice(t.length),toaMa:t,toa:t,tang:String(f).slice(0,3).replace(/[-–].*/,''),tt:q.tt==='ban'?'na':'con',gia:q.gia?(q.gia>1e6?q.gia:q.gia*1e6):null,loai:u[2].split(' ')[0],dt:u[5],huong:u[3]}}),chon:m=>chonCan(m)});
