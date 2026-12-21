import json,numpy as np,cv2,sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
K=json.load(open('khung.json'))
PXM={'SF1':27.9,'SF2':23.3,'SF3':25.6,'H1':34.93,'H2':36.77}
MPX=0.27883  # m / px vệ tinh z19
def vien(t):
    ps=[Polygon(u['p']).buffer(0) for u in K[t+'a']['u'].values()]
    R=2.6*PXM[t];g=unary_union([p.buffer(R,join_style=2) for p in ps]).buffer(-R,join_style=2)
    if g.geom_type!='Polygon': g=max(g.geoms,key=lambda x:x.area)
    return np.array(g.exterior.coords)
def tf(t,phi,T,P):  # ảnh -> px vệ tinh
    c=np.array([K[t+'a']['W']/2,K[t+'a']['H']/2]);th=np.radians(phi);R=np.array([[np.cos(th),-np.sin(th)],[np.sin(th),np.cos(th)]])
    return (np.asarray(P)-c)@R.T/PXM[t]/MPX+T
def ve(img,out,ds,scale=.7):
    im=cv2.imread(img)
    for t,phi,T,col in ds:
        p=tf(t,phi,T,vien(t));cv2.polylines(im,[p.astype(np.int32)],True,col,3)
        for m,u in K[t+'a']['u'].items():
            q=tf(t,phi,T,u['p']);cv2.polylines(im,[q.astype(np.int32)],True,col,1)
    cv2.imwrite(out,cv2.resize(im,None,fx=scale,fy=scale))
if __name__=='__main__':
    ds=json.loads(sys.argv[3]);ve(sys.argv[1],sys.argv[2],[(d[0],d[1],np.array(d[2]),tuple(d[3])) for d in ds])
