import json,numpy as np,sys
sys.path.insert(0,'../sf')
from du import NHOM
R=json.load(open('../sf/tron.json'))
def ref(t):
    k=[q for q in R if q.split('/')[-1].split('.')[0]==NHOM[t]['a']['rep']][0];return np.array(R[k])[:,:2].astype(float),NHOM[t]['a']['ma'].split()
def sim(A,B):  # B ~ s R A + t
    ca,cb=A.mean(0),B.mean(0);a,b=A-ca,B-cb;H=a.T@b;U,S,Vt=np.linalg.svd(H);Rm=Vt.T@U.T
    if np.linalg.det(Rm)<0: Vt[1]*=-1;Rm=Vt.T@U.T
    s=S.sum()/(a**2).sum();return s,Rm,cb-s*Rm@ca
OUT={}
for t,f in [('H1','a-mezza-1'),('H2','a-mezza-2')]:
    C=np.array(json.load(open('../hv/'+f+'.json')))[:,:2].astype(float);P,ma=ref(t)
    # khớp sơ bộ: dịch + tỉ lệ theo trọng tâm & độ rộng, rồi láng giềng gần nhất, rồi fit
    s0=np.std(P)/np.std(C);T=P.mean(0)-s0*C.mean(0);X=C*s0+T
    for it in range(3):
        nn=[int(np.argmin(np.linalg.norm(P-x,axis=1))) for x in X]
        s,Rm,tt=sim(C,P[nn]);X=(C@Rm.T)*s+tt
    e=np.linalg.norm(X-P[nn],axis=1)
    print(t,'s',round(s,4),'goc',round(np.degrees(np.arctan2(Rm[1,0],Rm[0,0])),2),'t',tt.round(1),'sai',e.round(1).tolist(),'trung',len(set(nn)))
    OUT[t]=dict(M=np.hstack([s*Rm,tt[:,None]]).tolist(),ma=[ma[i] for i in nn],c=C.tolist())
json.dump(OUT,open('hvmz.json','w'))
