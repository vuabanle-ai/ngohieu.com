"""Dựng du-an/Masteri-Era-Landmark/hinh-3d.json, thong-so.json, mb/*.webp, nen-tmb.webp cho assets/sa-ban-cc.js.
Khung căn: đo theo vách trên mặt bằng tầng điển hình chủ đầu tư (Flow 1, 2, 3; Vision 1, 3). Spark 1, 2, 3 dùng khung Flow 1, 2, 3 vì hai phân khu
cùng mã căn, loại căn, diện tích từng căn (assert bên dưới); Vision 2 là bản đối xứng của Vision 1 (đã so diện tích từng căn); Vision 3A đo trên tổng mặt bằng (minh họa).
Loại, diện tích, hướng: tools/masteri-era/can.json, chép từ bảng hàng từng tòa và đối chiếu số in trên mặt bằng.
Vị trí: tổng mặt bằng chủ đầu tư (TMB.jpg) khớp tâm 10 tòa đã dò trên mặt bằng Ocean Park 3 (quanh/toan-khu-3d.json).
Chạy: python3 tools/mel_hinh_3d.py <thư mục nguồn: f1.jpg f2.jpg f3.jpg v1.png v3.png tmb.jpg>   (cần numpy, shapely, Pillow)"""
import json,math,os,sys
import numpy as np
from PIL import Image
from shapely.geometry import Polygon,box
from shapely.ops import unary_union
from shapely import affinity
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));D=G+'/du-an/Masteri-Era-Landmark/';NG=sys.argv[1]+'/'
os.makedirs(D+'mb',exist_ok=True)
B=lambda a,b,c,d:[(a,c),(b,c),(b,d),(a,d)]
CAN=json.load(open(G+'/tools/masteri-era/can.json'))
# khung căn (điểm ảnh khi xem ở bề ngang 2314 px với Flow, 2284 px với Vision)
F1={'05A':B(1371,1521,182,365),'03':B(1371,1521,365,436),'02':B(1381,1521,436,586),'01':B(1371,1521,586,692),
'05':B(1550,1700,182,319),'06':B(1550,1700,319,428),'08A':[(1550,428),(1700,428),(1700,588),(1607,588),(1607,520),(1550,520)],'08':[(1607,588),(1700,588),(1700,722),(1550,722),(1550,658),(1607,658)],'09':B(1550,1700,722,860),
'20':B(1193,1342,668,822),'19':B(1193,1342,822,893),'18':[(1193,893),(1342,893),(1342,985),(1287,985),(1287,1055),(1193,1055)],'18A':[(1193,1055),(1287,1055),(1287,1121),(1342,1121),(1342,1213),(1193,1213)],'16':B(1193,1342,1213,1284),'15':B(1193,1342,1284,1438),
'10':B(1370,1497,842,927),'11':B(1370,1497,927,1059),'12':B(1370,1497,1059,1191),'12A':B(1370,1497,1191,1277),'15A':B(1370,1497,1277,1438)}
LF1=[box(1515,290,1556,843),box(1336,692,1556,843),box(1336,722,1376,1312),box(1500,500,1612,665),box(1280,980,1376,1125)]
F2={'06':B(465,682,484,655),'08A':B(682,805,484,655),'08':[(805,484),(988,484),(988,592),(908,592),(908,655),(805,655)],'09':[(988,484),(1168,484),(1168,655),(1066,655),(1066,592),(988,592)],'10':B(1168,1345,484,655),
'05':B(511,696,688,832),'05A':B(696,793,688,832),'03':B(793,943,688,832),'02':B(943,1040,688,832),'01':B(1040,1136,688,832),
'11':[(1308,688),(1463,688),(1463,795),(1383,795),(1383,859),(1308,859)],'12':[(1463,688),(1646,688),(1646,859),(1541,859),(1541,795),(1463,795)],'12A':B(1646,1731,688,859),'15A':B(1731,1904,688,859),
'20':B(1117,1276,893,1063),'19':B(1276,1399,893,1063),'18':B(1399,1522,893,1063),'18A':B(1522,1646,893,1063),'16':B(1646,1728,893,1063),'15':B(1728,1902,893,1063)}
LF2=[box(646,650,1271,693),box(1130,650,1314,898),box(1134,854,1802,898),box(900,585,1074,693),box(1376,790,1548,898)]
F3={'05':B(1251,1400,180,316),'05A':B(1251,1400,316,424),'03':[(1251,424),(1400,424),(1400,515),(1344,515),(1344,583),(1251,583)],'02':[(1251,583),(1344,583),(1344,652),(1400,652),(1400,717),(1251,717)],'01':B(1251,1400,717,855),
'06':B(1429,1578,180,362),'08A':B(1429,1578,362,432),'08':B(1429,1568,432,581),'09':B(1429,1578,581,686),
'20':B(1453,1578,836,920),'19':B(1453,1578,920,1052),'18':B(1453,1578,1052,1184),'18A':B(1453,1578,1184,1268),'16':B(1453,1578,1268,1428),
'10':B(1606,1755,663,817),'11':B(1606,1755,817,887),'12':[(1606,887),(1755,887),(1755,1046),(1662,1046),(1662,979),(1606,979)],'12A':[(1662,1046),(1755,1046),(1755,1206),(1606,1206),(1606,1114),(1662,1114)],'15A':B(1606,1755,1206,1275),'15':B(1606,1755,1275,1428)}
LF3=[box(1394,287,1435,837),box(1394,686,1612,837),box(1574,717,1612,1304),box(1338,505,1435,660),box(1574,970,1668,1120)]
V1={'01':B(1010,1195,478,658),'02':[(1195,478),(1385,478),(1385,592),(1303,592),(1303,658),(1195,658)],'03':[(1385,478),(1578,478),(1578,658),(1467,658),(1467,592),(1385,592)],'05A':B(1578,1708,478,658),'05':B(1708,1933,478,658),
'10':B(1233,1334,695,848),'09':B(1334,1433,695,848),'08':B(1433,1626,695,848),'08A':B(1626,1730,695,848),'06':B(1730,1923,695,848),
'18A':B(425,608,692,873),'18':B(608,695,692,873),'19':[(695,692),(887,692),(887,808),(805,808),(805,873),(695,873)],'20':[(887,692),(1054,692),(1054,873),(970,873),(970,808),(887,808)],
'16':B(425,608,912,1092),'15':B(608,694,912,1092),'15A':B(694,825,912,1092),'12A':B(825,953,912,1092),'12':B(953,1085,912,1092),'11':B(1085,1246,912,1092)}
LV1=[box(1050,653,1762,700),box(1050,653,1238,918),box(544,868,1190,918),box(1297,586,1473,700),box(799,802,976,918)]
V3={'06':B(1255,1403,253,386),'05':B(1255,1403,386,455),'05A':[(1255,455),(1403,455),(1403,546),(1349,546),(1349,614),(1255,614)],'03':[(1255,614),(1349,614),(1349,683),(1403,683),(1403,770),(1255,770)],'02':B(1255,1403,770,878),'01':B(1255,1403,878,1011),
'08A':B(1433,1558,253,495),'08':B(1433,1558,495,625),'09':B(1433,1558,625,756),'10':B(1433,1558,756,837),
'20':B(1431,1579,987,1054),'19':B(1431,1579,1054,1160),'18':B(1431,1579,1160,1266),'18A':B(1431,1579,1266,1335),'16':B(1431,1579,1335,1485),
'11':B(1608,1756,819,941),'12':B(1608,1756,941,1005),'12A':[(1608,1005),(1756,1005),(1756,1178),(1663,1178),(1663,1110),(1608,1110)],'15A':[(1663,1178),(1756,1178),(1756,1336),(1608,1336),(1608,1245),(1663,1245)],'15':B(1608,1756,1336,1485)}
LV3=[box(1397,360,1439,955),box(1427,832,1614,992),box(1573,837,1614,1382),box(1343,540,1439,690),box(1573,1104,1669,1251)]
V3A={'05A':B(338,487,115,397),'03':B(338,487,397,549),'02':B(338,487,549,701),'01':B(338,487,701,800),
'05':B(522,690,115,270),'06':B(522,690,270,389),'08A':[(522,389),(690,389),(690,573),(583,573),(583,492),(522,492)],'08':[(583,573),(690,573),(690,717),(522,717),(522,648),(583,648)],'09':B(522,690,717,841),'10':B(522,690,841,1003),
'21':B(110,281,761,917),'20':B(110,281,917,997),'19':[(110,997),(281,997),(281,1068),(217,1068),(217,1148),(110,1148)],'18':[(110,1148),(217,1148),(217,1230),(281,1230),(281,1302),(110,1302)],'18A':B(110,281,1302,1382),'16':B(110,281,1382,1553),
'11':B(313,487,967,1086),'12':B(313,487,1086,1258),'12A':[(333,1258),(487,1258),(487,1337),(313,1337),(313,1292),(333,1292)],'15A':[(313,1337),(487,1337),(487,1417),(350,1417),(350,1384),(313,1384)],'15':[(313,1384),(350,1384),(350,1417),(487,1417),(487,1553),(313,1553)]}
LV3A=[box(480,238,528,1003),box(276,795,528,972),box(276,917,318,1427),box(480,485,590,655),box(210,1060,318,1238)]
DOI_V2={'01':'10','02':'09','03':'08','05A':'08A','05':'06','06':'05','08A':'05A','08':'03','09':'02','10':'01','18A':'15A','18':'12A','19':'12','20':'11','16':'15','15':'16','15A':'18A','12A':'18','12':'19','11':'20'}
lat=lambda p,s:[(s-x,y) for x,y in p][::-1]
V2={DOI_V2[c]:lat(p,2358) for c,p in V1.items()};LV2=[affinity.affine_transform(g,[-1,0,0,1,2358,0]) for g in LV1]
KH={'S1':(F1,LF1,'f1.jpg'),'S2':(F2,LF2,'f2.jpg'),'S3':(F3,LF3,'f3.jpg'),'V1':(V1,LV1,'v1.png'),'V2':(V2,LV2,'v1.png'),'V3':(V3,LV3,'v3.png'),'V3A':(V3A,LV3A,None),'F1':(F1,LF1,'f1.jpg'),'F2':(F2,LF2,'f2.jpg'),'F3':(F3,LF3,'f3.jpg')}
# khung từng tòa trên TMB.jpg (xem ở 2576 px) và tòa tương ứng đã dò trên mặt bằng Ocean Park 3
OF={'S1':(118,222,566,824,'The Spark 1'),'S2':(344,592,450,562,'The Spark 2'),'S3':(719,818,565,821,'The Spark 3'),'V1':(902,1165,445,558,'The Vision 1'),'V2':(1406,1673,445,558,'The Vision 3'),'V3':(915,1028,884,1152,'The Vision 2'),'V3A':(1553,1667,886,1151,'The Vision 4'),
'F1':(1746,1856,575,853,'The Flow 1'),'F2':(1962,2227,471,586,'The Flow 2'),'F3':(2331,2441,577,856,'The Flow 3')}
TK=json.load(open(G+'/du-an/vinhomes-ocean-park-2/quanh/toan-khu-3d.json'));LAT=TK['lat'];K=1/math.cos(math.radians(LAT))
TKT=TK['toa'] if isinstance(TK['toa'],dict) else {}
giua=lambda v:np.array([(min(q[i] for q in v)+max(q[i] for q in v))/2 for i in (0,1)])
hop=lambda v:np.array(Polygon(v).minimum_rotated_rectangle.centroid.coords[0])
b=np.array([hop(TKT['Masteri Era Landmark·'+o[4]]['vien']) for o in OF.values()]);r=np.array([((o[0]+o[1])/2,(o[2]+o[3])/2) for o in OF.values()],float)
z=(r-r.mean(0))@[1,1j];w=(b-b.mean(0))@[1,1j];k=(np.conj(z)@w)/(np.conj(z)@z);TH=math.atan2(k.imag,k.real)
xz0=lambda p:(lambda q:np.array([q.real+b[:,0].mean(),q.imag+b[:,1].mean()]))(((np.array(p,float)-r.mean(0))@[1,1j])*k)
print('m/px TMB',abs(k),'xoay',math.degrees(TH),'lệch tâm (m)',[round(float(np.hypot(*(xz0(a)-c))),1) for a,c in zip(r,b)])
C0=xz0((1290,650));xz=lambda p:xz0(p)-C0
TAM=[TK['tam'][0]+C0[0]*K,TK['tam'][1]-C0[1]*K]
r2=lambda q:[[round(x,2),round(y,2)] for x,y in list(q.exterior.coords)[:-1]]
af=lambda q,m:affinity.affine_transform(q,[m[0],m[1],m[3],m[4],m[2],m[5]])
PK={'S':'The Spark','V':'The Vision','F':'The Flow'};MTC={'S':'s','V':'v','F':'f'}
for a,c in (('S1','F1'),('S2','F2'),('S3','F3')):
    A,C=({x['c']:(x['l'],x['tim'],x['tt']) for x in CAN[t]['cao']} for t in (a,c));assert A==C,(a,c)
