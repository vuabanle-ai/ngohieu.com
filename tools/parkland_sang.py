"""Làm sáng phối cảnh The Parkland (nen-phoi-canh.webp) cho hợp với mặt bằng Vin 2, Vin 3 (anh Hiếu yêu cầu 23/12/2026).
Đường xanh lam thành xám sáng, nâng vùng tối, giữ chi tiết. Chỉ chạy MỘT lần trên ảnh do tools/parkland_nen.py tạo ra (chạy lại sẽ cháy sáng).
Cách chạy: python3 tools/parkland_sang.py"""
import cv2, numpy as np
P = 'du-an/The-Parkland/nen-phoi-canh.webp'
im = cv2.imread(P); h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
m = ((h[..., 0] >= 103) & (h[..., 0] <= 128) & (h[..., 1] > 40)).astype(np.uint8) * 255
a = cv2.merge([cv2.GaussianBlur(m, (0, 0), 2)] * 3).astype(np.float32) / 255
xam = cv2.addWeighted(cv2.cvtColor(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR), .8, im, .2, 0)
lab = cv2.cvtColor((im * (1 - a) + xam * a).astype(np.uint8), cv2.COLOR_BGR2LAB); L = lab[..., 0]
nen = cv2.resize(cv2.GaussianBlur(cv2.resize(L, None, fx=.1, fy=.1, interpolation=cv2.INTER_AREA), (0, 0), 14), L.shape[::-1]).astype(np.float32) / 255
y = np.power(L.astype(np.float32) / 255, np.clip(.32 + .5 * nen, .36, .66))
lab[..., 0] = (np.clip((y - .11) / .86, 0, 1) * 255).astype(np.uint8)
for k in (1, 2): lab[..., k] = np.clip((lab[..., k].astype(np.float32) - 128) * 1.18 + 128, 0, 255)
cv2.imwrite(P, cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 86])
