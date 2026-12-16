#!/usr/bin/env python3
"""Tự cập nhật quỹ căn sa bàn Lumière Essence Peak (Y2 = Peak I, Y3 = Peak II) từ bảng hàng đại lý (công khai theo link).

  - Tab "P1", "P2": bảng tầng × căn, mỗi nhóm tầng có khối tiêu đề riêng (mã căn, loại, DT tim, DT thông thủy, hướng, view).
    Ô có giá hoặc chữ "còn" = chưa bán, ô trống = không có trong bảng hàng. Giá gồm VAT và KPBT.
  - Tab "bảng tổng hợp P1/P2": giá đầy đủ từng căn (tab P1, P2 bị cắt bớt số lẻ).
  - Tab "Quỹ độc quyền": giá HTLS, TTTĐ, TTS và tháng chính sách; dòng ẩn = đại lý đã rút. Căn có ở đây mà tab P1, P2 không còn hiện -> Check admin.
  - Lượt trước còn hàng, lượt này không còn -> đã bán.
Bảng hàng ghi giá lẫn đơn vị (7.618 / 78803 / 14.382.652.896): đổi ra đồng bằng cách chọn bậc 10 cho đơn giá thông thủy nằm trong KHOANG.
Không ghi tên đại lý vào tệp đưa lên web.  Dùng: python3 tools/auto_sync_essence_peak.py [tep.xlsx]
"""
import datetime, io, json, os, re, sys, unicodedata, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Lumiere-Essence-Peak', 'quy-hang.json')
SHEET = '12_DHhdT2sUeC2QNuLxXWy4DFS6eMCeIOzZBKyF1-2IA'
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
KHOANG = (6e7, 5.5e8)      # đồng/m² thông thủy; hẹp hơn 10 lần nên chỉ có một bậc 10 hợp lệ
LOAI = {'STUDIO': 'Studio', '1BR': '1PN', '1BR+': '1PN+', '2BR': '2PN', '2BR+': '2PN+', '2BR-LIFT': '2PN thang máy riêng', '3BR': '3PN', '3BR-LIFT': '3PN thang máy riêng',
        '4BR-LIFT': '4PN thang máy riêng', 'DL-LIFT': 'Duplex thang máy riêng', 'PHDL': 'Penthouse Duplex'}
N = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', '' if s is None else str(int(s)) if isinstance(s, float) and s.is_integer() else str(s))).strip()


def so(v):
    if isinstance(v, (int, float)): return float(v)
    try: return float(N(v).replace(',', '.'))
    except ValueError: return None


def tien(v, dt):
    """Số ghi trong bảng hàng -> đồng. Trả None nếu là chữ ("còn")."""
    s = repr(v) if isinstance(v, float) else str(v or '')
    d = re.sub(r'\D', '', s.split('e')[0]).lstrip('0')
    if not d or len(d) < 2 or not dt or re.search(r'[a-zà-ỹ]{2,}', N(v).lower()): return None
    x = float(d)
    while x / dt < KHOANG[0]: x *= 10
    while x / dt > KHOANG[1]: x /= 10
    return int(round(x)) if x / dt >= KHOANG[0] else None


def can2(v):
    t = re.sub(r'[^0-9A-Z]', '', N(v).upper())
    return t.zfill(3 if t.endswith('A') else 2) if re.fullmatch(r'\d{1,2}A?', t) else None


def tai(tep):
    if tep: return open(tep, 'rb').read()
    u = f'https://docs.google.com/spreadsheets/d/{SHEET}/export?format=xlsx'
    d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
    if d[:2] != b'PK': raise RuntimeError('không tải được xlsx')
    return d


def luoi(ws):
    """Giá trị ô, ô gộp được điền cho cả vùng gộp; trả thêm bản gốc để biết ô nào thật sự có chữ."""
    R, C = min(ws.max_row, 200), min(ws.max_column, 40)
    g = [[ws.cell(r, c).value for c in range(1, C + 1)] for r in range(1, R + 1)]
    goc = [x[:] for x in g]; gop = {}
    for m in ws.merged_cells.ranges:
        for r in range(m.min_row, min(m.max_row, R) + 1):
            for c in range(m.min_col, min(m.max_col, C) + 1):
                g[r - 1][c - 1] = ws.cell(m.min_row, m.min_col).value
                if c > m.min_col: gop[r - 1, c - 1] = 1
    return g, goc, gop


