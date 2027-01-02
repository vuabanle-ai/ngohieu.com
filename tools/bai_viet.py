# Sinh trang bài viết tổng quan (chuẩn SEO) cho từng dự án: du-an/<thư mục>/tong-quan/index.html
# Sửa nội dung trong BAI rồi chạy: python3 tools/bai_viet.py
import json, html, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bang_gia as BG
from bai_viet_them import BAI_THEM, NGAY_VIET

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = 'https://choduan.com'
ZALO = 'https://zalo.me/0914669669'  # không hiện số điện thoại trên web, chỉ để nút Zalo
GA = open(os.path.join(R, 'du-an/index.html'), encoding='utf-8').read()
GA = GA[GA.index('<!-- GA4 -->'):GA.index('<!-- /GA4 -->') + len('<!-- /GA4 -->')]

BAI = [
dict(
 dir='vinhomes-ocean-park-3', dang='2026-12-09', name='Vinhomes Ocean Park 3 – The Crown', short='Vinhomes Ocean Park 3',
 title='Vinhomes Ocean Park 3 The Crown: vị trí, 8 phân khu, giá 2026',
 desc='Tổng quan Vinhomes Ocean Park 3 The Crown (Hưng Yên): quy mô 294ha, 8 phân khu thấp tầng, vịnh biển Paradise Bay, bảng giá và quỹ căn mới.',
 img='/du-an/vinhomes-ocean-park-3/anh-ocean-park-3.jpg', area='Văn Giang – Văn Lâm, Hưng Yên',
 kv=[('Tên thương mại','Vinhomes Ocean Park 3 – The Crown (còn gọi Vinhomes Đại An)'),('Chủ đầu tư','Vinhomes (Tập đoàn Vingroup)'),
     ('Vị trí','Xã Như Quỳnh và xã Nghĩa Trụ, Hưng Yên (trước sáp nhập: huyện Văn Lâm và Văn Giang)'),('Quy mô','294 ha'),
     ('Sản phẩm','Khoảng 8.500 căn thấp tầng (liền kề, shophouse, song lập, tứ lập, đơn lập) và 10 tòa chung cư'),
     ('Phân khu thấp tầng','Hải Đăng, Thời Đại, Ánh Dương, Phố Biển, Vịnh Thiên Đường, Vịnh Tây, Vịnh Xanh, Đảo Ngọc'),('Ra mắt','Tháng 10/2022')],
 body='''
<h2>Vinhomes Ocean Park 3 ở đâu?</h2>
<p>Vinhomes Ocean Park 3 – The Crown nằm ở trung tâm cụm đô thị biển Ocean City khoảng 1.200ha phía Đông Hà Nội, giữa Vinhomes Ocean Park 1 (Gia Lâm) và <a href="/du-an/vinhomes-ocean-park-2/">Vinhomes Ocean Park 2 – The Empire</a>. Dự án thuộc địa bàn xã Như Quỳnh và xã Nghĩa Trụ, tỉnh Hưng Yên sau sáp nhập (trước đây là huyện Văn Lâm và Văn Giang).</p>
<p>Lợi thế lớn nhất là kết nối: dự án sát cao tốc Hà Nội – Hải Phòng, có đường Vành đai 3.5 chạy qua và theo quy hoạch nối thẳng vào Vành đai 4. Từ đây đi Ocean Park 1 chỉ vài phút, vào trung tâm Hà Nội qua cầu Thanh Trì hoặc cầu Vĩnh Tuy.</p>

<h2>Quy mô và các phân khu</h2>
<p>Dự án rộng 294ha, quy hoạch khoảng 8.500 sản phẩm thấp tầng cùng 10 tòa chung cư. Phần thấp tầng chia thành 8 phân khu, mỗi phân khu có phong cách kiến trúc riêng:</p>
<ul>
<li><b>Thời Đại</b> – phân khu ra mắt đầu tiên (cuối năm 2022), kiến trúc phong cách Đông Dương, nhiều nhà phố và shophouse.</li>
<li><b>Hải Đăng, Ánh Dương, Phố Biển</b> – các dãy nhà phố, shophouse ven đại lộ và khu thương mại.</li>
<li><b>Vịnh Thiên Đường, Vịnh Tây, Vịnh Xanh, Đảo Ngọc</b> – các phân khu quanh vịnh biển và hồ cảnh quan, có thêm biệt thự song lập, tứ lập, đơn lập.</li>
</ul>
<p>Trên <a href="/du-an/vinhomes-ocean-park-3/">sa bàn Vinhomes Ocean Park 3</a> có đủ mã từng căn của 8 phân khu. Anh chị bấm vào căn để xem diện tích đất, diện tích xây dựng từng tầng, hướng, mặt tiền và giá.</p>

<h2>Loại hình sản phẩm</h2>
<ul>
<li><b>Liền kề (LK) và shophouse (SH)</b>: nhà phố nhiều tầng, hợp để ở kết hợp cho thuê hoặc kinh doanh; diện tích và số tầng từng căn có trên sa bàn.</li>
<li><b>Biệt thự song lập (SL), tứ lập (TL)</b>: đất rộng hơn, có sân vườn, dành cho gia đình nhiều thế hệ.</li>
<li><b>Biệt thự đơn lập (ĐL)</b>: quỹ căn hiếm, vị trí đẹp ven hồ, ven công viên.</li>
<li><b>Căn hộ cao tầng</b>: các dự án trong lòng Ocean Park 3 như <a href="/du-an/Imperia-The-Cityon/">The CityOn – Imperia Ocean City</a> (MIK Group) và thấp tầng cao cấp <a href="/du-an/The-Fullton-Regal/">The Fullton Regal</a> (CapitaLand).</li>
</ul>

<h2>Tiện ích nổi bật</h2>
<ul>
<li>Vịnh biển bốn mùa <b>Paradise Bay 12,3ha</b>, tắm biển quanh năm ngay trong khu đô thị.</li>
<li>Dùng chung hệ tiện ích cả cụm Ocean City: công viên Royal Wave Park 5,4ha (6 bể tạo sóng) và hồ bơi nước mặn Laguna 9,3ha ở Ocean Park 2, biển hồ ở Ocean Park 1.</li>
<li>Vincom Mega Mall, trường Vinschool, bệnh viện Vinmec cùng hệ thống đại lộ Bốn Mùa, Hừng Đông, Ngọc Trai.</li>
</ul>

<h2>Bảng giá và quỹ căn Vinhomes Ocean Park 3</h2>
<p>Giá mỗi căn phụ thuộc phân khu, vị trí (góc, mặt đại lộ, view hồ), diện tích và phương thức thanh toán, nên chênh lệch khá lớn giữa các căn. Thay vì một bảng giá chung dễ bị cũ, choduan.com cập nhật <b>quỹ căn còn hàng và giá thanh toán theo tiến độ</b> từ bảng hàng các đại lý F1 nhiều lần mỗi ngày ngay trên sa bàn. Căn vừa bán được đánh dấu ngay, nên anh chị luôn thấy đúng hàng đang có.</p>
<p>Muốn tìm nhanh căn giá tốt, anh chị dùng <a href="/tim-can-re/">trợ lý tìm căn rẻ</a> để lọc theo ngân sách và loại hình.</p>

<h2>Pháp lý</h2>
<p>Vinhomes Ocean Park 3 do Vinhomes làm chủ đầu tư. Nhà thấp tầng đất ở có thời hạn sở hữu lâu dài theo quy định; một số lô thương mại dịch vụ có thời hạn sử dụng theo dự án. Thời hạn cụ thể của từng căn ghi trong hợp đồng mua bán, anh chị nên hỏi kỹ trước khi đặt cọc.</p>
''',
 faq=[('Vinhomes Ocean Park 3 có phải là The Crown không?','Đúng. Vinhomes Ocean Park 3 có tên thương mại là The Crown, trước khi ra mắt thường được gọi là Vinhomes Đại An.'),
      ('Vinhomes Ocean Park 3 rộng bao nhiêu hecta?','Dự án rộng 294ha, gồm khoảng 8.500 căn thấp tầng và 10 tòa chung cư.'),
      ('Ocean Park 3 thuộc Hà Nội hay Hưng Yên?','Dự án thuộc tỉnh Hưng Yên, nằm trên xã Như Quỳnh và xã Nghĩa Trụ (trước sáp nhập là huyện Văn Lâm và Văn Giang), giáp ranh phía Đông Hà Nội.'),
      ('Xem quỹ căn và giá Ocean Park 3 mới nhất ở đâu?','Trên sa bàn Vinhomes Ocean Park 3 tại choduan.com, quỹ căn và giá được cập nhật tự động từ bảng hàng đại lý nhiều lần mỗi ngày. Có thể nhắn Zalo để được tư vấn căn cụ thể.')]),
dict(
 dir='Vinhomes-Global-Gate-Co-Loa', dang='2026-12-09', name='Vinhomes Global Gate – Vin Cổ Loa', short='Vinhomes Cổ Loa',
 title='Vinhomes Global Gate Cổ Loa: vị trí, 3 phân khu, giá 2026',
 desc='Tổng quan Vinhomes Cổ Loa (Global Gate, Đông Anh): 385ha trên đường Trường Sa, 3 phân khu Tinh Hoa, Thịnh Vượng, Cát Tường, giá và quỹ căn mới.',
 img='/du-an/Vinhomes-Global-Gate-Co-Loa/anh-co-loa.jpg', area='Cổ Loa, Đông Anh, Hà Nội',
 kv=[('Tên thương mại','Vinhomes Global Gate (thường gọi Vinhomes Cổ Loa, Vin Cổ Loa)'),('Chủ đầu tư','Vinhomes (Tập đoàn Vingroup)'),
     ('Vị trí','Mặt đường Trường Sa, Đông Anh, Hà Nội – cạnh Trung tâm Hội chợ Triển lãm Quốc gia'),('Quy mô','≈ 385 ha'),
     ('Sản phẩm','Hơn 15.100 sản phẩm, trong đó khoảng 4.147 căn thấp tầng'),
     ('Phân khu thấp tầng','Tinh Hoa, Thịnh Vượng, Cát Tường'),('Loại hình','Liền kề, biệt thự song lập, tam/tứ lập, đơn lập, shophouse TMDV, căn hộ')],
 body='''
<h2>Vinhomes Cổ Loa ở đâu?</h2>
<p>Vinhomes Global Gate – thường gọi là Vinhomes Cổ Loa hay Vin Cổ Loa – nằm trên trục đường Trường Sa, Đông Anh, phía Bắc sông Hồng. Dự án gắn với Trung tâm Hội chợ Triển lãm Quốc gia, công trình được kỳ vọng thành điểm đến triển lãm lớn của cả nước.</p>
<p>Từ dự án vào trung tâm Hà Nội qua cầu Nhật Tân; đi sân bay Nội Bài và <a href="/du-an/vinhomes-riverside/">Vinhomes Riverside</a> khoảng 15 phút. Đông Anh đang là khu vực được đầu tư hạ tầng mạnh, nên giá đất xung quanh dự án tăng nhanh trong thời gian gần đây.</p>

<h2>Ba phân khu thấp tầng</h2>
<p>Dự án rộng khoảng 385ha với hơn 15.100 sản phẩm, trong đó khoảng 4.147 căn thấp tầng chia thành ba phân khu:</p>
<ul>
<li><b>Tinh Hoa</b> – các dãy TN, TP1, TP4.x, HG cùng khu thương mại Hoàng Hôn, Đảo Xanh.</li>
<li><b>Thịnh Vượng</b> – các dãy NS, TĐ, VĐ cùng khu Bình Minh, Sao Phương Tây; khoảng 821 căn nhà phố, 22 biệt thự song lập và 4 biệt thự đơn lập, sát hồ Thiên Nga 32ha.</li>
<li><b>Cát Tường</b> – các dãy AD, NN, TP4.5, khu Bazaar cùng Phố Expo, Phố Xanh.</li>
</ul>
<p>Trên <a href="/du-an/Vinhomes-Global-Gate-Co-Loa/">sa bàn Vinhomes Global Gate Cổ Loa</a>, anh chị xem được vị trí từng mã căn trên tổng mặt bằng của cả ba phân khu, kèm các khu shophouse thương mại.</p>

<h2>Loại hình và diện tích</h2>
<ul>
<li><b>Liền kề (LK)</b>: phổ biến 4,5x14, 5x12,5, 5x15 và 5x16m.</li>
<li><b>Biệt thự song lập (SL)</b>: 8,5x15 và 8,5x17m.</li>
<li><b>Biệt thự tam lập – tứ lập (TL)</b>: 8,5x15m.</li>
<li><b>Biệt thự đơn lập (ĐL)</b>: quỹ căn ít, diện tích lớn.</li>
<li><b>Shophouse TMDV</b>: các khu phố thương mại và Vincom Collection Bazaar, hợp để kinh doanh.</li>
</ul>

<h2>Tiện ích</h2>
<ul>
<li>Trung tâm Hội chợ Triển lãm Quốc gia ngay trong quần thể, đem lại lượng khách lớn cho khối thương mại.</li>
<li>Hồ Thiên Nga 32ha cùng hệ công viên, cây xanh nội khu.</li>
<li>Hệ sinh thái Vingroup: trường học, y tế, trung tâm thương mại; các tòa căn hộ cao tầng trong khu đô thị.</li>
</ul>

<h2>Bảng giá và quỹ căn Vinhomes Cổ Loa</h2>
<p>Giá Vinhomes Cổ Loa chênh nhau nhiều theo phân khu, vị trí và loại hình (liền kề, biệt thự hay shophouse). choduan.com tổng hợp quỹ căn còn hàng từ bảng hàng các đại lý F1, lấy giá thanh toán theo tiến độ thấp nhất hiện có và đánh dấu ngay căn đã bán. Anh chị mở sa bàn là thấy căn nào còn, giá bao nhiêu.</p>
<p>Anh chị có ngân sách cố định thì dùng <a href="/tim-can-re/">trợ lý tìm căn rẻ</a> để lọc nhanh các căn phù hợp.</p>

<h2>Pháp lý</h2>
<p>Dự án do Vinhomes làm chủ đầu tư. Nhà ở thấp tầng có thời hạn sở hữu lâu dài theo quy định; các lô thương mại dịch vụ có thời hạn theo dự án. Thời hạn và điều khoản của từng căn ghi trong hợp đồng mua bán, anh chị cần đọc kỹ trước khi giao dịch.</p>
''',
 faq=[('Vinhomes Global Gate và Vinhomes Cổ Loa có phải là một?','Đúng. Vinhomes Global Gate là tên thương mại, còn Vinhomes Cổ Loa hay Vin Cổ Loa là tên thường gọi theo địa danh.'),
      ('Vinhomes Cổ Loa rộng bao nhiêu?','Khoảng 385ha, hơn 15.100 sản phẩm, trong đó khoảng 4.147 căn thấp tầng.'),
      ('Vinhomes Cổ Loa có mấy phân khu thấp tầng?','Ba phân khu: Tinh Hoa, Thịnh Vượng và Cát Tường, cùng các khu shophouse thương mại.'),
      ('Xem quỹ căn Vinhomes Cổ Loa còn hàng ở đâu?','Trên sa bàn Vinhomes Global Gate Cổ Loa tại choduan.com, quỹ căn cập nhật tự động từ bảng hàng đại lý. Nhắn Zalo để được tư vấn.')]),
dict(
 dir='Vinhomes-King-Park', dang='2026-12-09', name='Vinhomes King Park', short='Vinhomes King Park',
 title='Vinhomes King Park Bắc Ninh: vị trí, mặt bằng, thông tin mở bán',
 desc='Tổng quan Vinhomes King Park, Kinh Bắc, Bắc Ninh: 268,8ha bên sông Cầu, sân golf, phân khu Thời Đại, Hưng Thịnh, mặt bằng và thông tin mở bán.',
 img='/du-an/Vinhomes-King-Park/anh-king-park.jpg', area='Phường Kinh Bắc, Bắc Ninh',
 kv=[('Tên thương mại','Vinhomes King Park'),('Tên pháp lý','Khu đô thị mới phía Tây Bắc thành phố Bắc Ninh – Khu 1'),
     ('Chủ đầu tư','Liên danh Tập đoàn Vingroup – Thanh Bình – Cuộc Sống Mới – Phú Thọ Land, Vingroup đứng đầu · Đồng kiến tạo: MIK Group'),
     ('Vị trí','Phường Kinh Bắc, tỉnh Bắc Ninh – giáp sông Cầu, bán đảo Hòa Long'),('Quy mô','268,8 ha, 31.436 dân, 4.222 căn thấp tầng, 7 phân khu'),
     ('Tổng vốn đầu tư','41.270 tỷ đồng'),('Khởi công','16/9/2026 · hoàn thành dự án 2032'),('Hình thức sở hữu','Nhà thấp tầng sở hữu lâu dài'),
     ('Pháp lý','Chấp thuận đầu tư 24/01/2025 · Quy hoạch 1/500 20/05/2026 · Giao đất đợt 1 (112 ha) 20/08/2026')],
 body='''
<h2>Vinhomes King Park ở đâu?</h2>
<p>Vinhomes King Park nằm ở phía Bắc phường Kinh Bắc, tỉnh Bắc Ninh. Dự án giáp sông Cầu và ôm trọn bán đảo Hòa Long, nên có nhiều mặt nước và không khí thoáng. Từ dự án đi các khu hành chính, khu công nghiệp và các di tích văn hóa của vùng Kinh Bắc khá thuận tiện. Đây là đại đô thị thứ hai của Vingroup tại Bắc Ninh, sau Vinhomes Bắc Ninh.</p>

<h2>Quy mô và quy hoạch</h2>
<p>Dự án rộng 268,8ha, tổng vốn đầu tư 41.270 tỷ đồng, quy mô 31.436 dân. Đất ở chỉ chiếm 18,5% diện tích; tổng cây xanh 101,69ha và mặt nước 27,26ha. Toàn bộ bán đảo Hòa Long được làm thành không gian sinh thái và thể thao. Dự án khởi công ngày 16/9/2026, dự kiến hoàn thành năm 2032.</p>
<p>Toàn dự án có 4.222 căn thấp tầng chia 7 phân khu. Hai phân khu đầu tiên là <b>Thời Đại</b> (535 căn: 334 liền kề, 201 shophouse) và <b>Hưng Thịnh</b> (675 căn: 523 liền kề, 139 shophouse, 12 song lập, 1 đơn lập), đã có mặt bằng từng căn, nhà 5 tầng. Theo tổng mặt bằng chủ đầu tư bản 12/12/2026, các phân khu Vinh Hoa, Phú Quý, Lam Viên và một phần Cát Tường cũng đã có mã căn, diện tích từng lô; các phân khu này và Văn Hiến sẽ ra hàng sau.</p>
<p>Trên <a href="/du-an/Vinhomes-King-Park/">sa bàn 3D Vinhomes King Park</a>, anh chị xem được mã căn, diện tích và vị trí từng lô của Thời Đại, Hưng Thịnh, Vinh Hoa, Phú Quý, Lam Viên trên tổng mặt bằng 268,8ha.</p>

<h2>Kết nối</h2>
<p>Dự án nằm cạnh các trục QL18, cao tốc Hà Nội – Bắc Giang, Vành đai 4, ĐT.299 và ĐT.295C. Theo tài liệu chủ đầu tư:</p>
<ul>
<li><b>5 phút</b>: Nhà hát Dân ca Quan họ Bắc Ninh, Đền Cùng – Giếng Ngọc, Trường liên cấp FPT, Đại học Kinh Bắc.</li>
<li><b>10 phút</b>: Thành cổ Bắc Ninh, Đền Bà Chúa Kho, Trung tâm Văn hóa Kinh Bắc, Trung tâm Hành chính công tỉnh, Vincom Plaza.</li>
<li><b>20 phút</b>: KCN Yên Phong, KCN Quế Võ, cao tốc Hà Nội – Bắc Giang.</li>
<li><b>30 phút</b>: KCN VSIP Bắc Ninh, sân bay Nội Bài, sân bay Gia Bình.</li>
</ul>
<p>Văn phòng trải nghiệm đặt tại Trung tâm Văn hóa Kinh Bắc, phường Vũ Ninh.</p>

<h2>Tiện ích nổi bật</h2>
<ul>
<li><b>Sân golf khoảng 90ha</b> trên đảo trung tâm tại bán đảo Hòa Long, bao quanh là mặt nước, dự kiến Vinpearl Golf vận hành.</li>
<li><b>Hơn 100 tiện ích</b>: 65 sân thể thao, 4 bể bơi ngoài trời, 13 sân gym, 14 sân chơi trẻ em, 8 vườn BBQ, công viên nước; 36 lô công viên khoảng 27,31ha, chuỗi công viên ven kênh khoảng 9,84ha.</li>
<li>Trường Vinschool mầm non 0,82ha và liên cấp 1,3ha, phòng khám đa khoa Vinmec.</li>
<li>Các trục đại lộ rộng: Đại lộ Di Sản 40m, Tinh Hoa 32m, Thịnh Vượng 35m, Lam Viên 32m.</li>
</ul>

<h2>Loại hình sản phẩm</h2>
<p>Vinhomes King Park tập trung vào nhà thấp tầng: liền kề, nhà phố thương mại (shophouse), biệt thự song lập và đơn lập, sở hữu lâu dài, bàn giao thô móng cọc; ngoài ra có căn hộ cao tầng. Ngoài ra có các lô thương mại dịch vụ, giáo dục và y tế; dự án không có nhà ở xã hội và tái định cư. Xem thêm <a href="/du-an/Vinhomes-King-Park/#hoi-dap">hỏi đáp chi tiết của chủ đầu tư</a>.</p>

<h2>Giá khảo sát và chính sách bán hàng</h2>
<p>Dự án kick-off chiều 16/12/2026 tại Quảng trường Kinh Bắc. Tại sự kiện ra mắt này, chủ đầu tư công bố giá khảo sát phân khu Thời Đại và Hưng Thịnh: căn 60m² chỉ từ 6,8 tỷ đồng, căn 72–74m² chỉ từ 7,9 tỷ đồng. Giá đã gồm VAT, chính sách bán hàng và chi phí xây dựng, chưa gồm kinh phí bảo trì, và không áp dụng cho căn góc, áp góc, xẻ khe.</p>
<ul>
<li><b>Quà tặng Early Bird</b> 100 triệu đồng.</li>
<li><b>Thanh toán sớm</b>: quỹ căn xây thô chiết khấu 8%; quỹ căn giãn xây chiết khấu 8% giá trị đất.</li>
<li><b>Đặc quyền Tri ân Kinh Bắc</b>: ưu đãi 2% dành riêng cho khách hàng đang sinh sống và làm việc tại Bắc Ninh.</li>
<li><b>Đặt cọc</b>: liền kề 100 triệu/căn, biệt thự 200 triệu/căn. Ký thỏa thuận (TTKQ) 01/2027 đóng 10%, ký HĐMB dự kiến 03/2027 đóng 10% và 5% đảm bảo nghĩa vụ hợp đồng.</li>
<li><b>Quỹ căn xây thô</b>, tiến độ chuẩn: 15% sau 2, 4, 6 tháng; 30% khi bàn giao dự kiến 12/2027. Thanh toán sớm: 70% sau 30 ngày, 5% khi bàn giao.</li>
<li><b>Quỹ căn giãn xây 18 tháng</b>: trả tiền đất trước, tiền xây từ tháng thứ 16 (15% + 5%, rồi 15% các tháng 19, 22, 24, 26), 20% khi bàn giao.</li>
<li><b>Vay ngân hàng</b> tối đa 70%, lãi suất 0% trong 18, 24 hoặc 36 tháng; giá cộng thêm lần lượt 3,5%, 8% hoặc 19,5%.</li>
</ul>
<p>Trên <a href="/du-an/Vinhomes-King-Park/#chinh-sach">trang sa bàn</a> có sơ đồ tiến độ từng phương án. Khi có bảng hàng, choduan.com cập nhật quỹ căn còn hàng và giá từng căn lên sa bàn. Anh chị muốn nhận bảng hàng và chọn căn sớm thì <a href="''' + ZALO + '''">nhắn Zalo</a>.</p>
''' + ZALO + '''">nhắn Zalo</a>.</p>
''',
 faq=[('Vinhomes King Park ở đâu?','Ở phía Bắc phường Kinh Bắc, tỉnh Bắc Ninh, giáp sông Cầu và bán đảo Hòa Long.'),
      ('Vinhomes King Park rộng bao nhiêu?','268,8ha, tổng vốn đầu tư 41.270 tỷ đồng, 31.436 dân, 4.222 căn thấp tầng chia 7 phân khu.'),
      ('Chủ đầu tư Vinhomes King Park là ai?','Liên danh do Tập đoàn Vingroup đứng đầu, gồm Thanh Bình, Cuộc Sống Mới và Phú Thọ Land; MIK Group đồng kiến tạo.'),
      ('Vinhomes King Park và dự án Hòa Long có phải một?','Là một. Hòa Long là tên địa danh và tên dự án trong tài liệu giai đoạn đầu; tên pháp lý là Khu đô thị mới phía Tây Bắc thành phố Bắc Ninh (Khu 1).'),
      ('Giá Vinhomes King Park bao nhiêu?','Theo giá khảo sát chủ đầu tư công bố tháng 12/2026, phân khu Thời Đại và Hưng Thịnh: căn 60m² từ 6,8 tỷ, căn 72–74m² từ 7,9 tỷ (đã gồm VAT và chi phí xây dựng, không gồm căn góc, áp góc, xẻ khe).'),
      ('Vinhomes King Park có chính sách gì?','Quà tặng Early Bird 100 triệu, thanh toán sớm chiết khấu 8% (quỹ giãn xây: 8% giá trị đất), vay ngân hàng tối đa 70% lãi suất 0% trong 18–36 tháng, quỹ căn giãn xây 18 tháng.'),
      ('Vinhomes King Park và Vinhomes Bắc Ninh có khác nhau không?','Khác nhau. Vinhomes Bắc Ninh là dự án trước đó của Vingroup tại Bắc Ninh; Vinhomes King Park là đại đô thị thứ hai, quy mô gần 270ha bên sông Cầu.')]),
]

