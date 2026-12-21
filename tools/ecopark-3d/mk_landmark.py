import json,os,vung,cfg_landmark as C,trang
H,K=vung.dung(C.Z)
D=trang.R+'landmark/';os.makedirs(D,exist_ok=True)
json.dump(H,open(D+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(K,open('lm-ket.json','w'),ensure_ascii=False)
P=dict(title='The Landmark Ecopark: sa bàn 3D tòa L1, L2, mặt bằng từng tầng',desc='Sa bàn 3D The Landmark Ecopark: tòa L1, L2 từng tầng, từng căn, mặt bằng chủ đầu tư ốp sàn, diện tích tim tường, thông thủy, hướng, tầm view.',
 ten='The Landmark Ecopark',ngan='The Landmark',brand='THE LANDMARK',sub='Ecopark Hưng Yên · 2 tòa L1, L2 · 40 tầng',dau='L1',TEN={'L1':'Tòa L1','L2':'Tòa L2'},goc=[.72,.6,.45],
 tt=[('Tên dự án','The Landmark – Swanlake Residences (Ecopark)'),('Chủ đầu tư','Tập đoàn Ecopark'),('Vị trí','Khu đô thị Ecopark, Văn Giang, Hưng Yên, cạnh hồ Thiên Nga, cạnh Swanlake Onsen'),
     ('Quy mô','2 tòa L1, L2 cao 40 tầng theo bộ mặt bằng chủ đầu tư; tầng điển hình 14 – 18 căn'),
     ('Sản phẩm','Studio, căn 2 – 3 phòng ngủ; Garden Villa tầng 3, Mezza tầng 19, Sky Villa tầng 21, Penthouse 2 tầng 39 – 40')],
 nguon='Nguồn: bộ mặt bằng tầng điển hình tòa L1 (06/09/2021), L2 (11/10/2021) và mặt bằng tầng đặc biệt (03/11/2021) của chủ đầu tư.',
 quy='The Landmark đã bàn giao, căn đang giao dịch là hàng chuyển nhượng. Chưa có bảng hàng trên trang nên sa bàn tô màu theo loại căn, không ghi giá đoán.',
 ghiMb='Sa bàn ốp đúng 10 nhóm tầng điển hình của chủ đầu tư (05A; 05 – 10; 11 – 18A; 18; 22; 23 – 28; 29; 30 – 33; 34; 35 – 38) cùng Garden Villa tầng 3, Mezza 19, Sky Villa 21 và Penthouse 2 tầng 39 – 40. Tầng 1, 2, 20 chủ đầu tư không công bố mặt bằng căn hộ.',
 ve='Khung căn lấy thẳng từ bản vẽ vector mặt bằng tầng chủ đầu tư, tỉ lệ theo diện tích in trên sơ đồ; tòa đặt khớp mái trên ảnh vệ tinh Esri rồi dời về chân tòa theo độ nghiêng ảnh chụp, lệch vài mét; chiều cao tầng minh họa. Hướng căn tính theo mặt ngoài căn; tầm view ước tính theo hồ, công viên, sân golf, tòa bên cạnh trên OpenStreetMap.',
 lien=', <a href="/du-an/Ecopark-Hung-Yen/onsen/">Swanlake Onsen</a>, <a href="/du-an/Ecopark-Hung-Yen/sky-oasis/">Sky Oasis</a>')
open(D+'index.html','w').write(trang.sinh(P,H))
