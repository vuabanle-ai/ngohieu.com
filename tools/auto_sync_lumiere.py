#!/usr/bin/env python3
"""Quỹ căn sa bàn Lumière Orient Pearl từ file bảng hàng .xlsx của đại lý (tab PALMA 1, PALMA 2, "Tổng hợp…", "Độc quyền…").

Quy ước đọc được trong file:
  - PALMA 1 / PALMA 2: bảng tầng x căn, mỗi nhóm tầng có dòng tiêu đề riêng (số căn đổi theo tầng); ô có giá = đang chào bán, gồm VAT và KPBT.
    Giá tra từ tab "Tổng hợp…" (cột C mã căn, cột J giá; số nhỏ là triệu đồng).
  - Tab "Độc quyền…": dòng tô đỏ = đã bán. Mã bị che (2x, 0x…) bỏ qua.
  - KIEM: căn phải hỏi admin trước khi báo khách (giữ tay, có lý do; `ly` chỉ để nội bộ đọc, không hiện trên web).
Dùng:  python3 tools/auto_sync_lumiere.py bang-hang.xlsx 03/06/2026   (ngày đại lý sửa file lần cuối, hiện trên web)
"""
import json, os, re, sys
import openpyxl
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(R, 'du-an/Lumiere-Orient-Pearl/quy-hang.json')
LOAI = {'STU': 'Studio', '1BR': '1PN', '1BR+': '1PN+', '2BR': '2PN', '2BR+': '2PN+', '3BR': '3PN', '3BRL': '3PN thang máy riêng', 'DUPLEX': 'Duplex', 'DUPLUX': 'Duplex', 'DUPLEX PH': 'Penthouse Duplex'}
KIEM = {'L31-1-25-18': 'giá/m² cao bất thường so với loại 2PN+, có thể ghi nhầm mã căn',
        'L31-1-22-01': 'bảng hàng tô đỏ nhưng phiếu chỉ căn vẫn đang gửi'}
s = lambda v: '' if v is None else (str(int(v)) if isinstance(v, float) and v.is_integer() else str(v)).strip()
ma2 = lambda v: (lambda t: t.zfill(2) if t.isdigit() else t)(s(v))
def so(v):
    t = re.sub(r'[^\d.]', '', s(v).replace(',', '')) if not isinstance(v, (int, float)) else v
    try: return float(t)
    except ValueError: return None
def main(f, ngay):
    wb = openpyxl.load_workbook(f, data_only=True)
    tab = lambda k: next(w for w in wb if w.title.strip().upper().startswith(k))
    gia = {}
    for r in tab('TỔNG HỢP').iter_rows(min_row=2, max_col=10):
        m, g = s(r[2].value), so(r[9].value)
        if re.match(r'^L31M?-1-\d\d-\w+$', m) and g: gia[m] = round(g * 1e6 if g < 1e6 else g)
    ds, gds = [], {}
    for r in tab('ĐỘC QUYỀN').iter_rows(min_row=4, max_col=14):
        m, c = s(r[2].value), r[2].fill.fgColor
        if not re.match(r'^L31M?-1-', m): continue
        do = r[2].fill.fill_type == 'solid' and c.type == 'rgb' and c.rgb == 'FFEA9999'
        if 'x' in m.lower(): continue
        (ds.append(m) if do else None); gds[m] = {'chua_vat': round(so(r[7].value) or 0), 'tts': round((so(r[8].value) or 0) * 1e6), 'vay': round((so(r[10].value) or 0) * 1e6)}
    tang, can = {}, {}
    for ten, toa in (('PALMA 1', 'L31-1'), ('PALMA 2', 'L31M-1')):
        w, hd, lo, tt, tim = tab(ten), None, None, None, None; tang[toa] = []
        assert s(w['A1'].value) == toa
        for r in w.iter_rows(min_row=5, max_col=22):
            a = s(r[0].value); v = [x.value for x in r[1:22]]
            if a.startswith('TẦNG'): hd = [ma2(x) for x in v]; lo = tt = None; cur = None
            elif a in ('Loại', 'DT TT (m2)'):      # hai nhãn này có nhóm ghi đảo nhau: nhận theo nội dung
                if s(v[0]) in LOAI: lo = [LOAI.get(s(x), '') for x in v]
                else: tt = [so(x) for x in v]
            elif re.fullmatch(r'\d\d', a):
                if cur is None: cur = {'t': [], 'c': [[h, l, d] if h else None for h, l, d in zip(hd, lo, tt)]}; tang[toa].append(cur)
                cur['t'].append(int(a))
                for h, l, d in zip(hd, lo, tt):
                    if h and h != '-': can[f'{toa}-{a}-{h}'] = {'loai': l, 'dt': d, 'tang': int(a)}
    la = [m for m in gia if m not in can]; assert not la, la
    q = {'available': {}, 'check': {}, 'sold': {}}
    for m, g in gia.items(): q['check' if m in KIEM else 'available'][m] = {**can[m], 'gia': g}
    for m in KIEM:
        if m not in gia and m in can: q['check'][m] = {**can[m], **gds.get(m, {})}
    for m in ds:
        if m in can and m not in q['check'] and m not in q['available']: q['sold'][m] = can[m]
    moi = {'updated': ngay, 'tang': tang, **q}
    json.dump(moi, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print({k: len(v) for k, v in q.items()}, 'tổng căn', len(can), 'bảng hàng ngày', ngay)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