for b in BAI: b.setdefault('ngay', '2026-12-16')
for b in BAI_THEM: b.setdefault('ngay', NGAY_VIET)
BAI += BAI_THEM
from bai_viet_2 import BAI_2
BAI += BAI_2

E = lambda s: html.escape(s, quote=True)

def bang_gia(b):
    """Bảng giá tham khảo tự tính từ quỹ căn đang còn; trả về (html, câu hỏi, ngày ISO)."""
    x = BG.lay(b['dir'])
    if not x: return '', None, None
    ng, rows = x
    tr = ''.join(f'<tr><td>{E(l)}</td><td><b>{BG.khoang(p, q, BG.ty)}</b></td><td>{BG.khoang(a, c, BG.m2)}</td><td class="sl">{n}</td></tr>' for l, n, a, c, p, q in rows)
    h = (f'<h2 id="bang-gia">Bảng giá {E(b["short"])} tham khảo ({ng})</h2>'
         f'<div class="cuon"><table class="gia"><thead><tr><th>Loại hình</th><th>Giá (tỷ đồng)</th><th>Diện tích (m²)</th><th class="sl">Số căn có giá</th></tr></thead><tbody>{tr}</tbody></table></div>'
         f'<p class="nho">Tổng hợp từ các căn còn trên bảng hàng ngày {ng}. Giá thật tùy vị trí, hướng, kiểu bàn giao và phương án thanh toán của từng căn.</p>')
    tu = min(r[4] for r in rows); l0 = min(rows, key=lambda r: r[4])[0]
    hoi = (f'Giá {b["short"]} hiện nay bao nhiêu?', 'Theo quỹ căn ngày ' + ng + ': ' + '; '.join(f'{l} {BG.khoang(p, q, BG.ty)} tỷ đồng' for l, n, a, c, p, q in rows) + '. Giá từng căn xem trên sa bàn hoặc hỏi Zalo.')
    return h, hoi, '-'.join(reversed(ng.split('/')))
