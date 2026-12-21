"""Đặt khung tòa từ bản vẽ (điểm pt) lên khối nhà OSM: tìm góc xoay, tỉ lệ, dời sao cho IoU lớn nhất."""
import math,numpy as np
from shapely.geometry import Polygon
from shapely import affinity
RR=20037508.342789244
def merc(lat,lon): return np.array([lon*RR/180, math.log(math.tan((90+lat)*math.pi/360))*RR/math.pi])
def tf(P,th,s,t):
    P=np.asarray(P,float);c,sn=math.cos(th),math.sin(th)
    return np.c_[s*(c*P[:,0]-sn*P[:,1])+t[0], s*(sn*P[:,0]+c*P[:,1])+t[1]]
def iou(a,b):
    i=a.intersection(b).area;return i/(a.area+b.area-i)
def khop(plan,osm,s0,sr=(0.9,1.1),goc=None,co_s=True):
    """plan: Polygon (pt, y xuống); osm: Polygon mét (x đông, z nam). trả th,s,t,iou"""
    pc=np.array(plan.centroid.coords[0]);P=np.array(plan.exterior.coords)-pc
    oc=np.array(osm.centroid.coords[0])
    best=(-1,)
    ths=np.radians(np.arange(0,360,2)) if goc is None else np.radians(np.arange(goc-20,goc+20,2))
    for s in (np.linspace(s0*sr[0],s0*sr[1],9) if co_s else [s0]):
        for th in ths:
            q=Polygon(tf(P,th,s,oc));v=iou(q,osm)
            if v>best[0]: best=(v,th,s,oc.copy())
    v,th,s,t=best
    for step in [2,1,.5,.25,.1]:
        imp=True
        while imp:
            imp=False
            for dth,ds,dx,dz in [(math.radians(step/2),0,0,0),(-math.radians(step/2),0,0,0),*([(0,s*step/100,0,0),(0,-s*step/100,0,0)] if co_s else []),(0,0,step,0),(0,0,-step,0),(0,0,0,step),(0,0,0,-step)]:
                q=Polygon(tf(P,th+dth,s+ds,t+[dx,dz]));w=iou(q,osm)
                if w>v+1e-6: v,th,s,t=w,th+dth,s+ds,t+np.array([dx,dz]);imp=True
    return dict(th=th,s=s,t=(t-tf(pc[None],th,s,[0,0])[0]).tolist(),iou=v)
