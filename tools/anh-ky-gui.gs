// Nhận ảnh nhà từ form ngohieu.com/gui-ban-cho-thue/ và lưu vào Google Drive của Ngô Hiếu.
// Triển khai: script.google.com > Dự án mới > dán file này > Triển khai > Ứng dụng web
//   (Thực thi với tư cách: Tôi; Ai có quyền truy cập: Bất kỳ ai). Dán URL /exec vào ANH_UPLOAD trong firebase-config.js.
// Ảnh đã được trình duyệt thu về cạnh dài 2048px, JPEG (~0,4–0,8 MB) trước khi gửi.
// Thư mục: "ngohieu.com - Ảnh ký gửi" / yyyy-MM / <mã tin>/01.jpg, 02.jpg…

const GOC = 'ngohieu.com - Ảnh ký gửi';
const MAX_BYTES = 4 * 1024 * 1024;   // mỗi ảnh tối đa 4 MB (sau khi nén)
const MAX_MOI_TIN = 40;              // mỗi tin tối đa 40 ảnh
const MAX_MOI_GIO = 1000;            // chặn phá: cả web tối đa 1000 ảnh/giờ

function doGet() { return out_({ ok: true, dv: 'anh-ky-gui' }); }

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const tin = String(d.tin || '');
    if (!/^[A-Za-z0-9]{20}$/.test(tin)) return out_({ ok: false, loi: 'ma-tin' });
    const bytes = Utilities.base64Decode(String(d.b64 || ''));
    if (bytes.length < 2000 || bytes.length > MAX_BYTES || (bytes[0] & 255) !== 0xFF || (bytes[1] & 255) !== 0xD8)
      return out_({ ok: false, loi: 'anh' });

    const lock = LockService.getScriptLock();
    lock.waitLock(25000);
    let tm, so;
    try {
      const c = CacheService.getScriptCache();
      const kg = 'g' + Utilities.formatDate(new Date(), 'GMT+7', 'yyyyMMddHH');
      const nG = +(c.get(kg) || 0);
      if (nG >= MAX_MOI_GIO) return out_({ ok: false, loi: 'qua-tai' });
      const nT = +(c.get('t' + tin) || 0);
      if (nT >= MAX_MOI_TIN) return out_({ ok: false, loi: 'du-anh' });
      c.put(kg, String(nG + 1), 3700);
      c.put('t' + tin, String(nT + 1), 21600);
      so = nT + 1;
      const goc = thuMuc_(GOC, null);
      const thang = thuMuc_(Utilities.formatDate(new Date(), 'GMT+7', 'yyyy-MM'), goc);
      tm = thuMuc_(tin, thang);
    } finally { lock.releaseLock(); }

    const f = tm.createFile(Utilities.newBlob(bytes, 'image/jpeg', ('0' + so).slice(-2) + '.jpg'));
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    try { caiLich_(); } catch (_) {}
    return out_({ ok: true, id: f.getId() });
  } catch (err) {
    return out_({ ok: false, loi: String(err).slice(0, 200) });
  }
}

function thuMuc_(ten, cha) {
  const it = cha ? cha.getFoldersByName(ten) : DriveApp.getFoldersByName(ten);
  return it.hasNext() ? it.next() : (cha ? cha.createFolder(ten) : DriveApp.createFolder(ten));
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- Dọn ảnh: căn đã bán thì xoá ảnh (vào Thùng rác Drive, Google tự xoá hẳn sau 30 ngày) ----------
// Chờ 7 ngày kể từ lúc thấy căn chuyển "đã bán" mới xoá, phòng ai bấm nhầm "Báo đã bán".
const FS = 'https://firestore.googleapis.com/v1/projects/ngohieu-ed4c5/databases/(default)/documents:runQuery?key=AIzaSyDoNUk3G8_WT7LW-xkjq5GTgCvLpKH7gn4';
const CHO_XOA_NGAY = 7;

function donAnh() {
  const q = { structuredQuery: { from: [{ collectionId: 'hang_cho' }], where: { fieldFilter: { field: { fieldPath: 'ban' }, op: 'EQUAL', value: { booleanValue: true } } }, select: { fields: [{ fieldPath: 'anh' }] }, limit: 5000 } };
  const r = JSON.parse(UrlFetchApp.fetch(FS, { method: 'post', contentType: 'application/json', payload: JSON.stringify(q), muteHttpExceptions: true }).getContentText());
  const P = PropertiesService.getScriptProperties(), bay = Date.now();
  let xoa = 0;
  (r || []).forEach(x => {
    if (!x.document) return;
    const f = x.document.fields || {};
    if (!f.anh || !f.anh.arrayValue || !(f.anh.arrayValue.values || []).length) return;
    const tin = x.document.name.split('/').pop();
    if (!/^[A-Za-z0-9]{20}$/.test(tin)) return;
    const k = 'ban_' + tin, luc = +(P.getProperty(k) || 0);
    if (!luc) { P.setProperty(k, String(bay)); return; }
    if (luc < 0 || bay - luc < CHO_XOA_NGAY * 864e5) return;
    const it = DriveApp.searchFolders("title = '" + tin + "' and trashed = false");
    while (it.hasNext()) { it.next().setTrashed(true); xoa++; }
    P.setProperty(k, '-1');
  });
  return xoa;
}

function caiLich_() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'donAnh')) return;
  ScriptApp.newTrigger('donAnh').timeBased().everyDays(1).atHour(3).inTimezone('Asia/Ho_Chi_Minh').create();
}

// Chạy tay 1 lần trong trình sửa để cấp quyền và cài lịch dọn ảnh hằng ngày (3h sáng).
function capQuyen() { thuMuc_(GOC, null); caiLich_(); }