toa={}
for t,(A,LA,anh) in KH.items():
    dt={x['c']:x for x in CAN[t]['cao']};assert set(dt)==set(A),(t,set(dt)^set(A))
    P={c:Polygon(p) for c,p in A.items()};assert all(p.is_valid for p in P.values())
    s=math.sqrt(sum(p.area for p in P.values())/sum(float(dt[c]['tim']) for c in P))
    lech={c:round(p.area/s/s/float(dt[c]['tim'])*100-100,1) for c,p in P.items()};mx=max(lech.items(),key=lambda q:abs(q[1]))
    for i,(c1,p) in enumerate(P.items()):
        for c2,q in list(P.items())[i+1:]: assert p.intersection(q).area<s*s*.6,(t,c1,c2)
    v=unary_union(list(P.values())+LA).buffer(4,join_style=2).buffer(-4,join_style=2);v=Polygon((max(v.geoms,key=lambda q:q.area) if v.geom_type!='Polygon' else v).exterior).simplify(1.5)
    x0,y0,x1,y1=v.bounds;X=xz(((OF[t][0]+OF[t][1])/2,(OF[t][2]+OF[t][3])/2));a,bb=math.cos(TH)/s,math.sin(TH)/s;cx,cy=(x0+x1)/2,(y0+y1)/2
    m=[a,-bb,X[0]-a*cx+bb*cy,bb,a,X[1]-bb*cx-a*cy]
    print(t,'px/m',round(s,2),'lệch DT % lớn nhất',mx,'dài tòa',round(max(x1-x0,y1-y0)/s,1),'m; trên TMB',round(max(OF[t][1]-OF[t][0],OF[t][3]-OF[t][2])*abs(k),1))
    o=[{'c':c,'l':dt[c]['l'],'h':dt[c]['h'],'p':r2(af(P[c],m))} for c in sorted(P)]
    n={'t':list(range(CAN[t]['tu'],28)),'mb':t,'o':o}
    if anh:
        im=Image.open(NG+anh).convert('RGB');W0=2314 if anh[0]=='f' else 2284;f=im.width/W0;
        if t=='V2': g_=Image.new('RGB',(round(2358*f),im.height),(255,255,255));g_.paste(im.transpose(Image.FLIP_LEFT_RIGHT),(round(2358*f)-im.width,0));im=g_   # V2 đối xứng V1: lật bản vẽ V1 (tham khảo)
        p_=12;hopa=(x0-p_,y0-p_,x1+p_,y1+p_);q=im.crop([round(z_*f) for z_ in hopa]);ty=min(1,2000/max(q.size));q=q.resize((round(q.width*ty),round(q.height*ty)),Image.LANCZOS);q.save(D+f'mb/{t}.webp',quality=86,method=6)
        u=(hopa[2]-hopa[0])/q.width;n['op']={'w':q.width,'h':q.height,'m':[round(z_,6) for z_ in (m[0]*u,m[1]*u,m[2]+m[0]*hopa[0]+m[1]*hopa[1],m[3]*u,m[4]*u,m[5]+m[3]*hopa[0]+m[4]*hopa[1])]}
    toa[t]={'ten':['TÒA '+t,PK[t[0]]],'vien':r2(af(v,m)),'n':28,'nhom':[n]}
