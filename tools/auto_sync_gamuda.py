#!/usr/bin/env python3
"""Cập nhật quỹ căn Gamuda Central Park (tháp Brighton) từ bảng hàng đại lý, tab "Gamuda Central Park" của CHECK ĐL HUONG.

Chỉ quản các căn của nguồn đọc được bằng link (NGUON dưới đây, mỗi đại lý một số) trong `can` của quy-hang.json; căn nhập tay từ nguồn 1 – 5
và mục `dai` (đại lý chỉ ghi dải tầng) giữ nguyên.
Luật: ô mã nền đỏ hoặc gạch ngang = đã bán; nền vàng = đang giữ chỗ; căn biến mất khỏi bảng = đã bán; link nào lỗi tải thì giữ nguyên căn của link đó.
Căn có ở nhiều bảng: một bảng báo đã bán là đã bán; còn lại lấy bảng có giá.
`available` / `sold` dựng lại từ `can` để tools/bien_dong.py theo dõi và báo Telegram.
Dùng:  python3 tools/auto_sync_gamuda.py [<số nguồn>=tệp.xlsx đã tải ...]
"""
import datetime, io, json, os, re, sys, unicodedata, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'du-an', 'Gamuda-Central-Park')
OUT = os.path.join(DIR, 'quy-hang.json')
NGUON = {6: ('CBRE', '11kJXiNxORSkYnevAOay-yhDQS5WlEvBU'),
         8: ('Trường Thành Land', '1CGmCvSwb-cjb9l9Ydd_GJS_nHomusaSt'),
         9: ('Newway', '1lWzpQUS7e_e2bR9_Ka00d6YO2xmWcileDZYmXlDosBQ'),
         10: ('KBL', '1pL0TbH2h-2rNtQ5TtzHWXkl2aF56AU4ZVhnSzmn5Z6w')}   # tên chỉ dùng cho tin Telegram
SANITY = (60e6, 180e6)          # đơn giá gồm VAT hợp lệ, đ/m²
SO_CAN = {'B1': 9, 'B2': 10, 'B3': 10}


def tai(n):
    tep = dict(a.split('=', 1) for a in sys.argv[1:])
    if tep: return open(tep[str(n)], 'rb').read() if str(n) in tep else None
    ID, loi = NGUON[n][1], []
    for u in (f'https://drive.google.com/uc?export=download&id={ID}', f'https://docs.google.com/spreadsheets/d/{ID}/export?format=xlsx'):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 choduan-sync'}), timeout=60).read()
            if d[:2] == b'PK': return d
            loi.append('không phải xlsx')
        except Exception as e: loi.append(repr(e))
    print(f'⚠ Nguồn {n}: không tải được bảng hàng, giữ nguyên căn của nguồn này: {loi}')


def so(x):
    """Số trong ô, kể cả số gõ dạng chữ kiểu 4,180,102,296 hoặc 38.6."""
    if isinstance(x, (int, float)): return x
    t = str(x or '').strip()
    return float(t.replace(',', '')) if re.fullmatch(r'\d{1,3}(,\d{3})+|\d+(\.\d+)?', t) else None


def kd(s): return ''.join(c for c in unicodedata.normalize('NFD', str(s or '').lower().replace('đ', 'd')) if not unicodedata.combining(c))


def mau(c):
    if c.font and c.font.strike: return 'ban'
    if not c.fill or c.fill.fill_type != 'solid' or c.fill.fgColor.type != 'rgb': return 'con'
    r, g, b = (int(c.fill.fgColor.rgb[-6:][i:i + 2], 16) for i in (0, 2, 4))
    if r > 190 and g < 90 and b < 90: return 'ban'
    if r > 220 and g > 190 and b < 120: return 'giu'
    return 'con'


def dien_tich():
    """Diện tích thông thủy theo mặt bằng CĐT (hằng AREA trong index.html)."""
    return json.loads(re.search(r'const AREA = (\{.*?\});\n', open(os.path.join(DIR, 'index.html'), encoding='utf-8').read())[1])


def kieu_tang(f): return '8' if f <= 12 else '14' if f == 14 else '32' if f in (32, 34) else '15'


