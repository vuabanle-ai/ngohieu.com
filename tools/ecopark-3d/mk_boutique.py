import json,re,os,trang
R=trang.R+'boutique/';H=json.load(open(R+'hinh-3d.json'))
P=dict(title='Swanlake Boutique Ecopark: sa bàn 3D tòa B1, B2, B3, mặt bằng căn',desc='Sa bàn 3D Swanlake Boutique Ecopark: tòa B1, B2, B3 từng tầng, từng căn, mặt bằng chủ đầu tư ốp sàn, diện tích tim tường, thông thủy, sân vườn riêng.',
 ten='Swanlake Boutique Ecopark',ngan='Swanlake Boutique',brand='SWANLAKE BOUTIQUE',sub='Ecopark Hưng Yên · tòa B1, B2, B3',dau='B2',TEN={'B1':'Tòa B1','B2':'Tòa B2','B3':'Tòa B3'},goc=[0.95,0.8,-0.25],
 tt=[('Tên dự án','Swanlake Boutique (Ecopark)'),('Chủ đầu tư','Tập đoàn Ecopark'),('Vị trí','Xen giữa các tòa Swanlake Onsen và The Landmark, ven hồ Thiên Nga, khu đô thị Ecopark, Văn Giang, Hưng Yên'),
     ('Quy mô','3 tòa B1, B2, B3; tầng 01, 02 khối đế cao 7,0 m mỗi tầng; tầng căn hộ 03, 05A, 05, 06 cao 3,5 m (theo sơ đồ cắt tầng chủ đầu tư)'),
     ('Sản phẩm','Mỗi tòa: tầng 3 có 5 căn (313,3 m² + 317,8 m² sân vườn riêng), tầng 05A 4 căn (248,4 m² + 168,7 m²), tầng 5 4 căn (248,4 m² + 90,3 m²), tầng 6 3 căn (183,4 m² + 126,9 m²); căn nào cũng có sân vườn riêng')],
 nguon='Nguồn: "TMB B123 rev6 27102021" (mặt bằng tầng 3, 05A, 5, 6 dùng chung cho tòa B1, B2, B3) và phối cảnh của chủ đầu tư.',
 quy='Swanlake Boutique chưa có bảng hàng trên trang nên sa bàn chưa tô màu theo tình trạng căn, không ghi giá đoán.',
 ghiMb='Diện tích chép đúng số in trên sơ đồ: tim tường / thông thủy, kèm diện tích sân vườn riêng. Sơ đồ không ghi số phòng ngủ nên cột Loại để trống. Mã căn trên sơ đồ gồm số tầng và số căn (VD 305A = tầng 3, căn 05A); trang ghi đủ tòa – tầng – căn.',
 ve='Khung căn lấy từ bản vẽ mặt bằng tầng của chủ đầu tư. Vị trí 3 tòa theo sơ đồ tổng mặt bằng nhỏ in trên bản vẽ (khớp với các tòa Landmark, Onsen đã dựng), lệch vài mét; chiều cao tầng theo sơ đồ cắt tầng chủ đầu tư; hướng, tầm view ước tính theo bản đồ.',
 lien=', <a href="/du-an/Ecopark-Hung-Yen/onsen/">Swanlake Onsen</a>, <a href="/du-an/Ecopark-Hung-Yen/landmark/">The Landmark</a>')
h=trang.sinh(P,H)
h=h.replace('số đầu là diện tích tim tường, số sau là diện tích thông thủy (m²)','số đầu là diện tích tim tường, số sau là diện tích thông thủy (m²), kèm sân vườn riêng')
h=re.sub(r"import \{ moVung \} from '/du-an/Ecopark-Hung-Yen/vung-3d.js\?v=\d+';\nawait moVung\(\{ ","import { moVung } from '/du-an/Ecopark-Hung-Yen/vung-3d.js?v=16';\nawait moVung({ canh: { url: '/du-an/Ecopark-Hung-Yen/toan-khu-3d.json?v=7', bo: 'boutique' }, nha: '/du-an/Ecopark-Hung-Yen/nha-thap.json?v=2', matTien: { '*': { url: '/du-an/Ecopark-Hung-Yen/mat-tien/boutique.webp?v=1', rong: 10.4, tang: 2 } }, ",h)
open(R+'index.html','w').write(h);print('ok',len(h))
