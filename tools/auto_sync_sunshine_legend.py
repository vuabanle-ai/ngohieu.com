#!/usr/bin/env python3
"""Tự cập nhật quỹ căn sa bàn Sunshine Legend City từ bảng hàng các đại lý. Nguồn: tools/nguon-sunshine-legend.json
(link ở tab SLC của sheet CHECK ĐL HUONG).

Quy tắc:
  * Căn đang hiện, không bôi đỏ, ghi "đang mở bán / chưa bán / còn hàng"        -> còn hàng.
  * Bôi đỏ, gạch ngang, ghi "đã bán / đặt mua / đặt cọc"                          -> đã bán.
  * Ghi "check"; một đại lý còn mà đại lý khác (bảng hàng còn mới) ghi đã bán     -> Check admin.
  * Bảng hàng quá HAN ngày không đổi, hoặc tab ghi "cu" trong cấu hình            -> Check admin, không coi là còn hàng.
  * Dòng bị ẩn, "chưa mở bán", "trả căn", "thu hồi"                               -> không tính.
  * Lượt trước còn hàng, lượt này không đâu còn                                   -> đã bán.
Giá = tổng giá niêm yết gồm VAT, chưa KPBT, lấy đúng trên bảng hàng. Giá lệch hẳn mặt bằng dự án (gõ sai) thì không hiện.
Không dùng các file chủ sở hữu đã khoá tải và sao chép (Zen Homes, Newgen, Hoàng Minh Phú...).
Dùng: python3 tools/auto_sync_sunshine_legend.py [thư_mục_xlsx_thử]
"""
import datetime, hashlib, io, json, os, re, sys
import openpyxl
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from auto_sync_magnolia import N, do, tai

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'du-an', 'Sunshine-Legend-City')
OUT = os.path.join(DIR, 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-sunshine-legend.json'), encoding='utf-8'))
CACHE = os.path.join(ROOT, 'tools', 'bien-dong-trang-thai', 'sunshine-legend-nguon.json')
HAN = 60
MA = re.compile(r'^L(\d{1,2}[AB]?)[-.](?:CH)?(\d{1,2}[AB]?)[-.]?(\d{2}[AB]?)$')
NAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))


def ma(v):
    m = MA.match(re.sub(r'\s+', '', str(v or '')).upper())
    if not m: return None
    f = re.match(r'0*(\d+)([AB]?)$', m[2])
    return f'L{m[1]}-{int(f[1]):02d}{f[2]}{m[3]}' if f else None


def so(v):
    if v is None or isinstance(v, (datetime.date, bool)): return None
    if isinstance(v, (int, float)): return float(v)
    s = re.sub(r'[^\d.,]', '', str(v))
    if re.fullmatch(r'\d{1,3}([.,]\d{3}){2,}', s): return float(re.sub(r'[.,]', '', s))
    try: return float(s.replace(',', '.'))
    except ValueError: return None


def tien(v):
    x = so(v)
    if not x: return None
    if x < 100: x *= 1e9
    elif x < 1e5: x *= 1e6
    return int(round(x)) if 1.5e9 <= x <= 4e10 else None


def vang(c):
    try: return c.fill.fill_type == 'solid' and c.fill.fgColor.type == 'rgb' and c.fill.fgColor.rgb[2:] == 'FFFF00'
    except Exception: return False


def cot_gia(h):
    if re.search(r'đơn giá|tts|ttt|tiến độ|chuẩn|sớm|vay|htls|vvnh|quà|phương án', h): return False
    if re.search(r'kpbt', h) and not re.search(r'chưa[^,&)]*kpbt', h): return False
    return bool(re.search(r'tổng giá|giá niêm yết|giá bán gồm vat|giá gồm vat|^tổng', h))


