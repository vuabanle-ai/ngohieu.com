# ngohieu.com – ghi chú cho Claude

## QUY TRÌNH BẮT BUỘC cho MỌI dự án (anh Hiếu nhắc 22/12/2026: "đọc kỹ link anh gửi, làm giống nhau, chỉn chu, không để anh phải góp ý sửa")
1. Đọc HẾT tài liệu anh gửi trước khi dựng: mở mọi thư mục con trong link Drive (duyệt từng cấp bằng parentId, không tin truy vấn ancestors), xem mọi trang PDF, mọi ảnh; ghi danh sách tệp đã xem vào tools/<dự án>-nguon.json. Thiếu gì (mặt bằng tầng, tổng mặt bằng, mặt tiền, bảng hàng) thì tìm thêm trên web chính thức trước, rồi mới báo anh đúng thứ còn thiếu.
2. Đối chiếu số liệu với tài liệu: số tòa, số tầng, tên tầng (12A, 15A…), mã căn, diện tích, vị trí tòa (tổng mặt bằng, OSM, ảnh vệ tinh), kiểu tầng thay đổi theo tầng (như Sky Forest SF2), khối đế, shop. Không có trong tài liệu thì không đoán.
3. Làm ĐÚNG một mẫu chung: chung cư = trang-cc.js + sa-ban-cc.js (mẫu Lumière: vệ tinh, ranh đất, hồ xanh, mặt tiền ảnh thật, cắt tầng ốp mặt bằng CĐT, nhãn mã đủ tòa-tầng-căn + DT, thanh lọc căn, cột tầng có ô chọn tòa, tòa xung quanh tối màu, nút Toàn màn hình); thấp tầng = mẫu King Park / Noble Palace (3D vệ tinh, lô có mã + DT, nhà có mặt tiền). Trang khu nằm trong khu đô thị thì dựng đủ các tòa khác của khu. Thông tin dự án, SEO, tiện ích, ẩm thực như các dự án đã làm.
4. Tự kiểm tra trước khi đẩy, không chờ anh: chụp iPad ngang 1104×829 và điện thoại; xem toàn cảnh, so với phối cảnh/ảnh thực tế của CĐT (hình dáng tòa, số tầng, vị trí), chọn từng tòa, chọn tầng đầu, tầng điển hình, tầng đặc biệt, chọn căn, lọc căn; không chồng chữ, không lệch, không trắng trơn. Sau khi đẩy, mở web thật kiểm tra lần nữa.

## Đa ngôn ngữ (Ẩm thực & Tiện ích)
- Trang /am-thuc/ và /tien-ich/ có 5 thứ tiếng: Việt, English, 한국어, 中文, 日本語 (assets/ngon-ngu.js).
- Khi chọn tiếng nước ngoài, mọi chữ phải ra đúng tiếng đó (anh Hiếu không muốn nửa Việt nửa ngoại). Chỉ tên quán và địa chỉ giữ tiếng Việt.
- Mô tả quán/tiện ích (trường m, x, p, menu) được dịch qua bảng assets/dich-noi-dung.js.
  **Mỗi lần thêm hoặc sửa quán/tiện ích**: chạy `node tools/kiem-dich.js`, rồi thêm bản dịch [en, ko, zh, ja] cho mọi câu còn thiếu vào assets/dich-noi-dung.js, tăng ?v= của dich-noi-dung.js trong các index.html.
- Nhóm món/tiện ích mới: thêm tên ko/zh/ja vào AT_LOAI / TI_LOAI trong assets/ngon-ngu.js.
- Khu mới: trang khu mới phải nạp `/assets/ngon-ngu.js` và `/assets/dich-noi-dung.js` như các khu khác.
- Trang đăng ký quán: chữ mới thêm vào assets/dich-dang-ky.js.

## Không hiện tên đại lý trên web
- Anh Hiếu yêu cầu: KHÔNG BAO GIỜ để tên đại lý (Đất Việt, Salepro, VHS, Mayhomes…) trên bất kỳ trang nào của ngohieu.com, kể cả trong ảnh. Không hiện các trường `src`, `offers[].src`, `why` của quy-hang*.json; nhiều giá thì ghi "Nguồn 1, Nguồn 2".
- Tên đại lý chỉ dùng trong tin Telegram của bot quỹ hàng.

## Không hiện số điện thoại trên web (anh Hiếu yêu cầu 16/12/2026)
- Không để số điện thoại, nút "Gọi", "Hotline" trên bất kỳ trang nào, kể cả mô tả SEO và dữ liệu có cấu trúc. Chỉ để nút hoặc liên kết Zalo, không ghi số ra chữ.

## SEO chuẩn cho mọi trang (anh Hiếu yêu cầu 16/12/2026)
- MỌI trang, dự án, dữ liệu trên ngohieu.com phải chuẩn SEO theo từ khoá khách hay tìm. Không đăng trang mới thiếu SEO.
- **Thêm dự án mới**: khai trong assets/projects.js, thêm dòng từ khoá (tiêu đề ≤ 65 ký tự, mô tả ≤ 160 ký tự) vào tools/seo_du_lieu.py, viết bài tổng quan trong tools/bai_viet_them.py, rồi chạy `python3 tools/seo.py`.
- **Thêm/sửa bất kỳ trang nào**: chạy `python3 tools/seo.py` trước khi đẩy. Kết quả phải là "0 trang còn lỗi". Chỉ kiểm tra: `python3 tools/seo.py --kiem-tra`.
- KHÔNG sửa tay phần giữa `<!-- SEO -->` và `<!-- /SEO -->`, sitemap.xml, robots.txt, du-an/*/tong-quan/index.html: công cụ sẽ ghi đè. Sửa ở tools/seo_du_lieu.py, tools/bai_viet.py, tools/bai_viet_them.py.
- Bảng giá trong bài tổng quan tự tính từ quy-hang.json (tools/bang_gia.py), không gõ giá tay. Số liệu dự án phải có nguồn, không tự đặt.
- Workflow seo.yml tự chạy lại hằng ngày và khi có trang, dự án mới. Không xoá google8378ec672fb92ec2.html (xác minh Search Console).

## Nút "Toàn màn hình" trên sa bàn
- Mọi trang dự án có sa bàn phải có nút này ở góc trên bên phải sa bàn (anh Hiếu yêu cầu). Trang dự án mới: thêm `<script src="/assets/toan-man-hinh.js?v=2" defer></script>` trước `</body>`. Script tự nhận khung `#c`, `#stage`, `#view`, `#khung`, `#g3`, `#map`, `#mapin`.
- Gamuda Central Park và Maison Privée có nút riêng trong trang, không nạp script này.

## Cỡ chữ gọn, không để khoảng trống lớn (anh Hiếu yêu cầu 16/12/2026)
- Áp dụng MỌI trang, kể cả trang và dự án mới. Chữ nội dung 14,5–15px, tiêu đề mục 18–24px, tiêu đề trang tối đa 27px (khối giới thiệu trang chủ tối đa 34px). Ô nhập liệu giữ 16px để iPhone/iPad không tự phóng to.
- Khoảng đệm trên/dưới mỗi mục 16–24px (không quá 24px), tiêu đề cách nội dung 10–12px, cuối trang không chừa trống quá 24px.
- Mục hai cột không để một bên hở lớn: chữ ngắn hơn ảnh thì chia cột chữ ở trên, ảnh xếp một hàng bên dưới (assets/thong-tin.js tự làm khi ảnh đứng sau chữ trong `.doi`).
- Sửa assets/site.css, assets/thong-tin.css hay sa-ban.css thì tăng `?v=` ở mọi trang dùng tệp đó.

## Bố cục chung trang dự án (anh Hiếu yêu cầu 16/12/2026)
- Mọi trang dự án: sa bàn phủ kín màn hình đầu tiên, kéo xuống mới tới thông tin. KHÔNG đặt bảng thông tin bên phải/trái sa bàn, không để khung cuộn lồng trong trang.
- Dùng `assets/bo-cuc.css` + `assets/bo-cuc.js` (nạp sau css riêng của trang; html có lớp `bc-html`, body có lớp `bc bc-<nhóm>`: a sa bàn #c/#stage, b toà căn hộ #map/#panel, c ảnh vệ tinh .sb, d #view/#side, e bảng tầng). Thứ tự trong trang: `.bc-san` (hoặc #map, #khung) rồi `nav.bc-thanh`, rồi `.bc-tt`.
- Thẻ căn `#card` nằm ở phần dưới; bo-cuc.js tự vẽ thẻ tóm tắt nổi trên sa bàn, có nút "Xem chi tiết căn".
- Dự án nào cũng phải có khung "Thông tin dự án" (chủ đầu tư, vị trí, quy mô, sản phẩm, tiện ích, pháp lý). Dự án có bài tổng quan: khung tự sinh giữa `<!-- TT-DA -->` và `<!-- /TT-DA -->` từ tools/bai_viet*.py, không sửa tay. Dự án khác viết thẳng trong trang, số liệu phải có nguồn.
- Sửa bo-cuc.css / bo-cuc.js thì tăng ?v= ở mọi du-an/*/index.html.

## Sa bàn, sơ đồ luôn phải nét nhất (anh Hiếu yêu cầu 16/12/2026)
- Thêm hay sửa sa bàn, mặt bằng, sơ đồ nào cũng phải mở ở cỡ iPad (màn hình 2x), phóng to hết cỡ và đọc được mã căn trước khi đăng. Mờ thì tìm bản gốc của chủ đầu tư (Drive, PDF) thay vào.
- Không dùng AI phóng to ảnh có mã căn, diện tích: dễ vẽ sai số. Chữ mờ mà đã có dữ liệu thì vẽ lại bằng canvas (xem `net` trong du-an/vinhomes-marina/sa-ban.js).
- Trang hiện ảnh nhẹ thì phải khai bản nét: `<img src="ban-nhe.webp" data-net="ban-net.jpg">` và nạp `<script src="/assets/net-anh.js?v=1" defer></script>`; script tự đổi sang bản nét khi màn hình cần hoặc khi khách chụm tay phóng to.
- Bản vẽ rất lớn (trên khoảng 6.000px) thì cắt ô như Ocean Park 2, 3 và Hạ Long Xanh (thư mục tiles/, net/).

## Hồ nước trên ảnh vệ tinh phải màu xanh nước (anh Hiếu yêu cầu 16/12/2026)
- Mọi sa bàn có lớp vệ tinh Esri: hồ, ao phải tô xanh màu nước bằng `assets/mat-nuoc.js` (viền hồ theo toạ độ web mercator, dùng chung cho mọi dự án).
- Three.js: gọi `toNuoc(texture, z, x, y)` ngay đầu hàm nhận ô ảnh (ảnh lấy theo bbox thì `toNuocKhung(texture, [x0,y0,x1,y1])`). Leaflet: dùng `lopVeTinh(L, url, opts)` thay cho `L.tileLayer`.
- Dự án mới: thêm viền hồ quanh dự án vào mảng `HO`, rồi tăng `?v=` của mat-nuoc.js ở mọi nơi nạp. Sông Sài Gòn (Central Park, Golden River) cũng tô xanh, cầu để hở; sông khác và biển giữ nguyên ảnh chụp trừ khi anh Hiếu yêu cầu.

## Thêm, cập nhật dự án thì rà luôn tiện ích (anh Hiếu yêu cầu 16/12/2026)
- Mỗi lần thêm hoặc cập nhật dự án, nhất là hàng chuyển nhượng: rà và cập nhật trang /tien-ich/ và /am-thuc/ của dự án đó trong cùng lần làm, không chờ nhắc.
- Dự án mới chỉ lấy địa điểm nằm TRONG dự án, không lấy phố xung quanh. Không ghi số điện thoại.
- Khu mới: thêm vào AT_KHU, AT_QUAN, AT_CUM (am-thuc/data.js), TI_KHU, TI_SO_QUAN, TI (tien-ich/data.js), sao trang từ một khu có sẵn, thêm dòng vào KHU trong assets/nut-tien-ich.js rồi nạp file đó ở trang sa bàn.

## Ẩn dự án chưa có thông tin (anh Hiếu yêu cầu 16/12/2026)
- Dự án chưa có sa bàn và chưa có ảnh không hiện trên trang chủ, trang Dự án. assets/projects.js tự lọc (TAT_CA là danh sách đủ, PROJECTS là danh sách hiện). Mỗi dự án chỉ khai một dòng: khi dựng sa bàn cho dự án đã có tên sẵn thì sửa dòng cũ, không thêm dòng mới.

