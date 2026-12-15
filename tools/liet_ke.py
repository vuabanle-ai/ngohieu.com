# Hạ Long Xanh: tìm link PTG từng căn trong bảng hàng đại lý, liệt kê file trong thư mục PTG. Ra: ra/ptg.json + vài ảnh mẫu
import io,json,re,os,sys,html,time,urllib.request,collections
from concurrent.futures import ThreadPoolExecutor
import openpyxl
UA={'User-Agent':'Mozilla/5.0 (X11; Linux x86_64) ngohieu-sync'}
CODE=re.compile(r'^(TĐ|NĐ|BM|ĐLTĐ)\d{0,2}-\d{1,3}$')
def get(u,t=90):
    for k in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
        except Exception as e: err=e; time.sleep(1+2*k)
    return None
def norm(v):
    t=re.sub(r'\s+','',str(v or '')).upper(); t=re.sub(r'^([TN])D',r'\1Đ',t); t=re.sub(r'^[DĐ]LT[DĐ]','ĐLTĐ',t)
    m=re.match(r'^(.*-)(\d)$',t); return m.group(1)+'0'+m.group(2) if m else t
os.makedirs('ra',exist_ok=True)
rows=[];log=[]
for ten,sid in json.load(open('tools/hlx-nguon.json')):
    b=get(f'https://docs.google.com/spreadsheets/d/{sid}/export?format=xlsx')
    if not b or b[:2]!=b'PK': b=get(f'https://drive.google.com/uc?export=download&id={sid}')
    if not b or b[:2]!=b'PK': log.append([ten,'không mở được']); continue
    wb=openpyxl.load_workbook(io.BytesIO(b)); n=0; mod=str(wb.properties.modified)
    for ws in wb.worksheets:
        if ws.sheet_state!='visible': continue
        hdr={}
        for row in ws.iter_rows():
            t=[str(c.value).strip() if c.value is not None else '' for c in row]
            if any(re.search(r'mã\s*c[ăǎa]n|^mã$|mã sản phẩm|mã sp',x,re.I) for x in t): hdr=dict(enumerate(t)); continue
            code=next((norm(c.value) for c in row if isinstance(c.value,str) and CODE.match(norm(c.value))),None)
            if not code: continue
            for i,c in enumerate(row):
                l=c.hyperlink.target if c.hyperlink else None
                if not l and isinstance(c.value,str):
                    m=re.search(r'https?://[^\s",)]+',c.value); l=m.group(0) if m else None
                if l and 'google.com' in l: rows.append({'dl':ten,'tab':ws.title,'code':code,'cot':hdr.get(i,''),'chu':t[i][:40],'link':l,'an':bool(ws.row_dimensions[c.row].hidden)}); n+=1
    log.append([ten,n,mod]); print(ten,n,mod,flush=True)
def ls(fid):
    h=get(f'https://drive.google.com/embeddedfolderview?id={fid}',60)
    if not h: return None
    h=h.decode('utf-8','ignore')
    return [(m[1],html.unescape(m[3]).strip(),'/folders/' in m[2]) for m in re.finditer(r'<div class="flip-entry" id="entry-([\w-]+)"(.*?)<div class="flip-entry-title">(.*?)</div>',h,re.S)]
F={};
for r in rows:
    m=re.search(r'/folders/([\w-]+)',r['link']); 
    if m: F[m[1]]=None
with ThreadPoolExecutor(12) as ex: F=dict(zip(F,ex.map(ls,list(F))))
sub=[e[0] for v in F.values() if v for e in v if e[2]][:800]
with ThreadPoolExecutor(12) as ex: F.update(zip(sub,ex.map(ls,sub)))
json.dump({'log':log,'rows':rows,'F':F},open('ra/ptg.json','w'),ensure_ascii=False)
print(len(rows),len({r['code'] for r in rows}),len(F),sum(v is None or v==[] for v in F.values()))
