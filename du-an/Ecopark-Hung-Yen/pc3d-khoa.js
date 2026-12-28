// Khóa cho phần Phối cảnh 3D (nền 3D chụp thật của Google, phát qua Cesium ion).
// Cách bật MIỄN PHÍ (không cần thẻ ngân hàng):
//  1. Vào https://ion.cesium.com/signup tạo tài khoản miễn phí.
//  2. Vào "My Assets" → "Add from Asset Depot" → thêm "Google Photorealistic 3D Tiles" (ID 2275207).
//  3. Vào "Access Tokens" → copy Default token.
//  4. Dán token vào dòng PC3D_ION dưới đây (giữ trong dấu nháy), đẩy lại web là hiện nút "Phối cảnh 3D".
// Nếu dùng khóa Google Maps (có bật thanh toán, Google cho hạn mức miễn phí hằng tháng) thì dán vào PC3D_GOOGLE,
// trang sẽ ưu tiên khóa Google.
window.PC3D_ION = '';
window.PC3D_GOOGLE = '';
