"""Gắn SEO chuẩn cho TOÀN BỘ trang choduan.com. Chạy: python3 tools/seo.py   (chỉ kiểm tra: python3 tools/seo.py --kiem-tra)
- Dự án: tiêu đề, mô tả, canonical, OG, JSON-LD (Place, Breadcrumb), H1. Từ khoá khai ở tools/seo_du_lieu.py.
- Bài tổng quan kèm bảng giá tự tính: tools/bai_viet.py (gọi tự động).
- Ẩm thực, Tiện ích: tiêu đề, mô tả, danh sách chữ cho Google đọc, JSON-LD ItemList.
- sitemap.xml: tự quét mọi trang không noindex; lastmod chỉ đổi khi nội dung đổi. robots.txt, 404.html.
Trang đổi được nhiều lần: mọi thứ do công cụ thêm nằm giữa <!-- SEO --> và <!-- /SEO -->, chạy lại là thay mới.
KHÔNG in tên đại lý."""
import re, json, os, html, sys, glob, hashlib, datetime, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); sys.path.insert(0, os.path.join(R, 'tools'))
from seo_du_lieu import DU_AN, TRANG
import bai_viet
B = 'https://choduan.com'
TRANG_THAI = 'tools/seo-trang-thai.json'
CU = ['/du-an/Ocean-City/', '/du-an/Ocean-Park-2/', '/du-an/Ocean-Park-3/', '/du-an/Imperia-The-Parkland/', '/du-an/Alumi-City/', '/du-an/The-Continental/', '/du-an/The-Cosmopolitan/', '/du-an/The-Continental/tong-quan/', '/du-an/The-Cosmopolitan/tong-quan/', '/tien-ich/dang-ky/', '/du-an/vinhomes-ocean-park/']   # trang cũ / chuyển hướng
E = lambda s: html.escape(str(s), quote=True)
T = lambda s: html.escape(str(s), quote=False)
# Bot AI không được lấy nội dung (anh Hiếu yêu cầu 23/12/2026). Google, Bing, Cốc Cốc và bot xem trước link Facebook, Zalo vẫn vào bình thường.
BOT_AI = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'Claude-Web', 'anthropic-ai', 'Google-Extended', 'Google-CloudVertexBot',
          'Applebot-Extended', 'PerplexityBot', 'Perplexity-User', 'CCBot', 'Bytespider', 'TikTokSpider', 'Meta-ExternalAgent', 'Meta-ExternalFetcher', 'FacebookBot',
          'Amazonbot', 'cohere-ai', 'cohere-training-data-crawler', 'MistralAI-User', 'DeepSeekBot', 'DuckAssistBot', 'YouBot', 'AI2Bot', 'Diffbot', 'Omgilibot',
          'omgili', 'webzio-extended', 'ImagesiftBot', 'img2dataset', 'PetalBot', 'PanguBot', 'Timpibot', 'Kangaroo Bot', 'FirecrawlAgent', 'Scrapy', 'HTTrack']

def robots_txt():
    ai = '\n'.join(f'User-agent: {b}' for b in BOT_AI)
    return (f'User-agent: *\nAllow: /\nDisallow: /quan-tri/\nDisallow: /du-an/bang-hang-tong-hop/\n\n'
            f'# Không cho AI thu thập, huấn luyện hay chép dữ liệu của trang\n{ai}\nDisallow: /\n\nSitemap: {B}/sitemap.xml\n')

F = lambda url: url.strip('/') + '/index.html' if url != '/' else 'index.html'
doc = lambda url: open(F(url), encoding='utf-8').read()
def ghi(url, h): open(F(url), 'w', encoding='utf-8').write(h)
def bo(h): return re.sub(r'\n?<!-- SEO -->.*?<!-- /SEO -->', '', h, flags=re.S)

def du_an_js():
    P = {}
    for m in re.finditer(r"\{id:'([^']*)',name:'([^']*)',dev:'([^']*)',area:'([^']*)'[^\n]*", open('assets/projects.js', encoding='utf-8').read()):
        g = lambda k: (re.search(r'\b' + k + r":'([^']*)'", m[0]) or [None, ''])[1]
        if g('saban'): P[g('saban')] = dict(name=m[2], dev=m[3], area=m[4], img=g('img'), note=g('note'), tags=re.findall(r"'([^']*)'", (re.search(r'tags:\[([^\]]*)\]', m[0]) or [0, ''])[1]))
    return P

