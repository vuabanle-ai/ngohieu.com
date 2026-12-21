import sys,cv2,numpy as np,json
sys.path.insert(0,'/home/claude/work/sf')
from chia import chia
from shapely.geometry import Polygon
from shapely.ops import unary_union
def seg(img,L,extra={}):
    im=cv2.imread(img);items=[(k,p) for k,p in L.items()]+[(k,p) for k,ps in extra.items() for p in ps]
    pts=[(int(x),int(y),12) for k,(x,y) in items]
    out,B=chia(im,pts);U={}
    for (k,_),o in zip(items,out):
        if o is None or len(o)<3: continue
        U.setdefault(k,[]).append(Polygon(o).buffer(0))
    res={}
    for k,ps in U.items():
        u=unary_union([p.buffer(3) for p in ps]).buffer(-3)
        if u.geom_type!='Polygon': u=max(u.geoms,key=lambda g:g.area)
        res[k]=[list(c) for c in u.exterior.coords[:-1]]
    return res,im
