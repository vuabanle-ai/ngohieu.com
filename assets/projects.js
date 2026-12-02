// Danh mục dự án hiển thị trên ngohieu.com. Sửa/thêm dự án tại đây.
// type: 'thap' (thấp tầng) | 'cao' (cao tầng) | 'ca-hai'; tags: 'hot' | 'moi' | 'sap-mo-ban' | 'chuyen-nhuong'; saban: đường dẫn sa bàn 3D nếu có
// Trang chủ: dự án có tag 'sap-mo-ban' nằm ở hàng "Dự án sắp mở bán"; nếu có quy (file quỹ hàng) và quỹ đã có căn thì tự chuyển sang "Dự án đang bán"; tag 'chuyen-nhuong' nằm ở hàng "Dự án hàng chuyển nhượng"
export const PROJECTS = [
 {id:'pho-hien',name:'Phố Hiến Heritage Collection',dev:'Vinhomes',area:'Phố Hiến, Hưng Yên',type:'thap',tags:['hot','moi'],img:'/du-an/Happy-Home-Pho-Hien/img/phoi-canh-tren-cao.jpg',saban:'/du-an/Happy-Home-Pho-Hien/',note:'303 căn liền kề shophouse · sở hữu lâu dài'},
 {id:'ocp2',name:'Vinhomes Ocean Park 2 – The Empire',dev:'Vinhomes',area:'Văn Lâm, Hưng Yên',type:'thap',tags:['hot','moi'],img:'/du-an/vinhomes-ocean-park-2/anh-ocean-park-2.jpg',saban:'/du-an/vinhomes-ocean-park-2/',note:'Sao Biển, Cọ Xanh, Chà Là có mã từng căn; Kinh Đô, San Hô, Hải Âu, Đảo Dừa, Ngọc Trai trên ảnh mặt bằng · thông số & quỹ căn đại lý tự cập nhật'},
 {id:'ocp3',name:'Vinhomes Ocean Park 3 – The Crown',dev:'Vinhomes',area:'Văn Giang, Hưng Yên',type:'thap',tags:['hot','moi'],img:'/du-an/vinhomes-ocean-park-3/anh-ocean-park-3.jpg',saban:'/du-an/vinhomes-ocean-park-3/',note:'8.437 căn có mã từng căn: Hải Đăng, Thời Đại, Ánh Dương, Phố Biển, Vịnh Thiên Đường, Vịnh Tây, Vịnh Xanh, Đảo Ngọc · thông số & quỹ căn đại lý tự cập nhật'},
 {id:'vinhomes-riverside',name:'Vinhomes Riverside & The Harmony',dev:'Vinhomes',area:'Long Biên, Hà Nội',type:'thap',tags:['hot','chuyen-nhuong'],img:'/du-an/vinhomes-riverside/anh-riverside.jpg',saban:'/du-an/vinhomes-riverside/',note:'Sa bàn 2D 9 phân khu: Tulip, Nguyệt Quế, Hướng Dương, Phong Lan, Bằng Lăng, Anh Đào, Hoa Sữa, Hoa Phượng, Hoa Lan'},
 {id:'global-gate',name:'Vinhomes Global Gate – Vin Cổ Loa',dev:'Vinhomes',area:'Cổ Loa, Đông Anh, Hà Nội',type:'thap',tags:['hot','moi'],img:'/du-an/Vinhomes-Global-Gate-Co-Loa/anh-co-loa.jpg',saban:'/du-an/Vinhomes-Global-Gate-Co-Loa/',note:'Tinh Hoa, Thịnh Vượng, Cát Tường trên một sa bàn · mã từng căn · quỹ căn đại lý'},
 {id:'wonder-city',name:'Vinhomes Wonder City',dev:'Vinhomes',area:'Đan Phượng, Hà Nội',type:'thap',tags:[]},
 {id:'green-paradise',name:'Vinhomes Green Paradise Cần Giờ',dev:'Vinhomes',area:'Cần Giờ, TP. Hồ Chí Minh',type:'thap',tags:['hot','moi'],img:'/du-an/Vinhomes-Green-Paradise-Can-Gio/anh-can-gio.jpg',saban:'/du-an/Vinhomes-Green-Paradise-Can-Gio/',note:'Khu A Vịnh Tiên và Khu B Vịnh Ngọc trên một sa bàn · mã từng căn · quỹ căn đại lý tự cập nhật'},
 {id:'king-park',name:'Vinhomes King Park',dev:'Vinhomes · MIK Group',area:'Kinh Bắc, Bắc Ninh',type:'thap',tags:['hot','sap-mo-ban'],quy:'/du-an/Vinhomes-King-Park/quy-hang.json',img:'/du-an/Vinhomes-King-Park/anh-king-park.jpg',saban:'/du-an/Vinhomes-King-Park/',note:'268,8ha, sân golf 90ha · 1.210 căn Thời Đại & Hưng Thịnh có mã từng căn trên sa bàn'},
 {id:'alluvia-city',name:'Alluvia City – Alluvia Onsen',dev:'Xuân Cầu Holding',area:'Văn Giang, Hưng Yên',type:'thap',tags:['moi','sap-mo-ban'],quy:'/du-an/Alluvia-City/quy-hang.json',img:'/du-an/Alluvia-City/anh-alluvia.jpg',saban:'/du-an/Alluvia-City/',note:'Sa bàn 3D phân khu Onsen 50ha · 719 căn liền kề, song lập, đơn lập có mã từng căn · kiến trúc theo phối cảnh CĐT'},
 {id:'hai-van-bay',name:'Vinhomes Hải Vân Bay',dev:'Vinhomes',area:'Đà Nẵng',type:'thap',tags:['moi'],img:'/du-an/Vinhomes-Hai-Van-Bay/anh-dao-ngoc.jpg',saban:'/du-an/Vinhomes-Hai-Van-Bay/',note:'Đảo Ngọc (2.303 căn), Vịnh Mây (457 căn) và Bạch Vân (2.518 căn) có mã từng căn trên sa bàn'},
 {id:'ha-long-xanh',name:'Vinhomes Global Gate Hạ Long',dev:'Vinhomes',area:'Hạ Long Xanh, Quảng Ninh',type:'thap',tags:['moi'],img:'/du-an/Vinhomes-Global-Gate-Ha-Long/anh-ha-long-xanh.jpg',saban:'/du-an/Vinhomes-Global-Gate-Ha-Long/',note:'Vịnh Bình Minh 1 & Thiên Đường Nhiệt Đới 1 trên một sa bàn · quỹ căn đại lý'},
 {id:'lumiere-spring-bay',name:'Lumière Spring Bay',dev:'Masterise Homes',area:'Vinhomes Ocean Park 2, Hưng Yên',type:'cao',tags:[]},
 {id:'masteri-lakeside',name:'Masteri Lakeside',dev:'Masterise Homes',area:'Vinhomes Ocean Park 1, Hà Nội',type:'cao',tags:[]},
 {id:'masteri-trinity',name:'Masteri Trinity Square',dev:'Masterise Homes',area:'Vinhomes Ocean Park 2, Hưng Yên',type:'cao',tags:[]},
 {id:'masteri-sky-quarter',name:'Masteri Sky Quarter',dev:'Masterise Homes',area:'Vinhomes Wonder City, Đan Phượng',type:'cao',tags:['moi']},
 {id:'masteri-era',name:'Masteri Era Landmark',dev:'Masterise Homes',area:'Vinhomes Ocean Park 3, Hưng Yên',type:'cao',tags:[]},
 {id:'masteri-ocp2',name:'Masteri Ocean Park 2',dev:'Masterise Homes',area:'Vinhomes Ocean Park 2, Hưng Yên',type:'cao',tags:[]},
 {id:'lumiere-prime-hills',name:'Lumière Prime Hills',dev:'Masterise Homes',area:'Cổ Loa, Đông Anh, Hà Nội',type:'cao',tags:[]},
 {id:'lumiere-orient-pearl',name:'Lumière Orient Pearl',dev:'Masterise Homes',area:'',type:'cao',tags:[]},
 {id:'lumiere-ocean-crest',name:'Lumière Ocean Crest',dev:'Masterise Homes',area:'',type:'cao',tags:[]},
 {id:'senique',name:'The Senique',dev:'CapitaLand',area:'Hà Nội',type:'cao',tags:[]},
 {id:'fullton',name:'The Fullton Regal',dev:'CapitaLand',area:'Vinhomes Ocean Park 3, Hưng Yên',type:'thap',tags:['hot','moi'],img:'/du-an/The-Fullton-Regal/anh-fullton.jpg',saban:'/du-an/The-Fullton-Regal/',note:'348 căn Regal West & Regal East có mã từng căn: nhà phố, song lập, đơn lập, biệt thự công viên · CSBH · quỹ căn đại lý tự cập nhật'},
 {id:'elegant-park',name:'Elegant Park – MIK Thạch Bàn',dev:'MIK Group',area:'Thạch Bàn, Long Biên, Hà Nội',type:'thap',tags:['hot','moi'],img:'/du-an/Elegant-Park-Thach-Ban/anh-elegant-park.jpg',saban:'/du-an/Elegant-Park-Thach-Ban/',quy:'/du-an/Elegant-Park-Thach-Ban/quy-hang.json',note:'52 căn nhà phố & shophouse 5 tầng LK1, LK2, LK3 có mã từng căn · giá TTTĐ, TTS, vay · CSBH · quỹ căn tự cập nhật'},
 {id:'windsor',name:'The Windsor Collection – Ciputra Hà Nội',dev:'M-Holdings · Legacy Holdings',area:'Ciputra, Tây Hồ – Bắc Từ Liêm, Hà Nội',type:'thap',tags:['hot','moi'],img:'/du-an/The-Windsor-Collection/anh-windsor.jpg',saban:'/du-an/The-Windsor-Collection/',quy:'/du-an/The-Windsor-Collection/quy-hang.json',note:'Khoảng 140 dinh thự, biệt thự đảo hồ, 3 phân khu The Regent Q2, The Royal CT07, The Hyde BT8-9 có mã từng căn · giá niêm yết & 3 phương án thanh toán · quỹ căn tự cập nhật'},
 {id:'sunshine-legend',name:'Sunshine Legend City',dev:'Sunshine Group',area:'Hà Nội',type:'cao',tags:[]},
 {id:'alluvia',name:'Alumi & Alluvia Xuân Cầu',dev:'',area:'Xuân Cầu, Văn Giang, Hưng Yên',type:'ca-hai',tags:[]},
 {id:'harbor-skyline',name:'The Harbor Skyline Vũ Yên',dev:'MIK Group',area:'Vũ Yên, Hải Phòng',type:'cao',tags:[]},
 {id:'imperia-ocean-city',name:'The Parkland – Imperia Ocean City',dev:'MIK Group',area:'Vinhomes Ocean Park 2, Hưng Yên',type:'cao',tags:['hot','moi'],img:'/du-an/The-Parkland/anh-the-parkland.jpg',saban:'/du-an/The-Parkland/',note:'8 tòa P1, P2, P3, P5, P6, P8, M1, M3 · bảng tầng từng căn, giá, hướng, view · layout tầng điển hình · quỹ căn tự cập nhật'},
 {id:'gamuda-central-park',name:'Gamuda Central Park – Gamuda City',dev:'Gamuda Land',area:'Gamuda City, P. Yên Sở, Hà Nội',type:'cao',tags:['hot','sap-mo-ban'],img:'/du-an/Gamuda-Central-Park/anh-gamuda-central-park.jpg',saban:'/du-an/Gamuda-Central-Park/',note:'Tháp Brighton – 928 căn Studio đến 3PN, 3 cánh B1·B2·B3 · sa bàn 3D, bảng tầng từng căn · giá từ 92 tr/m² · CSBH 5 phương án'},
 {id:'maison-privee',name:'Maison Privée',dev:'Diamond Holdings',area:'Tây Hồ Tây, Hà Nội',type:'cao',tags:['hot','moi'],img:'/du-an/Maison-Privee/anh-maison-privee.jpg',saban:'/du-an/Maison-Privee/',quy:'/du-an/Maison-Privee/quy-hang.json',note:'Tòa M & tòa P – 490 căn 2PN+ đến Duplex, Penthouse · bảng tầng từng căn, GFA/NFA, layout căn · bảng tính giá 4 phương án thanh toán'},
 {id:'the-cityon',name:'The CityOn - Imperia Ocean City',dev:'MIK Group',area:'Vinhomes Ocean Park 3, Văn Giang, Hưng Yên',type:'cao',tags:['hot','moi'],img:'/du-an/Imperia-The-Cityon/anh-the-cityon.jpg',saban:'/du-an/Imperia-The-Cityon/',note:'Tòa A2 – 601 căn Studio đến Penthouse · bảng tầng từng căn, giá, hướng, view · quỹ độc quyền · quỹ căn tự cập nhật'},
 {id:'cosmopolitan',name:'The Cosmopolitan',dev:'MIK Group',area:'',type:'cao',tags:[]},
 {id:'magnolia',name:'The Magnolia',dev:'MIK Group',area:'Phố Nối, Hưng Yên',type:'cao',tags:[]},
 {id:'imperia-sky-park',name:'Imperia Sky Park',dev:'MIK Group',area:'',type:'cao',tags:[]},
 {id:'imperia-holiday',name:'Imperia Holiday Hạ Long',dev:'MIK Group',area:'Hạ Long, Quảng Ninh',type:'cao',tags:[]},
 {id:'imperia-signature',name:'Imperia Signature Cổ Loa',dev:'MIK Group',area:'Cổ Loa, Đông Anh, Hà Nội',type:'cao',tags:[]},
 {id:'matrix-one',name:'The Matrix One',dev:'MIK Group',area:'Nam Từ Liêm, Hà Nội',type:'cao',tags:[]},
 {id:'ninety',name:'The Ninety Complex',dev:'',area:'90 Đường Láng, Hà Nội',type:'cao',tags:[]},
 {id:'eco-central-park',name:'Eco Central Park',dev:'Ecopark',area:'Nghệ An',type:'thap',tags:[]},
 {id:'eco-retreat',name:'Eco Retreat',dev:'Ecopark',area:'Long An',type:'thap',tags:[]},
 {id:'haus-coastal',name:'Haus Coastal Quảng Ngãi',dev:'',area:'Quảng Ngãi',type:'thap',tags:[]}
];
export const TYPE={thap:'Thấp tầng',cao:'Cao tầng','ca-hai':'Thấp & cao tầng'};
export const TAG={hot:'HOT',moi:'Mới','sap-mo-ban':'Sắp mở bán','chuyen-nhuong':'Chuyển nhượng'};

