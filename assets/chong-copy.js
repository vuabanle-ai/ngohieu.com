// Chống sao chép nội dung choduan.com: chặn bôi đen, chuột phải, kéo ảnh, phím tắt copy / lưu / in / xem mã nguồn / DevTools.
// Ô nhập liệu (form đăng ký, đăng nhập) vẫn gõ, dán bình thường.
(() => {
  const isField = el => !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
  const block = e => { if (!isField(e.target)) { e.preventDefault(); return false; } };

  const css = document.createElement('style');
  css.textContent = 'html,body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    'input,textarea,select,[contenteditable="true"]{-webkit-user-select:text;user-select:text}' +
    'img{-webkit-user-drag:none;user-drag:none}' +
    '@media print{body{display:none!important}}';
  (document.head || document.documentElement).appendChild(css);

  ['contextmenu', 'selectstart', 'copy', 'cut', 'dragstart'].forEach(t => document.addEventListener(t, block, true));

  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (k === 'f12') return e.preventDefault();
    if (mod && e.shiftKey && ['i', 'j', 'c', 'k'].includes(k)) return e.preventDefault();   // DevTools
    if (mod && e.altKey && ['i', 'j', 'c', 'u'].includes(k)) return e.preventDefault();     // DevTools trên Mac
    if (mod && ['u', 's', 'p'].includes(k)) return e.preventDefault();                       // xem nguồn, lưu trang, in
    if (mod && ['c', 'x', 'a'].includes(k) && !isField(e.target)) return e.preventDefault(); // copy, cắt, chọn tất cả
  }, true);
})();

// Web nhái: mã này chạy trên tên miền lạ (cả trang bị chép sang nơi khác) thì ghi tên miền đó vào stats/{ngày}.src
// để báo cáo Telegram 22h cảnh báo, rồi đưa khách về choduan.com.
(() => {
  const h = location.hostname.toLowerCase();
  const nha = /(^|\.)(choduan\.com|ngohieu\.com)$|^vuabanle-ai\.github\.io$|^choduan-com\.translate\.goog$/;
  if (!/^https?:$/.test(location.protocol) || nha.test(h)) return;
  if (!h.includes('.') || /^[\d.]+$|^\[|\.(localhost|test|local)$/.test(h)) return;          // máy thử nội bộ
  if (/(^|\.)(web\.archive\.org|googleusercontent\.com|bing\.com|bingj\.com)$/.test(h)) return;  // bản lưu của máy tìm kiếm
  const ve = () => location.replace('https://choduan.com' + location.pathname + location.search);
  const D = 'projects/ngohieu-ed4c5/databases/(default)/documents';
  const ngay = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  const khoa = 'web_la_' + h.replace(/[^a-z0-9-]/g, '_').slice(0, 80);
  const het = setTimeout(ve, 2500);
  fetch('https://firestore.googleapis.com/v1/' + D + ':commit', {
    method: 'POST', keepalive: true, body: JSON.stringify({ writes: [{
      update: { name: D + '/stats/' + ngay, fields: {} }, updateMask: { fieldPaths: [] },
      updateTransforms: [{ fieldPath: 'src.`' + khoa + '`', increment: { integerValue: '1' } }]
    }] })
  }).catch(() => {}).then(() => { clearTimeout(het); ve(); });
})();

// Xem 5 phút thì mời đăng ký / đăng nhập (khung đóng được, không khoá trang): assets/cua-dang-ky.js (sửa tệp đó thì tăng ?v= ở đây).
(() => { const s = document.createElement('script'); s.src = '/assets/cua-dang-ky.js?v=3'; s.async = true; (document.head || document.documentElement).appendChild(s); })();
