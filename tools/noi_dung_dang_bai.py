"""Mục "Nội dung đăng bài" cho sales (anh Hiếu yêu cầu 30/12/2026). Chạy: python3 tools/noi_dung_dang_bai.py  (tools/seo.py tự gọi chay())
Dữ liệu: noi-dung-dang-bai/bai.json, bài mới nhất để trên cùng. Mỗi bài:
  id        năm-tháng-ngày-<tên>, cũng là tên ảnh        da    id dự án trong assets/projects.js
  loai      chinh-sach | du-an-moi | tien-do | bao-chi     ngay  ngày đưa lên;  han  ngày cuối còn dùng được (có thì qua ngày đó bài tự ẩn)
  tieu_de   dòng to trên ảnh (dưới 60 ký tự)               so    2 hoặc 4 ô [số, chú thích ngắn] trên ảnh (3 ô cũng được)
  bai       lời đăng, KHÔNG ghi số điện thoại, tên đại lý   the   hashtag không dấu;  nguon {ten, url}
  anh       ảnh nền trong kho;  tam  0..1 vị trí ngang giữ lại khi cắt;  vua  true = giữ trọn ảnh trên nền trắng (sơ đồ)
Ảnh 1080x1350 vẽ bằng Pillow vào noi-dung-dang-bai/anh/<id>.jpg; đã có thì không vẽ lại (thêm --ve để vẽ lại hết, hoặc --ve <id>)."""
import json, os, sys, re, html, datetime, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = os.path.join(R, 'noi-dung-dang-bai')
LOAI = {'chinh-sach': 'Chính sách mới', 'du-an-moi': 'Dự án mới', 'tien-do': 'Tiến độ', 'bao-chi': 'Báo chí'}
W, H, PH, CH = 1080, 1350, 640, 112      # rộng, cao, phần ảnh, dải chân (trang web viết tên + số điện thoại của sales vào dải này)
DO, THAN, XAM = (227, 27, 35), (36, 39, 43), (102, 108, 115)
E = lambda s: html.escape(str(s), quote=True)

def du_an():
    s = open(os.path.join(R, 'assets/projects.js'), encoding='utf-8').read(); P = {}
    for m in re.finditer(r"\{id:'([^']*)'[^\n]*?name:'([^']*)'[^\n]*", s):
        g = re.search(r"\bsaban:'([^']*)'", m[0]); P[m[1]] = {'ten': m[2], 'url': g[1] if g else '/du-an/'}
    return P

def doc_bai():
    B, P = json.load(open(os.path.join(G, 'bai.json'), encoding='utf-8')), du_an(); thay = set()
    for b in B:
        loi = [k for k in ('id', 'da', 'loai', 'ngay', 'tieu_de', 'so', 'bai', 'the', 'nguon', 'anh') if not b.get(k)]
        if b['id'] in thay: loi.append('trùng id')
        if b['da'] not in P: loi.append('không có dự án ' + b['da'])
        if b['loai'] not in LOAI: loi.append('loai sai')
        if re.search(r'0\d{2,3}[ .]?\d{3}[ .]?\d{3}', b['bai'] + b['tieu_de']): loi.append('có số điện thoại')
        if not re.match(r'https://', b['nguon'].get('url', '')): loi.append('nguồn thiếu link')
        if loi: raise SystemExit(f"✗ {b.get('id')}: {', '.join(loi)}")
        thay.add(b['id'])
    return B, P

