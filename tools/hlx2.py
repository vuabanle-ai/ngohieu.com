import sys,fitz,json
sys.path.insert(0,'tools'); import nguon
pg=fitz.open(nguon.path('hlx-tdnd1.pdf'))[0]
b=fitz.Rect(684,438,700,460)
print('TRACE')
for s in pg.get_texttrace():
    if fitz.Rect(s['bbox']).intersects(b): print(s['font'],round(s['size'],3),s['type'],s['color'],[(c[0],c[1]) for c in s['chars']],[round(v,2) for v in s['bbox']],flush=True)
print('RAWDICT flags=0')
for fl in (0,fitz.TEXT_PRESERVE_LIGATURES|fitz.TEXT_PRESERVE_WHITESPACE|fitz.TEXT_CID_FOR_UNKNOWN_UNICODE):
  for bl in pg.get_text('rawdict',flags=fl)['blocks']:
    for l in bl.get('lines',[]):
        for s in l['spans']:
            if fitz.Rect(s['bbox']).intersects(b): print(fl,s['font'],round(s['size'],3),[c['c'].encode('unicode_escape') for c in s['chars']],flush=True)
out=[[s['font'],s['size'],s['color'],s['dir'],[[c[0],c[1],c[2][0],c[2][1]] for c in s['chars']]] for s in pg.get_texttrace()]
import gzip; gzip.open('ra/hlx/tdnd1-trace.json.gz','wt').write(json.dumps(out))
