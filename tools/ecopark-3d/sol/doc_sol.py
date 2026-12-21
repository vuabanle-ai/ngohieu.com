import json,re,sys
from hop import hop
from tron2 import tron
import cv2
B={'SO1':['09','10','11','12','12A','05','06','08A','08','18A','16','15','15A','05A','03','02','01'],
   'SO2':['12A','12','11','10','09','15A','15','16','18A','08','08A','06','05','01','02','03','05A']}
R='/home/claude/ngohieu.com/du-an/Ecopark-Hung-Yen/can-ho/'
F={'SO1':{'A':'sol-forest-02','B':'sol-forest-03','C':'sol-forest-04','D':'sol-forest-05'},'SO2':{v:'sol-so2-'+v.lower() for v in 'ABCD'}}
out={}
for t,vs in F.items():
    for v,f in vs.items():
        hs=hop(R+f+'.webp');res={};left=[]
        for h in hs:
            hd=[x for x in h['hd'] if re.search(r'[-–]',x)]
            code=None
            if hd:
                c=hd[0].split('-')[-1].split('–')[-1].replace('$','S').upper()
                c=c[0]+c[1:].replace('O','0') if c.startswith('S') else c.replace('O','0')
                c=re.sub(r'[^0-9AS]','',c)
                code=c
            typ=[x for x in h['hd'] if re.search(r'PN|Studio',x,re.I)]
            n=h['n']
            ok=len(n)==6 and n[0]==n[2]==n[4] and all(not x.startswith('?') for x in n)
            try:
                d1=float(n[3])-float(n[1]);d2=float(n[5])-float(n[3]);ok=ok and abs(d1-d2)<0.03 and 0<=d1<1.5
            except: ok=False
            rec=dict(code=code,typ=typ[0] if typ else '',n=n,ok=ok,x=h['x'],y=h['y'],w=h['w'],h=h['h'])
            if code and code.lstrip('S') in B[t] or (code and code in B[t]): res[code]=rec
            else: left.append(rec)
        miss=[b for b in B[t] if b not in res and 'S'+b not in res]
        if len(miss)==1 and len(left)==1: left[0]['code']=miss[0];left[0]['doan']=True;res[miss[0]]=left[0];left=[]
        out[t+v]=res
        print(t,v,len(res),'thiếu',[b for b in B[t] if b not in res and 'S'+b not in res],'lẻ',[(l['code'],l['n']) for l in left])
        for k,r in res.items():
            if not r['ok']: print('   kiểm',k,r['typ'],r['n'])
json.dump(out,open('ocr.json','w'),ensure_ascii=False,indent=0)
