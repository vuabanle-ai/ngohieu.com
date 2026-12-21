"""Dựng hinh-3d.json cho một khu chung cư Ecopark từ PDF vector mặt bằng tầng + khối nhà OSM."""
import json,math,re,sys,os,subprocess,numpy as np
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import unary_union
from vec import trich
from fit import merc,tf,khop
from mai import khop_mai,MPP,RR
import view
OSM={o['n']:o for o in json.load(open(os.path.join(os.path.dirname(__file__),'osm.json')))}
def osm_poly(name):
    g=OSM[name]['g'];return np.array([merc(a,b) for a,b in g])
def umeyama(A,B):   # B ≈ s R A + t
    A=np.asarray(A,float);B=np.asarray(B,float);ma,mb=A.mean(0),B.mean(0);a,b=A-ma,B-mb
    U,S,Vt=np.linalg.svd(b.T@a);D=np.eye(2);D[1,1]=np.sign(np.linalg.det(U@Vt));R=U@D@Vt;s=(S*np.diag(D)).sum()/(a**2).sum()
    return lambda P:(s*(np.asarray(P,float)@R.T))+(mb-s*R@ma),s
goc=lambda k:re.sub(r'^[A-Z]+(?=\d)','',k)
def so(s):
    m=re.search(r'(\d+(?:[.,]\d+)?)',s or '');return m.group(1).replace(',','.') if m else None