def the_dau(url, title, desc, img, ld):
    x = ['<!-- SEO -->', '<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="theme-color" content="#e8392b">', f'<link rel="canonical" href="{B}{url}">', '<meta name="robots" content="max-image-preview:large,max-snippet:-1">',
         '<meta property="og:type" content="website"><meta property="og:site_name" content="Chợ Dự Án – choduan.com"><meta property="og:locale" content="vi_VN">',
         f'<meta property="og:url" content="{B}{url}"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">',
         f'<meta property="og:image" content="{B}{img}"><meta name="twitter:card" content="summary_large_image">']
    x += ['<script type="application/ld+json">' + json.dumps(i, ensure_ascii=False).replace('</', '<\\/') + '</script>' for i in ld]
    return '\n'.join(x + ['<!-- /SEO -->'])

def gan(h, url, title, desc, img, ld):
    """Thay title, description, canonical, og cũ rồi chèn khối SEO vào cuối <head>."""
    i = h.index('</head>'); d, than = h[:i], h[i:]
    d = re.sub(r'\n?<link rel="canonical"[^>]*>|\n?<meta (?:property="og:|name="twitter:)[^>]*>|\n?<meta name="description"[^>]*>', '', d)
    moi = f'<title>{T(title)}</title>\n<meta name="description" content="{E(desc)}">'
    d = re.sub(r'<title>.*?</title>', lambda m: moi, d, count=1, flags=re.S) if '<title>' in d else d + moi + '\n'
    return d.rstrip('\n') + '\n' + the_dau(url, title, desc, img, ld) + '\n' + than

def duong_dan(*x): return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": B + u} for i, (n, u) in enumerate(x)]}

def ld_cu(h, loai):
    """Giữ toạ độ, địa chỉ khai tay trong JSON-LD đã có."""
    for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, flags=re.S):
        try: j = json.loads(x)
        except ValueError: continue
        if isinstance(j, dict) and j.get('@type') == loai: return j
    return {}

ORG = {"@context": "https://schema.org", "@type": "RealEstateAgent", "@id": B + "/#ngohieu", "name": "Chợ Dự Án", "alternateName": ["choduan.com", "Ngô Hiếu BĐS"], "url": B + "/", "logo": B + "/assets/logo-cho-du-an.png", "image": B + "/assets/hero.jpg",
       "areaServed": ["Hà Nội", "Hưng Yên", "Bắc Ninh", "Hải Phòng", "Quảng Ninh", "Đà Nẵng", "TP. Hồ Chí Minh"], "sameAs": ["https://www.tiktok.com/@cohieuvoinha"],
       "description": "Cố vấn bất động sản cao cấp: quỹ căn, bảng giá và sa bàn 3D các dự án Vinhomes, Masterise, MIK, CapitaLand, Gamuda."}
WEB = {"@context": "https://schema.org", "@type": "WebSite", "@id": B + "/#web", "name": "Chợ Dự Án", "alternateName": ["choduan.com", "ngohieu.com"], "url": B + "/", "inLanguage": "vi", "publisher": {"@id": B + "/#ngohieu"}}
AN = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0'
CSS_DS = '<style>.seo-ds{padding:14px 0 18px;border-top:1px solid var(--line,#e3e5e8)}.seo-ds h2{font-size:18px;margin:0 0 10px}.seo-ds .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}.seo-ds article{border:1px solid var(--line,#e3e5e8);border-radius:14px;padding:10px 12px}.seo-ds h3{font-size:16px;margin:0 0 6px}.seo-ds h3 a{color:inherit}.seo-ds p{margin:0 0 4px;font-size:14px;color:var(--mut,#6b7077)}.seo-ds p a{color:var(--red,#e31b23)}.seo-lk{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;margin-top:10px}.seo-lk a{color:inherit;opacity:.8}footer .wrap .seo-lk{grid-column:1/-1;margin-top:0}footer .seo-lk a{display:inline-block;padding:3px 0}</style>'

