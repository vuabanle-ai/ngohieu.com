"""Trang riêng cho từng căn còn hàng: /can/<dự án>/<mã căn>/ (22/12/2026).
Đọc quy-hang.json các dự án, tạo trang tĩnh nhẹ (chữ sẵn cho Google, Zalo, Facebook); /assets/trang-can.js bổ sung
tình trạng mới nhất, phiếu tính giá, tính vay, đặt lịch. tools/seo.py tự gọi. Chạy riêng: python3 tools/trang_can.py
- Chỉ tạo trang cho căn có giá và diện tích, đơn giá không lệch quá xa mức giữa của cùng loại trong dự án.
- Quỹ hàng không cập nhật quá HAN ngày: không tạo trang. Căn hết hàng: trang chuyển "Hết hàng", noindex, sau GIU ngày thì xoá.
- KHÔNG ghi tên đại lý (src, offers, quy, why), KHÔNG ghi số điện thoại."""
import json, os, re, html, shutil, datetime, statistics as st, unicodedata
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from bang_gia import loai_chuan
from seo_du_lieu import DU_AN
B, V = 'https://choduan.com', '1'
HAN, GIU = 45, 30
TRANG_THAI = os.path.join(R, 'tools', 'can-trang-thai.json')
E = lambda s: html.escape(str(s), quote=True)
NAY = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))

# slug, trang dự án, tệp quỹ hàng, lọc theo tệp lô (nếu có), khoá phiếu tính giá trong assets/tinh-gia.js
NGUON = [
 ('vinhomes-can-gio', 'Vinhomes-Green-Paradise-Can-Gio', 'quy-hang.json', None, 'cg'),
 ('vinhomes-hai-van-bay', 'Vinhomes-Hai-Van-Bay', 'quy-hang.json', None, 'dn'),
 ('vinhomes-hai-van-bay', 'Vinhomes-Hai-Van-Bay', 'quy-hang-vinh-may.json', None, 'vm'),
 ('vinhomes-hai-van-bay', 'Vinhomes-Hai-Van-Bay', 'quy-hang-bach-van.json', None, 'bv'),
 ('vinhomes-ocean-park-2', 'vinhomes-ocean-park-2', '../Ocean-City/quy-hang.json', 'lots-ocean-park-2.json', ''),
 ('vinhomes-ocean-park-3', 'vinhomes-ocean-park-3', '../Ocean-City/quy-hang.json', 'lots-ocean-park-3.json', ''),
 ('vinhomes-saigon-park', 'Vinhomes-Saigon-Park', 'quy-hang.json', None, ''),
 ('vinhomes-ha-long-xanh', 'Vinhomes-Global-Gate-Ha-Long', 'quy-hang.json', None, ''),
 ('vinhomes-co-loa', 'Vinhomes-Global-Gate-Co-Loa', 'quy-hang.json', None, ''),
 ('pho-hien', 'Happy-Home-Pho-Hien', 'quy-hang.json', None, ''),
 ('the-fullton-regal', 'The-Fullton-Regal', 'quy-hang.json', None, ''),
 ('elegant-park', 'Elegant-Park-Thach-Ban', 'quy-hang.json', None, ''),
 ('the-windsor-collection', 'The-Windsor-Collection', 'quy-hang.json', None, ''),
 ('alumi', 'Alumi', '../Alluvia-City/quy-hang-alumi.json', None, ''),
 ('vinhomes-king-park', 'Vinhomes-King-Park', 'quy-hang.json', None, ''),
] + [(d.lower(), d, 'quy-hang.json', None, '') for d in (
 'Capital-Square-Da-Nang', 'Imperia-Holiday-Ha-Long', 'Imperia-Sky-Park', 'Imperia-The-Cityon', 'Lumiere-Essence-Peak',
 'Lumiere-Hanoi-Seasons-Garden', 'Lumiere-Orient-Pearl', 'Maison-Privee', 'Masteri-Grand-Avenue', 'Masteri-Grand-Coast',
 'Masteri-Sky-Quarter', 'Sunshine-Legend-City', 'The-Magnolia', 'The-Matrix-One', 'The-Parkland', 'The-Harbor-Skyline-Vu-Yen', 'Hanoi-Signature')]
