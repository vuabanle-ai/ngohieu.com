"""Dựng du-an/Masteri-Trinity-Square/hinh-3d.json, thong-so.json cho assets/sa-ban-cc.js.
Khung căn C1, C2, S1, S3 đo theo vách trên mặt bằng tầng điển hình chủ đầu tư (điểm ảnh của mb/<tòa>.webp); C3, S2 là bản đối xứng của C1, S1 (đã so diện tích từng căn).
Tỉ lệ px/m lấy từ tổng DT tim tường in trên sơ đồ. Vị trí 9 tòa theo tổng mặt bằng nhìn thẳng từ trên của chủ đầu tư (nen-tmb.webp), đặt lên mặt bằng
Ocean Park 2 bằng 12 góc của 3 lô đất (lệch khoảng 2 - 9 m). Loại căn, diện tích: tools/masteri-trinity/can.json, chép từ chữ trong PDF mặt bằng.
Chạy: python3 tools/mts_hinh_3d.py [--xem anh.png]   (cần numpy, shapely, opencv)"""
import json,math,os,sys
import numpy as np
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
from shapely import affinity
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));D=G+'/du-an/Masteri-Trinity-Square/'
RR=20037508.342789244;N15=256*2**15;S15=.224147382
oc2m=lambda x,z:((S15*x+699.4158+26026*256)/N15*2*RR-RR,RR-(S15*z+510.7424+14428*256)/N15*2*RR)
LAT=20.9465;K=1/math.cos(math.radians(LAT))
B=lambda a,b,c,d:[(a,c),(b,c),(b,d),(a,d)]
T,U,L,R='tren','duoi','trai','phai'
C1={'10':(B(624,790,38,212),T),'11':(B(790,876,38,212),T),'12':(B(876,1002,38,212),T),'12A':(B(1002,1129,38,212),T),'15A':(B(1129,1246,42,212),T),'15':(B(1246,1332,38,212),T),'16':(B(1332,1511,38,212),T),
'06':(B(49,222,228,408),T),'08A':(B(222,305,228,408),T),'08':(B(305,428,228,408),T),'09':([(428,228),(517,228),(517,250),(628,250),(628,370),(505,370),(505,408),(428,408)],T),
'19':([(934,290),(1051,290),(1051,248),(1131,248),(1131,437),(1043,437),(1043,409),(934,409)],U),'18':(B(1131,1252,248,437),U),'18A':(B(1252,1511,248,437),U),
'05':(B(49,222,445,627),U),'05A':(B(222,345,445,627),U),'03':(B(345,463,445,608),U),'02':(B(463,649,445,608),U),'01':(B(649,926,445,627),U)}
LC1=[box(624,205,934,450),box(49,400,650,450),box(926,205,1511,255)]
C2={'10':(B(640,823,33,209),T),'11':(B(823,948,33,209),T),'12':(B(948,1131,52,209),T),'12A':(B(1131,1247,33,209),T),'15A':(B(1247,1330,33,209),T),'15':(B(1330,1511,33,209),T),
'06':(B(49,208,224,411),T),'08A':(B(208,326,224,411),T),'08':(B(326,443,224,411),T),'09':([(443,224),(535,224),(535,246),(638,246),(638,372),(490,372),(490,411),(443,411)],T),
'19':([(947,284),(1087,284),(1087,246),(1136,246),(1136,433),(1012,433),(1012,410),(947,410)],U),'18':(B(1136,1254,246,433),U),'18A':(B(1254,1339,246,433),U),'16':(B(1339,1511,246,433),U),
'05':(B(49,231,449,622),U),'05A':(B(231,359,449,622),U),'03':(B(359,541,449,604),U),'02':(B(541,664,449,604),U),'01':(B(664,945,449,622),U)}
LC2=[box(638,205,947,452),box(49,405,665,452),box(945,205,1511,252)]
S3={'15A':(B(72,236,64,234),T),'15':(B(236,318,64,234),T),'16':(B(318,431,68,234),T),'18A':(B(431,554,64,234),T),'18':(B(554,677,64,234),T),'19':(B(677,757,64,234),T),'20':([(757,64),(920,64),(920,197),(911,197),(911,234),(757,234)],T),
'12A':(B(73,296,270,451),U),'12':(B(296,412,270,451),U),'11':([(412,270),(477,270),(477,306),(592,306),(592,451),(412,451)],U),
'01':([(889,270),(950,270),(950,247),(1093,247),(1093,424),(1060,424),(1060,384),(889,384)],T),'02':(B(1093,1203,254,424),T),'03':(B(1203,1322,247,424),T),'05A':(B(1322,1488,247,424),T),
'10':(B(619,791,458,635),U),'09':(B(791,900,458,635),U),'08':(B(900,1020,458,635),U),'08A':(B(1020,1139,458,635),U),'06':(B(1139,1222,458,635),U),'05':(B(1222,1488,458,635),U)}
LS3=[box(590,230,892,462),box(72,230,892,275),box(619,420,1488,462)]
co,si=math.cos(math.radians(30)),math.sin(math.radians(30))     # cánh chéo S1: đo trên ảnh xoay 30° quanh (400, 320), dời x 80
def ng(p):
    o=[]
    for x,y in p:
        X,Y=x-80-400,y-320;o.append((400+co*X-si*Y,320+si*X+co*Y))
    return o
