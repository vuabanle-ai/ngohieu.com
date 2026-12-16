import re,os,io,json,html,time,urllib.request,unicodedata,sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) ngohieu-sync'}
def get(u,t=120):
    for k in range(3):
        try:return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
        except Exception as e: err=e; time.sleep(2+3*k)
    print('LOI',u[:90],err); return None
def ls(f):
    h=get(f'https://drive.google.com/embeddedfolderview?id={f}')
    if not h:return []
    return [(m[1],html.unescape(m[3]).strip(),'/folders/' in m[2]) for m in re.finditer(r'<div class="flip-entry" id="entry-([\w-]+)"(.*?)<div class="flip-entry-title">(.*?)</div>',h.decode('utf8','ignore'),re.S)]
def slug(s):
    s=unicodedata.normalize('NFD',s.replace('đ','d').replace('Đ','D')); s=''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^A-Za-z0-9.]+','-',s).strip('-')[:70]
IDX=[]
def luu(im,p,w):
    im=im.convert('RGB'); 
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    os.makedirs(os.path.dirname(p),exist_ok=True); im.save(p,'WEBP',quality=86,method=4)
def tep(i,n,d,w=4200):
    b=get(f'https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t',200)
    if not b or b[:200].lstrip().lower().startswith((b'<!doctype',b'<html')): IDX.append([d,n,i,'khong tai duoc']);return
    p=os.path.join('tam','out',d,slug(n))
    try:
        if b[:4]==b'%PDF':
            import pymupdf
            doc=pymupdf.open(stream=b); IDX.append([d,n,i,'pdf',len(doc),[list(map(round,x.rect[2:])) for x in doc][:3]])
            for k,pg in enumerate(doc):
                if k>=60:break
                z=3200/max(pg.rect.width,pg.rect.height); pm=pg.get_pixmap(matrix=pymupdf.Matrix(z,z))
                luu(Image.frombytes('RGB',(pm.width,pm.height),pm.samples),f'{p}-{k+1:02d}.webp',3200)
        else:
            im=Image.open(io.BytesIO(b)); IDX.append([d,n,i,'anh',im.size]); luu(im,p+'.webp',w)
    except Exception as e: IDX.append([d,n,i,'loi '+str(e)[:80]])
def cay(f,d,s=0,w=4200):
    for i,n,fo in ls(f):
        if fo:
            if s<4: cay(i,d+'/'+slug(n),s+1,w)
        else: tep(i,n,d,w)


import shutil; shutil.rmtree('tam/out',ignore_errors=True)
for i,n in [('1IXvAO3MfTU-WhumfXa-vtij2guOby8WK','ktcq'),('1oI1iAQvGuaNx5TSCgVboT0wbt3wmQIch','tmb')]: tep(i,n,'nen',9000)
for i,n in [('1nuNPdsWJaKMXfWij1jRUegmipDFVqEc1','tc01'),('1v7M49ivw2zki736Yky15WwIpIWyGmb20','tt01'),('1e8178BQdsSPCjRZDrlMB05ECFNpnx6w2','pv08'),('1b5usqoZVyBMcDSWPC4mWELTF_I4AB6V9','pv13')]: tep(i,n,'nen',3000)
