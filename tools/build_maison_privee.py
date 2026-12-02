"""Dựng du-an/Maison-Privee/can-ho.json từ file báo giá CĐT (sheet ẩn 'Unit List').

Chạy: python3 tools/build_maison_privee.py <duong-dan-file-Quotation.xlsx>
Mỗi căn: mã, loại, GFA, NFA, bàn giao, LUR (tiền SDĐ tạm tính), vị trí cột trên bảng tầng (p) và số cột chiếm (w).
"""
import json, sys, os, openpyxl

# Vị trí cột (stack) trên bảng tầng – theo tổng mặt bằng điển hình của CĐT
M_TYP = {f'{i:02d}': i for i in range(1, 11)}            # tầng 04-12, 14-19, 21-34: căn 01..10
M_SPEC = {
    '03': {'01': 9, '02': 10},                              # tầng 3: 2 căn 3BR+MA ở vị trí 09-10
    '13': {'01': 1, '02': 2, '03': 3, '04': 6, '05': 7, '06': 8, '07': 9, '08': 10},
    '20': {'01': 6, '02': 7, '03': 8, '04': 9, '05': 10},
    '35': {'01': (1, 4), '02': (5, 4), '03': (9, 2)},
}
P_TYP = {f'{i:02d}': i for i in range(1, 7)}               # tầng 03-19: căn 01..06
P_2_20 = {'01': 3, '02': 4, '03': 5, '04': 6}
P_EVEN = {'01': 1, '02': 2, '03': 5, '04': 6}              # tầng chẵn 22-34 (DP chiếm tầng trên vị trí 3-4)
P_35 = {'01': (3, 2), '02': (5, 2)}


def pos(toa, f, u):
    n = int(f)
    if toa == 'M':
        v = M_SPEC.get(f, M_TYP).get(u)
    else:
        if n == 35: v = P_35.get(u)
        elif n in (2, 20): v = P_2_20.get(u)
        elif n >= 22 and n % 2 == 0: v = P_EVEN.get(u)
        else: v = P_TYP.get(u)
    if v is None: raise SystemExit(f'Không xếp được vị trí {toa}.{f}-{u}')
    return v if isinstance(v, tuple) else (v, 1)


def main(src):
    wb = openpyxl.load_workbook(src, data_only=True)
    out = []
    for r in wb['Unit List'].iter_rows(min_row=2, values_only=True):
        if not r[0]: continue
        ma, loai, gfa, nfa, bg, lur = r[:6]
        toa, rest = ma.split('.'); f, u = rest.split('-')
        p, w = pos(toa, f, u)
        out.append({'ma': ma, 'toa': toa, 'f': f, 'u': u, 'l': loai.strip(), 'gfa': round(gfa, 2), 'nfa': round(nfa, 2),
                    'bg': 'tho' if 'thô' in bg.lower() else 'ht', 'lur': round(lur), 'p': p, 'w': w})
    dst = os.path.join(os.path.dirname(__file__), '..', 'du-an', 'Maison-Privee', 'can-ho.json')
    json.dump({'nguon': os.path.basename(src), 'can': out}, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(out), 'căn ->', dst)


if __name__ == '__main__':
    main(sys.argv[1])