MT=json.load(open(G+'/tools/masteri-era/mat-tien.json'))
for t in toa: toa[t]['mt']=MT[t[0]]
# nền: tổng mặt bằng, bỏ dải tiêu đề, cắt theo 3 lô đất
im=Image.open(NG+'tmb.jpg').convert('RGB');f=im.width/2576;y0=395
from PIL import ImageDraw,ImageFilter   # tòa in trên tổng mặt bằng to hơn tòa thật khoảng 20%: xoá nhãn căn in sẵn quanh chân tòa 3D, thay bằng sân lát sáng
mk=Image.new('L',im.size,0);dr=ImageDraw.Draw(mk);Mi=np.linalg.inv(np.array([[k.real,-k.imag],[k.imag,k.real]]))
for t in toa:
    c=np.array([(OF[t][0]+OF[t][1])/2,(OF[t][2]+OF[t][3])/2]);v=(np.array(toa[t]['vien'])+C0-b.mean(0))@Mi.T+r.mean(0);v=c+(v-v.min(0)-(v.max(0)-v.min(0))/2)
    kx,ky=[(OF[t][2*i+1]-OF[t][2*i]+6)/(v.max(0)-v.min(0))[i] for i in (0,1)];dr.polygon([tuple(((q-c)*[kx,ky]+c)*f) for q in v],fill=255)
