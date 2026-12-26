import cv2,numpy as np,glob,sys
DA='/home/claude/ngohieu.com/du-an/Flamingo-Co-Loa-City/'
def L(n): return cv2.imread(glob.glob(f'/mnt/user-data/uploads/{n}*')[0])
def warp(i,q,s=1.):
  q=np.float32(q);w=max(np.linalg.norm(q[1]-q[0]),np.linalg.norm(q[2]-q[3]))*s;h=max(np.linalg.norm(q[3]-q[0]),np.linalg.norm(q[2]-q[1]))*s;w,h=int(w),int(h)
  return cv2.warpPerspective(i,cv2.getPerspectiveTransform(q,np.float32([(0,0),(w,0),(w,h),(0,h)])),(w,h),flags=cv2.INTER_LANCZOS4)
def dep(i,sat=1.12,giay=False):
  i=cv2.fastNlMeansDenoisingColored(i,None,2 if giay else 5,4,5,15)
  if giay:  # nền giấy: chia cho nền sáng để hết vệt bóng, nền về trắng
    b=cv2.dilate(cv2.resize(i,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),np.ones((25,25)));b=cv2.GaussianBlur(cv2.medianBlur(b,31),(0,0),22);b=cv2.resize(b,i.shape[1::-1]);b=np.maximum(b,150)
    i=cv2.divide(i,b,scale=252)
  else:
    lab=cv2.cvtColor(i,cv2.COLOR_BGR2LAB);l=lab[...,0];lo,hi=np.percentile(l,[.8,99.4]);lut=np.clip((np.arange(256)-lo)/(hi-lo),0,1)**.96*250+3
    l2=cv2.LUT(l,lut.astype(np.uint8));c=cv2.createCLAHE(1.3,(6,6)).apply(l2);lab[...,0]=cv2.addWeighted(l2,.6,c,.4,0);i=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR)
  h=cv2.cvtColor(i,cv2.COLOR_BGR2HSV);h[...,1]=cv2.convertScaleAbs(h[...,1],alpha=sat);i=cv2.cvtColor(h,cv2.COLOR_HSV2BGR)
  g=cv2.GaussianBlur(i,(0,0),1.3);return cv2.addWeighted(i,1.4,g,-.4,0)
def bo(a,b,c,d): return [(c,b),(c,d),(a,d),(a,b)]  # x0,y0,x1,y1 trên ảnh chụp dọc -> TL,TR,BR,BL khi xoay thẳng
PC={'biet-thu-dao':('5e6c',[(1222,405),(1216,1238),(780,1238),(792,402)],1.8),'can-ho-forest-in-the-sky':('5e6c',[(552,385),(548,1238),(82,1238),(94,368)],1.8),
'rung-duoi-nuoc':('5e6c',[(1392,1250),(1410,2072),(842,2092),(838,1250)],1.7),'pho-hoa':('5e6c',[(560,1250),(556,2128),(80,2140),(80,1250)],1.8),
'dai-lo-shophouse':('701f',[(610,362),(592,1230),(72,1234),(70,340)],1.8),'cong-vien-rock-park':('701f',[(1235,1240),(1228,2090),(985,2092),(985,1240)],1.8),
'cong-vien-anh-sang':('701f',bo(724,390,910,768),2.2),'khu-dao-ban-dem':('701f',[(911,826),(912,1200),(728,1198),(727,826)],2.2),'biet-thu-ven-ho':('701f',[(372,1287),(372,1726),(104,1726),(104,1285)],2.2),
'trung-tam-thuong-mai':('5d2d',[(1238,1287),(1246,1665),(990,1668),(984,1286)],2.2),'trung-tam-trien-lam':('5d2d',[(1246,1690),(1246,2068),(852,2084),(850,1694)],1.9),'truong-lien-cap':('5d2d',[(962,1288),(966,1672),(710,1676),(706,1288)],2.2),
'benh-vien-an-tue':('5d2d',[(396,1290),(396,2106),(114,2118),(112,1290)],1.8),'trung-tam-vui-choi':('5d2d',[(826,1696),(826,2084),(418,2104),(416,1708)],1.9),
'toan-canh-biet-thu':('fcd3',[(1318,700),(1322,1682),(850,1682),(850,700)],1.5),'mai-nang-luong':('fcd3',[(626,112),(628,900),(136,900),(128,96)],1.8),'aviary-phong-khach':('fcd3',[(628,914),(628,1686),(136,1694),(136,908)],1.8),
'be-boi-tren-mai':('ed69',[(588,8),(588,905),(34,905),(26,4)],1.7),'farm-sky':('ed69',[(1166,40),(1172,920),(830,920),(830,40)],1.7),
'vi-tri-lien-ket':('f97c',[(1378,376),(1420,2034),(94,2122),(66,326)],1.25),'phoi-canh-tong-the':('ef09',[(1449,420),(1432,2196),(74,2206),(68,386)],1.25)}
MAU={'grand-island-villa':('c2f6',[(1186,222),(1203,1161),(208,1167),(206,204)],[(1205,1172),(1226,2350),(236,2356),(240,1174)]),
'island-villa':('25ac',[(1306,408),(1310,1244),(446,1247),(440,412)],[(1312,1254),(1315,2228),(80,2262),(74,1258)]),
'floating-townhouse':('52ad',[(1328,408),(1330,1255),(460,1263),(445,380)],[(1334,1266),(1346,2276),(92,2328),(66,1276)]),
'boulevard-shophouse':('427e',[(1348,548),(1353,1375),(500,1382),(492,520)],[(1354,1388),(1358,2380),(172,2430),(140,1392)]),
'forest-shophouse':('bdbf',[(1338,388),(1328,1259),(440,1262),(435,396)],[(1322,1272),(1322,2284),(64,2302),(60,1274)]),
'green-townhouse':('a891',[(1320,382),(1335,1217),(460,1232),(443,376)],[(1336,1230),(1350,2244),(94,2262),(84,1246)])}
def sv(p,i,q=84,mx=None):
  if mx and i.shape[1]>mx: i=cv2.resize(i,(mx,round(i.shape[0]*mx/i.shape[1])),interpolation=cv2.INTER_AREA)
  cv2.imwrite(p,i,[cv2.IMWRITE_WEBP_QUALITY,q])
if __name__=='__main__':
  T=[]
  for k,(n,q,s) in PC.items():
    im=dep(warp(L(n),q,s));sv(DA+f'pc/{k}.webp',im,82,1800);T.append((k,im))
  for k,(n,a,b) in MAU.items():
    im=dep(warp(L(n),a,1.5));sv(DA+f'mau/{k}.webp',im,84);T.append((k,im))
    im=dep(warp(L(n),b,1.5),1.08,True);sv(DA+f'mau/{k}-mat-bang.webp',im,86);T.append((k+'-mb',im))
  m=dep(warp(L('8e24'),[(1560,404),(1556,568),(1450,568),(1450,404)],4),1.08,True);sv(DA+'mau/grand-island-villa-mai.webp',m,84);T.append(('gvmai',m))
  c=[]
  for k,i in T:
    s=min(380/i.shape[1],250/i.shape[0]);j=cv2.resize(i,None,fx=s,fy=s,interpolation=3);b=np.full((275,390,3),30,np.uint8);b[:j.shape[0],:j.shape[1]]=j;cv2.putText(b,k,(3,268),0,.5,(255,255,255),1);c.append(b)
  while len(c)%5: c.append(c[0]*0)
  cv2.imwrite('ts2.jpg',np.vstack([np.hstack(c[x:x+5]) for x in range(0,len(c),5)]))
