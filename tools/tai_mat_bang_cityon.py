#!/usr/bin/env python3
"""Tải mặt bằng tầng + layout từng căn tòa A2 The Cityon về web (chạy 1 lần trên GitHub Actions).

Nguồn: cấu hình showroom công khai /showroom/cityon/config.json (mặt bằng tầng 3, 4–31, 32, 33, 34, 35;
mỗi căn có đa giác vị trí theo % ảnh mặt bằng và ảnh layout căn).
Ghi: du-an/Imperia-The-Cityon/mb/*.jpg|webp  +  du-an/Imperia-The-Cityon/mat-bang.json
  (gồm cả canh: các tòa xung quanh, trường liên cấp, ảnh nền cảnh quan theo toạ độ, tiện ích)
  {plans: {f4-31: {img, w, h, units: [{c, t, s, img, gross, net}], upper: {...}}},
   floors: {"3": "f3", "4": "f4-31", ..., "35": "f35"}, types: {...}}
Tầng vật lý 13 = 12A, 14 = 15A (giống bảng hàng).
"""
import json, os, re, sys, urllib.request, hashlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'du-an', 'Imperia-The-Cityon')
MB = os.path.join(DIR, 'mb')
CFG = 'https://g-hub.vn/showroom/cityon/config.json'
UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36',
      'Referer': 'https://g-hub.vn/'}
NHAN = {13: '12A', 14: '15A'}


def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()


DONE = {}


def luu(url):
    """Tải ảnh về mb/, trả đường dẫn tương đối (dùng lại nếu đã tải)."""
    if not url: return None
    if url in DONE: return DONE[url]
    base = url.split('?')[0]
    ten = re.sub(r'[^a-z0-9.\-]+', '-', '-'.join(base.split('/')[-2:]).lower())
    b, ext = os.path.splitext(ten)
    ten = b + '-' + hashlib.md5(base.encode()).hexdigest()[:6] + (ext or '.jpg')
    p = os.path.join(MB, ten)
    if not os.path.exists(p):
        open(p, 'wb').write(get(url))
    DONE[url] = 'mb/' + ten
    return DONE[url]


def main():
    os.makedirs(MB, exist_ok=True)
    c = json.loads(get(CFG))
    cat = c.get('catalog', {})
    plans = {}
    for k, p in c['plans'].items():
        if not re.match(r'^f\d', k): continue
        w, h = (p.get('nat') or [2400, 1346])[:2]
        units = []
        for u in p.get('units', []):
            ca = cat.get(u.get('catalog') or '', {})
            units.append({'c': u['axis'], 't': u.get('type'), 's': u.get('shape'), 'img': luu(ca.get('image')),
                          'gross': ca.get('areaGross'), 'net': ca.get('areaNet')})
        e = {'img': luu(p['image']), 'w': w, 'h': h, 'units': units, 'cut': p.get('cutBox')}
        pl = (c.get('tower3d', {}).get('plates') or {}).get(k)
        if pl: e['plate'] = pl.get('corners')
        up = p.get('upper')
        if up:
            e['upper'] = {'plan': up.get('floorPlan'), 'img': luu(up.get('image')),
                          'units': [{'c': u['axis'], 's': u.get('shape'), 'lo': luu((u.get('pair') or {}).get('lo')),
                                     'up': luu((u.get('pair') or {}).get('up') or u.get('image'))} for u in up.get('units', [])]}
        plans[k] = e
        print(k, len(units), 'căn')
    floors = {}
    for f in c.get('tower3d', {}).get('floors', []):
        if f.get('plan') in plans:
            n = f['f']
            floors[NHAN.get(n, f'{n:02d}')] = f['plan']
    t3 = c.get('tower3d', {})
    ol = t3.get('outlines') or {}
    canh = {'center': t3.get('center'),
            'podium': ol.get('pod') or ol.get('f3'),
            'blocks': [{'name': b.get('name'), 'kind': b.get('kind'), 'h': b.get('h'), 'ring': b.get('ring')} for b in t3.get('blocks', [])],
            'ground': [{'img': luu(g['img']), 'corners': g['corners']} for g in t3.get('ground', [])],
            'far': t3.get('far', []),
            'tienich': [{'n': a.get('n'), 'name': a.get('name'), 'at': a.get('at')} for a in (t3.get('amenities') or {}).get('items', [])]}
    out = {'plans': plans, 'floors': floors, 'types': c.get('types', {}), 'canh': canh}
    json.dump(out, open(os.path.join(DIR, 'mat-bang.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('Tầng:', floors)
    print('Ảnh đã tải:', len(DONE))


if __name__ == '__main__':
    main()