HUONG = {'Đ': 'Đông', 'T': 'Tây', 'N': 'Nam', 'B': 'Bắc', 'ĐN': 'Đông Nam', 'ĐB': 'Đông Bắc', 'TN': 'Tây Nam', 'TB': 'Tây Bắc'}
TCBG = {'thô': 'Xây thô', 'giãn xây': 'Thô, giãn tiến độ xây'}


def so(x):
    m = re.fullmatch(r'\s*(\d+(?:[.,]\d+)?)\s*(?:m2|m²)?\s*', str(x if x is not None else ''))
    return float(m[1].replace(',', '.')) if m else None

def slug(s):
    s = unicodedata.normalize('NFD', s.lower().replace('đ', 'd')); s = ''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def ty(n): return f'{n / 1e9:.2f}'.replace('.', ',').rstrip('0').rstrip(',') + ' tỷ'
def m2(n): return f'{n:.2f}'.replace('.', ',').rstrip('0').rstrip(',') + ' m²'
def huong(s):
    p = [x.strip().upper() for x in re.split(r'\s*-\s*', str(s or ''))]
    return ' – '.join(HUONG[x] for x in p) if p and all(x in HUONG for x in p) else str(s or '').strip().capitalize() if str(s).isupper() and len(str(s)) > 3 else str(s or '').strip()

def ngay(s):
    m = re.search(r'(\d\d)/(\d\d)/(\d{4})', str(s)); k = re.search(r'(\d{4})-(\d\d)-(\d\d)', str(s))
    if m: return datetime.date(int(m[3]), int(m[2]), int(m[1]))
    return datetime.date(*map(int, k.groups())) if k else None


def doc(da, tep, loc):
    d = os.path.join(R, 'du-an', da); p = os.path.normpath(os.path.join(d, tep))
    q = json.load(open(p, encoding='utf-8')); up = ngay(q.get('updated'))
    if not up or (NAY().date() - up).days > HAN: return None, {}, {}
    giu = {x[0] for x in json.load(open(os.path.join(d, loc), encoding='utf-8'))['lots']} if loc else None
    lo = {}
    if da == 'Vinhomes-Global-Gate-Ha-Long': lo = {x[0]: x[4] for x in json.load(open(os.path.join(d, 'lots-ha-long-xanh.json'), encoding='utf-8'))['lots']}
    if 'price' in q: a = {c: {'gia': q['price'][c].get('tot'), 'dt': q['price'][c].get('dt'), 'dtxd': q['price'][c].get('x')} for c in q['available'] if c in q['price']}; k = {}
    else: a, k = q['available'], q.get('check') or {}
    ra = {}
    for tt, kho in (('con', a), ('check', k)):
        for c, x in kho.items():
            if not isinstance(x, dict) or (giu is not None and c not in giu) or x.get('gc'): continue
            ma = x.get('ma') or c; dt = so(x.get('dt')) or so(lo.get(c)); gia = x.get('gia')
            if not gia or not dt or not 1e9 <= gia <= 4e11: continue
            bg = {**{t: x[t] for t in ('tttd', 'tts', 'vay') if x.get(t)}, **{t: v for t, v in (x.get('bg') or {}).items() if t in ('tttd', 'tts', 'vay') and v}}
            u = {'ma': ma, 'k': c, 'tt': tt, 'gia': int(gia), 'dt': dt, 'loai': loai_chuan(x.get('loai')) or str(x.get('loai') or '').strip()}
            u.update({t: v for t, v in (('dtxd', so(x.get('dtxd'))), ('huong', huong(x.get('huong'))), ('tcbg', str(x.get('tcbg') or '').strip()), ('tang', str(x.get('tang') or '').strip()), ('view', str(x.get('view') or '').strip()), ('bg', bg)) if v})
            ra[c] = u
    # bỏ căn có đơn giá lệch quá xa mức giữa của cùng loại (dấu hiệu bảng hàng gõ sai)
    nh = {}
    for u in ra.values(): nh.setdefault(u['loai'], []).append(u['gia'] / u['dt'])
    for c in list(ra):
        u = ra[c]; v = nh[u['loai']]
        if len(v) >= 5 and not .4 <= u['gia'] / u['dt'] / st.median(v) <= 3: del ra[c]
    return up, ra, {'quy': '/' + os.path.relpath(p, R).replace(os.sep, '/')}