mk=mk.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(2));im=Image.composite(Image.new('RGB',im.size,(188,186,180)),im,mk);q=im.crop((0,round(y0*f),im.width,round(1185*f)));q=q.resize((3000,round(q.height*3000/q.width)),Image.LANCZOS);q.save(D+'nen-tmb.webp',quality=82,method=6);u=2576/q.width
o0,ox,oy=xz((0,y0)),xz((1000*u,y0)),xz((0,y0+1000*u));nm=[(ox-o0)[0]/1000,(oy-o0)[0]/1000,o0[0],(ox-o0)[1]/1000,(oy-o0)[1]/1000,o0[1]]
rg=[[round(float(a),2) for a in xz(p)] for p in [(78,404),(870,404),(870,425),(2485,418),(2485,888),(1702,888),(1680,888),(1680,1170),(890,1170),(890,872),(78,872)]]
H={'nguon':'Mặt bằng tầng, tổng mặt bằng Masterise Homes; vị trí lệch vài mét.','tam':[round(float(x),2) for x in TAM],'lat':LAT,'tang':{'h1':5.4,'h':3.3,'n':28},'duong':[],'nhin':{'tam':[0,0],'r':400},
 'nen':{'anh':'/du-an/Masteri-Era-Landmark/nen-tmb.webp?v=1','w':q.width,'h':q.height,'m':[round(float(x),6) for x in nm],'cat':rg},'toa':toa}
json.dump(H,open(D+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(CAN,open(D+'thong-so.json','w'),ensure_ascii=False,separators=(',',':'))
