import cv2,numpy as np,json
from anh import L,warp,dep,bo,DA,sv
from day import D
PX=8;X0,Z0=-560,-790;KM=1/np.cos(np.radians(21.1385));C=(900,1130)
m=lambda p:[round(p[0]/PX+X0,2),round(p[1]/PX+Z0,2)]
# ---- lô
det=json.load(open('day.json'));DEP={'FS':92,'GT':80,'IV':74,'FT':78,'BS':84}
GT={11:(10,388,11),12:(27,400,11),13:(12,392,11),14:(7,387,11),15:(5,388,11),16:(18,398,11),17:(8,390,11),18:(7,358,10),19:(10,343,10),23:(-5,257,7),24:(-5,223,7),25:(5,117,3),28:(-3,200,5),29:(-7,227,5)}
RONG={23:(45,0),25:(0,42),28:(50,0),29:(0,48)}   # căn đầu, căn cuối rộng hơn
IV={31:(103,0,8),32:(112,0,8),33:(112,0,8),34:(112,0,8),35:(102,0,8),36:(112,0,8),37:(0,98,4),38:(84,105,4),39:(83,110,4),40:(0,112,6),41:(0,0,8),42:(98,108,6),43:(0,112,8),44:(0,104,8)}
FT=[6,5,2,6,6,4,4,7,7,4,7,6,7];BS=[8,6,8,6,8,6,8,6,3,9,6,3,9,6]
FSU={5:4,9:9,26:10}
lo=[]
for i,(d,(t,f,p,_)) in enumerate(zip(det,D)):
  p0=np.array(d['p0']);u=np.array(d['u']);v=np.array([-u[1],u[0]]);L_=d['L'];dep_=DEP[t]
  a,b=0,L_
  if t=='GT':
    a,b,n=GT[i];r0,r1=RONG.get(i,(0,0));k=n-(r0>0)-(r1>0);w_=(b-a-r0-r1)/k
    B=[a]+([a+r0] if r0 else []);B+= [B[-1]+w_*(j+1) for j in range(k)];B+=[b] if r1 else []
    ty=['GT']*n
  elif t=='IV':
    r0,r1,k=IV[i];w_=(b-a-r0-r1)/k;B=[0]+([r0] if r0 else []);B+=[B[-1]+w_*(j+1) for j in range(k)];B+=[b] if r1 else []
    ty=(['GV'] if r0 else [])+['IV']*k+(['GV'] if r1 else [])
  elif t in('FT','BS') or i in FSU:
    n=FT[i-45] if t=='FT' else BS[i-58] if t=='BS' else FSU[i];B=list(np.linspace(0,L_,n+1));ty=[t]*n
    e=6 if t!='FS' else 0;B=[x+(-e if j==0 else e if j==n else 0) for j,x in enumerate(B)] if t=='FT' else B
  else: B=d['B'];ty=[t]*(len(B)-1)
  c=lambda s:np.polyval(d['c'],min(max(s,0),L_))
  for j in range(len(ty)):
    s0,s1=B[j]+.6,B[j+1]-.6
    q=[p0+u*s0+v*(c(s0)+f*dep_/2),p0+u*s1+v*(c(s1)+f*dep_/2),p0+u*s1+v*(c(s1)-f*dep_/2),p0+u*s0+v*(c(s0)-f*dep_/2)]
    lo.append({'t':ty[j],'d':i,'p':[m(x) for x in q],'g':1 if j in(0,len(ty)-1) else 0})   # p[0],p[1]: mặt trước
