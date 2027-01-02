#!/usr/bin/env python3
"""Vinhomes Symphony: dựng lại ảnh mặt bằng tầng ốp sàn (mb/op-*.webp) và tờ mặt bằng (mb/*.webp) từ bản gốc nét.

  python3 tools/symphony_op_net.py <thư mục ảnh gốc>

Ảnh gốc (02/01/2027) lấy ở vinhomesland.vn/wp-content/uploads/ (S1, S2, S3, S5: 2000 x 1500 px; S6: 3000 x 2000 px),
đặt tên s1, s2, s3, s3-11, s5, s5-6, s6-2, s6-3, s6-5, s6-6, s6-7 (.jpg). Máy làm việc không tải được trang này:
tải bằng trình duyệt trong app máy Mac của anh Hiếu.
Khung căn trong mat-bang.json giữ nguyên: ảnh mới được nắn về đúng khung ảnh ốp cũ (khớp SIFT, lệch dưới 0,4 px ảnh cũ),
chỉ tăng số điểm ảnh. Mặt nạ trong suốt lấy từ ảnh ốp cũ. Chạy xong thì tăng ?v= của ảnh (hằng VA trong sa-ban.js).
"""
import sys, json, os, cv2, numpy as np
from PIL import Image
G = os.path.join(os.path.dirname(__file__), '..', 'du-an', 'vinhomes-symphony') + '/'
S = sys.argv[1].rstrip('/') + '/'
mb = json.load(open(G + 'mat-bang.json'))
TO = lambda n: n if n[:2] != 's6' else 's6-' + n.split('-')[1]
for n in mb:
    cu = cv2.imread(G + 'mb/op-%s.webp' % n, cv2.IMREAD_UNCHANGED)
    moi = cv2.imread(S + TO(n) + '.jpg')
    a = cu[:, :, 3]
    if os.path.exists(S + 'goc-%s.npy' % n):  # phép đặt + mặt nạ của lần chạy đầu (ảnh ốp cũ đã bị thay)
        M = np.load(S + 'goc-%s.npy' % n); a = cv2.imread(S + 'goc-%s.png' % n, 0); h0, w0 = a.shape
    else:
        h0, w0 = a.shape
        s = cv2.SIFT_create(8000)
        k0, d0 = s.detectAndCompute(cv2.cvtColor(cu[:, :, :3], cv2.COLOR_BGR2GRAY), (a > 200).astype(np.uint8) * 255)
        k1, d1 = s.detectAndCompute(cv2.cvtColor(moi, cv2.COLOR_BGR2GRAY), None)
        gd = [x for x, y in cv2.BFMatcher().knnMatch(d0, d1, k=2) if x.distance < .75 * y.distance]
        p0 = np.float32([k0[x.queryIdx].pt for x in gd]); p1 = np.float32([k1[x.trainIdx].pt for x in gd])
        M, inl = cv2.estimateAffinePartial2D(p0, p1, ransacReprojThreshold=2.0)  # ảnh ốp cũ -> tờ gốc
        assert inl.sum() > 150, (n, inl.sum())
        np.save(S + 'goc-%s.npy' % n, M); cv2.imwrite(S + 'goc-%s.png' % n, a)
    sc = float(np.hypot(M[0, 0], M[1, 0]))
    k = min(max(sc * 1.3, 1.0), 4096 / max(w0, h0))  # hơn bản gốc 30% (Lanczos) cho nét vẽ mượt khi trình duyệt phóng tiếp
    W, H = round(w0 * k), round(h0 * k)
    A = M.copy(); A[:, :2] /= k  # ảnh ra -> tờ gốc
    A[:, 2] += (M[:, :2] @ np.array([.5, .5])) * (1 / k - 1)  # tâm điểm ảnh
    ra = cv2.warpAffine(moi, A, (W, H), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    mo = cv2.GaussianBlur(ra, (0, 0), 1.1); ra = cv2.addWeighted(ra, 1.35, mo, -.35, 0)  # làm rõ nét vẽ, không đổi nội dung
    al = cv2.resize(a, (W, H), interpolation=cv2.INTER_CUBIC)
    Image.fromarray(np.dstack([ra[:, :, ::-1], al])).save(G + 'mb/op-%s.webp' % n, quality=90, method=6)
    print(n, (w0, h0), '->', (W, H), 'tỉ lệ gốc %.3f' % sc, os.path.getsize(G + 'mb/op-%s.webp' % n) // 1024, 'KB')
for f in sorted(set(TO(n) for n in mb)):
    im = Image.open(S + f + '.jpg'); im.save(G + 'mb/%s.webp' % f, quality=88, method=6)
    print(f, im.size, os.path.getsize(G + 'mb/%s.webp' % f) // 1024, 'KB')
