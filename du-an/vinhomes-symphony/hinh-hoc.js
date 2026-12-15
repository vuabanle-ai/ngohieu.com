// Toạ độ theo điểm ảnh của tổng mặt bằng CĐT (trên = Đông Bắc)
// K: số điểm ảnh tổng mặt bằng trên 1 m, đo theo ảnh vệ tinh
export const K=5.142, CX=870, CY=590, H1=4.6, H=3.3;
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
function offset(p,d){ // d>0: lệch sang phải hướng đi (trục y xuống)
  const n=p.slice(1).map((b,i)=>{const a=p[i],l=len(a,b);return[-(b[1]-a[1])/l*d,(b[0]-a[0])/l*d]});
  return p.map((q,i)=>{const u=n[i-1]||n[i],v=n[i]||n[i-1];const k=1+(u[0]*v[0]+u[1]*v[1])/(d*d);return[q[0]+(u[0]+v[0])/k,q[1]+(u[1]+v[1])/k]});
}
function strip(path,d,keys,A){
  const inn=offset(path,d),cum=[0];path.slice(1).forEach((b,i)=>cum.push(cum[i]+len(path[i],b)));
  const L=cum.at(-1),S=keys.reduce((s,k)=>s+A[k],0);
  const at=(p,s)=>{let i=0;while(i<cum.length-2&&s>cum[i+1])i++;const t=(s-cum[i])/(cum[i+1]-cum[i]);return[0,1].map(j=>p[i][j]+(p[i+1][j]-p[i][j])*t)};
  let s=0;const o={};
  for(const k of keys){const e=s+A[k]/S*L,mid=cum.map((c,i)=>i).filter(i=>cum[i]>s+.01&&cum[i]<e-.01);
    o[k]=[at(path,s),...mid.map(i=>path[i]),at(path,e),at(inn,e),...mid.map(i=>inn[i]).reverse(),at(inn,s)];s=e}
  return o}
const w=s=>s.split(' ');
const bar=(x0,x1,y0,y1,l,r)=>({f:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],s:[[[[x0,y0],[x0,y1]],-52,w(l)],[[[x1,y0],[x1,y1]],52,w(r)]]});
const s5=lo=>{const y=lo?418:370;return{f:[[203,y],[203,285],[362,130],[490,130],[490,245],[385,245],[320,310],[320,y]],s:[
  [[[203,y],[203,285],[362,130],[490,130]],45,w((lo?'2B ':'')+'03 5A 05 06 8A 08 09 10 11 12')],
  [[[490,245],[385,245],[320,310],[320,y]],45,w('12A 15A 15 16 01 02'+(lo?' 2A':''))]]}};
const s6a=lo=>{const e=lo?963:930;return{f:[[597,135],[e,135],[e,248],[868,248],[868,420],[755,420],[755,248],[597,248]],s:[
  [[[597,135],[e,135]],50,w('15 16 17 18 19 20 21 22 23'+(lo?' 23A':''))],[[[597,248],[755,248]],-50,w('15A 12A 12 11')],
  [[[868,248],[e,248]],-50,w('25 25A'+(lo?' 23B':''))],[[[755,248],[755,420]],-50,w('10 09 08 8A 06')],[[[868,248],[868,420]],50,w('01 02 03 5A 05')]]}};
const s6b=lo=>{const e=lo?963:996;return{f:[[e,135],[1327,135],[1327,248],[1183,248],[1183,420],[1068,420],[1068,248],[e,248]],s:[
  [[[e,135],[1327,135]],50,w((lo?'2B ':'')+'03 5A 05 06 8A 08 09 10')],[[[e,248],[1068,248]],-50,w((lo?'2A ':'')+'02 01')],
  [[[1068,248],[1068,420]],-50,w('25A 23 22 21 20')],[[[1183,248],[1183,420]],50,w('15 16 17 18 19')],[[[1183,248],[1327,248]],-50,w('15A 12A 12 11')]]}};
const LO=['02','03','5A','05'];
const def={S1:()=>bar(1117,1238,540,1000,'06 05 5A 03 02 01 23 22 21 20 19 18','8A 08 09 10 11 12 12A 15A 15 16 17'),
 S2:()=>bar(878,998,528,905,'06 05 5A 03 02 01 19 18 17 16','8A 08 09 10 11 12 12A 15A 15'),
 S3:f=>f=='11'||f=='12'?bar(637,758,530,832,'03 02 01 12 11 10','5A 05 06 8A 08 09'):bar(637,758,530,832,'3A 03 02 01 12 11 10','3B 5A 05 06 8A 08 09'),
 S5:f=>s5(LO.includes(f)),S6A:f=>s6a(LO.includes(f)),S6B:f=>s6b(LO.includes(f))};
export function layout(t,f,us){const d=def[t](f),A=Object.fromEntries(us.map(u=>[u[0],u[4]]));
  const o=Object.assign({},...d.s.map(([p,k,l])=>strip(p,k,l,A)));
  const a=us.map(u=>u[0]).sort().join(),b=Object.keys(o).sort().join();if(a!=b)throw Error(t+f+' lệch mã: '+a+' | '+b);
  return{foot:d.f,poly:o}}
export const OFFICE=[[205,420],[335,420],[335,545],[425,637],[515,637],[515,766],[330,766],[205,642]];
export const TREES='350,77 480,77 630,77 842,77 940,77 1000,73 1110,77 1302,75 1453,77 1535,77 123,276 123,340 123,395 123,582 120,630 125,700 127,765 183,848 261,856 340,864 447,882 510,892 640,922 758,955 790,965 818,975 850,985 882,997 990,1040 1103,1080 1180,1055 285,110 262,132 238,155 206,188 176,220 995,940 995,972 540,740 540,790 1262,600 1262,650 1262,845 1262,900 1262,950 1255,1000 1595,460 1600,700 1575,830 1615,600 1470,1000 1440,1060'.split(' ').map(s=>s.split(',').map(Number));