from collections import Counter
print(len(lo),Counter(l['t'] for l in lo))
# ---- công trình
K=lambda n,ten,so,cao,*ps:{'n':n,'ten':ten,'tang':so,'cao':cao,'p':[[m(x) for x in p] for p in ps]}
R=lambda a,b,c,d:[(a,b),(c,b),(c,d),(a,d)]
kh=[K(2,'Lifestyle Shopping Complex',4,5,[(5890,6580),(6060,6410),(6270,6460),(6265,6565),(6090,6520),(5960,6650)],[(5725,6690),(5795,6630),(5860,6700),(5855,6895),(5725,6895)],[(5725,6960),(5870,6960),(6340,6690),(6395,6760),(6340,6980),(6070,7150),(5725,7150)]),
K(3,'Premium Residences & Suites',16,3.4,R(5095,6825,5510,7100)),
K(4,'Forest In The Sky – Flamingo Cổ Loa',22,3.3,[(4995,7570),(5130,7570),(5140,7780),(5410,7780),(5410,7990),(4975,7990)],[(5545,7780),(5860,7780),(5865,7590),(6000,7590),(6015,7990),(5540,7990)]),
K(5,'Trường liên cấp quốc tế K-12',4,3.9,R(4938,8208,5183,8515),R(4923,8535,5173,8727),[(5246,8227),(5650,8227),(5650,8304),(5327,8304),(5327,8410),(5650,8410),(5650,8496),(5327,8496),(5327,8698),(5573,8698),(5573,8788),(5246,8788)],R(4942,8938,5452,9054),R(4913,9237,5115,9544)),
K(6,'Lạc Việt Heritage',3,4.5,R(4388,8448,4529,8727)),
K(7,'Bệnh viện An Tuệ',6,4,R(3760,8192,3967,8315),R(4029,8217,4163,8698),R(4202,8515,4327,8698)),
K(8,'Flamingo Social Housing',14,3.2,[(4035,8867),(4663,8867),(4663,9110),(4527,9110),(4527,9015),(4171,9015),(4171,9110),(4035,9110)],R(4179,9350,4654,9492),[(4365,9785),(4663,9785),(4663,9929),(4490,9929),(4490,10025),(4365,10025)],[(4804,9785),(5112,9785),(5112,10035),(4973,10035),(4973,9915),(4804,9915)],R(4490,10169,4965,10323))]
for i,h in ((2,None),): pass
# ---- nền
o=cv2.imread('or.png');s=3/8;im=cv2.resize(o,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
h=np.load('H.npy');G=np.array([[PX/KM,0,-PX*(C[0]/KM+X0)],[0,PX/KM,-PX*(C[1]/KM+Z0)],[0,0,1]])@h
bd=np.array([(158,628),(385,392),(425,392),(720,725),(840,840),(1100,1045),(1330,1225),(1272,1440),(1085,1880),(1015,2060),(930,2090),(850,1900),(713,1590),(750,1437),(560,1060),(440,860),(285,725)],np.float32)
b=cv2.perspectiveTransform(bd[None],G)[0]*s
M=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(M,[np.int32(b)],255);M=cv2.dilate(M,cv2.getStructuringElement(2,(49,49)))
hs=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);giay=((hs[...,1]<30)&(hs[...,2]>158)).astype(np.uint8);giay=cv2.morphologyEx(giay,cv2.MORPH_OPEN,np.ones((5,5)))
ng=giay.copy();ng[M==0]=1;n,l=cv2.connectedComponents(ng,connectivity=4);ng=(l==l[0,0]).astype(np.uint8);ng=cv2.dilate(ng,np.ones((5,5)))
M[ng>0]=0;M=cv2.morphologyEx(M,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(25,25)))
cv2.circle(M,(352,738),34,0,-1);cv2.fillPoly(M,[np.int32([(395,690),(415,712),(330,800),(300,790)])],255) if 0 else None
M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(61,61)))
n,l,st,_=cv2.connectedComponentsWithStats(M);M=((l==1+np.argmax(st[1:,4]))*255).astype(np.uint8)
cs,_=cv2.findContours(M,0,1);c=max(cs,key=cv2.contourArea);vi=cv2.approxPolyDP(c,3,True)[:,0]
ranh=[[round(x/3+X0,1),round(y/3+Z0,1)] for x,y in vi];ar=cv2.contourArea(c)/9e4;print('ranh ha',ar,len(ranh))
# cây: tán xanh sẫm trên bản vẽ
hx=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);cy=((hx[...,0]>28)&(hx[...,0]<75)&(hx[...,1]>70)&(hx[...,2]<135)&(M>0)).astype(np.uint8)
for a_ in lo: cv2.fillPoly(cy,[np.int32([((x-X0)*3,(z-Z0)*3) for x,z in a_['p']])],0)
for a_ in kh:
  for p in a_['p']: cv2.fillPoly(cy,[np.int32([((x-X0)*3,(z-Z0)*3) for x,z in p])],0);cv2.polylines(cy,[np.int32([((x-X0)*3,(z-Z0)*3) for x,z in p])],1,0,14)
dt=cv2.distanceTransform(cy,cv2.DIST_L2,3);cay=[]
while True:
  _,mx,_,(x,y)=cv2.minMaxLoc(dt)
  if mx<2.6 or len(cay)>3200: break
  r=min(mx/3*1.5,3.6);cay.append([round(x/3+X0,1),round(y/3+Z0,1),round(max(r,1.5),1)]);cv2.circle(dt,(x,y),int(max(r*3*1.25,8)),0,-1)
