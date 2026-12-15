# Tải mọi ảnh/PDF trong thư mục PTG, đọc chữ (OCR) để biết: có phải phiếu tính giá, mã căn, ngày CSBH, ngày thanh toán, tên đại lý. Ra: ra/doc.json
import json,re,io,os,subprocess,time,urllib.request,hashlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import fitz
Image.MAX_IMAGE_PIXELS=None
d=json.load(open('ra/ptg.json'));F=d['F'];UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64)'}
can={}
for r in d['rows']:
    if r['an'] or re.search(r'TTS|Vay|TTTĐ|Giá TTS',r['cot']) : continue
    l=r['link']; m=re.search(r'/folders/([\w-]+)',l); f=re.search(r'/file/d/([\w-]+)|[?&]id=([\w-]+)',l); L=[]
    if m:
        for i,t,s in F.get(m[1]) or []:
            if s: L+=[(a,b,t) for a,b,c in (F.get(i) or []) if not c]
            else: L.append((i,t,''))
    elif f: L=[(f[1] or f[2],'','')]
    for i,t,s in L:
        if re.search(r'\.(xlsx|xls|mp4|mov|docx?|pptx?)$',t,re.I): continue
        can.setdefault(i,{'t':t,'s':s,'c':set()})['c'].add((r['code'],r['dl']))
print('file',len(can),flush=True)
def lay(i):
    for k in range(4):
        try:
            b=urllib.request.urlopen(urllib.request.Request(f'https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t',headers=UA),timeout=90).read()
            if b[:15].lower().startswith(b'<!doctype'): raise Exception('html')
            return b
        except Exception as e: err=e; time.sleep(2+4*k)
    raise err
def lam(i):
    o={}
    try:
        b=lay(i); ims=[]
        if b[:4]==b'%PDF':
            for p in list(fitz.open(stream=b))[:6]:
                px=p.get_pixmap(dpi=200); ims.append(Image.frombytes('RGB',(px.width,px.height),px.samples))
        else: ims=[Image.open(io.BytesIO(b)).convert('RGB')]
        o['p']=[]
        for k,im in enumerate(ims):
            s=im.resize((160,160)); px=list(s.getdata()); sang=sum(min(q)>185 for q in px)/len(px)
            e={'wh':im.size,'sang':round(sang,3),'h':hashlib.md5(s.convert('L').resize((24,24)).tobytes()).hexdigest()}
            if sang>.38:
                w=max(1800,min(3000,im.width)); im=im.convert('L').resize((w,round(im.height*w/im.width)),Image.LANCZOS); f=f'/tmp/{i}-{k}.png'; im.save(f)
                e['x']=subprocess.run(['tesseract',f,'-','-l','vie','--psm','11'],capture_output=True,text=True,timeout=240,env={**os.environ,'OMP_THREAD_LIMIT':'1'}).stdout; os.remove(f)
                e['x']=re.sub(r'\s*\n\s*','\n',e['x'])
            o['p'].append(e)
    except Exception as ex: o['loi']=str(ex)[:80]
    return i,o
out={};t0=time.time()
with ThreadPoolExecutor(5) as ex:
    for n,(i,o) in enumerate(ex.map(lam,list(can))):
        out[i]={**o,'t':can[i]['t'],'s':can[i]['s'],'c':sorted(can[i]['c'])}
        if n%100==0: print(n,round(time.time()-t0),flush=True)
json.dump(out,open('ra/doc.json','w'),ensure_ascii=False)
print('lỗi',sum('loi' in v for v in out.values()),'phiếu',sum(any('x' in e for e in v.get('p',[])) for v in out.values()))