CSS = '''<style>
.art{max-width:680px;margin:auto;padding:14px 0 24px}.crumb{font-size:13.5px;color:var(--mut);margin:0 0 10px}.crumb a{color:inherit}
.art h1{font-size:clamp(21px,2.3vw,27px);line-height:1.2;font-weight:800;margin:0 0 10px}.art .meta{color:var(--mut);font-size:14px;margin:0 0 12px}
.art .hero-img{border-radius:16px;overflow:hidden;margin:0 0 14px;aspect-ratio:2/1;background:var(--soft)}.art .hero-img img{width:100%;height:100%;object-fit:cover}
.art h2{font-size:19px;margin:20px 0 6px;line-height:1.3}.art p{margin:0 0 8px}.art p,.art li{font-size:15px}.art a{color:var(--red)}
.art .cuon{overflow-x:auto}.art .gia th{width:auto;white-space:nowrap}.art .gia td:not(:first-child),.art .gia th:not(:first-child){text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}@media(max-width:560px){.art .gia .sl{display:none}.art .gia th,.art .gia td{padding:9px 7px;font-size:14.5px}}.cta .btn{white-space:normal;text-align:center;line-height:1.3;padding:8px 18px}
.art .nho{font-size:14px;color:var(--mut)}
.art table{width:100%;border-collapse:collapse;margin:6px 0 10px;font-size:14.5px}.art th,.art td{text-align:left;vertical-align:top;padding:7px 10px;border-bottom:1px solid var(--line)}.art th{width:34%;background:var(--soft);font-weight:700}
.cta{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}.cta .btn{min-height:46px;white-space:normal;text-align:center;line-height:1.3}.btn.red{background:var(--red);color:#fff}.btn.ghost{border:2px solid var(--line);background:#fff;color:var(--ink)}
.art details{border:1px solid var(--line);border-radius:12px;padding:9px 14px;margin:6px 0}.art summary{font-weight:700;cursor:pointer}
.box{background:var(--soft);border-radius:16px;padding:12px 16px;margin:16px 0}.box h2{margin-top:0}
.more{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}.more a{display:block;border:1px solid var(--line);border-radius:12px;padding:9px 12px;text-decoration:none;color:var(--ink);font-weight:600;background:#fff}
</style>'''