def lam_du_an():
    P = du_an_js(); ds = []
    for url in [u for u in DU_AN if os.path.exists(F(u))] + [u for u in P if u not in DU_AN and os.path.exists(F(u))]:
        p = P.get(url, {}); h0 = doc(url); h = bo(h0)
        if url in DU_AN: title, k1, k2, desc = DU_AN[url]
        else:   # dự án mới chưa khai từ khoá: tạm dùng tên + khu vực
            k1 = k2 = re.split(r' [–-] ', p['name'])[0]; title = f'{k1}: sa bàn, mặt bằng, quỹ căn'
            desc = (f"{p['name']}, {p['area']}: sa bàn từng căn, mặt bằng, quỹ căn và giá mới nhất.")[:160]
            print('⚠ Chưa khai từ khoá trong tools/seo_du_lieu.py:', url)
        ten, kv, img = p.get('name') or k1, p.get('area', ''), p.get('img') or '/assets/hero.jpg'
        cu = ld_cu(h0, 'Place')
        noi = {"@context": "https://schema.org", "@type": "Place", "name": ten, "alternateName": sorted({k1, k2} - {ten}) or [k1], "description": desc, "image": B + img, "url": B + url,
               "address": {"@type": "PostalAddress", "addressLocality": kv, "addressCountry": "VN"}}
        for k in ('geo', 'address'):
            if cu.get(k): noi[k] = cu[k]
        h = gan(h, url, title, desc, img, [noi, duong_dan(('Trang chủ', '/'), ('Dự án', '/du-an/'), (k1, url))])
        if not re.search(r'<h1[\s>]', h):
            h = re.sub(r'(<body[^>]*>)', lambda m: m[1] + f'\n<!-- SEO --><h1 style="{AN}">{T("Sa bàn, mặt bằng, quỹ căn " + ten)}</h1><!-- /SEO -->', h, count=1)
        ghi(url, h); ds.append(dict(url=url, k=k1, title=title, da=bool(p), **{**dict(name=k1, dev='', area='', note='', tags=[], img=img), **p}))
    return ds

CSS_LQ = '<style>.seo-lq{box-sizing:border-box;max-width:1240px;margin:14px auto;padding:14px 16px;border:1px solid #e3e5e8;border-radius:16px;background:#fff;color:#24262a;font-size:14.5px;line-height:1.5}.seo-lq b{display:block;font-size:16px;margin:0 0 8px}.seo-lq div{display:flex;flex-wrap:wrap;gap:8px}.seo-lq a{color:#24262a;background:#f3f4f6;border-radius:10px;padding:7px 12px;text-decoration:none}.seo-lq a.c{background:#e31b23;color:#fff}@media(max-width:1280px){.seo-lq{margin:12px}}</style>'
def lien_quan(ds, co_bai, dang={}, tin={}):
    """Cuối mỗi trang dự án: link bài tổng quan + dự án gần đó (cùng quận, rồi cùng tỉnh) để Google và khách đi tiếp. Không dùng thẻ h2 vì bo-cuc.js gom h2 vào thanh mục."""
    tach = lambda a: [x.strip().lower().replace('tp. ', '') for x in re.split(r'[,–]', a) if x.strip()]
    for i, d in enumerate(ds):
        bv = d['url'].strip('/').split('/'); con = len(bv) > 2; a = tach(d['area'])
        def diem(e):
            b = tach(e['area']); s = 0
            if a and b and a[-1] == b[-1]: s = 2 + 2 * len(set(a[:-1]) & set(b[:-1]))
            if con and e['url'].startswith('/' + '/'.join(bv[:2]) + '/'): s += 9
            return s
        gan_ = sorted((e for e in ds if e is not d and (con or e['url'].count('/') == 3 or e['da'])), key=lambda e: (-diem(e), (ds.index(e) - i) % len(ds)))[:8]
        o = f'<a class="c" href="tong-quan/">Tổng quan {T(d["k"])}: vị trí, giá, pháp lý</a>' if not con and bv[-1] in co_bai else ''
        if con and d['da'] and bv[1] in co_bai: o = f'<a class="c" href="/du-an/{bv[1]}/tong-quan/">Tổng quan {T(d["k"])}: vị trí, giá, pháp lý</a>'   # trang dự án nằm ở thư mục con, bài tổng quan ở thư mục cha
        if d['url'] in dang: o += f'<a class="c" href="/noi-dung-dang-bai/?da={dang[d["url"]]}">Bài đăng, ảnh cho sales</a>'
        if d['url'] in tin: o += f'<a class="c" href="/tin-tuc-du-an/?da={tin[d["url"]]}">Tin báo chí về dự án</a>'
        o += ''.join(f'<a href="{e["url"]}">{T(e["k"])}</a>' for e in gan_)
        h = doc(d['url']); j = h.rindex('</body>')
        ghi(d['url'], h[:j] + f'<!-- SEO -->{CSS_LQ}<nav class="seo-lq" aria-label="Dự án liên quan"><b>Xem thêm dự án</b><div>{o}</div></nav><!-- /SEO -->' + h[j:])

