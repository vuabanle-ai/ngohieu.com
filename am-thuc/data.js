// Danh bạ ẩm thực ngohieu.com/am-thuc — dữ liệu quán.
// Nguồn: thông tin công khai (Google Maps, fanpage quán, bài review). Mô tả do ngohieu.com tự viết.
// Trường: id, n (tên), c (loại), a (địa chỉ), h (giờ mở cửa [[mở,đóng],...] theo giờ, null = chưa rõ),
//         m (món nổi bật), p (mức giá), t (điện thoại), w (fanpage/web), x (ghi chú), u (ngày cập nhật), ok (đã xác minh tại chỗ)
window.AT_KHU = {
  'ecopark': {
    ten: 'Ecopark', full: 'Khu đô thị Ecopark, Văn Giang, Hưng Yên',
    gm: 'Ecopark Văn Giang Hưng Yên', saban: '/du-an/', sabanTen: 'Dự án đang bán',
    mo: 'Phố Trúc, Thảo Nguyên, Marina Thủy Nguyên, Đảo – quán ăn quanh khu đô thị xanh Ecopark.'
  },
  'vinhomes-ocean-park-1': {
    ten: 'Vinhomes Ocean Park 1', full: 'Vinhomes Ocean Park, Gia Lâm, Hà Nội',
    gm: 'Vinhomes Ocean Park Gia Lâm Hà Nội', saban: '/du-an/vinhomes-ocean-park/', sabanTen: 'Bảng giá Ocean Park 1',
    mo: 'Vincom Mega Mall tầng 4, chân đế các tòa S, phố Hải Âu – nơi ăn uống đông vui nhất Ocean Park 1.'
  },
  'vinhomes-ocean-park-2': {
    ten: 'Vinhomes Ocean Park 2', full: 'Vinhomes Ocean Park 2 The Empire, Văn Giang, Hưng Yên',
    gm: 'Vinhomes Ocean Park 2 Hưng Yên', saban: '/du-an/vinhomes-ocean-park-2/', sabanTen: 'Sa bàn Ocean Park 2',
    mo: 'Phân khu Chà Là, Sao Biển, Đại lộ Ngọc Trai, Kinh đô Ánh Sáng, K-Town và phố Little Hong Kong.'
  },
  'vinhomes-ocean-park-3': {
    ten: 'Vinhomes Ocean Park 3', full: 'Vinhomes Ocean Park 3 The Crown, Văn Giang, Hưng Yên',
    gm: 'Vinhomes Ocean Park 3 Hưng Yên', saban: '/du-an/vinhomes-ocean-park-3/', sabanTen: 'Sa bàn Ocean Park 3',
    mo: 'Grand World (The Venice, các dãy PT, PB) và phố biển quanh VinWonders Water Park.'
  }
};

window.AT_LOAI = {
  'pho':       { vi: 'Phở', en: 'Pho', ic: '🍜', mau: '#fff1e6', chu: '#a34a00', gio: [[6,10.5],[17,21]] },
  'bun':       { vi: 'Bún – miến', en: 'Noodles', ic: '🥢', mau: '#fdf0e2', chu: '#8a4b00', gio: [[6.5,14],[17,21]] },
  'com':       { vi: 'Cơm', en: 'Rice', ic: '🍚', mau: '#f2f6e8', chu: '#4b6a0f', gio: [[10,14],[17,21]] },
  'an-vat':    { vi: 'Ăn vặt – ốc', en: 'Snacks', ic: '🍢', mau: '#fff4cc', chu: '#7a5a00', gio: [[14,22.5]] },
  'ca-phe':    { vi: 'Cà phê – trà', en: 'Coffee & tea', ic: '☕', mau: '#efe7df', chu: '#5b3b22', gio: [[7,22.5]] },
  'nha-hang':  { vi: 'Nhà hàng', en: 'Restaurants', ic: '🍽️', mau: '#e8f0ff', chu: '#1b4fb8', gio: [[10.5,14],[17,22]] },
  'lau-nuong': { vi: 'Lẩu – nướng', en: 'Hotpot & BBQ', ic: '🔥', mau: '#ffe6e6', chu: '#b5121a', gio: [[10.5,14],[17,22.5]] },
  'nhau':      { vi: 'Quán nhậu', en: 'Beer & bites', ic: '🍻', mau: '#eaf6ee', chu: '#16753c', gio: [[16,24]] },
  'khu':       { vi: 'Phố ẩm thực', en: 'Food streets', ic: '📍', mau: '#f1ecff', chu: '#5a3db5', gio: [[8,22]] }
};

