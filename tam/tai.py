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
                if k>=40:break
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
for i,n in [('1ToZdcti7sF-5j_P9jvTtQ_BiHpnJ_OjU','tmb-tien-ich'),('18GrKEUpmXuMs-LyDBRZxhUQoEGzJxOKP','tmb-phan-khu'),('1A5yV6hPB_EzzM3c0OHgvdI4s3XA6pBVW','ban-do'),('1ILcnlFEwGdL9XyYt3chRCtcAjDyNi6sv','slc-08'),('1wtgKlcfjxVfyqva5Nftf8i_USNNTuBPF','csbh-150726')]: tep(i,n,'chung')
cay('15PQ_kyeqVm9OFZ9ZMuKHAq25qw8XRR2o','legend')
cay('15vc3Y_ipuymbclfms6wBw5w0lIUAlvGh','thap-tang',w=2400)
cay('1Efu13t1udT04b_nUzdfMEyKV53aoufuc','tien-ich',w=3200)
cay('1B1DRcRIbi5hsqcUaiWAF9P3sVT0ItzOn','tong-the',w=2400)
cay('1JPl9E7e5BvO6rc5rBH86WAwhaiEYenYy','cao-tang',w=2000)
json.dump(IDX,open('tam/out/index.json','w'),ensure_ascii=False,indent=0)
# --- quỹ căn: chỉ mã căn, diện tích, hướng, loại, giá, tình trạng, màu ô
import openpyxl
NG=json.load(open('tam/nguon.json'))
MA=re.compile(r'^L\s*(\d{1,2}[AB]?)\s*[-.]\s*(\d{1,2}[AB]?)[-.]?(\d{2}[AB]?)$')
N=lambda s:re.sub(r'\s+',' ',str(s or '')).strip()
CAM=re.compile(r'thưởng|hoa hồng|\bđt\b|điện thoại|liên hệ|admin|phone',re.I)
def mau(c):
    try:
        f=c.fill
        if f and f.fill_type=='solid':
            if f.fgColor.type=='rgb':return f.fgColor.rgb[2:]
            return 't%s'%f.fgColor.theme
    except Exception:pass
    return ''
R={}
for ten,fid in NG.items():
    d=None
    for u in (f'https://docs.google.com/spreadsheets/d/{fid}/export?format=xlsx',f'https://drive.google.com/uc?export=download&id={fid}'):
        b=get(u)
        if b and b[:2]==b'PK': d=b;break
    if not d: R[ten]='khong tai duoc';continue
    try: wb=openpyxl.load_workbook(io.BytesIO(d),data_only=True)
    except Exception as e: R[ten]='loi '+str(e)[:60];continue
    o={}
    for ws in wb.worksheets:
        if ws.sheet_state!='visible': continue
        hdr=[];rows=[];luoi=[]
        for row in ws.iter_rows(max_row=700,max_col=40):
            v=[N(c.value) for c in row]
            if not any(v): continue
            low=' | '.join(v).lower()
            k=next((c for c in row if MA.match(N(c.value).upper())),None)
            if re.search(r'm[ãa] ?căn|mã sp',low): hdr=[x for x in v]; rows.append(['H',[x[:40] if not CAM.search(x) else '' for x in v]]);continue
            if k:
                rows.append(['C',[('' if i<len(hdr) and CAM.search(hdr[i]) else x[:40]) for i,x in enumerate(v)],mau(k),int(bool(k.font and k.font.strike)),int(bool(ws.row_dimensions[k.row].hidden))]);continue
            if re.match(r'^(tầng|dt|diện|hướng|loại|căn)',(v[0] or (v[1] if len(v)>1 else '')).lower()) or re.match(r'^\d{1,2}[AB]?$',v[0] or ''):
                luoi.append([[x[:18],mau(c)] for x,c in zip(v,row)])
            elif not re.search(r'0\d{8,9}',re.sub(r'[ .]','',low)): rows.append(['T',[(x[:60],mau(c)) for x,c in zip(v,row) if x][:8]])
        o[ws.title]={'rows':rows,'luoi':luoi}
    R[ten]=o
json.dump(R,open('tam/out/quy.json','w'),ensure_ascii=False)
