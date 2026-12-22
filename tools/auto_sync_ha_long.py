#!/usr/bin/env python3
"""Cập nhật quỹ hàng sa bàn Vinhomes Global Gate Hạ Long (Hạ Long Xanh) từ các link bảng hàng đại lý.
Nguồn: tools/nguon-ha-long.json = tab "HLX" của sheet CHECK ĐL HUONG. Cách đọc giống tools/auto_sync_hai_van_bay.py.
Quy tắc (anh Hiếu 22/12/2026: "cập nhật những căn mới, đừng để những căn cũ"):
  * CHỈ giữ căn đang hiện trên bảng hàng còn cập nhật. Quỹ không đổi (hoặc file sửa lần cuối) quá MOI_NGAY ngày -> bỏ cả đại lý.
  * Căn bị bỏ vì đại lý hết F1 / bảng hàng cũ: gỡ khỏi quỹ, KHÔNG ghi "đã bán" vì không ai xác nhận đã bán.
  * Ô tô đỏ, gạch ngang, tình trạng ghi cọc / đã bán -> đã bán. Dòng ẩn, căn rút khỏi bảng hàng còn cập nhật -> đã bán.
  * Quỹ độc quyền chưa bôi mà đại lý khác bôi đỏ, hoặc ghi "check" -> check hàng.
  * Căn chỉ có trong tab quỹ chung / lock chung (danh sách dùng chung, ít được bôi khi bán) -> check hàng. Tab không có giá -> bỏ.
  * Nguồn tải lỗi: giữ căn tối đa 2 ngày rồi gỡ.
Dùng:  python3 tools/auto_sync_ha_long.py [thư_mục_xlsx_thử]
"""
import io, json, os, re, sys, datetime, urllib.request
import openpyxl
import nguon_cu   # bảng hàng cũ + giữ trạng thái đã bán
import chot_gia   # chốt chặn giá, diện tích sai

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'du-an', 'Vinhomes-Global-Gate-Ha-Long')
OUT = os.path.join(D, 'quy-hang.json')
STATE = os.path.join(ROOT, 'tools', 'nguon-ha-long-trang-thai.json')
MOI_NGAY = 30
MB = {l[0]: l for l in json.load(open(os.path.join(D, 'lots-ha-long-xanh.json'), encoding='utf-8'))['lots']}   # [mã, loại, viền, khu, DT]
CFG = json.load(open(os.path.join(ROOT, 'tools', 'nguon-ha-long.json'), encoding='utf-8'))
SOLD_TT = re.compile(r'^\s*(ĐÃ\s*)?(CỌC|BÁN)|SOLD|LOCK')
CHECK_TT = re.compile(r'THU\s*HỒI|CHECK')
SOLD_TXT = re.compile(r'ĐÃ\s*(BÁN|CỌC)|\bSOLD\b')
CHECK_TXT = re.compile(r'CHECK\s*ADMIN')
SKIP_TAB = re.compile(r'THÔNG SỐ|THONG SO|DIỆN TÍCH|DIEN TICH|GIỎ|BANK|STK|KPTM|ELITE|CSDL|^TK|DS K|TEST|BIỂU MẪU|CÂU TRẢ LỜI|'
                      r'NGƯỜI NƯỚC NGOÀI|NNN|\(CŨ\)|\bCŨ\b|CSBH|CHÍNH SÁCH|PTG|PHIẾU|NHẬN TIỀN|NỘP TIỀN|TRC|KHÔNG ÁP DỤNG|TCBG|BÀN GIAO|FULLTON|VOS|CHECK|CHÉO|GIÁ CHI TIẾT|GIA CHI TIET|^DS\\b|DANH SÁCH', re.I)
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
VER = 1


