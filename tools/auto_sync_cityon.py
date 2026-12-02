#!/usr/bin/env python3
"""Cập nhật quỹ căn sa bàn The Cityon – Imperia Ocean City (Ocean Park 3) (GitHub Actions mỗi 5 phút).

Nguồn: sheet "JH - BẢNG HÀNG THE CITYON" của Joy Homes (công khai):
  - tab "TÒA A2": bảng tầng × căn, nhiều khối tiêu đề (tầng 02–31, 32–34, 35 có bộ căn / loại / DT khác nhau).
    Ô có giá (triệu, gồm VAT chưa KPBT) = còn hàng, ô trống = đã bán / khóa; "*2931" hoặc ô xanh lá = độc quyền.
  - tab "BẢNG HÀNG ĐỘC QUYỀN": quỹ căn độc quyền Joy Homes, có giá TTS / TTTĐ / vay 70% và quà tặng.
Đọc qua trang htmlview (giữ màu ô), không cần thư viện ngoài.
Ghi du-an/Imperia-The-Cityon/quy-hang.json:
  toa: {A2: {cot:[{c,tt,h,l,v}], tang:[...], o:[[giá triệu | 0 hết | -giá độc quyền | null không có căn]],
             k:[chỉ số khối của từng tầng], khoi:[{mã căn: {l, tt}}]}}
  dq: {mã: {gia, gia_qt, tts, tttd, vay, tcbg, note}}   (quỹ độc quyền Joy Homes)
  available / sold  (cho tools/bien_dong.py)
Dùng:  python3 tools/auto_sync_cityon.py [thư_mục_html_thử: A2.html, DQ.html]
"""
import html as H, json, os, re, sys, datetime, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Imperia-The-Cityon', 'quy-hang.json')
SHEET = '1eGSX9KpkPCe7wEnvNWvzqhSftJnI9sxVXEAnuNcjQjM'
TABS = {'A2': 445445934}
TAB_DQ = 0
UA = {'User-Agent': 'Mozilla/5.0 ngohieu-sync'}
TANG = re.compile(r'^\d{1,2}[A-Z]?$')
MA = re.compile(r'^(A\d)\.(\d{2}A?)(\d{2}A?)$')


def tai(ten, gid, thu_muc=None):
    if thu_muc:
        return open(os.path.join(thu_muc, ten + '.html'), encoding='utf-8').read()
    u = f'https://docs.google.com/spreadsheets/d/{SHEET}/htmlview/sheet?headers=false&gid={gid}'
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
    if s == '3PNL': return '3PN'
    return s


def so(s):
    try: return float(str(s).replace(',', '.'))
    except Exception: return None


def nhan(r):
    return re.sub(r'\s+', '', r[0][0].upper()) if r and r[0] else ''


def la_xanh(bg):
    m = re.match(r'#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})', bg or '')
    if not m: return False
    r, g, b = (int(x, 16) for x in m.groups())
    return g > 180 and r < 120 and b < 120


def doc_toa(toa, t):
    rows = bang(t)
    cot, cmap, tang, o, kk, khoi = [], {}, [], [], [], []
    blk = None                                  # {'idx': [(cột, mã)], 'l':{}, 'tt':{}}
    for r in rows:
        n = nhan(r)
        if n.startswith('TẦNG/CĂN'):
            idx = [(i, r[i][0]) for i in range(1, len(r)) if r[i][0] and 'TẦNG' not in r[i][0].upper()]
            blk = {'idx': idx, 'l': {}, 'tt': {}, 'h': {}, 'v': {}}
            khoi.append(blk)
            continue
        if blk is None: continue
        if n.startswith('LOẠI'):
            blk['l'] = {c: loai(r[i][0]) for i, c in blk['idx'] if i < len(r)}
        elif n.startswith('DTTT') or n.startswith('DTTHÔNG'):
            blk['tt'] = {c: so(r[i][0]) for i, c in blk['idx'] if i < len(r)}
        elif n.startswith('HƯỚNG'):
            blk['h'] = {c: r[i][0] for i, c in blk['idx'] if i < len(r)}
        elif n.startswith('VIEW'):
            last = ''
            for i in range(1, max(i for i, _ in blk['idx']) + 1):
                if i < len(r) and r[i][0] and r[i][0].upper() != 'VIEW': last = r[i][0]
                for j, c in blk['idx']:
                    if j == i: blk['v'][c] = last
        elif TANG.match(r[0][0] if r else ''):
            if not cot:                         # khối đầu tiên = bộ cột chuẩn
                for _, c in blk['idx']:
                    cmap[c] = len(cot)
                    cot.append({'c': c, 'tt': blk['tt'].get(c), 'h': blk['h'].get(c, ''), 'l': blk['l'].get(c, ''), 'v': blk['v'].get(c, '')})
            for _, c in blk['idx']:
                if c not in cmap:
                    cmap[c] = len(cot); cot.append({'c': c, 'tt': blk['tt'].get(c), 'h': '', 'l': blk['l'].get(c, ''), 'v': ''})
                    for h in o: h.append(None)
            hang = [None] * len(cot)
            for i, c in blk['idx']:
                v, bg = r[i] if i < len(r) else ('', '')
                dq = '*' in v or la_xanh(bg)
                nn = re.sub(r'[^\d]', '', v)
                g = int(nn) if nn else 0
                if g and g < 100: g = 0
                hang[cmap[c]] = -g if (g and dq) else g
            tang.append(r[0][0]); o.append(hang); kk.append(khoi.index(blk))
    if not cot: raise ValueError(f'{toa}: không thấy dòng TẦNG / CĂN')
    # khối: chỉ ghi phần khác bộ cột chuẩn (loại / DT)
    kh = []
    for b in khoi:
        d = {}
        for _, c in b['idx']:
            base = cot[cmap[c]] if c in cmap else {}
            l, tt = b['l'].get(c, ''), b['tt'].get(c)
            if l != base.get('l') or tt != base.get('tt'): d[c] = {'l': l, 'tt': tt}
        kh.append({'c': [c for _, c in b['idx']], 'x': d})
    return {'cot': cot, 'tang': tang, 'o': o, 'k': kk, 'khoi': kh}


