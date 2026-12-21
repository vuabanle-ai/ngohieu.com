import sys,json,cv2,numpy as np
sys.path.insert(0,'/home/claude/work/eco/s12')
from seg import seg
from tron2 import tron
R='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/can-ho/'
F={'SO1':{'A':'sol-forest-02','B':'sol-forest-03','C':'sol-forest-04','D':'sol-forest-05'},'SO2':{v:'sol-so2-'+v.lower() for v in 'ABCD'}}
ROW={'SO1':[['09','10','11','12','12A'],['05','06','08A','08','18A','16','15','15A'],['05A','03','02','01']],
     'SO2':[['12A','12','11','10','09'],['15A','15','16','18A','08','08A','06','05'],['01','02','03','05A']]}
for t,vs in F.items():
    for v,f in vs.items():
        im=cv2.imread(R+f+'.webp');cs=[(x,y) for x,y,r in tron(im) if y>250]
        if t=='SO1' and v=='C': cs.append((1777,375))
        ys=sorted(set(round(y/60) for x,y in cs));rows=[]
        cs.sort(key=lambda a:a[1]);grp=[]
        for p in cs:
            if grp and abs(p[1]-grp[-1][-1][1])<40: grp[-1].append(p)
            else: grp.append([p])
        L={}
        for g,names in zip(grp,ROW[t]):
            g.sort()
            if len(g)!=len(names): print('!!',t,v,len(g),len(names),g);continue
            for p,n in zip(g,names): L[n]=p
        if t=='SO1' and v=='C' and '12A' not in L: L['12A']=(1777,375)
        cv2.imwrite('/tmp/'+f+'.png',im)
        res,_=seg('/tmp/'+f+'.png',L,mau=True)
        json.dump(dict(unit=res,labs=L,W=im.shape[1],H=im.shape[0]),open(f'{t}{v}.json','w'))
        d=im.copy()
        for k,o in res.items(): cv2.polylines(d,[np.array(o,np.int32)],True,(0,0,255),3);cv2.putText(d,k,tuple(map(int,L[k])),0,1,(255,0,0),2)
        cv2.imwrite(f'/tmp/d-{t}{v}.jpg',cv2.resize(d,None,fx=.45,fy=.45));print(t,v,len(res))