def doc_tab(ws, vang_la_ban):
    out, g, d = [], None, None
    for row in ws.iter_rows(max_row=1500, max_col=45):
        low = [N(c.value).lower() for c in row]
        if not any(low): continue
        if any(re.match(r'm[ãa] ?(căn|ch|sp)', t) for t in low) and len([t for t in low if t]) > 3:
            g = next((i for i, t in enumerate(low) if cot_gia(t)), None)
            d = next((i for i, t in enumerate(low) if re.search(r'th[ôo]ng th|^dttt', t)), None); continue
        o = next((c for c in row if ma(c.value)), None)
        if o is None: continue
        chu = ' | '.join(t for t in low if t and len(t) < 40)
        if ws.row_dimensions[o.row].hidden or re.search(r'chưa mở bán|thu hồi|trả căn|\| trả|\bnhả\b', chu): st = 'rut'
        elif do(o) or (o.font and o.font.strike) or re.search(r'đã bán|đặt mua|đặt cọc|đã cọc', chu) or (vang_la_ban and vang(o)): st = 'ban'
        elif re.search(r'\bcheck\b', chu): st = 'check'
        else: st = 'con'
        q = {}
        v = lambda i: row[i].value if i is not None and i < len(row) else None
        if (x := so(v(d))) and 20 < x < 300: q['dt'] = round(x, 1)
        if (x := tien(v(g))): q['gia'] = x
        out.append([ma(o.value), st, q])
    return out


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    J = json.load(open(os.path.join(DIR, 'toa.json'), encoding='utf-8')); can = {}
    for t, T in J['toa'].items():
        K = J['kieu'][T['k']]
        for f, n in T['tang']:
            for s, (dt, tim) in T['nhom'][n].items():
                loai = (T.get('loai') or {}).get(s) or K['loai'][s]
                if (t, n, s) == ('L1B', '37', '05'): loai = '2PN'
                can[f'{t}-{f}{s}'] = {'toa': t, 'tang': f, 'loai': loai, 'dt': dt, 'huong': (T.get('hg') or {}).get(s) or K['huong'][s]}
    cache = json.load(open(CACHE, encoding='utf-8')) if os.path.exists(CACHE) else {}
    cu = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    tep, loi, dong, la = {}, [], [], set()
    for n in CFG['nguon']:
        khoa = n['ten']; c = cache.get(khoa, {})
        try:
            if n['id'] not in tep:
                b = tai(n['id'], local); tep[n['id']] = openpyxl.load_workbook(io.BytesIO(b), data_only=True) if b else None
            wb = tep[n['id']]
            if wb is None: raise RuntimeError('không tải được')
            r = []
            for ws in wb.worksheets:
                kieu = next((k for p, k in n['tabs'].items() if re.match(p, N(ws.title), re.I)), None)
                if not kieu or ws.sheet_state != 'visible': continue
                r += [[m, 'check' if kieu == 'cu' and st == 'con' else st, 'chung' if kieu == 'chung' else 'dq', q] for m, st, q in doc_tab(ws, n.get('vang_la_ban'))]
            if not r: raise RuntimeError('không thấy căn nào')
            h = hashlib.md5(json.dumps(r, ensure_ascii=False).encode()).hexdigest()
            doi = n['sua'] if 'h' not in c else (c['doi'] if c['h'] == h else NAY.strftime('%Y-%m-%d'))
            c = cache[khoa] = {'h': h, 'doi': max(doi, n['sua']), 'r': r}
        except Exception as e: loi.append(khoa); print('LỖI', khoa, e, file=sys.stderr)
        if not c: continue
        moi = (NAY.date() - datetime.date.fromisoformat(c['doi'])).days <= HAN
        print(f"  {khoa}: {len(c['r'])} dòng, đổi gần nhất {c['doi']}{'' if moi else ' (cũ -> Check admin)'}")
        for m, st, quy, q in c['r']:
            if m not in can and m[:-2] + '06A' in can and m.endswith('06'): m = m[:-2] + '06A'
            if m not in can: la.add(m); continue
            dong.append((khoa, moi, m, 'check' if st == 'con' and not moi else st, quy, q))
    if la: print('bỏ mã lạ:', ' '.join(sorted(la)), file=sys.stderr)
    if len(loi) == len(CFG['nguon']): print('Không đọc được nguồn nào, giữ nguyên'); return

    con, chk, ban, banmoi, gia = {}, {}, {}, set(), {}
    for dl, moi, m, st, quy, q in sorted(dong, key=lambda x: not x[1]):        # bảng hàng mới đọc trước
        if st == 'rut': continue
        ten = 'Quỹ chung CĐT' if quy == 'chung' else dl
        ds = {'con': con, 'check': chk, 'ban': ban}[st].setdefault(m, [])
        if ten not in ds: ds.append(ten)
        if st == 'ban' and moi: banmoi.add(m)
        if st != 'ban' and q.get('gia') and m not in gia and 42e6 <= q['gia'] / can[m]['dt'] <= 95e6: gia[m] = q
    av, ck, sd = {}, {}, {}
    def tt(m, src):
        x = {**can[m], 'src': src}; q = gia.get(m) or {}
        if q.get('gia'): x['gia'] = q['gia']
        if q.get('dt') and abs(q['dt'] - x['dt']) < 1.5: x['dt'] = q['dt']
        return x
    for m in set(con) | set(chk) | set(ban):
        c, k = con.get(m, []), chk.get(m, [])
        if c and m not in banmoi: av[m] = tt(m, c)
        elif c or (k and m not in banmoi and m not in ban): ck[m] = {**tt(m, c + [t for t in k if t not in c]), 'why': 'cần kiểm tra lại tình trạng'}
        else: sd[m] = {**can[m], 'why': 'đại lý ghi đã bán: ' + ', '.join(ban.get(m, []))}
    for m, v in (cu.get('available') or {}).items():
        if m in can and m not in av and m not in ck and m not in sd:
            sd[m] = {**can[m], 'gia': v.get('gia'), 'why': 'không còn trên bảng hàng', 'since': NAY.strftime('%d/%m/%Y')}
    for m, v in (cu.get('sold') or {}).items():
        if m not in av and m not in ck and m not in sd: sd[m] = v
        elif m in sd and v.get('since'): sd[m]['since'] = v['since']
    s = lambda d: dict(sorted(d.items()))
    kq = {'updated': NAY.strftime('%H:%M %d/%m/%Y'), 'available': s(av), 'check': s(ck), 'sold': s(sd)}
    if loi: kq['loi_nguon'] = len(loi)
    json.dump(kq, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    os.makedirs(os.path.dirname(CACHE), exist_ok=True); json.dump(cache, open(CACHE, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(av)} còn · {len(ck)} check · {len(sd)} đã bán · lỗi: {loi}')


if __name__ == '__main__':
    main()