def norm_code(t):
    t = re.sub(r'[^0-9A-ZĐ\-]', '', str(t or '').upper().replace('Đ', 'Đ'))
    t = re.sub(r'^(T|V|NP)D(?=[\d.\-])', r'\1Đ', t)
    t = re.sub(r'^DLT[DĐ]', 'ĐLTĐ', t); t = re.sub(r'^ĐLTD', 'ĐLTĐ', t); t = re.sub(r'^TD(?=\d)', 'TĐ', t); t = re.sub(r'^ND(?=\d)', 'NĐ', t); t = re.sub(r'^(BM|TĐ|NĐ)0(?=\d)', r'\1', t)
    m = re.match(r'^(.*-)(\d)$', t)          # TN-5 -> TN-05
    return m.group(1) + '0' + m.group(2) if m else t


def money(v):
    """số đồng; nhận '29,300,000,000', '32.495.766.341', 32495766341, 34883.07 (triệu), 34.27 (tỷ)."""
    if v is None or isinstance(v, (datetime.date, datetime.datetime)): return None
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
    return int(round(n)) if 2e9 <= n <= 4e11 else None


def fetch(fid):
    for u in (f'https://docs.google.com/spreadsheets/d/{fid}/export?format=xlsx',
              f'https://drive.google.com/uc?export=download&id={fid}'):
        try:
            data = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
            if data[:2] == b'PK': return data
        except Exception as e:
            print('  lỗi tải', u.split('/')[2], e, file=sys.stderr)
    return None


def red_cell(c):
    try:
        f = c.fill
        if f is not None and f.fill_type == 'solid' and f.fgColor.type == 'rgb' and f.fgColor.rgb and len(f.fgColor.rgb) == 8:
            R, G, B = (int(f.fgColor.rgb[i:i + 2], 16) / 255 for i in (2, 4, 6))
            return R > .55 and G < .45 and B < .45
    except Exception: pass
    return False


HDR = [('gia', r'^(?!.*(chưa|trước|đơn giá)).*((gi[áa]|gía).*(gồm|full|niêm yết|bao|sau vat)|tổng giá|giá bán gồm)'),
       ('tttd', r'^(?!.*(cọc|tình trạng|khách|kh nh|đơn giá)).*(tttđ|tiến độ)'),
       ('tts', r'^(?!.*đơn giá).*(\btts\b|thanh toán sớm)'), ('vay', r'^(?!.*(ngân hàng|đơn giá)).*(vay|htls|70%)'),
       ('dt', r'^dt\s*đất|diện tích đất|^dt\s*\(?m'),
       ('dtxd', r'dtxd|dt\s*xd|diện tích xây|tổng sàn'), ('loai', r'loại\s*(hình|căn|sp)'), ('tcbg', r'tcbg|bàn giao'),
       ('huong', r'^hướng'), ('tt', r'tình trạng|trạng thái')]
# tiêu đề của bảng thông số diện tích (không phải quỹ hàng)
SPEC_HDR = re.compile(r'tầng\s*1|tổng sàn|thống kê|mẫu nhà|mẫu căn|% ?xây dựng')


def sanity(q):
    """Bỏ giá vô lý: đơn giá/m² đất ngoài 50–600 triệu, hoặc TTTĐ/TTS/vay lệch quá xa giá gồm VAT."""
    try: dt = float(str(q.get('dt', '')).replace(',', '.'))
    except ValueError: dt = 0
    ok = lambda v: v and (not dt or 5e7 <= v / dt <= 6e8)
    for k in ('gia', 'tttd', 'tts', 'vay'):
        if k in q and not ok(q[k]): q.pop(k)
    ref = q.get('gia') or q.get('tttd')
    for k in ('tttd', 'tts', 'vay'):
        if k in q and ref and not (.7 <= q[k] / ref <= 1.35): q.pop(k)