def doc(data, n):
    A, out, thay = dien_tich(), {}, False
    for s in openpyxl.load_workbook(io.BytesIO(data), data_only=True):
        if s.sheet_state != 'visible': continue
        cot = None
        for r in s.iter_rows():
            t = {kd(c.value).strip(): c.column - 1 for c in r if c.value is not None}
            if 'ma can' in t:
                cot = {'ma': t['ma can']}; thay = True
                for k, p in (('loai', 'loai can'), ('dt', 'dien tich'), ('ny', 'gia niem yet'), ('dg', 'don gia'), ('sd', 'tien sd'), ('vat', 'thue'), ('gia', 'gia ban'), ('tt', 'trang thai'), ('full', 'gia full')):
                    cot[k] = next((i for h, i in t.items() if h.startswith(p)), None)
                if cot['dt'] is None: cot['dt'] = next((i for h, i in t.items() if h.startswith('dt')), None)
                continue
            if not cot: continue
            m = re.fullmatch(r'(B[123])[-.](\d{2})[-.](\d{2})', str(r[cot['ma']].value or '').strip().upper())
            if not m or s.row_dimensions[r[0].row].hidden: continue
            w, f, c = m[1], int(m[2]), int(m[3])
            if not (7 <= f <= 40 and f not in (13, 33) and 1 <= c <= SO_CAN[w]): print('⚠ mã lạ, bỏ qua', m[0]); continue
            v = lambda k: so(r[cot[k]].value) if cot[k] is not None else None
            ma, dt, gia = f'{w}.{m[2]}{m[3]}', v('dt'), v('gia')
            e = {'tt': mau(r[cot['ma']]), 'nguon': n}
            if cot['tt'] is not None:                # bảng có cột Trạng thái (Newway): theo chữ ở cột đó
                s1 = kd(r[cot['tt']].value)
                e['tt'] = 'ban' if 'da ban' in s1 or 'da coc' in s1 else 'con' if 'san sang' in s1 and e['tt'] == 'con' else 'ban' if e['tt'] == 'ban' else 'giu'
            if gia is None and v('full') and v('ny'):  # giá ghi theo triệu; chỉ lấy khi đúng tỷ lệ gồm VAT của phiếu CĐT (1,09), bỏ giá ước tính nhân 1,12
                trieu = lambda k: v(k) * (1e6 if v(k) < 1e6 else 1)
                if 1.088 <= trieu('full') / trieu('ny') <= 1.094: gia = trieu('full')
            cdt = A[kieu_tang(f)].get(f'{w}-{m[3]}')
            if dt and cdt and abs(dt - cdt[0]) > .15: print(f'⚠ {ma}: bảng hàng {dt} m², CĐT {cdt[0]} m², không lấy giá'); gia = None
            if gia and dt and SANITY[0] < gia / dt < SANITY[1]:
                e.update(gia=round(gia), dt=dt, ghi='Giá gồm VAT', loai=str(r[cot['loai']].value or '').strip())
                e['pt'] = {n: round(v(k) * (1e6 if v(k) < 1e5 else 1)) for n, k in (('Giá niêm yết chưa GTGT', 'ny'), ('Đơn giá chưa GTGT (đ/m²)', 'dg'), ('Tiền SD đất', 'sd'), ('Thuế GTGT', 'vat'), ('Giá bán gồm VAT', 'gia')) if v(k)}
            out[ma] = e
    if not thay or not out: print(f'⚠ Nguồn {n}: không có căn nào đọc được, giữ nguyên căn của nguồn này'); return None
    return out


def main():
    cu = json.load(open(OUT, encoding='utf-8')); can = dict(cu['can']); moi, doc_duoc = {}, []
    for n in NGUON:
        d = tai(n); d = d and doc(d, n)
        if not d: continue
        doc_duoc.append(n)
        for ma, e in d.items():
            c = moi.get(ma)
            if not c or c['tt'] != 'ban' and (e['tt'] == 'ban' or e.get('gia') and not c.get('gia')): moi[ma] = e
    if not doc_duoc: sys.exit('Không đọc được bảng hàng nào, giữ nguyên quỹ')
    for ma, e in can.items():
        if e.get('nguon') in doc_duoc and ma not in moi and e.get('tt') != 'ban': can[ma] = {**e, 'tt': 'ban'}
    can.update(moi)
    def gon(e):
        g = {k: e[k] for k in ('gia', 'dt', 'loai') if e.get(k)}
        if e.get('nguon') in NGUON: g['src'] = NGUON[e['nguon']][0]
        return g
    q = {**cu, 'can': can, 'nguon': 'Bảng hàng đại lý; tự cập nhật bằng tools/auto_sync_gamuda.py',
         'available': {m: gon(e) for m, e in can.items() if e['tt'] in ('con', 'dq')},
         'check': {m: gon(e) for m, e in can.items() if e['tt'] == 'giu'},
         'sold': {m: gon(e) for m, e in can.items() if e['tt'] == 'ban'}}
    if q == cu: print('KHÔNG ĐỔI', len(moi)); return
    q['updated'] = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).strftime('%H:%M %d/%m/%Y')
    json.dump(q, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('THAY ĐỔI:', {k: len(q[k]) for k in ('available', 'check', 'sold')}, 'nguồn link', {m: e['tt'] for m, e in moi.items()})


if __name__ == '__main__': main()
