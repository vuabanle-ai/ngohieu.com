#!/usr/bin/env python3
"""Tự cập nhật quỹ hàng sa bàn The Magnolia (tòa M) từ bảng hàng các đại lý. Nguồn: tools/nguon-magnolia.json.

Quy tắc (giống các sa bàn khác):
  * Căn hiện trên quỹ độc quyền hoặc quỹ chung, không bôi đỏ        -> còn hàng.
  * Ô mã căn bôi đỏ / gạch ngang, ghi "Đã bán", hoặc ở tab đã bán     -> đã bán.
  * Đại lý này còn hàng mà đại lý khác bôi đỏ; ghi "Check", "lock"    -> Check admin.
  * Dòng bị ẩn, "Thu hồi", "Trả CĐT"                                  -> đại lý đã rút, không tính còn hàng.
  * Căn anh Hiếu ghi ở tab MAGNOLIA nhưng bảng hàng không đọc được / không còn hiện -> Check admin.
  * Lượt trước còn hàng, lượt này không đâu còn                       -> đã bán.
  * Mã che (M.1x08, M.2x16...) bỏ qua. Nguồn lỗi mạng thì dùng lại lần đọc trước.
Giá lấy đúng như bảng hàng: gia = gồm VAT chưa KPBT (kp=1: đại lý chỉ ghi giá gồm cả KPBT), tttd, tts, vay.
Dùng: python3 tools/auto_sync_magnolia.py [thư_mục_xlsx_thử]
"""
import datetime, io, json, os, re, sys, unicodedata, urllib.request
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'du-an', 'The-Magnolia')
OUT = os.path.join(DIR, 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-magnolia.json'), encoding='utf-8'))
CACHE = os.path.join(ROOT, 'tools', 'bien-dong-trang-thai', 'magnolia-nguon.json')
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
MA = re.compile(r'^M[.\-]?(\d{2}A?)[.\-]?(\d{2}A?)$')
N = lambda s: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', '' if s is None else str(s))).strip()
HDR = [('full', r'(gồm|có) vat\s*(&|và|,)\s*(gồm )?kpbt|giá full'),
       ('tts', r'\btts\b'), ('tttd', r'ttt[đd]|tiến độ|^tt chuẩn|^giá ttc$'), ('vay', r'vay 70|giá vay|vvnh'),
       ('gia', r'(gồm|có) vat'), ('dt', r'(dt|diện tích).*th[oô]ng th|^dttt'), ('loai', r'^loại ?(căn|ch)'),
       ('huong', r'^hướng'), ('tt', r'^tình trạng|^note$'), ('gc', r'^ghi chú$')]
# khoảng hợp lý so với giá gồm VAT: ngoài khoảng là ô bảng hàng gõ sai / chưa cập nhật theo chính sách mới -> không hiện
KHOANG = {'tttd': (.88, 1.06), 'tts': (.78, .97), 'vay': (.97, 1.12)}


def ma(v):
    m = MA.match(re.sub(r'\s+', '', str(v or '')).upper())
    return f'M.{m[1]}{m[2]}' if m else None


def tien(v):
    if v is None or isinstance(v, (datetime.date, datetime.datetime, bool)): return None
    if isinstance(v, (int, float)): x = float(v)
    else:
        s = re.sub(r'[^\d.,]', '', str(v))
        if re.fullmatch(r'\d{1,3}([.,]\d{3}){2,}', s): x = float(re.sub(r'[.,]', '', s))
        else:
            try: x = float(s.replace(',', '.'))
            except ValueError: return None
    if x < 1e3: x *= 1e9            # ghi theo tỷ
    elif x < 1e6: x *= 1e6          # ghi theo triệu
    return int(round(x)) if 5e9 <= x <= 2e11 else None


def do(c):
    try:
        f = c.fill
        if f and f.fill_type == 'solid' and f.fgColor.type == 'rgb':
            r, g, b = (int(f.fgColor.rgb[i:i + 2], 16) for i in (2, 4, 6))
            return r > 170 and g < 90 and b < 90
    except Exception: pass
    return False


def doc_tab(ws, kieu):
    out, cot, quy = [], {}, kieu
    for row in ws.iter_rows(max_row=1500):
        txt = [N(c.value) for c in row]; low = [t.lower() for t in txt]
        if not any(low): continue
        if any(t == 'quỹ chung' for t in low): quy = 'chung'
        if any(re.match(r'm[ãa] (căn|sản phẩm|sp)', t) for t in low):
            cot = {}
            for i, t in enumerate(low):
                for k, p in HDR:
                    if t and re.search(p, t):
                        if k not in cot: cot[k] = i
                        break
            continue
        o = next((c for c in row if ma(c.value)), None)
        if o is None or not cot: continue
        g = lambda k: row[cot[k]].value if k in cot and cot[k] < len(row) else None
        q = {k: t for k in ('gia', 'full', 'tttd', 'tts', 'vay') if (t := tien(g(k)))}
        goc = q.get('gia') or q.get('full')
        for k, (a, b) in KHOANG.items():
            if k in q and not (goc and a <= q[k] / goc <= b): q.pop(k)
        if 'gia' not in q and 'full' in q: q['gia'] = q['full']; q['kp'] = 1
        q.pop('full', None)
        if N(g('huong')): q['huong'] = N(g('huong'))[:30]
        tt = (N(g('tt')) + ' ' + N(g('gc'))).lower()
        an = ws.row_dimensions[o.row].hidden
        if do(o) or (o.font and o.font.strike) or 'đã bán' in tt or 'bán chéo' in tt: st = 'ban'
        elif re.search(r'thu hồi|trả cđt', tt): st = 'rut'
        elif re.search(r'\bcheck\b|\block\b', tt): st = 'check'
        elif an or quy == 'ban': st = 'rut'
        else: st = 'con'
        out.append([ma(o.value), st, 'chung' if 'quỹ cđt' in tt else quy, q])
    return out


def tai(fid, local):
    if local:
        p = os.path.join(local, fid + '.xlsx'); return open(p, 'rb').read() if os.path.exists(p) else None
    for u in (f'https://docs.google.com/spreadsheets/d/{fid}/export?format=xlsx', f'https://drive.google.com/uc?export=download&id={fid}'):
        try:
            d = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
            if d[:2] == b'PK': return d
        except Exception as e: print('  lỗi tải', u.split('/')[2], e, file=sys.stderr)
    return None


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    toa = json.load(open(os.path.join(DIR, 'toa-m.json'), encoding='utf-8'))
    can = {f'M.{t["f"]}{c[0]}': {'tang': t['f'], 'loai': c[2], 'dt': c[3]} for t in toa['tang'] + toa['khac'] for c in t['can']}
    cache = json.load(open(CACHE)) if os.path.exists(CACHE) else {}
    cu = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    tep, loi, dong = {}, [], []
    for n in CFG['nguon']:
        khoa = n['ten']
        try:
            if n['id'] not in tep:
                d = tai(n['id'], local); tep[n['id']] = openpyxl.load_workbook(io.BytesIO(d), data_only=True) if d else None
            wb = tep[n['id']]
            if wb is None: raise RuntimeError('không tải được')
            r = []
            for ws in wb.worksheets:
                k = n['tabs'].get(N(ws.title))
                if k: r += doc_tab(ws, k)
            if not r: raise RuntimeError('không thấy căn nào')
            cache[khoa] = r
        except Exception as e: loi.append(khoa); print('LỖI', khoa, e, file=sys.stderr)
        dong += [(khoa, *x) for x in cache.get(khoa, [])]
    if len(loi) == len(CFG['nguon']): print('Không đọc được nguồn nào, giữ nguyên'); return
    ds = {}
    for dl, s in CFG['danh_sach'].items():
        for c in s.split(): ds.setdefault('M.' + c, []).append(dl)

    con, chk, ban, gia, rut = {}, {}, {}, {}, {}
    for dl, m, st, quy, q in dong:
        if m not in can: print('bỏ mã lạ', m, dl, file=sys.stderr); continue
        if st == 'con' and quy == 'sao' and m not in ds: st = 'check'
        ten = 'Quỹ chung CĐT' if quy == 'chung' else dl
        if st == 'rut':
            if q.get('gia') and m not in rut: rut[m] = q['gia']     # đại lý đã ẩn dòng: giữ giá để tham khảo
            continue
        nhom = {'con': con, 'check': chk, 'ban': ban}[st].setdefault(m, [])
        if ten not in nhom: nhom.append(ten)
        if st != 'ban' and (m not in gia or (quy != 'chung' and gia[m].get('chung'))) and q.get('gia'):
            gia[m] = {**q, **({'chung': 1} if quy == 'chung' else {})}
    av, ck, sd = {}, {}, {}
    ttin = lambda m, src: {**can[m], 'toa': 'M', **{k: v for k, v in gia.get(m, {}).items()}, 'src': src}
    for m in set(con) | set(chk) | set(ban) | (set(ds) & set(can)):
        c, k, b = con.get(m, []), chk.get(m, []), ban.get(m, [])
        if b and not c and not k: sd[m] = {**can[m], 'toa': 'M', 'why': 'đại lý bôi đỏ: ' + ', '.join(b)}
        elif c and not k and not b: av[m] = ttin(m, c)
        else:
            x = ttin(m, c + [t for t in k if t not in c] or ds.get(m, []))
            if 'gia' in x: pass
            elif (g := rut.get(m) or CFG['gia_tk'].get(m[2:])): x['gia_tk'] = g
            x['why'] = 'cần kiểm tra lại tình trạng'; ck[m] = x
    # lượt trước còn hàng, nay không đâu còn -> đã bán
    nay = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    for m, v in (cu.get('available') or {}).items():
        if m not in av and m not in ck and m not in sd and m in can:
            sd[m] = {**can[m], 'toa': 'M', 'gia': v.get('gia'), 'why': 'không còn trên bảng hàng', 'since': nay.strftime('%d/%m/%Y')}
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
