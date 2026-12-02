#!/usr/bin/env python3
"""Cập nhật quỹ căn sa bàn Imperia Ocean City – The ParkLand (chạy trên GitHub Actions mỗi 5 phút).

Nguồn: sheet "JH - BẢNG HÀNG THE PARKLAND" (công khai), mỗi tòa một tab dạng bảng tầng × căn:
  dòng "TẦNG/CĂN" = số căn (01, 02, 05A...), "DT tim", "DT TT", "Hướng BC", "Loại căn", "View";
  mỗi dòng tầng (02 … 35, 12A, 15A): ô có giá (triệu, gồm VAT chưa KPBT) = còn hàng, ô trống = đã bán / khóa.
  Giá ghi dạng *4217* hoặc ô tô xanh lá = quỹ độc quyền.
Đọc qua trang htmlview của Google Sheets (giữ nguyên chữ "12A" và màu ô), không cần thư viện ngoài.
Ghi du-an/The-Parkland/quy-hang.json:
  toa: {P1: {cot:[{c,tim,tt,h,l,v}], tang:[...], o:[[giá triệu | 0 hết | -giá nếu độc quyền]]}}
  available: {mã: {loai, dt, gia(đ), dq?}}, sold: {mã: {}}  (để tools/bien_dong.py báo căn mới / đã bán)
Dùng:  python3 tools/auto_sync_parkland.py [thư_mục_html_thử]
"""
import html as H, json, os, re, sys, datetime, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'The-Parkland', 'quy-hang.json')
SHEET = '1-S0b8jdNj-v4xPEPEk8bh8sZi3sUxdV5Mto10_1obVM'
TABS = {'P1': 445445934, 'P2': 814004708, 'P3': 263378945, 'P5': 1069629230,
        'P6': 1978268119, 'P8': 1231632361, 'M1': 399488666, 'M3': 1389856121}
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
VER = 1
TANG = re.compile(r'^\d{1,2}[A-Z]?$')


def tai(toa, thu_muc=None):
    if thu_muc:
        return open(os.path.join(thu_muc, toa + '.html'), encoding='utf-8').read()
    u = f'https://docs.google.com/spreadsheets/d/{SHEET}/htmlview/sheet?headers=false&gid={TABS[toa]}'
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read().decode('utf-8')


def bang(t):
    """HTML htmlview -> danh sách dòng, mỗi ô (chữ, màu nền); ô gộp được nhân ra theo colspan / rowspan."""
    css = '\n'.join(re.findall(r'<style[^>]*>([\s\S]*?)</style>', t))
    nen = {}
    for k, v in re.findall(r'\.ritz \.waffle \.(s\d+)\{([^}]*)\}', css):
        m = re.search(r'background-color:([^;]+)', v)
        nen[k] = m.group(1).strip().lower() if m else ''
    i, j = t.find('<tbody>'), t.find('</tbody>')
    rows, treo = [], {}                         # treo: cột -> [số dòng còn bị ô gộp dọc chiếm, màu]
    for tr in t[i:j].split('<tr')[1:]:
        cells, col = [], 0
        def lap():
            nonlocal col
            while col in treo:                  # ô gộp dọc (rowspan) từ dòng trên chiếm chỗ
                cells.append(('', treo[col][1])); treo[col][0] -= 1
                if treo[col][0] <= 0: del treo[col]
                col += 1
        for attr, inner in re.findall(r'<td([^>]*)>([\s\S]*?)</td>', tr):
            lap()
            cls = re.search(r'class="([^" ]+)', attr)
            cs = re.search(r'colspan="(\d+)"', attr)
            rs = re.search(r'rowspan="(\d+)"', attr)
            txt = H.unescape(re.sub(r'<[^>]+>', '', inner)).strip()
            bg = nen.get(cls.group(1), '') if cls else ''
            n = int(cs.group(1)) if cs else 1
            for k in range(n):
                cells.append((txt if k == 0 else '', bg))
                if rs and int(rs.group(1)) > 1: treo[col] = [int(rs.group(1)) - 1, bg]
                col += 1
        lap()
        rows.append(cells)
    return rows


def loai(s):
    s = re.sub(r'\s+', '', s.upper()).replace('BR', 'PN')
    if s.startswith('ST'): return 'Studio'
    return s


def huong(s):
    return s.upper().replace('_', '-').replace('DN', 'ĐN').replace('DB', 'ĐB')


def so(s):
    try: return float(str(s).replace(',', '.'))
    except Exception: return None


def doc_toa(toa, t):
    rows = bang(t)
    def tim(nhan):
        for r in rows:
            if r and r[0][0].upper().startswith(nhan): return r
    hdr = tim('TẦNG/CĂN')
    if not hdr: raise ValueError(f'{toa}: không thấy dòng TẦNG/CĂN')
    idx = [i for i in range(1, len(hdr)) if hdr[i][0] and 'TẦNG' not in hdr[i][0].upper()]
    def dong(nhan):
        r = tim(nhan)
        return [r[i][0] if r and i < len(r) else '' for i in idx]
    vr, view, last = tim('VIEW'), [], ''
    for i in idx:
        if vr and i < len(vr) and vr[i][0]: last = vr[i][0]
        view.append(last)
    cot = [{'c': hdr[i][0], 'tim': so(a), 'tt': so(b), 'h': huong(h), 'l': loai(l), 'v': v}
           for i, a, b, h, l, v in zip(idx, dong('DT TIM'), dong('DT TT'), dong('HƯỚNG'), dong('LOẠI'), view)]
    tang, o = [], []
    for r in rows:
        f = r[0][0] if r else ''
        if not TANG.match(f): continue
        hang = []
        for i in idx:
            v, bg = r[i] if i < len(r) else ('', '')
            dq = '*' in v or bg in ('#00ff00',)
            n = re.sub(r'[^\d]', '', v)
            g = int(n) if n else 0
            if g and g < 100: g = 0          # ô ghi chú lạ
            hang.append(-g if (g and dq) else g)
        tang.append(f); o.append(hang)
    return {'cot': cot, 'tang': tang, 'o': o}


def main():
    thu = sys.argv[1] if len(sys.argv) > 1 else None
    toa = {k: doc_toa(k, tai(k, thu)) for k in TABS}
    av, sold = {}, {}
    for k, d in toa.items():
        for f, hang in zip(d['tang'], d['o']):
            for c, g in zip(d['cot'], hang):
                ma = f'{k}.{f}{c["c"]}'
                if g:
                    av[ma] = {'loai': c['l'], 'dt': c['tt'], 'gia': abs(g) * 1_000_000, **({'dq': 1} if g < 0 else {})}
                else:
                    sold[ma] = {}
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    out = {'ver': VER, 'updated': now.strftime('%H:%M %d/%m/%Y'),
           'nguon': 'Bảng hàng The ParkLand – giá gồm VAT, chưa KPBT', 'toa': toa,
           'available': av, 'check': {}, 'sold': sold}
    old = None
    if os.path.exists(OUT):
        try: old = json.load(open(OUT, encoding='utf-8'))
        except Exception: pass
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    same = old and {k: old.get(k) for k in ('toa', 'available', 'sold')} == {k: out[k] for k in ('toa', 'available', 'sold')}
    print(('KHÔNG ĐỔI' if same else 'THAY ĐỔI') + f': còn {len(av)} căn, hết {len(sold)} căn ·',
          ' · '.join(f'{k} {sum(1 for h in d["o"] for g in h if g)}' for k, d in toa.items()))


if __name__ == '__main__':
    main()