def trang_chung(ds, co_bai, khu):
    muc = {"@context": "https://schema.org", "@type": "ItemList", "name": "Dự án bất động sản trên choduan.com", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": d['k'], "url": B + d['url']} for i, d in enumerate(ds)]}
    TEN = {'/du-an/': 'Dự án', '/tim-can-re/': 'Tìm căn rẻ', '/gui-ban-cho-thue/': 'Gửi bán, cho thuê', '/am-thuc/': 'Ẩm thực', '/tien-ich/': 'Tiện ích', '/noi-dung-dang-bai/': 'Nội dung đăng bài', '/tin-tuc-du-an/': 'Tin tức dự án', '/chinh-sach-bao-mat/': 'Chính sách bảo mật'}
    for url, (title, desc) in TRANG.items():
        h = bo(doc(url))
        ld = [ORG, WEB] if url == '/' else [duong_dan(('Trang chủ', '/'), ('Ẩm thực', '/am-thuc/'), ('Đăng ký quán', url))] if 'dang-ky' in url else ([duong_dan(('Trang chủ', '/'), ('Tiện ích', '/tien-ich/'), ('Ecopark', '/tien-ich/ecopark/'), ('Sổ tay cư dân', url))] if url == '/tien-ich/ecopark/so-tay/' else [duong_dan(('Trang chủ', '/'), ('Dự án', '/du-an/'), ('Ecopark Hưng Yên', '/du-an/Ecopark-Hung-Yen/'), ('Phối cảnh 3D', url))] if url == '/du-an/Ecopark-Hung-Yen/phoi-canh-3d/' else [duong_dan(('Trang chủ', '/'), (TEN[url], url))])
        if url == '/du-an/': ld.append(muc)
        h = gan(h, url, title, desc, '/assets/hero.jpg', ld)
        if url == '/du-an/':
            o = ''
            for d in ds:
                bv = d['url'].strip('/').split('/')[-1]
                o += (f'<article><h3><a href="{d["url"]}">{T(d["name"])}</a></h3><p>{T(d["area"])}{" · CĐT " + T(d["dev"]) if d["dev"] else ""}</p><p>{T(d["note"])}</p>'
                      + (f'<p><a href="{d["url"]}tong-quan/">Tổng quan và giá {T(d["k"])}</a></p>' if bv in co_bai else '') + '</article>')
            h = h.replace('</main>', f'<!-- SEO -->{CSS_DS}<section class="seo-ds"><h2>Bảng giá, quỹ căn, mặt bằng từng dự án</h2><div class="g">{o}</div></section><!-- /SEO -->\n</main>', 1)
        if url == '/':
            nhan = lambda d: ('Chuyển nhượng ' if 'chuyen-nhuong' in d['tags'] else 'Sa bàn ' if 'sap-mo-ban' in d['tags'] else 'Bảng giá ') + d['k']
            lk = ''.join(f'<a href="{d["url"]}">{T(nhan(d))}</a>' for d in ds) + '<a href="/ban-do/">Bản đồ dự án</a>' * os.path.exists('ban-do/index.html')
            lk2 = ''.join(f'<a href="/am-thuc/{k}/">Ăn gì ở {T(v)}</a>' for k, v in khu['at']) + ''.join(f'<a href="/tien-ich/{k}/">Tiện ích {T(v)}</a>' for k, v in khu['ti'])
            h = re.sub(r'(</div></footer>)', lambda m: f'<!-- SEO -->{CSS_DS}<nav class="seo-lk" aria-label="Dự án">{lk}</nav><nav class="seo-lk" aria-label="Ẩm thực và tiện ích">{lk2}</nav><!-- /SEO -->' + m[1], h, count=1)
        if url in ('/am-thuc/', '/tien-ich/'):   # chỉ tên khu (không dịch) để hợp cả 5 thứ tiếng
            ks = khu['at' if url == '/am-thuc/' else 'ti']
            h = h.replace('</main>', f'<!-- SEO -->{CSS_DS}<nav class="seo-lk" style="margin:18px 0">' + ''.join(f'<a href="{url}{k}/">{T(v)}</a>' for k, v in ks) + '</nav><!-- /SEO -->\n</main>', 1)
        ghi(url, h)

LOAI_LD = {'at': 'Restaurant', 'ti': 'LocalBusiness'}
def danh_ba():
    """Trang ẩm thực, tiện ích từng khu. Danh sách chữ nằm trong #kq, JavaScript thay bằng thẻ đẹp (đúng thứ tiếng) khi trang chạy."""
    D = json.loads(subprocess.run(['node', 'tools/seo_danh_ba.js'], capture_output=True, check=True, text=True).stdout); khu = {'at': [], 'ti': []}
    for loai, goc, lab in (('at', 'am-thuc', D['atl']), ('ti', 'tien-ich', D['til'])):
        for k, info in D['khu'].items():
            url = f'/{goc}/{k}/'; ten = info['ten'].split(' – ')[0]; q = D[loai].get(k, [])
            if not os.path.exists(F(url)): continue
            h = bo(doc(url)); n = len(q); nhom = {}
            for x in q: nhom.setdefault(x['c'], []).append(x)
            nhom = sorted(nhom.items(), key=lambda i: -len(i[1])); tron = n // 10 * 10
            co = any(x['t'] for x in q); sdt = 'số điện thoại, ' * co; dt = 'điện thoại, ' * co   # khu chưa có số thì không hứa
            if loai == 'at':
                title = f'Ăn gì ở {ten}? {"Hơn %d quán" % tron if tron >= 50 else "Quán"} ăn, cà phê, giờ mở cửa'
                desc = f'Danh bạ {n} quán ăn, nhà hàng, cà phê ở {ten}: {", ".join(lab[c].lower() for c, _ in nhom[:5])}. Giờ mở cửa, {sdt}bản đồ chỉ đường.'
            else:
                title = f'Tiện ích {ten}: giặt là, siêu thị, nhà thuốc, spa'
                desc = f'Danh bạ {n} tiện ích quanh {ten}: giặt là, rửa xe, siêu thị, nhà thuốc, phòng khám, spa, gym, ngân hàng. Giờ mở cửa, {dt}chỉ đường.'
            if loai == 'ti' and info.get('td'): title, desc = info['td'], info['mt']
            if len(desc) > 160: desc = desc[:157].rsplit(',', 1)[0] + '.'
            it = [{"@type": "ListItem", "position": i + 1, "item": {"@type": LOAI_LD[loai], "name": x['n'], "address": x['a'] or info['full'], **({"telephone": x['t']} if x['t'] else {})}} for i, x in enumerate(q[:30])]
            ld = [duong_dan(('Trang chủ', '/'), ('Ẩm thực' if loai == 'at' else 'Tiện ích', f'/{goc}/'), (ten, url))]
            if n: ld.append({"@context": "https://schema.org", "@type": "ItemList", "name": title, "numberOfItems": n, "itemListElement": it})
            h = gan(h, url, title, desc, '/assets/hero.jpg', ld)
            if n < 3: h = h.replace('<meta name="robots" content="max-image-preview:large,max-snippet:-1">', '<meta name="robots" content="noindex,follow">')   # trang chưa có nội dung
            else: khu[loai].append((k, ten))
            con, o = 150, ''
            for c, xs in nhom:
                xs = xs[:max(0, con)]; con -= len(xs)
                if xs: o += f'<h2>{T(lab.get(c, c))} ở {T(ten)}</h2><ul>' + ''.join(f'<li><b>{T(x["n"])}</b>{" – " + T(x["a"]) if x["a"] else ""}{". " + T(x["m"]) if x["m"] else ""}</li>' for x in xs) + '</ul>'
            h = h.replace('<div id="kq"></div>', f'<div id="kq"><!-- SEO -->{o}<!-- /SEO --></div>', 1)
            ghi(url, h)
    return khu

def sitemap():
    cu = json.load(open(TRANG_THAI)) if os.path.exists(TRANG_THAI) else {}
    nay = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).date().isoformat(); moi, dong = {}, []
    for f in sorted(glob.glob('**/index.html', recursive=True)):
        url = '/' + f[:-len('index.html')]; h = open(f, encoding='utf-8').read(); dau = h[:h.find('</head>')]
        if re.search(r'name="robots" content="[^"]*noindex', dau) or f'rel="canonical" href="{B}{url}"' not in dau: continue
        chu = re.sub(r'\s+', ' ', re.sub(r'<(script|style)\b.*?</\1>|<[^>]+>', ' ', h, flags=re.S)) + ''.join(re.findall(r'<title>.*?</title>|name="description" content="[^"]*"', dau))
        m = hashlib.md5(chu.encode()).hexdigest()[:12]; ngay = cu[url][1] if url in cu and cu[url][0] == m else nay
        moi[url] = [m, ngay]; img = re.search(r'og:image" content="([^"]+)"', dau)
        ut = '1.0' if url == '/' else '0.9' if url.startswith('/du-an/') else '0.5' if url.startswith('/can/') else '0.2' if 'chinh-sach' in url or 'dang-ky' in url else '0.6'
        dong.append((-float(ut), url, f'<url><loc>{B}{url}</loc><lastmod>{ngay}</lastmod><priority>{ut}</priority>' + (f'<image:image><image:loc>{E(img[1])}</image:loc></image:image>' if img and 'hero.jpg' not in img[1] else '') + '</url>\n'))
    open('sitemap.xml', 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + ''.join(d[2] for d in sorted(dong)) + '</urlset>\n')
    json.dump(moi, open(TRANG_THAI, 'w'), indent=0, sort_keys=True)
    open('robots.txt', 'w').write(robots_txt())
    return len(dong)

