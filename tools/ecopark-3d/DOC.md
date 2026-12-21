Sa bàn 3D Sky Forest (du-an/Ecopark-Hung-Yen/sky-forest/), dựng ngày 21/12/2026.
- Ảnh mặt bằng: du-an/Ecopark-Hung-Yen/can-ho/skyforest-sf{1,2,3}-NN.webp (bộ layout chủ đầu tư trong Drive "1. ECOPARK HƯNG YÊN").
- tron.py: tìm vòng tròn số căn trên ảnh; chia.py: tách khung căn (watershed theo vòng tròn, trong vùng tô màu căn).
- du.py: chỉ số vòng tròn -> mã căn, mã -> loại, DT tim tường, thông thủy (đọc tay trên sơ đồ, mỗi kiểu mặt bằng một trang đại diện).
- khung.py -> khung.json; canh.py, mask2.py -> nhomA.json (khớp các kiểu mặt bằng về khung kiểu a).
- build.py -> hinh-3d.json, tang.json, trang.json. Đặt tòa: DAT (góc xoay, tâm px ảnh vệ tinh z19 gốc tile 416403/230918) khớp đường bao OpenStreetMap (osm.py) và mái tòa trên ảnh Esri; không bù độ nghiêng ảnh.
- Tầng 12, 20, 21… không có trong bộ mặt bằng nên không dựng; tầng 1–3 là khối đế minh họa.
