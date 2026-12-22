# Nhà phố vườn Haven Park (SH-PT2.xx, "TMB-NhaPhoVuon_HavenPark-110621.pdf", ảnh raster): 16 lô một dãy, mặt tiền 7,3 / 5,5 m, sâu 30,0 m (ghi trên sơ đồ).
# Dãy đặt theo cạnh mặt đường của dãy nhà trên ảnh Esri z19 (gốc tile 416394/230904): mép trước (1930, 3713) -> (2225, 3836), giữa dãy ở giữa đoạn đó.
import math,json
MA=['01','02','03','05A','05','06','08A','08','09','10','11','12','12A','15A','15','16']
RONG=[7.3]+[5.5]*14+[7.3];DT=['220,0']+['165,0']*14+['220,0'];SAU=30.0
X0,Y0=416394,230904;N=2**19;MPX=2*math.pi*6378137/(256*N)*math.cos(math.radians(20.9575))
a=(1930,3713);b=(2225,3836);g=math.atan2(b[1]-a[1],b[0]-a[0]);ux,uy=math.cos(g),math.sin(g);vx,vy=-uy,ux
cx,cy=(a[0]+b[0])/2,(a[1]+b[1])/2
def ll(x,y):
  X=(X0*256+x)/256/N;Y=(Y0*256+y)/256/N;return [round(math.degrees(math.atan(math.sinh(math.pi*(1-2*Y)))),7),round(X*360-180,7)]
def px(u,v): return cx+(u*ux+v*vx)/MPX,cy+(u*uy+v*vy)/MPX
lo=[];u=-sum(RONG)/2
for m,r,d in zip(MA,RONG,DT):
  lo.append({'m':'SH-PT2.'+m,'dt':d,'r':str(r).replace('.',','),'p':[ll(*px(u,0)),ll(*px(u+r,0)),ll(*px(u+r,SAU)),ll(*px(u,SAU))]});u+=r
json.dump(lo,open('thap/npv-lo.json','w'),ensure_ascii=False)
print(len(lo),'goc',round(math.degrees(g),1),'dai',round(math.hypot(b[0]-a[0],b[1]-a[1])*MPX,1),'m')
