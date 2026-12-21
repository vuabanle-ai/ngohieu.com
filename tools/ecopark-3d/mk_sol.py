import json,os,vung,cfg_sol as C,trang
H,K=vung.dung(C.Z)
D=trang.R+'sol-forest/';os.makedirs(D,exist_ok=True)
json.dump(H,open(D+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(K,open('sol-ket.json','w'),ensure_ascii=False)
P=dict(title='Sol Forest Ecopark: sa bàn 3D tòa SO1, SO2, mặt bằng từng tầng',desc='Sa bàn 3D Sol Forest Ecopark: tòa SO1, SO2 từng tầng, từng căn theo mặt bằng điển hình A, B, C, D, Duplex, Garden Villa; diện tích, hướng, view.',
 ten='Sol Forest Ecopark',ngan='Sol Forest',brand='SOL FOREST',sub='Ecopark Hưng Yên · 2 tòa SO1, SO2',dau='SO1',TEN={'SO1':'Tòa SO1','SO2':'Tòa SO2'},goc=[.3,.8,1.0],
 tt=[('Tên dự án','Sol Forest Residences (Ecopark)'),('Chủ đầu tư','Tập đoàn Ecopark'),('Vị trí','Khu đô thị Ecopark, Văn Giang, Hưng Yên'),
     ('Quy mô','2 tòa SO1, SO2; tầng điển hình 17 căn theo mặt bằng chủ đầu tư'),
     ('Sản phẩm','Studio, căn 1 – 3 phòng ngủ; căn Sky (S) có ban công vườn; Garden Villa tầng 3, Duplex tầng 22 – 23')],
 nguon='Nguồn: mặt bằng tầng điển hình A, B, C, D tháp SO1, SO2 (ECOPARK/BKD 29/10/2020), Duplex tầng 22 – 23 (rev18, rev19 năm 2021), Garden Villa tầng 3 của chủ đầu tư.',
 quy='Sol Forest đã bàn giao, căn đang giao dịch là hàng chuyển nhượng. Chưa có bảng hàng trên trang nên sa bàn tô màu theo loại căn, không ghi giá đoán.',
 ghiMb='Mỗi tháp có 4 mặt bằng điển hình A, B, C, D xen kẽ theo tầng (căn có tiền tố S là căn có ban công vườn, đổi vị trí theo tầng). Diện tích in theo 3 nhóm tầng 05A – 10, 11 – 18, 24 – 39; sơ đồ không ghi diện tích tầng 19 nên sa bàn để "Sơ đồ không ghi". Ô thông số căn 18A trên mặt bằng A tháp SO1 không in mã, sa bàn gán theo vị trí căn 18A. Tầng 1, 2, 20, 21, 40, 41 chưa có mặt bằng công bố.',
 ve='Khung căn tầng điển hình tách theo màu tô trên ảnh mặt bằng chủ đầu tư, diện tích đọc từ ô thông số và đối chiếu lại bằng mắt; khung Duplex, Garden Villa lấy từ bản vẽ vector. Tòa đặt theo khối nhà OpenStreetMap trên ảnh vệ tinh Esri, hướng theo la bàn trên bản vẽ, lệch vài mét; chiều cao tầng minh họa. Hướng căn, tầm view ước tính theo bản đồ.',
 lien=', <a href="/du-an/Ecopark-Hung-Yen/sky-oasis/">Sky Oasis</a>, <a href="/du-an/Ecopark-Hung-Yen/haven-park/">Haven Park</a>')
open(D+'index.html','w').write(trang.sinh(P,H))
