"""Trích khung căn, nhãn, thông số từ PDF vector mặt bằng tầng (Ecopark, Titan Luxury)."""
import fitz,re,json,sys,math
from shapely.geometry import Polygon,Point,MultiPolygon,box
from shapely.ops import unary_union,voronoi_diagram
from shapely.geometry import MultiPoint
def subpaths(items):
    out=[];cur=[]
    for it in items:
        if it[0] in('re','qu'):
            if cur: out.append(cur);cur=[]
            if it[0]=='re': r=it[1];out.append([(r.x0,r.y0),(r.x1,r.y0),(r.x1,r.y1),(r.x0,r.y1)])
            else: q=it[1];out.append([(q.ul.x,q.ul.y),(q.ur.x,q.ur.y),(q.lr.x,q.lr.y),(q.ll.x,q.ll.y)])
            continue
        p0=it[1]
        if cur and (abs(cur[-1][0]-p0.x)>0.01 or abs(cur[-1][1]-p0.y)>0.01): out.append(cur);cur=[]
        if not cur: cur=[(p0.x,p0.y)]
        if it[0]=='l': cur.append((it[2].x,it[2].y))
        elif it[0]=='c':
            a,b,c,d=it[1],it[2],it[3],it[4]
            for k in range(1,9):
                t=k/8;cur.append(((1-t)**3*a.x+3*(1-t)**2*t*b.x+3*(1-t)*t*t*c.x+t**3*d.x,(1-t)**3*a.y+3*(1-t)**2*t*b.y+3*(1-t)*t*t*c.y+t**3*d.y))
    if cur: out.append(cur)
    return out
def sat(f): return max(f)-min(f)
def fills(p,minA=150):
    res=[]
    for x in p.get_drawings():
        f=x.get('fill')
        if not f or x['type'] not in('f','fs'): continue
        f=tuple(round(v,3) for v in f)
        r=x['rect']
        if r.width*r.height<minA: continue
        for sp in subpaths(x['items']):
            if len(sp)<3: continue
            try: P=Polygon(sp).buffer(0)
            except Exception: continue
            if P.area>=minA: res.append((f,P,x.get('fill_opacity',1)))
    return res
