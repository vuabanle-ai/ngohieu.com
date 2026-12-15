import re, json, os, html, datetime
R='/home/claude/ngohieu.com'; os.chdir(R)
B='https://ngohieu.com'; HOT='0914.669.669'
src=open('assets/projects.js',encoding='utf-8').read()
P={}
for m in re.finditer(r"\{id:'([^']*)',name:'([^']*)',dev:'([^']*)',area:'([^']*)'[^\n]*",src):
    line=m.group(0); g=lambda k:(re.search(k+r":'([^']*)'",line) or [None,''])[1]
    if g('saban'): P[g('saban')]=dict(name=m.group(2),dev=m.group(3),area=m.group(4),img=g('img'),note=g('note'),type=g('type'))
# Tiêu đề + cụm từ khoá chính cho từng trang (khách hay gõ: bảng giá, quỹ căn, mặt bằng, sa bàn)
T={
'/du-an/Happy-Home-Pho-Hien/':('Phố Hiến Heritage Collection (Happy Home) – Bảng giá, quỹ căn, sa bàn','Happy Home Phố Hiến','Vinhomes Phố Hiến'),
'/du-an/vinhomes-ocean-park/':('Vinhomes Ocean Park 1 Gia Lâm – Sa bàn, quỹ căn Masteri Lakeside, Masteri Waterfront','Vinhomes Ocean Park 1','OCP1'),
'/du-an/vinhomes-ocean-park-2/':('Vinhomes Ocean Park 2 The Empire – Bảng giá, quỹ căn, mặt bằng','Vinhomes Ocean Park 2','OCP2'),
'/du-an/vinhomes-ocean-park-3/':('Vinhomes Ocean Park 3 The Crown – Bảng giá, quỹ căn, mặt bằng','Vinhomes Ocean Park 3','OCP3'),
'/du-an/vinhomes-riverside/':('Biệt thự Vinhomes Riverside & The Harmony – Quỹ căn chuyển nhượng','Vinhomes Riverside','The Harmony'),
'/du-an/vinhomes-green-bay/':('Vinhomes Green Bay Mễ Trì – Sa bàn 3D, mặt bằng, mã từng căn','Vinhomes Green Bay','Green Bay Mễ Trì'),
'/du-an/Vinhomes-West-Point/':('Vinhomes West Point Phạm Hùng, Đỗ Đức Dục – Căn hộ chuyển nhượng, sa bàn 3D, mã từng căn','Vinhomes West Point','Vinhomes Đỗ Đức Dục'),
'/du-an/vinhomes-gardenia/':('Vinhomes Gardenia Hàm Nghi – Sa bàn vệ tinh, mặt bằng, mã từng căn','Vinhomes Gardenia','Vinhomes Gardenia Mỹ Đình'),
'/du-an/vinhomes-symphony/':('Vinhomes Symphony Long Biên – Căn hộ chuyển nhượng, sa bàn 3D, mã từng căn','Vinhomes Symphony','Vinhomes Symphony Riverside'),
'/du-an/Vinhomes-Dragon-Bay/':('Vinhomes Dragon Bay Hạ Long – Sa bàn vệ tinh, mặt bằng, mã từng căn shophouse','Vinhomes Dragon Bay','Vinhomes Bến Đoan Hạ Long'),
'/du-an/vinhomes-green-villas/':('Vinhomes Green Villas Tây Mỗ – Sa bàn vệ tinh, mặt bằng, mã từng căn','Vinhomes Green Villas','Green Villas Tây Mỗ'),
'/du-an/vinhomes-marina/':('Vinhomes Marina Hải Phòng (Cầu Rào 2) – Sa bàn vệ tinh, mặt bằng, mã từng căn','Vinhomes Marina','Vinhomes Cầu Rào 2'),
'/du-an/vinhomes-skylake/':('Vinhomes Skylake Phạm Hùng – Căn hộ chuyển nhượng, sa bàn 3D, mã từng căn','Vinhomes Skylake','Vinhomes Skylake Phạm Hùng'),
'/du-an/vinhomes-golden-river/':('Vinhomes Golden River Ba Son – Sa bàn 3D, mặt bằng, mã từng căn','Vinhomes Golden River','Vinhomes Ba Son'),
'/du-an/Vinhomes-Wonder-City-Dan-Phuong/':('Vinhomes Wonder City Đan Phượng – Bảng giá, quỹ căn, mặt bằng','Vinhomes Đan Phượng','Vin Đan Phượng'),
'/du-an/Vinhomes-Global-Gate-Co-Loa/':('Vinhomes Global Gate Cổ Loa – Bảng giá, quỹ căn, mặt bằng','Vinhomes Cổ Loa','Vin Cổ Loa Đông Anh'),
'/du-an/Vinhomes-Green-Paradise-Can-Gio/':('Vinhomes Green Paradise Cần Giờ – Bảng giá, quỹ căn, mặt bằng','Vinhomes Cần Giờ','Green Paradise'),
'/du-an/Vinhomes-King-Park/':('Vinhomes King Park Bắc Ninh – Mặt bằng, sa bàn 3D, quỹ căn','Vinhomes King Park','Vinhomes Kinh Bắc'),
'/du-an/Alluvia-City/':('Alluvia City Văn Giang – Sa bàn 3D phân khu Onsen, mã từng căn','Alluvia City','Alluvia Onsen'),
'/du-an/Alumi/':('Alumi Alluvia City – Sa bàn 3D, bảng hàng căn hộ, mặt bằng tầng','Alumi Alluvia City','Căn hộ Alumi Văn Giang'),
'/du-an/Vinhomes-Hai-Van-Bay/':('Vinhomes Hải Vân Bay Đà Nẵng – Bảng giá, quỹ căn, sa bàn mặt bằng','Vinhomes Hải Vân Bay','Hải Vân Bay'),
'/du-an/Vinhomes-Pearl-Bay/':('Vinhomes Pearl Bay Nha Trang – Sa bàn vệ tinh, mặt bằng, mã từng căn','Vinhomes Pearl Bay','Vinhomes Nha Trang'),
'/du-an/Vinhomes-Global-Gate-Ha-Long/':('Vinhomes Global Gate Hạ Long (Hạ Long Xanh) – Bảng giá, quỹ căn','Hạ Long Xanh','Vinhomes Hạ Long'),
'/du-an/Vinhomes-Royal-Island-Vu-Yen/':('Vinhomes Royal Island Vũ Yên Hải Phòng – Sa bàn vệ tinh, giá 12 phân khu, mặt bằng','Vinhomes Royal Island','Vinhomes Vũ Yên'),
'/du-an/The-Fullton-Regal/':('The Fullton Regal Ocean Park 3 – Bảng giá, quỹ căn, mặt bằng','The Fullton Regal','CapitaLand Ocean Park 3'),
'/du-an/Elegant-Park-Thach-Ban/':('Elegant Park Thạch Bàn (MIK) – Bảng giá, quỹ căn nhà phố, shophouse','Elegant Park Thạch Bàn','MIK Long Biên'),
'/du-an/The-Windsor-Collection/':('The Windsor Collection Ciputra – Bảng giá, quỹ căn biệt thự','The Windsor Collection','Ciputra Hà Nội'),
'/du-an/The-Parkland/':('The Parkland Imperia Ocean City – Bảng giá, quỹ căn, bảng tầng','The Parkland','Imperia Ocean City'),
'/du-an/Gamuda-Central-Park/':('Gamuda Central Park tháp Brighton – Bảng giá, quỹ căn, mặt bằng','Gamuda Central Park','Gamuda City Yên Sở'),
'/du-an/Maison-Privee/':('Maison Privée Tây Hồ Tây – Bảng giá, quỹ căn, bảng tầng','Maison Privée','Maison Privee'),
'/du-an/Masteri-Sky-Quarter/':('Masteri Sky Quarter Wonder City – Bảng giá, quỹ căn thấp tầng, Sky Tower','Masteri Sky Quarter','Masteri Wonder City Đan Phượng'),
'/du-an/Imperia-The-Cityon/':('The CityOn Imperia Ocean Park 3 – Bảng giá, quỹ căn, bảng tầng','The CityOn','Imperia CityOn'),
}
# Mô tả riêng cho trang chưa có mã từng căn / quỹ căn (ghi đè câu mô tả chung)
MOTA={
'/du-an/vinhomes-marina/':'Vinhomes Marina (Cầu Rào 2, Hải Phòng) – sa bàn 1.153 căn trên ảnh vệ tinh: mã, loại hình, hướng từng căn San Hô, Hải Âu, Ngọc Trai, Sao Biển; mặt bằng, tiện ích, giá rao tham khảo. Hotline 0914.669.669.',
'/du-an/Vinhomes-Royal-Island-Vu-Yen/':'Vinhomes Royal Island (đảo Vũ Yên, Hải Phòng) – sa bàn 12 phân khu trên ảnh vệ tinh, từng dãy nhà theo loại hình, số căn, diện tích đất, giá tham khảo và tiến độ bàn giao. Hotline 0914.669.669.',
}
OLD={'/du-an/Ocean-City/','/du-an/Ocean-Park-2/','/du-an/Ocean-Park-3/','/du-an/Imperia-The-Parkland/'}

