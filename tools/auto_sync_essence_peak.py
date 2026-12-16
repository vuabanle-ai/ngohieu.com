#!/usr/bin/env python3
"""Tự cập nhật quỹ căn sa bàn Lumière Essence Peak (Y2 = Peak I, Y3 = Peak II) từ các đại lý trong tab LEK của CHECK ĐL HUONG.

tools/nguon_essence_peak.py đọc từng đại lý, cách ghép ghi ở hàm gop. Danh sách căn, diện tích: tools/essence-peak-can.json (cố định).
KHÔNG dùng bảng hàng Joy Homes: anh Hiếu báo 17/12/2026 Joy Homes không còn làm F1 Masterise.
Không ghi tên đại lý ra chữ trên web.  Dùng: python3 tools/auto_sync_essence_peak.py [thư_mục_thử chứa <id>.xlsx]
"""
import datetime, json, os, sys
import nguon_essence_peak

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Lumiere-Essence-Peak', 'quy-hang.json')
LAU = 30      # bảng của đại lý không đổi quá số ngày này thì căn chỉ để Check, không ghi còn hàng
CAN = os.path.join(ROOT, 'tools', 'essence-peak-can.json')


def gop(can, nguon):
    """Ghép các đại lý còn cập nhật.
    Còn hàng : có trong quỹ độc quyền ghi chính sách 4 tháng gần nhất, bảng có đổi trong 30 ngày; hoặc hai bảng tầng quỹ chung cùng đang ghi giá.
    Check    : chỉ bảng tầng chính (chinh: 1) còn ghi giá; bảng đại lý quá 30 ngày không đổi; đại lý ghi check admin hoặc không ghi chính sách; nơi này còn, nơi khác bôi đỏ;
               quỹ độc quyền ghi chính sách cũ nhưng bảng tầng vẫn còn.
    Bỏ       : căn chỉ có ở bảng tầng phụ; quỹ đại lý ghi chính sách cũ hơn 4 tháng mà không nơi nào khác còn."""
    lau = lambda c: (nguon_essence_peak.NAY.date() - datetime.date.fromisoformat(c['doi'])).days > LAU
    chinh = {t for t, c in nguon.items() if c.get('chinh')}; X = {k: {} for k in ('con', 'check', 'cu', 'ban')}; luoi, thuan, G, gl = {}, {}, {}, {}
    for ten, c in nguon.items():
        for m, st, q, tho in c['dong']:
            if m not in can: print('bỏ mã lạ', m, ten, file=sys.stderr); continue
            if st == 'con' and lau(c): st = 'check'
            X[st].setdefault(m, []).append(ten)
            if st in ('con', 'check') and q: G.setdefault(m, []).append(((st == 'con', 'gia' in q, len(q)), q))
            if tho: thuan.setdefault(m, tho)
        for m, g in c['luoi'].items():
            if m not in can: continue
            luoi.setdefault(m, []).append(ten)
            if c.get('luoi_vat'): gl[m] = g
    for c in nguon.values():
        for m, g in (c.get('thuan') or {}).items(): thuan.setdefault(m, g)
    av, ck = {}, {}
    for m in sorted(set(X['con']) | set(X['check']) | set(luoi)):
        rieng = m in X['con'] or m in X['check']
        if m in X['ban'] and not rieng: continue      # đại lý giữ căn đã bôi đỏ, bảng tầng chưa kịp xóa
        if not rieng and not set(luoi[m]) & chinh: continue
        g = max(G[m], key=lambda x: x[0])[1] if m in G else {}
        hop = lambda x: all(a <= g[k] / x <= b for k, (a, b) in nguon_essence_peak.KHOANG.items() if k in g)
        if 'gia' not in g and gl.get(m) and hop(gl[m]) and (not thuan.get(m) or 1.09 <= gl[m] / thuan[m] <= 1.14): g = {**g, 'gia': gl[m]}
        con = m in X['con'] or (len(luoi.get(m, [])) > 1 and m not in X['cu'])
        x = {**can[m], **g, 'src': list(dict.fromkeys(X['con'].get(m, []) + X['check'].get(m, []) + luoi.get(m, [])))}
        (av if con and m not in X['ban'] else ck)[m] = x
    return av, ck, X['ban']


def main():
    tang = json.load(open(CAN, encoding='utf-8'))['tang']
    can = {f'{toa}-{f:02d}-{c[0]}': {'loai': c[1], 'dt': c[3], 'tang': f} for toa, ns in tang.items() for n in ns for f in n['t'] for c in n['c']}
    nguon, cache = nguon_essence_peak.doc(sys.argv[1] if len(sys.argv) > 1 else None)
    av, ck, ban = gop(can, nguon)
    if not av: raise SystemExit('Không đọc được căn nào, giữ nguyên')
    nguon_essence_peak.luu(cache)
    cu = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
    nay = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7)))
    sd = {m: v for m, v in (cu.get('sold') or {}).items() if m in can and m not in av and m not in ck}
    for k in ('available', 'check'):
        for m, v in (cu.get(k) or {}).items():
            # chỉ coi là đã bán khi đại lý từng có căn vẫn đang được đọc; căn chỉ của nguồn đã bỏ thì gỡ khỏi trang, không ghi đã bán
            if m in can and m not in av and m not in ck and m not in ban and set(v.get('src') or []) & set(nguon):
                sd[m] = {**can[m], **({'gia': v['gia']} if v.get('gia') else {}), 'since': nay.strftime('%d/%m/%Y')}
    for m in ban:
        if m in can and m not in av and m not in ck: sd[m] = {**can[m], 'why': 'đại lý bôi đỏ: ' + ', '.join(ban[m]), **({'since': sd[m]['since']} if sd.get(m, {}).get('since') else {})}
    s = lambda d: dict(sorted(d.items())); os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump({'updated': nay.strftime('%H:%M %d/%m/%Y'), 'tang': tang, 'available': s(av), 'check': s(ck), 'sold': s(sd)}, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(can)} căn · {len(av)} còn ({sum("gia" in v for v in av.values())} có giá) · {len(ck)} check · {len(sd)} đã bán')


if __name__ == '__main__': main()
