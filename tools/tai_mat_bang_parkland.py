#!/usr/bin/env python3
"""Tải mặt bằng The ParkLand (tổng thể, mặt bằng tầng từng tòa, ảnh layout từng căn) từ trang mặt bằng
g-hub.vn/du-an/the-parkland-imperia-ocean-city/mat-bang về ngohieu.com (chạy trên GitHub Actions).

Ghi vào du-an/Imperia-The-Parkland/mb/:
  tong-the.webp                 ảnh mặt bằng tổng thể (polygon từng tòa trong mb.json)
  tang/<plan>.webp              mặt bằng tầng (polygon từng căn, toạ độ % theo ảnh)
  can/<catalog>.webp            layout từng căn
  mb.json                       {mp, towers, plans, catalog}
"""
import io, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'du-an', 'Imperia-The-Parkland', 'mb')
CFG = 'https://g-hub.vn/showroom/parkland/config.json'
UA = {'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ngohieu.com', 'Referer': 'https://g-hub.vn/'}


def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()


def luu(u, path, maxw, q=80):
    if os.path.exists(path): return True
    try:
        im = Image.open(io.BytesIO(get(u))).convert('RGB')
        if im.width > maxw: im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        im.save(path, 'WEBP', quality=q, method=5)
        return True
    except Exception as e:
        print('LỖI', u, e); return False


def main():
    c = json.loads(get(CFG))
    os.makedirs(OUT, exist_ok=True)
    jobs = []
    mp = c['masterplan']
    W = 3600
    jobs.append((mp['image'], os.path.join(OUT, 'tong-the.webp'), W, 82))
    k = W / mp['width']
    def sc(shape): return ' '.join(f'{round(float(x) * k)},{round(float(y) * k)}' for x, y in (p.split(',') for p in shape.split()))
    out = {'mp': {'image': 'mb/tong-the.webp', 'w': W, 'h': round(mp['height'] * k),
                  'zones': [{'key': z['key'], 'name': z['name'], 'note': z.get('note', ''),
                             'label': [round(z['label'][0] * k), round(z['label'][1] * k)],
                             'shape': sc(z['shape']) if z.get('shape') else '',
                             'b': [{'k': b['key'], 's': sc(b['shape'])} for b in z['buildings']]} for z in mp['zones']]},
           'towers': {}, 'plans': {}, 'catalog': {}}
    for t in c['towers']:
        out['towers'][t['key']] = {'floors': t.get('floors'), 'note': t.get('note', ''), 'fl': t.get('floorLabels', {}),
                                   'groups': [[g['from'], g['to'], g['plan']] for g in t['groups']]}
    for key, p in c['plans'].items():
        jobs.append((p['image'], os.path.join(OUT, 'tang', key + '.webp'), 2000, 82))
        out['plans'][key] = {'image': f'mb/tang/{key}.webp',
                             'units': [{'a': u.get('axis'), 'l': u.get('label'), 't': u.get('type'), 's': u.get('shape'),
                                        'c': u.get('catalog'), **({'up': 1} if u.get('upper') else {})} for u in p['units']],
                             **({'upper': [{'a': u.get('axis'), 'l': u.get('label'), 't': u.get('type'), 's': u.get('shape'), 'c': u.get('catalog')}
                                           for u in p['upper']]} if isinstance(p.get('upper'), list) else {})}
    for key, u in c['catalog'].items():
        if u.get('image'):
            jobs.append((u['image'], os.path.join(OUT, 'can', key + '.webp'), 900, 80))
        out['catalog'][key] = {'t': u.get('type'), 'g': u.get('areaGross'), 'n': u.get('areaNet'),
                               'img': f'mb/can/{key}.webp' if u.get('image') else ''}
    with ThreadPoolExecutor(8) as ex:
        ok = list(ex.map(lambda j: luu(*j), jobs))
    for key, u in out['catalog'].items():
        if u['img'] and not os.path.exists(os.path.join(OUT, 'can', key + '.webp')): u['img'] = ''
    json.dump(out, open(os.path.join(OUT, 'mb.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'Tải {sum(ok)}/{len(jobs)} ảnh · {len(out["plans"])} mặt bằng tầng · {len(out["catalog"])} căn')


if __name__ == '__main__':
    main()