def ve(b, ten, kho=None, nhan=None, chan='Thông tin tham khảo, chính thức theo chủ đầu tư'):
    """kho: thư mục lưu ảnh; nhan: chữ trên dải đỏ; chan: dòng chân ảnh. tools/tin_tuc_du_an.py dùng chung hàm này."""
    kho = kho or os.path.join(G, 'anh')
    from PIL import Image, ImageDraw, ImageFont, ImageOps
    FT = '/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf'
    if not os.path.exists(FT): raise SystemExit('Thiếu phông Montserrat, không vẽ ảnh bằng phông khác: ' + FT)
    def F(c, w):
        f = ImageFont.truetype(FT, c); f.set_variation_by_axes([w]); return f
    im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
    a = ImageOps.exif_transpose(Image.open(os.path.join(R, b['anh']))).convert('RGB')
    if b.get('cat'): a = a.crop([int(v * s) for v, s in zip(b['cat'], a.size * 2)])      # cat: [trái, trên, phải, dưới] theo tỉ lệ 0..1
    if b.get('vua'):
        a = ImageOps.contain(a, (W - 40, PH - 110)); im.paste(a, ((W - a.width) // 2, 90 + (PH - 90 - a.height) // 2))
    else: im.paste(ImageOps.fit(a, (W, PH), Image.LANCZOS, centering=(b.get('tam', .5), .5)), (0, 0))
    # nhãn loại nội dung
    f = F(30, 800); t = (nhan or LOAI[b['loai']]).upper(); d.rectangle((0, 40, 56 + d.textlength(t, f) + 32, 104), DO); d.text((56, 72), t, 'white', f, anchor='lm')
    def dong(t, f, r):
        o, c = [], ''
        for w in t.split():
            if c and d.textlength(c + ' ' + w, f) > r: o.append(c); c = w
            else: c = (c + ' ' + w).strip()
        return o + [c]
    y = PH + 34; f = F(30, 700); n = ten
    while d.textlength(n, f) > W - 112: n = n.rsplit(' ', 1)[0]
    d.text((56, y), n, DO, f); y += 50
    for c in (58, 54, 50, 46, 42):
        f = F(c, 800); L = dong(b['tieu_de'], f, W - 112)
        if len(L) <= 2: break
    if len(L) == 2:      # chia hai dòng cho cân, không để rớt một chữ
        w = b['tieu_de'].split()
        L = min(([' '.join(w[:i]), ' '.join(w[i:])] for i in range(1, len(w))), key=lambda x: max(d.textlength(x[0], f), d.textlength(x[1], f)))
    for l in L: d.text((56, y), l, THAN, f); y += int(c * 1.2)
    # các ô số liệu: 2 cột, 3 ô thì một hàng 3 cột
    S = b['so'][:4]; cot = 3 if len(S) == 3 else 2; hang = -(-len(S) // cot); y0 = y + 26; day = H - CH - 22
    cao = (day - y0) // hang; r = (W - 112 - 40 * (cot - 1)) // cot
    fs = next(F(c, 800) for c in (60, 54, 48, 42, 36, 32) if all(d.textlength(s, F(c, 800)) <= r for s, _ in S))
    for i, (s, chu) in enumerate(S):
        x, yy = 56 + (i % cot) * (r + 40), y0 + (i // cot) * cao
        d.line((x, yy, x + r, yy), (222, 225, 229), 3); d.text((x, yy + 14), s, DO, fs)
        f = F(25, 500)
        for k, l in enumerate(dong(chu, f, r)[:3]): d.text((x, yy + 20 + fs.size * 1.22 + k * 32), l, XAM, f)
    d.rectangle((0, H - CH, W, H), THAN)
    ng = '/'.join(reversed(b['ngay'].split('-')))
    d.text((56, H - CH / 2), chan, 'white', F(25, 600), anchor='lm')
    d.text((W - 56, H - CH / 2), ng, (190, 195, 201), F(25, 600), anchor='rm')
    os.makedirs(kho, exist_ok=True)
    im.save(os.path.join(kho, b['id'] + '.jpg'), quality=88, optimize=True, progressive=True)
    im.resize((540, 675), Image.LANCZOS).save(os.path.join(kho, b['id'] + '-nho.webp'), quality=82)
    print('vẽ', b['id'])

def the(b, P, day=False, nhanh=False):
    """Một thẻ bài. day = đủ lời đăng và nút (trang riêng); không thì thẻ gọn cho trang chủ."""
    p = P[b['da']]; ng = '/'.join(reversed(b['ngay'].split('-'))); han = b.get('han')
    anh = f'<img src="/noi-dung-dang-bai/anh/{b["id"]}-nho.webp" width="540" height="675" alt="{E(p["ten"])}: {E(b["tieu_de"])}"{"" if nhanh else " loading=lazy"}>'
    dau = f'<span class="nd-l {b["loai"]}">{LOAI[b["loai"]]}</span> <span class="nd-n">{ng}</span>' + (f' <span class="nd-h">Dùng đến {"/".join(reversed(han.split("-")))}</span>' if han else '')
    dl = f' data-han="{han}"' if han else ''
    if not day:
        return f'<a class="nd-t" href="/noi-dung-dang-bai/#{b["id"]}"{dl}>{anh}<span class="nd-b"><span>{dau}</span><b>{E(p["ten"])}</b><span class="nd-d">{E(b["tieu_de"])}</span><span class="nd-go">Lấy bài và ảnh ›</span></span></a>'
    loi = E(b['bai']); the_ = ' '.join('#' + t for t in b['the'])
    return (f'<article class="nd-bai" id="{b["id"]}" data-da="{b["da"]}" data-loai="{b["loai"]}"{dl}><div class="nd-anh">{anh}</div><div class="nd-c"><p class="nd-m">{dau}</p>'
            f'<h2><a href="{p["url"]}">{E(p["ten"])}</a></h2><h3>{E(b["tieu_de"])}</h3><div class="nd-loi"><div class="nd-chu">{loi}</div><div class="nd-lh"></div><div class="nd-tag">{E(the_)}</div></div>'
            f'<div class="nd-nut"><button type="button" class="btn red" data-v="copy">Copy bài</button><button type="button" class="btn dark" data-v="anh">Lưu ảnh</button><button type="button" class="btn line" data-v="nguon" data-u="{E(b["nguon"]["url"])}">Copy link nguồn</button></div>'
            f'<p class="nd-ng">Nguồn: <a href="{E(b["nguon"]["url"])}" target="_blank" rel="noopener">{E(b["nguon"]["ten"])}</a></p></div></article>')

def thay(tep, moc, moi):
    p = os.path.join(R, tep); h = open(p, encoding='utf-8').read(); a, z = f'<!-- {moc} -->', f'<!-- /{moc} -->'
    if a not in h: raise SystemExit(f'{tep} thiếu mốc {a}')
    k = h[:h.index(a) + len(a)] + moi + h[h.index(z):]
    if k != h: open(p, 'w', encoding='utf-8').write(k)

def con_han(B):
    nay = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).date().isoformat()
    return [b for b in B if b.get('han', '9999') >= nay]

def chay(ve_lai=()):
    B, P = doc_bai()
    for b in B:
        f = os.path.join(G, 'anh', b['id'])
        if b['id'] in ve_lai or '*' in ve_lai or not os.path.exists(f + '.jpg'):
            try: import PIL
            except ImportError: raise SystemExit('Chưa có ảnh ' + b['id'] + ', cần chạy ở máy có Pillow')
            ve(b, P[b['da']]['ten'])
    C = con_han(B); da = []
    for b in C:
        if b['da'] not in da: da.append(b['da'])
    chon = ''.join(f'<option value="{d}">{E(P[d]["ten"])}</option>' for d in sorted(da, key=lambda d: P[d]['ten']))
    thay('noi-dung-dang-bai/index.html', 'ND-CHON', chon)
    thay('noi-dung-dang-bai/index.html', 'ND-BAI', '\n'.join(the(b, P, True, i < 2) for i, b in enumerate(C)))
    thay('index.html', 'ND-BAI', ''.join(the(b, P) for b in C[:4]))
    print(len(C), 'bài đăng cho sales đang dùng được /', len(B))
    return {P[d]['url']: d for d in da}

if __name__ == '__main__':
    x = sys.argv[1:]; chay(x[1:] or ['*'] if x[:1] == ['--ve'] else ())
