import json,os,vung,cfg_onsen,trang
H,K=vung.dung(cfg_onsen.Z)
D=trang.R+'onsen/';os.makedirs(D,exist_ok=True)
json.dump(H,open(D+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'))
P=dict(title='Swanlake Onsen Ecopark: sa bàn 3D tòa R1, R2, R3, mặt bằng tầng',desc='Sa bàn 3D Swanlake Onsen Ecopark: tòa R1, R2, R3 dựng từng tầng, từng căn, mặt bằng chủ đầu tư ốp lên sàn, mã căn, diện tích, hướng, tầm view.',
 ten='Swanlake Onsen Ecopark',ngan='Swanlake Onsen',brand='SWANLAKE ONSEN',sub='Ecopark Hưng Yên · 3 tòa R1, R2, R3',dau='R1',TEN={'R1':'Tòa R1','R2':'Tòa R2','R3':'Tòa R3'},goc=[.72,.6,.45],
 tt=[('Tên dự án','Swanlake Residences – The Onsen (Ecopark)'),('Chủ đầu tư','Tập đoàn Ecopark'),('Vị trí','Khu đô thị Ecopark, Văn Giang, Hưng Yên, cạnh hồ Thiên Nga'),
     ('Quy mô','3 tòa R1 (39 tầng), R2 (36 tầng), R3 (33 tầng) theo bộ mặt bằng chủ đầu tư; tầng điển hình 15 căn'),
     ('Sản phẩm','Studio, căn 1 – 3 phòng ngủ; Garden Villa tầng 3, tầng Mezza 19, Sky Villa tầng 21, Penthouse 2 tầng trên cùng')],
 nguon='Nguồn: bộ mặt bằng tầng điển hình (R1 bản 18/06/2021, R2 bản 10/07/2021) và mặt bằng tầng đặc biệt (26/10/2021) của chủ đầu tư.',
 quy='Swanlake Onsen đã bàn giao, căn đang giao dịch là hàng chuyển nhượng. Chưa có bảng hàng trên trang nên sa bàn tô màu theo loại căn, không ghi giá đoán.',
 ghiMb='Sa bàn ốp mặt bằng chủ đầu tư lên đúng tầng: tầng 3 (Garden Villa), 05A – 06, 08A – 18, tầng 19 (Mezza), 21 (Sky Villa), 22 đến tầng Penthouse. Tầng 1, 2 (khối đế) và tầng 20 chủ đầu tư không công bố mặt bằng căn. Căn Penthouse là căn 2 tầng, cùng một mã căn. Trên bản vẽ Penthouse tầng dưới tòa R1 có một nhãn in nhầm "M10", sa bàn gộp vào căn PH06 theo ô thông số.',
 ve='Khung căn lấy thẳng từ bản vẽ vector mặt bằng tầng chủ đầu tư, tỉ lệ theo diện tích in trên sơ đồ; tòa đặt khớp mái trên ảnh vệ tinh Esri rồi dời về chân tòa theo độ nghiêng ảnh chụp, lệch vài mét; chiều cao tầng minh họa. Hướng căn tính theo mặt ngoài căn; tầm view ước tính theo hồ, công viên, sân golf, tòa bên cạnh trên OpenStreetMap, chưa tính cây cối, công trình thấp.',
 lien=', <a href="/du-an/Ecopark-Hung-Yen/sky-forest/">Sky Forest</a>, <a href="/du-an/Ecopark-Hung-Yen/haven-park/">Haven Park</a>')
open(D+'index.html','w').write(trang.sinh(P,H))
print(os.path.getsize(D+'index.html')//1024,'KB')
