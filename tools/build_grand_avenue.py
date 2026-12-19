#!/usr/bin/env python3
"""Dựng du-an/Masteri-Grand-Avenue/mat-bang.json cho sa bàn Masteri Grand Avenue (Vinhomes Global Gate Cổ Loa).

Hai tòa: The Sunset = S2 (mã căn A2-tầng-căn), The Sunrise = S1 (mã căn B2-tầng-căn). 23 căn một tầng, tầng 27 có 14 căn.
* Viền căn: vẽ lại theo "Mặt bằng tầng điển hình The Sunset | Toà S2, tầng 3-12 | 14-26" của chủ đầu tư (hệ toạ độ riêng,
  1 đơn vị ≈ 4,3 cm). Tòa S1 đối xứng S2 qua trục ngang, đặt phía dưới (sơ đồ vị trí in trên cùng bản vẽ).
  Hướng Bắc: lệch 60° theo chiều kim đồng hồ so với phía trên bản vẽ.
* Loại căn, diện tích thông thủy (TT), diện tích tim tường, hướng ban công, view: chép đúng bảng tầng S1, S2 trong
  bảng hàng đại lý (CHECK ĐL HUONG, tab "MGA & LPH"), theo từng khối tầng 3-12 và 14-26, 27, 28-34, 35-39, 40-43.
  Không làm tròn, không tự tính.
Dùng: python3 tools/build_grand_avenue.py <bảng hàng.xlsx>
"""
import datetime, json, os, re, sys
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Masteri-Grand-Avenue', 'mat-bang.json')

# ── Viền căn tòa S2 (The Sunset), số căn theo bảng hàng ──
R = lambda x0, y0, x1, y1: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
S2 = {
    # dãy trên (ban công hướng Tây Bắc)
    '06': R(42, 55, 255, 240), '07': R(255, 55, 330, 240), '08': R(330, 55, 500, 240), '09': R(500, 55, 670, 240),
    '10': [[670, 55], [840, 55], [840, 175], [765, 175], [765, 240], [670, 240]],
    '11': [[840, 55], [1005, 55], [1005, 240], [965, 240], [965, 175], [840, 175]],
    '12': R(1015, 55, 1155, 245),                                    # căn góc
    # dãy dưới (Đông Nam)
    '05': R(42, 270, 255, 445), '04': R(255, 270, 330, 445), '03': [[330, 340], [385, 340], [385, 275], [470, 275], [470, 445], [330, 445]],
    '02': [[470, 340], [535, 340], [535, 275], [610, 275], [610, 445], [470, 445]], '01': R(610, 275, 745, 445),
    # cánh đứng, dãy phải (Đông Bắc)
    '13': R(975, 285, 1120, 465), '14': R(915, 505, 1120, 600), '15': R(915, 600, 1095, 720), '16': R(915, 720, 1095, 830),
    '17': [[980, 830], [1095, 830], [1095, 1030], [915, 1030], [915, 970], [980, 970]], '18': R(915, 1030, 1070, 1200),
    # cánh đứng, dãy trái (Tây Nam)
    '23': R(730, 520, 885, 615), '22': R(730, 615, 885, 755), '21': R(730, 755, 885, 890), '20': R(730, 890, 885, 1030), '19': R(730, 1030, 885, 1215),
}
LOI_S2 = [  # hành lang, lõi thang
    R(42, 240, 1015, 270), [[1005, 240], [1015, 240], [1015, 285], [915, 285], [915, 270], [1005, 270]], R(745, 270, 915, 520), R(885, 520, 915, 1215),
    R(765, 175, 965, 240), R(385, 275, 535, 340), R(915, 285, 975, 505), R(915, 830, 980, 970),
]
GIUA = 1365            # trục đối xứng giữa hai tòa (tòa S1 = S2 lật qua y = GIUA)
lat = lambda p: [[x, 2 * GIUA - y] for x, y in p]
# căn k của S1 nằm đúng chỗ căn ((14 - k - 1) mod 23) + 1 của S2 lật lại (bảng hàng đánh số ngược chiều)
s1_tu_s2 = lambda k: '%02d' % (((14 - k - 1) % 23) + 1)

# Tầng 27 (tầng lánh nạn) chỉ có 14 căn, đánh số lại 01-14: căn số -> trục căn tầng điển hình
T27 = {'A2': {('%02d' % i): ('%02d' % (i if i <= 7 else i + 9)) for i in range(1, 15)},
       'B2': {('%02d' % i): ('%02d' % (i + 6)) for i in range(1, 15)}}
TANG = [f'{n:02d}' for n in list(range(3, 13)) + list(range(14, 44))]


def N(v):
    if isinstance(v, datetime.datetime): return f'{v.day}.{v.month}'     # ô "27.1" bị Google Sheets hiểu thành ngày 27/1
    return re.sub(r'\s+', ' ', str(v if v is not None else '')).strip()


