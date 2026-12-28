"""Xuất quỹ hàng của từng sa bàn ra CSV để Google Sheet "Bảng hàng tổng hợp các dự án"
đọc bằng IMPORTDATA (tự cập nhật). Mỗi dự án một file, cộng file tong-hop.csv.

Chạy: python3 tools/xuat_bang_tong_hop.py
"""
import csv, json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'bang-hang-tong-hop')

DU_AN = [
    ('pho-hien', 'Phố Hiến Heritage (Happy Home)', 'du-an/Happy-Home-Pho-Hien/quy-hang.json'),
    ('ocean-park-2-3', 'Vinhomes Ocean Park 2 & 3', 'du-an/Ocean-City/quy-hang.json'),
    ('hai-van-bay-dao-ngoc', 'Vinhomes Hải Vân Bay – Đảo Ngọc', 'du-an/Vinhomes-Hai-Van-Bay/quy-hang.json'),
    ('hai-van-bay-vinh-may', 'Vinhomes Hải Vân Bay – Vịnh Mây', 'du-an/Vinhomes-Hai-Van-Bay/quy-hang-vinh-may.json'),
    ('hai-van-bay-bach-van', 'Vinhomes Hải Vân Bay – Bạch Vân', 'du-an/Vinhomes-Hai-Van-Bay/quy-hang-bach-van.json'),
    ('co-loa', 'Vinhomes Global Gate – Cổ Loa', 'du-an/Vinhomes-Global-Gate-Co-Loa/quy-hang.json'),
    ('dan-phuong', 'Vinhomes Wonder City – Đan Phượng', 'du-an/Vinhomes-Wonder-City-Dan-Phuong/quy-hang.json'),
    ('ha-long', 'Vinhomes Global Gate Hạ Long', 'du-an/Vinhomes-Global-Gate-Ha-Long/quy-hang.json'),
    ('can-gio', 'Vinhomes Green Paradise Cần Giờ', 'du-an/Vinhomes-Green-Paradise-Can-Gio/quy-hang.json'),
    ('saigon-park', 'Vinhomes Saigon Park', 'du-an/Vinhomes-Saigon-Park/quy-hang.json'),
    ('alumi', 'Alluvia City – Alumi', 'du-an/Alluvia-City/quy-hang-alumi.json'),
    ('fullton', 'The Fullton Regal', 'du-an/The-Fullton-Regal/quy-hang.json'),
    ('elegant-park', 'Elegant Park – MIK Thạch Bàn', 'du-an/Elegant-Park-Thach-Ban/quy-hang.json'),
    ('windsor', 'The Windsor Collection', 'du-an/The-Windsor-Collection/quy-hang.json'),
    ('parkland', 'The Parkland – Imperia Ocean City', 'du-an/The-Parkland/quy-hang.json'),
    ('lumiere-ocean-crest', 'Lumière Ocean Crest', 'du-an/Lumiere-Ocean-Crest/quy-hang.json'),
    ('lumiere-essence-peak', 'Lumière Essence Peak – Cổ Loa', 'du-an/Lumiere-Essence-Peak/quy-hang.json'),
    ('sky-park', 'Imperia Sky Park – An Khánh', 'du-an/Imperia-Sky-Park/quy-hang.json'),
    ('cityon', 'The CityOn – Imperia Ocean City', 'du-an/Imperia-The-Cityon/quy-hang.json'),
    ('imperia-holiday', 'Imperia Holiday Hạ Long', 'du-an/Imperia-Holiday-Ha-Long/quy-hang.json'),
    ('hanoi-signature', 'Hanoi Signature', 'du-an/Hanoi-Signature/quy-hang.json'),
    ('harbor-skyline', 'The Harbor Skyline Vũ Yên', 'du-an/The-Harbor-Skyline-Vu-Yen/quy-hang.json'),
    ('hanoi-seasons-garden', 'Lumière Hanoi Seasons Garden – The Bloom', 'du-an/Lumiere-Hanoi-Seasons-Garden/quy-hang.json'),
    ('lumiere-prime-hills', 'Lumière Prime Hills – Cổ Loa', 'du-an/Lumiere-Prime-Hills/quy-hang.json'),
    ('masteri-grand-avenue', 'Masteri Grand Avenue – Cổ Loa', 'du-an/Masteri-Grand-Avenue/quy-hang.json'),
    ('the-magnolia', 'The Magnolia – Khai Sơn City', 'du-an/The-Magnolia/quy-hang.json'),
    ('sunshine-legend', 'Sunshine Legend City', 'du-an/Sunshine-Legend-City/quy-hang.json'),
    ('matrix-one', 'The Matrix One Premium', 'du-an/The-Matrix-One/quy-hang.json'),
    ('maison-privee', 'Maison Privée', 'du-an/Maison-Privee/quy-hang.json'),
]

