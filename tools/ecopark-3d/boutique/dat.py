import json,numpy as np
from shapely.geometry import Polygon
from shapely import affinity
L=json.load(open('loc.json'));V0=Polygon(L['V']['0'])
lo=[Polygon(p).buffer(0) for p in json.load(open('lo.json'))];lo=[p for p in lo if p.area>500]
lo=sorted(lo,key=lambda p:-p.centroid.y)   # z lớn (nam) trước: B1, B2, B3
KQ={}
for ten,h in zip(['B1','B2','B3'],lo):
  best=(0,)
  for fl in (1,):
    A=affinity.scale(V0,1,fl,origin=(0,0))
    for g in range(0,360,2):
      B=affinity.rotate(A,g,origin=(0,0));B=affinity.translate(B,h.centroid.x-B.centroid.x,h.centroid.y-B.centroid.y)
      for dx in (-2,0,2):
        for dy in (-2,0,2):
          C=affinity.translate(B,dx,dy);iou=C.intersection(h).area/C.union(h).area
          if iou>best[0]: best=(iou,fl,g,h.centroid.x-affinity.rotate(A,g,origin=(0,0)).centroid.x+dx,h.centroid.y-affinity.rotate(A,g,origin=(0,0)).centroid.y+dy)
  # tinh chỉnh góc 0.5°
  iou,fl,g,tx,ty=best
  for g2 in np.arange(g-2,g+2.01,.5):
    A=affinity.rotate(affinity.scale(V0,1,fl,origin=(0,0)),g2,origin=(0,0))
    for dx in np.arange(-2,2.1,.5):
      for dy in np.arange(-2,2.1,.5):
        C=affinity.translate(A,tx+dx-(0),ty+dy);i2=C.intersection(h).area/C.union(h).area
        if i2>best[0]: best=(i2,fl,float(g2),tx+dx,ty+dy)
  print(ten,'IoU',round(best[0],3),'lật',best[1],'góc',best[2],'dời',round(best[3],1),round(best[4],1),'lỗ',round(h.area))
  KQ[ten]=dict(iou=best[0],fl=best[1],g=best[2],t=[best[3],best[4]])
json.dump(KQ,open('dat.json','w'))
