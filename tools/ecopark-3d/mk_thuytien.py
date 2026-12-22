import json,os,vung,cfg_thuytien as C,trang
for n,g in C.OSMX.items(): vung.OSM[n]={'n':n,'g':g}
H,K=vung.dung(C.Z)
# sơ đồ chỉ in MỘT diện tích (không ghi là tim tường hay thông thủy): hiện đúng số in, không gán loại
for t in H['toa'].values():
    for nh in t['nhom']:
        for u in nh['o']:
            u['d']=u['tt'];u['tt']=None;u['th']=None
D=trang.R+'thuy-tien/';os.makedirs(D,exist_ok=True)
json.dump(H,open(D+'hinh-3d.json','w'),ensure_ascii=False,separators=(',',':'));json.dump(K,open('tt-ket.json','w'),ensure_ascii=False)
import re
P=dict(title='Thủy Tiên Ecopark: sa bàn 3D tòa TT1, TT2, mặt bằng từng căn',desc='Sa bàn 3D Thủy Tiên Sky Villas Ecopark: tòa TT1, TT2 từng tầng, từng căn, mặt bằng chủ đầu tư ốp sàn, loại căn, diện tích, hướng, tầm view.',
 ten='Thủy Tiên Ecopark',ngan='Thủy Tiên',brand='THỦY TIÊN',sub='Ecopark Hưng Yên · tòa TT1, TT2',dau='TT1',TEN={'TT1':'Tòa TT1','TT2':'Tòa TT2'},goc=[0.75,0.65,0.65],
 tt=[('Tên dự án','Thủy Tiên Boutique Residences / Thủy Tiên Sky Villas (Ecopark)'),('Chủ đầu tư','Tập đoàn Ecopark'),('Vị trí','Đường Thủy Nguyên, khu đô thị Ecopark, Văn Giang, Hưng Yên'),
     ('Quy mô','2 tòa trung tầng TT1, TT2; tầng 1 shop thương mại; tầng căn hộ 02, 03, 5A, 05, 06, 8A; tầng Sky Villas trên cùng (theo mặt cắt tầng chủ đầu tư)'),
     ('Sản phẩm','TT1 12 căn/tầng, TT2 16 căn/tầng: Studio, 1 – 3 phòng ngủ; Sky Villas TT1 3 căn, TT2 4 căn')],
 nguon='Nguồn: "MBT - Thuy Tien Sky Villas" (mặt bằng tầng điển hình TT1, TT2, 06/12/2021), layout Sky Villas, phối cảnh của chủ đầu tư.',
 quy='Thủy Tiên chưa có bảng hàng trên trang nên sa bàn tô màu theo loại căn, không ghi giá đoán.',
 ghiMb='Mỗi tòa có 2 kiểu mặt bằng: kiểu 1 cho tầng 02, 5A, 06; kiểu 2 cho tầng 03, 05, 8A (ghi trên sơ đồ chủ đầu tư). Sơ đồ ghi một con số diện tích cho mỗi căn, không ghi là tim tường hay thông thủy, nên trang ghi đúng số đó. Tầng Sky Villas chưa ốp lên sa bàn.',
 ve='Khung căn lấy thẳng từ bản vẽ vector mặt bằng chủ đầu tư. Tòa đặt khớp mái tòa trên ảnh vệ tinh Esri, lệch vài mét; chiều cao tầng theo mặt cắt tầng chủ đầu tư (shop 7 m, tầng căn hộ 3,35 m, 8A 4,1 m, Sky Villas 4,5 m). Hướng căn tính theo mặt ngoài căn; tầm view ước tính theo bản đồ.',
 lien=', <a href="/du-an/Ecopark-Hung-Yen/sky-forest/">Sky Forest</a>, <a href="/du-an/Ecopark-Hung-Yen/haven-park/">Haven Park</a>')
h=trang.sinh(P,H)
h=h.replace('số đầu là diện tích tim tường, số sau là diện tích thông thủy (m²)','diện tích (m²) đúng như số in trên sơ đồ')
h=re.sub(r"import \{ moVung \} from '/du-an/Ecopark-Hung-Yen/vung-3d.js\?v=\d+';\nawait moVung\(\{ ","import { moVung } from '/du-an/Ecopark-Hung-Yen/vung-3d.js?v=14';\nawait moVung({ canh: { url: '/du-an/Ecopark-Hung-Yen/toan-khu-3d.json?v=4', bo: 'thuy-tien' }, nha: '/du-an/Ecopark-Hung-Yen/nha-thap.json?v=1', matTien: { '*': { url: '/du-an/Ecopark-Hung-Yen/mat-tien/thuy-tien.webp?v=1', rong: 8.67, tang: 3 } }, ",h)
open(D+'index.html','w').write(h)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'thuytien','ph.py')).read())   # tầng Sky Villas
