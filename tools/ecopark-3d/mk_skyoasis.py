import json,os,vung,cfg_skyoasis as C,trang
H,K=vung.dung(C.Z)
D=trang.R+'sky-oasis/';os.makedirs(D,exist_ok=True)
json.dump(H,open(D+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(K,open('so-ket.json','w'),ensure_ascii=False)
P=dict(title='Sky Oasis Ecopark: sa bàn 3D tòa S1, S2, S3, S-Premium, mặt bằng',desc='Sa bàn 3D Sky Oasis Ecopark: tòa S1, S2, S3, S-Premium từng tầng, từng căn, mặt bằng chủ đầu tư ốp sàn, diện tích, hướng, tầm view.',
 ten='Sky Oasis Ecopark',ngan='Sky Oasis',brand='SKY OASIS',sub='Ecopark Hưng Yên · tòa S1, S2, S3, S-Premium',dau='S3',TEN={'S1':'Tòa S1','S2':'Tòa S2','S3':'Tòa S3','SP':'S-Premium'},goc=[-.3,.85,1.0],
 tt=[('Tên dự án','Sky Oasis Residences (Ecopark)'),('Chủ đầu tư','Tập đoàn Ecopark'),('Vị trí','Khu đô thị Ecopark, Văn Giang, Hưng Yên'),
     ('Quy mô','4 tòa S1, S2, S3, S-Premium (SP); tầng điển hình S1, S2 17 căn, S3 17 căn, SP 15 căn theo mặt bằng chủ đầu tư'),
     ('Sản phẩm','Studio, căn 1 – 3 phòng ngủ, 2 phòng ngủ +1; Pool/Garden Villa tầng 3, Mezza tầng 20, Duplex tầng 22 – 23, Penthouse Duplex tầng 40 – 41')],
 nguon='Nguồn: mặt bằng tầng điển hình S1 (bộ "Mặt bằng tầng điển hình & layout căn hộ"), S2, S3 (rev7 30/07/2020), SP (rev5 15/09/2020); Mezza, Duplex tầng 22 – 23, 40 – 41 tòa S3 và SP (rev10 13/10/2020) của chủ đầu tư.',
 quy='Sky Oasis đã bàn giao, căn đang giao dịch là hàng chuyển nhượng. Chưa có bảng hàng trên trang nên sa bàn tô màu theo loại căn, không ghi giá đoán.',
 ghiMb='Tầng ghi đúng như bản vẽ chủ đầu tư: S1, S2 ghi "tầng 4 – 19 & 22 – 39" nên đánh số 1 – 41; S3, SP ghi "05A – 19 & 24 – 39" nên dùng tên 05A, 08A, 12A, 15A, 18A. Diện tích tòa S2 và SP khác nhau theo nhóm tầng, sa bàn chia đúng nhóm như sơ đồ. Căn Duplex là căn 2 tầng, cùng một mã. Tầng Pool/Garden Villa (3), Mezza, Penthouse của S1, S2 chưa ốp lên sa bàn.',
 ve='Khung căn S3, SP lấy thẳng từ bản vẽ vector mặt bằng chủ đầu tư; S1, S2 tách theo màu tô trên ảnh mặt bằng. Tỉ lệ theo diện tích in trên sơ đồ, tòa đặt khớp mái tòa trên ảnh vệ tinh Esri (S1, S2, SP theo khối nhà OpenStreetMap), lệch vài mét; chiều cao tầng minh họa. Hướng căn tính theo mặt ngoài căn; tầm view ước tính theo hồ, công viên, tòa bên cạnh trên OpenStreetMap.',
 lien=', <a href="/du-an/Ecopark-Hung-Yen/onsen/">Swanlake Onsen</a>, <a href="/du-an/Ecopark-Hung-Yen/sky-forest/">Sky Forest</a>, <a href="/du-an/Ecopark-Hung-Yen/haven-park/">Haven Park</a>')
open(D+'index.html','w').write(trang.sinh(P,H))
