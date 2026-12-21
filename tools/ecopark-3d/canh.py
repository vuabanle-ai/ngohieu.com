import json,numpy as np,itertools
K=json.load(open('khung.json'))
def rigid(A,B):  # B ~ R A + t
    ca,cb=A.mean(0),B.mean(0);H=(A-ca).T@(B-cb);U,S,Vt=np.linalg.svd(H);R=Vt.T@U.T
    if np.linalg.det(R)<0: Vt[1]*=-1;R=Vt.T@U.T
    return R,cb-R@ca
def fit(a,b):
    ks=[m for m in K[a]['u'] if m in K[b]['u']];A=np.array([K[a]['u'][m]['c'] for m in ks],float);B=np.array([K[b]['u'][m]['c'] for m in ks],float)
    best=None
    for i,j in itertools.combinations(range(len(ks)),2):
        R,t=rigid(A[[i,j]],B[[i,j]]);e=np.linalg.norm((A@R.T+t)-B,axis=1);inl=e<60
        if best is None or inl.sum()>best[0]: best=(inl.sum(),inl)
    R,t=rigid(A[best[1]],B[best[1]]);e=np.linalg.norm((A@R.T+t)-B,axis=1)
    return R,t,[(k,round(float(x))) for k,x in zip(ks,e)],np.degrees(np.arctan2(R[1,0],R[0,0]))
for a,b in [('SF1b','SF1a'),('SF1c','SF1a'),('SF2b','SF2a'),('SF3b','SF3a')]:
    R,t,e,ang=fit(a,b);print(a,'->',b,round(ang,2),t.round(1),e)