def page(b, others):
    gia, hoi, ngay_gia = bang_gia(b)
    faq_ds = ([hoi] if hoi else []) + list(b['faq'])
    ngay = max(b['ngay'], ngay_gia or '')
    ngay_vn = '/'.join(reversed(ngay.split('-')))
    url = f"/du-an/{b['dir']}/tong-quan/"; sab = b.get('saban') or f"/du-an/{b['dir']}/"   # saban: trang sa bàn không nằm ở gốc thư mục dự án (Ocean Park 1)
    ld = [
     {"@context":"https://schema.org","@type":"Article","headline":b['title'],"description":b['desc'],"image":B+b['img'],
      "datePublished":b.get("dang", "2026-12-16"),"dateModified":ngay,"inLanguage":"vi","mainEntityOfPage":B+url,
      "author":{"@type":"Person","name":"Ngô Hiếu","url":B+"/"},"publisher":{"@type":"Organization","name":"Chợ Dự Án","logo":{"@type":"ImageObject","url":B+"/assets/logo-cho-du-an.png"}},
      "about":{"@type":"Place","name":b['name'],"address":{"@type":"PostalAddress","addressLocality":b['area'],"addressCountry":"VN"}}},
     {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq_ds]},
     {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":B+u} for i,(n,u) in enumerate([('Trang chủ','/'),('Dự án','/du-an/'),(b['short'],sab),('Tổng quan',url)])]}]
    kv = ''.join(f'<tr><th>{E(k)}</th><td>{E(v)}</td></tr>' for k,v in b['kv'])
    faq = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q,a in faq_ds)
    cta = f'<div class="cta"><a class="btn red" href="{sab}">Mở sa bàn &amp; quỹ căn {E(b["short"])}</a><a class="btn ghost" href="{ZALO}" target="_blank" rel="noopener">Nhắn Zalo</a></div>'
    more = ''.join(f'<a href="/du-an/{o["dir"]}/tong-quan/">{E(o["short"])}</a>' for o in others[:9])
    return f'''<!DOCTYPE html>
<html lang="vi">
<head>
{GA}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(b['title'])}</title>
<meta name="description" content="{E(b['desc'])}">
<link rel="canonical" href="{B}{url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Chợ Dự Án – choduan.com"><meta property="og:locale" content="vi_VN">
<meta property="og:url" content="{B}{url}"><meta property="og:title" content="{E(b['title'])}"><meta property="og:description" content="{E(b['desc'])}">
<meta property="og:image" content="{B}{b['img']}"><meta name="twitter:card" content="summary_large_image">
{''.join('<script type="application/ld+json">'+json.dumps(x,ensure_ascii=False)+'</script>' for x in ld)}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/assets/site.css?v=8">
{CSS}
<script src="/assets/chong-copy.js?v=1"></script>
</head>
<body>
<header class="top"><div class="wrap">
 <a class="logo" href="/"><img src="/assets/logo-icon.png" width="48" height="48" alt="Chợ Dự Án" style="width:48px;height:48px;border-radius:13px;flex-shrink:0"><span>Chợ Dự Án<small>choduan.com</small></span></a>
 <nav class="menu" aria-label="Menu chính"><a class="on" href="/du-an/">Dự án</a><a href="/gui-ban-cho-thue/">Gửi bán/cho thuê</a></nav>
 <a class="btn red" href="{sab}">Mở sa bàn</a>
</div></header>
<main class="wrap"><article class="art">
<p class="crumb"><a href="/">Trang chủ</a> › <a href="/du-an/">Dự án</a> › <a href="{sab}">{E(b['short'])}</a> › Tổng quan</p>
<h1>{E(b['title'])}</h1>
<p class="meta">Ngô Hiếu – Cố vấn BĐS cao cấp · Cập nhật {ngay_vn}</p>
<div class="hero-img"><img src="{b['img']}" alt="{E(b.get('alt') or 'Phối cảnh ' + b['name'])}" width="1280" height="720" fetchpriority="high"></div>
<p><b>{E(b['desc'])}</b></p>
{cta}
<h2>Thông tin tổng quan {E(b['short'])}</h2>
<table>{kv}</table>
{gia}
{b['body']}
<div class="box"><h2>Xem từng căn {E(b['short'])} trên sa bàn</h2><p>Mở sa bàn để xem vị trí, diện tích và thông số của từng mã căn. Cần tư vấn căn cụ thể, anh chị nhắn Zalo.</p>{cta}</div>
<h2 id="hoi-dap">Câu hỏi thường gặp về {E(b['short'])}</h2>
{faq}
<h2>Dự án khác</h2>
<div class="more">{more}<a href="/du-an/">Tất cả dự án</a></div>
<p class="meta" style="margin-top:24px">Thông tin mang tính tham khảo, tổng hợp từ chủ đầu tư và báo chí; giá, chính sách và pháp lý chính thức theo chủ đầu tư và hợp đồng mua bán.</p>
</article></main>
<footer><div class="wrap">
 <div><h4>Chợ Dự Án – choduan.com</h4><p style="margin:0;max-width:46ch">Thông tin dự án mang tính tham khảo, giá và chính sách chính thức theo chủ đầu tư.</p></div>
 <div><h4>Khám phá</h4><a href="/">Trang chủ</a><a href="/du-an/">Dự án</a><a href="/tim-can-re/">Trợ lý tìm căn rẻ</a></div>
 <div><h4>Thông tin</h4><a href="/chinh-sach-bao-mat/">Chính sách bảo mật</a><a href="{ZALO}" target="_blank" rel="noopener">Liên hệ qua Zalo</a></div>
 <p class="copy">© 2026 choduan.com</p>
</div></footer>
<script type="module" src="/assets/dem-truy-cap.js?v=1"></script>
</body>
</html>
'''