def dau(url, title, desc, img, ld, index=True):
    return f'''<!DOCTYPE html>
<html lang="vi"><head>
<!-- GA4 --><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PT2SF4JR"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());</script><!-- /GA4 -->
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="canonical" href="{B}{url}"><meta name="robots" content="{'max-image-preview:large,max-snippet:-1' if index else 'noindex,follow'}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Chợ Dự Án – choduan.com"><meta property="og:locale" content="vi_VN"><meta property="og:url" content="{B}{url}"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="{B}{img}"><meta name="twitter:card" content="summary_large_image">
''' + ''.join('<script type="application/ld+json">' + json.dumps(i, ensure_ascii=False).replace('</', '<\\/') + '</script>\n' for i in ld) + f'''<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/assets/site.css?v=8"><link rel="stylesheet" href="/assets/trang-can.css?v={V}">
</head><body>
<header class="top"><div class="wrap"><a class="logo" href="/"><img src="/assets/logo-icon.png" width="48" height="48" alt="Chợ Dự Án" style="width:48px;height:48px;border-radius:13px;flex-shrink:0"><span>Chợ Dự Án<small>choduan.com</small></span></a>
<nav class="menu" aria-label="Menu chính"><a href="/du-an/">Dự án</a><a href="/can/">Căn đang bán</a><a class="hide-s" href="/gui-ban-cho-thue/">Gửi bán/cho thuê</a></nav></div></header>
'''

CHAN = '''<footer><div class="wrap"><p class="copy" style="border:0;padding:0;margin:0">© 2026 choduan.com · Thông tin tham khảo, giá chính thức theo chủ đầu tư · <a style="display:inline" href="/chinh-sach-bao-mat/">Chính sách bảo mật</a></p></div></footer>
'''

def bc(*x): return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": B + u} for i, (n, u) in enumerate(x)]}

def the(u, s): return f'<a class="cc" href="/can/{s}/{u["s"]}/"><b>{E(u["ma"])}</b><span>{E(u["loai"])} · {m2(u["dt"])}</span><strong>{ty(u["gia"])}</strong></a>'

def ten_loai(u): return u['loai'] if u['loai'] and not re.match(r'\d|Studio', u['loai']) else ('Căn hộ ' + u['loai']).strip() if u['loai'] else 'Căn'


