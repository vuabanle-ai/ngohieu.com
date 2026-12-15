import json,re,io,os,subprocess,time,urllib.request,datetime
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import fitz,openpyxl
Image.MAX_IMAGE_PIXELS=None
src=open('tools/liet_ke.py').read(); exec(src[src.index('UA='):src.index('rows=[]')] if 'rows=[]' in src else '')
def lay(i):
    for k in range(4):
        try:
            b=urllib.request.urlopen(urllib.request.Request(f'https://drive.usercontent.google.com/download?id={i}&export=download&confirm=t',headers=UA),timeout=90).read()
            if b[:15].lower().startswith(b'<!doctype'): raise Exception('html')
            return b
        except Exception as e: err=e; time.sleep(2+4*k)
    raise err
def lam(i):
    o=[]
    try:
        b=lay(i)
        if b[:4]==b'%PDF': ims=[Image.frombytes('RGB',(q.width,q.height),q.samples) for q in (p.get_pixmap(dpi=300) for p in list(fitz.open(stream=b))[:6])]
        else: ims=[Image.open(io.BytesIO(b)).convert('RGB')]
        for k,im in enumerate(ims):
            W,H=im.size; t=''
            nx=3 if W>H*1.35 else 2 if W>H*1.02 else 1
            for a in range(nx):
                c=im.crop((W*a//nx,0,min(W,W*(a+1)//nx+20),int(H*.42))).convert('L'); z=max(1,min(4,2200/c.width)); c=c.resize((int(c.width*z),int(c.height*z)),Image.LANCZOS); f=f'/tmp/{i}-{k}-{a}.png'; c.save(f)
                t+=subprocess.run(['tesseract',f,'-','-l','vie','--psm','6'],capture_output=True,text=True,timeout=240,env={**os.environ,'OMP_THREAD_LIMIT':'1'}).stdout+'\n'; os.remove(f)
            o.append(t)
    except Exception as e: return i,str(e)[:60]
    return i,o
# số liệu từng căn ghi trong bảng hàng + căn bị bôi đỏ / gạch ngang
G={};do=set()
for ten,sid in json.load(open('tools/hlx-nguon.json')):
    b=get(f'https://docs.google.com/spreadsheets/d/{sid}/export?format=xlsx')
    if not b or b[:2]!=b'PK': b=get(f'https://drive.google.com/uc?export=download&id={sid}')
    if not b or b[:2]!=b'PK': continue
    for ws in openpyxl.load_workbook(io.BytesIO(b),data_only=True).worksheets:
        if ws.sheet_state!='visible': continue
        for row in ws.iter_rows():
            cc=next((c for c in row if isinstance(c.value,str) and CODE.match(norm(c.value))),None)
            if cc is None or ws.row_dimensions[cc.row].hidden: continue
            code=norm(cc.value); v=[int(c.value) for c in row if isinstance(c.value,(int,float)) and not isinstance(c.value,bool) and c.value>2e9]
            v+=[int(re.sub(r'\D','',c.value)) for c in row if isinstance(c.value,str) and re.fullmatch(r'\s*\d{1,3}([.,]\d{3}){3}\s*đ?',c.value)]
            G.setdefault(code,{}).setdefault(ten,[]).extend(v)
            try:
                fl=cc.fill.fgColor.rgb if cc.fill and cc.fill.fill_type=='solid' else ''; r=[int(str(fl)[-6:][i:i+2],16) for i in(0,2,4)] if isinstance(fl,str) and len(fl)==8 else [0,255,255]
            except Exception: r=[0,255,255]
            if (r[0]>140 and r[1]<115 and r[2]<115) or (cc.font and cc.font.strike) or re.search(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b',' '.join(str(c.value) for c in row).upper()): do.add((code,ten))
with ThreadPoolExecutor(5) as ex: T=dict(ex.map(lam,json.load(open('tools/cho.json'))))
json.dump({'T':T,'G':G,'do':sorted(do)},open('ra/doc2.json','w'),ensure_ascii=False); print(len(T),len(G),len(do))
