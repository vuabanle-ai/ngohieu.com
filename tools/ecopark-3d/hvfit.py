import json,numpy as np
from hvmz import ref
def fit0(C,P,s0,t0):
    X=C*s0+t0;keep=np.ones(len(C),bool)
    for _ in range(6):
        nn=np.array([int(np.argmin(np.linalg.norm(P-x,axis=1))) for x in X]);Q=P[nn];k=keep
        A=np.zeros((2*k.sum(),3));b=Q[k].reshape(-1);A[0::2,0]=C[k,0];A[0::2,1]=1;A[1::2,0]=C[k,1];A[1::2,2]=1
        s,tx,ty=np.linalg.lstsq(A,b,rcond=None)[0];X=C*s+[tx,ty];e=np.linalg.norm(X-Q,axis=1);keep=e<12
    return s,np.array([tx,ty]),e.round(1),nn,keep
if __name__=='__main__':
    O={}
    for t,f,s0,t0 in [('H1','a-mezza-1',1,(27.6,0)),('H2','a-mezza-2',1.046,None)]:
        C=np.array(json.load(open('../hv/'+f+'.json')))[:,:2].astype(float);P,ma=ref(t)
        if t0 is None: t0=P.mean(0)-s0*C.mean(0)
        s,tt,e,nn,k=fit0(C,P,s0,np.array(t0));print(t,round(s,4),tt.round(1),e.tolist(),k.sum())
        O[t]=dict(s=s,t=tt.tolist(),ma=[ma[i] for i in nn],c=C.tolist())
    json.dump(O,open('hvfit.json','w'))
