#!/usr/bin/env python3
"""Tìm link bảng hàng chưa xét. Kho mã công khai nên sổ tools/link-da-xet.txt CHỈ lưu mã băm, không lưu link, tên đại lý hay tên admin.
Dùng: python3 tools/link_moi.py <kết quả đọc sheet.json>     in link chưa khai trong tools/nguon-*.json, auto_sync_*.py và chưa có trong sổ
      python3 tools/link_moi.py --ghi <id> [<id> ...]        đánh dấu đã xét"""
import glob, hashlib, json, os, re, sys
T = os.path.dirname(os.path.abspath(__file__)); SO = os.path.join(T, 'link-da-xet.txt')
bam = lambda k: hashlib.sha256(k.encode()).hexdigest()[:20]
so = set(open(SO).read().split()) if os.path.exists(SO) else set()


def ghi(ids): so.update(map(bam, ids)); open(SO, 'w').write('\n'.join(sorted(so)) + '\n')


def quet(J):
    J = J.get('content', J); co = set()
    for f in glob.glob(os.path.join(T, 'nguon-*.json')) + glob.glob(os.path.join(T, 'auto_sync_*.py')): co |= set(re.findall(r'[\w-]{25,}', open(f, encoding='utf-8').read()))
    ra = {}
    for s in J['sheets']:
        for i, r in enumerate((s.get('data') or [{}])[0].get('rowData', []), 1):
            for k in re.findall(r'/d/(?:e/)?([\w-]{25,})', json.dumps(r)):
                if k not in co and bam(k) not in so: ra.setdefault(k, (s['properties']['title'], i))
    return ra


if __name__ == '__main__':
    if sys.argv[1] == '--ghi': ghi(sys.argv[2:]); print('đã ghi', len(sys.argv) - 2)
    else:
        ds = quet(json.load(open(sys.argv[1], encoding='utf-8'))); print('LINK MỚI:', len(ds))
        for k, (tab, i) in ds.items(): print(tab, '| dòng', i, '|', k)
