#!/usr/bin/env python3
"""Lô thấp tầng Vinhomes Grand Park có mã căn, mẫu nhà, diện tích đất: du-an/Vinhomes-Grand-Park/lo.json
Nguồn: tổng mặt bằng The Manhattan Glory của chủ đầu tư (TMB-fullsize.pdf, 12521 x 7468), số chép đúng nhãn in trên từng lô.
khoi.txt: khung 69 khối shophouse (mét); day.txt: đường, số đầu, số cuối, mẫu, diện tích; bt.txt: khung biệt thự; ma.txt: mã, mẫu, diện tích biệt thự
(dòng chỉ có mã = song lập lặp đều, quy luật trong hàm mac). Chạy: python3 tools/grand-park/build.py"""
import json, os, re, collections
H = os.path.dirname(os.path.abspath(__file__)); DA = H + '/../../du-an/Vinhomes-Grand-Park/'
rd = lambda f: [l.split() if f != 'khoi.txt' else l.strip().split(',') for l in open(f'{H}/{f}') if l.strip()]
nhan = lambda s: [x for p in s.split(',') for x in [p.split('*')[0]] * int((p.split('*') + ['1'])[1])]
L = []
K = {int(r[0]): [float(x) for x in r[2:10]] for r in rd('khoi.txt')}
for i, d, a, b, m, s in rd('day.txt'):
    a, b = int(a), int(b); st = 2 if b > a else -2; so = list(range(a, b + st, st)); m, s = nhan(m), nhan(s); n = len(so); assert n == len(m) == len(s), (d, a, b, n, len(m), len(s))
    q = K[int(i)]; P = [q[j:j + 2] for j in (0, 2, 4, 6)]; tr = lambda p, r, t: [round(p[k] + (r[k] - p[k]) * t, 1) for k in (0, 1)]
    for j in range(n): L.append([f'{d}-{so[j]:02d}', 'S', int(s[j]), m[j], tr(P[0], P[1], j / n) + tr(P[0], P[1], (j + 1) / n) + tr(P[3], P[2], (j + 1) / n) + tr(P[3], P[2], j / n)])
def mac(ma):  # song lập, boutique lặp đều
    d, n = ma.rsplit('-', 1); n = int(n); r = n % 4
    if d == 'NX-LP': return 'SL-01-SH' + ('-M' if r == 0 else ''), 200
    if d == 'M2' and n < 40: return ('SL-01-M.A' if r == 1 else 'SL-01.A'), 200
    if d == 'M2': return ('SL-02-M' if r == 1 else 'SL-02'), 250
    if d == 'M6': return ('SL-01-M.A' if r == 2 else 'SL-01.A'), 200
    if d == 'T20': return ('SL-01-M' if r == 1 else 'SL-01'), 200
    if d == 'V3': return ('SL-01-M' if r == 2 else 'SL-01'), 200
    raise SystemExit(ma)
B = {}
for t in open(H + '/bt.txt').read().split():
    m = re.match(r'(\d+)([BDLP])(.*)', t); v = [float(x) for x in m[3].split(',')]; B[int(m[1])] = (m[2], v)
for r in rd('ma.txt'):
    k, v = B.pop(int(r[0])); mau, dt = (r[2], int(r[3])) if len(r) > 2 else mac(r[1]); a, b, d = v[:2], v[2:4], v[4:]
    L.append([r[1], k, dt, mau, v[:4] + [round(b[0] + d[0] - a[0], 1), round(b[1] + d[1] - a[1], 1)] + d])
assert not B, B
c = collections.Counter(x[0] for x in L); assert max(c.values()) == 1, [k for k in c if c[k] > 1]
if __name__ == '__main__':
    g = collections.defaultdict(set)
    for x in L: d, n = x[0].rsplit('-', 1); g[d, int(n) % 2].add(int(n))
    for k, v in sorted(g.items()): mi = [n for n in range(min(v), max(v) + 1, 2) if n not in v]; print(k, min(v), max(v), len(v), 'THIẾU' if mi else '', mi or '')
    print(len(L), collections.Counter(x[1] for x in L))
    # diện tích in trên bản vẽ phải lớn hơn diện tích khối nhà
    for x in L:
        p = x[4]; A = abs(sum(p[j] * p[(j + 3) % 8] - p[(j + 2) % 8] * p[j + 1] for j in range(0, 8, 2))) / 2
        if not .3 < A / x[2] < 1.02: print('soi lại', x[0], x[2], round(A))
    json.dump(L, open(DA + 'lo.json', 'w'), ensure_ascii=False, separators=(',', ':'))