def so(v):
    s = N(v).replace(',', '.')
    try: return float(s)
    except ValueError: return None


def loai(s):
    s = re.sub(r'\s+', '', N(s).upper())
    if s.startswith('STUDIO'): return 'Studio'
    if s.startswith('DUPLEX'): return 'Duplex'
    m = re.match(r'^(\d)BR(\+1MR|\+)?', s)
    if not m: return N(s)
    return m[1] + 'PN' + ('+1' if m[2] == '+1MR' else '+' if m[2] == '+' else '')


def doc_bang(ws):
    """Bảng tầng 1 tòa -> {tầng: {trục: {l, tt, tim}}}, {trục: {h, v}}."""
    khoi, hientai, chung = [], None, {}
    gop = {}                                                          # ô gộp: chép giá trị ô đầu cho cả vùng
    for m in ws.merged_cells.ranges:
        v = ws.cell(m.min_row, m.min_col).value
        for r in range(m.min_row, m.max_row + 1):
            for c in range(m.min_col, m.max_col + 1): gop[(r, c)] = v
    rows = [[N(gop.get((c.row, c.column), c.value)) for c in r[:26]] for r in ws.iter_rows(max_row=90)]
    for r in rows:
        a = r[0]
        if a.startswith('TẦNG/CĂN'):
            hientai = {'cot': r[1:24], 'tang': []}; khoi.append(hientai); continue
        if hientai is None: continue
        if a == 'Loại': hientai['l'] = r[1:24]
        elif a.startswith('DT tim'): hientai['tim'] = r[1:24]
        elif a.startswith('DT TT'): hientai['tt'] = r[1:24]
        elif a.startswith('Hướng'): hientai['h'] = r[1:24]
        elif a == 'View': hientai['v'] = r[1:24]
        elif re.fullmatch(r'\d{1,2}', a):
            y = r[24] if len(r) > 24 else ''
            hientai['tang'].append('%02d' % int(y if re.fullmatch(r'\d{1,2}', y) else a))
    out = {}
    for k in khoi:
        if 'tt' not in k: continue
        for f in k['tang']:
            if f not in TANG: continue
            d = {}
            for i, c in enumerate(k['cot']):
                if not c or not k['tt'][i]: continue
                u = '%02d' % int(float(c.replace(',', '.')))
                e = {'l': loai(k['l'][i]), 'tt': so(k['tt'][i])}
                if k.get('tim') and so(k['tim'][i]): e['tim'] = so(k['tim'][i])
                d[u] = e
                if k.get('h') and k['h'][i] and u not in chung:
                    chung[u] = {'h': re.sub(r'\s*-\s*', '-', k['h'][i])}
            out[f] = d
    # view: hàng "View" khối đầu (ô gộp đã chép cho cả vùng)
    k = khoi[0]
    for i, c in enumerate(k['cot']):
        v = k['v'][i] if k.get('v') else ''
        if not c or not v: continue
        u = '%02d' % int(float(c.replace(',', '.')))
        v = re.sub(r'^View\s+', '', v, flags=re.I)
        if u in chung: chung[u]['v'] = v[0].upper() + v[1:]
    return out, chung


def main():
    wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
    can, tang, khu = {}, {}, {}
    for toa, tab in (('A2', 'S2'), ('B2', 'S1')):
        bang, chung = doc_bang(wb[tab])
        # tầng 13 không có trong bảng (tầng tiện ích); tầng nào bảng hàng không có khối thì dùng khối gần nhất phía dưới
        for f in TANG:
            if f not in bang:
                g = max((x for x in bang if x < f and x != '27'), default=None)
                if g: bang[f] = bang[g]
        for u in [f'{i:02d}' for i in range(1, 24)]:
            p = S2[u] if toa == 'A2' else lat(S2[s1_tu_s2(int(u))])
            xs, ys = [q[0] for q in p], [q[1] for q in p]
            ten = toa + '.' + u
            can[ten] = {'p': p, 'o': [round((min(xs) + max(xs)) / 2), round((min(ys) + max(ys)) / 2)], **chung.get(u, {})}
        tang[toa] = {f: bang[f] for f in TANG if f in bang}
    loi = LOI_S2 + [lat(p) for p in LOI_S2]
    out = {'w': 1200, 'h': 2 * GIUA, 'bac': 60, 'tang': TANG, 't27': T27, 'can': can, 'loi': loi, 'thong_so': tang,
           'ten': {'A2': 'The Sunset (S2)', 'B2': 'The Sunrise (S1)'}}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for toa in ('A2', 'B2'):
        print(toa, {f: len(v) for f, v in tang[toa].items()})


if __name__ == '__main__':
    main()
