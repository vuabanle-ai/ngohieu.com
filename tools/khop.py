# Khớp bản đồ gốc (độ phân giải cao) vào khung ảnh nền sa bàn hiện tại.
# Ra: ra/khop.json (ma trận nền->gốc) + ra/kt-*.jpg (ảnh kiểm tra)
import os, json, subprocess, sys
import numpy as np, cv2
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
J = json.load(open('tools/jobs.json')); os.makedirs('ra', exist_ok=True); os.makedirs('/tmp/g', exist_ok=True)
SRC = {l.split('|')[1]: l.split('|')[0] for l in open('nguon.txt').read().split('\n') if l and not l.startswith('#')}
subprocess.run(['git', 'fetch', '-q', '--depth=1', 'origin', 'main'], check=True)
def get_src(ten):
    p = '/tmp/g/' + ten
    if not os.path.exists(p):
        subprocess.run(['curl', '-sSL', '--retry', '3', '-o', p, f'https://drive.usercontent.google.com/download?id={SRC[ten]}&export=download&confirm=t'], check=True)
    if ten.endswith('.pdf'):   # PDF: dựng thành ảnh theo độ phân giải ảnh nhúng lớn nhất
        q = p + '.png'
        if not os.path.exists(q):
            import fitz
            doc = fitz.open(p); pg = doc[0]
            big = max((doc.extract_image(x[0]) or {}).get('width', 0) for x in pg.get_images(full=True)) if pg.get_images() else 0
            z = min(24, max(8, big / pg.rect.width * 1.05 if big else 16))
            print('pdf', ten, 'ảnh nhúng lớn nhất', big, 'zoom', round(z, 2), flush=True)
            pg.get_pixmap(matrix=fitz.Matrix(z, z), alpha=False).save(q)
        return q
    return p
def get_base(paths):
    ims = []
    for q in paths:
        b = subprocess.run(['git', 'show', 'FETCH_HEAD:' + q], capture_output=True, check=True).stdout
        ims.append(cv2.imdecode(np.frombuffer(b, np.uint8), cv2.IMREAD_COLOR))
    return np.hstack(ims)
only = sys.argv[1:] or list(J)
out = json.load(open('ra/khop.json')) if os.path.exists('ra/khop.json') else {}
sift = cv2.SIFT_create(nfeatures=30000)
for job in only:
    base = get_base(J[job]['base']); bh, bw = base.shape[:2]
    cv2.imwrite(f'/tmp/g/base-{job}.png', base)
    gb = cv2.cvtColor(base, cv2.COLOR_BGR2GRAY)
    kb, db = sift.detectAndCompute(gb, None)
    out[job] = {'base_wh': [bw, bh], 'src': {}}
    for ten in J[job]['src']:
        im = Image.open(get_src(ten)); sw, sh = im.size
        f = min(1.0, 8000 / max(sw, sh))
        im.draft('L', (int(sw * f), int(sh * f)))   # giải mã JPEG thu nhỏ, đỡ tốn bộ nhớ
        small = np.asarray(im.convert('L').resize((round(sw * f), round(sh * f)), Image.LANCZOS)); del im
        ks, ds = sift.detectAndCompute(small, None)
        m = cv2.FlannBasedMatcher({'algorithm': 1, 'trees': 5}, {'checks': 64}).knnMatch(db, ds, k=2)
        good = [p[0] for p in m if len(p) == 2 and p[0].distance < .75 * p[1].distance]
        P = np.float32([kb[g.queryIdx].pt for g in good]); Q = np.float32([ks[g.trainIdx].pt for g in good]) / f
        A, inl = cv2.estimateAffinePartial2D(P, Q, method=cv2.RANSAC, ransacReprojThreshold=6 / f, maxIters=20000, confidence=.999)
        ni = int(inl.sum()) if inl is not None else 0
        r = {'size': [sw, sh], 'good': len(good), 'inl': ni}
        if A is not None and ni > 30:
            # tinh chỉnh affine đầy đủ trên các điểm khớp
            idx = inl.ravel() == 1
            A2, inl2 = cv2.estimateAffine2D(P[idx], Q[idx], method=cv2.RANSAC, ransacReprojThreshold=4 / f)
            if A2 is None: A2 = A
            err = np.linalg.norm((P[idx] @ A2[:, :2].T + A2[:, 2]) - Q[idx], axis=1)
            r.update({'A': A2.tolist(), 'scale': float(np.sqrt(abs(np.linalg.det(A2[:, :2])))), 'err_med_srcpx': float(np.median(err)), 'err_p90': float(np.percentile(err, 90))})
            # vùng nền được bản gốc phủ
            Ainv = cv2.invertAffineTransform(A2)
            cor = np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]) @ Ainv[:, :2].T + Ainv[:, 2]
            r['cover_base'] = cor.tolist()
            # ảnh kiểm tra: 3 ô 400x400 điểm nền, phóng 3x, so với bản gốc nắn về cùng khung
            im = Image.open(get_src(ten)); arr = np.asarray(im.convert('RGB'))[:, :, ::-1]; del im
            pts = P[idx][np.linspace(0, idx.sum() - 1, 3).astype(int)]
            rows = []
            for (x, y) in pts:
                x0, y0 = int(max(0, min(bw - 300, x - 150))), int(max(0, min(bh - 300, y - 150)))
                k = 3; Mt = A2.copy(); Mt[:, 2] = A2 @ np.array([x0, y0, 1.0])
                Mt[:, :2] = A2[:, :2] / k
                # cắt nguồn quanh vùng cần
                c = (np.array([[0, 0], [900, 0], [900, 900], [0, 900]]) @ Mt[:, :2].T + Mt[:, 2])
                sx0, sy0 = np.floor(c.min(0)).astype(int) - 4; sx1, sy1 = np.ceil(c.max(0)).astype(int) + 4
                sx0, sy0 = max(0, sx0), max(0, sy0); sub = arr[sy0:sy1, sx0:sx1]
                Ms = Mt.copy(); Ms[:, 2] -= [sx0, sy0]
                w = cv2.warpAffine(np.ascontiguousarray(sub), Ms, (900, 900), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP) if sub.size else np.zeros((900, 900, 3), np.uint8)
                bcrop = cv2.resize(base[y0:y0 + 300, x0:x0 + 300], (900, 900), interpolation=cv2.INTER_CUBIC)
                bl = cv2.addWeighted(bcrop, .5, w, .5, 0)
                rows.append(np.hstack([bcrop, w, bl]))
            cv2.imwrite(f'ra/kt-{job}-{ten}.jpg', np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 80])
        out[job]['src'][ten] = r; print(job, ten, {k: v for k, v in r.items() if k not in ('A', 'cover_base')}, flush=True)
        arr = None
        json.dump(out, open('ra/khop.json', 'w'), indent=1)
    json.dump(out, open('ra/khop.json', 'w'), indent=1)