def kiem_tra():
    """Báo lỗi SEO còn sót trên mọi trang được index."""
    loi, tt, mt = [], {}, {}
    for f in sorted(glob.glob('**/index.html', recursive=True)):
        url = '/' + f[:-len('index.html')]; h = open(f, encoding='utf-8').read(); dau = h[:h.find('</head>')]
        if 'noindex' in dau: continue
        g = lambda p: html.unescape((re.search(p, dau, re.S) or [0, ''])[1]); t, d = g(r'<title>(.*?)</title>'), g(r'name="description" content="([^"]*)"'); e = []
        if not 20 <= len(t) <= 70: e.append(f'tiêu đề {len(t)} ký tự')
        if not 70 <= len(d) <= 165: e.append(f'mô tả {len(d)} ký tự')
        for ten, p in (('canonical', r'rel="canonical"'), ('og:title', 'og:title'), ('og:image', 'og:image'), ('description', 'name="description"'), ('title', '<title>')):
            if len(re.findall(p, dau)) != 1: e.append(f'{ten} x{len(re.findall(p, dau))}')
        if len(re.findall(r'<h1[\s>]', h)) != 1: e.append(f'h1 x{len(re.findall(r"<h1[ >]", h))}')
        if re.search(r'<img(?![^>]*\balt=)[^>]*>', re.sub(r'<script.*?</script>', '', h, flags=re.S)): e.append('ảnh thiếu alt')
        im = re.search(r'og:image" content="' + B + r'([^"]+)"', dau)
        if im and not os.path.exists(im[1].strip('/')): e.append('ảnh og không có: ' + im[1])
        for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, flags=re.S):
            try: json.loads(x)
            except ValueError: e.append('JSON-LD hỏng')
        for l in set(re.findall(r'href="(/[^"#?]*/)(?:[#?][^"]*)?"', re.sub(r'<script.*?</script>', '', h, flags=re.S))):
            if not os.path.exists(F(l)): e.append('link hỏng ' + l)
        if t in tt: e.append('trùng tiêu đề ' + tt[t])
        if d in mt: e.append('trùng mô tả ' + mt[d])
        tt[t] = mt[d] = url
        if e: loi.append(f'{url}: ' + '; '.join(e))
    print(len(tt), 'trang được index,', len(loi), 'trang còn lỗi'); print('\n'.join(loi)); return loi

