import json,io,os,time,urllib.request,re
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageChops
import fitz
Image.MAX_IMAGE_PIXELS=None
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64)'}
def lay(i):
    for k in range(5):
        try:
            b=urllib.request.urlopen(urllib.request.Request(f'https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t',headers=UA),timeout=90).read()
            if b[:15].lower().startswith(b'<!doctype'): raise Exception('html')
            return b
        except Exception as e: err=e; time.sleep(2+4*k)
    raise err
X=json.load(open('tools/xuat.json'))
def lam(a):
    c,n,f=a
    try:
        b=lay(f['i'])
        if b[:4]==b'%PDF': q=fitz.open(stream=b)[f['k']].get_pixmap(dpi=200); im=Image.frombytes('RGB',(q.width,q.height),q.samples)
        else: im=Image.open(io.BytesIO(b)).convert('RGB')
        bb=ImageChops.difference(im,Image.new('RGB',im.size,(255,255,255))).convert('L').point(lambda v:255 if v>24 else 0).getbbox()
        if bb: im=im.crop((max(0,bb[0]-12),max(0,bb[1]-12),min(im.width,bb[2]+12),min(im.height,bb[3]+12)))
        mw=2600 if im.width>im.height*1.1 else 1500
        if im.width>mw: im=im.resize((mw,round(im.height*mw/im.width)),Image.LANCZOS)
        d='ra/ptg/'+c.replace('Đ','D'); os.makedirs(d,exist_ok=True); p=f'{d}/{n}.webp'; im.save(p,quality=52,method=6); return c,n,im.size,os.path.getsize(p)
    except Exception as e: return c,n,None,str(e)[:60]
J=[(c,n,f) for c,v in X.items() for n,f in enumerate(v['f'],1)]
with ThreadPoolExecutor(6) as ex: R=list(ex.map(lam,J))
json.dump(R,open('ra/xuat.json','w'),ensure_ascii=False)
print('xong',sum(r[2] is not None for r in R),'lỗi',[r for r in R if not r[2]][:5],'MB',round(sum(r[3] for r in R if r[2])/1e6,1))