def trang(u, da, ds, ban=False):
    s, url = da['slug'], f'/can/{da["slug"]}/{u["s"]}/'
    tl = ten_loai(u); cc = bool(re.match(r'Căn hộ|Penthouse|Duplex|Triplex|Shop', tl)) and not u.get('dtxd')
    title = f'{u["ma"]} {da["k"]}: {tl[:1].lower() + tl[1:]} {m2(u["dt"])}, giá {ty(u["gia"])}'
    if len(title) > 68: title = f'{u["ma"]} {da["k"]}: {m2(u["dt"])}, giá {ty(u["gia"])}'
    if len(title) > 68: title = f'{u["ma"]} {da["k"]}, giá {ty(u["gia"])}'
    dg = u['gia'] / u['dt'] / 1e6; dgs = f'{dg:.1f}'.replace('.', ',') + (' triệu/m²' if cc else ' triệu/m² đất')
    co_pt = bool(u.get('bg') or (u.get('cs') and u.get('dtxd') and u.get('tcbg'))); pt = 'Phiếu tính giá, tính vay' if co_pt else 'Tính vay'
    if ban: title = f'{u["ma"]} {da["k"]}: hết hàng, xem căn tương tự'
    desc = f'{tl} {u["ma"]} {da["ten"]}: {m2(u["dt"])}' + (f', hướng {u["huong"]}' if u.get('huong') else '') + f', giá {ty(u["gia"])} ({dgs}). {pt}, vị trí trên sa bàn, đặt lịch xem nhà.'
    if len(desc) > 160: desc = f'{tl} {u["ma"]} {da["k"]}: {m2(u["dt"])}, giá {ty(u["gia"])} ({dgs}). {pt}, vị trí trên sa bàn, đặt lịch xem nhà.'
    ts = [('Dự án', da['ten']), ('Loại', tl), ('Diện tích' if cc else 'Diện tích đất', m2(u['dt']))]
    if u.get('dtxd'): ts.append(('Diện tích xây dựng', m2(u['dtxd'])))
    if u.get('tang'): ts.append(('Tầng', u['tang']))
    if u.get('huong'): ts.append(('Hướng', u['huong']))
    if u.get('view'): ts.append(('View', u['view'][:1].upper() + u['view'][1:]))
    if u.get('tcbg'): ts.append(('Bàn giao', TCBG.get(u['tcbg'].lower(), u['tcbg'])))
    ts += [('Đơn giá', dgs)] + ([('Khu vực', da['kv'])] if da['kv'] else [])
    gan = sorted((x for x in ds if x is not u and x['loai'] == u['loai']), key=lambda x: (abs(x['gia'] - u['gia']), x['ma']))[:8]
    if len(gan) < 4: gan += sorted((x for x in ds if x is not u and x not in gan), key=lambda x: (abs(x['gia'] - u['gia']), x['ma']))[:8 - len(gan)]
    ld = [bc(('Trang chủ', '/'), ('Căn đang bán', '/can/'), (da['k'], f'/can/{s}/'), (u['ma'], url))]
    if not ban: ld.append({"@context": "https://schema.org", "@type": "Product", "name": f'{tl} {u["ma"]} {da["ten"]}', "description": desc, "image": B + da['img'], "sku": u['ma'], "category": tl,
        "offers": {"@type": "Offer", "price": u['gia'], "priceCurrency": "VND", "availability": "https://schema.org/InStock" if u['tt'] == 'con' else "https://schema.org/LimitedAvailability", "url": B + url}})
    nhung = json.dumps({**{k: v for k, v in u.items() if k != 's'}, 'da': da['k'], 'quy': da['quy'], 'cs': u.get('cs', ''), 'cc': cc}, ensure_ascii=False, sort_keys=True).replace('</', '<\\/')
    nhan = 'Hết hàng' if ban else 'Còn hàng' if u['tt'] == 'con' else 'Cần kiểm tra lại'
    lop = 'ban' if ban else u['tt']
    sb = f'/du-an/{da["thu_muc"]}/#{E(u["k"].split(":")[-1])}'
    return dau(url, title, desc, da['img'], ld, not ban) + f'''<main class="wrap can">
<p class="dd"><a href="/can/">Căn đang bán</a> › <a href="/can/{s}/">{E(da['k'])}</a> › {E(u['ma'])}</p>
<div class="tren"><div class="ci"><span class="nh {lop}" id="tt">{nhan}</span><h1>{E(tl)} {E(u['ma'])}<small>{E(da['ten'])}</small></h1>
<p class="gia"><b id="gia">{ty(u['gia'])}</b><span id="dg">{dgs}</span></p><p class="nho" id="cn">Giá theo bảng hàng, có thể thay đổi. Nhắn Zalo để kiểm tra tình trạng mới nhất.</p>
<div class="nut"><a class="btn red" href="#dat-lich">Đặt lịch xem nhà</a><a class="btn line" href="{sb}">Xem trên sa bàn</a><button class="btn line" id="chep" type="button">Chép link gửi khách</button></div></div>
<dl class="ts">{''.join(f'<div><dt>{E(a)}</dt><dd>{E(b)}</dd></div>' for a, b in ts)}</dl></div>
<section id="ptg" hidden><h2>Phiếu tính giá tạm tính</h2><div id="ptgT" class="tab" role="group" aria-label="Phương án thanh toán"></div><div id="ptgB"></div></section>
<section id="tinh-vay"><h2>Tính vay ngân hàng</h2><div id="vay"></div></section>
<section id="dat-lich"><h2>Đặt lịch xem nhà, nhận tư vấn</h2><div id="lich"><p>Nhắn Zalo để đặt lịch xem căn {E(u['ma'])}.</p><a class="btn red" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Nhắn Zalo</a></div></section>
<section><h2>Căn tương tự ở {E(da['k'])}</h2><div class="ds">{''.join(the(x, s) for x in gan)}</div><p class="them"><a href="/can/{s}/">Xem tất cả {len(ds)} căn có giá</a> · <a href="/du-an/{da['thu_muc']}/">Sa bàn {E(da['k'])}</a>{f' · <a href="/du-an/{da["thu_muc"]}/tong-quan/">Tổng quan, bảng giá</a>' if da['tq'] else ''}</p></section>
</main>
{CHAN}<script type="application/json" id="can">{nhung}</script>
<script type="module" src="/assets/trang-can.js?v={V}"></script><script type="module" src="/assets/dem-truy-cap.js?v=1"></script>
</body></html>
'''


