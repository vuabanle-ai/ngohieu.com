#!/usr/bin/env python3
"""Quỹ căn Lumière Orient Pearl (Ocean Park 1) tự cập nhật từ bảng hàng TỔNG DỰ ÁN của đại lý (GitHub Actions, 5 phút/lần).

Nguồn khai ở tools/nguon-lop.json (các link ở tab LOP của sheet CHECK ĐL HUONG đã rà 01/01/2027; link cũ, link bị khoá, tab ẩn ghi lý do ở mục `bo`).
Bảng đọc qua trang xem bằng link của Google Sheets (…/htmlview), chỉ thấy tab và dòng KHÔNG ẩn: tab ẩn, dòng ẩn thì bỏ, không tìm đường khác.
Kiểu bảng: mỗi tòa một tab (L31-1 = Palma 1, L31M-1 = Palma 2), bảng tầng × căn, nhiều nhóm tầng, mỗi nhóm có dòng tiêu đề "TẦNG/CĂN | -01 | -02 …".
  ô nền đỏ, không chữ          -> đã bán (chú thích của bảng: "Đã bán")
  ô có số                      -> còn hàng; số là giá CHƯA VAT + KPBT (chú thích của bảng) nên ghi vào `chua_vat`, KHÔNG ghi `gia`
  ô có chữ khác (lock, cọc…)   -> check admin
  ô trắng, không chữ           -> không có trong bảng hàng
Mã, loại căn, diện tích lấy theo `tang` có sẵn trong du-an/Lumiere-Orient-Pearl/quy-hang.json (chép từ bảng hàng trước); mã lạ thì bỏ.
Chốt chặn: đọc được dưới 800 ô căn, hoặc trên 5% mã lạ thì KHÔNG ghi gì (bảng đổi kiểu, phải xem lại).
Căn đã ghi đã bán mà lần này không thấy (dòng bị ẩn) thì giữ nguyên đã bán.
Dùng: python3 tools/auto_sync_orient_pearl.py [thư_mục_html_thử]   (thư mục thử: <id>.html = trang htmlview, <id>-<gid>.html = từng tab)
"""
import datetime, html as H, json, os, re, sys, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Lumiere-Orient-Pearl', 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-lop.json'), encoding='utf-8'))
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'}
DO = {'#ff0000', '#f00', '#ea9999', '#e06666', '#cc0000'}
TAB = re.compile(r'items\.push\(\{name: "((?:[^"\\]|\\.)*)", pageUrl: "((?:[^"\\]|\\.)*)", gid: "(\d+)"')
CSS = re.compile(r'\.ritz \.waffle \.(s\d+)\{([^}]*)\}')
TR = re.compile(r'<tr[^>]*>(.*?)</tr>', re.S)
TD = re.compile(r'<td([^>]*)>(.*?)</td>', re.S)


def tai(url, thu=None, ten=None):
    if thu:
        p = os.path.join(thu, ten)
        return open(p, encoding='utf-8').read() if os.path.exists(p) else None
    try:
        return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode('utf-8', 'ignore')
    except Exception as e:
        print('  lỗi tải', url.split('/d/')[-1][:50], e, file=sys.stderr); return None


def doc_tab(t):
    """-> các dòng, mỗi ô (chữ, màu nền)"""
    nen = {}
    for m in CSS.finditer(t):
        b = re.search(r'background-color:([^;]+)', m.group(2))
        nen[m.group(1)] = (b.group(1).strip().lower() if b else '')
    rows = []
    for tr in TR.finditer(t):
        cs = []
        for td in TD.finditer(tr.group(1)):
            c = re.search(r'class="(s\d+)', td.group(1)); sp = re.search(r'colspan="(\d+)"', td.group(1))
            tx = H.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<br\s*/?>', ' ', td.group(2)))).replace('\xa0', ' ').strip()
            cs.append((tx, nen.get(c.group(1), '') if c else ''))
            cs += [('', '')] * (int(sp.group(1)) - 1 if sp else 0)
        rows.append(cs)
    return rows


def so(tx):
    s = re.sub(r'[^\d.,]', '', tx)
    if not s or not re.search(r'\d', s): return None
    if re.fullmatch(r'\d{1,3}([.,]\d{3}){2,}', s): n = float(re.sub(r'[.,]', '', s))
    else:
        try: n = float(s.replace(',', '.'))
        except ValueError: return None
    if n <= 0: return None
    return round(n * 1e9) if n < 1000 else round(n * 1e6) if n < 1e6 else round(n)


