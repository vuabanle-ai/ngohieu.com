#!/usr/bin/env python3
"""Dựng du-an/Masteri-Lakeside/toa.json từ bảng tầng × căn của đại lý (3 tab "L1 (Z34)", "L2 (U38)", "L3 (U38A)").

Đầu vào: kết quả Google Sheets API (spreadsheets.get, includeGridData, các trường formattedValue +
effectiveFormat.backgroundColor) và phần merges của 3 tab, lưu thành 2 tệp JSON:
    python3 tools/build_masteri_lakeside.py grid.json merges.json
Chép đúng số in trên bảng tầng: số căn, diện tích thông thủy, hướng ban công, loại căn, view (ô gộp nhiều cột
thì áp cho mọi cột trong ô gộp). Tầng 38 tòa L2, L3 là tầng Penthouse có dãy số căn và diện tích riêng.
Ô nền màu "Đã bán" (f5ece4) ghi vào "ban"; trạng thái trên web lấy quy-hang.json của sa bàn Ocean Park 1 trước.
"""
import json, re, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Masteri-Lakeside', 'toa.json')
TOA = {'L1 (Z34)': ('L1', 'Z34', 'The Liberty'), 'L2 (U38)': ('L2', 'U38', 'The Harmony'), 'L3 (U38A)': ('L3', 'U38A', 'The Majesty')}
BAN = 'f5ece4'
LOAI = {'STU': 'Studio', 'STUDIO': 'Studio', '1BR': '1PN', '1BR+': '1PN+', '2BR': '2PN', '2BR+': '2PN+', '3BR': '3PN', 'PENHOUSE': 'Penthouse', 'PENTHOUSE': 'Penthouse'}
HUONG = {'TB': 'Tây Bắc', 'TN': 'Tây Nam', 'ĐB': 'Đông Bắc', 'ĐN': 'Đông Nam'}


def mau(c):
    b = (c or {}).get('effectiveFormat', {}).get('backgroundColor')
    return '%02x%02x%02x' % tuple(int(round(b.get(k, 0) * 255)) for k in ('red', 'green', 'blue')) if b else ''


def gt(c): return ((c or {}).get('formattedValue') or '').strip()


def loai(s):
    k = re.sub(r'\s+', '', s.upper())
    return LOAI.get(k, s.strip())


def huong(s):
    p = [x.strip() for x in re.split(r'\s*-\s*', s.strip()) if x.strip()]
    return ' – '.join(HUONG.get(x.upper(), x) for x in p)


def so(s):
    try: return float(s.replace(',', '.'))
    except ValueError: return None


def main(grid_p, merge_p):
    grid = {s['properties']['title']: s['data'][0]['rowData'] for s in json.load(open(grid_p))['content']['sheets']}
    merges = {s['properties']['title']: s.get('merges', []) for s in json.load(open(merge_p))['content']['sheets']}
    out = []
    for title, (tid, ma, ten) in TOA.items():
        rows = [[c for c in r.get('values', [])] for r in grid[title]]
        G = lambda i, j: rows[i][j] if i < len(rows) and j < len(rows[i]) else {}
        hdr = [i for i, r in enumerate(rows) if r and gt(r[0]) == 'TẦNG/CĂN']
        def mo_ta(h):
            """Đọc 4 dòng dưới dòng TẦNG/CĂN: DT, (Hướng), Loại, (View)."""
            cols = [j for j in range(1, len(rows[h]) - 1) if gt(G(h, j)) and gt(G(h, j)) != 'TẦNG/CĂN']
            info = {j: {'so': gt(G(h, j))} for j in cols}
            for i in range(h + 1, h + 5):
                nhan = gt(G(i, 0)).lower()
                f = 'dt' if nhan.startswith('dt') else 'huong' if nhan.startswith('hướng') else 'loai' if nhan.startswith('loại') else 'view' if nhan.startswith('view') else None
                if not f: break
                val = {j: gt(G(i, j)) for j in range(1, len(rows[h]))}
                if f == 'view':   # ô gộp: áp cho mọi cột
                    for m in merges[title]:
                        if m['startRowIndex'] == i:
                            for j in range(m['startColumnIndex'], m['endColumnIndex']): val[j] = val.get(m['startColumnIndex'], '')
                for j in cols:
                    v = val.get(j, '')
                    if not v: continue
                    info[j][f] = so(v) if f == 'dt' else loai(v) if f == 'loai' else huong(v) if f == 'huong' else re.sub(r'\s+', ' ', v)
            return cols, info
        c0, i0 = mo_ta(hdr[0])
        dien = [r for r in range(hdr[0] + 1, len(rows)) if rows[r] and re.fullmatch(r'\d{1,2}', gt(rows[r][0]))]
        tang, ban, dac = [], [], {}
        alt = mo_ta(hdr[1]) if len(hdr) > 1 else None
        for r in dien:
            t = int(gt(rows[r][0]))
            cols, info = (alt if (alt and r > hdr[1]) else (c0, i0))
            tang.append(t)
            if alt and r > hdr[1]:   # tầng khác dãy căn: ghi cột bắt đầu (x) và số cột chiếm (w) theo ô gộp của dòng TẦNG/CĂN
                rong = {m['startColumnIndex']: m['endColumnIndex'] - m['startColumnIndex'] for m in merges[title] if m['startRowIndex'] == hdr[1]}
                dac[str(t)] = [{**info[j], 'x': c0.index(j), 'w': rong.get(j, 1)} for j in cols]
            for j in cols:
                if mau(G(r, j)) == BAN: ban.append(f'{ma}-{t:02d}-{info[j]["so"]}')
        out.append({'id': tid, 'ma': ma, 'ten': ten, 'tang': tang, 'can': [i0[j] for j in c0], 'dac': dac, 'ban': ban})
        print(f'{tid} {ten}: tầng {tang[0]}–{tang[-1]} ({len(tang)} tầng), {len(c0)} căn/tầng điển hình, {len(ban)} ô đã bán', file=sys.stderr)
    nguon = 'Bảng tầng × căn tòa L1, L2, L3 của đại lý F1, cập nhật 19/12/2026'
    json.dump({'nguon': nguon, 'toa': out}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main(*sys.argv[1:3])
