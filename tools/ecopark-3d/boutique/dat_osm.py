# Sửa vị trí 3 tòa Boutique (25/12/2026, anh Hiếu báo sai): trên ảnh Google và OpenStreetMap, khối "Swanlake Residences R1/R2/R3"
# gồm tháp Onsen + khối nhà bậc thang sát phía bắc tháp (Boutique). Bản đặt cũ (sơ đồ nhỏ trong PDF) đúng thứ tự B3-R3, B2-R2, B1-R1
# nhưng lệch ra ngoài mép đông khối OSM và cách tháp một khoảng. Ở đây giữ góc gần như cũ (±12°), dời/xoay nhẹ cho tòa nằm trọn
# trong khối OSM, không chồng tháp Onsen, sát cạnh bắc tháp (vị trí vẫn là minh họa, lệch vài mét).
import json,math,numpy as np
from shapely.geometry import Polygon
from shapely import affinity
R=6378137;T0=[11791837.96,2386673.13];LAT=20.9563381;K=1/math.cos(math.radians(LAT))
def merc(la,lo): return math.radians(lo)*R, math.log(math.tan(math.pi/4+math.radians(la)/2))*R
def toan(mx,my): return ((mx-T0[0])/K,(T0[1]-my)/K)
O=json.load(open('osm-onsen.json'));H=json.load(open('../../../du-an/Ecopark-Hung-Yen/onsen/hinh-3d.json'))
hk=1/math.cos(math.radians(H['lat']))
def onsen(m): return Polygon([toan(H['tam'][0]+x*hk,H['tam'][1]-z*hk) for x,z in H['toa'][m]['vien']])
L=json.load(open('loc.json'));V0=Polygon(L['V']['0'])
D=json.load(open('dat.json'))
for b,m in [('B1','R1'),('B2','R2'),('B3','R3')]:
    o=Polygon([toan(*merc(a,c)) for a,c in O[m]]).buffer(1);t=onsen(m).buffer(1.5)
    g0,(tx0,ty0)=D[b]['g'],D[b]['t'];best=None
    for g in np.arange(g0-12,g0+12.01,1.5):
        A=affinity.rotate(V0,g,origin=(0,0))
        c0=affinity.translate(A,tx0,ty0).centroid
        for ex in np.arange(-40,40.1,1):
            for ez in np.arange(-40,40.1,1):
                C=affinity.translate(A,tx0+ex,ty0+ez)
                ngoai=C.difference(o).area; chong=C.intersection(t).area
                cach=C.distance(t)
                f=ngoai+3*chong+2*cach+0.02*(ex*ex+ez*ez)+0.5*abs(g-g0)
                if best is None or f<best[0]: best=(f,float(g),tx0+ex,ty0+ez,ngoai,chong,cach,ex,ez)
    print(b,m,'goc',g0,'->',best[1],'doi',best[7],best[8],'ngoai OSM',round(best[4],1),'chong thap',round(best[5],1),'cach thap',round(best[6],1))
    D[b]=dict(iou=D[b].get('iou'),fl=1,g=best[1],t=[best[2],best[3]],ghi='nằm trong khối OSM Swanlake Residences '+m+', sát cạnh bắc tháp')
json.dump(D,open('dat.json','w'))