# Nút "Bài tổng quan" trên thanh công cụ sa bàn
NUT = '<!-- TQ --><a href="tong-quan/" style="display:inline-flex;align-items:center;text-decoration:none;border:0;background:var(--pan);border-radius:12px;min-height:44px;padding:0 14px;font-weight:600;box-shadow:0 6px 20px rgba(0,0,0,.12);white-space:nowrap;color:inherit">Tổng quan dự án</a><!-- /TQ -->'

# Khung "Thông tin dự án" ngay dưới sa bàn: bảng tổng quan + các mục vị trí, quy mô, sản phẩm, tiện ích rút từ bài viết
def khung(b):
    kv = ''.join(f'<div><dt>{E(k)}</dt><dd>{E(v)}</dd></div>' for k, v in b['kv'])
    muc = []
    for t, nd in re.findall(r'<h2>(.*?)</h2>(.*?)(?=<h2>|$)', b['body'], flags=re.S):
        if re.search(r'bảng giá|giá |pháp lý|quỹ căn|chuyển nhượng', t, re.I): continue
        p = re.search(r'<p>.*?</p>', nd, re.S); u = re.search(r'<ul>.*?</ul>', nd, re.S)
        muc.append(f'<div><h3>{t}</h3>' + (p.group(0) if p else '') + (u.group(0) if u else '') + '</div>')
    return f'<!-- TT-DA --><section class="bc-da" id="thong-tin-da"><h2>Thông tin dự án {E(b["short"])}</h2><dl class="kvd">{kv}</dl><div class="cot">{"".join(muc)}</div><p><a href="tong-quan/">Đọc bài tổng quan đầy đủ {E(b["short"])}</a></p></section><!-- /TT-DA -->'

