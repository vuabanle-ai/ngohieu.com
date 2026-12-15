# Hạ Long Xanh: lấy hình lô vector + dựng ô nét từ PDF chủ đầu tư
import os, sys, json, gzip, math, fitz, io
from PIL import Image
sys.path.insert(0,'tools'); import nguon
os.makedirs('ra/hlx',exist_ok=True)
Z=24;T=1024
BOX={'hlx-tdnd1.pdf':(205,325,1070,1010),'hlx-vbm1.pdf':(245,400,1425,960)}
for ten in BOX:
    doc=fitz.open(nguon.path(ten)); pg=doc[0]; n=ten[4:-4]
    b=fitz.Rect(BOX[ten]); out=[]
    for d in pg.get_drawings():
        r=d['rect']
        if not r.intersects(b) or r.width>120: continue
        it=[]
        for i in d['items']:
            k=i[0]
            if k=='re': it.append(['re',[round(v,4) for v in i[1]]])
            elif k=='qu': it.append(['qu',[round(v,4) for p in (i[1].ul,i[1].ur,i[1].lr,i[1].ll) for v in p]])
            else: it.append([k,[round(v,4) for p in i[1:] for v in (p.x,p.y)]])
        out.append([d['type'],[round(c,3) for c in d['fill']] if d.get('fill') else None,[round(c,3) for c in d['color']] if d.get('color') else None,it])
    tx=[]
    for bl in pg.get_text('rawdict')['blocks']:
        for l in bl.get('lines',[]):
            for s in l['spans']:
                tx.append([''.join(c['c'] for c in s['chars']),s['font'],round(s['size'],3),[round(v,4) for v in l['dir']],[round(v,3) for c in s['chars'] for v in c['origin']]])
    gzip.open(f'ra/hlx/{n}.json.gz','wt').write(json.dumps({'d':out,'t':tx},ensure_ascii=False,separators=(',',':')))
    print(n,len(out),len(tx),[t[0] for t in tx[:5]],flush=True)
    dl=pg.get_displaylist(); S=T/Z; os.makedirs(f'ra/hlx/{n}',exist_ok=True); k=0;by=0
    for c in range(int(b.x0/S),int(b.x1/S)+1):
        for r in range(int(b.y0/S),int(b.y1/S)+1):
            px=dl.get_pixmap(matrix=fitz.Matrix(Z,Z),clip=fitz.Rect(c*S,r*S,(c+1)*S,(r+1)*S),alpha=False)
            im=Image.frombytes('RGB',(px.width,px.height),px.samples)
            if im.size!=(T,T): im=im.crop((0,0,T,T))
            p=f'ra/hlx/{n}/{c}_{r}.webp'; im.save(p,quality=86,method=4); k+=1; by+=os.path.getsize(p)
    print('ô',k,by//1024,'KB',flush=True)
