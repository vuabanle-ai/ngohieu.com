# ngohieu.com – ghi chú cho Claude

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