## Mã căn, diện tích không được che layout (anh Hiếu yêu cầu 16/12/2026)
- MỌI mặt bằng tầng (sa bàn 3D cắt tầng, bản vẽ 2D, ảnh phóng to): mã căn, diện tích, giá đặt NGOÀI mép tòa, có đường gióng vào căn, như Gamuda Central Park. Không in chữ lên giữa căn, không phủ màu đặc làm mất nét bản vẽ.
- Dùng chung `assets/nhan-ngoai.js` (cách gọi ghi ở đầu tệp). 3D: `NhanNgoai.tao(khung, { chon })` rồi `dat(...)`, `xep(...)` sau mỗi lần vẽ. 2D: nạp script với `data-phang="#plan"`, tự nhận svg và nhãn `.lb`, `.pl`, `<text>`.
- Trang mới có mặt bằng căn hộ phải nạp tệp này. Sửa tệp thì tăng `?v=` ở mọi trang nạp.

## Tìm kiếm phải hiểu ý (anh Hiếu yêu cầu 17/12/2026)
- Mọi ô tìm dự án, quán, tiện ích, căn rẻ dùng chung `assets/tim-thong-minh.js` (TTM.tao, TTM.goiY): gõ liền, gõ cách, thiếu dấu, viết tắt, sai chính tả đều ra, và xổ danh sách gợi ý để bấm chọn. Không viết bộ lọc `includes` mới.
- Thêm dự án: khai `goi` (tên gọi quen thuộc, hiện trên thẻ, ví dụ Cao Xà Lá) và `tk` (từ khoá ẩn: viết tắt, tên cũ) trong assets/projects.js.
- Sửa tim-thong-minh.js hay projects.js thì tăng `?v=` ở mọi nơi nạp (kể cả dòng import đầu projects.js).

## Sunshine Legend City: L1A và L1B là một tòa (anh Hiếu yêu cầu 17/12/2026)
- Sa bàn, bảng căn, mặt bằng, bộ lọc gộp chung thành tòa L1 (khai ở `GOP` trong du-an/Sunshine-Legend-City/index.html). Nhãn căn của tòa này luôn ghi đủ `L1A-28-05` (khối, tầng, căn).
- Dữ liệu quy-hang.json, toa.json và bot vẫn dùng mã gốc `L1A-2805`, không đổi.

## Thông số căn lấy đúng sơ đồ chủ đầu tư (anh Hiếu yêu cầu 17/12/2026)
- Diện tích, mã căn, số căn phải chép đúng số in trên sơ đồ chủ đầu tư, giữ nguyên số lẻ. KHÔNG làm tròn, KHÔNG tự đo hay tự tính, KHÔNG ghi dấu ≈, không lấy từ tin rao.
- Sơ đồ mờ thì tìm bản nét hơn rồi mới nhập. Sơ đồ không in thì ghi "Sơ đồ không ghi", không điền số đoán.

## Vincom Shophouse Royal Park: nền mặt bằng
- Chế độ "Mặt bằng" là mặc định (anh Hiếu chọn 17/12/2026). Nền lấy từ tổng mặt bằng anh gửi bằng `tools/nen_mat_bang_royal_park.py <ảnh>`: đường, vỉa hè, ô dân cư là vector, chỉ công viên giữ ảnh. Có ảnh cùng khung độ phân giải cao hơn thì chạy lại script này rồi `tools/ve_mat_bang_royal_park.py`, tăng `?v=` trong sa-ban.js và index.html.

## Lumière Prime Hills: nhãn căn đứng yên, nền toàn khu (anh Hiếu yêu cầu 17/12/2026)
- Mã căn và diện tích dán cố định cạnh căn, đủ cho mọi căn, KHÔNG chạy theo khi phóng to hay kéo. Vị trí nhãn tính sẵn trong `toa.json` (`nhan`) bằng `python3 tools/nhan_prime_hills.py`; đổi mặt bằng thì chạy lại, tăng `?v=` của toa.json trong index.html.
- Nền rộng (`khu.js`) ghép ảnh vệ tinh với bản đồ toàn khu, dùng chung nen-co-loa, mask-co-loa, chi-tiet của sa bàn Vinhomes-Global-Gate-Co-Loa: đừng xoá hay đổi khung các tệp đó.

## Thanh lọc căn trên sa bàn chung cư (anh Hiếu yêu cầu 17/12/2026)
- Mọi sa bàn chung cư có bảng hàng phải có thanh lọc ở dải trên sa bàn: Mã căn, Khoảng tầng, Loại căn (gọi "1 ngủ", "2 ngủ +"), Tài chính (một thanh kéo từ 0 đến giá căn cao nhất), Hướng ban công. Dùng chung `assets/loc-can.js` (cách gọi ghi ở đầu tệp), nạp sau `tim-thong-minh.js`.
- Thanh tự tìm chỗ trống, tự thu thành nút "Lọc căn" trên điện thoại, tự ẩn khi bảng hàng dưới 5 căn. Mục nào bảng hàng thiếu số liệu (dưới 60% số căn) thì tự ẩn, không điền số đoán. Hướng lấy từ bảng hàng hoặc sơ đồ chủ đầu tư qua hàm bù của `LocCan.tuQuy`.
- Sa bàn chỉ tô màu căn khớp: 3D `S3.loc(Set)` hoặc biến `tap` trong từng trang. Dự án mới phải nối cả phần này.
- Sửa loc-can.js thì tăng `?v=` ở mọi trang nạp.
- **Không bao giờ ẩn thông số khi lọc** (anh Hiếu nhắc 17/12/2026): mặt bằng tầng luôn đủ nhãn mọi căn gồm mã đầy đủ tòa-tầng-căn (Y3-40-10), diện tích, giá; không phủ trắng hay làm mờ căn khác. Lọc chỉ để TÔ SÁNG căn khớp, căn không khớp giữ nhãn nền trắng. Làm mẫu: du-an/Lumiere-Essence-Peak/sa-ban.js (`dungNhan`).

## Vinhomes Golden Avenue Móng Cái (18/12/2026)
- Sa bàn mới có phân khu Asia Vibe (tên cũ New York), 746 căn, dựng bằng `tools/build_golden_avenue.py` từ `tools/golden-avenue-lo.json`. Sơ đồ chủ đầu tư in nhầm 14 nhãn, đã sửa theo thứ tự dãy, danh sách ghi ở đầu script.
- Zen Harmony, Grand Europa chưa có sơ đồ phân lô. Chưa có nguồn bảng hàng: tab "MGC" trong CHECK ĐL HUONG là Masteri Grand Coast, KHÔNG phải Móng Cái.

## Trang chủ không được nhảy bố cục (18/12/2026)
- Thẻ dự án ở trang chủ được ghi sẵn trong index.html bằng `tools/the_trang_chu.js` (tools/seo.py tự gọi). KHÔNG sửa tay các thẻ trong `#featSap`, `#featBan`, `#featCN`, `#featKhac`. Đổi mẫu thẻ hay cách chia nhóm thì sửa đoạn `// <THE>` trong index.html rồi chạy `python3 tools/seo.py`.
- Ảnh thẻ trang chủ dùng bản nhẹ trong `assets/the/`, do `tools/anh_the.py` tự tạo từ `img` trong projects.js (cần Pillow; máy chủ GitHub không có thì thẻ dùng ảnh gốc, nên chạy `python3 tools/seo.py` ở máy có Pillow khi thêm dự án hoặc đổi ảnh).
- Khối mới nào vẽ bằng JavaScript phải có sẵn nội dung hoặc chừa sẵn chiều cao, để chỉ số CLS dưới 0,1.

## Masteri Grand Coast: nút "Vin 2 & Vin 3" (18/12/2026)
- Xem dự án trong toàn khu Ocean Park 2 và 3: `du-an/Masteri-Grand-Coast/khu/khu.js`, nền `khu/nen-khu.webp` tạo bằng `python3 tools/nen_khu_grand_coast.py` từ nen-ocp2, nen-ocp3. Phóng to thì dùng lại ô nét `tiles/` của sa bàn OCP2, OCP3 (khung theo `Ocean-City/lots-ocean-city.json`): đừng đổi khung các tệp đó.
- Khung đỏ là dải cây xanh có 7 tòa phía đông Công viên Royal Wave Park (nay gọi Wonder Wave Park) trên mặt bằng OCP2.
- Phối cảnh dự án đặt chồng lên đúng khu đất (anh Hiếu yêu cầu 20/12/2026): `khu/phoi-canh.webp` cắt từ tong-the.webp, phép đặt `PC` trong khu.js; cả hai tạo bằng `python3 tools/phoi_canh_khu_grand_coast.py` (khớp tâm 7 tòa với hình tòa trên mặt bằng OCP2, lệch dưới 5 m). Khung đỏ chỉ còn viền để không che phối cảnh.
- Bản vẽ mặt bằng tầng tòa Z3 (20/12/2026): mb/Z3-a (tầng 4–7, lấy trang tầng 5–7), Z3-a8 (8–22), Z3-b (23, 25), Z3-c (24, 26) cắt từ PDF C5Z3_cut.pdf trong thư mục Drive dự án của Joy Homes (3. MẶT BẰNG TẦNG / PK THE SAND), khớp khung căn mat-bang.json bằng dò vách (lệch dưới 1 px ảnh). Tên ảnh khai ở dòng Z3 của tools/build_grand_coast.py. L1 tầng 23/25, 24/26: mb/L1-b, L1-c cắt từ C5L1_cut.pdf cùng thư mục (anh nhL thứ 4 = "L1"), cùng cách.
- Sa bàn 3D (Toàn cảnh) đặt trên ảnh vệ tinh Esri (anh Hiếu yêu cầu 20/12/2026): phối cảnh tong-the.webp ốp lên đúng khu đất thật theo hằng `VT` trong sa-ban-3d.js (khớp 4 ngã tư quanh khu đất, lệch khoảng 3 m; tính lại bằng `python3 tools/phoi_canh_ve_tinh_grand_coast.py`). Ô vệ tinh z16 + z18 quanh dự án; hồ Wonder Wave Park đã thêm vào HO của mat-nuoc.js (đảo giữa để hở). Dãy nhà mái đỏ trên ảnh vệ tinh trùng dãy shophouse của phối cảnh.
- Đủ 15 tòa quanh hồ Wonder Wave Park (anh Hiếu yêu cầu 22/12/2026, "bổ sung các tòa khác, cho nhìn tổng quát"): Lumière SpringBay (bắc hồ: Amor L1, Fira Z1, Feliz Z2, Vida L2) và Lumière Ocean Crest (nam hồ: The Rise 1, 2 và 2 tòa chưa mở bán) dựng khối 3D trong sa-ban-3d.js (`QH`), tổng mặt bằng chủ đầu tư ốp đúng khu đất; "Toàn cảnh" thấy trọn 15 tòa; nút "Vin 2 & Vin 3" cũng có hai phối cảnh này (`QH` trong khu.js). Dữ liệu `quanh/` dựng bằng `python3 tools/quanh_grand_coast.py` (phép đặt khớp ảnh Esri, lệch 2 – 3 m). 8 tòa này chỉ minh họa, KHÔNG có bảng hàng ở trang này; nhãn Ocean Crest mở trang dự án đó. Hồ bán đảo Ngọc Trai đã thêm vào HO của mat-nuoc.js.