COT = ['Mã căn', 'Tình trạng', 'Loại căn', 'Phân khu / Tòa', 'Diện tích (m²)', 'DTXD (m²)',
       'TCBG', 'Hướng', 'Giá (đ)', 'Quỹ hàng đại lý', 'Ghi chú', 'Đã bán từ ngày']
TT = {'available': 'Còn hàng', 'check': 'Check hàng', 'sold': 'Đã bán'}


def so(x):
    if x in (None, '', '#N/A'):
        return ''
    return str(x).replace(',', '.')


def dong(ma, k, v):
    if isinstance(v, list):          # Phố Hiến: còn hàng = danh sách đại lý
        v = {'src': v}
    if not isinstance(v, dict):
        v = {}
    dl = list(v.get('src') or [])
    dq = v.get('dq')
    for x in (dq if isinstance(dq, list) else []):
        if x not in dl:
            dl.append(x)
    quy = v.get('quy') or ''
    if not dl and quy.startswith('Độc quyền '):
        dl = [quy[len('Độc quyền '):]]
    ghi = v.get('why') or ''
    if quy and quy not in ghi:
        ghi = (quy + ('; ' + ghi if ghi else ''))
    if isinstance(v.get('boi_do'), list) and v['boi_do']:
        ghi = (ghi + '; ' if ghi else '') + 'Đại lý khác bôi đỏ: ' + ', '.join(v['boi_do'])
    gia = v.get('gia')
    return [ma, TT[k], v.get('loai') or '', v.get('khu') or v.get('toa') or '', so(v.get('dt')),
            so(v.get('dtxd')), v.get('tcbg') or '', v.get('huong') or '',
            gia if isinstance(gia, (int, float)) and gia > 0 else '',
            ', '.join(dl), ghi, v.get('since') or '']


def main():
    os.makedirs(OUT, exist_ok=True)
    tong = [['Dự án', 'Còn hàng', 'Check hàng', 'Đã bán', 'Tổng căn', 'Cập nhật', 'File dữ liệu']]
    for slug, ten, path in DU_AN:
        f = os.path.join(ROOT, path)
        if not os.path.exists(f):
            continue
        d = json.load(open(f, encoding='utf-8'))
        rows, dem = [], {}
        gia_rieng = d.get('price') if isinstance(d.get('price'), dict) else {}
        for k in ('available', 'check', 'sold'):
            m = d.get(k) or {}
            if k == 'available':          # Phố Hiến: căn cần check nằm cả trong available, chỉ tính là Check hàng
                m = {ma: v for ma, v in m.items() if ma not in (d.get('check') or {})}
            dem[k] = len(m)
            for ma in sorted(m):
                v = m[ma]
                p = gia_rieng.get(ma)
                if isinstance(p, dict):   # Phố Hiến: giá & diện tích để riêng
                    v = {'src': v} if isinstance(v, list) else dict(v)
                    v.setdefault('gia', p.get('tot'))
                    v.setdefault('dt', p.get('dt'))
                    v.setdefault('dtxd', p.get('x'))
                rows.append(dong(ma, k, v))
        with open(os.path.join(OUT, slug + '.csv'), 'w', encoding='utf-8', newline='') as o:
            w = csv.writer(o)
            w.writerow(COT)
            w.writerows(rows)
        tong.append([ten, dem['available'], dem['check'], dem['sold'], sum(dem.values()),
                     d.get('updated') or '', slug + '.csv'])
    with open(os.path.join(OUT, 'tong-hop.csv'), 'w', encoding='utf-8', newline='') as o:
        csv.writer(o).writerows(tong)
    print('\n'.join(' | '.join(map(str, r)) for r in tong))


if __name__ == '__main__':
    main()