def trang_ds(da, ds):
    s, url = da['slug'], f'/can/{da["slug"]}/'; xs = sorted(ds, key=lambda u: (u['gia'], u['ma'])); a, b = ty(xs[0]['gia']), ty(xs[-1]['gia'])
    title = f'Căn đang bán {da["k"]}: giá từng căn'; desc = f'{len(xs)} căn {da["ten"]} đang bán có giá, từ {a} đến {b}: mã căn, loại, diện tích, hướng, đơn giá. Bấm từng căn để tính vay và đặt lịch xem nhà.'
    if len(desc) > 160: desc = f'{len(xs)} căn {da["k"]} đang bán, từ {a} đến {b}: mã căn, loại, diện tích, đơn giá, tính vay và đặt lịch xem nhà.'
    nh = {}
    for u in xs: nh.setdefault(ten_loai(u), []).append(u)
    ld = [bc(('Trang chủ', '/'), ('Căn đang bán', '/can/'), (da['k'], url))]
    return dau(url, title, desc, da['img'], ld) + f'''<main class="wrap can"><p class="dd"><a href="/can/">Căn đang bán</a> › {E(da['k'])}</p>
<h1 class="h">Căn đang bán {E(da['k'])}</h1><p class="nho">{len(xs)} căn có giá, từ {a} đến {b}. Giá theo bảng hàng, có thể thay đổi. <a href="/du-an/{da['thu_muc']}/">Mở sa bàn {E(da['k'])}</a></p>
''' + ''.join(f'<section><h2>{E(l)} ({len(v)})</h2><div class="ds">{"".join(the(u, s) for u in v)}</div></section>' for l, v in sorted(nh.items(), key=lambda i: -len(i[1]))) + f'</main>\n{CHAN}<script src="/assets/chong-copy.js?v=1"></script><script type="module" src="/assets/dem-truy-cap.js?v=1"></script></body></html>\n'


def ghi(p, t):
    p = os.path.join(R, p)
    if os.path.exists(p) and open(p, encoding='utf-8').read() == t: return 0
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(t); return 1


