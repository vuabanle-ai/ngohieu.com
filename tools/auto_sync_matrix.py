#!/usr/bin/env python3
"""Tự cập nhật quỹ hàng sa bàn The Matrix One Premium (The Luxe = M1, The Elite = M2). Nguồn: tools/nguon-matrix.json.

Quy tắc (giống các sa bàn khác):
  * Căn hiện trên quỹ độc quyền hoặc quỹ chung, không bôi đỏ      -> còn hàng.
  * Ô mã căn bôi đỏ / gạch ngang, ô đỏ trên bảng tầng             -> đã bán.
  * Nơi còn hàng nơi bôi đỏ; ghi "Check", "lock"; nằm trong kiem_lai -> Check admin.
  * Dòng bị ẩn mà không đỏ                                        -> đại lý đã rút, không tính.
  * Lượt trước còn hàng, lượt này không đâu còn                   -> đã bán.
Giá: gia = giá niêm yết gồm VAT, chưa KPBT, lấy đúng như bảng hàng.
Dùng: python3 tools/auto_sync_matrix.py [thư_mục_xlsx_thử]
"""
import datetime, io, json, os, re, sys
import openpyxl
from auto_sync_magnolia import N, do, tai

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'du-an', 'The-Matrix-One')
OUT = os.path.join(DIR, 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-matrix.json'), encoding='utf-8'))
CACHE = os.path.join(ROOT, 'tools', 'bien-dong-trang-thai', 'matrix-nguon.json')
MA = re.compile(r'^(M[12])\.(\d{2}[AB]?)(\d{2}[AB]?)$')
DB = re.compile(r'^(M[12]\.P\d{2}|SAPM[12]\.\d{2}[AB]?)$')         # penthouse, shop khối đế


def so(v):
    if isinstance(v, bool) or v is None: return None
    if isinstance(v, (int, float)): return float(v)
    s = re.sub(r"[^\d.,]", '', str(v))
    if re.fullmatch(r'\d{1,3}([.,]\d{3}){2,}', s): return float(re.sub(r'[.,]', '', s))
    try: return float(s.replace(',', '.')) if s else None
    except ValueError: return None


def gia(row):
    """Cặp (chưa VAT, gồm VAT) đứng cạnh nhau trong dòng -> giá gồm VAT, chưa KPBT."""
    p = [x * 1e6 if 3e3 < x < 4e5 else x for x in (so(c.value) for c in row) if x and (3e3 < x < 4e5 or 3e9 < x < 4e11)]
    return next((int(round(b)) for a, b in zip(p, p[1:]) if 1.07 < b / a < 1.105), None)


def mau(c):
    f = c.fill
    return f.fgColor.rgb[2:] if f and f.fill_type == 'solid' and f.fgColor.type == 'rgb' else ''


def doc_ds(ws, quy):
    out = []
    for row in ws.iter_rows(max_row=1500):
        o = next((c for c in row[:8] if MA.match(N(c.value)) or DB.match(N(c.value))), None)
        if o is None: continue
        t = ' '.join(N(c.value).lower() for c in row)
        if do(o) or (o.font and o.font.strike) or 'đã bán' in t: st = 'ban'
        elif ws.row_dimensions[o.row].hidden: continue
        elif re.search(r'check admin|\block\b', t): st = 'check'
        else: st = 'con'
        q = {'gia': g} if (g := gia(row)) else {}
        if DB.match(N(o.value)): q['dt'] = next((x for x in (so(c.value) for c in row[o.column:o.column + 2]) if x and 80 < x < 2000), None)
        out.append([N(o.value), st, quy, q])
    return out


def doc_luoi(ws, toa):
    out, cot = [], {}
    for row in ws.iter_rows(max_row=80):
        d = N(row[0].value).upper()
        if d == 'TẦNG/CĂN': cot = {i: N(c.value).split('.')[0].zfill(2) for i, c in enumerate(row[1:], 1) if re.fullmatch(r'\d{1,2}(\.0)?[AB]?', N(c.value))}; continue
        m = re.fullmatch(r'(\d{1,2})(\.0)?([AB]?)', d)
        if not m or not cot or ws.row_dimensions[row[0].row].hidden: continue
        f = m[1].zfill(2) + m[3]; f = '12B' if f == '14' else f      # bảng tầng ghi 14, mã căn ghi 12B
        for i, c in cot.items():
            h = mau(row[i]); st = 'ban' if do(row[i]) else {'00FF00': 'con', 'FFFF00': 'con', '00FFFF': 'check'}.get(h)
            if st: out.append([f'{toa}.{f}{c}', st, 'dq', {}])
    return out


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    K = json.load(open(os.path.join(DIR, 'toa.json'), encoding='utf-8'))
    can = {f'{t}.{x["f"]}{c[0]}': {'tang': x['f'], 'loai': c[1], 'dt': c[2], 'toa': v['ten']} for t, v in K['toa'].items() for x in v['tang'] for c in x['can']}
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    cu = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    loi, dong = [], []
    for n in CFG['nguon']:
        try:
            d = tai(n['id'], local)
            if not d: raise RuntimeError('không tải được')
            r = []
            for ws in openpyxl.load_workbook(io.BytesIO(d), data_only=True).worksheets:
                k = n['tabs'].get(N(ws.title))
                if k: r += doc_luoi(ws, k[5:]) if k.startswith('luoi:') else doc_ds(ws, k)
            if not r: raise RuntimeError('không thấy căn nào')
            cache[n['ten']] = r
        except Exception as e: loi.append(n['ten']); print('LỖI', n['ten'], e, file=sys.stderr)
        dong += [(n['ten'], *x) for x in cache.get(n['ten'], [])]
    if len(loi) == len(CFG['nguon']): print('Không đọc được nguồn nào, giữ nguyên'); return
    con, chk, ban, gi = {}, {}, {}, {}
    for dl, m, st, quy, q in dong:
        if m not in can:
            if not DB.match(m): continue                          # tầng penthouse trên bảng tầng
            can[m] = {'tang': '', 'loai': 'Penthouse' if '.P' in m else 'Shop khối đế', 'dt': q.get('dt'), 'toa': 'The Luxe' if 'M1' in m else 'The Elite'}
        ten = 'Quỹ chung CĐT' if quy == 'chung' else dl
        ds = {'con': con, 'check': chk, 'ban': ban}[st].setdefault(m, [])
        if ten not in ds: ds.append(ten)
        if q.get('gia') and (m not in gi or (st != 'ban' and q['gia'] % 1000000)): gi[m] = q['gia']
    av, ck, sd = {}, {}, {}
    for m in {*con, *chk, *ban, *CFG['xac_nhan_con']} & set(can):
        c, k, b = con.get(m, []), chk.get(m, []), ban.get(m, [])
        x = {**can[m], **({'gia': gi[m]} if m in gi else {})}
        if m in CFG['xac_nhan_con']: av[m] = {**x, 'src': c or k}
        elif not c and not k: sd[m] = x
        elif c and not k and not b and m not in CFG['kiem_lai']: av[m] = {**x, 'src': c}
        else: ck[m] = {**x, 'src': c + [t for t in k if t not in c]}
    nay = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    for m, v in (cu.get('available') or {}).items():
        if m not in av and m not in ck and m not in sd: sd[m] = {**{k: w for k, w in v.items() if k != 'src'}, 'since': nay.strftime('%d/%m/%Y')}
    for m, v in (cu.get('sold') or {}).items():
        if m not in av and m not in ck and m not in sd: sd[m] = v
        elif m in sd and v.get('since'): sd[m]['since'] = v['since']
    s = lambda d: dict(sorted(d.items()))
    moi = {'updated': nay.strftime('%H:%M %d/%m/%Y'), 'available': s(av), 'check': s(ck), 'sold': s(sd)}
    if loi: moi['loi_nguon'] = len(loi)
    json.dump(moi, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    os.makedirs(os.path.dirname(CACHE), exist_ok=True); json.dump(cache, open(CACHE, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(av)} còn · {len(ck)} check · {len(sd)} đã bán · lỗi: {loi}')


if __name__ == '__main__':
    main()