// Biến động quỹ hàng trong ngày (căn mới / đã bán) của các sa bàn có quỹ hàng — file do tools/bien_dong.py ghi.
export const BIEN_DONG = {
 'pho-hien':{src:['/du-an/Happy-Home-Pho-Hien/bien-dong.json']},
 'ocp2':{src:['/du-an/Ocean-City/bien-dong.json'],ma:'^(CX|SB|CL|KĐ|BX|ĐLNT|NT|SH|HA|ĐD|ĐĐD|ĐLSH)'},
 'ocp3':{src:['/du-an/Ocean-City/bien-dong.json'],ma:'^(HĐ|TĐ|AD|PB|VTĐ|VT|ĐLHĐ|VX|ĐLBM|ĐN)'},
 'hai-van-bay':{src:['/du-an/Vinhomes-Hai-Van-Bay/bien-dong.json','/du-an/Vinhomes-Hai-Van-Bay/bien-dong-vinh-may.json','/du-an/Vinhomes-Hai-Van-Bay/bien-dong-bach-van.json']},
 'ha-long-xanh':{src:['/du-an/Vinhomes-Global-Gate-Ha-Long/bien-dong.json']},
 'king-park':{src:['/du-an/Vinhomes-King-Park/bien-dong.json']},
 'alluvia-city':{src:['/du-an/Alluvia-City/bien-dong.json']},
 'imperia-ocean-city':{src:['/du-an/The-Parkland/bien-dong.json']},
 'the-cityon':{src:['/du-an/Imperia-The-Cityon/bien-dong.json']},
 'fullton':{src:['/du-an/The-Fullton-Regal/bien-dong.json']},
 'elegant-park':{src:['/du-an/Elegant-Park-Thach-Ban/bien-dong.json']},
 'windsor':{src:['/du-an/The-Windsor-Collection/bien-dong.json']},
};