S1={'05A':(ng([(168,346),(142,215),(150,193),(165,187),(283,187),(283,346)]),'T'),'05':(ng(B(283,349,200,344)),'T'),'06':(ng(B(349,446,200,346)),'T'),'08A':(ng(B(446,597,216,346)),'T'),'08':(ng([(597,216),(693,216),(693,235),(741,235),(741,346),(597,346)]),'T'),
'03':(ng([(162,374),(386,374),(386,532),(196,532),(180,520),(174,500)]),'U'),'02':(ng([(387,376),(467,376),(467,428),(533,428),(533,526),(387,526)]),'U'),'01':(ng([(534,428),(603,428),(603,376),(684,376),(684,520),(675,526),(534,526)]),'U'),
'09':([(679,357),(742,392),(768,406),(787,431),(664,501),(619,475)],'T'),'10':([(664,502),(788,432),(796,460),(796,559),(664,559)],R),
'11':([(664,561),(775,561),(775,609),(797,609),(797,704),(664,704)],R),'12':(B(664,811,704,801),R),'12A':(B(664,811,801,898),R),'15A':([(664,898),(797,898),(797,993),(775,993),(775,1041),(664,1041)],R),'15':(B(664,811,1041,1139),R),'16':(B(664,811,1139,1204),R),
'18A':([(664,1204),(825,1204),(825,1305),(808,1325),(664,1339)],R),
'22':(B(485,635,677,777),L),'21':([(485,777),(635,777),(635,855),(582,855),(582,925),(485,925)],L),'20':([(485,925),(582,925),(582,994),(635,994),(635,1074),(485,1074)],L),'19':(B(485,635,1074,1140),L),
'18':([(485,1140),(635,1140),(635,1339),(503,1356),(483,1346),(477,1325),(477,1185),(485,1185)],L)}
LS1=[Polygon(ng(B(165,690,340,430))),box(630,500,668,1338),Polygon([(545,450),(645,500),(645,682),(495,682),(495,585)]),box(578,850,640,998)]
DOI_C3={'16':'12A','15':'15A','15A':'15','12A':'16','12':'18A','11':'18','10':'19','06':'05A','08A':'03','08':'02','09':'01','19':'10','18':'11','18A':'12','05':'05','05A':'06','03':'08A','02':'08','01':'09'}
DOI_S2={'05A':'19','05':'18','06':'18A','08A':'16','08':'15','09':'15A','10':'12A','11':'12','12':'11','12A':'10','15A':'09','15':'08','16':'08A','18A':'06','03':'20','02':'21','01':'22','22':'01','21':'02','20':'03','19':'05A','18':'05'}
LAT_={'T':'U_T','U':'U_U',L:R,R:L,T:T,U:U}
def guong(A,LA,DOI,s,xy): return {DOI[c]:([(s-x,y) for x,y in p],{'T':'T2','U':'U2',L:R,R:L,'tren':T,'duoi':U}[d] if d!='duoi' else U) for c,(p,d) in A.items()},[affinity.affine_transform(g,[-1,0,0,1,s,0]) for g in LA]
C3,LC3=guong(C1,LC1,DOI_C3,1575,0);S2,LS2=guong(S1,LS1,DOI_S2,851,0)
PL={'C1':(C1,LC1,(1565,663)),'C2':(C2,LC2,(1565,663)),'C3':(C3,LC3,(1564,663)),'S1':(S1,LS1,(864,1390)),'S2':(S2,LS2,(864,1390)),'S3':(S3,LS3,(1565,700))}
GOC={T:-90,U:90,L:180,R:0,'T':-60,'U':120,'T2':-120,'U2':60}       # hướng mặt ngoài căn trên ảnh mặt bằng (độ, y xuống)
CAN=json.load(open(G+'/tools/masteri-trinity/can.json'))
# tổng mặt bằng (nen-tmb.webp 2444 x 983) -> mặt bằng Ocean Park 2 (điểm ảnh nen-ocp2.webp)
LO=[([(103,180),(353,70),(467,333),(207,427)],(1650,2312)),([(217,447),(468,346),(594,638),(333,727)],(890,1602)),([(346,745),(594,646),(708,905),(452,1010)],(165,855))]
b=[];r=[]
for q,(x0,x1) in LO: b+=[(x+800,y+640) for x,y in q];r+=[(x1,148),(x1,805),(x0,805),(x0,148)]
b=np.array(b,float);r=np.array(r,float);z=(r-r.mean(0))@[1,1j];w=(b-b.mean(0))@[1,1j];k=(np.conj(z)@w)/(np.conj(z)@z)
rb=lambda p:(lambda q:(q.real+b[:,0].mean(),q.imag+b[:,1].mean()))(((np.array(p,float)-r.mean(0))@[1,1j])*k)
g=json.load(open(G+'/du-an/Ocean-City/lots-ocean-city.json'))['meta']['grounds'][1];c=np.array(g['corners']);UU=(c[1]-c[0])/3585;VV=(c[3]-c[0])/2661
merc=lambda p:oc2m(*(c[0]+UU*rb(p)[0]+VV*rb(p)[1]))
TAM=merc((1238,400));xz=lambda p:((merc(p)[0]-TAM[0])/K,(TAM[1]-merc(p)[1])/K)
o0,ox,oy=map(np.array,(xz((0,0)),xz((1000,0)),xz((0,1000))));AX=(ox-o0)/1000;AY=(oy-o0)/1000;PM=np.linalg.norm(AX);TH=math.atan2(AX[1],AX[0]);print('m/px',PM,np.linalg.norm(AY),'xoay',math.degrees(TH))
OF={'S3':(420,622,170,256),'S2':(190,328,250,480),'S1':(692,832,250,480),'C3':(928,1135,168,257),'C1':(1375,1582,170,257),'C2':(1155,1358,393,482),'N3':(1883,2090,170,258),'N2':(1677,1814,250,485),'N1':(2144,2282,250,485)}   # khung mái từng tòa trên tổng mặt bằng
H8=['Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc','Bắc','Đông Bắc']
r2=lambda q:[[round(x,2),round(y,2)] for x,y in list(q.exterior.coords)[:-1]]
def ma(t,s,bb):
    cx,cy=(bb[0]+bb[2])/2,(bb[1]+bb[3])/2;X=xz(((OF[t][0]+OF[t][1])/2,(OF[t][2]+OF[t][3])/2));a,bb_=math.cos(TH)/s,math.sin(TH)/s
    return [a,-bb_,X[0]-a*cx+bb_*cy,bb_,a,X[1]-bb_*cx-a*cy]          # [a,b,c,d,e,f]
