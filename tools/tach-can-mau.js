/* Tách khung căn theo màu tô trên ảnh mặt bằng tầng chủ đầu tư (chạy trong trang ảnh, cùng nguồn).
   Cách dùng trong trình duyệt: eval(await (await fetch('https://choduan.com/tools/tach-can-mau.js')).text());
   TACH([[r,g,b],...]) -> danh sách mảnh; await VE() vẽ kiểm tra; XUAT({'01':[i,...]}) -> JSON toạ độ ô 3px. */
window.TACH=(KL,EPS=1.6,R=4,MIN=1200)=>{const S=3;const im=document.images[0];const w=im.naturalWidth,h=im.naturalHeight;const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,w,h).data;
const W=Math.ceil(w/S),H=Math.ceil(h/S),N=W*H;const K=KL;const cls=new Int8Array(N).fill(-1);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((y*S+1)*w+x*S+1)*4;if(y*S+1>=h||x*S+1>=w)continue;let b=-1,bd=24*24;for(let k=0;k<K.length;k++){const c=K[k];const d=(D[i]-c[0])**2+(D[i+1]-c[1])**2+(D[i+2]-c[2])**2;if(d<bd){bd=d;b=k}}cls[y*W+x]=b}
const out=[];
for(let k=0;k<K.length;k++){const m=new Uint8Array(N);for(let i=0;i<N;i++)m[i]=cls[i]==k;
 // label
 const lab=new Int32Array(N);let nl=0;const sz=[0];const q=new Int32Array(N);
 for(let i=0;i<N;i++)if(m[i]&&!lab[i]){nl++;let a=0,b=0;q[b++]=i;lab[i]=nl;while(a<b){const p=q[a++];const x=p%W,y=(p/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const j=Y*W+X;if(m[j]&&!lab[j]){lab[j]=nl;q[b++]=j}}}sz.push(b)}
 const big=new Int32Array(nl+1);let nb=0;for(let l=1;l<=nl;l++)if(sz[l]>=MIN)big[l]=++nb;if(!nb)continue;
 // dilate mask by R
 const dil=(s,r)=>{let t=s;for(let it=0;it<r;it++){const u=new Uint8Array(N);for(let i=0;i<N;i++)if(t[i]){u[i]=1;const x=i%W;if(x>0)u[i-1]=1;if(x<W-1)u[i+1]=1;if(i>=W)u[i-W]=1;if(i<N-W)u[i+W]=1}t=u}return t};
 const ero=(s,r)=>{const inv=new Uint8Array(N);for(let i=0;i<N;i++)inv[i]=!s[i];const d=dil(inv,r);const u=new Uint8Array(N);for(let i=0;i<N;i++)u[i]=!d[i];return u};
 const cl=ero(dil(m,R),R);
 // assign closed pixels to nearest big comp by BFS
 const own=new Int32Array(N);let a=0,b=0;for(let i=0;i<N;i++)if(lab[i]&&big[lab[i]]){own[i]=big[lab[i]];q[b++]=i}
 while(a<b){const p=q[a++];const x=p%W;for(const j of [x>0?p-1:-1,x<W-1?p+1:-1,p-W,p+W]){if(j<0||j>=N||own[j]||!cl[j])continue;own[j]=own[p];q[b++]=j}}
 for(let u=1;u<=nb;u++){// region mask + fill holes
  let x0=W,y0=H,x1=0,y1=0,cnt=0;for(let i=0;i<N;i++)if(own[i]==u){const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;cnt++}
  const bw=x1-x0+3,bh=y1-y0+3;const M=new Uint8Array(bw*bh);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(own[y*W+x]==u)M[(y-y0+1)*bw+x-x0+1]=1;
  const ex=new Uint8Array(bw*bh);let A=0,B=0;const qq=new Int32Array(bw*bh);qq[B++]=0;ex[0]=1;while(A<B){const p=qq[A++];const x=p%bw;for(const j of [x>0?p-1:-1,x<bw-1?p+1:-1,p-bw,p+bw]){if(j<0||j>=bw*bh||ex[j]||M[j])continue;ex[j]=1;qq[B++]=j}}
  for(let i=0;i<bw*bh;i++)M[i]=!ex[i]?1:0;
  // Moore trace
  let st=-1;for(let i=0;i<bw*bh;i++)if(M[i]){st=i;break}
  const dirs=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];const P=[];let cx=st%bw,cy=(st/bw)|0,dir=7;const sx=cx,sy=cy;let guard=0;
  do{P.push([cx,cy]);let f=false;for(let t=0;t<8;t++){const dd=(dir+6+t)%8;const nx=cx+dirs[dd][0],ny=cy+dirs[dd][1];if(nx>=0&&ny>=0&&nx<bw&&ny<bh&&M[ny*bw+nx]){cx=nx;cy=ny;dir=dd;f=true;break}}if(!f)break}while(!(cx==sx&&cy==sy)&&++guard<100000);
  const rdp=(pts,e)=>{if(pts.length<3)return pts;const [ax,ay]=pts[0],[bx,by]=pts[pts.length-1];let md=0,mi=0;const L=Math.hypot(bx-ax,by-ay)||1;for(let i=1;i<pts.length-1;i++){const d=Math.abs((bx-ax)*(ay-pts[i][1])-(ax-pts[i][0])*(by-ay))/L;if(d>md){md=d;mi=i}}return md>e?rdp(pts.slice(0,mi+1),e).slice(0,-1).concat(rdp(pts.slice(mi),e)):[pts[0],pts[pts.length-1]]};
  const half=Math.floor(P.length/2);const sp=rdp(P.slice(0,half+1),EPS).slice(0,-1).concat(rdp(P.slice(half).concat([P[0]]),EPS).slice(0,-1));
  let ar=0;for(let i=0;i<sp.length;i++){const p=sp[i],r=sp[(i+1)%sp.length];ar+=p[0]*r[1]-r[0]*p[1]}
  const pts=sp.map(([x,y])=>[(x+x0-1)*S+S/2|0,(y+y0-1)*S+S/2|0]);const cxm=pts.reduce((s,p)=>s+p[0],0)/pts.length|0,cym=pts.reduce((s,p)=>s+p[1],0)/pts.length|0;
  out.push({k,cx:cxm,cy:cym,a:Math.abs(ar/2)*S*S|0,p:pts.flat().join(',')})}}
window.OUT=out;return {w,h,n:out.length,u:out.map((o,i)=>[i,o.k,o.cx,o.cy,o.a])}};

window.VE=()=>{const im=document.images[0];if(!window.GOC)window.GOC=im.src;const t=new Image();t.crossOrigin='';return new Promise(res=>{t.onload=()=>{const c=document.createElement('canvas');c.width=t.naturalWidth;c.height=t.naturalHeight;const g=c.getContext('2d');g.drawImage(t,0,0);g.lineWidth=5;OUT.forEach((o,i)=>{const v=o.p.split(',').map(Number);g.strokeStyle=['#e00','#00c','#c80','#080','#808'][o.k];g.beginPath();for(let j=0;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);g.closePath();g.stroke();g.fillStyle='#000';g.font='bold 44px sans-serif';g.fillText(i,o.cx,o.cy)});im.src=c.toDataURL('image/jpeg',.8);res(1)};t.src=GOC})};
window.XUAT=(map)=>{const r={};for(const [c,ix] of Object.entries(map))r[c]=ix.map(i=>OUT[i].p.split(',').map(n=>Math.round(n/3)).join(','));return JSON.stringify(r)};