def chay():
    import seo; P = seo.du_an_js(); hom = NAY().date(); du = {}
    for s, thu, tep, loc, cs in NGUON:
        url = f'/du-an/{thu}/'
        try: up, us, x = doc(thu, tep, loc)
        except (OSError, KeyError, ValueError) as e: print('⚠ trang căn bỏ qua', thu, tep, repr(e)); du.setdefault(s, None); continue
        if not us: continue
        p = P.get(url, {}); k = DU_AN[url][1] if url in DU_AN else re.split(r' [–-] ', p.get('name', thu))[0]
        d = du.get(s) or {'slug': s, 'thu_muc': thu, 'k': k, 'ten': re.split(r' [–-] ', p.get('name') or k)[0], 'kv': p.get('area', ''), 'img': p.get('img') or '/assets/hero.jpg', 'tq': os.path.exists(os.path.join(R, 'du-an', thu, 'tong-quan', 'index.html')), 'ds': []}
        d['quy'] = x['quy']; du[s] = d
        for u in us.values(): u['cs'] = cs; u['quy_'] = x['quy']; d['ds'].append(u)
    try: cu = json.load(open(TRANG_THAI, encoding='utf-8'))
    except Exception: cu = {}
    moi, n, doi = {}, 0, 0
    for s, d in du.items():
        if d is None:                      # lỗi đọc: giữ nguyên trang cũ
            moi.update({k: v for k, v in cu.items() if k.startswith(s + '/')}); continue
        dung = {}
        for u in sorted(d['ds'], key=lambda u: u['k']):
            a = slug(u['ma']); i = 2
            while a in dung: a = f'{slug(u["ma"])}-{i}'; i += 1
            dung[a] = u; u['s'] = a
        for a, u in dung.items():
            q = u.pop('quy_'); doi += ghi(f'can/{s}/{a}/index.html', trang(u, {**d, 'quy': q}, d['ds'])); moi[f'{s}/{a}'] = ''; n += 1
        doi += ghi(f'can/{s}/index.html', trang_ds(d, d['ds'])); ghi(f'can/{s}/ds.json', json.dumps({u['k'].split(':')[-1]: a for a, u in dung.items()}, ensure_ascii=False, sort_keys=True))
    for k, v in cu.items():                # căn không còn trong quỹ
        if k in moi: continue
        s, a = k.split('/'); f = os.path.join(R, 'can', s, a, 'index.html'); d = du.get(s); luc = v or hom.isoformat()
        if not os.path.exists(f): continue
        if (hom - datetime.date.fromisoformat(luc)).days > GIU: shutil.rmtree(os.path.dirname(f)); continue
        moi[k] = luc
        if not v:
            u = json.loads(re.search(r'<script type="application/json" id="can">(.*?)</script>', open(f, encoding='utf-8').read(), re.S)[1]); u['s'] = a
            if d and d['ds']: doi += ghi(f'can/{s}/{a}/index.html', trang(u, {**d, 'quy': u['quy']}, d['ds'], ban=True))
            else: h = open(f, encoding='utf-8').read(); ghi(f'can/{s}/{a}/index.html', re.sub(r'name="robots" content="[^"]*"', 'name="robots" content="noindex,follow"', h).replace('>Còn hàng<', '>Hết hàng<'))
    for s in os.listdir(os.path.join(R, 'can')) if os.path.isdir(os.path.join(R, 'can')) else []:   # dự án hết căn: bỏ trang danh sách
        f = os.path.join(R, 'can', s)
        if os.path.isdir(f) and s not in du:
            for t in ('index.html', 'ds.json'):
                if os.path.exists(os.path.join(f, t)): os.remove(os.path.join(f, t))
    L = sorted((d for d in du.values() if d), key=lambda d: d['k'].lower())
    ld = [bc(('Trang chủ', '/'), ('Căn đang bán', '/can/'))]
    ghi('can/index.html', dau('/can/', 'Căn đang bán: giá từng căn dự án Vinhomes, Masterise, MIK', f'Danh sách căn đang bán có giá của {len(L)} dự án Vinhomes, Masterise, MIK, CapitaLand: mã căn, diện tích, hướng, tính vay, đặt lịch xem nhà.', '/assets/hero.jpg', ld)
        + '<main class="wrap can"><h1 class="h">Căn đang bán theo dự án</h1><p class="nho">Mỗi căn có trang riêng: giá, tính vay và đặt lịch xem nhà.</p><div class="ds da">'
        + ''.join(f'<a class="cc" href="/can/{d["slug"]}/"><b>{E(d["k"])}</b><span>{len(d["ds"])} căn có giá</span><strong>từ {ty(min(u["gia"] for u in d["ds"]))}</strong></a>' for d in L) + f'</div></main>\n{CHAN}<script src="/assets/chong-copy.js?v=1"></script><script type="module" src="/assets/dem-truy-cap.js?v=1"></script></body></html>\n')
    # Quỹ căn gộp cho trợ lý tìm căn của CRM (crm/index.html): [dự án, mã, loại, DT, giá, hướng, tt, đường dẫn trang căn]
    ghi('crm/quy-can.json', json.dumps({'t': NAY().strftime('%Y-%m-%d %H:%M'), 'ds': [[d['k'], u['ma'], u['loai'], u['dt'], u['gia'], u.get('huong', ''), u['tt'], f"/can/{d['slug']}/{u['s']}/"] for d in L for u in sorted(d['ds'], key=lambda u: u['gia'])]}, ensure_ascii=False, separators=(',', ':')))
    json.dump(moi, open(TRANG_THAI, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    print(n, 'trang căn,', len(L), 'dự án,', doi, 'trang đổi'); return n


if __name__ == '__main__': chay()