## Masteri Grand Avenue Cổ Loa (19–20/12/2026)
- The Sunset = tòa S2, mã căn A2-tầng-căn; The Sunrise = tòa S1, mã căn B2. Tầng 13 là tầng tiện ích; tầng 27 có 14 căn đánh số lại 01-14 (bảng quy đổi `t27` trong mat-bang.json).
- `mat-bang.json` dựng bằng `python3 tools/build_grand_avenue.py <bảng hàng.xlsx>`: viền căn vẽ lại theo mặt bằng tầng điển hình tòa S2 của chủ đầu tư, S1 lật đối xứng. Loại căn, diện tích, hướng, view chép từ tab S1, S2 trong bảng hàng tổng hợp Cổ Loa của đại lý. Có bản vẽ gốc nét hơn của chủ đầu tư thì vẽ lại viền theo bản đó.
- Từ 20/12/2026 sa bàn dùng bộ chung trang-cc.js + sa-ban-cc.js trên ảnh vệ tinh (anh Hiếu chê bản 3D cũ "nhìn chán"). `hinh-3d.json` dựng bằng `python3 tools/mga_hinh_3d.py`: vị trí 2 tòa khớp tổng mặt bằng dự án in trên bản đồ toàn khu Cổ Loa (nen-co-loa-a/b.jpg có số từng căn, đã đối chiếu đúng cách đánh số), đổi sang vệ tinh bằng GEO của sa bàn Cổ Loa; lệch dưới 1 m so với bản đồ đó. Danh sách căn, bảng tầng, ô tìm mã ở phần dưới trang: `bang.js`.
- Quỹ căn: `tools/auto_sync_grand_avenue.py` (workflow sync-quy-hang-grand-avenue.yml, 5 phút/lần). Ô giá nền xanh đậm = đã bán, nền kem (') hoặc vàng (*) = còn hàng.

## Chuẩn đẹp cho MỌI sa bàn mới, làm ngay từ đầu (anh Hiếu nhắc 20/12/2026: "dự án nào cũng phải nhắc, sau đừng để anh nhắc nữa")
- Chung cư: LUÔN dùng `assets/trang-cc.js` + `sa-ban-cc.js` (mẫu Lumière), không tự viết sa bàn 3D riêng. Thấp tầng: theo mẫu King Park, Noble Palace (3D vệ tinh, nhà có mặt tiền).
- Luôn đặt dự án lên ảnh vệ tinh Esri đúng vị trí thật (tổng mặt bằng chủ đầu tư, bản đồ khu đã có GEO, OpenStreetMap), có ranh đất, tên đường quanh dự án, hồ tô xanh (mat-nuoc.js). KHÔNG để tòa đứng giữa nền trơn.
- Góc nhìn đầu tiên phải thấy trọn các tòa, chiếm phần lớn khung hình, nhìn từ phía đẹp nhất (như phối cảnh chủ đầu tư). Tòa trên 30 tầng: sa-ban-cc.js tự lùi xa theo chiều cao; chỉnh hướng bằng `goc` trong moTrang.
- Trước khi đẩy: chụp ở cỡ iPad ngang (1104×829, màn 2x) và điện thoại, xem cả dự án, chọn tầng, chọn căn. Thấy trống trải, mờ, lệch, chữ chồng thì sửa xong mới đẩy.

## Tên miền chính choduan.com (anh Hiếu yêu cầu 19/12/2026)
- Web đổi tên miền chính sang **choduan.com**, thương hiệu **Chợ Dự Án** (logo: assets/logo-cho-du-an.png, biểu tượng assets/logo-icon.png, favicon.ico). Mọi trang, SEO, sitemap dùng https://choduan.com. Không ghi "ngohieu.com" lên trang mới.
- Giữ nguyên: email tài khoản `@u.ngohieu.com` (đăng nhập Firebase cũ), dự án Firebase ngohieu-ed4c5, thư mục Drive "ngohieu.com - Ảnh ký gửi", tệp google8378ec672fb92ec2.html.
- DNS choduan.com ở Mắt Bão: @ A 185.199.108-111.153, www CNAME vuabanle-ai.github.io.
- Tên miền cũ ngohieu.com (Mắt Bão, 20/12/2026): @ A 185.199.108-111.153, www CNAME vuabanle-ai.github.io, đã bỏ REDIRECT của Mắt Bão. Kho vuabanle-ai/vuabanle-ai.github.io (CNAME ngohieu.com, Enforce HTTPS) có index.html, 404.html chuyển sang https://choduan.com giữ nguyên đường dẫn. Bản ghi cũ: @, www A 103.110.128.71.
## Masteri Lakeside Ocean Park 1 (19/12/2026)
- Trang du-an/Masteri-Lakeside: sa bàn bảng tầng 3 tòa L1 The Liberty (mã Z34), L2 The Harmony (U38), L3 The Majesty (U38A). Chưa có mặt bằng tầng của chủ đầu tư nên KHÔNG vẽ viền căn; có bản vẽ gốc thì mới dựng mặt bằng.
- `toa.json` dựng bằng `python3 tools/build_masteri_lakeside.py grid.json merges.json` (Sheets API của 3 tab "L1 (Z34)", "L2 (U38)", "L3 (U38A)" trong bảng hàng đại lý). Tầng 38 tòa L2, L3 có dãy căn riêng (3 Penthouse), bảng tầng không ghi hướng tầng này: không tự điền.
- Quỹ căn dùng chung `du-an/vinhomes-ocean-park/quy-hang.json` (mục du_an "MLS", tools/auto_sync_ocp1.py). Link bảng hàng Joy Homes anh Hiếu gửi (bom.so/h8zjvF) đã thêm vào tools/nguon-ocp1.json.
- Từ 23/12/2026 (anh Hiếu: "áp dụng với tất cả các dự án") màn đầu là sa bàn 3D chung (trang-cc.js + sa-ban-cc.js): `hinh-3d.json` dựng bằng `python3 tools/ocp1_cc.py` (khung căn mat-bang.json, mỗi nhóm tầng khớp ảnh tham chiếu của tòa rồi đặt vào khu như senique_vin1.py; ốp ảnh mặt bằng gốc lên sàn qua `op`). Cảnh quanh: `du-an/The-Senique/vin1/toan-khu-3d.json` (cùng script, đủ 66 khối chung cư Ocean Park 1, kể cả The Senique), nền tổng mặt bằng `vin1/nen-cc.js` (`nenVin1`, tuỳ chọn `them`), nút "Cả khu Ocean Park 1", nút đổi vệ tinh. Sa bàn 2D cũ (sa-ban.js) vẫn chạy ẩn trong `#sanKhau` để dựng danh sách căn, bảng tầng, thẻ căn phía dưới; bấm căn ở danh sách thì 3D chọn căn đó.
- Sa bàn mặc định là "Mặt bằng tầng": ảnh mặt bằng gốc lấy thẳng từ masterisehomes.com (không lưu bản sao), khung từng căn trong `mat-bang.json` dựng bằng `python3 tools/build_mb_masteri_lakeside.py` (khung đo tay, DT TT chép đúng nhãn trên từng ảnh). Tòa L3 dùng chung mặt bằng L2 như trang chủ đầu tư. Tầng 20 chủ đầu tư không có ảnh riêng: hiện ảnh tầng 5–19, DT theo bảng hàng.

## Noble Crystal Tây Hồ (19/12/2026)
- Trang du-an/Noble-Crystal-Tay-Ho: sa bàn là tổng mặt bằng gốc lấy thẳng từ crystaltayho.noblex.vn (không lưu bản sao), 5 nút tòa S1 Luna … S5 Sol Crystal đặt theo tỉ lệ ảnh (mảng `TOA` trong index.html). Ảnh thẻ/og `anh-noble-crystal-tay-ho.jpg` là ảnh tự vẽ.
- CHƯA có bảng hàng, mặt bằng tầng S5: các link bom.so của đại lý không mở được từ máy chủ lẫn trình duyệt; sheet CHECK ĐL HUONG chưa có tab. Có bảng hàng thì dựng mặt bằng tầng tòa S5 như Masteri Lakeside, không điền số đoán.
- Chế độ Vệ tinh (mặc định): ranh `VIEN`, 5 tòa `VT` dò trên ảnh Esri z18; tổng mặt bằng chủ đầu tư ốp lên bằng phép chiếu 4 góc (`OP.goc` trên ảnh gốc ↔ 4 góc `VIEN`, CSS matrix3d), có nút tắt và chỉnh độ đậm. Đổi ranh thì sửa cả hai cho khớp.
- Chế độ Mặt bằng: thanh tầng 1–40; chỉ tầng 4, 5, 20, 39, 40 có mặt bằng gốc (`MBT`), tầng căn hộ báo chưa có bản vẽ.
- KHÔNG đưa số tài khoản booking/cọc lên web.

## Noble Crystal Long Biên (19/12/2026)
- Trang du-an/Noble-Crystal-Long-Bien: sa bàn 3D (canh-3d.js) trên ảnh vệ tinh Esri. Khối 2 tòa CT5 Emirates, CT6 Atlantis trong `toa.json` dò theo tổng mặt bằng chủ đầu tư, đặt khớp 2 hố móng trên ảnh vệ tinh (toạ độ mét quanh `tam` web mercator), thu cho đúng diện tích xây dựng công bố (CT5 7.095 m², CT6 5.585 m²). Tầng 1 – 3 cao 5,9 / 4,5 / 5,1 m theo chủ đầu tư; tầng 4 – 17 dựng minh họa 3,5 m.
- Nút "Mặt bằng CĐT" hiện ảnh tổng mặt bằng lấy thẳng từ nguồn (không lưu bản sao); ảnh lỗi thì nút tự ẩn. Ảnh thẻ/og `anh-noble-crystal-long-bien.jpg` là ảnh tự vẽ.
- CHƯA có bảng hàng, mặt bằng tầng: 3 link bom.so anh Hiếu gửi không mở được từ máy làm việc; CHECK ĐL HUONG chưa có tab. Có bảng hàng thì dựng mặt bằng tầng và tô màu căn, không điền số đoán. KHÔNG đưa số tài khoản nhận cọc, số điện thoại hỗ trợ đối tác lên web.
- Dự án đang xây, chưa có quán, tiện ích hoạt động bên trong nên chưa thêm khu vào /tien-ich/, /am-thuc/.
- Sa bàn 3D dựng từng tầng (17 tầng mỗi tòa), chọn tòa rồi chọn tầng ở cột phải: tòa cắt tại tầng đó và hiện mặt bằng tầng điển hình của chủ đầu tư (ảnh lấy thẳng từ noblecrystallongbien.com.vn, không lưu bản sao; không đọc được bằng WebGL vì không có CORS nên hiện bằng thẻ img). Tên tầng ghi đúng như mặt bằng: CT5 không có tầng 4, 13 (thứ tự 1, 2, 3, 5A, 5, 6 … 12, 12A, 14 … 17; "tầng 1 căn hộ" 5A, 6, 8, 10, 12, 14, 16, "tầng 2 căn hộ" 5, 7, 9, 11, 12A, 15, 17); CT6 đánh số 4 – 17 (tầng 1 căn hộ 4, 6 … 16, tầng 2 căn hộ 5, 7 … 17). Bảng `TANG` trong index.html. Link thẳng tới tầng: #CT5-8.
- Chọn tầng thì ảnh mặt bằng tầng được GHÉP lên mặt sàn tòa trong 3D: thẻ img đặt trên canvas, biến dạng bằng CSS matrix3d theo 4 góc ảnh chiếu từ 3D (`moAnh`, `datAnh` trong canh-3d.js). Phép affine điểm ảnh -> mét và viền cắt (`vien`, điểm ảnh; chỉ hiện phần bản vẽ trong viền tòa, anh Hiếu yêu cầu 20/12) ở `mb` trong toa.json (CT5-1, CT5-2, CT6-1, CT6-2), đo ở /home/claude/nclb/mb.py theo 3 góc tòa trên mặt bằng. Viền khối tòa (`vien`) nay dò theo mặt bằng tầng điển hình (tầng 1 căn hộ) qua cùng phép affine nên sàn khớp bản vẽ.
- Chưa có khung từng căn bấm được: CT5 có nhãn mã căn và diện tích trên ảnh (1600px, chữ nhỏ, đọc phải kiểm bằng tổng tầng 1 + tầng 2); CT6 ảnh không ghi mã căn.

## Capital Square Đà Nẵng (19/12/2026)
- Trang du-an/Capital-Square-Da-Nang: chế độ mặc định "3D" (canh-3d.js, nạp lười từ sa-ban.js) trên ảnh vệ tinh Esri. 14 khối tòa + TTTM trong `canh.json` lấy theo tổng mặt bằng chủ đầu tư, ốp lên ảnh vệ tinh bằng phép chiếu 4 góc ranh dự án (góc Trần Hưng Đạo, Ngô Quyền, Nguyễn Công Trứ; kiểm bằng ngôi chùa số 31 khớp trong 5 m). Khối và chiều cao là minh họa: khối đế 4 tầng 4,5 m, tầng căn hộ 3,3 m.
- 6 tòa đang bán (S3, S4, C1, C4, C6, C7) dựng đúng dãy tầng trong `TOA` của sa-ban.js (có 12A, không có 13); 8 tòa còn lại khối xám 25 tầng minh họa. Mỗi tầng tô màu theo căn trên tầng (còn hàng, check, đã bán; khi lọc thì tầng có căn khớp sáng xanh). Chọn tầng ở cột phải: tòa cắt tại tầng, bảng bên trái hiện từng căn của tầng và ảnh mặt bằng tầng chủ đầu tư. Link thẳng tới tầng: #S3-15.
- Chưa có khung từng căn trên 3D (chưa dò viền căn trên mặt bằng). Có thời gian thì dò viền theo mặt bằng chủ đầu tư như The Senique.
- Mặt cắt tầng trên 3D ốp ảnh mặt bằng tầng chủ đầu tư (anh Hiếu yêu cầu 20/12/2026): khai ở `op` trong canh.json (ảnh, khung tòa `k` trên ảnh, tầng áp dụng; `r` = đỉnh khối ứng góc trên-trái ảnh, theo mũi tên Bắc; C7 ảnh xoay nên r = 1). Khối S4, C4, C6, C7 đã chỉnh dài × rộng theo tỉ lệ mặt bằng tầng (S4 72,6 × 22 m, C 50,6 × 19,8 m), giữ tâm và hướng. C1 chưa có ảnh mặt bằng tầng nên chưa ốp.
- Chọn tầng trên 3D (anh Hiếu yêu cầu 20/12/2026: "ghép mặt bằng vào toà, view 3D luôn"): KHÔNG mở bảng mặt bằng bên trái nữa; mặt bằng nằm trên tòa, camera sát tầng. Mỗi căn có khung `can` ({mã: [x0, y0, x1, y1]} điểm ảnh) trong từng mục `op…ds` của canh.json, đo theo vách ngăn căn trên ảnh: tô nhẹ theo bảng hàng, bấm mở thẻ căn, nhãn mã + giá/DT ngoài mép tòa (nhan-ngoai.js). Bảng bên trái chỉ còn hiện cho tầng chưa có mặt bằng ốp (C1).

## Vinhomes King Park: mặt bằng tổng bản 12/12/2026 (19/12/2026)
- `lots-king-park.json` có 2.912 lô: 1.210 lô Thời Đại (TD), Hưng Thịnh (HT) giữ nguyên (đã đối chiếu bản 12/12: mã, diện tích, vị trí không đổi) và 1.702 lô mới của Vinh Hoa (VHO), Phú Quý (PQ), Lam Viên (LV), Cát Tường (CT) đọc từ PDF vector "MAP_VHKP_261212" (ô lô = vùng màu tách bằng nét chia lô, mã + diện tích = chữ trong PDF). Các dãy DLTH, DLTV, DLLV, DLDS mới gán phân khu theo lô lân cận.
- Bản TMB_VHKP_261212 cùng ngày ghi Vinh Hoa là "HO1…HO10", bản MAP ghi "VHO1…VHO10": sa bàn dùng mã VHO theo bản MAP. Khi có bảng hàng, đối chiếu lại tiền tố.
- Phân khu mới chưa có mẫu nhà: `ZMOI` trong sa-ban.js dựng khối minh họa, thẻ căn chỉ ghi phong cách kiến trúc theo Q&A CĐT. Có mặt đứng mẫu nhà thì thêm vào `arch()` / `MAU`.
- Nền `nen-phan-khu-moi.webp` (ảnh render trong PDF MAP, chỉ 4096px nên mờ hơn nền cũ) phủ riêng vùng lô mới, chừa vùng TD/HT. Có ảnh tổng mặt bằng nét hơn của CĐT thì thay vào. Phân khu Văn Hiến chưa có mã căn.
- Mặt tiền 3D (19/12/2026): anh Hiếu chê ốp một mẫu booklet cho mọi căn "giống nhau hết" → giữ `mat-tien.webp` cắt từ phối cảnh CĐT, mỗi dãy xen kẽ các ô theo đúng nhịp phối cảnh (`SLOT`, `unitSlot`). KHÔNG ốp một mặt đứng lặp lại cho cả dãy. Cạnh ngắn quay lưng vào lô khác (`quayLung`) không ốp mặt tiền. Vinh Hoa, Phú Quý, Lam Viên, Cát Tường chưa có mẫu: ốp minh họa bằng mặt tiền tân cổ điển xen kẽ. Thẻ căn hiện trang mẫu nhà điển hình gần nhất trong booklet (`mauOf`, `mau-nha/bk-<mẫu>.jpg`); ô atlas mẫu booklet để ở `MS_BOOKLET` chỉ tham khảo.

## Noble Palace Long Biên (19/12/2026)
- Trang du-an/Noble-Palace-Long-Bien: 172 lô biệt thự song lập Venus (80), Artemis (92). Viền lô, mã, DT đất, tổng DTXD trong `du-lieu.json` dò từ mặt bằng phân khu chủ đầu tư.
- Chế độ mặc định "3D vệ tinh" (canh-3d.js, anh Hiếu yêu cầu 19/12/2026): lô đặt lên ảnh Esri bằng `python3 tools/build_noble_palace_3d.py` → `vt.json` (phép đặt `DAT` khớp bằng mắt với móng, khung nhà đang xây trên ảnh, sai lệch khoảng 2 – 3 m). Nhà 3 tầng + tum là minh họa. Nhãn mã lô + giá (chưa có giá thì DT đất) vẽ canvas 2D, hiện khi phóng gần. Nút "Mặt bằng" giữ sa bàn 2D cũ.
- CHƯA có bảng hàng: các link bom.so anh Hiếu gửi chưa đọc được; quy-hang.json rỗng. Có bảng hàng thì ghi quy-hang.json (`tt` con|check|ban, `gia` triệu), mái tự tô màu và nhãn tự hiện giá.

## Sunshine Green Iconic (20/12/2026)
- Trang du-an/Sunshine-Green-Iconic: sa bàn 3D (canh-3d.js, khung theo Noble Crystal Long Biên) trên ảnh vệ tinh Esri. Ranh và khối 4 tòa A, B, C, D trong `toa.json` lấy từ OpenStreetMap (tổng 4 khối ≈ diện tích xây dựng 7.005 m² chủ đầu tư công bố). 15 tầng: tầng 1 – 3 khối đế 4,5 m, tầng 4 – 15 căn hộ 3,3 m là chiều cao minh họa.
- Mặt bằng tầng tòa B, C, D lấy thẳng từ greeniconic.sunshinegroup.vn/wp-content/uploads/2022/06/ (thap-b-01…thap-d-15, không lưu bản sao). Ba tòa cùng bố trí; ký hiệu, diện tích căn chép đúng số in trên sơ đồ vào `CAN` trong index.html (tầng 4 có dấu * như sơ đồ). Tòa A chủ đầu tư chưa công bố mặt bằng tầng: không vẽ đoán.
- Dự án đã vận hành, chỉ có hàng chuyển nhượng; CHECK ĐL HUONG chưa có tab, chưa có bảng hàng nên chưa có quy-hang.json, không ghi giá. Ảnh thẻ/og `anh-sunshine-green-iconic.jpg` là ảnh tự vẽ.
- Chưa thêm khu vào /tien-ich/, /am-thuc/: chưa có địa điểm, giờ mở cửa đã kiểm chứng trong dự án.
- Từ 20/12/2026 dùng giao diện chung `assets/trang-cc.js` + `sa-ban-cc.js`; `hinh-3d.json` dựng bằng `python3 tools/sgi_hinh_3d.py` (khung căn đo trên mặt bằng tòa B, ốp vào khối OSM tòa B, C, D; hướng mặt trước minh họa).
- Cột chọn tầng luôn hiện (có nút tòa A – D ở đầu cột). Thanh lọc căn (loc-can.js) dùng danh sách `DSCAN` dựng từ mặt bằng tòa B, C, D: mã `B-07-CH02`, Duplex tính một căn ở tầng dưới (tầng chẵn) gồm cả tầng lẻ trên, Sky Villa ở tầng 14 gồm tầng 15. Loại căn (1PN, 2PN, 3PN, Duplex 3PN, Sky Villa 4PN/5PN) theo chú thích mặt bằng bản 2021 anh Hiếu gửi (vinhomesvincom.com); diện tích vẫn theo bản chủ đầu tư 2022. Chưa có giá, hướng: khi có bảng hàng thì điền vào DSCAN.
- Mặt ngoài tòa (anh Hiếu yêu cầu 22/12/2026, chọn ảnh banner đầu trang chủ đầu tư): `mat-tien.webp` cắt từ banner-pc.jpg (greeniconic.sunshinegroup.vn/wp-content/uploads/2023/04/, mặt trước tòa bên phải, vùng x 1333–1497, y 229–596 ảnh gốc 1920×960; bước tầng 45,9 px), 8 tầng × 10,7 m, xoá ô vuông hiệu ứng của banner; khai `matTien` trong moTrang. Đã xem tuyet-tac-xanh.jpg (tối, hoàng hôn) và ảnh datxanhmienbac.com.vn (≤ 1194 px, góc chim bay): không đẹp bằng.

## Heritage West Lake Tây Hồ (20/12/2026)
- Trang du-an/Heritage-West-Lake dùng bộ dựng chung `assets/sa-ban-cc.js` (mẫu sa bàn Lumière: tòa dựng từng căn từng tầng, cột tầng bên trái, nút tòa góc phải dưới, thanh lọc căn, nhãn căn ngoài mép tòa, thẻ căn, mặt bằng tầng CĐT bên phải). Dữ liệu `hinh-3d.json` dựng bằng `python3 tools/heritage_hinh_3d.py` từ `tools/heritage-mb/*.json`.
- Khung căn tách TỰ ĐỘNG theo màu tô của căn trên ảnh mặt bằng chủ đầu tư (chạy JS ngay trên trang ảnh, cùng nguồn nên đọc được điểm ảnh): SOHO màu 1BR (228,212,180), 2BR (196,140,116), Studio (204,220,220), số căn = vòng tròn xanh than; T1 màu 2PN+ (228,220,188), 3PN+ (228,196,188), 4PN (204,220,220), số căn theo nhãn quanh sơ đồ. Tỉ lệ px/m lấy từ DTXD in trên sơ đồ (các căn lệch nhau dưới 10%).
- Đặt tòa: hình mặt bằng (gộp các căn, đóng 3,5 m) khớp với hình mái trên ảnh Esri z19 đã bù độ nghiêng (-35, +105 px ảnh chụp). T1 xoay 11° (dải dài dọc Lạc Long Quân), SOHO xoay 21° = khối phía BẮC; tòa văn phòng = khối chữ L phía tây (chưa có mặt bằng, dựng khối). Tổng 3 khối ≈ 3.976 m² ≈ 47,5% × 8.971 m². Vị trí minh họa, lệch vài mét; ranh đất minh họa.
- Ảnh mặt bằng lấy thẳng từ nguồn (không lưu bản sao): T1 tầng 2–3, 4–12, 13 ở heritage-westlake.com.vn/wp-content/uploads/2021/12/; SOHO tầng 7–12, 13, 14–24 ở heritagewestlakes.vn/wp-content/uploads/2023/02/ (tệp "tu-tang-13-den-tang-24" thật ra là tầng 14–24). Loại căn, DTSD/DTXD chép đúng sơ đồ (bảng `DT` trong index.html; T1 căn 01 tầng 4–6 là 2PN+/A2, tầng 7–12 là 2PN+/A1). T1 tầng 14–25 chưa có bản vẽ: không vẽ đoán.
- Hàng chuyển nhượng: CHECK ĐL HUONG chưa có tab, `quy-hang.json` rỗng (định dạng available/check/sold theo mã T1-08-03, SOHO-15-05; có thì căn tự tô màu, cột tầng hiện số căn còn hàng). Không ghi giá đoán.
- Hồ Tây đã được tô sẵn trong mảng HO của assets/mat-nuoc.js (vòng lớn ở mục "maison"). KHÔNG thêm vòng hồ thứ hai chồng lên: veHo tô bằng evenodd nên hai vòng chồng nhau sẽ triệt tiêu, mất màu nước. Đã thêm riêng hồ Trúc Bạch (không chồng). Thêm hồ mới thì kiểm tra giao với các vòng sẵn có trước.
- Chưa thêm khu vào /tien-ich/, /am-thuc/: chưa có địa điểm, giờ mở cửa đã kiểm chứng trong dự án (Google Maps có Tiktak Coworking tầng 11, 12 tòa Heritage; vietnamhouse ghi gym King Fitness).

## Bộ dựng sa bàn chung cư dùng chung assets/sa-ban-cc.js (anh Hiếu yêu cầu 20/12/2026)
- Anh Hiếu muốn MỌI dự án chung cư làm theo mẫu sa bàn Lumière Essence Peak: không để tòa "đứng im" một khối; tòa ốp từng tầng, từng căn, tô màu theo bảng hàng, cắt tầng xem mặt bằng, đủ tiêu chí lọc căn.
- Giao diện (cột tầng, nút tòa, chú thích, mặt bằng tầng, thẻ căn, lọc căn, link #tòa-tầng) dùng chung `assets/trang-cc.js` (`moTrang(cấu hình)`, xem Sunshine Green Iconic, Le Grand Jardin). Chuyển trang cũ dùng canh-3d.js: `python3 tools/chuyen_trang_cc.py du-an/<DA>/index.html cau-hinh.js`. Sửa trang-cc.js thì tăng `?v=` ở các trang nạp.
- Tách khung căn tự động: mở ảnh mặt bằng gốc trong trình duyệt, `eval(await (await fetch('https://raw.githubusercontent.com/vuabanle-ai/ngohieu.com/main/tools/tach-can-mau.js')).text())`, rồi `TACH([[màu tô],...])`, `await VE()` kiểm tra, `XUAT({'mã':[chỉ số mảnh]})`.
- Ốp mặt bằng lên tòa (anh Hiếu yêu cầu 20/12/2026): khi cắt tầng, ảnh mặt bằng chủ đầu tư được dán đúng lên sàn tầng đó (thẻ img + CSS matrix3d, hoà màu multiply, cắt theo viền tòa), không cần CORS. Mỗi nhóm tầng trong hinh-3d.json khai `op: {w, h, m}` = phép biến đổi điểm ảnh gốc → mét (tools/heritage_hinh_3d.py, tools/lgj_hinh_3d.py tự tính); trang truyền url qua `o.anh` (trang-cc lấy từ `C.mb().anh`). Sunshine Green Iconic, L4 Le Grand Jardin chưa có `op` (khung đo trên ảnh chụp màn hình / ảnh khác khổ).
- West Point, Symphony, Skylake (động cơ riêng sa-ban.js): mặt ngoài tòa tô màu từng căn ở mọi tầng, theo bảng hàng hoặc theo loại căn khi chưa có bảng hàng.
- Dự án mới hoặc chuyển đổi: chuẩn bị `hinh-3d.json` (cấu trúc ghi đầu tệp sa-ban-cc.js), khung căn tách theo màu từ mặt bằng chủ đầu tư như Heritage (tools/heritage_hinh_3d.py làm mẫu), rồi dùng trang Heritage làm mẫu giao diện. Sửa sa-ban-cc.js thì tăng `?v=` ở mọi trang nạp.

## Le Grand Jardin Sài Đồng (20/12/2026)
- Trang du-an/Le-Grand-Jardin-Sai-Dong: sa bàn 3D (canh-3d.js) trên ảnh vệ tinh Esri. Khối 9 tòa trong `toa.json` lấy theo nhà OpenStreetMap (G1 – G3 vát góc theo dáng elip trên mặt bằng chủ đầu tư; G4, G5 chia đôi khối nhà "G4&5" của OSM, G4 phía phố Nguyễn Lam). Ranh = vùng landuse "Le Grand Jardin" của OSM. Chiều cao tầng minh họa (tầng 1 4,5 m, tầng căn hộ 3,3 m).
- Tầng: 1 (thương mại), 2 … 12, 12A, 14, 15 (bảng `TANG` trong index.html). Căn hộ tầng 2 – 15: L1, L2, G1 – G3 10 căn/tầng; L3, L4 9 căn; G4, G5 6 căn → 532 + 588 = 1.120 căn, khớp số chủ đầu tư.
- `CAN` trong index.html: mã căn, loại, DT tim tường / thông thủy chép từ mặt bằng tầng điển hình (ảnh gốc 2482px trên datxanhmienbac.com.vn, lấy thẳng không lưu bản sao; L4 chỉ có bản 1214px trên chungcusaidong.net, số đọc ở mức phóng to 3x).
- Chưa có nguồn bảng hàng (CHECK ĐL HUONG chưa có tab), dự án đã bàn giao từ 12/2020 → hàng chuyển nhượng, không điền giá. Hồ Trung Tâm (vườn hoa Sài Đồng) và kênh Vinhomes Riverside phía bắc đã thêm vào HO của mat-nuoc.js.
- Chưa thêm khu vào /tien-ich/, /am-thuc/: chưa xác minh được cửa hàng đang hoạt động trong khối đế các tòa.
- Từ 20/12/2026 sa bàn dùng giao diện chung `assets/trang-cc.js` + `sa-ban-cc.js` (mẫu Lumière): `hinh-3d.json` dựng bằng `python3 tools/lgj_hinh_3d.py`. Khung căn tách theo màu tô trên mặt bằng chủ đầu tư bằng `tools/tach-can-mau.js` (chạy trong trang ảnh gốc, nạp từ raw.githubusercontent.com), lưu ở `tools/lgj-mb/` (G1 dùng cho G1, G2, G3; L1 cho L1, L2; L3 cho L3, L4 lật trái phải; G45 cho G4, G5). Tòa đặt khớp khối OSM, góc xoay giới hạn ±25° quanh mũi tên Bắc trên từng sơ đồ (`BAC`): minh họa. Mã căn `G1-12A-05`; tầng thứ 13 hiển thị là 12A (`tenTang`).

## Nhãn căn ghi đủ Tòa – Tầng – Mã căn (anh Hiếu yêu cầu 20/12/2026)
- Mọi sa bàn chung cư: khi chọn tầng, nhãn từng căn trên mặt bằng (3D và 2D) phải ghi đủ mã, VD `M2.2501`, `A1-28-19`, không chỉ ghi `01`, và dòng dưới ghi diện tích (thêm giá nếu còn hàng), kể cả căn đã bán.
- assets/nhan-ngoai.js tự đổi `ten` thành mã đầy đủ khi `ten` chỉ là đuôi của `ma`. Sa bàn tự vẽ nhãn (sprite, canvas, `.lb`) thì truyền mã đầy đủ.

## Lumière Ocean Crest: bản vẽ mặt bằng tầng chủ đầu tư (anh Hiếu yêu cầu 20/12/2026)
- Khi chọn tầng (3D, sa bàn 2D và mặt bằng phía dưới), bản vẽ mặt bằng tầng của Masterise Homes (có phòng, nội thất) được dán đúng lên sàn thay cho các ô tô màu đặc; căn chỉ viền/tô nhẹ theo bảng hàng và căn đang chọn. Bảng `BV` trong du-an/Lumiere-Ocean-Crest/sa-ban.js: ảnh lấy thẳng từ masterisevietnam.com/wp-content/uploads/2026/07/ (trang "Mặt bằng tầng" của chủ đầu tư, chỉ có logo Masterise Homes), không lưu bản sao; điểm ảnh = s·toạ độ mat-bang.json + (cx, cy), đo bằng cách khớp viền tòa và vách căn (lệch khoảng 1 px ảnh). R1: tầng 3, 4–6, 7–22, 23/25, 24/26; R2: tầng 4, 5–7, 8–22, 23/25, 24/26. Ảnh lỗi thì tự quay về mặt bằng tô màu.
- 20/12/2026 (anh Hiếu): nhãn căn đặt sát căn — ảnh mặt bằng ốp sàn có lớp `.op-mb`, nhan-ngoai bỏ qua (`boQua`), không coi khung ảnh là vật cản. Tầng đã ốp ảnh lên sàn thì bảng bên phải KHÔNG lặp lại ảnh (chỉ nút "Xem bản gốc"); đầu bảng có ô chọn Tòa, chọn Tầng. Khối L3, L4, G4, G5 = viền căn + khối nhà OSM để lõi thang không khuyết chéo giữa tòa. L4 chưa ốp ảnh (ảnh khác khổ) nên bảng vẫn hiện ảnh.

## Alumi: mã căn in thẳng trên mặt cắt 3D (anh Hiếu yêu cầu 21/12/2026)
- Riêng sa bàn Alumi (du-an/Alluvia-City/sa-ban.js, `catTang`, `veMB`): khi chọn tầng, mã đầy đủ tòa-tầng-căn (A1-35-01) in thẳng lên từng căn của mặt cắt, chữ tự co và xoay theo căn. Đây là ngoại lệ của mục "Mã căn, diện tích không được che layout".
- Màn rộng: bảng hàng KHÔNG vẽ lại mặt bằng 2D của tầng (anh Hiếu bỏ khung này), chỉ còn danh sách căn. Điện thoại vẫn giữ mặt bằng 2D vì bảng hàng che sa bàn.

## CRM khách hàng (21/12/2026)
- Trang crm/ (noindex), dùng chung Firebase và tài khoản số điện thoại của web. Dữ liệu: crm_khach, crm_gd, crm_viec, crm_sdt (chặn trùng số), crm_nv (nhân sự), crm_quyen/{uid} (quyền), crm_cho/{uid} (chờ duyệt), crm_cai_dat. Quyền gắn theo uid do quản trị duyệt bằng mã 4 số, không theo số điện thoại.
- 3 cấp: quản trị thấy hết, giám đốc (gd) thấy khách có `nhom` của mình, nhân viên (nv) thấy khách có `sales` của mình. Ghi khách, giao dịch, việc phải kèm đủ `sales` và `nhom` (hàm `du` tự điền). Sửa cấu trúc thì sửa luôn firestore.rules và đăng lại trên Firebase Console.
- KHÔNG ghi tên nhân sự, khách hàng vào mã nguồn (kho công khai). Danh sách đội sales nhập ở thẻ Nhân sự của CRM, nút "Xem thay đổi" đưa sang Văn phòng ảo.
- Số điện thoại khách hiện trong CRM là ngoại lệ của mục "Không hiện số điện thoại": trang nội bộ, phải đăng nhập.
- Khách rác (21/12/2026): `status: 'rac'` + `lydo` (mảng RAC). Đánh dấu thì đóng việc đang mở; danh sách khách mặc định không hiện rác; Tổng quan có tỷ lệ rác theo nguồn. Khách đang có giao dịch thì không đánh dấu rác được.
- Tự chia khách (22/12/2026, anh Hiếu chốt: 15 phút chưa gọi thì nhắc, 30 phút thì đảo người, chỉ tính trong giờ làm việc): quản trị thêm khách chọn "Tự chia cho đội" → xoay vòng theo `crm_nv.giaoCuoi`, khách có `cho: true` tới khi bấm "Đã gọi" (`goiLuc`, `goiPhut`, `goiBoi`). Mốc giờ `p1`, `p2`, `g1`, `g2` ở crm_cai_dat/chung. Khách sales tự nhập, khách nhập từ Excel không bị đảo.
- Báo Telegram, nhắc, đảo người do tools/crm-chia-khach.gs (Google Apps Script chạy mỗi phút, bot Telegram RIÊNG cho CRM; cách cài ghi đầu tệp) lo; tín hiệu còn chạy ở crm_cai_dat/may. Nối Telegram bằng mã `tm` trong crm_quyen (chỉ người đó và quản trị đọc được), chat lưu ở `tg`. `phutLam` có ở cả hai tệp, sửa thì sửa cả hai. Tin Telegram không ghi số điện thoại khách.

## Ecopark Sky Forest: sa bàn 3D (21/12/2026)
- Trang du-an/Ecopark-Hung-Yen/sky-forest/ dùng trang-cc.js + sa-ban-cc.js: 3 tòa SF1, SF2, SF3, mặt bằng từng tầng (can-ho/skyforest-sf*.webp) ốp lên sàn. Dựng bằng các script trong tools/ecopark-3d/ (xem DOC.md). Mã căn SF1-15A-08A; tên tầng đúng sơ đồ (05A, 08A, 12A, 15A, 18A; không có tầng 4, 7, 13, 14, 17).
- sa-ban-cc.js có thêm `vienT` cho tòa giật cấp (SF1 tầng 22–29 chỉ còn cánh tây).
- Haven Park: trang du-an/Ecopark-Hung-Yen/haven-park/ (tools/ecopark-3d/build_hv.py, hvthem.py). Tòa H1, H2 41 tầng đánh số 1–41. Ốp mặt bằng: H1 tầng 06–16 ("Layout DH1 (T06-16)" bản rev12a 20/03/2021), tầng Mezza = tầng 20 cả H1, H2 (Mezza rev6 20/04/2021), Penthouse 40, 41 tòa H1 (bản 06/05/2021; số thứ ba dưới nhãn căn không ghi tên, trang hiện là "Dòng thứ ba trên sơ đồ"). Bản Mezza/Penthouse là PDF vector, ảnh 210 dpi can-ho/haven-park-mezza-h1/h2, haven-park-penthouse-40/41. Tầng điển hình H2 (07/04/2021) không ghi tầng áp dụng nên chưa ốp. Layout từng căn H1: can-ho/layout/haven-h1-can-*.webp (THÔNG SỐ CT05A.pdf).
- Các khu chung cư khác (Onsen, sau đó Landmark, Sky Oasis, Sol Forest…): trang du-an/Ecopark-Hung-Yen/<khu>/ dùng chung `vung-3d.js` (moVung) + trang-cc.js. Dựng bằng tools/ecopark-3d/vung.py từ PDF vector chủ đầu tư (vec.py lấy khung căn từ vùng tô màu chứa nhãn tròn, ô thông số "R1-xx"), cấu hình cfg_<khu>.py, chạy mk_<khu>.py rồi anh.py (ảnh mặt bằng 200 dpi vào <khu>/mb/). Tòa đặt bằng khớp mái trên ảnh Esri z19 (mai.py) rồi dời về chân tòa theo độ nghiêng ảnh (`nghieng`, px/m chiều cao); khối OSM của Onsen to gấp đôi tòa thật nên KHÔNG dùng để đặt. Hướng căn = hướng mặt ngoài căn, tầm view = tia nhìn tới hồ/công viên/golf (osmv.json) và tòa bên cạnh (view.py); thanh lọc căn có thêm mục "Tầm view" (loc-can.js, trường `view`).
- sa-ban-cc.js nhận `toa[ma].cao` (cao từng tầng riêng từng tòa). Onsen: tầng 3 Garden Villa 6,0 m, 19 Mezza, 21 Sky Villa 6,0 m, Penthouse 2 tầng trên cùng (R1 38–39, R2 35–36, R3 32–33) cùng một mã căn; tầng 1, 2, 20 không có mặt bằng. Bản vẽ Penthouse tầng dưới có nhãn in nhầm "M10" = căn PH06.

- Sa bàn chính Ecopark (du-an/Ecopark-Hung-Yen/sa-ban.js) vẽ khối tòa cao tầng nổi 2.5D (pane `khoi`): chân tòa đúng vị trí, mái dời lên bắc theo chiều cao. Dữ liệu `h` của từng mục toa trong du-lieu.json do `tools/ecopark-3d/hinh_toa.py` thêm (khu có 3D lấy viền từ <khu>/hinh-3d.json, bấm mở trang 3D; Aqua Bay, West Bay, Rừng Cọ B lấy nhà OSM). Grand Park, Thủy Tiên, Swanlake Boutique chưa có khối.
- Sa bàn chính Ecopark có nút "Phối cảnh" (anh Hiếu yêu cầu 22/12/2026): ảnh phối cảnh tổng thể của chủ đầu tư (EcoparkMP-Updated_MERAKI2.png trong Drive, 5663×3185) ở phoi-canh/pc.webp (bản nhẹ 2000px) + pc-net.webp (nạp khi phóng to). Nhãn khu, tòa đặt theo `pc` trong du-lieu.json: vị trí tính bằng homography + bù thin-plate từ 12 điểm khớp (tools/ecopark-3d/pclab.py, pc_du_lieu.py). Boutique, Thủy Tiên chưa đặt nhãn trên phối cảnh (chưa xác định được vị trí).
- Sa bàn chính Ecopark: thanh phân khu ngang ở đầu sa bàn (`.dsk`, anh Hiếu yêu cầu 22/12/2026): thấp tầng ABC rồi cao tầng ABC, hiện hết (xuống dòng; điện thoại cuộn ngang). Bấm là bay tới khu, thẻ thông tin khu ở phần dưới (#card); khu có 3D có nút "Xem sa bàn 3D".
- Ảnh mặt tiền thật trên sa bàn 3D chung cư (22/12/2026): sa-ban-cc.js nhận `matTien` ({ '*' hoặc mã tòa: { url, rong: mét ngang một ảnh, tang: số tầng trong ảnh } }, truyền qua moTrang / moVung) hoặc `H.toa[ma].mt`; ốp lặp thay mặt kính vẽ sẵn, tắt tô màu theo loại căn. Ảnh cắt từ phối cảnh chủ đầu tư bằng `tools/ecopark-3d/mt.py anh x0 y0 x1 y1 ra.webp` (tự tìm bước tầng, nắn nghiêng). Ecopark: du-an/Ecopark-Hung-Yen/mat-tien/<khu>.webp; Landmark lấy từ 1-82.jpg (thư mục HÌNH ẢNH DỰ ÁN), Sky Forest từ 220126_ECO CT06_V05_FACADE VIEW, Haven Park từ CT05-TONG-MORNING2, Sky Oasis từ ToaNha.jpg, Sol Forest từ SF-BUILDING-EYEVIEW. Onsen cắt từ ảnh phối cảnh tổng thể phoi-canh (pc.jpg, chỉ ~7 px/tầng nên mờ; có phối cảnh tòa nét hơn thì thay).
- Haven Park (22/12/2026, anh Hiếu: bấm tầng phải thấy mặt bằng): H1 tầng 4–5, 17–39 (trừ 20) và H2 tầng 4–39 (trừ 20) ốp mặt bằng tầng điển hình (nhóm `ar` trong hinh-3d.json, ghi rõ "tham khảo"). H2 dùng khung căn H1 dời theo độ lệch hai tòa đo trên tầng Mezza (60,1; −97,1 m); ảnh haven-park-h2-dh khớp ảnh H1 bằng ORB (cùng bố cục).
- loc-can.js v3: khối ngang rộng thấp (như header tiêu đề trang chung cư) được quét từng con nên thanh lọc lên được hàng trên cùng cạnh tiêu đề; #mbt trong trang-cc.js đặt top 128px dưới nút Toàn màn hình.
- Shop khối đế Sky Forest (22/12/2026): 124 shop tầng 1–3 (mã in trên layout, VD SF101S08A; DT "a / b m²" chép đúng sơ đồ) từ "SF TMKD T12 rev11 09042022.pdf" (Drive SHKĐ SKY FOREST / MẶT BẰNG). Dựng bằng tools/ecopark-3d/sftmkd/ (tach.py tách khung shop, khop.py khớp đường bao khối đế với ảnh vệ tinh, build.py ghi nhóm `kd1..kd3` + vienT tầng 1–3 vào sky-forest/hinh-3d.json, ảnh tmkd-1..3.webp ốp sàn). sa-ban-cc.js cắt ảnh ốp và né nhãn theo viền khối tầng (`pTang`), không theo viền tòa.
- Shop khối đế Haven Park (22/12/2026): 100 shop tầng 1, 2 từ "HAVEN PARK TMKD rev10 2405202.pdf" (Drive SHKD HAVEN PARK / MẶT BẰNG); DT và SV (sân vườn) chép đúng sơ đồ. Layout T2 in "H1.01.S29" (nhầm tầng): web ghi H1.02.S29, thẻ shop có ghi chú. Dựng chung: tools/ecopark-3d/shop_tach.py (tách khung) -> shop_khop_toa.py (khớp mặt nạ khối nhà với viền tòa) -> shop_build.py (ghi nhóm kd, ảnh tmkd-N.webp, cao tầng khối đế). Trang chọn chú thích bảng bằng `ghiDs(t, f)` (trang-cc.js nhận hàm).
- Tầng đã ốp bản vẽ lên sàn 3D (anh Hiếu yêu cầu 22/12/2026, "tắt ô bên phải, chuyển thông tin vào căn"): trang-cc.js KHÔNG mở bảng mặt bằng bên phải, chỉ còn nút nổi "Bản vẽ gốc"; nhãn căn ghi mã + loại + DT (tim tường / thông thủy). sa-ban-cc.js không lệch khung nhìn cho tầng này. Tầng chưa ốp vẫn hiện bảng.
- Sa bàn chính Ecopark có khu thấp tầng dạng lô vector (`khu.lo` trong du-lieu.json: mã, DT chép đúng sơ đồ, vẽ từng lô, nhãn chạy dọc lô hiện từ zoom 18,25; khu không có ảnh `lop`). Thêm bằng tools/ecopark-3d/lo_thap.py (dulieu.py tự gọi). 22/12/2026: Nhà phố Vịnh Đảo Haven Park TT-PT4.xx (16 lô, PDF vector "TMB - NP VĐ HP - 11062021", đặt qua layout TMKD Haven Park: thap_tang_hp.py, khớp dãy nhà trên ảnh vệ tinh) và Nhà phố vườn Haven Park SH-PT2.xx (16 lô, ảnh raster "TMB-NhaPhoVuon_HavenPark-110621": mặt tiền 7,3 / 5,5 m, sâu 30,0 m in trên sơ đồ, dãy đặt theo mép đường của dãy nhà trên ảnh Esri: thap_tang_npv.py). Bản gốc ở goc/haven-np-vinh-dao.jpg, goc/haven-np-vuon.jpg.
- Sa bàn chính Ecopark có nút "3D xoay" (anh Hiếu hỏi 22/12/2026 "sao không xoay được xem view các toà"): mở sa-ban-cc.js với toàn bộ khối tòa (toan-khu-3d.json, dựng bằng tools/ecopark-3d/toan_khu_3d.py từ toa[].h của du-lieu.json; mặt tiền ảnh thật theo khu), xoay/nghiêng/phóng; bấm tòa mở trang 3D của khu. sa-ban-cc.js nhận thêm `xa` (hệ số tầm nhìn cho sa bàn rộng), `vt` (vòng ô vệ tinh [[z, bán kính, y, thứ tự]]), `coChu` (cỡ nhãn tòa). Chạy lại toan_khu_3d.py khi thêm khối tòa.
- Xoá "bóng" tòa thật trên ảnh vệ tinh (anh Hiếu yêu cầu 22/12/2026): ảnh Esri chụp nghiêng nên mái, mặt đứng tòa cao tầng nằm lệch chân tòa 3D. `H.xoa` (đa giác mét) trong hinh-3d.json: sa-ban-cc.js tô lấp vùng này trên ô vệ tinh bằng màu nền xung quanh (`xoaMai`). Dựng bằng tools/ecopark-3d/xoa_mai.py (Landmark, Onsen: lệch theo `nghieng` × chiều cao tòa; ghi vào mọi khu 3D Ecopark trong bán kính 3 km), rồi chạy lại toan_khu_3d.py. Khu đặt tòa theo mái (Sky Oasis, Sol Forest, Sky Forest) không cần.
- Cột tầng của trang-cc.js có ô chọn tòa ngay dưới chữ "Tầng" (anh Hiếu yêu cầu 22/12/2026): "Cả N tòa" hoặc từng tòa, áp dụng mọi sa bàn chung cư dùng trang-cc.js.
- Sol Forest (22/12/2026, anh Hiếu báo lỗi tầng 31 SO1 cánh đông trắng trơn): `vien` của SO1, SO2 chỉ là khối tầng 40–41 (nhỏ hơn), nên tầng điển hình bị cắt mất cánh đông. tools/ecopark-3d/vien_tang.py thêm vienT (đánh dấu `vt`) tầng 1–39 = hợp khối căn mọi nhóm tầng; khu nào căn tràn ngoài `vien` thì chạy `python3 vien_tang.py <khu>`.
- Sa bàn chính Ecopark, khối 2.5D (anh Hiếu báo "đè sai chỗ" 22/12/2026): mái dời theo hướng nghiêng thật của ảnh Esri (khu phía đông kinh độ > 105,9272: Landmark, Onsen, Aqua Bay, West Bay chụp nghiêng, mái lệch đông-bắc 0,2314 / 0,3055 m mỗi mét cao, đo trên mái Landmark, Onsen; phía tây lên bắc 0,2 m/m). Khối 2.5D vì thế trùng đúng hình tòa thật trên ảnh.
- Nhà thấp tầng nổi khối trên sa bàn chính Ecopark (anh Hiếu yêu cầu 22/12/2026): `nha-thap.json` (khung nhà OpenStreetMap trong ranh Ecopark + lô nhà phố vector của khu.lo, cao minh họa 9–14 m), vẽ bằng lớp canvas `NHA` (gridLayer, từ zoom 15,5), cùng hướng nghiêng mái như khối cao tầng. Dựng lại: `python3 tools/ecopark-3d/nha_thap.py` (nguồn thap/osm-nha.json.gz), tăng `?v=` của nha-thap.json trong sa-ban.js. OSM mới vẽ được khoảng 900 nhà trong Ecopark, khu chưa có khung nhà OSM thì chưa nổi khối.
- Phối cảnh tổng thể có ốp sa bàn (22/12/2026, anh Hiếu: "ốp 3D vào ảnh PC tổng thể"): viền từng phân khu (vàng, bấm mở thẻ khu), lô nhà phố có mã + DT, chân từng tòa cao tầng (đỏ, bấm mở 3D tầng) chiếu lên ảnh phối cảnh bằng cùng phép homography + thin-plate của pclab.py: `python3 tools/ecopark-3d/pc_vung.py` ghi `pc.v`, `pc.lo`, `pc.ct` vào du-lieu.json (dulieu.py tự gọi). Minh họa, lệch vài chục px ảnh ở rìa.
- Sky Forest tòa SF2 (22/12/2026, anh Hiếu: "thực tế khác sa bàn 3D"): SF2 có 2 kiểu tầng đặt khác nhau, cùng hướng Bắc và cùng lõi thang: Layout 1 (tầng 4–11, 19–26, nhóm `a`, chữ V cánh đông) và Layout 2 (tầng 12–18, 27–33 theo thứ tự, nhóm `b`, cánh tây + cánh chéo lên đông-bắc). Đổi kiểu tạo các khoảng rỗng xuyên tòa như ảnh thực tế. Trước đây nhóm `b` bị xoay nhầm 180° chồng lên `a`. Nay `b` dùng cùng phép xoay với `a`, dời theo lõi thang (khớp ảnh sf2-01 ↔ sf2-07: +922, −75 px); `vien` SF2 = khối Layout 2, vienT cho tầng Layout 1. Nhãn tòa ghi số tầng chủ đầu tư công bố: SF1 30, SF2 38, SF3 41 tầng. SF1, SF3 mọi tầng cùng một kiểu.
- Cảnh quanh trên sa bàn 3D khu Ecopark (anh Hiếu yêu cầu 22/12/2026: "các tòa đều xuất hiện, chỉ tòa mình chọn sáng hơn"): sa-ban-cc.js nhận `canh: { url: toan-khu-3d.json, bo: '<khu>' }` (tòa các khu khác dựng khối tối màu, mặt tiền ảnh thật nhân 0x8b8b8b, nhãn xám; bấm mở trang 3D khu đó theo `kt[].d3`) và `nha: nha-thap.json` (nhà thấp tầng gộp một khối, tường be, mái đỏ). Truyền qua moTrang/moVung (trang-cc.js, vung-3d.js). "3D xoay" của sa bàn chính cũng nạp `nha`.
- Khối 2.5D phía tây Ecopark (Sky Forest, Sky Oasis, Sol Forest, Haven Park; anh Hiếu báo Sky Forest "3D chưa đúng" 22/12/2026): ảnh Esri vùng này gần thẳng đứng và tòa đặt theo mái, nên MÁI giữ nguyên trên viền tòa, chân dời xuống nam 0,07 m/m chỉ để thấy tường (cả lớp nhà thấp tầng NHA). Khối 2.5D lấy hợp mọi kiểu tầng của tòa (vien + vienT, bỏ kd) trong hinh_toa.py, nên SF1 (giật cấp) và SF2 (2 kiểu tầng) hiện đủ khối.

## Chung cư nằm trong khu đô thị thấp tầng: dựng hết các tòa vào một sa bàn (anh Hiếu yêu cầu 22/12/2026)
- Dự án chung cư nằm trong một khu đô thị (Ocean Park 1, 2, 3, Cổ Loa, Royal Island…): sa bàn đặt trên phối cảnh, tổng mặt bằng của cả khu (như Lumière Orient Pearl) và dựng ĐỦ mọi tòa chung cư khác trong khu, tối màu hơn để tòa của dự án nổi lên. Có nút xem cả khu; bấm tòa khác hiện tên và nút mở sa bàn của tòa đó. Vẫn giữ nút Vệ tinh.
- Đã làm: Ecopark, The Senique, Lumière Orient Pearl, Masteri Lakeside (Ocean Park 1), Cổ Loa (Masteri Grand Avenue, Prime Hills, Essence Peak, Imperia Signature). Trang sa-ban-cc.js mới trong Ocean Park 1 dùng lại `canh` + `them` như Masteri Lakeside. Dữ liệu Ocean Park 1 dùng lại được: `du-an/The-Senique/vin1/vin1.json` (viền tòa, nhà thấp tầng, phép đặt nền).

## The Senique: bố cục sa bàn, nền phối cảnh Vin 1 (22/12/2026)
- Thanh tầng bên TRÁI, thanh lọc căn hàng trên, thanh chọn tòa và thông tin tầng bên PHẢI (anh Hiếu vẽ mũi tên đổi chỗ).
- Lọc căn chạy trên đủ 2.152 căn (chưa cần bảng hàng): Tòa, Mã căn, Khoảng tầng, Loại căn, Diện tích, Hướng. loc-can.js v5 có thêm mục Tòa, Diện tích, bật bằng `them: ['toa', 'dt']`. Căn khớp tô xanh dương, căn khác giữ đủ thông số; thanh tầng hiện số căn khớp từng tầng.
- Nền và khối tòa dựng bằng `python3 tools/senique_vin1.py`: phép đặt `M` khớp hồ, kênh trên tổng mặt bằng với viền hồ dò trên ảnh Esri (mat-nuoc.js, mục senique), ranh lô B6-CT02 trùng ô đất 3 tòa. Viền tòa dò theo tổng mặt bằng; Lumière Orient Pearl lấy viền từ hinh-3d.json.
- **Masteri Lakeside ở mũi BẮC khu đô thị, cạnh The Pavilion** (ô ghi R1.10, R1.11, R1.12 trên tổng mặt bằng cũ), KHÔNG phải phía đông Lumière Orient Pearl (anh Hiếu báo sai 22/12/2026). Viền L1, L2, L3 lấy từ khung căn mặt bằng tầng Masteri-Lakeside/mat-bang.json.
- Tên trên tổng mặt bằng cũ đã đổi: R1.06 – R1.09 = The Pavilion P1 – P4; R2.xx và "The River" = The Metropolitan (The London LD, The Beverly BE, The Paris PR, The Zurich ZR).
- Khối tòa đúng số tầng công bố (khai trong `NET`, `MLS`; nguồn: market.vinhomes.vn, masterisehomes.com, các báo) × 3,3 m. Còn lệch giữa các nguồn: P1 31 hoặc 32, LD1 26 hoặc 29, H1 và H3 26 hoặc 27, các tòa The Paris 30 hoặc 37 (đang lấy 30, riêng PR6 38). Có số chủ đầu tư thì sửa ở đó.
- Mặt tiền thật (anh Hiếu yêu cầu 22/12/2026): `vin1/mt-<kiểu>.webp` cắt từ phối cảnh từng dự án, nắn phẳng, 40 px mỗi tầng, dựng bằng tools/senique_mat_tien.py; canh-3d.js (`matTien`) ghép đúng số tầng của tòa. Ba tòa Senique cũng ốp mặt tiền thật; khi lọc căn thì chuyển sang mặt đứng sáng để căn khớp nổi màu.

## Ô "Chọn theo khu vực" (anh Hiếu yêu cầu 22/12/2026)
- Trang chủ và trang Dự án lọc theo tỉnh, thành: Hà Nội, Hồ Chí Minh đứng đầu, sau đó các tỉnh theo vần ABC. `KHU_VUC` trong assets/projects.js tự lấy từ phần cuối của `area`, không khai tay; tỉnh cũ đã sáp nhập khai ở `SAP_NHAP`.

## Chốt chặn giá, diện tích sai (22/12/2026)
- Lỗi đã gặp: bảng hàng đại lý có nhiều bảng xếp chồng trong một tab, bảng dưới ghi "Mã căn mới" nên bị đọc theo cột của bảng trên: tiền VAT thành giá (VN77-03 ra 2,59 tỷ, đúng là 30,21 tỷ), mã căn thành diện tích.
- `tools/chot_gia.py` dùng chung cho các auto_sync nhà thấp tầng: nhận tiêu đề "Mã căn mới", diện tích là chữ thì bỏ số của dòng đó, thiếu diện tích thì mượn nguồn khác để soát đơn giá. Khoảng đơn giá hợp lệ nằm ở `sanity` từng tệp. Thà không hiện giá còn hơn hiện giá sai.
- Sửa cách đọc bảng hàng thì chạy thử trên nhánh nháp, so trước/sau từng căn, rồi mới đẩy lên main.
## Imperia Sky Park An Khánh: sa bàn 3D trên ảnh vệ tinh (anh Hiếu yêu cầu 21/12/2026)
- Màn đầu dùng bộ chung trang-cc.js + sa-ban-cc.js. `hinh-3d.json` dựng bằng `python3 tools/isp_hinh_3d.py`: khung căn từ mb/mb.json (mặt bằng tầng chủ đầu tư), tỉ lệ m/px tính từ DT thông thủy trong bảng hàng; ranh dự án = vùng OSM way 1503809106 (khớp khu đất trống trên ảnh Esri); tâm 4 tòa đặt theo tổng mặt bằng chủ đầu tư (khớp 2 góc khu đất với mép đường Đại lộ Thăng Long), Sky 1 xoay 90°. Vị trí minh họa, lệch vài mét.
- Chọn tầng: bản vẽ mb/tang/<khoá>-net.webp ốp lên sàn (`op`). Tên tầng theo mã căn (5A, 8A, 12A, 15A), mã căn `S1.05A01`. Tầng dưới tầng căn hộ đầu (`dau`: Sky 4, Elite 3) là khối đế.
- Tiện ích, nhà xe (anh Hiếu yêu cầu 22/12/2026): `nen-tien-ich.webp` (tổng mặt bằng chủ đầu tư đã xoá biển tên tòa) trải lên nền trong ranh và lên mái khối nhà xe nổi 7 tầng ở giữa dự án (bể bơi, vườn trên mái; `H.nen`, `H.khoi` kiểu `xe`, cao tầng 3,0 m minh họa). Sky 5, Sky Elite 2 chưa mở bán: khối kính (`H.khoi` kiểu `kinh`, 31 và 40 tầng minh họa theo tòa cùng loại). sa-ban-cc.js đọc `H.nen`, `H.khoi` cho mọi dự án. Trước đây: Phần dưới trang (bảng hàng, thẻ căn, phiếu tính giá) giữ nguyên; nút "Chi tiết căn, phiếu tính giá" trên thẻ 3D gọi `window.moCanISP`.

## Trang riêng từng căn /can/ (22/12/2026, học Vinhomes Market và Rever)
- `tools/trang_can.py` (tools/seo.py tự gọi, máy chủ chạy 4 lần mỗi ngày) tạo `/can/<dự án>/<mã>/` cho căn có giá và diện tích. KHÔNG sửa tay thư mục can/. Dự án mới có quy-hang.json thì thêm một dòng vào `NGUON`; tên khác thư mục thì thêm vào `TC` trong assets/bo-cuc.js.
- Quỹ hàng không cập nhật quá 45 ngày thì không tạo trang; căn hết hàng chuyển "Đã bán" + noindex, 30 ngày sau xoá. Tình trạng, giá mới nhất do assets/trang-can.js đọc trực tiếp quy-hang.json.
- Phiếu tính giá: assets/tinh-gia.js (`CS`). Có CSBH mới thì sửa số và ngày ở đây, đối chiếu một căn với phiếu chủ đầu tư. Dự án chưa có chính sách đủ số thì chỉ hiện giá theo phương án trong bảng hàng, không tự đặt tỷ lệ.
- Form đặt lịch ghi vào Firestore `lich_hen` (luật trong firestore.rules, phải đăng trên Firebase Console). Khách hiện ở thẻ Tổng quan của CRM, chỉ quản trị thấy. Chưa đăng luật thì form báo chưa gửi được và mời nhắn Zalo.
- Sửa trang-can.css/js thì tăng `V` trong tools/trang_can.py; sửa tinh-gia.js thì tăng `?v=` trong trang-can.js.
- Thủy Tiên (22/12/2026): trang du-an/Ecopark-Hung-Yen/thuy-tien/ (vung-3d.js), 2 tòa TT1, TT2 dựng bằng tools/ecopark-3d/mk_thuytien.py + cfg_thuytien.py từ "MBT - Thuy Tien Sky Villas.pdf" (khung căn thuytien/tach.py, đặt tòa thuytien/dat.py khớp mái trên ảnh Esri). Tầng theo mặt cắt CĐT: 1 shop 7 m, 02, 03, 5A, 05, 06 3,35 m, 8A 4,1 m, PH (Sky Villas) 4,5 m; kiểu a = tầng 02, 5A, 06, kiểu b = 03, 05, 8A. Sơ đồ chỉ in MỘT diện tích/căn (không ghi tim tường hay thông thủy): hinh-3d dùng trường `d`, vung-3d.js hiện "Diện tích". Mã căn TT1-05-8A (5A, 8A là số căn trên sơ đồ). Mặt tiền cắt từ 211206-EcoThuyTien-View01-R2. Sky Villas (tầng PH) ốp từ ảnh can-ho/thuy-tien-05 (TT1), -06 (TT2) bằng thuytien/ph.py (khớp hộp bao khối nhà với ảnh kiểu a, khung căn tách theo màu; mk_thuytien.py tự gọi). Chưa ốp: shop tầng 1 (TMKĐ). du-lieu.json: 2 mục Thủy Tiên 1/2 dùng chung hinh-3d, hinh_toa.py lọc theo `CHI`.

## Sa bàn không được vẽ liên tục khi đứng yên (anh Hiếu yêu cầu 22/12/2026: "tránh trang web bị giật")
- Mọi vòng vẽ 3D phải qua `assets/nhip-ve.js` (`NhipVe(renderer, camera)`, cách gọi ghi ở đầu tệp) hoặc chỉ vẽ khi có thay đổi như sa-ban-cc.js. KHÔNG gọi `render` mỗi khung hình khi khách không thao tác. Sửa tệp thì tăng `?v=` ở mọi nơi nạp.
- Dung lượng (22/12/2026): web khoảng 1,2 GB, gần như mọi ảnh đều đang dùng (ô ảnh gọi theo tên ghép, đừng xoá vì "không thấy ai gọi"). Đổi jpg sang webp chỉ giảm khoảng 20% và mờ đi, không làm. Hướng giảm thật là chuyển ảnh sang kho riêng.

## Chỉ giữ căn trên bảng hàng còn cập nhật (anh Hiếu nhắc 22/12/2026: "cập nhật những căn mới, đừng để những căn cũ")
- Bảng hàng đại lý không sửa quá 2 tháng (`CU_NGAY` = 60 ở tools/nguon_cu.py; Hạ Long Xanh, Hải Vân Bay, Grand Coast là 30 ngày) thì bỏ cả đại lý: thêm `"bo": "lý do"` vào tools/nguon-<dự án>.json. File Google Sheets xuất ra KHÔNG mang ngày sửa nên script không tự biết: phải xem `modifiedTime` qua Google Drive, rà lại mỗi tháng. "Ngày cập nhật" in trong bảng thường là công thức =TODAY(), không tin.
- Căn chỉ có ở đại lý bị bỏ thì gỡ khỏi quỹ, KHÔNG ghi "đã bán" (`nguon_cu.BO`). Dự án không còn bảng hàng nào mới thì để quỹ rỗng, trang ghi "Hiện chưa có bảng hàng mới". Trang /can/ của căn đã gỡ ghi "Hết hàng".
- 22/12/2026 đã ngưng: Masteri Grand Avenue (bảng hàng từ 27/11/2025, biến `NGUNG`), Lumière Orient Pearl (từ 06/2026), Ocean Park 1 (Masteri Waterfront, từ 2024). Có bảng hàng mới thì nối lại.
- Hạ Long Xanh: tools/auto_sync_ha_long.py + nguon-ha-long.json (tab HLX), 30 phút/lần. Quỹ Salepro chép tay ngày 26/11 đã gỡ vì cũ, nhưng anh Hiếu yêu cầu (22/12/2026) VẪN PHẢI THEO SÁT quỹ hàng trên salepro.com: có số liệu mới (anh gửi file, ảnh, hoặc Salepro cấp cách lấy dữ liệu) là nhập ngay. Trang này tự đóng khi trình duyệt tự động mở, không tìm cách vượt qua. Căn chỉ có trong tab quỹ chung / lock chung thì để "check hàng".

## Cổ Loa: khối 3D các tòa cao tầng trong khu (anh Hiếu yêu cầu 22/12/2026: "hiện 3D các tòa chung cư và khách sạn cho khách nhìn tổng quan")
- Bộ dùng chung `du-an/Vinhomes-Global-Gate-Co-Loa/quanh/` (quanh.js `taoQuanh`, quanh.json, mt-*.webp), dựng bằng `python3 tools/co_loa_quanh.py` (thêm `--xem anh.png` để soi viền tòa trên bản đồ khu). Toạ độ mét trên bản đồ khu nen-co-loa. Đang dùng ở Lumière Essence Peak (nút "Các tòa 3D"); trang khác trong khu gọi `taoQuanh({ scene, r, can, ve: KHU.ve, nang, bo: ['ph'] })`, `bo` là dự án của chính trang đó.
- Viền tòa Lumière Prime Hills, Imperia Signature (The Continental, The Cosmopolitan), Masteri Grand Avenue lấy từ dữ liệu từng dự án, khớp hình tòa in trên bản đồ khu (lệch dưới 3 m). Mặt tiền cắt từ phối cảnh chủ đầu tư; Masteri Grand Avenue (23/12/2026) lấy từ KV The Sunrise trên masterisehomes.com/masteri-grand-avenue.
- Khách sạn 42 tầng (baodautu.vn), văn phòng 24 tầng (vec.global): chưa tìm được mặt bằng công bố. 23/12/2026 anh Hiếu bảo tìm trên web: khối 3 phiến lệch nhau, tầng sky lounge mái loe, mặt kính nan vàng dựng theo phối cảnh chủ đầu tư nhìn từ hồ và ảnh cận cảnh (đăng trên duanvinhomecoloa.com); văn phòng sát đường Trường Sa, khách sạn phía trong. Kích thước, vị trí trong lô là minh họa. Có tổng mặt bằng thì sửa phần `KS(...)` của tools/co_loa_quanh.py. Ảnh nguồn không lưu trong kho (biến `ANH`).
- Đổi quanh.js thì tăng `?v=` ở trang nạp; đổi quanh.json hay mt-*.webp thì tăng `V` trong quanh.js.
- Trang dùng sa-ban-cc.js (Masteri Grand Avenue, 23/12/2026): cùng các khối đó ở dạng `toan-khu-3d.json` (mét quanh tâm MGA, thêm 2 tòa Lumière Essence Peak) do `python3 tools/co_loa_toan_khu_3d.py` dựng từ quanh.json; chạy lại sau mỗi lần chạy co_loa_quanh.py. Trang truyền `canh: { url, bo: '<mã dự án>', goc: '/du-an/', khu: 'Cả khu Cổ Loa', the: true }`, `xa: 2`: nút "Cả khu Cổ Loa" (S3.khu()), bấm tòa khác hiện thẻ tên + nút "Mở sa bàn dự án này" (trang-cc `#canhThe`).
- 23/12/2026: quanh.json có thêm 2 tòa Lumière Essence Peak (`ep`, mặt tiền minh họa); trang Essence Peak gọi với `bo: ['ep']`. Lumière Prime Hills (canh-3d.js, `bo: ['ph']`, khu.js trả thêm `ve`) và Imperia Signature (canh-3d.js, `bo: ['conti','cosmo']`, phép đổi bản đồ khu -> cảnh là nghịch đảo phép đặt The Continental) cũng dựng khối các tòa khác; bấm khối hiện thẻ `#theQ` (tên, mô tả, nút mở sa bàn). Imperia: khối giả K.cao trong toa.json bị thay; tòa quanh nằm giữa camera và dự án tự ẩn (`cheQ`), nhìn từ căn thì hiện hết.
- Nền bản đồ khu trên sa bàn chung cư (anh Hiếu yêu cầu 23/12/2026 "ốp sa bàn vào mặt bằng Vin Cổ Loa như các dự án khác"): `du-an/Vinhomes-Global-Gate-Co-Loa/nen-khu-cc.js` (`nenKhu`) trải nen-co-loa-nho + mask + ô nét chi-tiet/ lên ảnh vệ tinh, đặt bằng GEO. sa-ban-cc.js nhận `them(ctx)` (lớp thêm, trả `{ ve() }` gọi trước mỗi lần vẽ; `S3.them()` lấy lại), trang-cc.js truyền `C.them`. MGA bật mặc định, nút `#nenBtn` đổi "Xem ảnh vệ tinh" / "Xem mặt bằng khu".
- Vị trí MGA đã đối chiếu (23/12/2026): khung tòa "Toà Sunset", "Toà Sunrise" trên OpenStreetMap và ảnh Google mới (2 tòa đã lên cao) trùng vị trí sa bàn (lệch 5 – 20 m), phía đông bắc Đường Trường Sa; khu công trường bên kia Trường Sa là Lumière Prime Hills. Ảnh Esri còn cũ, chỉ thấy hố móng.

## Chống sao chép, chống AI (anh Hiếu yêu cầu 23/12/2026)
- robots.txt chặn bot AI: danh sách `BOT_AI` trong tools/seo.py. KHÔNG chặn Googlebot, bingbot, coccocbot, facebookexternalhit, zalo.
- assets/chong-copy.js nạp ở mọi trang công khai (trang /can/ nạp qua trang-can.js): chặn bôi đen, copy, chuột phải; chạy trên tên miền lạ thì ghi `stats/{ngày}.src.web_la_<tên miền>` và chuyển về choduan.com. Báo cáo Telegram 22h có mục cảnh báo. Thêm tên miền của mình thì thêm vào `nha`.

## Cột chọn tầng luôn ở bên TRÁI sa bàn (anh Hiếu yêu cầu 23/12/2026)
- Mọi sa bàn chung cư: thanh tầng (cột số tầng, nút tòa) đặt sát mép trái, các khung khác bên trái (tên tầng, chú thích, thẻ căn) dời sang phải cột. Trang cũ dùng khối `<style id="tang-trai">` trước `</head>`; trang mới làm bên trái ngay từ đầu (trang-cc.js đã bên trái).
## Lumière Orient Pearl: khối mọi tòa cao tầng Ocean Park 1 (anh Hiếu yêu cầu 23/12/2026)
- Nút "Ocean Park 1" của sa bàn 3D thấy trọn 62 tòa chung cư khác (Zenpark, Pavilion, Masteri Lakeside, Masteri Waterfront, Sapphire 1, 2, London, Beverly, Paris, Zurich, The Senique), khối tối hơn, mặt tiền ảnh thật dùng chung du-an/The-Senique/vin1/mt-*.webp. Bấm tòa hiện thẻ `#theQ` (tên, số tầng, nút mở sa bàn nếu có trang).
- Dữ liệu `du-an/Lumiere-Orient-Pearl/quanh.json` dựng bằng `python3 tools/lop_quanh.py` từ vin1.json + The-Senique/toa.json; chạy lại sau mỗi lần chạy tools/senique_vin1.py, tăng `?v=` của quanh.json trong sa-ban.js.
- Thanh "Cắt đến tầng" / "Xem tầng" kiểu ngang dưới đáy (Imperia Holiday, Maison Privée, Gamuda) cũng đã dựng thành cột dọc bên trái; không đặt thanh tầng ở dưới đáy sa bàn.