window.AT_QUAN = {
  'ecopark': [
    { id:'ep-quan-hue', ll:[20.9739,105.923151], n:'Quán Huế – Món truyền thống', c:'nha-hang', a:'Nhà 19 dãy A, Phố Trúc, KĐT Ecopark', h:[[8,21]], m:'Bún chả nướng, các món cuốn, món Huế', p:'Bình dân', t:'0985 367 829', w:'https://www.facebook.com/quanhue.ecopark' },
    { id:'ep-alfresco', ll:[20.974062,105.923061], n:"Al Fresco's Ecopark", c:'nha-hang', a:'A17 Phố Trúc, KĐT Ecopark', h:[[11,21]], m:'Sườn nướng, bít tết, pizza, mì Ý', p:'Trung bình – cao' },
    { id:'ep-nagomi', ll:[20.952472,105.938678], n:'Nagomi – Nhà hàng Nhật', c:'nha-hang', a:'Tầng 1 tòa Lake 2, KĐT Ecopark', h:[[11,14],[17.5,22]], m:'Sushi, sashimi, set cơm Nhật', p:'Trung bình – cao', t:'0366 786 168', w:'https://www.facebook.com/Nagomi.japanese168' },
    { id:'ep-ab-sushi', n:'AB Sushi', c:'nha-hang', a:'A13–A15 Phố Trúc, KĐT Ecopark', h:[[11,14.5],[17.5,21.5]], m:'Sushi, cơm cuộn, món Nhật', p:'Trung bình', t:'0915 926 266' },
    { id:'ep-ga-len-mam', n:'Gà Lên Mâm', c:'nha-hang', a:'Phố Trúc, KĐT Ecopark', h:null, m:'Gà ta các món, mẹt gà', p:'Trung bình', x:'Có chỗ đỗ ô tô' },
    { id:'ep-charming', ll:[20.972568,105.923135], n:'Charming Hanoi', c:'nha-hang', a:'Số 129–130 dãy D, Phố Trúc, KĐT Ecopark', h:[[7,22]], m:'Món Việt, món Hà Nội', p:'Trung bình', t:'0903 481 683' },
    { id:'ep-thuy-beo', n:'Thúy Béo – Cơm ngon', c:'com', a:'Phố Trúc, KĐT Ecopark', h:null, m:'Cơm gia đình, món xào, canh', p:'Bình dân', x:'Quán 2 tầng, rộng' },
    { id:'ep-van-an', n:'Vạn An – Ẩm thực dân tộc', c:'nha-hang', a:'35–36 Khu Thảo Nguyên, KĐT Ecopark', h:null, m:'Món vùng cao, món dân tộc', p:'Trung bình' },
    { id:'ep-the-island', ll:[20.959526,105.925432], n:'The Island – Biệt thự Đảo', c:'nha-hang', a:'Biệt thự Đảo, KĐT Ecopark', h:null, m:'Món Á – Âu, set ăn sáng, rượu vang', p:'Cao cấp', x:'Phù hợp tiếp khách, kỷ niệm' },
    { id:'ep-bun-bo-ngon', n:'Bún Bò Ngon Ecopark', c:'bun', a:'KĐT Ecopark', h:null, m:'Bún bò, bún trộn Nam Bộ', p:'~40.000đ/bát' },
    { id:'ep-pho-hieu', n:'Phở Hiếu', c:'pho', a:'KĐT Ecopark', h:null, m:'Phở bò', p:'Bình dân' },
    { id:'ep-ava', n:'Ava Cafeteria', c:'pho', a:'188A Marina Thủy Nguyên, KĐT Ecopark', h:null, m:'Phở sốt vang, bún giả cầy, đồ ăn sáng', p:'Bình dân', x:'Mở từ 6h sáng, bán mang về, free ship quanh Ecopark' },
    { id:'ep-dien-bao', ll:[20.948338,105.934676], n:'Cà phê Điện Báo', c:'ca-phe', a:'Căn 01 Thủy Nguyên, KĐT Ecopark', h:[[7,23]], m:'Cà phê phin rang tại chỗ, đá xay, kem, chè', p:'15.000 – 50.000đ', x:'Đỗ được ô tô' },
    { id:'ep-lofita', ll:[20.95358,105.942509], n:'Lofita Thảo Nguyên', c:'ca-phe', a:'45A Thảo Nguyên, KĐT Ecopark', h:[[9,22.5]], m:'Cà phê, trà; sân thượng nhìn hồ', p:'Trung bình', t:'096 856 67 89', w:'https://www.facebook.com/Lofita.ThaonguyenEcopark', x:'Hồ cá koi, tầng 4 yên tĩnh' },
    { id:'ep-ciao', ll:[20.974123,105.922306], n:'Ciao Cafe Ecopark', c:'ca-phe', a:'A1 Phố Trúc, KĐT Ecopark', h:[[8,23]], m:'Cà phê, nước ép, đồ ăn nhẹ', p:'Trung bình', x:'Không gian ngoài trời rộng' },
    { id:'ep-moonlight', n:'Moonlight – Food & Drinks', c:'ca-phe', a:'125B Thủy Nguyên, KĐT Ecopark', h:null, m:'Đồ uống pha chế, đồ ăn vặt', p:'Bình dân' },
    { id:'ep-dak-ha', ll:[20.973816,105.925723], n:'Đắk Hà Cafe', c:'ca-phe', a:'Tầng trệt chung cư B1, KĐT Ecopark', h:null, m:'Cà phê', p:'Bình dân' },
    { id:'ep-hoang-gia', ll:[20.947407,105.940503], n:'Hoàng Gia Food & Chill', c:'an-vat', a:'KĐT Ecopark', h:[[0,24]], m:'Đồ ăn vặt, đồ uống, giao hàng', p:'Bình dân', t:'0943 455 554' },
    { id:'ep-pizza-hip', ll:[20.945898,105.940737], n:'Pizza Hip', c:'an-vat', a:'Gần KĐT Ecopark, Văn Giang', h:null, m:'Pizza, mì Ý', p:'Trung bình' },
    { id:'ep-bonchon', ll:[20.948689,105.934793], n:'Bonchon Ecopark', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Gà rán Hàn Quốc, cơm trộn, tokbokki – món Hàn', p:'Trung bình', t:'098 189 80 39', w:'https://www.facebook.com/Bonchon.ecopark/' },
    { id:'ep-crazy-horse', n:'Crazy Horse – món Hàn & Anh', c:'nha-hang', a:'12 Thủy Nguyên, KĐT Ecopark', h:null, m:'Món Hàn Quốc và món Anh', p:'Trung bình', t:'0911 116 670', x:'Không gian ấm cúng' },
    { id:'ep-my-tuong-vien', ll:[20.962056,105.931801], n:'Mỹ Tường Viên – Ẩm thực Trung Hoa', c:'nha-hang', a:'29–30 Phố Trúc, KĐT Ecopark', h:null, m:'Dimsum, lẩu Trung Hoa, mì, cơm', p:'Trung bình', x:'Bếp mở' },
    { id:'ep-yi-he-tang', ll:[20.948306,105.938601], n:'Yi He Tang Ecopark', c:'ca-phe', a:'173 Marina, KĐT Ecopark', h:null, m:'Trà sữa kiểu Đài Loan', p:'Bình dân', t:'08 2222 2173', w:'https://www.facebook.com/yihetangecopark' },
    { id:'ep-bhai-bhai', ll:[20.947938,105.935829], n:'Bhai Bhai Kitchen – Ấn Độ & Pakistan', c:'nha-hang', a:'118 Thủy Nguyên, KĐT Ecopark', h:[[8,22]], m:'Cà ri, bánh naan, món Ấn Độ – Pakistan', p:'Trung bình', t:'0936 054 338' },
    { id:'ep-kaigoshi', n:'KaiGoshi – Nhà hàng Nhật', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món Nhật', p:'Trung bình' },
    { id:'ep-broadway', n:'Broadway Grill', c:'nha-hang', a:'Grand Marina, KĐT Ecopark', h:null, m:'Steak, pizza, burger, sườn nướng, pasta, salad – món Âu', p:'Trung bình – cao', t:'024 7100 0086' },
    { id:'ep-hoang-beo', ll:[20.950777,105.935052], n:'Bánh tráng Hoàng Bèo – Ecopark', c:'an-vat', a:'105 Marina, KĐT Ecopark', h:[[8,21]], m:'Bánh tráng cuốn thịt heo, món miền Trung', p:'Bình dân', t:'0879 246 666' },
    { id:'ep-pho-truc', n:'Phố Trúc – phố ẩm thực', c:'khu', a:'Phố Trúc, KĐT Ecopark', h:[[7,22]], m:'Tập trung nhà hàng, cà phê, bar; chợ quê, chợ đêm cuối tuần', p:'Đủ mức', x:'Cuối tuần có chợ ẩm thực ngoài trời' },
    { id:'ep-hai-san-bong-lau', ll:[20.972101,105.923285], n:'Hải Sản Bông Lau – Ecopark', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Hải sản', p:'' },
    { id:'ep-an-nhien', ll:[20.970267,105.927196], n:'Ẩm Thực Ven Sông An Nhiên', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món Việt, view sông', p:'' },
    { id:'ep-bun-ca-linh-dam', ll:[20.969257,105.922308], n:'Bún Cá Linh Đàm', c:'bun', a:'KĐT Ecopark, Văn Giang', h:null, m:'Bún cá', p:'' },
    { id:'ep-de-ha-beo', ll:[20.966464,105.919252], n:'Nhà Hàng Lẩu Dê Hạ Béo', c:'lau-nuong', a:'KĐT Ecopark, Văn Giang', h:null, m:'Lẩu dê, dê các món', p:'' },
    { id:'ep-garden-bistro', ll:[20.966553,105.926315], n:'The Garden Bistro', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món Âu, sân vườn', p:'' },
    { id:'ep-ting-ting', ll:[20.965273,105.923305], n:'Ting Ting Food', c:'an-vat', a:'KĐT Ecopark, Văn Giang', h:[[9,23]], m:'Đồ ăn vặt', p:'' },
    { id:'ep-moshi-moshi', ll:[20.963718,105.92245], n:'Moshi Moshi', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món Nhật', p:'' },
    { id:'ep-ha-my', ll:[20.96299,105.916034], n:'Hải Sản Hà My', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Hải sản', p:'' },
    { id:'ep-rotondo', ll:[20.961469,105.920389], n:'Rotondo – True Italian Taste', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Pizza, mì Ý, món Ý', p:'' },
    { id:'ep-them-di', ll:[20.960795,105.920872], n:'Tiệm ăn Thêm đi', c:'com', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món ăn gia đình', p:'' },
    { id:'ep-nuong-lau-eco', n:'Nướng Lẩu Eco', c:'lau-nuong', a:'KĐT Ecopark, Văn Giang', h:null, m:'Lẩu, nướng', p:'' },
    { id:'ep-huong-hue', n:'Nhà Hàng Hương Huế', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món Huế', p:'' },
    { id:'ep-tien-ich-365', ll:[20.957884,105.928412], n:'Tiện Ích 365', c:'an-vat', a:'KĐT Ecopark, Văn Giang', h:null, m:'Đồ ăn nhanh, đồ uống', p:'' },
    { id:'ep-kobe-steak', ll:[20.955051,105.931475], n:'Kobe Steak Ecopark', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:[[10,14],[17,21]], m:'Bít tết, món Âu', p:'', x:'Nghỉ thứ Hai' },
    { id:'ep-nollowa', ll:[20.95356,105.933194], n:'Nollowa Chicken EcoPark', c:'an-vat', a:'KĐT Ecopark, Văn Giang', h:null, m:'Gà rán', p:'' },
    { id:'ep-bep-moc', ll:[20.95262,105.937627], n:'Bếp Mộc', c:'com', a:'KĐT Ecopark, Văn Giang', h:null, m:'Cơm, món Việt', p:'' },
    { id:'ep-nam-duong', ll:[20.954411,105.94251], n:'Nhà Hàng Nam Dương – Lẩu Cua', c:'lau-nuong', a:'KĐT Ecopark, Văn Giang', h:null, m:'Lẩu cua đồng', p:'' },
    { id:'ep-bep-ba-lan', ll:[20.95292,105.942204], n:'Bếp Bà Lan – Cơm chan vị nhà', c:'com', a:'KĐT Ecopark, Văn Giang', h:null, m:'Cơm gia đình', p:'' },
    { id:'ep-donburi', ll:[20.952009,105.933878], n:'Donburi Ya Onsen', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Cơm Nhật donburi', p:'' },
    { id:'ep-puro-house', ll:[20.9505,105.939245], n:'Puro House Ecopark', c:'ca-phe', a:'KĐT Ecopark, Văn Giang', h:[[7.5,22]], m:'Cà phê, đồ ăn nhẹ', p:'' },
    { id:'ep-vi-eatery', ll:[20.949489,105.934161], n:'Vị Eatery', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món Á – Việt', p:'' },
    { id:'ep-osakado', ll:[20.948582,105.935944], n:'Lẩu Nấm Osakado Marina Ecopark', c:'lau-nuong', a:'KĐT Ecopark, Văn Giang', h:[[8,21]], m:'Lẩu nấm', p:'' },
    { id:'ep-siamora', ll:[20.94799,105.94105], n:'Nhà hàng Thái Siamora', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món Thái', p:'' },
    { id:'ep-ga-hung-thuy', ll:[20.952119,105.942144], n:'Gà Già Hùng Thuỷ 1', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Gà già các món', p:'' },
    { id:'ep-sapa', ll:[20.946417,105.932126], n:'Nhà Hàng SaPa', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món vùng cao', p:'' },
    { id:'ep-bep-co-nhan', ll:[20.946915,105.939626], n:'Nhà hàng Bếp Cô Nhàn – Lẩu', c:'lau-nuong', a:'KĐT Ecopark, Văn Giang', h:null, m:'Lẩu, món Việt', p:'' },
    { id:'ep-ngoc-thoan', ll:[20.944063,105.941968], n:'Nhà Hàng Ngọc Thoan Cây Cảnh', c:'nha-hang', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món Việt, sân vườn', p:'' },
    { id:'ep-lotteria', n:'Chicken By Lotteria', c:'an-vat', a:'KĐT Ecopark, Văn Giang', h:null, m:'Gà rán, burger', p:'' },
    { id:'ep-moc-quan', n:'Mộc Quán', c:'nhau', a:'KĐT Ecopark, Văn Giang', h:null, m:'Món nhậu', p:'' },
    { id:'ep-canh-ca', n:'Canh Cá Thành Hằng', c:'bun', a:'KĐT Ecopark, Văn Giang', h:null, m:'Bánh đa canh cá', p:'' },
    { id:'ep-ngon-nuong', n:'Ngon Nướng', c:'lau-nuong', a:'KĐT Ecopark, Văn Giang', h:null, m:'Đồ nướng', p:'' }
  ],

  'vinhomes-ocean-park-1': [
    { id:'o1-bun-cha-khuyen', ll:[20.990012,105.940754], n:'Bún chả Khuyên', c:'bun', a:'S2.01 – 01S15, Vinhomes Ocean Park', h:[[6,22]], m:'Bún chả, nem', p:'Bình dân' },
    { id:'o1-com-bao-cap', n:'Cơm Bao Cấp 1993s', c:'com', a:'Shop 08 sảnh S2.16, Vinhomes Ocean Park', h:[[11,14.5],[18,21]], m:'Cơm kiểu bao cấp, món nhà', p:'Bình dân' },
    { id:'o1-pho-ga', n:'Phở gà – S2.09', c:'pho', a:'S2.09-01.20, Vinhomes Ocean Park', h:null, m:'Phở gà, miến gà', p:'Bình dân', t:'0949 001 994', w:'https://www.facebook.com/Pho.Ga.Phuong/' },
    { id:'o1-bun-oc', n:'Quán Bún ốc Ngon', c:'bun', a:'Tầng 1, 01S10 tòa S2.12, Vinhomes Ocean Park', h:[[6.5,14],[17.5,22]], m:'Bún ốc truyền thống', p:'Bình dân', t:'0919 798 889' },
    { id:'o1-hee-mang', n:'Gà chiên Hee Mang', c:'an-vat', a:'Tòa S2.12 – 01S8A, Vinhomes Ocean Park', h:null, m:'Gà chiên hơn 15 loại sốt, pizza, cơm gà', p:'Trung bình', x:'Tên cũ: Choong Nam Chicken' },
    { id:'o1-koh-yam', ll:[20.992661,105.959592], n:'Koh Yam – Thai Kitchen & Dessert', c:'nha-hang', a:'BT Hải Âu 01-01, Vinhomes Ocean Park', h:null, m:'Món Thái, tráng miệng Thái', p:'Trung bình', t:'0901 165 577', w:'https://www.facebook.com/KohYamThai', x:'Đối diện Vincom Mega Mall' },
    { id:'o1-gia-khanh', ll:[20.994245,105.959407], n:'Lẩu nấm Gia Khánh', c:'lau-nuong', a:'269 Hải Âu 2, Vinhomes Ocean Park', h:[[10.5,21.5]], m:'Lẩu nấm', p:'Trung bình', t:'1900 0056', w:'https://launamgiakhanh.vn' },
    { id:'o1-ollis', ll:[20.991284,105.943747], n:"Oliver's Pizza", c:'nha-hang', a:'S215/01S16, Vinhomes Ocean Park', h:[[10,22]], m:'Pizza, mì Ý', p:'Trung bình' },
    { id:'o1-manwah', n:'Manwah', c:'lau-nuong', a:'Tầng 4, Vincom Mega Mall Ocean Park', h:[[10,21.5]], m:'Lẩu Đài Loan, quầy sốt – rau – tráng miệng', p:'Từ 429.000đ/người', menu:[['Buffet Quý Viên','429.000đ'],['Buffet Thịnh Viên','529.000đ'],['Buffet Thượng Viên','589.000đ'],['Set bò tươi Tứ Xuyên','570.000đ'],['Set bò tươi Ngũ Tuyền','660.000đ']], x:'Giá tham khảo 10/2026, chưa gồm VAT' },
    { id:'o1-haidilao', n:'Haidilao', c:'lau-nuong', a:'Tầng 1, Vincom Mega Mall Ocean Park', h:[[10,21.5]], m:'Lẩu Tứ Xuyên', p:'Trung bình – cao', t:'024 3903 9090', w:'https://www.facebook.com/HAIDILAOHANOI' },
    { id:'o1-gogi', n:'GoGi House', c:'lau-nuong', a:'Tầng 4, Vincom Mega Mall Ocean Park', h:[[10,21.5]], m:'Nướng Hàn Quốc', p:'199.000 – 539.000đ/người', t:'1900 6622', w:'https://www.gogi.com.vn/', menu:[['Buffet nướng (tùy gói)','199.000 – 539.000đ'],['Gọi món lẻ','từ 69.000đ/món'],['Trẻ em dưới 1m','Miễn phí']], x:'Giá tham khảo, tùy gói và chương trình' },
    { id:'o1-kien-minh', n:'Trâu tươi Kiến Minh', c:'nha-hang', a:'Tầng 4, Vincom Mega Mall Ocean Park', h:[[8,22]], m:'Các món trâu tươi', p:'Trung bình', t:'0904 999 222', w:'https://www.facebook.com/TrauTuoiKienMinh/' },
    { id:'o1-net-hue', n:'Nét Huế Vincom Ocean Park', c:'nha-hang', a:'L4-02, Vincom Mega Mall Ocean Park', h:[[9,21.5]], m:'Món Huế', p:'Trung bình' },
    { id:'o1-alfresco', n:"Al Fresco's Ocean Park", c:'nha-hang', a:'L4-20, Vincom Mega Mall Ocean Park', h:[[11,21]], m:'Sườn nướng, bít tết, pizza', p:'Trung bình – cao', t:'024 3202 0358' },
    { id:'o1-dakgalbi', n:'Mr. Dakgalbi', c:'nha-hang', a:'Tầng 4, Vincom Mega Mall Ocean Park', h:[[10.5,22]], m:'Gà xào cay Dakgalbi', p:'Trung bình', t:'0398 586 197' },
    { id:'o1-texas', n:'Texas Chicken', c:'an-vat', a:'Tầng 4, Vincom Mega Mall Ocean Park', h:[[10,21.5]], m:'Gà rán, burger', p:'Bình dân', t:'024 6658 4057' },
    { id:'o1-atlas', n:'Gà rán Atlas', c:'an-vat', a:'Tầng 4, Vincom Mega Mall Ocean Park', h:[[10,21.5]], m:'Gà rán', p:'Bình dân', t:'0963 315 808' },
    { id:'o1-pho-dinh-3', n:'Phở Định 3', c:'pho', a:'Căn HA01.75 đường Hải Âu 1, Vinhomes Ocean Park', h:[[6.5,14],[16,20.5]], m:'Phở, bún', p:'Bình dân' },
    { id:'o1-pho-ga-vm17', ll:[20.990276,105.955286], n:'Phở gà VM17', c:'pho', a:'HA10.SP8A12, Vinhomes Ocean Park', h:[[6,14]], m:'Phở gà, bún gà', p:'Bình dân' },
    { id:'o1-pho-ly-quoc-su', n:'Phở Lý Quốc Sư – Ocean Park 1', c:'pho', a:'Căn 01S11 tòa P3, Vinhomes Ocean Park', h:[[7,13.5],[17,20.5]], m:'Phở bò, bún', p:'Bình dân' },
    { id:'o1-tinh-hoa', ll:[20.994697,105.958271], n:'Nhà hàng Tinh Hoa Ẩm Thực', c:'nha-hang', a:'Sao Biển 22-26, Vinhomes Ocean Park', h:[[6.5,13.5],[17,21.5]], m:'Phở, bún, lẩu', p:'Trung bình' },
    { id:'o1-huong-vi-viet', n:'Hương Vị Việt – Bún, Phở & Cơm', c:'com', a:'Sao Biển 22-18, Vinhomes Ocean Park', h:[[6,20.5]], m:'Phở, bún, xôi, cơm', p:'30.000 – 100.000đ/người' },
    { id:'o1-oc-ba-dien', ll:[20.993938,105.943347], n:'Ốc Bà Điền', c:'an-vat', a:'Tòa S2.12, Vinhomes Ocean Park', h:null, m:'Ốc các món, bún ốc', p:'Bình dân' },
    { id:'o1-lagoon', n:'Tổ hợp ẩm thực Lagoon', c:'khu', a:'SB11-61 Sao Biển 11, Vinhomes Ocean Park', h:null, m:'Nhiều tầng: đồ ăn Âu, Á, cà phê', p:'Đủ mức' },
    { id:'o1-tane', ll:[20.99238,105.953651], n:'Tane Cafe', c:'ca-phe', a:'Số 91 Hải Âu 01, Vinhomes Ocean Park', h:[[8,22]], m:'Cà phê, trà, đồ uống', p:'35.000 – 65.000đ', t:'097 694 97 50', w:'https://www.facebook.com/tane.kafe' },
    { id:'o1-noi-ca-phe', ll:[20.992496,105.953927], n:'Nơi Cà Phê – Ocean Park', c:'ca-phe', a:'Biệt thự HA01-87 đường Hải Âu 01, Vinhomes Ocean Park', h:[[8,23]], m:'Cà phê, trà, đồ uống', p:'35.000 – 65.000đ', t:'0352 305 123', x:'Không gian biệt thự' },
    { id:'o1-koffiiking', ll:[20.991054,105.939948], n:'Koffiiking Cafe', c:'ca-phe', a:'Tòa S2.12, Vinhomes Ocean Park', h:[[7,23]], m:'Cà phê, nước ép, sinh tố, bánh ngọt', p:'Bình dân', w:'https://www.facebook.com/KoffiikingVinhomeOceanPark' },
    { id:'o1-kafa', n:'Kafa Café', c:'ca-phe', a:'Tòa S2.05, Vinhomes Ocean Park', h:null, m:'Cà phê, đồ uống', p:'Bình dân' },
    { id:'o1-anh-coffee', ll:[20.999123,105.954121], n:'Anh Coffee & Foods', c:'ca-phe', a:'01S06 tòa S2.05, Vinhomes Ocean Park', h:[[7,22]], m:'Cà phê, sinh tố, nước ép', p:'Bình dân' },
    { id:'o1-laika', ll:[20.994477,105.954648], n:'Laika Cafe', c:'ca-phe', a:'Sao Biển SB11.63, Vinhomes Ocean Park', h:null, m:'Cà phê; không gian rộng, hợp làm việc nhóm', p:'Trung bình' },
    { id:'o1-highlands', ll:[20.993805,105.94118], n:'Highlands Coffee – Sao Biển', c:'ca-phe', a:'Sao Biển 22-32, Vinhomes Ocean Park', h:[[7,23]], m:'Cà phê, trà, bánh', p:'Trung bình', t:'024 5678 0007', x:'Biệt thự view hồ' },
    { id:'o1-cong', ll:[20.990396,105.951375], n:'Cộng Cà Phê', c:'ca-phe', a:'Số 139 Hải Âu 01, Vinhomes Ocean Park', h:null, m:'Cà phê cốt dừa, đồ uống kiểu bao cấp', p:'Trung bình' },
    { id:'o1-vincom-t4', n:'Vincom Mega Mall – tầng 4', c:'khu', a:'Vincom Mega Mall Ocean Park, Gia Lâm', h:[[10,21.5]], m:'Tầng tập trung nhà hàng: lẩu, nướng, món Việt, đồ ăn nhanh', p:'Đủ mức', x:'Tiện cho gia đình có trẻ nhỏ' }
  ],

  'vinhomes-ocean-park-2': [
    { id:'o2-pho-ly-quoc-su', n:'Phở Lý Quốc Sư', c:'pho', a:'Chà Là 15-42, Vinhomes Ocean Park 2', h:[[6,21]], m:'Phở bò kiểu Hà Nội, nước dùng thanh', p:'Từ 40.000đ', t:'091 193 19 21', menu:[['Phở bò','từ 40.000đ']] },
    { id:'o2-pho-minh', n:'Phở Minh', c:'pho', a:'CL5-25 Chà Là, Vinhomes Ocean Park 2', h:[[6,22]], m:'Phở bò, lẩu, món ăn trưa – tối', p:'Từ 40.000đ', t:'08 4849 7979', menu:[['Phở bò','từ 40.000đ'],['Lẩu','theo set']] },
    { id:'o2-ngan-gia-bao', n:'Ngan Gia Bảo', c:'nha-hang', a:'Sao Biển 7-289, Vinhomes Ocean Park 2', h:null, m:'Ngan các món, bún ngan', p:'Bình dân' },
    { id:'o2-manh-hoach', n:'Gà tươi Mạnh Hoạch – Mơ Quán', c:'nha-hang', a:'DDD-20, Vinhomes Ocean Park 2', h:[[9,22]], m:'Gà tươi các món, lẩu gà', p:'Trung bình' },
    { id:'o2-quan-ngon', n:'Quán Ngon', c:'com', a:'Chà Là 15-48, Vinhomes Ocean Park 2', h:null, m:'Cơm, món ăn hằng ngày', p:'Bình dân', t:'088 66 00 806', x:'Quán rộng, thoáng' },
    { id:'o2-cha-la-quan', ll:[20.938582,105.983567], n:'Chà Là Quán', c:'an-vat', a:'Đại lộ Ngọc Trai 11, Vinhomes Ocean Park 2', h:[[7.5,21.5]], m:'Món ăn nhanh, ăn vặt giá mềm', p:'10.000 – 40.000đ/phần', t:'0869 959 179' },
    { id:'o2-trung-nguyen', ll:[20.953595,105.979534], n:'Trung Nguyên E-Coffee', c:'ca-phe', a:'SH7-57 phân khu Ngọc Trai, Vinhomes Ocean Park 2', h:null, m:'Cà phê Trung Nguyên', p:'Bình dân' },
    { id:'o2-damis', ll:[20.955998,105.980919], n:'Damis Cafe', c:'ca-phe', a:'Căn 234 Sao Biển 6, Vinhomes Ocean Park 2', h:null, m:'Cà phê, đồ uống; phong cách phương Tây', p:'Trung bình' },
    { id:'o2-lau-nuong-tuoi', n:'Lẩu Nướng Tươi BBQ', c:'lau-nuong', a:'K-Town, Vinhomes Ocean Park 2', h:[[9,23]], m:'Lẩu, nướng', p:'Trung bình' },
    { id:'o2-kinh-do-anh-sang', n:'Quảng trường Kinh đô Ánh Sáng', c:'khu', a:'Vinhomes Ocean Park 2', h:[[8,22]], m:'Nhiều nhà hàng, cà phê quanh quảng trường', p:'Đủ mức' },
    { id:'o2-little-hk', n:'Phố Little Hong Kong', c:'khu', a:'Vinhomes Ocean Park 2', h:[[8,22]], m:'Dãy shophouse có nhà hàng, cà phê, siêu thị', p:'Đủ mức' },
    { id:'o2-ktown', n:'K-Town', c:'khu', a:'Vinhomes Ocean Park 2', h:[[9,22]], m:'Phố phong cách Hàn Quốc, quán ăn Hàn', p:'Đủ mức' }
  ],

  'vinhomes-ocean-park-3': [
    { id:'o3-long-wang', ll:[20.956939,105.983058], n:'Lẩu hấp thủy nhiệt Long Wang', c:'lau-nuong', a:'Grand World, Vinhomes Ocean Park 3', h:[[10,22]], m:'Lẩu hấp kiểu Hồng Kông: cá, nghêu, ốc, nấm', p:'Trung bình – cao' },
    { id:'o3-bo-to-moc', ll:[20.953874,105.980817], n:'Bò Tơ Quán Mộc', c:'nha-hang', a:'PT2.TV-07, PT1.TV-08, PT1.TV-10 Grand World', h:[[10,22]], m:'Bò tơ các món', p:'Trung bình' },
    { id:'o3-lau-viet', ll:[20.952496,105.974206], n:'Nhà hàng Lẩu Việt', c:'lau-nuong', a:'SH06-88, 90 Grand World', h:null, m:'Lẩu Thái, lẩu ếch măng cay, lẩu riêu cua', p:'Trung bình' },
    { id:'o3-ba-chia', n:'Nhà hàng Bà Chìa', c:'com', a:'Số 83–85 mặt sông Venice, Grand World', h:[[6,22]], m:'Cơm tấm, cơm niêu thịt quay kho', p:'Bình dân' },
    { id:'o3-yukichi', n:'Yukichi Ramen', c:'nha-hang', a:'Grand World, Vinhomes Ocean Park 3', h:[[10,22]], m:'Mì ramen Nhật', p:'Trung bình' },
    { id:'o3-naruto', n:'Naruto Ramen', c:'nha-hang', a:'Grand World, Vinhomes Ocean Park 3', h:null, m:'Mì ramen Nhật', p:'Trung bình' },
    { id:'o3-kai-bbq', n:'Kai BBQ', c:'lau-nuong', a:'PT2.TV-32, The Venice, Grand World', h:[[11,14],[17,21]], m:'Nướng kiểu Nhật: bò, ba chỉ, đùi gà', p:'Trung bình' },
    { id:'o3-nam-de', ll:[20.954772,105.980374], n:'Năm Dê Ninh Bình', c:'nha-hang', a:'PT1.TV-114, PT1.TV-116 Grand World', h:[[8,22.5]], m:'Dê tái chanh, dê luộc', p:'Trung bình' },
    { id:'o3-roll-story', ll:[20.956522,105.98149], n:'Roll Story – Buffet bò nướng đá', c:'lau-nuong', a:'PT-TV 18, Grand World', h:null, m:'Buffet nướng đá: ba chỉ bò, sườn bò, ba chỉ heo', p:'Từ 199.000đ/người', menu:[['Buffet bò nướng đá','từ 199.000đ/người'],['Sườn bò, ba chỉ bò, ba chỉ heo, lườn','trong buffet']] },
    { id:'o3-net-hue', ll:[20.954694,105.979434], n:'Nét Huế Grand World', c:'nha-hang', a:'PT2-TV40, Grand World', h:[[7,22]], m:'Bún bò Huế, hến xúc bánh tráng, chả lươn', p:'Trung bình' },
    { id:'o3-vua-ca-lang', ll:[20.954387,105.977857], n:'Vua Cá Lăng', c:'nha-hang', a:'Grand World, Vinhomes Ocean Park 3', h:[[11,14],[17,22]], m:'Cá lăng nướng riềng mẻ, xào nấm, trộn rau', p:'Trung bình' },
    { id:'o3-hoang-ky', n:'Vịt quay lu đất Hoàng Ký', c:'nha-hang', a:'Grand World, Vinhomes Ocean Park 3', h:[[8.5,23]], m:'Vịt quay lu', p:'Trung bình' },
    { id:'o3-pho-vinh-gia', n:'Phở Vinh Gia', c:'pho', a:'Grand World, Vinhomes Ocean Park 3', h:null, m:'Phở bò', p:'Bình dân' },
    { id:'o3-pho-ga-bao-ngoc', ll:[20.950899,105.976547], n:'Phở gà Bảo Ngọc', c:'pho', a:'Grand World, Vinhomes Ocean Park 3', h:null, m:'Phở gà, cháo gà, cơm đảo gà, mẹt gà', p:'Bình dân' },
    { id:'o3-com-ga-hoi-an', n:'Cơm gà Hội An', c:'com', a:'PT.TV-36, Grand World', h:[[0,24]], m:'Cơm gà, đùi gà xối mỡ, miến gà', p:'Bình dân' },
    { id:'o3-vua-oc', n:'VNA Vua Ốc', c:'an-vat', a:'PB19-TV27, Grand World', h:[[11,23.5]], m:'Ốc hương hấp sả, ốc móng tay, sò lông nướng', p:'Trung bình' },
    { id:'o3-hoang-beo', ll:[20.952063,105.976187], n:'Bánh tráng Hoàng Bèo', c:'an-vat', a:'PT2.TV-65, Grand World', h:null, m:'Bánh tráng cuốn thịt heo, bánh xèo, nem lụi', p:'Bình dân' },
    { id:'o3-chicacu', n:'Chicacu – Kem dừa Bến Tre', c:'an-vat', a:'PB19.TV-07, Grand World', h:null, m:'Kem dừa, kem xôi, trà sữa', p:'Bình dân' },
    { id:'o3-kem-trang-tien', n:'Kem Tràng Tiền', c:'an-vat', a:'Grand World, Vinhomes Ocean Park 3', h:null, m:'Kem que, kem ốc quế', p:'Bình dân' },
    { id:'o3-tu-do', ll:[20.954836,105.978857], n:'Quán nhậu Tự Do', c:'nhau', a:'PT2.TV-02, Grand World (gần quảng trường)', h:[[9,23.75]], m:'Bò sốt nấm tiêu xanh, tôm chiên hoàng bào', p:'Trung bình', t:'024 3202 1386' },
    { id:'o3-baratie', ll:[20.954627,105.977368], n:'Baratie Beer 881', c:'nhau', a:'PT.TV-140, PT.TV-142 Grand World', h:null, m:'Món nhậu, lẩu, nướng', p:'Trung bình' },
    { id:'o3-gio-beer', n:'Gió Beer Club', c:'nhau', a:'PT1.TV-218, Grand World', h:null, m:'Bia, đồ nhắm', p:'Trung bình' },
    { id:'o3-mang-den', ll:[20.953808,105.975533], n:'Cafe Măng Đen', c:'ca-phe', a:'Cổng chính, DLBM 16-18, Grand World', h:null, m:'Cà phê, đồ uống', p:'Bình dân' },
    { id:'o3-trung-nguyen', ll:[20.940995,105.985683], n:'Trung Nguyên Legend', c:'ca-phe', a:'Grand World, Vinhomes Ocean Park 3', h:null, m:'Cà phê, cà phê đóng gói', p:'Trung bình' },
    { id:'o3-katinat', ll:[20.955938,105.980937], n:'Katinat', c:'ca-phe', a:'PT.TV-15, Grand World', h:null, m:'Trà sữa, trà trái cây', p:'Trung bình' },
    { id:'o3-nong', ll:[20.953482,105.976169], n:'Trà sữa Nọng', c:'ca-phe', a:'PT1.TV-05, Grand World', h:null, m:'Trà sữa', p:'Bình dân' },
    { id:'o3-grand-world', n:'Grand World – phố ẩm thực', c:'khu', a:'Grand World, Vinhomes Ocean Park 3', h:[[8,23]], m:'Hàng trăm quán dọc sông Venice và các dãy phố', p:'Đủ mức', x:'Tối cuối tuần rất đông, nên đặt bàn trước' }
  ]
};
// Ảnh minh họa theo loại món – Unsplash (giấy phép Unsplash, dùng miễn phí). Không phải ảnh của từng quán.
window.AT_ANH = {
  'pho': ['1631709497146-a239ef373cf1','1766050586763-723571af4dde','1582878826629-29b7ad1cdc43','1503764654157-72d979d9af2f'],
  'bun': ['1763703544688-2ac7839b0659','1742893368398-128bded9c656','1583316175701-0bc5f25a0a44'],
  'com': ['1641440615059-42c8ed3af8c8','1597345637412-9fd611e758f3','1778804344548-cfa2556f1a0d'],
  'an-vat': ['1715925717150-2a6d181d8846','1687902409602-8b7cf039a44a','1778057522012-0071acdce1dc'],
  'ca-phe': ['1461023058943-07fcbe16d735','1767840272154-4eb32b348cdd','1471922597728-92f81bfe2445','1786271397508-8d2cb95a5628'],
  'nha-hang': ['1763647818427-326fa8e6699f','1594020292985-216a72a2c7ce','1562565652-a0d8f0c59eb4','1641440615059-42c8ed3af8c8'],
  'lau-nuong': ['1614104030967-5ca61a54247b','1784429611794-aecb6ebaef48','1597311280719-b6bb2ca37f62','1611345157614-26d3bdd10c93'],
  'nhau': ['1667249731862-e0ea0dd4b291','1633764598906-a30db6bdf692','1761138785122-84d9af99b111'],
  'khu': ['1763703396043-cc821fcc4bc2','1778057522012-0071acdce1dc','1611854064186-d8dccbccb031']
};
// Tọa độ cụm ẩm thực (lấy trên Google Maps). Quán được gán cụm theo địa chỉ; ghim là vị trí cụm, chỉ đường dẫn tới đúng quán.
window.AT_CUM = {
  'ecopark': [
    { id:'pho-truc', ten:'Phố Trúc', ll:[20.97317,105.92355], k:['phố trúc','pho truc'] },
    { id:'thao-nguyen', ten:'Thảo Nguyên', ll:[20.95077,105.93976], k:['thảo nguyên'] },
    { id:'marina', ten:'Marina – Thủy Nguyên', ll:[20.94982,105.93831], k:['thủy nguyên','thuỷ nguyên','marina'] },
    { id:'eco-khac', ten:'Khu đô thị Ecopark', ll:[20.95776,105.93692], k:[] }
  ],
  'vinhomes-ocean-park-1': [
    { id:'vincom-op', ten:'Vincom Mega Mall Ocean Park', ll:[20.99380,105.96036], k:['vincom'] },
    { id:'hai-au', ten:'Phố Hải Âu', ll:[20.99281,105.95488], k:['hải âu','ha01','ha10'] },
    { id:'sao-bien-op1', ten:'Sao Biển', ll:[20.99500,105.95872], k:['sao biển','sb11'] },
    { id:'toa-s', ten:'Chân đế các tòa S – P', ll:[20.99366,105.94258], k:['s2.','s201','s215','s212','tòa s','tòa p','toà'] }
  ],
  'vinhomes-ocean-park-2': [
    { id:'cha-la', ten:'Chà Là – Sao Biển – Ngọc Trai', ll:[20.95243,105.96085], k:[] }
  ],
  'vinhomes-ocean-park-3': [
    { id:'grand-world', ten:'Grand World', ll:[20.95441,105.97901], k:[] }
  ]
};
window.AT_CAPNHAT = '11/12/2026';