def doc_toa(rows, toa, CAN):
    """-> {mã: ('ban',) | ('con', giá chưa VAT) | ('check',)}, số ô căn, số mã lạ"""
    hdr, kq, n, la = None, {}, 0, 0
    for r in rows:
        a = r[0][0] if r else ''
        if a.upper().replace(' ', '') in ('TẦNG/CĂN', 'TANG/CAN'):
            hdr = [c[0] for c in r]; continue
        if not hdr or not re.fullmatch(r'\d\d', a): continue
        for i in range(1, min(len(r), len(hdr))):
            m = re.fullmatch(r'-?(\d\d[A-Z]?)', hdr[i].strip())
            if not m: continue
            ma = f'{toa}-{a}-{m.group(1)}'; tx, bg = r[i]; n += 1
            if ma not in CAN: la += 1; continue
            if bg in DO: kq[ma] = ('ban',)
            elif tx:
                g = so(tx)
                kq[ma] = ('con', g) if g and not re.search(r'[A-Za-zÀ-ỹ]', tx) else ('check',)
    return kq, n, la


def main():
    thu = sys.argv[1] if len(sys.argv) > 1 else None
    prev = json.load(open(OUT, encoding='utf-8'))
    CAN = {}
    for toa, nhom in prev['tang'].items():
        for g in nhom:
            for f in g['t']:
                for c in g['c']:
                    if c and c[0] != '-': CAN[f'{toa}-{f:02d}-{c[0]}'] = {'loai': c[1], 'dt': c[2], 'tang': f}
    tat, tong, la, ok = {}, 0, 0, 0
    for n in CFG['nguon']:
        if n.get('bo'): continue
        fid = n['id']
        t = tai(f'https://docs.google.com/spreadsheets/d/{fid}/htmlview', thu, fid + '.html')
        if not t: print('BỎ QUA', n['ten'], '(không tải được)', file=sys.stderr); continue
        tabs = {H.unescape(m.group(1)).strip(): m.group(3) for m in TAB.finditer(t)}
        co = 0
        for ten, toa in n['tabs'].items():
            if ten not in tabs: print('  ', n['ten'], '| không thấy tab', ten, '(ẩn hoặc đổi tên)', file=sys.stderr); continue
            s = tai(f'https://docs.google.com/spreadsheets/d/{fid}/htmlview/sheet?headers=false&gid={tabs[ten]}', thu, f'{fid}-{tabs[ten]}.html')
            if not s: continue
            kq, k, l = doc_toa(doc_tab(s), toa, CAN); tong += k; la += l; co += 1
            print(f"  {n['ten']} | {ten}: {k} ô căn, {sum(v[0] == 'ban' for v in kq.values())} đã bán, {sum(v[0] == 'con' for v in kq.values())} có giá, {sum(v[0] == 'check' for v in kq.values())} check, {l} mã lạ", file=sys.stderr)
            for ma, v in kq.items():
                tat.setdefault(ma, []).append(v)
        ok += co > 0
    if tong < 800 or la > tong * .05:
        print(f'KHÔNG GHI: đọc được {tong} ô căn, {la} mã lạ, {ok} nguồn (bảng đổi kiểu hoặc không tải được)'); return
    avail, check, sold = {}, {}, {}
    for ma, vs in tat.items():
        con = [v for v in vs if v[0] == 'con']; ck = [v for v in vs if v[0] == 'check']
        if con: avail[ma] = {**CAN[ma], 'chua_vat': min(v[1] for v in con), 'ghi': 'Giá chưa VAT, KPBT theo bảng hàng'}
        elif ck: check[ma] = {**CAN[ma]}
        else: sold[ma] = {**CAN[ma]}
    for ma, v in (prev.get('sold') or {}).items():      # đã bán từ trước, nay không thấy (dòng ẩn): giữ
        if ma not in avail and ma not in check and ma in CAN: sold.setdefault(ma, v)
    new = {k: dict(sorted(v.items())) for k, v in (('available', avail), ('check', check), ('sold', sold))}
    doi = any(prev.get(k) != new[k] for k in new)
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    out = {'updated': now.strftime('%d/%m/%Y') if doi or not prev.get('updated') else prev['updated'],
           'nguon': 'Bảng hàng tổng dự án của đại lý (tab LOP, sheet CHECK ĐL HUONG)', 'tang': prev['tang'], **new}
    if doi or out != prev:
        json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(('THAY ĐỔI' if doi else 'KHÔNG ĐỔI'), f'còn {len(avail)} · check {len(check)} · đã bán {len(sold)} / {len(CAN)} căn · đọc {tong} ô căn từ {ok} nguồn')


if __name__ == '__main__':
    main()