LAB=re.compile(r'^(?:[A-Z]{1,2})?\d{2}[A-Z]?$')
def trich(pdf,page,toa,labre=LAB,SC=1,clip=None,xoay=False):
    d=fitz.open(pdf);p=d[page];W=p.rect.width;Hh=p.rect.height
    F=fills(p)
    if clip:
        cb=box(*clip);F=[x for x in F if cb.contains(x[1].representative_point()) or x[1].area>cb.area*.5]
    words=[(w[0],w[1],w[2],w[3],w[4].replace('–','-').replace('—','-'),w[5],w[6],w[7]) for w in p.get_text('words')]
    # "S3 - 15A" -> một chữ "S3-15A"
    gop=[];i=0;ws=sorted(words,key=lambda w:(w[5],w[6],w[7]))
    while i<len(ws):
        w=ws[i]
        if i+2<len(ws) and w[4]==toa and ws[i+1][4]=='-' and abs(ws[i+2][1]-w[1])<2:
            v=ws[i+2];gop.append((w[0],min(w[1],v[1]),v[2],max(w[3],v[3]),toa+'-'+v[4],w[5],w[6],w[7]));i+=3;continue
        gop.append(w);i+=1
    words=gop
    if clip: words=[w for w in words if clip[0]<=(w[0]+w[2])/2<=clip[2] and clip[1]<=(w[1]+w[3])/2<=clip[3]]
    # nhãn căn: chữ nằm trong vòng tròn trắng nhỏ
    circ=[P for f,P,o in F if f==(1.0,1.0,1.0) and 300<P.area<2500 and abs(P.bounds[2]-P.bounds[0]-(P.bounds[3]-P.bounds[1]))<3]
    PA=W*Hh
    cand=[(f,P) for f,P,o in F if P.area<PA*.25 and sat(f)>0.04 and f!=(1.0,1.0,1.0) and P.area>2000*SC]
    labs={}
    for w in words:
        t=w[4].strip()
        if not labre.match(t): continue
        c=Point((w[0]+w[2])/2,(w[1]+w[3])/2)
        if circ and any(C.contains(c) for C in circ): labs[t]=(c.x,c.y)
        elif not circ and any(P.contains(c) for f,P in cand): labs[t]=(c.x,c.y)
    # ô thông số: "R1-xx"
    info={}
    pre=re.compile(r'^(?:'+(toa if any(c in toa for c in '[|') else re.escape(toa))+r')-(\S+)$')
    for w in words:
        m=pre.match(w[4])
        if not m: continue
        x0,x1=w[0]-25,w[2]+25;y=w[1]+(w[3]-w[1])*0.6
        ls=[v for v in words if x0<=(v[0]+v[2])/2<=x1 and y<v[1]<y+52 and v is not w]
        ls.sort(key=lambda v:(round(v[1]),v[0]))
        lines=[];cy=None
        for v in ls:
            if cy is None or abs(v[1]-cy)>3: lines.append([]);cy=v[1]
            lines[-1].append(v[4])
        L=[' '.join(l) for l in lines];cut=next((i for i,x in enumerate(L) if pre.match(x.split()[0])),len(L))
        info[m.group(1)]=L[:cut]
    # ô thông số xoay chữ: đọc theo hướng dòng chữ (get_text dict)
    if xoay:
        D=p.get_text('dict');Ls=[]
        for bl in D['blocks']:
            for ln in bl.get('lines',[]):
                t=' '.join(sp['text'] for sp in ln['spans']).strip().replace('–','-')
                if not t: continue
                x0,y0,x1,y1=ln['bbox'];Ls.append((t,((x0+x1)/2,(y0+y1)/2),ln['dir'],max(sp['size'] for sp in ln['spans'])))
        for t,c,d,sz in Ls:
            m=pre.match(t.replace(' ',''))
            if not m: continue
            if clip and not (clip[0]<=c[0]<=clip[2] and clip[1]<=c[1]<=clip[3]): continue
            ux,uy=d;vx,vy=-uy,ux   # v: xuống dưới theo khung chữ
            cand_=[]
            for t2,c2,d2,sz2 in Ls:
                if abs(d2[0]-ux)>.05 or abs(d2[1]-uy)>.05 or t2==t: continue
                dx,dy=c2[0]-c[0],c2[1]-c[1];pa=dx*ux+dy*uy;pe=dx*vx+dy*vy
                if 2<pe<sz*6 and abs(pa)<sz*4: cand_.append((pe,t2))
            cand_.sort();L=[]
            for pe,t2 in cand_:
                if pre.match(t2.replace(' ','')): break
                L.append(t2)
            info[m.group(1)]=L
    # khung căn: vùng màu (không trắng, không xám, không nền) chứa nhãn
    unit={}
    used=set()
    for f,P in cand:
        ins=[k for k,(x,y) in labs.items() if P.contains(Point(x,y))]
        if not ins: continue
        if len(ins)==1: unit.setdefault(ins[0],[]).append(P)
        else:
            vd=voronoi_diagram(MultiPoint([labs[k] for k in ins]),envelope=P.envelope.buffer(50))
            for cell in vd.geoms:
                for k in ins:
                    if cell.contains(Point(labs[k])): unit.setdefault(k,[]).append(cell.intersection(P))
    out={}
    for k,ps in unit.items():
        U=unary_union(ps)
        if U.geom_type!='Polygon': U=max(U.geoms,key=lambda g:g.area)
        U=U.simplify(0.6)
        out[k]=[[round(x,2),round(y,2)] for x,y in U.exterior.coords[:-1]]
    return dict(W=W,H=Hh,labs=labs,info=info,unit=out,miss=[k for k in labs if k not in out])
if __name__=='__main__':
    r=trich(sys.argv[1],int(sys.argv[2]),sys.argv[3])
    print(len(r['unit']),'miss',r['miss'])
    for k in sorted(r['unit']): print(k,len(r['unit'][k]),round(Polygon(r['unit'][k]).area),r['info'].get(k) or r['info'].get(sys.argv[4]+k if len(sys.argv)>4 else k))
