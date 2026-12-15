import json,re,io,collections,urllib.request,os
from PIL import Image,ImageDraw
import fitz
d=json.load(open('ra/ptg.json'));F=d['F'];UA={'User-Agent':'Mozilla/5.0'}
def tai(i): return urllib.request.urlopen(urllib.request.Request(f'https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t',headers=UA),timeout=60).read()
seen=collections.Counter()
for r in d['rows'][::-1]:
    m=re.search(r'/folders/([\w-]+)',r['link'])
    if not(m and F.get(m[1])) or seen[r['dl']]>=1: continue
    L=[]
    for i,t,f in F[m[1]][:8]:
        if f: L+= [(a,b) for a,b,c in (F.get(i) or [])[:3] if not c]
        else: L.append((i,t))
    ims=[]
    for i,t in L[:8]:
        try:
            b=tai(i)
            if b[:4]==b'%PDF': p=fitz.open(stream=b)[0]; px=p.get_pixmap(dpi=110); im=Image.frombytes('RGB',(px.width,px.height),px.samples)
            else: im=Image.open(io.BytesIO(b)).convert('RGB')
            s=im.size; im.thumbnail((760,760)); ims.append((im,f'{t} {s}'))
        except Exception as e: print(r['dl'],t,str(e)[:60])
    if not ims: continue
    seen[r['dl']]+=1; W=Image.new('RGB',(770*min(4,len(ims)),790*((len(ims)+3)//4)),'white'); g=ImageDraw.Draw(W)
    for k,(im,t) in enumerate(ims): W.paste(im,(770*(k%4),790*(k//4)+20)); g.text((770*(k%4),790*(k//4)+2),(r['dl']+' '+r['code']+' '+t).encode('ascii','replace').decode(),fill='red')
    W.save(f"ra/mau-{len(seen):02d}.jpg",quality=80); print(len(seen),r['dl'],r['code'],len(ims))
