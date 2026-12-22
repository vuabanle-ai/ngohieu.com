import sys;sys.path.insert(0,'/home/claude/ngohieu.com/tools/ecopark-3d')
import vec,fitz,re,json,numpy as np
from scipy.optimize import linear_sum_assignment
from shapely.geometry import Point,box
MAU={(0.616,0.8,0.929),(1.0,0.816,0.8),(1.0,0.894,0.882),(1.0,0.855,0.725),(0.78,0.965,0.906)}
d=fitz.open('mbt.pdf');R={}
for pg,key in enumerate(['tt1-a','tt1-b','tt2-a','tt2-b']):
  p=d[pg];F=[(f,P) for f,P,o in vec.fills(p,500) if f in MAU]
  W=p.get_text('words');ws=sorted(W,key=lambda w:(w[5],w[6],w[7]))
  labs=[]
  for i,w in enumerate(W):
    t=w[4]
    if re.fullmatch(r'\d{2}A?|\dA',t) and w[0]>300 and w[3]-w[1]>20:
      # tìm loại + diện tích gần (cùng khối)
      near=[v for v in W if abs(v[1]-w[1])<40 and 0<v[0]-w[0]<160]
      a=[re.match(r'\d+[.,]\d',v[4]).group(0).replace(',','.') for v in near if re.match(r'\d+[.,]\d',v[4])]
      typ=' '.join(v[4] for v in sorted(near,key=lambda v:(round(v[1]),v[0])) if re.fullmatch(r'\dPN|\dVS|Studio',v[4]))
      if a: labs.append((t,typ,a[0],((w[0]+w[2])/2,(w[1]+w[3])/2),box(w[0]-5,w[1]-5,w[2]+130,w[3]+30)))
  # bỏ chữ ở sơ đồ cắt tầng (x<300 đã bỏ) ; ghép
  n=len(F);m=len(labs)
  ar=np.array([P.area for f,P in F]);la=np.array([float(l[2]) for l in labs])
  k=np.median(ar)/np.median(la)
  C=np.zeros((m,n))
  for i,l in enumerate(labs):
    for j,(f,P) in enumerate(F):
      C[i,j]=P.distance(l[4])/20+abs(np.log(P.area/(float(l[2])*k)))*3
  r,c=linear_sum_assignment(C)
  out={}
  for i,j in zip(r,c):
    t,typ,a,ctr,_=labs[i];P=F[j][1]
    out[t]=dict(loai=typ,dt=a,p=[list(map(lambda v:round(v,2),q)) for q in P.exterior.coords[:-1]],cost=round(C[i,j],2),ratio=round(P.area/float(a),2))
  R[key]=out
  print(key,len(F),len(labs),sorted((t,v['loai'],v['dt'],v['cost'],v['ratio']) for t,v in out.items()))
json.dump(R,open('can.json','w'),ensure_ascii=False)