def dung(Z):
    TAMm=np.mean([osm_poly(Z['toa'][t]['osm']).mean(0) for t in Z['toa']],0)
    LAT=math.degrees(2*math.atan(math.exp(TAMm[1]/6378137))-math.pi/2);KM=1/math.cos(math.radians(LAT))
    loc=lambda M:np.c_[(M[:,0]-TAMm[0])/KM,(TAMm[1]-M[:,1])/KM]
    H={'nguon':Z['nguon'],'tam':[round(TAMm[0],2),round(TAMm[1],2)],'lat':round(LAT,7),'duong':[],'tang':{'h1':4.5,'h':3.3,'de':Z.get('de',2)},'toa':{}}
    V=view.Vat(loc,KM)
    ket={}
    for t,T in Z['toa'].items():
        pages={}
        for pg in T['trang']:
            if pg.get('img'): continue
            r=trich(pg['pdf'],pg['page'],T['ma'],pg.get('labre') or __import__('vec').LAB,SC=Z.get('SC',1),clip=pg.get('clip'),xoay=Z.get('xoay',False))
            for a,b in pg.get('alias',{}).items():
                if a in r['unit']:
                    P=unary_union([Polygon(r['unit'][a]),Polygon(r['unit'].get(b,r['unit'][a]))]).buffer(.5).buffer(-.5)
                    r['unit'][b]=[list(x) for x in P.exterior.coords[:-1]];del r['unit'][a]
                    r['labs'].pop(a,None)
            for k in pg.get('bo',[]): r['unit'].pop(k,None)
            r['info'].update(pg.get('them',{}))
            if len(r['info'])>=3: r['unit']={k:v for k,v in r['unit'].items() if k in r['info']}
            pages[pg['key']]=(pg,r)
        # trang ảnh (bản vẽ raster): khung căn lấy từ trang vector cùng bố cục ('tu'), ảnh khớp qua vị trí nhãn căn
        for pg in T['trang']:
            if not pg.get('img'): continue
            if not pg.get('tu'):      # khung căn tách sẵn trên chính ảnh (px)
                J=json.load(open(pg['khung']))
                info={k:[l,tt+' m2',th+' m2'] for k,(l,tt,th) in pg['dt'].items()}
                unit={k:v for k,v in J['unit'].items() if k in info}
                pages[pg['key']]=(dict(pg,pdf=pg['img'],anhf=lambda P:np.asarray(P,float)),dict(W=J['W'],H=J['H'],unit=unit,info=info,labs={k:tuple(v) for k,v in J['labs'].items()}))
                continue
            sp,sr=pages[pg['tu']];unit={};info={}
            for k,(l,tt,th) in pg['dt'].items():
                src=next((c for c in sr['unit'] if goc(c)==k or c==k),None)
                if src: unit[k]=sr['unit'][src];info[k]=[l,tt+' m2',th+' m2']
            A=[];B=[]
            for k,(x,y) in pg['nhan'].items():
                src=next((c for c in sr['labs'] if goc(c)==k or c==k),None)
                if src: A.append((x,y));B.append(sr['labs'][src])
            f,s_=umeyama(A,B);print(t,pg['key'],'ảnh->trang',pg['tu'],len(A),round(s_,5))
            from PIL import Image as _I
            W,Hh=_I.open(pg['img']).size
            pages[pg['key']]=(dict(pg,pdf=sp['pdf'],clip=sp.get('clip'),anhf=f),dict(W=W,H=Hh,unit=unit,info=info,labs={}))
        # khung của từng tệp PDF -> khung trang chuẩn
        bo_tr=[];fk=lambda pg:pg['pdf']+str(pg.get('clip'))
        ref=T['ref'];pr,rr=pages[ref];kh={fk(pr):(lambda P:np.asarray(P,float))}
        for pg,r in pages.values():
            if fk(pg) in kh: continue
            A=[];B=[]
            gr={goc(c):c for c in rr['unit']}
            for k,p in r['unit'].items():
                k2=gr.get(goc(k))
                if k2: A.append(Polygon(p).centroid.coords[0]);B.append(Polygon(rr['unit'][k2]).centroid.coords[0])
            f,s=umeyama(A,B);kh[fk(pg)]=f
            e=np.sqrt(((f(A)-np.asarray(B))**2).sum(1).mean()) if len(A) else 1e9
            sc_=np.sqrt(sum(Polygon(p).area for p in rr['unit'].values())/len(rr['unit']))
            print(t,pg['key'],'khớp',len(A),'tỉ lệ',round(s,4),'sai số',round(e/sc_,3))
            if len(A)<4 or e/sc_>0.15: print('   BỎ trang',pg['key']);bo_tr.append(pg['key'])
        # đặt trang chuẩn: khớp mái tòa trên ảnh vệ tinh rồi dời theo độ nghiêng ảnh về chân tòa
        tt=sum(float(so(rr['info'][k][-1] if False else [x for x in rr['info'][k] if re.search(r'm\s?2|m²',x)][1]) or 0) for k in rr['unit'] if k in rr['info'])
        ap=sum(Polygon(p).area for k,p in rr['unit'].items() if k in rr['info'])
        s0=math.sqrt(tt/ap);bb=Z.get('dong',3.5)/s0
        U=unary_union([Polygon(p).buffer(bb,join_style=2) for p in rr['unit'].values()]).buffer(-bb,join_style=2)
        if U.geom_type!='Polygon': U=max(U.geoms,key=lambda g:g.area)
        A=Z['anh'];img=A['img'];x0,y0=A['o']
        Pm=np.array(U.exterior.coords)*s0;gm=MPP/KM
        Mo=osm_poly(T['osm']);co=np.c_[(Mo[:,0]+RR)/MPP-x0*256,(RR-Mo[:,1])/MPP-y0*256].mean(0)
        if T.get('dat')=='osm':     # khối OSM đúng mái tòa: khớp IoU, giữ tỉ lệ theo diện tích
            O=Polygon(loc(Mo));Um=Polygon(np.c_[Pm[:,0],Pm[:,1]])
            Fo=khop(Um,O,1.0,goc=T.get('goc'),co_s=False);print(t,'IoU OSM',round(Fo['iou'],3))
            ag=math.degrees(Fo['th']);cm=tf(np.array(Um.centroid.coords),Fo['th'],1,Fo['t'])[0]
            Mc=np.array([TAMm[0]+cm[0]*KM,TAMm[1]-cm[1]*KM]);pc=np.array([(Mc[0]+RR)/MPP-x0*256,(RR-Mc[1])/MPP-y0*256])
            th=math.radians(ag);Rm0=np.array([[math.cos(th),-math.sin(th)],[math.sin(th),math.cos(th)]])
            q=(Pm/gm);mu0=q.mean(0);cen=np.array(Um.centroid.coords[0])/gm
            tl=pc-(cen-mu0)@Rm0.T;v=Fo['iou']
        else: v,ag,tl=khop_mai(img,x0,y0,Pm,KM,(*(T.get('vt') or co),T.get('r',A.get('r',230))),T.get('goc'))
        cao=sum(T['cao']);lean=np.array(A['nghieng'])*cao
        mu=(Pm/gm).mean(0);th=math.radians(ag);Rm=np.array([[math.cos(th),-math.sin(th)],[math.sin(th),math.cos(th)]])
        def g2px(P,pdf,mu=mu,Rm=Rm,tl=tl,s0=s0,lean=lean):
            q=np.asarray(kh[pdf](P),float)*s0/gm-mu;return q@Rm.T+np.array(tl)+lean
        def g2m(P,pdf,g2px=g2px):
            q=g2px(P,pdf);M=np.c_[(x0*256+q[:,0])*MPP-RR,RR-(y0*256+q[:,1])*MPP];return loc(M)
        print(t,'mái',round(v,2),'góc',ag,'cao',round(cao,1),'nghiêng px',lean.round(1),'s0',round(s0,4))
        nhom=[];vien=None;ds_all={}
        for key,(pg,r) in pages.items():
            if key in bo_tr: continue
            o=[];polys={}
            for k,p in r['unit'].items():
                q=Polygon(g2m(p,fk(pg))).buffer(0)
                if q.geom_type!='Polygon': q=max(q.geoms,key=lambda g:g.area)
                polys[k]=q.simplify(.15)
            dg=Z.get('dong',3.2);out=unary_union([q.buffer(dg,join_style=2) for q in polys.values()]).buffer(-dg,join_style=2)
            if out.geom_type!='Polygon': out=max(out.geoms,key=lambda g:g.area)
            for k,q in polys.items():
                inf=r['info'].get(k) or []
                nums=[];sv=[]
                for i_,x in enumerate(inf):
                    if not re.search(r'm\s?2|m²',x): continue
                    v_=(re.findall(r'(\d+(?:[.,]\d+)?)\s*m',x) or [None])[-1]
                    v_=v_.replace(',','.') if v_ else None
                    if re.match(r'^(sv|-?G\b)',x,re.I) or (i_>0 and inf[i_-1].strip() in ('-G','G')): sv.append(v_)
                    else: nums.append(v_)
                loai=next((x for x in inf if not re.search(r'\d+(?:[.,]\d+)?\s*m',x)),'')
                hg,vw='',''
                o.append({'c':k,'l':loai,'p':[[round(x,2),round(z,2)] for x,z in q.exterior.coords[:-1]],'tt':nums[0] if nums else None,'th':nums[1] if len(nums)>1 else None,'sv':sv[0] if sv else None,'h':hg,'v':vw})
            # op: điểm ảnh của ảnh xuất (dpi) -> mét
            dpi=pg.get('dpi',Z.get('dpi',200));sc=72/dpi
            if pg.get('anhf'): sc=1;w=g2m(pg['anhf'](np.array([[0,0],[1000,0],[0,1000]],float)),fk(pg))
            else: w=g2m(np.array([[0,0],[1000*sc,0],[0,1000*sc]]),fk(pg))
            a,d=(w[1]-w[0])/1000;b,e=(w[2]-w[0])/1000;c,f=w[0]
            W=int(round(r['W']/sc));Hh=int(round(r['H']/sc))
            nh={'t':[T['tang'].index(x)+1 for x in pg['ts']],'mb':key,'o':o,'op':{'w':W,'h':Hh,'m':[round(a,6),round(b,6),round(c,3),round(d,6),round(e,6),round(f,3)]}}
            if pg.get('ghi'): nh['ghi']=pg['ghi']
            nhom.append(nh)
            if key==ref: vien=out
            ket.setdefault(t,{})[key]=dict(pdf=pg['pdf'],page=pg.get('page',0),dpi=dpi,anh=pg['anh'],ap=pg['ap'],img=pg.get('img'))
        n=len(T['tang'])
        H['toa'][t]={'ten':[T['ten'],f'{n} tầng'],'vien':[[round(x,2),round(z,2)] for x,z in vien.exterior.coords[:-1]],'n':n,'nhom':nhom}
        if T.get('cao'): H['tang'].setdefault('caoT',{})[t]=T['cao']
    # hướng, tầm view: chắn bởi các tòa vừa đặt (không dùng khối OSM của khu này)
    V.b=[x for x in V.b if x[0] not in Z.get('bo_osm',[])]+[('tòa '+t,Polygon(H['toa'][t]['vien'])) for t in H['toa']]
    for t,T in H['toa'].items():
        for nh in T['nhom']:
            ps={u['c']:Polygon(u['p']) for u in nh['o']}
            dg=Z.get('dong',3.2);out=unary_union([q.buffer(dg,join_style=2) for q in ps.values()]).buffer(-dg,join_style=2)
            if out.geom_type!='Polygon': out=max(out.geoms,key=lambda g:g.area)
            for u in nh['o']: u['h'],u['v'],u['vt']=V.tinh(ps[u['c']],out,t)
    # dữ liệu cho trang
    H['vung']={'toa':{t:{'tang':T['tang']} for t,T in Z['toa'].items()},'khac':Z.get('khac',{})}
    for t,T in Z['toa'].items():
        H['toa'][t]['cao']=T['cao']
        for nh in H['toa'][t]['nhom']:
            k=ket[t][nh['mb']];nh['anh']=k['anh'];nh['ap']=k['ap']
        for a,b in T.get('cap',[]):     # căn 2 tầng: a tầng dưới, b tầng trên -> cùng mã căn
            na=next(n for n in H['toa'][t]['nhom'] if n['mb']==a);nb=next(n for n in H['toa'][t]['nhom'] if n['mb']==b)
            f0=T['tang'][na['t'][0]-1];tr={u['c']:u for u in nb['o']}
            for u in na['o']:
                if u['c'] in tr: u['tren']={'tt':tr[u['c']]['tt'],'th':tr[u['c']]['th'],'sv':tr[u['c']]['sv'],'f':T['tang'][nb['t'][0]-1]}
            for u in nb['o']: u['f0']=f0
    return H,ket