def read_tab(ws):
    """-> list of (code, marked, check, info dict)"""
    out, col = [], {}
    for row in ws.iter_rows():
        vals = ['' if c.value is None else str(c.value).strip() for c in row]
        low = [re.sub(r'\s+', ' ', v).lower() for v in vals]
        if chot_gia.cot_ma(low):
            if any(SPEC_HDR.search(x) for x in low): col = {}; continue     # bảng thông số -> bỏ các dòng dưới
            col = {'_': -1}
            for k, pat in HDR:
                for i, x in enumerate(low):
                    if x and re.search(pat, x) and k not in col and i not in col.values(): col[k] = i
            if os.environ.get('DEBUG_SYNC'):
                print('    cột:', {k: vals[i][:28].replace('\n', ' ') for k, i in col.items() if i >= 0}, file=sys.stderr)
            if not chot_gia.du_cot(low, col): col = {}; continue        # danh sách nội bộ, không phải bảng hàng
            continue
        if not col: continue                     # chưa gặp dòng tiêu đề "Mã căn" -> không phải bảng hàng
        txt = ' '.join(vals).upper()
        for c in row:
            v = c.value
            if not isinstance(v, str): continue
            code = norm_code(v)
            if code not in MB: continue
            q = {}
            g = lambda k: row[col[k]].value if k in col and col[k] < len(row) else None
            for k in ('gia', 'tttd', 'tts', 'vay'):
                m = money(g(k))
                if m: q[k] = m
            for k in ('dt', 'dtxd', 'loai', 'tcbg', 'huong'):
                x = g(k)
                if x not in (None, '', '-') and not isinstance(x, (datetime.date, datetime.datetime)):
                    q[k] = str(x).replace('\n', ' ').strip()[:40]
            chot_gia.loc_dong(q)
            if 'dt' not in q and MB[code][4]: q['dt'] = str(MB[code][4])
            sanity(q)
            st = str(g('tt') or '').upper()
            marked = red_cell(c) or bool(c.font and c.font.strike) or bool(SOLD_TXT.search(txt)) or bool(SOLD_TT.search(st))
            if os.environ.get('DEBUG_SYNC') and len(out) < 2: print('    mẫu:', code, 'đã bán' if marked else '', q, file=sys.stderr)
            if ws.row_dimensions[c.row].hidden and not marked:
                break                            # dòng bị ẩn / lọc đi = đại lý đã rút khỏi quỹ -> không tính còn hàng
            out.append((code, marked, bool(CHECK_TXT.search(txt)) or bool(CHECK_TT.search(st)), q))
            break                                # một mã căn mỗi dòng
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
            name = n['ten'] + (':chung' if re.search(r'CHUNG|^QC$|LOCK', t, re.I) else ':dq' if re.search(r'ĐQ|QĐ|ĐỘC QUYỀN|DOC QUYEN|\bDQ\b', t, re.I) else '')
        rows = read_tab(ws)
        if rows and not any(q.get(k) for _, _, _, q in rows for k in ('gia', 'tttd', 'tts', 'vay')):
            print(f'  {n["ten"]} | {t}: {len(rows)} căn không có giá -> danh sách nội bộ, bỏ', file=sys.stderr); continue
        if re.search(r'ĐÃ BÁN|DA BAN|SOLD', t, re.I): rows = [(c, True, k, q) for c, m, k, q in rows]   # tab "căn đã bán"
        if not rows or len(rows) > 6000: continue            # bảng thông số toàn dự án -> bỏ
        print(f'  {n["ten"]} | {t} -> {name}: {len(rows)} căn', file=sys.stderr)
        res.append((name, rows))
    return res


def fingerprint(tabs):
    import hashlib
    rows = sorted((name, c, m, k, json.dumps(q, sort_keys=True)) for name, rr in tabs for c, m, k, q in rr)
    return hashlib.sha1(json.dumps(rows, ensure_ascii=False).encode()).hexdigest()


