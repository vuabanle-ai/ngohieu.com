#!/usr/bin/env python3
"""Cập nhật quỹ căn hộ sa bàn Vinhomes Ocean Park 1 (GitHub Actions mỗi 5 phút).

Nguồn: tools/nguon-ocp1.json = link bảng hàng đại lý ở tab "MLS" và "MWF" của sheet CHECK ĐL HUONG.
Ba dự án cao tầng đang có quỹ trong OCP1:
  * MLS  Masteri Lakeside   mã U38-16-05A (L2), U38A-28-05 (L3), Z34-.. (L1)
  * MWF  Masteri Waterfront mã T30.0302 / U38.3601 kèm tòa M1–M3 (Miami), H1–H3 (Hawaii)
  * PAV  The Pavilion       bảng tầng × căn tòa P1–P4 (Vinhomes)
Đọc hai kiểu bảng:
  * danh sách: có dòng tiêu đề "Mã căn" -> mỗi dòng một căn (giá full / TTS / vay / TTTĐ, loại, DT, hướng)
  * bảng tầng × căn: có dòng "TẦNG/CĂN" -> ô có giá = còn hàng (ô nền đỏ / gạch ngang = đã bán, nền xám = khóa -> check)
Quy tắc trạng thái giống các sa bàn khác (auto_sync_ocean_city.py):
  bôi đỏ / ghi đã bán -> đã bán; còn trên bảng hàng -> còn hàng; quỹ độc quyền chưa bôi mà nơi khác bôi -> check;
  lần trước còn, nay không nguồn nào còn (và các nguồn cũ đều đọc được) -> đã bán.
Ghi du-an/vinhomes-ocean-park/quy-hang.json. Dùng: python3 tools/auto_sync_ocp1.py [thư_mục_xlsx_thử]
"""
import io, json, os, re, sys, datetime, urllib.request
import openpyxl
import nguon_cu

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'vinhomes-ocean-park', 'quy-hang.json')
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-ocp1.json'), encoding='utf-8'))
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
VER = 2
DEBUG = bool(os.environ.get('DEBUG_SYNC'))
DBG = {}
MLS = re.compile(r'^(Z34|U38A?)-(\d{1,2}[A-Z]?)-(\d{1,2}[A-Z]?)$')
MWF = re.compile(r'^([A-Z]\d{2})\.(\d{4}[A-Z]?)$')
PAV = re.compile(r'^(P[1-4])[-.](\d{2}[A-Z]?)[-.]?(\d{2}[A-Z]?)$')
TOA_MWF = re.compile(r'^([MH][1-3])$')
MWF_TOA = {'T30': 'M2', 'L26': 'M3', 'L27': 'H3', 'U38': 'H2'}   # mã mẫu tòa trong mã căn MWF (T30.0302 = M2)
MLS_TOA = {'Z34': 'L1', 'U38': 'L2', 'U38A': 'L3'}
SOLD_TXT = re.compile(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b|ĐÃ\s*LOCK')
ST_SOLD = re.compile(r'^(ĐB|DB)$|ĐÃ|HĐMB|XNĐK|TTDC|VBTT|LOCK|KHÓA|KHOÁ|HẾT')
CHECK_TXT = re.compile(r'CHECK\s*(ADMIN|AD\b)|ĐANG\s*LOCK|GIỮ\s*CHỖ')
SKIP_TAB = re.compile(r'PARKLAND|CITYON|LUMI|SPRING|TRINITY|CSBH|CHÍNH SÁCH|PTG|TIẾN ĐỘ|TÍNH GIÁ|NHÁP|TIMKIE|SELECTOR|TMB|TK |STK|HƯỚNG DẪN|BIỂU MẪU', re.I)
HDR = [('gia', r'^(?!.*(chưa vat|trước vat|đơn giá|vay|tts|tttđ)).*(giá\s*full|tổng giá|gồm vat|giá bán|giá niêm yết)'),
       ('tts', r'^(?!.*đơn giá).*(\btts\b|thanh toán sớm)'), ('vay', r'^(?!.*(ngân hàng|đơn giá)).*(\bvay\b|htls)'),
       ('tttd', r'^(?!.*(đơn giá|cọc)).*(tttđ|tiến độ|\bttc\b)'),
       ('dt', r'thông thủy|thông thuỷ|dt\s*tt\b'), ('dtt', r'tim tường|dt\s*tim'),
       ('loai', r'^loại'), ('huong', r'^hướng'), ('view', r'^view|vị trí'), ('tt', r'tình trạng|trạng thái'), ('toa', r'^tòa|^toà')]


def norm(v):
    return re.sub(r'\s+', '', str(v or '')).upper().replace('–', '-')


def money(v):
    """đồng; nhận 4.443 / '4,443' (tỷ), 6813 (triệu), '5.098.437.035' (đồng)."""
    if v is None or isinstance(v, (datetime.date, datetime.datetime, bool)): return None
    if isinstance(v, (int, float)): n = float(v)
    else:
        s = re.sub(r'[^\d.,]', '', str(v))
        if not s: return None
        if re.fullmatch(r'\d{1,3}([.,]\d{3}){2,}', s): n = float(re.sub(r'[.,]', '', s))
        elif re.fullmatch(r'\d{1,3}[.,]\d{3}', s): n = float(re.sub(r'[.,]', '', s))
        else:
            try: n = float(s.replace(',', '.'))
            except ValueError: return None
    if n <= 0: return None
    if n < 1e3: n *= 1e9
    elif n < 1e6: n *= 1e6
    return int(round(n)) if 8e8 <= n <= 6e10 else None


def num(v):
    try: x = float(str(v).replace(',', '.'))
    except (TypeError, ValueError): return None
    return round(x, 1) if 18 <= x <= 400 else None


def fill_rgb(c):
    try:
        f = c.fill
        if f is not None and f.fill_type == 'solid' and f.fgColor.type == 'rgb' and f.fgColor.rgb and len(f.fgColor.rgb) == 8:
            return tuple(int(f.fgColor.rgb[i:i + 2], 16) / 255 for i in (2, 4, 6))
    except Exception: pass
    return None


def red(c):
    rgb = fill_rgb(c)
    return bool(rgb and rgb[0] > .55 and rgb[1] < .45 and rgb[2] < .45) or bool(c.font and c.font.strike)


def grey(c):
    rgb = fill_rgb(c)
    return bool(rgb and max(rgb) - min(rgb) < .06 and .45 < rgb[0] < .85)


def resolve(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
            u = r.geturl(); body = r.read(200000).decode('utf-8', 'ignore')
        m = re.search(r'/d/([A-Za-z0-9_-]{20,})', u) or re.search(r'docs\.google\.com/spreadsheets/d/([A-Za-z0-9_-]{20,})', body)
        return m.group(1) if m else None
    except Exception as e:
        print('  lỗi mở link rút gọn', url, e, file=sys.stderr); return None


def fetch(fid):
    for u in (f'https://docs.google.com/spreadsheets/d/{fid}/export?format=xlsx',
              f'https://drive.google.com/uc?export=download&id={fid}'):
        try:
            data = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
            if data[:2] == b'PK': return data
        except Exception as e:
            print('  lỗi tải', u.split('/')[2], e, file=sys.stderr)
    return None


def key_of(code, toa=None):
    """-> (khóa, dự án, tòa, mã hiển thị) hoặc None"""
    c = norm(code)
    m = MLS.match(c)
    if m: return 'MLS:' + c, 'MLS', MLS_TOA[m.group(1)], c
    m = PAV.match(c)
    if m: return f'PAV:{m.group(1)}-{m.group(2)}-{m.group(3)}', 'PAV', m.group(1), f'{m.group(1)}-{m.group(2)}-{m.group(3)}'
    m = MWF.match(c)
    if m: return 'MWF:' + c, 'MWF', MWF_TOA.get(m.group(1)) or toa, c
    return None


def tab_toa(ws):
    """tòa của bảng tầng × căn: ưu tiên tên tab (H2(U38) là Hawaii H2 của MWF), rồi 6 dòng đầu."""
    ti = ws.title.strip().upper()
    m = re.match(r'^(?:TÒA|TOÀ|BẢNG HÀNG)?\s*([MH][1-3])\b', ti)
    if m: return 'MWF', m.group(1), m.group(1)
    m = re.match(r'^(?:TÒA|TOÀ|BẢNG HÀNG)?\s*(P[1-4])\b', ti)
    if m: return 'PAV', m.group(1), m.group(1)
    txt = ti + ' ' + ' '.join(str(c.value) for row in ws.iter_rows(max_row=6) for c in row if c.value is not None).upper()
    if 'U38A' in txt: return 'MLS', 'L3', 'U38A'
    if re.search(r'U38(?!\.)', txt) and not re.search(r'WATERFRONT|HAWAII', txt): return 'MLS', 'L2', 'U38'
    if 'Z34' in txt: return 'MLS', 'L1', 'Z34'
    m = re.search(r'\b(P[1-4])\b', txt)
    if m and 'PARKLAND' not in txt: return 'PAV', m.group(1), m.group(1)
    m = re.search(r'\b([MH][1-3])\b', txt)
    if m and re.search(r'WATERFRONT|MWF|MIAMI|HAWAII', txt): return 'MWF', m.group(1), m.group(1)
    return None


LEG_SOLD = re.compile(r'ĐÃ\s*BÁN|LOCK|KHÓA|KHOÁ|CHỜ|ẨN|TẠM DỪNG')
LEG_CHECK = re.compile(r'CHECK')
LEG_AV = re.compile(r'QUỸ|ĐỘC QUYỀN|\bĐQ\b|CHÉO|CÒN|THỨ CẤP|SƠ CẤP|CHƯA BÁN')


def legend(rows):
    """chú thích màu phía trên bảng tầng × căn -> [(màu, 'av'|'ck'|'sold')]"""
    out = []
    for r in rows:
        for c in r:
            v = str(c.value or '').strip().upper(); f = fill_rgb(c)
            if not v or not f or len(v) > 40: continue
            k = 'sold' if LEG_SOLD.search(v) else 'ck' if LEG_CHECK.search(v) else 'av' if LEG_AV.search(v) else None
            if k: out.append((f, k))
    return out


def near(a, b): return a and b and max(abs(x - y) for x, y in zip(a, b)) < .09


def read_grid(ws, rows, start, toa):
    """rows: danh sách dòng (list cell); start = chỉ số dòng 'TẦNG/CĂN'."""
    du_an, t, pre = toa
    head = rows[start]
    cols = {}
    for i, c in enumerate(head[1:], 1):
        v = norm(c.value)
        if re.fullmatch(r'\d{1,2}[A-Z]?', v): cols[i] = v.zfill(2) if v.isdigit() else (v if len(v) > 2 else '0' + v)
    meta = {i: {} for i in cols}
    out = []
    leg = legend(rows[max(0, start - 8):start])
    has_av = any(k == 'av' for _, k in leg)
    if DEBUG:
        print('    [lưới]', ws.title, toa, 'chú thích:', [('%.2f,%.2f,%.2f' % f, k) for f, k in leg], file=sys.stderr)
        DBG.clear()
    for row in rows[start + 1:]:
        if not row: continue
        lab = str(row[0].value or '').strip()
        labn = lab.lower()
        if not lab:
            lab = str(row[1].value or '').strip() if len(row) > 1 else ''
            labn = lab.lower()
        if re.search(r'tầng/căn', labn): break
        k = ('loai' if labn.startswith('loại') else 'dt' if ('thông thủy' in labn or 'thông thuỷ' in labn or labn.startswith('dt tt'))
             else 'huong' if labn.startswith('hướng') else None)
        if k:
            for i in cols:
                if i < len(row) and row[i].value not in (None, ''):
                    meta[i][k] = num(row[i].value) if k == 'dt' else str(row[i].value).strip()[:20]
            continue
        f = norm(row[0].value)
        if not re.fullmatch(r'\d{1,2}[A-Z]?', f):
            continue
        tang = f.zfill(2) if f.isdigit() else f
        hidden = ws.row_dimensions[row[0].row].hidden
        for i, can in cols.items():
            if i >= len(row): continue
            c = row[i]; g = money(c.value)
            if not g: continue
            if du_an == 'MWF': key, ma = f'MWF:{t}-{tang}-{can}', f'{t}-{tang}-{can}'
            else: key, ma = f'{du_an}:{pre}-{tang}-{can}', f'{pre}-{tang}-{can}'
            q = {'du_an': du_an, 'toa': t, 'ma': ma, 'gia': g, **{a: b for a, b in meta[i].items() if b}}
            f = fill_rgb(c); kind = next((k for col, k in leg if near(col, f)), None)
            sold = red(c) or kind == 'sold'
            if has_av and not sold and kind not in ('av', 'ck'): continue      # ô giá trắng ngoài quỹ (bảng giá CĐT, chờ ra hàng)
            if hidden and not sold: continue
            if DEBUG:
                f = fill_rgb(c); DBG[('%.2f,%.2f,%.2f' % f) if f else '-'] = DBG.get(('%.2f,%.2f,%.2f' % f) if f else '-', 0) + 1
            out.append((key, sold, kind == 'ck' or grey(c), q))
    if DEBUG: print('    [lưới] màu ô có giá:', sorted(DBG.items(), key=lambda x: -x[1])[:8], file=sys.stderr)
    if not has_av and sum(1 for o in out if not o[1]) > 150:
        print('    bỏ bảng', ws.title, '- không có chú thích quỹ, toàn bộ ô có giá (bảng giá tổng)', file=sys.stderr); return []
    return out


def read_tab(ws):
    rows = [list(r) for r in ws.iter_rows()]
    out, col, toa_carry = [], {}, None
    for idx, row in enumerate(rows):
        vals = ['' if c.value is None else str(c.value).strip() for c in row]
        low = [re.sub(r'\s+', ' ', v).lower() for v in vals]
        if any(x.startswith('tầng/căn') or x == 'tầng / căn' for x in low[:3]):
            toa = tab_toa(ws)
            if toa: out += read_grid(ws, rows, idx, toa)
            col = {}
            continue
        if any(re.fullmatch(r'mã( căn| sp| sản phẩm)?', x) for x in low):
            col = {'_': -1}
            for k, pat in HDR:
                for i, x in enumerate(low):
                    if x and re.search(pat, x) and k not in col and i not in col.values(): col[k] = i
            if DEBUG: print('    cột:', {k: vals[i][:24] for k, i in col.items() if i >= 0}, file=sys.stderr)
            continue
        if not col: continue
        g = lambda k: row[col[k]].value if k in col and col[k] < len(row) else None
        tv = norm(g('toa'))
        for v in vals:
            if TOA_MWF.match(norm(v)): tv = norm(v)
        if TOA_MWF.match(tv or ''): toa_carry = tv
        txt = ' '.join(vals).upper()
        for c in row:
            if not isinstance(c.value, str): continue
            k = key_of(c.value, toa_carry)
            if not k: continue
            key, du_an, toa, ma = k
            q = {'du_an': du_an, 'toa': toa, 'ma': ma}
            for f in ('gia', 'tts', 'vay', 'tttd'):
                m = money(g(f))
                if m: q[f] = m
            if not q.get('gia'):
                q['gia'] = q.get('tttd') or q.get('vay') or q.get('tts')
                if not q['gia']: q.pop('gia')
            d = num(g('dt')) or num(g('dtt'))
            if d: q['dt'] = d
            for f in ('loai', 'huong', 'view'):
                x = g(f)
                if x not in (None, '', '-'): q[f] = str(x).replace('\n', ' ').strip()[:40]
            st = str(g('tt') or '').upper()
            marked = red(c) or bool(ST_SOLD.search(st.strip())) or bool(SOLD_TXT.search(txt))
            if ws.row_dimensions[c.row].hidden and not marked: break
            if DEBUG:
                f = fill_rgb(c); kk = ('màu ' + ('%.2f,%.2f,%.2f' % f if f else '-'), 'tt ' + st[:20])
                DBG[kk] = DBG.get(kk, 0) + 1
            out.append((key, marked, bool(CHECK_TXT.search(txt)), q))
            break
    return out


def read_source(n, data):
    wb = openpyxl.load_workbook(io.BytesIO(data), data_only=True)
    res = []
    for ws in wb.worksheets:
        t = ws.title.strip(); tabs = n.get('tabs')
        if tabs:
            name = tabs.get(t)
            if not name: continue
        else:
            if ws.sheet_state != 'visible' or SKIP_TAB.search(t): continue
            name = n['ten'] + (':dq' if re.search(r'ĐQ|ĐỘC QUYỀN|DOC QUYEN|\bDQ\b', t, re.I) else '')
        DBG.clear()
        try: rows = read_tab(ws)
        except Exception as e: print('  lỗi đọc tab', t, e, file=sys.stderr); continue
        if re.search(r'ĐÃ BÁN|DA BAN|SOLD', t, re.I): rows = [(c, True, k, q) for c, m, k, q in rows]
        if not rows or len(rows) > 3000: continue
        print(f'  {n["ten"]} | {t} -> {name}: {len(rows)} căn', file=sys.stderr)
        if DEBUG and DBG: print('    [ds] màu mã căn / tình trạng:', sorted(DBG.items(), key=lambda x: -x[1])[:10], file=sys.stderr)
        res.append((name, rows))
    return res


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))); today = now.strftime('%d/%m/%Y')
    ok, listed, marked, dq_ok, chk, info, binfo = set(), {}, {}, set(), set(), {}, {}
    for n in CFG['nguon']:
        ten = n['ten']
        if n.get('bo'): ok.add(ten); nguon_cu.BO.add(ten); continue
        fid = n.get('id')
        if local:
            p = os.path.join(local, (fid or ten) + '.xlsx')
            data = open(p, 'rb').read() if os.path.exists(p) else None
        else:
            if not fid and n.get('url'): fid = resolve(n['url'])
            data = fetch(fid) if fid else None
        if not data: print('BỎ QUA', ten, '(không tải được)', file=sys.stderr); continue
        if nguon_cu.qua_cu(data):
            print('BỎ ĐẠI LÝ', ten, '- bảng hàng không cập nhật từ', nguon_cu.ngay_sua(data), file=sys.stderr); ok.add(ten); nguon_cu.BO.add(ten); continue
        try: tabs = read_source(n, data)
        except Exception as e: print('BỎ QUA', ten, e, file=sys.stderr); continue
        ok.add(ten)
        for name, rows in tabs:
            dq = name.endswith(':dq')
            for key, m, ck, q in rows:
                if m: marked.setdefault(key, set()).add(ten); binfo.setdefault(key, q); continue
                listed.setdefault(key, set()).add(ten)
                if dq: dq_ok.add(key)
                if ck: chk.add(key)
                info.setdefault(key, []).append((ten, dq, q))
    try: prev = json.load(open(OUT, encoding='utf-8'))
    except Exception: prev = {}
    if prev.get('ver') != VER: prev = {}
    nguon_cu.giu_da_ban(prev.get('sold'), ok, marked)

    def merge(key, srcs):
        rows = info.get(key, [])
        base = [r for r in rows if r[1]] or rows
        priced = [r for r in base if r[2].get('gia')]
        best = min(priced, key=lambda r: r[2]['gia']) if priced else base[0]
        q = {k: v for k, v in best[2].items()}
        for r in rows:
            for k in ('loai', 'dt', 'huong', 'view', 'toa'):
                if not q.get(k) and r[2].get(k): q[k] = r[2][k]
        q['src'] = sorted(srcs)
        if any(r[1] for r in rows): q['quy'] = 'Độc quyền'
        offs = {}
        for t, d, r in rows:
            if r.get('gia') and (t not in offs or r['gia'] < offs[t]): offs[t] = r['gia']
        if len(offs) > 1: q['offers'] = [{'src': t, 'gia': g} for t, g in sorted(offs.items(), key=lambda x: x[1])]
        return q

    avail, check, sold = {}, {}, dict(prev.get('sold') or {})
    for k, srcs in listed.items():
        if k in marked and k not in dq_ok: continue
        if k in chk: check[k] = {**merge(k, srcs), 'why': 'bảng hàng ghi check / khóa'}; continue
        avail[k] = merge(k, srcs)
    for k in dq_ok:
        if k in marked:
            q = avail.pop(k, None) or merge(k, listed.get(k, []))
            check[k] = {**q, 'why': 'quỹ độc quyền chưa bôi nhưng ' + ', '.join(sorted(marked[k])) + ' bôi đỏ'}
    for k, srcs in marked.items():
        if k in avail or k in check: continue
        if k not in sold or sold[k].get('why', '').startswith('không còn'):
            sold[k] = {**{f: binfo[k][f] for f in ('du_an', 'toa', 'ma', 'loai', 'dt', 'gia') if f in binfo.get(k, {})}, 'since': today, 'why': 'đại lý bôi đỏ / ghi đã bán'}
    for k, q in (prev.get('available') or {}).items():
        if k in avail or k in check or k in marked: continue
        srcs = set(q.get('src', []))
        if srcs and srcs <= nguon_cu.BO: continue      # đại lý hết F1: gỡ căn, không ghi đã bán
        if srcs and not srcs <= ok: avail[k] = q; continue
        sold.setdefault(k, {**{f: q[f] for f in ('du_an', 'toa', 'ma', 'loai', 'dt', 'gia') if f in q}, 'since': today, 'why': 'không còn trên bảng hàng đại lý'})
    for k in list(sold):
        if sold[k].get('why') == 'báo thủ công': avail.pop(k, None); check.pop(k, None); continue
        if k in avail or k in check: del sold[k]
    # sold cũ quá 30 ngày thì bỏ cho nhẹ file
    for k in list(sold):
        try:
            if (now.replace(tzinfo=None) - datetime.datetime.strptime(sold[k]['since'], '%d/%m/%Y')).days > 30: del sold[k]
        except Exception: pass
    out = {'ver': VER, 'updated': now.strftime('%H:%M %d/%m/%Y'),
           'nguon': 'Bảng hàng đại lý – tab MLS & MWF, sheet CHECK ĐL HUONG', 'doc_duoc': sorted(ok),
           'available': dict(sorted(avail.items())), 'check': dict(sorted(check.items())), 'sold': dict(sorted(sold.items()))}
    changed = {k: prev.get(k) for k in ('available', 'check', 'sold')} != {k: out[k] for k in ('available', 'check', 'sold')}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    by = {}
    for k in avail: by[k.split(':')[0]] = by.get(k.split(':')[0], 0) + 1
    print(('THAY ĐỔI' if changed else 'KHÔNG ĐỔI'), f'còn {len(avail)} {by} · check {len(check)} · đã bán {len(sold)} · đọc được {len(ok)}/{len(CFG["nguon"])} nguồn')


if __name__ == '__main__':
    main()
