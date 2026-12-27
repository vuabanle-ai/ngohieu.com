// Sa bàn Vinhomes West Point: 3 toà West 1, West 2, West 3 và khối đế, ghép ảnh vệ tinh Esri.
// du-lieu.json: u[toà][tầng] = [số căn, mã, loại, hướng, tim tường, thông thuỷ, kiểu (o officetel, d dual key, c căn hộ), diện tích 2 tầng duplex]; ban[toà][tầng] = bản vẽ.
// mat-bang.json: ranh căn theo điểm ảnh bản vẽ, a = phép đổi sang điểm ảnh tổng mặt bằng (trên = Tây Bắc).
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"W31605":{"tt":"con|check|ban","gia":7200}}} – gia tính theo triệu. Chỉ đưa căn chuyển nhượng, không đưa tên đại lý.
import * as T from 'three';
import { toNuoc } from '/assets/mat-nuoc.js?v=17';
const K=6.43,CX=800,CY=400,GOC=36.4; // K: số điểm ảnh tổng mặt bằng trên 1 m; GOC: Bắc lệch phải so với cạnh trên
const V='?v=1',tai=(u,o)=>fetch(u,o).then(r=>r.json());
const [DATA,MB,QF]=await Promise.all([tai('du-lieu.json'+V),tai('mat-bang.json'+V),tai('quy-hang.json',{cache:'no-cache'}).catch(()=>({}))]);
const QH=QF.can||{}, coQH=Object.keys(QH).length>0;
const $=s=>document.getElementById(s), TW=Object.keys(DATA.u);
const COL={'Studio':'#c9a400','2PN':'#7a66c2','3PN':'#4f9440','4PN':'#d07f12','Duplex':'#3a78c2'}, TT={con:['Còn hàng','#1f9d4d'],check:['Check admin','#e0ad00'],ban:['Đã bán','#8b9095']};
const HU={'ĐB':'Đông Bắc','ĐN':'Đông Nam','TB':'Tây Bắc','TN':'Tây Nam'};
const huong=h=>h.split('-').map(x=>HU[x]).join(', '), vs=l=>l.replace('PN',' phòng ngủ');
const so=n=>String(n).replace('.',','), tang=f=>f=='38'?'38–39':f.replace(/^0/,''), ma=c=>c.slice(0,2)+'-'+c.slice(2);
const THU='02 03 5A 05 06 8A 08 09 10 11A 11 12 15A 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38'.split(' '),tangs=t=>THU.filter(f=>DATA.u[t][f]);
const KIEU={o:'Officetel tiêu chuẩn',d:'Officetel dual key',c:'Căn hộ'},CAO={W1:39,W2:39,W3:35};
const TONG={W1:'407 căn',W2:'452 căn',W3:'442 căn'};
const ban=(t,f)=>DATA.ban[t][f];
// cốt sàn theo bản vẽ: tầng 5 cao 18,2 m, tầng 38 toà West 2 cốt +125,4 m, mỗi tầng 3,25 m
const DE=18.2,cot=(t,f)=>{const i=THU.indexOf(f);if(t=='W3')return 5.2+i*3.25;return i<3?5.2+i*13/3:DE+(i-3)*3.25},caoT=(t,f)=>f=='38'?6.5:t!='W3'&&THU.indexOf(f)<3?13/3:3.25;
const ap=(a,p)=>[a[0]*p[0]+a[1]*p[1]+a[2],a[3]*p[0]+a[4]*p[1]+a[5]];
const S={t:'W1',f:null,u:null,loai:new Set,huong:new Set,dt:null};
const DT=[['Dưới 50 m²',0,50],['50 đến 70 m²',50,70],['70 đến 100 m²',70,100],['Từ 100 m²',100,9999]];
const loc=()=>S.loai.size||S.huong.size||S.dt!=null;
const ok=u=>(!S.loai.size||S.loai.has(u[2]))&&(!S.huong.size||u[3].split('-').some(x=>S.huong.has(x)))&&(S.dt==null||(u[5]>=DT[S.dt][1]&&u[5]<DT[S.dt][2]));
const mau=u=>{const q=QH[u[1]];return q&&TT[q.tt]?TT[q.tt][1]:coQH?'#b9bec3':COL[u[2]]};

