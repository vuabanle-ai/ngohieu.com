# Tìm phép đặt tổng mặt bằng Heritage West Lake (mt/site-plan.webp) lên ảnh vệ tinh: khớp khối T3 với mái tòa văn phòng đã dò (chạy một lần, kết quả ghi vào SITE trong heritage_hinh_3d.py).
import json, math
from shapely.geometry import Polygon
from shapely import affinity
H = json.load(open('/home/claude/ngohieu.com/du-an/Heritage-West-Lake/hinh-3d.json'))
VP = Polygon(json.load(open('/home/claude/ngohieu.com/du-an/Heritage-West-Lake/toa.json'))['toa']['SOHO']['vien']) if False else Polygon(H['toa']['VP']['vien'])
T3 = Polygon([(113,340),(228,340),(228,445),(363,445),(363,555),(113,555)])
# tìm phép site px -> mét: x = s(cosθ u - sinθ v) + tx, z = s(sinθ u + cosθ v) + tz
best = None
for th10 in range(-300, 301, 5):
    th = th10 / 10
    for s1000 in range(150, 230, 2):
        s = s1000 / 1000
        q = affinity.rotate(affinity.scale(T3, s, s, origin=(0, 0)), th, origin=(0, 0))
        q = affinity.translate(q, VP.centroid.x - q.centroid.x, VP.centroid.y - q.centroid.y)
        v = q.intersection(VP).area / q.union(VP).area
        if not best or v > best[0]: best = (v, s, th)
v, s, th = best
q = affinity.rotate(affinity.scale(T3, s, s, origin=(0, 0)), th, origin=(0, 0)); tx, tz = VP.centroid.x - q.centroid.x, VP.centroid.y - q.centroid.y
print('IoU', round(v, 3), 's m/px', s, 'th', th, 'tx tz', round(tx, 2), round(tz, 2))
json.dump({'s': s, 'th': th, 'tx': tx, 'tz': tz}, open('site.json', 'w'))
