"""Phép đặt phối cảnh Masteri Grand Coast (du-an/Masteri-Grand-Coast/tong-the.webp) lên ảnh vệ tinh Esri: hằng VT trong sa-ban-3d.js.
4 ngã tư tim đường quanh khu đất, đo trên tong-the.webp (px) và trên ảnh Esri World Imagery xuất theo khung
bbox=11797950,2385420,11798600,2386395 (EPSG:3857), hiện 619 x 928 px. Ảnh vệ tinh: dãy nhà mái đỏ phía đông = dãy shophouse trên phối cảnh.
Chạy: python3 tools/phoi_canh_ve_tinh_grand_coast.py -> in VT để dán vào sa-ban-3d.js.
"""
import numpy as np
PC = [(620, 1005), (650, 220), (4110, 225), (4110, 1005)]  # tây bắc, đông bắc, đông nam, tây nam
VT_ANH = [(91, 170), (234, 125), (471, 695), (341, 743)]
X0, Y1, SX, SY = 11797950, 2386395, 650 / 619, 975 / 928
M = np.array([(X0 + x * SX, Y1 - y * SY) for x, y in VT_ANH])
X = np.hstack([np.array(PC, float), np.ones((4, 1))])
A, *_ = np.linalg.lstsq(X, M, rcond=None); A = A.T
print('lệch (m mercator):', np.round(np.abs(X @ A.T - M).max(), 1))
print('const VT = [%s];' % ', '.join(['%.7f' % A[0, 0], '%.7f' % A[0, 1], '%.2f' % A[0, 2], '%.7f' % A[1, 0], '%.7f' % A[1, 1], '%.2f' % A[1, 2]]))