def strip_seo(h):
    h=re.sub(r'\n?<!-- SEO -->.*?<!-- /SEO -->','',h,flags=re.S)
    return h

def head_block(url,title,desc,img,ld,robots=None):
    e=lambda s:html.escape(s,quote=True)
    b=['<!-- SEO -->',f'<link rel="canonical" href="{B}{url}">',
       f'<meta property="og:type" content="website"><meta property="og:site_name" content="Ngô Hiếu – ngohieu.com"><meta property="og:locale" content="vi_VN">',
       f'<meta property="og:url" content="{B}{url}"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">',
       f'<meta property="og:image" content="{B}{img}"><meta name="twitter:card" content="summary_large_image">']
    if robots: b.append(f'<meta name="robots" content="{robots}">')
    for x in ld: b.append('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False)+'</script>')
    b.append('<!-- /SEO -->'); return '\n'.join(b)

def set_tag(h,title,desc):
    h=re.sub(r'<title>.*?</title>',lambda m:'<title>'+html.escape(title,quote=False)+'</title>',h,1,flags=re.S)
    h=re.sub(r'<meta property="og:title"[^>]*>','',h); h=re.sub(r'<meta property="og:image"[^>]*>','',h)
    d='<meta name="description" content="'+html.escape(desc,quote=True)+'">'
    if re.search(r'<meta name="description"[^>]*>',h): h=re.sub(r'<meta name="description"[^>]*>',lambda m:d,h,1)
    else: h=h.replace('</title>','</title>\n'+d,1)
    return h

def crumbs(items): return {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":B+u} for i,(n,u) in enumerate(items)]}
ORG={"@context":"https://schema.org","@type":"RealEstateAgent","@id":B+"/#ngohieu","name":"Ngô Hiếu – Có “hiếu” với nhà","url":B+"/","image":B+"/assets/hero.jpg","telephone":"+84914669669","areaServed":["Hà Nội","Hưng Yên","Bắc Ninh","Quảng Ninh","Đà Nẵng","TP. Hồ Chí Minh"],"description":"Quỹ căn, bảng giá và sa bàn 3D các dự án Vinhomes, Masterise, MIK, CapitaLand, Gamuda."}

SR='<h1 class="sr-seo" style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0">'
done=[]
for url,(title,k1,k2) in T.items():
    f=R+url+'index.html'; h=strip_seo(open(f,encoding='utf-8').read()); p=P.get(url,{})
    name=p.get('name',k1); area=p.get('area',''); dev=p.get('dev','')
    note=re.sub(r'\s*·\s*',', ',p.get('note','')).strip(', ')
    desc=f"{k1} ({area}) – sa bàn tương tác, mã từng căn, bảng giá và quỹ căn đại lý cập nhật liên tục. {note[:110].rsplit(' ',1)[0] if len(note)>110 else note}. Hotline {HOT}."
    desc=re.sub(r'\s+',' ',desc)
    desc=MOTA.get(url,desc)
    img=p.get('img') or '/assets/hero.jpg'
    place={"@context":"https://schema.org","@type":"Place","name":name,"alternateName":[k1,k2],"description":desc,"image":B+img,"url":B+url,
           "address":{"@type":"PostalAddress","addressLocality":area,"addressCountry":"VN"}}
    if dev: place["containedInPlace"]={"@type":"Place","name":area}
    ld=[place,crumbs([('Trang chủ','/'),('Dự án','/du-an/'),(name,url)])]
    h=set_tag(h,title,desc)
    h=h.replace('</head>',head_block(url,title,desc,img,ld)+'\n</head>',1)
    if not re.search(r'<h1[\s>]',h):
        h=re.sub(r'(<body[^>]*>)',lambda m:m.group(1)+'\n<!-- SEO -->'+SR+html.escape(f'Sa bàn, bảng giá & quỹ căn {name} – {area}',quote=False)+'</h1><!-- /SEO -->',h,1)
    open(f,'w',encoding='utf-8').write(h); done.append((url,img,P.get(url,{})))

# Trang cũ chuyển hướng: không cho Google index
for url in OLD:
    f=R+url+'index.html'; h=strip_seo(open(f,encoding='utf-8').read())
    if 'location.replace' in h or 'http-equiv="refresh"' in h:
        h=h.replace('</head>','<!-- SEO --><meta name="robots" content="noindex,follow"><!-- /SEO -->\n</head>',1)
    open(f,'w',encoding='utf-8').write(h)

# Trang quản trị
f=R+'/quan-tri/index.html'; h=strip_seo(open(f,encoding='utf-8').read())
h=h.replace('</head>','<!-- SEO --><meta name="robots" content="noindex,nofollow"><!-- /SEO -->\n</head>',1); open(f,'w',encoding='utf-8').write(h)

# Trang chủ, danh sách dự án, tìm căn rẻ, chính sách
PAGES={'/':('Ngô Hiếu – Bảng giá, quỹ căn & sa bàn 3D dự án Vinhomes, MIK, Masterise','Bảng giá, quỹ căn và sa bàn 3D các dự án Vinhomes Ocean Park 2, Ocean Park 3, Cổ Loa, Cần Giờ, King Park, Hải Vân Bay, The Fullton Regal, Maison Privée… Quỹ căn đại lý cập nhật liên tục. Hotline 0914.669.669.',[ORG,{"@context":"https://schema.org","@type":"WebSite","name":"ngohieu.com","url":B+"/","inLanguage":"vi"}]),
 '/du-an/':('Danh sách dự án Vinhomes, MIK, Masterise – Bảng giá, quỹ căn, sa bàn','Danh sách dự án Vinhomes, Masterise, MIK, CapitaLand, Gamuda kèm sa bàn tương tác, bảng giá và quỹ căn đại lý cập nhật liên tục. Hotline 0914.669.669.',[crumbs([('Trang chủ','/'),('Dự án','/du-an/')])]),
 '/tim-can-re/':('Tìm căn giá rẻ Vinhomes, Ocean Park, Cổ Loa – Trợ lý tìm căn rẻ','Tìm căn giá tốt nhất trong quỹ căn đại lý và tin chào bán trên hội nhóm Facebook, Zalo, TikTok: Vinhomes Ocean Park 2, 3, Cổ Loa, Cần Giờ, Hạ Long Xanh…',[crumbs([('Trang chủ','/'),('Tìm căn rẻ','/tim-can-re/')])]),
 '/chinh-sach-bao-mat/':('Chính sách bảo mật – ngohieu.com','Chính sách bảo mật thông tin khách hàng của ngohieu.com.',[])}
for url,(title,desc,ld) in PAGES.items():
    f=R+url+'index.html'; h=strip_seo(open(f,encoding='utf-8').read())
    h=set_tag(h,title,desc); h=h.replace('</head>',head_block(url,title,desc,'/assets/hero.jpg',ld)+'\n</head>',1)
    open(f,'w',encoding='utf-8').write(h)

# Khối nội dung chữ có liên kết (Google đọc được ngay, không cần chạy JS)
def block(full):
    items=[]
    for url,img,p in done:
        name=p.get('name') or T[url][1]; area=p.get('area',''); dev=p.get('dev',''); note=p.get('note','')
        t=T[url][0].split(' – ')[1]
        if full:
            items.append(f'<article><h3><a href="{url}">{html.escape(name)}</a></h3><p><b>{html.escape(t)}</b> · {html.escape(area)}{" · CĐT "+html.escape(dev) if dev else ""}.</p><p>{html.escape(note)}</p></article>')
        else:
            items.append(f'<a href="{url}">Bảng giá {html.escape(T[url][1])}</a>')
    return items
css='<style>.seo-ds{padding:28px 0 40px;border-top:1px solid var(--line,#e3e5e8)}.seo-ds h2{font-size:22px;margin:0 0 14px}.seo-ds .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}.seo-ds article{border:1px solid var(--line,#e3e5e8);border-radius:14px;padding:14px}.seo-ds h3{font-size:16px;margin:0 0 6px}.seo-ds h3 a{color:inherit}.seo-ds p{margin:0 0 4px;font-size:14px;color:var(--mut,#6b7077)}.seo-lk{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;margin-top:10px}.seo-lk a{color:inherit;opacity:.8}</style>'
f=R+'/du-an/index.html'; h=strip_seo(open(f,encoding='utf-8').read())
h=h.replace('</main>','<!-- SEO -->'+css+'<section class="seo-ds"><h2>Sa bàn, bảng giá & quỹ căn từng dự án</h2><div class="g">'+''.join(block(1))+'</div></section><!-- /SEO -->\n</main>',1)
open(f,'w',encoding='utf-8').write(h)
f=R+'/index.html'; h=strip_seo(open(f,encoding='utf-8').read())
h=re.sub(r'(</div></footer>)',lambda m:'<!-- SEO -->'+css+'<nav class="wrap seo-lk" aria-label="Dự án">'+''.join(block(0))+'</nav><!-- /SEO -->'+m.group(1),h,1)
open(f,'w',encoding='utf-8').write(h)

# robots.txt + sitemap.xml
open('robots.txt','w').write(f"User-agent: *\nAllow: /\nDisallow: /quan-tri/\n\nSitemap: {B}/sitemap.xml\n")
today=datetime.date.today().isoformat()
urls=[('/','1.0','daily'),('/du-an/','0.9','daily'),('/tim-can-re/','0.7','daily')]+[(u,'0.9','daily') for u in T]+[('/chinh-sach-bao-mat/','0.2','yearly')]
sm='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
for u,pr,cf in urls:
    img=P.get(u,{}).get('img')
    sm+=f'<url><loc>{B}{u}</loc><lastmod>{today}</lastmod><changefreq>{cf}</changefreq><priority>{pr}</priority>'+(f'<image:image><image:loc>{B}{img}</image:loc></image:image>' if img else '')+'</url>\n'
open('sitemap.xml','w').write(sm+'</urlset>\n')
print(len(done),'trang dự án', [u for u in T if u not in P])