if __name__ == '__main__':
    if '--kiem-tra' in sys.argv: sys.exit(1 if kiem_tra() else 0)
    for url in CU + ['/quan-tri/']:
        if os.path.exists(F(url)) and not re.search(r'noindex', bo(doc(url))):
            ghi(url, bo(doc(url)).replace('</head>', '<!-- SEO --><meta name="robots" content="noindex,follow"><!-- /SEO -->\n</head>', 1))
    import anh_the; anh_the.chay()
    subprocess.run(['node', 'tools/the_trang_chu.js'], check=True)   # ghi sẵn thẻ dự án vào trang chủ
    import noi_dung_dang_bai; dang = noi_dung_dang_bai.chay()   # mục Nội dung đăng bài: trang riêng + 4 bài mới ở trang chủ
    import tin_tuc_du_an; tin = tin_tuc_du_an.chay()
    co_bai = bai_viet.chay(); ds = lam_du_an(); lien_quan(ds, co_bai, dang, tin); khu = danh_ba(); trang_chung(ds, co_bai, khu)
    import trang_can; trang_can.chay()   # trang riêng từng căn còn hàng: /can/...
    print(len(ds), 'dự án,', len(co_bai), 'bài tổng quan, sitemap', sitemap(), 'trang'); kiem_tra()