def main():
    local = sys.argv[1] if len(sys.argv) > 1 else None
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))); today = now.strftime('%d/%m/%Y')
    try: state = json.load(open(STATE, encoding='utf-8'))
    except Exception: state = {}
    rieng = set()                                     # căn có trên bảng hàng riêng của ít nhất một đại lý (không chỉ quỹ chung)
    loaded, failed, bo, listed, marked, dq_ok, chk_txt, info, ban_info = set(), set(), set(), {}, {}, set(), set(), {}, {}
    for n in CFG['nguon']:
        ten = n['ten']
        if n.get('bo'): loaded.add(ten); bo.add(ten); continue
        if local:
            p = os.path.join(local, n['id'] + '.xlsx')
            data = open(p, 'rb').read() if os.path.exists(p) else None
        else: data = fetch(n['id'])
        if not data: print('BỎ QUA', ten, '(không tải được)', file=sys.stderr); failed.add(ten); continue
        d = nguon_cu.ngay_sua(data)
        if d is not None:
            if d.tzinfo is None: d = d.replace(tzinfo=datetime.timezone.utc)
            if (now - d).days > MOI_NGAY:
                print('BỎ ĐẠI LÝ', ten, '- file sửa lần cuối', d.date(), file=sys.stderr); loaded.add(ten); bo.add(ten); continue
        try: tabs = read_source(n, data)
        except Exception as e: print('BỎ QUA', ten, e, file=sys.stderr); failed.add(ten); continue
        fp = fingerprint(tabs); st = state.get(n['id'], {})
        if st.get('fp') != fp:
            doi = today if st else datetime.datetime.strptime(n.get('sua_cuoi', now.strftime('%Y-%m-%d')), '%Y-%m-%d').strftime('%d/%m/%Y')
            state[n['id']] = {'ten': ten, 'fp': fp, 'doi': doi}
        doi = datetime.datetime.strptime(state[n['id']]['doi'], '%d/%m/%Y').replace(tzinfo=now.tzinfo)
        loaded.add(ten)
        if (now - doi).days > MOI_NGAY:
            print('BỎ ĐẠI LÝ', ten, '- quỹ không đổi từ', state[n['id']]['doi'], file=sys.stderr); bo.add(ten); continue
        for name, rows in tabs:
            dq = name.endswith(':dq'); chung = name.endswith(':chung')
            for code, m, ck, q in rows:
                for k in n.get('bo_cot', ()): q.pop(k, None)
                if m: marked.setdefault(code, set()).add(ten); ban_info.setdefault(code, q); continue
                listed.setdefault(code, set()).add(ten)
                if dq: dq_ok.add(code)
                if not chung: rieng.add(code)
                if ck: chk_txt.add(code)
                info.setdefault(code, []).append((ten, dq, q))
    ok = loaded - failed
    try: prev = json.load(open(OUT, encoding='utf-8'))
    except Exception: prev = {}
    if prev.get('ver') != VER: prev = {}            # đổi nguồn / đổi cách đọc: làm lại từ đầu
    prev = {k: prev.get(k) or {} for k in ('available', 'check', 'sold')}
    nguon_cu.giu_da_ban(prev.get('sold'), ok, marked)

    chot_gia.chuan(info, prev, sanity)              # soát đơn giá, dọn số sai còn lưu

    def merge(code, srcs):
        rows = info.get(code, [])
        dqr = [r for r in rows if r[1]]
        base = dqr or rows
        priced = [r for r in base if r[2].get('gia') or r[2].get('tttd')]
        best = min(priced, key=lambda r: r[2].get('gia') or r[2].get('tttd')) if priced else (base[0] if base else None)
        q0 = best[2] if best else {}
        old = prev['available'].get(code) or prev['check'].get(code) or prev['sold'].get(code) or {}
        q = {'src': sorted(srcs)}
        for k in ('loai', 'dt', 'dtxd', 'tcbg', 'huong'):
            v = q0.get(k) or next((r[2][k] for r in rows if r[2].get(k)), None) or old.get(k)
            if v: q[k] = v
        if q0.get('gia'): q['gia'] = q0['gia']
        bg = {k: q0[k] for k in ('tttd', 'tts', 'vay') if q0.get(k)}
        if not q.get('gia') and bg.get('tttd'): q['gia'] = bg['tttd']
        if bg: q['bg'] = bg
        if dqr: q['quy'] = 'Độc quyền ' + ', '.join(sorted({r[0] for r in dqr}))
        offs = {}
        for t, d, r in rows:
            g = r.get('gia') or r.get('tttd')
            if g and (t not in offs or g < offs[t]['gia']): offs[t] = {'src': t, 'gia': g, **({'tcbg': r['tcbg']} if r.get('tcbg') else {})}
        if len(offs) > 1: q['offers'] = sorted(offs.values(), key=lambda o: o['gia'])
        return q

    avail, check, sold = {}, {}, dict(prev['sold'])
    for c, srcs in listed.items():
        if c in marked and c not in dq_ok: continue
        if c in chk_txt: check[c] = {**merge(c, srcs), 'why': 'bảng hàng ghi Check admin / CĐT thu hồi'}; continue
        if c not in rieng: check[c] = {**merge(c, srcs), 'why': 'chỉ có trong quỹ chung, hỏi admin trước khi báo khách'}; continue
        avail[c] = merge(c, srcs)
    for c in dq_ok:
        if c in marked:
            q = avail.pop(c, None) or merge(c, listed.get(c, []))
            check[c] = {**q, 'why': 'quỹ độc quyền chưa bôi nhưng ' + ', '.join(sorted(marked[c])) + ' bôi đỏ'}
    for c, srcs in marked.items():
        if c in avail or c in check: continue
        old = prev['available'].get(c) or prev['check'].get(c) or {}
        if c not in sold or sold[c].get('why', '').startswith('không còn'):
            sold[c] = {**{k: v for k, v in old.items() if k not in ('why', 'bg', 'offers', 'quy')}, 'since': today,
                       'why': 'đại lý bôi đỏ / ghi đã bán: ' + ', '.join(sorted(srcs))}
    for k in ('available', 'check'):
        for c, q in prev[k].items():
            if c in avail or c in check or c in marked: continue
            srcs = set(q.get('src', []))
            if srcs & failed:                        # nguồn tải lỗi -> giữ tối đa 2 ngày rồi gỡ
                giu = q.get('giu', today)
                if (now.date() - datetime.datetime.strptime(giu, '%d/%m/%Y').date()).days <= 2:
                    (avail if k == 'available' else check)[c] = {**q, 'giu': giu}
                continue
            if srcs <= bo: continue                  # cả đại lý bị bỏ vì bảng hàng cũ -> chỉ gỡ, không ghi đã bán
            sold[c] = {**{x: v for x, v in q.items() if x not in ('why', 'offers', 'quy', 'giu')}, 'since': today,
                       'why': 'không còn hiện trên bảng hàng đại lý'}
    for c, q in ban_info.items():
        if c in sold:
            for k in ('loai', 'dt', 'dtxd', 'tcbg', 'gia'):
                if q.get(k) and not sold[c].get(k): sold[c][k] = q[k]
    for c in list(sold):
        if sold[c].get('why') == 'báo thủ công': avail.pop(c, None); check.pop(c, None); continue
        if c in avail or c in check: del sold[c]
    for kho in (avail, check, sold):                 # diện tích đất lấy thống nhất theo mặt bằng
        for c, q in kho.items():
            if c in MB and MB[c][4]: q['dt'] = f'{MB[c][4]:g}'.replace('.', ',')
    pick = lambda d: dict(sorted(d.items()))
    out = {'ver': VER, 'updated': now.strftime('%H:%M %d/%m/%Y'), 'doc_duoc': sorted(ok - bo), 'available': pick(avail), 'check': pick(check), 'sold': pick(sold)}
    try: p = json.load(open(OUT, encoding='utf-8'))
    except Exception: p = {}
    changed = {k: p.get(k) for k in ('available', 'check', 'sold')} != {k: out[k] for k in ('available', 'check', 'sold')}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'còn {len(avail)} · check {len(check)} · đã bán {len(sold)}')
    json.dump(state, open(STATE, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(('THAY ĐỔI' if changed else 'KHÔNG ĐỔI'), f'đọc được {len(ok)}/{len(CFG["nguon"])} nguồn; lỗi: {sorted(failed)}')


if __name__ == '__main__':
    main()