def doc_toa(ws, toa):
    g, goc, gop = luoi(ws); nhom, quy, hd = [], {}, None
    for i, r in enumerate(g):
        a = N(r[0]).upper()
        if a.startswith('TẦNG/CĂN'):
            hd = {'cot': [(j, can2(x)) for j, x in enumerate(r) if j and can2(x) and (i, j) not in gop]}; cur = None
        elif hd is None: continue
        elif a == 'LOẠI': hd['loai'] = r
        elif a.startswith('DT TIM'): hd['tim'] = r
        elif a.startswith('DT TT'): hd['tt'] = r
        elif a.startswith('HƯỚNG'): hd['huong'] = r
        elif a == 'VIEW': hd['view'] = r
        elif re.fullmatch(r'\d{1,2}', a) and 'tt' in hd:
            f = int(a)
            if f == 13: continue
            if cur is None:
                cur = {'t': [], 'c': []}; nhom.append(cur)
                for j, c in hd['cot']:
                    l = re.sub(r'\(.*?\)|\s', '', N(hd['loai'][j])).upper(); dt = so(hd['tt'][j])
                    if not dt or l not in LOAI: continue
                    cur['c'].append([c, LOAI[l], so(hd['tim'][j]), dt, N(hd['huong'][j]), N(hd['view'][j])])
                hd['ok'] = {x[0] for x in cur['c']}
            cur['t'].append(f)
            for j, c in hd['cot']:
                v = goc[i][j]
                if N(v) and c in hd['ok']: quy[f'{toa}-{f:02d}-{c}'] = v
    return nhom, quy


def doc_tong(ws, dt):
    """Mã căn -> danh sách giá đầy đủ (cột "Giá bán gồm VAT và KPBT")."""
    out = {}
    for r in ws.iter_rows(min_row=2, max_col=6, values_only=True):
        m = re.sub(r'\s', '', N(r[1])).upper()
        if m in dt and (p := tien(r[3], dt[m])): out.setdefault(m, []).append(p)
    return out


def doc_dq(ws, dt):
    out, cot = {}, {}
    for row in ws.iter_rows(max_row=300):
        low = [N(c.value).lower() for c in row]
        if any('mã căn' in t for t in low):
            cot = {k: next((i for i, t in enumerate(low) if p in t), None) for k, p in (('ma', 'mã căn'), ('vay', 'giá htls'), ('tttd', 'giá tttđ'), ('tts', 'giá tts'), ('cs', 'csbh'))}; continue
        if not cot or ws.row_dimensions[row[0].row].hidden: continue
        m = re.sub(r'\s', '', N(row[cot['ma']].value)).upper()
        if m not in dt: continue
        o = {k: p for k in ('vay', 'tttd', 'tts') if cot[k] is not None and (p := tien(row[cot[k]].value, dt[m]))}
        cs = row[cot['cs']].value if cot['cs'] is not None else None
        t = cs.strftime('%m/%Y') if isinstance(cs, (datetime.date, datetime.datetime)) else N(cs).upper().lstrip('T')
        if re.fullmatch(r'\d{1,2}/\d{4}', t): o['cs'] = t.zfill(7)
        out[m] = o
    return out


def main():
    wb = openpyxl.load_workbook(io.BytesIO(tai(sys.argv[1] if len(sys.argv) > 1 else None)), data_only=True)
    tab = {N(w.title).lower(): w for w in wb.worksheets}
    tang, can, quy, gia = {}, {}, {}, {}
    for toa, t in (('Y2', 'p1'), ('Y3', 'p2')):
        tang[toa], q = doc_toa(tab[t], toa); quy.update(q)
        for n in tang[toa]:
            for f in n['t']:
                for c in n['c']: can[f'{toa}-{f:02d}-{c[0]}'] = {'loai': c[1], 'dt': c[3], 'tang': f}
        gia.update(doc_tong(tab['bảng tổng hợp ' + t], {m: v['dt'] for m, v in can.items()}))
    if len(can) < 1000 or not quy: raise SystemExit(f'Đọc thiếu ({len(can)} căn, {len(quy)} trong quỹ), giữ nguyên')
    dq = doc_dq(tab['quỹ độc quyền'], {m: v['dt'] for m, v in can.items()})
    av, ck = {}, {}
    for m, v in quy.items():
        g = tien(v, can[m]['dt'])
        if g and (gan := [p for p in gia.get(m, []) if abs(p / g - 1) < .011]): g = gan[0]      # lấy số đầy đủ của đúng giá đang hiện
        av[m] = {**can[m], **({'gia': g} if g else {}), **dq.get(m, {}), **({'dq': 1} if m in dq else {})}
    for m, o in dq.items():
        if m not in av: ck[m] = {**can[m], **o, 'dq': 1}
    cu = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    nay = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    sd = {m: v for m, v in (cu.get('sold') or {}).items() if m in can and m not in av and m not in ck}
    for k in ('available', 'check'):
        for m, v in (cu.get(k) or {}).items():
            if m in can and m not in av and m not in ck: sd[m] = {**can[m], **({'gia': v['gia']} if v.get('gia') else {}), 'since': nay.strftime('%d/%m/%Y')}
    s = lambda d: dict(sorted(d.items()))
    json.dump({'updated': nay.strftime('%H:%M %d/%m/%Y'), 'tang': tang, 'available': s(av), 'check': s(ck), 'sold': s(sd)}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(can)} căn · {len(av)} còn ({sum("gia" in v for v in av.values())} có giá) · {len(ck)} check · {len(sd)} đã bán · độc quyền {len(dq)}')


if __name__ == '__main__': main()