def chay():
    for i, b in enumerate(BAI):
        d = os.path.join(R, 'du-an', b['dir'], 'tong-quan'); os.makedirs(d, exist_ok=True)
        khac = BAI[i+1:] + BAI[:i]
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(b, khac))
        f = os.path.join(R, 'du-an', b['dir'], 'index.html'); h = open(f, encoding='utf-8').read()
        h2 = re.sub(r'<!-- TQ -->.*?<!-- /TQ -->', '', h, flags=re.S)
        if '<button id="bInfo">Thông tin</button>' in h2:
            h2 = h2.replace('<button id="bInfo">Thông tin</button>', NUT + '<button id="bInfo">Thông tin</button>', 1)
        elif '<!-- TQ-CHO -->' in h2:
            h2 = h2.replace('<!-- TQ-CHO -->', '<!-- TQ-CHO --><!-- TQ --><a class="tq" href="tong-quan/">Tổng quan dự án</a><!-- /TQ -->', 1)
        h2 = re.sub(r'<!-- TT-DA -->.*?<!-- /TT-DA -->', lambda m: khung(b), h2, flags=re.S)
        if h2 != h: open(f, 'w', encoding='utf-8').write(h2)
    return [b['dir'] for b in BAI]

if __name__ == '__main__':
    print('Đã tạo', len(chay()), 'bài. Chạy tools/seo.py để cập nhật sitemap.')