print('cay',len(cay))
M=cv2.GaussianBlur(M,(0,0),1.2)
im=dep(im,1.1);cv2.imwrite(DA+'nen-tmb.webp',np.dstack([im,M]),[cv2.IMWRITE_WEBP_QUALITY,80])
e=cv2.resize(np.dstack([im,M]),None,fx=.4,fy=.4,interpolation=3);cv2.imwrite(DA+'nen-tmb-nho.webp',e,[cv2.IMWRITE_WEBP_QUALITY,72])
json.dump({'tam':[11783852+C[0],2409558-C[1]],'km':KM,'khung':[X0,Z0,470,730],'ranh':ranh,'lo':lo,'cay':cay,'kh':kh,'trung':[*m((5293,6178))]},open(DA+'sa-ban.json','w'),ensure_ascii=False,separators=(',',':'))
# ---- tổng mặt bằng đọc (tờ brochure nắn phẳng)
q=np.float32([(57,350),(1345,385),(1449,2140),(0,2152)]);t0=cv2.imread('tmb0.png')
T=cv2.warpPerspective(t0,cv2.getPerspectiveTransform(q,np.float32([(0,0),(2100,0),(2100,2940),(0,2940)])),(2100,2940),flags=cv2.INTER_LANCZOS4)
sv(DA+'tong-mat-bang.webp',dep(T[20:2900,20:2080],1.06,True),84)
# ---- mặt tiền + mái
F=[('bdbf',[(1128,852),(1128,1078),(443,1080),(443,850)]),('bdbf',[(1130,608),(1130,842),(443,840),(443,606)]),('52ad',[(1088,598),(1088,822),(478,822),(476,596)]),('52ad',[(1088,822),(1088,1050),(480,1050),(478,822)]),
('427e',[(1245,872),(1140,1125),(531,1115),(556,850)]),('427e',[(1140,1125),(1036,1380),(512,1380),(531,1115)]),('a891',[(1088,707),(1000,968),(484,965),(490,692)]),('a891',[(1000,968),(916,1226),(478,1226),(484,965)]),
('25ac',[(1118,497),(1116,818),(530,820),(530,495)]),('25ac',[(1116,818),(1114,1146),(530,1146),(530,820)]),('c2f6',[(892,408),(1000,884),(332,884),(332,386)])]
Rr=[('bdbf',bo(130,2022,622,2238)),('52ad',bo(135,1352,414,1726)),('427e',bo(210,2098,676,2374)),('a891',bo(142,1960,666,2166)),('25ac',bo(112,1840,410,2196)),('8e24',[(1560,404),(1556,568),(1450,568),(1450,404)])]
W=192;A=np.zeros((512,W*11,3),np.uint8)
for j,(n,q) in enumerate(F): A[:256,j*W:(j+1)*W]=cv2.resize(dep(warp(L(n),q,1.5)),(W,256),interpolation=3)
A[190:214,W+32:W*2-28]=(24,30,36)
for j,(n,q) in enumerate(Rr):
  r=dep(warp(L(n),q,1.5));w=r.astype(int);wh=(w.min(2)>205)&(w.max(2)-w.min(2)<26);r[wh]=(168,176,182);A[256:,j*W:(j+1)*W]=cv2.resize(r,(W,256),interpolation=3)
cv2.imwrite(DA+'op-nha.webp',A,[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite('atlas.jpg',A)
# ảnh thẻ
i=cv2.imread(DA+'pc/biet-thu-dao.webp');h_,w_=i.shape[:2];k=int(h_*1.6);x=(w_-k)//2-60;cv2.imwrite(DA+'anh-flamingo-co-loa.jpg',cv2.resize(i[:,max(0,x):max(0,x)+k],(1200,750),interpolation=3),[1,88])
# kiểm
V=cv2.resize(o,None,fx=.25,fy=.25,interpolation=3)
col={'FS':(0,0,255),'GT':(0,255,255),'IV':(255,0,255),'GV':(255,255,255),'FT':(255,0,0),'BS':(255,255,0)}
tp=lambda p:[(int((x-X0)*2),int((z-Z0)*2)) for x,z in p]
for a in lo: cv2.polylines(V,[np.array(tp(a['p']))],1,col[a['t']],1,16);cv2.line(V,*[tuple(np.int32(np.mean(tp(a['p'])[:2],0))),tuple(np.int32(np.mean(tp(a['p']),0)))],(0,0,0),1)
for a in kh:
  for p in a['p']: cv2.polylines(V,[np.array(tp(p))],1,(0,0,255),2)
cv2.polylines(V,[np.array(tp(ranh))],1,(0,140,255),2);cv2.imwrite('kx.jpg',V[150:2700,150:1900])