def tien(s):
    n = re.sub(r'[^\d]', '', s or '')
    return int(n) if n else 0


def doc_dq(t):
    """Tab BẢNG HÀNG ĐỘC QUYỀN -> {mã: {...}} (giá đồng; TTS/TTTĐ/vay triệu)."""
    rows = bang(t)
    hdr, out = None, {}
    for r in rows:
        txt = [re.sub(r'\s+', ' ', c[0]).strip().upper() for c in r]
        if any(x == 'MÃ CĂN' for x in txt):
            hdr = txt; continue
        if not hdr: continue
        def col(p, start=0):
            for i, x in enumerate(hdr):
                if i >= start and x.startswith(p): return i
        def v(i): return r[i][0] if i is not None and i < len(r) else ''
        ma = re.sub(r'\s+', '', v(col('MÃ CĂN')).upper())
        if not MA.match(ma): continue
        gia = tien(v(col('GIÁ GỒM VAT VÀ'))) or tien(v(col('GIÁ GỒM VAT')))
        if not gia: continue
        qt = tien(v(col('GIÁ GỒM VAT VÀ CHƯA KPBT ĐÃ TRỪ')))
        e = {'gia': gia, 'l': loai(v(col('LOẠI CĂN'))), 'tt': so(v(col('DT'))) }
        if qt and qt != gia: e['gia_qt'] = qt
        for k, p in (('tts', 'GIÁ TTS'), ('tttd', 'GIÁ TTTĐ'), ('vay', 'GIÁ VAY')):
            x = tien(v(col(p)))
            if x: e[k] = x
        for k, p in (('tcbg', 'TCBG'), ('note', 'NOTE')):
            x = v(col(p)).strip()
            if x: e[k] = x
        out[ma] = e
    return out


def main():
    thu = sys.argv[1] if len(sys.argv) > 1 else None
    toa = {k: doc_toa(k, tai(k, g, thu)) for k, g in TABS.items()}
    try:
        dq = doc_dq(tai('DQ', TAB_DQ, thu))
    except Exception as ex:
        print('Không đọc được tab độc quyền:', ex); dq = {}
    # căn độc quyền: đánh dấu trên bảng tầng (thêm vào nếu bảng tầng đang để trống)
    for ma, e in dq.items():
        k, f, c = MA.match(ma).groups()
        d = toa.get(k)
        if not d or f not in d['tang']: continue
        j = next((j for j, x in enumerate(d['cot']) if x['c'] == c), None)
        i = d['tang'].index(f)
        if j is None or d['o'][i][j] is None: continue
        d['o'][i][j] = -round(e['gia'] / 1e6)
    av, sold = {}, {}
    for k, d in toa.items():
        for f, hang, ki in zip(d['tang'], d['o'], d['k']):
            for c, g in zip(d['cot'], hang):
                if g is None: continue
                ma = f'{k}.{f}{c["c"]}'
                x = d['khoi'][ki]['x'].get(c['c'], {})
                if g:
                    av[ma] = {'loai': x.get('l') or c['l'], 'dt': x.get('tt') or c['tt'], 'gia': abs(g) * 1_000_000, **({'dq': 1} if g < 0 else {})}
                else:
                    sold[ma] = {}
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    out = {'ver': 1, 'updated': now.strftime('%H:%M %d/%m/%Y'),
           'nguon': 'Bảng hàng Joy Homes The Cityon – giá gồm VAT, chưa KPBT', 'toa': toa, 'dq': dq,
           'available': av, 'check': {}, 'sold': sold}
    old = None
    if os.path.exists(OUT):
        try: old = json.load(open(OUT, encoding='utf-8'))
        except Exception: pass
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    same = old and {k: old.get(k) for k in ('toa', 'dq', 'available', 'sold')} == {k: out[k] for k in ('toa', 'dq', 'available', 'sold')}
    print(('KHÔNG ĐỔI' if same else 'THAY ĐỔI') + f': còn {len(av)} căn (độc quyền {sum(1 for v in av.values() if v.get("dq"))}), hết {len(sold)} căn')


if __name__ == '__main__':
    main()