af=lambda q,m:affinity.affine_transform(q,[m[0],m[1],m[3],m[4],m[2],m[5]])
toa={};KQ={}
for t,(A,LA,(w_,h_)) in PL.items():
    dt={x['c']:x for x in CAN[t]['dien_hinh']['can']};assert set(dt)==set(A),(t,set(dt)^set(A))
    P={c:Polygon(p) for c,(p,_) in A.items()};s=math.sqrt(sum(p.area for p in P.values())/sum(float(dt[c]['tim']) for c in P))
    lech={c:round(p.area/s/s/float(dt[c]['tim'])*100-100,1) for c,p in P.items()};print(t,'px/m',round(s,2),'lệch DT % lớn nhất',max(lech.items(),key=lambda q:abs(q[1])))
    for i,(c1,p) in enumerate(P.items()):
        for c2,q in list(P.items())[i+1:]: assert p.intersection(q).area<s*s*.6,(t,c1,c2,p.intersection(q).area/s/s)
    v=unary_union(list(P.values())+LA).buffer(4,join_style=2).buffer(-4,join_style=2);v=Polygon((max(v.geoms,key=lambda q:q.area) if v.geom_type!='Polygon' else v).exterior).simplify(1.5)
    m=ma(t,s,v.bounds);o=[]
    for c_ in sorted(P):
        h=(GOC[A[c_][1]]+math.degrees(TH))%360;o.append({'c':c_,'l':dt[c_]['l'],'h':H8[int((h+22.5)//45)%8],'p':r2(af(P[c_],m))})
    toa[t]={'ten':['TÒA '+t,{'C':'Central','S':'Southern'}[t[0]]+' Square'],'vien':r2(af(v,m)),'n':27,'nhom':[{'t':list(range(CAN[t]['dien_hinh']['tu'],25)),'mb':t,'o':o,'op':{'w':w_,'h':h_,'m':[round(x,6) for x in m]}}]};KQ[t]=(v,s)
for t,q in (('N1','S1'),('N2','S2'),('N3','C1')):   # chưa có mặt bằng tầng: khối theo dáng tòa trên tổng mặt bằng
    v,s=KQ[q];toa[t]={'ten':['TÒA '+t,'Northern Square'],'vien':r2(af(v,ma(t,s,v.bounds))),'n':27,'nhom':[]}
MTX={'S':('s',29.2),'C':('c',42.6),'N':('n',66.9)}   # mặt tiền cắt từ phối cảnh chủ đầu tư, 6 tầng một ảnh
for t in toa: q=MTX[t[0]];toa[t]['mt']={'url':'/du-an/Masteri-Trinity-Square/mt/'+q[0]+'.webp?v=1','rong':q[1],'tang':6}
rg=lambda a,b_,c_,d:[[round(float(x),2) for x in xz(p)] for p in B(a,b_,c_,d)]
nm=[AX[0],AY[0],o0[0],AX[1],AY[1],o0[1]]
gd=math.degrees(TH)
H={'nguon':'Mặt bằng tầng, tổng mặt bằng Masterise Homes; vị trí lệch vài mét.','tam':[round(float(x),2) for x in TAM],'lat':LAT,'tang':{'h1':5.4,'h':3.3,'n':27},'duong':[],'nhin':{'tam':[round(float(x),1) for x in xz((1238,360))],'r':300},
 'nen':{'anh':'/du-an/Masteri-Trinity-Square/nen-tmb.webp?v=1','w':2444,'h':983,'m':[round(float(x),6) for x in nm],'cat':rg(160,2316,142,872)},'toa':{t:toa[t] for t in ('C1','C2','C3','S1','S2','S3','N1','N2','N3')}}
json.dump(H,open(D+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(CAN,open(D+'thong-so.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print({t:Counter(u['h'] for u in toa[t]['nhom'][0]['o']) for t in PL})
if '--xem' in sys.argv:
    import cv2
    im=cv2.imread(D+'nen-tmb.webp');M=np.array([[nm[0],nm[1]],[nm[3],nm[4]]]);I=np.linalg.inv(M)
    for t in toa: 
        for q,cl in [(toa[t]['vien'],(0,0,255))]+[(u['p'],(0,255,255)) for n in toa[t]['nhom'] for u in n['o']]: cv2.polylines(im,[np.int32((np.array(q)-[nm[2],nm[5]])@I.T)],True,cl,2 if cl[1]==0 else 1)
    cv2.imwrite(sys.argv[sys.argv.index('--xem')+1],im)
    for t,(A,_,_s) in PL.items():
        q=cv2.imread(D+'mb/'+t+'.webp')
        for c_,(p,_d) in A.items(): cv2.polylines(q,[np.int32(p)],True,(0,0,255),2);x,y=np.mean(p,0);cv2.putText(q,c_,(int(x)-14,int(y)),0,.7,(255,0,0),2)
        cv2.imwrite('/home/claude/work/mts/x-'+t+'.png',q)
