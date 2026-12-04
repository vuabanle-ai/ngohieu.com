# Cắt ô nét từ bản đồ gốc đã khớp (ra/khop.json) theo khung nền sa bàn.
# Ra: ra/<job>/<cấp>/<cột>_<hàng>.webp + ra/<job>/net.json
#   net.json: {bw, bh, T, levels:[{k: px ô/px nền, tiles:[[c,r],...]}]}
import os, json, sys, subprocess, math
import numpy as np, cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
import sys; sys.path.insert(0, 'tools'); import nguon
J = json.load(open('tools/jobs.json')); K = json.load(open('ra/khop.json'))
SRC = {l.split('|')[1]: l.split('|')[0] for l in open('nguon.txt').read().split('\n') if l and not l.startswith('#')}
subprocess.run(['git', 'fetch', '-q', '--depth=1', 'origin', 'main'], check=True)
T = 1024
def get_src(ten):
    p = '/tmp/g/' + ten
    if not os.path.exists(p):
        subprocess.run(['curl', '-sSL', '--retry', '3', '-o', p, f'https://drive.usercontent.google.com/download?id={SRC[ten]}&export=download&confirm=t'], check=True)
    return p
def show(q): return subprocess.run(['git', 'show', 'FETCH_HEAD:' + q], capture_output=True, check=True).stdout
for job in (sys.argv[1:] or list(J)):
    cfg = J[job]; base = np.hstack([cv2.imdecode(np.frombuffer(show(q), np.uint8), cv2.IMREAD_COLOR) for q in cfg['base']])
    bh, bw = base.shape[:2]
    srcs = [(t, K[job]['src'][t]) for t in cfg.get('use', cfg['src']) if 'A' in K[job]['src'].get(t, {})]
    s0 = max(r['scale'] for _, r in srcs) * cfg.get('kmul', 1.0)
    # vùng cần ô nét nhất: quanh các lô (đơn vị nền px)
    lots = json.loads(show(cfg['lots'])); W, H = lots['meta']['w'], lots['meta']['h']
    boxes = []
    for L in lots['lots']:
        p = np.array(L[2], float); boxes.append([p[:, 0].min() * bw / W, p[:, 1].min() * bh / H, p[:, 0].max() * bw / W, p[:, 1].max() * bh / H])
    boxes = np.array(boxes); pad = cfg.get('pad', 60)
    levels = []; k = s0
    while k > 1.6 and len(levels) < 4:
        levels.append(k); k /= 2
    covs = [np.array(r['cover_base'], np.float32) for _, r in srcs]
    plan = []
    for li, k in enumerate(levels):
        nc, nr = math.ceil(bw * k / T), math.ceil(bh * k / T); tl = []
        for c in range(nc):
            for r in range(nr):
                x0, y0, x1, y1 = c * T / k, r * T / k, (c + 1) * T / k, (r + 1) * T / k
                if not any(cv2.pointPolygonTest(cv, ((x0 + x1) / 2, (y0 + y1) / 2), True) > -T / k for cv in covs): continue
                if li == 0 or cfg.get('lot_all_levels'):
                    if not ((boxes[:, 0] < x1 + pad) & (boxes[:, 2] > x0 - pad) & (boxes[:, 1] < y1 + pad) & (boxes[:, 3] > y0 - pad)).any(): continue
                tl.append((c, r))
        plan.append(tl); print(job, 'cấp', li, 'k=%.2f' % k, len(tl), 'ô', flush=True)
    acc = [{} for _ in levels]   # (c,r) -> (rgb, alpha)
    for ten, r in srcs:
        arr = nguon.mm(ten)[:, :, ::-1]
        A = np.array(r['A']); sh, sw = arr.shape[:2]
        for li, k in enumerate(levels):
            for (c, rr) in plan[li]:
                got = acc[li].get((c, rr))
                if got is not None and got[1].min() == 255: continue
                M = A.copy(); M[:, :2] = A[:, :2] / k; M[:, 2] = A @ np.array([c * T / k, rr * T / k, 1.0])
                cor = np.array([[0, 0], [T, 0], [T, T], [0, T]]) @ M[:, :2].T + M[:, 2]
                x0, y0 = np.floor(cor.min(0)).astype(int) - 3; x1, y1 = np.ceil(cor.max(0)).astype(int) + 3
                cx0, cy0, cx1, cy1 = max(0, x0), max(0, y0), min(sw, x1), min(sh, y1)
                if cx1 <= cx0 or cy1 <= cy0: continue
                sub = np.ascontiguousarray(arr[cy0:cy1, cx0:cx1]); Ms = M.copy(); Ms[:, 2] -= [cx0, cy0]
                sc = np.sqrt(abs(np.linalg.det(M[:, :2])))
                fl = cv2.INTER_AREA if sc > 1.3 else cv2.INTER_LANCZOS4
                if sc > 1.3:   # thu nhỏ: làm mờ chống răng cưa trước
                    sub = cv2.resize(sub, None, fx=1 / sc, fy=1 / sc, interpolation=cv2.INTER_AREA); Ms[:, :2] /= sc; Ms[:, 2] /= sc; fl = cv2.INTER_LINEAR
                img = cv2.warpAffine(sub, Ms, (T, T), flags=fl | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_CONSTANT)
                msk = cv2.warpAffine(np.full(sub.shape[:2], 255, np.uint8), Ms, (T, T), flags=cv2.INTER_NEAREST | cv2.WARP_INVERSE_MAP, borderValue=0)
                msk = cv2.erode(msk, np.ones((3, 3), np.uint8))
                if got is None: acc[li][(c, rr)] = (img, msk)
                else:
                    pi, pm = got; new = (pm == 0) & (msk > 0); pi[new] = img[new]; pm[new] = 255
        del arr
    os.makedirs(f'ra/{job}', exist_ok=True); meta = {'bw': bw, 'bh': bh, 'T': T, 'levels': []}
    for li, k in enumerate(levels):
        d = f'ra/{job}/{li}'; os.makedirs(d, exist_ok=True); keep = []
        for (c, rr), (img, msk) in acc[li].items():
            if msk.max() == 0: continue
            if msk.min() == 0:   # chỗ bản gốc không phủ: lấy từ nền hiện tại
                M = np.float32([[1 / k, 0, c * T / k], [0, 1 / k, rr * T / k]])
                fill = cv2.warpAffine(base, M, (T, T), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
                img[msk == 0] = fill[msk == 0]
            # ô ở mép khung: cắt bớt phần ngoài khung
            tw, th = min(T, round(bw * k) - c * T), min(T, round(bh * k) - rr * T)
            cv2.imwrite(f'{d}/{c}_{rr}.webp', img[:th, :tw], [cv2.IMWRITE_WEBP_QUALITY, cfg.get('q', 78)]); keep.append([c, rr, tw, th])
        meta['levels'].append({'k': k, 'tiles': sorted(keep)}); print(job, 'cấp', li, 'ghi', len(keep), flush=True)
        acc[li] = {}
    json.dump(meta, open(f'ra/{job}/net.json', 'w'))