// ---------- 3D ----------
const map=$('map');let R;
try{R=new T.WebGLRenderer({antialias:true})}catch(e){ // máy không có WebGL: hiện mặt bằng tĩnh, bảng bên vẫn dùng bình thường
  const i=document.createElement('img');i.src='nen-west-point.webp'+V;i.alt='Tổng mặt bằng Vinhomes West Point';R={domElement:i,shadowMap:{},setPixelRatio(){},setSize(){},render(){}};map.classList.add('tinh')}
R.setPixelRatio(Math.min(devicePixelRatio,2));map.prepend(R.domElement);
const sc=new T.Scene;sc.background=new T.Color('#cfd9df');
const cam=new T.PerspectiveCamera(38,1,2,5000);sc.fog=new T.Fog('#cfd9df',1100,3000);
sc.add(new T.HemisphereLight('#ffffff','#b9bfae',1.9));const sun=new T.DirectionalLight('#fff3df',2.1);sun.position.set(-230,330,210);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-260,right:260,top:260,bottom:-260,near:10,far:900});sun.shadow.bias=-.0006;sun.shadow.normalBias=.3;sc.add(sun);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;
const X=p=>(p[0]-CX)/K,Z=p=>(p[1]-CY)/K;
const base=new T.Mesh(new T.PlaneGeometry(9000,9000),new T.MeshBasicMaterial({color:'#6d7a62'}));base.rotation.x=-Math.PI/2;base.position.y=-1.2;sc.add(base);
// x0,y0,w,h: khung ảnh theo điểm ảnh tổng mặt bằng
const nen=(u,vt,x0,y0,w,h)=>{const t=new T.TextureLoader().load(u,()=>ve());t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const o=new T.Mesh(new T.PlaneGeometry(w/K,h/K),new T.MeshLambertMaterial({map:t,transparent:vt,depthWrite:!vt}));o.rotation.x=-Math.PI/2;o.position.set((x0+w/2-CX)/K,-.07,(y0+h/2-CY)/K);o.receiveShadow=true;o.renderOrder=-1;sc.add(o);return o};
// Ảnh vệ tinh Esri: web mercator -> điểm ảnh tổng mặt bằng (căn theo góc toà, mái hầm, 3 hồ nước)
const VT=new T.Group,tinh=map.classList.contains('tinh');sc.add(VT);
const mb=nen('nen-op.webp'+V,true,40,-80,1682,886);let mb0=null,veTinh=true;
if(!tinh){const R0=20037508.342789244,X0=11775980,Y0=2393270,px=(x,y)=>{const dx=x-X0,dy=y-Y0;return[864.1843+4.8744528*dx+3.5952661*dy,281.8594+3.5952661*dx-4.8744528*dy]};
 const ld=new T.TextureLoader;ld.setCrossOrigin('anonymous');
 const vung=(z,n)=>{const m=2*R0/2**z,cx=Math.floor((X0+R0)/m),cy=Math.floor((R0-Y0)/m);return{m,cx,cy,k:[(cx-n)*m,(cy-n)*m,(cx+n+1)*m,(cy+n+1)*m]}};
 const nhe=innerWidth<820,lop=nhe?[[15,2,-1.1,17],[17,2,-.7,19],[19,3,-.4,0]]:[[15,2,-1.1,17],[17,3,-.7,19],[19,5,-.4,0]],soO=Object.fromEntries(lop.map(l=>[l[0],l[1]]));
 for(const[z,n,y,tr]of lop){const{m,cx,cy}=vung(z,n),k=tr&&vung(tr,soO[tr]).k;
  for(let i=cx-n;i<=cx+n;i++)for(let j=cy-n;j<=cy+n;j++)if(!(k&&i*m>=k[0]&&j*m>=k[1]&&(i+1)*m<=k[2]&&(j+1)*m<=k[3]))ld.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${j}/${i}`,t=>{toNuoc(t,z,i,j);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
   const x0=i*m-R0,y0=R0-j*m,q=[[x0,y0],[x0+m,y0],[x0+m,y0-m],[x0,y0-m]].map(p=>px(...p)),g=new T.BufferGeometry;
   g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[X(p),y,Z(p)]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);
   VT.add(new T.Mesh(g,new T.MeshBasicMaterial({map:t,side:T.DoubleSide})));ve()})}}
function doiNen(b){veTinh=b;$('vt').classList.toggle('on',b);$('vt').setAttribute('aria-pressed',b);VT.visible=mb.visible=b;$('ng').hidden=!b;if(!b&&!mb0)mb0=nen('nen-west-point.webp'+V,false,40,15,1532,791);if(mb0)mb0.visible=!b;base.material.color.set(b?'#6d7a62':'#cfd9df');ve()}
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
const tamp=p=>{let a=0,x=0,y=0;p.forEach((q,i)=>{const b=p[(i+1)%p.length],c=q[0]*b[1]-b[0]*q[1];a+=c;x+=(q[0]+b[0])*c;y+=(q[1]+b[1])*c});return[x/3/a,y/3/a]};
const BOX={W1:[886,447,1307,585],W2:[601,92,1056,236],W3:[291,85,440,577]},hcn=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
for(const t of TW){F[t]={};LAY[t]={};const fs=tangs(t),[bx0,by0,bx1,by1]=BOX[t],cx=(bx0+bx1)/2,cy=(by0+by1)/2;let y=cot(t,fs[0]);
  mesh([{p:hcn(bx0-5,by0-5,bx1+5,by1+5),y0:0,y1:5,c:NAU}],MG);mesh([{p:hcn(bx0-9,by0-9,bx1+9,by1+9),y0:4.85,y1:5.2,c:W}],MS);
  if(t=='W2')mesh([0,1,2].map(i=>({p:hcn(bx0-3,by0-3,bx1+3,by1+3),y0:5.2+i*13/3,y1:5.2+(i+1)*13/3,c:W})),MG);
  fs.forEach(f=>{const us=DATA.u[t][f],bv=MB[ban(t,f)],h=caoT(t,f);y=cot(t,f);
    const L=LAY[t][f]={foot:bv.foot,poly:Object.fromEntries(Object.entries(bv.c).map(([k,p])=>[k,p.map(q=>ap(bv.a,q))]))};us.forEach(u=>ID[u[1]]={u,t,f});
    // duplex: mỗi căn 2 tầng cửa sổ
    const m=mesh(us.flatMap(u=>f=='38'?[0,1].map(i=>({p:L.poly[u[0]],y0:y+i*3.25,y1:y+i*3.25+3.25-(i?.3:0),c:W,id:u[1]})):[{p:L.poly[u[0]],y0:y,y1:y+h-.3,c:W,id:u[1]}]),MW);
    const ds=[{p:no(L.foot,-3),y0:y,y1:y+h-.36,c:W}];if(t=='W1'&&THU.indexOf(f)<3)ds.push({p:hcn(bx0,by0,bx1,by0+69),y0:y,y1:y+h-.34,c:W});
    const loi=mesh(ds,ds.length>1?MG:MS,false),san=mesh([{p:no(L.foot,2),y0:y+h-.3,y1:y+h,c:W}],MS);
    F[t][f]={m,loi,san,y,h};FL.push(m,loi);y+=h});
  const r=t=='W3'?[cx-40,cy-48,cx+74,cy+46]:t=='W1'?[cx-58,by0,cx+18,by0+72]:[cx-58,by1-72,cx+18,by1];
  F[t].tum=mesh([{p:hcn(...r),y0:y,y1:y+4.5,c:W2}],MS);
  const b=document.createElement('button');b.className='lb';b.textContent='West '+t[1];b.onclick=()=>chonToa(t);map.append(b);
  lbl.push({b,t,v:new T.Vector3(X([cx]),y+10,Z([0,cy]))})}
// khối đế thương mại nối West 1 với West 2, mái là vườn và bể bơi theo tổng mặt bằng
{const p=[[686,232],[1060,232],[1060,158],[1310,158],[1310,450],[890,450],[890,503],[686,503]];
 mesh([0,1,2,3].map(i=>({p,y0:i?5.2+(i-1)*13/3:0,y1:i?5.2+i*13/3:5.2,c:i?W:NAU})),MG);
 const v=p.map(q=>new T.Vector2(...q)),P=[],U=[];for(const tr of T.ShapeUtils.triangulateShape(v,[]))for(const i of tr){P.push(X(p[i]),DE+.12,Z(p[i]));U.push((p[i][0]-40)/1532,1-(p[i][1]-15)/791)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();
 const x=new T.TextureLoader().load('nen-west-point.webp'+V,()=>ve());x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;const o=new T.Mesh(g,new T.MeshLambertMaterial({map:x,side:T.DoubleSide}));o.receiveShadow=true;sc.add(o);
 // mái vòm bể bơi bốn mùa
 const n=16,q=[],ux=[];for(let i=0;i<n;i++)for(const[a,b]of[[i,i+1]]){const f=k=>{const w=k/n*Math.PI;return[341+57*-Math.cos(w),DE+.2+4.6*Math.sin(w)]},[z0,y0]=f(a),[z1,y1]=f(b),x0=X([712]),x1=X([882]);q.push(x0,y0,(z0-CY)/K,x0,y1,(z1-CY)/K,x1,y0,(z0-CY)/K,x1,y0,(z0-CY)/K,x0,y1,(z1-CY)/K,x1,y1,(z1-CY)/K)}
 const gg=new T.BufferGeometry;gg.setAttribute('position',new T.Float32BufferAttribute(q,3));gg.computeVertexNormals();sc.add(new T.Mesh(gg,new T.MeshPhongMaterial({color:'#8fd0e6',transparent:true,opacity:.5,side:T.DoubleSide,shininess:80})))}
for(const[n,x,y]of[['Đường Phạm Hùng',1590,620],['Đường Đỗ Đức Dục',800,850],['Bảo tàng Hà Nội',660,1620],['Trung tâm Hội nghị Quốc gia',-400,3888],['Bể bơi, vườn trên mái đế',800,341]]){const b=document.createElement('span');b.className='lb vp';b.textContent=n;map.append(b);lbl.push({b,v:new T.Vector3((x-CX)/K,n[0]=='B'&&n[1]=='ể'?DE+7:2,(y-CY)/K)})}
const PH={},ANH={},MO='a6'; // MO: độ phủ màu căn lên bản vẽ gốc
const taiAnh=n=>ANH[n]||(ANH[n]=new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=`mb/op-${n}.webp${V}`}));
function tamPhu(t){ // bản vẽ CĐT làm nền mờ, ranh căn + số căn + diện tích vẽ bằng nét vector trên canvas lớn cho sắc
  const o=PH[t]||(PH[t]={c:document.createElement('canvas')});if(!o.m){o.x=new T.CanvasTexture(o.c);o.x.colorSpace=T.SRGBColorSpace;o.x.anisotropy=R.capabilities?R.capabilities.getMaxAnisotropy():8;o.m=new T.Mesh(new T.BufferGeometry,new T.MeshBasicMaterial({map:o.x,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));sc.add(o.m)}return o}
function phu(t,f){const o=tamPhu(t);if(!f){o.m.visible=false;o.f=null;return}
  const n=ban(t,f),b=MB[n],[x0,y0,w,h]=b.b,us=DATA.u[t][f];o.f=f;
  taiAnh(n).then(im=>{if(o.f!=f)return;const k=S.t==t&&S.f?Math.min(4,4096/Math.max(w,h)):2,c=o.c,W0=Math.round(w*k),H0=Math.round(h*k);if(c.width!=W0||c.height!=H0){c.width=W0;c.height=H0;o.x.dispose()}
    const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    for(const u of us){const p=b.c[u[0]].map(q=>[(q[0]-x0)*k,(q[1]-y0)*k]),chon=u[1]==S.u,q=QH[u[1]];x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();
      if(chon){x.fillStyle='rgba(227,27,35,.5)';x.fill()}else if(loc()&&!ok(u)){x.fillStyle='rgba(255,255,255,.78)';x.fill()}else{x.fillStyle=q&&TT[q.tt]?TT[q.tt][1]+'99':b.m[u[0]]+MO;x.fill()}
      x.lineJoin='round';x.lineWidth=(chon?3.2:1.5)*k;x.strokeStyle=chon?'#e31b23':'#22262a';x.stroke();}
    const y=F[t][f].y+F[t][f].h-.3+.12,q=[[x0,y0],[x0+w,y0],[x0+w,y0+h],[x0,y0+h]].map(p=>ap(b.a,p)),g=o.m.geometry;
    g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[X(p),y,Z(p)]),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));g.setIndex([0,3,2,0,2,1]);g.computeBoundingSphere();
    o.x.needsUpdate=true;o.m.visible=true;ve()}).catch(()=>{})}
function to(){for(const t of TW){const fs=tangs(t),cut=S.t==t&&S.f?fs.indexOf(S.f):S.f?fs.findLastIndex(f=>F[t][f].y<=F[S.t][S.f].y+1):d2?fs.length-1:99;/* toà khác hạ ngang tầng đang xem cho khỏi che */F[t].tum.visible=cut==99;if(!tinh)phu(t,cut==99?null:fs[cut]);
  fs.forEach((f,n)=>{const o=F[t][f],vis=n<=cut;o.m.visible=o.loi.visible=vis;o.san.visible=vis&&n!=cut;if(!vis)return;
    const c=o.m.geometry.attributes.color,own=o.m.geometry.userData;own.forEach((id,i)=>{const u=ID[id].u;let k;
      if(id==S.u)k=DO;else if(loc())k=ok(u)?c0.set(mau(u)):W;else k=c0.set(mau(u));/* mọi tầng tô màu căn: theo bảng hàng, chưa có thì theo loại căn */
      for(let j=0;j<3;j++)c.setXYZ(i*3+j,k.r,k.g,k.b)});c.needsUpdate=true})}
  R.shadowMap.needsUpdate=true;ve()}
// ---------- máy quay ----------
// Điều khiển riêng: 1 ngón xoay và nghiêng (2D: kéo), 2 ngón phóng, kéo, vặn xoay; chuột phải hoặc Shift để kéo, lăn để phóng.
const oc={target:new T.Vector3,az:0,ph:.9,d:360,min:40,max:1300,getAzimuthalAngle(){return this.az},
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
  for(const l of lbl){v3.copy(l.v);v3.project(cam);l.b.style.transform=`translate(${(v3.x+1)/2*w}px,${(1-v3.y)/2*h}px) translate(-50%,-50%)`;l.b.style.display=v3.z<1&&(l.t?!(l.t==S.t&&S.f):!S.f)?'':'none'}
  nhanCan(w,h);$('kim').setAttribute('transform',`rotate(${GOC+oc.getAzimuthalAngle()*180/Math.PI})`)})}
const le=()=>tinh?0:76/Math.max(map.clientWidth,300);
function xa(w=210,h=150){const a=Math.tan(cam.fov*Math.PI/360);return Math.max(h/2/a,w/2/a/cam.aspect/(1-le()))}
function nhin(tx,tz,d,dir,y=0){oc.target.set(tx,y,tz);dung();oc.d=d;oc.az=Math.atan2(dir.x,dir.z);oc.ph=Math.acos(dir.y/dir.length());oc.update()}
const D3=new T.Vector3(.42,.78,1),D4=new T.Vector3(.16,1.5,1),D5=new T.Vector3(1,1.7,.3),DD=new T.Vector3(0,1,.0001);
function toan(){nhin(d2?0:4,d2?0:0,xa(d2?292:330,d2?158:270),d2?DD:D3,d2?0:44)}
function gan(t){const l=lbl.find(x=>x.t==t),y=d2?0:S.f?F[t][S.f].y:62;nhin(l.v.x,l.v.z,xa(...(S.f?(t=='W3'?[62,92]:[92,62]):d2?[110,96]:[190,185])),d2?DD:S.f?D4:D3,y)}
function kieu(b){d2=b;$('b2').classList.toggle('on',b);$('b3').classList.toggle('on',!b);$('xo').hidden=b;cam.fov=b?6:38;cam.far=b?9000:5000;cam.near=b?200:2;oc.min=b?400:40;oc.max=b?6000:1300;sc.fog=b?null:new T.Fog('#cfd9df',1100,3000);cam.updateProjectionMatrix();to();toan()}
$('b2').onclick=()=>kieu(true);$('b3').onclick=()=>kieu(false);$('br').onclick=()=>{S.f=S.u=null;toan();cap()};$('vt').onclick=()=>doiNen(!veTinh);
let first=true;const ro=new ResizeObserver(()=>{const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;R.setSize(w,h,false);if(map.classList.contains('tinh'))return;R.domElement.style.width=w+'px';R.domElement.style.height=h+'px';cam.aspect=w/h;tinh||cam.setViewOffset(w,h,-38,0,w,h);cam.updateProjectionMatrix();if(first){first=false;S.f?gan(S.t):toan()}ve()});ro.observe(map);
function cham(e){for(const l of lbl){if(!l.t||l.b.style.display=='none')continue;const q=l.b.getBoundingClientRect();if(e.clientX>q.left-4&&e.clientX<q.right+4&&e.clientY>q.top-6&&e.clientY<q.bottom+6)return chonToa(l.t)}
  const r=R.domElement.getBoundingClientRect(),rc=new T.Raycaster;
  rc.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const h=rc.intersectObjects(FL.filter(m=>m.visible))[0];if(h&&h.object.geometry.userData[h.faceIndex])chonCan(h.object.geometry.userData[h.faceIndex],false)}
// ---------- bảng bên ----------
function chonToa(t){S.t=t;S.f=S.u=null;gan(t);cap()}
function chonCan(c,bay=true){const x=ID[c];if(!x)return;const doi=S.t!=x.t;S.t=x.t;S.f=x.f;S.u=c;window.__track&&window.__track('xem_can');if(bay||doi)gan(x.t);cap()}
const THU0='01 02 03 5A 05 06 8A 08 09 10 11A 11 12 15A'.split(' ');
const chip=(id,a,on,cb)=>{$(id).innerHTML=a.map(([k,h])=>`<button data-k="${k}" class="${on(k)?'on':''}" aria-pressed="${!!on(k)}">${h}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('button');if(b){cb(b.dataset.k);cap()}}};
const bat=(s,k)=>s.has(k)?s.delete(k):s.add(k);
function cap(){to();const D=DATA.u[S.t],fs=tangs(S.t),all=fs.flatMap(f=>D[f]);
  for(const l of lbl)if(l.t)l.b.classList.toggle('on',l.t==S.t);
  $('tabs').innerHTML=TW.map(t=>`<button data-t="${t}" class="${t==S.t?'on':''}" aria-pressed="${t==S.t}">West ${t[1]}<small>${loc()?Object.values(DATA.u[t]).flat().filter(ok).length+' căn hợp':CAO[t]+' tầng'}</small></button>`).join('');$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)chonToa(b.dataset.t)};
  const f=S.f||fs[THU.indexOf('11A')-THU.indexOf(fs[0])],us=D[f],L=LAY[S.t][f];
  $('ten').textContent=`West ${S.t[1]}, tầng ${tang(f)}`;$('mo').textContent=f=='38'?`${us.length} căn duplex thông tầng 38–39. Bấm một căn để xem thông số.`:`${us.length} căn${S.t=='W1'?' officetel':''} trên tầng này${S.t=='W1'&&THU.indexOf(f)<3?', phần còn lại là trung tâm thương mại':''}. Bấm một căn để xem thông số.`;
  document.querySelectorAll('#tinToa tr[data-t]').forEach(r=>r.classList.toggle('on',r.dataset.t==S.t));
  const tg=$('tg');if(tg.dataset.k!=S.t+(S.f||'')){tg.dataset.k=S.t+(S.f||'');
    tg.classList.remove('mo');tg.innerHTML=`<button class="tt" data-m="1" aria-expanded="false" aria-label="Đổi toà, đang xem West ${S.t[1]}">West ${S.t[1]}<i>▾</i></button>`+TW.map(t=>`<button class="tm${t==S.t?' cur':''}" data-t="${t}">West ${t[1]}</button>`).join('')+`<button data-f="" class="${S.f?'':'on'}">Cả toà</button>`+fs.slice().reverse().map(x=>`<button data-f="${x}" class="${x==S.f?'on':''}" aria-label="Tầng ${tang(x)}">${tang(x)}<small class="sl">${D[x].length}</small></button>`).join('');
    const o=tg.querySelector('.on');if(o)tg.scrollTop=o.offsetTop-tg.clientHeight/2}
  tg.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){const m=tg.classList.toggle('mo');b.setAttribute('aria-expanded',m);tg.scrollTop=0;return}if(b.dataset.t){tg.classList.remove('mo');if(b.dataset.t!=S.t)chonToa(b.dataset.t);return}S.f=b.dataset.f||null;S.u=null;gan(S.t);cap()};
  chip('tang',fs.map(x=>[x,tang(x)]),x=>x==S.f,x=>{S.f=x;S.u=null;gan(S.t)});
  const bn=ban(S.t,f),bv=MB[bn],[bx,by,bw,bh]=bv.b,s=$('plan'),fz=Math.max(11,bw/52),m=fz*1.7;
  s.setAttribute('viewBox',`${bx} ${by-m} ${bw} ${bh+2*m}`);
  const ten=S.t=='W3'?['ĐB','TN']:['TB','ĐN'],nh=(y,k)=>`<text x="${bx+bw/2}" y="${y}" font-size="${fz}" style="fill:#5c6166;stroke:none">${HU[k]}</text>`;
  s.innerHTML=`<image href="mb/op-${bn}.webp${V}" x="${bx}" y="${by}" width="${bw}" height="${bh}"/>`+us.map(u=>{const p=bv.c[u[0]],c=tamp(p),cl=u[1]==S.u,qh=QH[u[1]]&&TT[QH[u[1]].tt];
    return`<polygon class="u" tabindex="0" role="button" aria-label="Căn ${ma(u[1])}" data-c="${u[1]}" points="${p.map(a=>a.join()).join(' ')}" style="${cl?'fill:#e31b2380;stroke:#e31b23;stroke-width:3':!ok(u)?'fill:#ffffffd0':qh?`fill:${qh[1]}88`:`fill:${bv.m[u[0]]}${MO}`}"/><text x="${c[0]}" y="${c[1]-fz*.4}" font-size="${fz*1.1}">${u[0]}</text><text x="${c[0]}" y="${c[1]+fz*.6}" font-size="${Math.min(fz*.66,(Math.max(...p.map(a=>a[0]))-Math.min(...p.map(a=>a[0])))/4.6)}" style="stroke-width:.18em">${so(u[5])} m²</text>`}).join('')
    +nh(by-m/2,ten[0])+nh(by+bh+m/2,ten[1]);
  s.onclick=e=>{const c=e.target.dataset.c;if(c)chonCan(c)};s.onkeydown=e=>{if(e.key=='Enter'&&e.target.dataset.c)chonCan(e.target.dataset.c)};
  const x=S.u&&ID[S.u].u,Q=x&&QH[x[1]];
  $('card').innerHTML=x?`<b class="m">${ma(x[1])}</b><dl>${[['Loại căn',vs(x[2])],['Loại hình',x[2]=='Duplex'&&S.t=='W1'?'Officetel duplex':KIEU[x[6]]],['Sở hữu',S.t=='W1'?'50 năm':'Lâu dài'],['Hướng',huong(x[3])],['Thông thuỷ',so(x[5])+' m²'],['Tim tường',so(x[4])+' m²'],...(x[7]?[['Tầng 38',so(x[7][0])+' m² tim tường, '+so(x[7][1])+' m² thông thuỷ'],['Tầng 39',so(x[7][2])+' m² tim tường, '+so(x[7][3])+' m² thông thuỷ']]:[]),['Vị trí',`West ${S.t[1]}, tầng ${tang(f)}, căn ${x[0]}`],['Chuyển nhượng',Q&&TT[Q.tt]?TT[Q.tt][0]+(+Q.gia?', '+(Q.gia/1000).toLocaleString('vi')+' tỷ':''):'Chưa có tin chuyển nhượng']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:'';$('card').hidden=!x;
  $('mbt').onclick=()=>{const p=$('phong');p.querySelector('.cu').innerHTML=(bn.endsWith('-38')?[bn,bn.replace('-38','-39')]:[bn]).map(n=>`<img src="mb/${n}.webp${V}" alt="Mặt bằng West ${S.t[1]}, tầng ${n.endsWith('-39')?39:n.endsWith('-38')?38:tang(f)}">`).join('');p.querySelector('b').textContent=`West ${S.t[1]}, tầng ${tang(f)}`;p.hidden=false;p.querySelector('button').focus()};
  chip('loai',['Studio','2PN','3PN','4PN','Duplex'].map(k=>[k,`<i style="background:${COL[k]}"></i>${k}`]),k=>S.loai.has(k),k=>bat(S.loai,k));
  chip('huong',Object.entries(HU),k=>S.huong.has(k),k=>bat(S.huong,k));chip('dt',DT.map((d,i)=>[i,d[0]]),k=>S.dt===k,k=>S.dt=S.dt===+k?null:+k);
  const n=TW.flatMap(t=>Object.values(DATA.u[t]).flat()).filter(ok).length;$('kq').textContent=loc()?`${n.toLocaleString('vi')} căn phù hợp, ${all.filter(ok).length} căn ở West ${S.t[1]}.`:'Chọn loại, hướng hoặc diện tích thông thuỷ để tô màu căn trên sa bàn.';
  const ks=THU0.filter(k=>all.some(u=>u[0]==k));
  $('grid').innerHTML=`<tr><th>Tầng</th>${ks.map(k=>`<th>${k}</th>`).join('')}</tr>`+fs.slice().reverse().map(f=>{const m=Object.fromEntries(D[f].map(u=>[u[0],u]));return`<tr><th>${tang(f)}</th>${ks.map(k=>{const u=m[k];return u?`<td class="${ok(u)?'':'off'}"><button data-c="${u[1]}" class="${u[1]==S.u?'sel':''}" style="background:${mau(u)}" aria-label="${ma(u[1])}">${Math.round(u[5])}</button></td>`:'<td></td>'}).join('')}</tr>`}).join('');
  $('grid').onclick=e=>{const c=e.target.dataset.c;if(c)chonCan(c)}}
$('f').onsubmit=e=>{e.preventDefault();const s=$('q').value.toUpperCase().replace(/[^0-9A-Z]/g,'');if(ID[s]){$('q').setCustomValidity('');chonCan(s);$('q').blur();$('panel').scrollTop=0}else{$('q').setCustomValidity('Không có mã căn này. Ví dụ: W3-1605, W2-2108');$('q').reportValidity()}};
$('q').oninput=()=>$('q').setCustomValidity('');
$('tmb').onclick=()=>{const p=$('phong');p.querySelector('.cu').innerHTML='<img src="nen-west-point.webp'+V+'" alt="Tổng mặt bằng">';p.querySelector('b').textContent='Tổng mặt bằng cảnh quan';p.hidden=false};
$('phong').querySelector('button').onclick=()=>$('phong').hidden=true;addEventListener('keydown',e=>{if(e.key=='Escape')$('phong').hidden=true});
cap();
{const c=location.hash.slice(1).toUpperCase().replace(/[^0-9A-Z]/g,'');if(ID[c])chonCan(c)}
// thanh tiêu chí tìm căn trên cùng (điện thoại): chưa có bảng hàng nên lọc trên đủ căn theo mặt bằng, giá ghi "Hỏi giá"; đang bán thì tt, giá lấy ở quy-hang.json
if(window.LocCan)LocCan.tao({khung:map,lop:'thap',them:['toa','dt'],can:()=>Object.entries(ID).map(([ma,{u,t,f}])=>{const q=QH[u[1]]||{};return{ma,ten:`${u[1].slice(0,2)}-${u[1].slice(2)}`,toaMa:t,toa:t,tang:String(f).slice(0,3).replace(/[-–].*/,''),tt:q.tt==='ban'?'na':'con',gia:q.gia?(q.gia>1e6?q.gia:q.gia*1e6):null,loai:u[2].split(' ')[0],dt:u[5],huong:u[3]}}),chon:m=>chonCan(m)});
