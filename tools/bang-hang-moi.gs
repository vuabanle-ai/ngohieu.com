/**
 * Báo link bảng hàng MỚI trong Google Sheets "CHECK ĐL HUONG" — chạy MIỄN PHÍ bằng Google Apps Script,
 * không tốn hạn mức Claude (anh Hiếu yêu cầu 02/01/2027). Thay cho việc Claude mở sheet mỗi giờ.
 *
 * Cài (một lần, khoảng 2 phút):
 *   1. Mở sheet CHECK ĐL HUONG > Tiện ích mở rộng > Apps Script.
 *   2. Xoá hết chữ trong Code.gs, dán toàn bộ tệp này vào, bấm Lưu.
 *   3. Chọn hàm caiDat ở thanh trên, bấm Chạy, cấp quyền khi Google hỏi.
 *      Lần chạy đầu chỉ ghi nhớ các link đang có, không báo.
 * Từ đó mỗi giờ (6h – 23h) script tự xem sheet; có link bảng hàng mới thì gửi email cho chủ sheet
 * (và Telegram nếu khai TELE_TOKEN, TELE_CHAT trong Cài đặt dự án > Thuộc tính tập lệnh).
 * Tắt: chạy hàm tat.
 * KHÔNG ghi mã bot, số điện thoại, tên đại lý vào tệp này (kho công khai).
 */
var BO_TAB = /^(tổng hợp|huong dan|hướng dẫn)$/i;   // tab không phải bảng hàng (nếu có)

function caiDat() {
  tat();
  var ds = quet(); PropertiesService.getScriptProperties().setProperty('DA_THAY', JSON.stringify(Object.keys(ds)));
  ScriptApp.newTrigger('chay').timeBased().everyHours(1).create();
  Logger.log('Đã ghi nhớ ' + Object.keys(ds).length + ' link. Từ giờ có link mới sẽ báo.');
}
function tat() { ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); }); }

/** Mọi link Google Sheets / Drive trong các tab đang hiện: { id: 'Tab | dòng n' } */
function quet() {
  var ra = {}, re = /\/d\/(?:e\/)?([\w-]{25,})/g;
  SpreadsheetApp.getActive().getSheets().forEach(function (sh) {
    if (sh.isSheetHidden() || BO_TAB.test(sh.getName())) return;
    var r = sh.getDataRange(), v = r.getDisplayValues(), f = r.getFormulas(), rt = r.getRichTextValues();
    for (var i = 0; i < v.length; i++) for (var j = 0; j < v[i].length; j++) {
      var chu = v[i][j] + ' ' + f[i][j], t = rt[i][j];
      if (t) t.getRuns().forEach(function (x) { var u = x.getLinkUrl(); if (u) chu += ' ' + u; });
      var m; re.lastIndex = 0;
      while ((m = re.exec(chu))) if (!ra[m[1]]) ra[m[1]] = sh.getName() + ' | dòng ' + (i + 1);
    }
  });
  return ra;
}

function chay() {
  var gio = Number(Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'H'));
  if (gio < 6) return;
  var P = PropertiesService.getScriptProperties(), cu = {};
  JSON.parse(P.getProperty('DA_THAY') || '[]').forEach(function (k) { cu[k] = 1; });
  var ds = quet(), moi = Object.keys(ds).filter(function (k) { return !cu[k]; });
  if (!moi.length) return;
  var dong = moi.map(function (k) { return '• ' + ds[k] + ': https://docs.google.com/spreadsheets/d/' + k; });
  var tin = 'Có ' + moi.length + ' link bảng hàng mới trong CHECK ĐL HUONG:\n' + dong.join('\n') +
    '\n\nNhắn Claude "nối bảng hàng mới" để đưa lên choduan.com.';
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Bảng hàng mới: ' + moi.length + ' link', tin);
  var tk = P.getProperty('TELE_TOKEN'), chat = P.getProperty('TELE_CHAT');
  if (tk && chat) UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/sendMessage',
    { method: 'post', payload: { chat_id: chat, text: tin, disable_web_page_preview: 'true' }, muteHttpExceptions: true });
  moi.forEach(function (k) { cu[k] = 1; });
  P.setProperty('DA_THAY', JSON.stringify(Object.keys(cu)));
}
