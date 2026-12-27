/**
 * CRM choduan.com/crm: báo khách mới qua Telegram, nhắc khi chưa gọi, đảo người khi quá giờ.
 * Google Apps Script, chạy mỗi phút bằng tài khoản Google sở hữu dự án Firebase (không cần khoá dịch vụ).
 *
 * Cài: script.google.com > dự án mới, dán tệp này và appsscript.json (cuối tệp);
 *      Cài đặt dự án > Thuộc tính tập lệnh: TELE_TOKEN = mã bot (bot RIÊNG cho CRM, không dùng bot quỹ hàng
 *      vì bot đó đang được đọc tin bằng tools/telegram.py); rồi chạy hàm caiDat một lần.
 * Tắt: chạy hàm tat. KHÔNG ghi mã bot, tên nhân sự, tên khách vào tệp này (kho công khai).
 *
 * Mỗi sáng 7h30: trợ lý AI tìm lại căn cho các việc "Giao việc cho AI" (quỹ đại lý crm/quy-can.json + tin chợ hang_cho),
 * rồi nhắn từng người đã nối Telegram danh sách việc trong ngày, việc quá hạn, căn mới trợ lý tìm được.
 * Trường trên crm_khach: cho (đợi gọi lần đầu), giaoLuc, bao (mã người đã báo), baoLuc (mốc tính giờ), nhac, luot (những người đã được giao).
 */
var DB = 'projects/ngohieu-ed4c5/databases/(default)/documents';
var API = 'https://firestore.googleapis.com/v1/';
var WEB = 'https://choduan.com/crm/';
var MAC_DINH = { p1: 15, p2: 30, g1: 8, g2: 21 };
var TOI_DA = 3; // qua 3 người vẫn chưa ai gọi thì về kho chung, báo quản trị

function caiDat() {
  tat();
  var b = tele('getMe', {}); if (!b) throw new Error('TELE_TOKEN chưa đúng');
  ghi([sua('crm_cai_dat/may', { bot: b.username, t: iso(new Date()) })]);
  ScriptApp.newTrigger('chay').timeBased().everyMinutes(1).create();
}
function tat() { ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); }); }

function chay() {
  var khoa = LockService.getScriptLock(); if (!khoa.tryLock(1000)) return;
  try {
    var now = new Date();
    noiTele();
    if (now.getMinutes() % 10 === 0) ghi([sua('crm_cai_dat/may', { t: iso(now) })]);
    xuLy(now);
    try { sang(now); } catch (e) { console.error('Báo sáng: ' + e.message); }
  } finally { khoa.releaseLock(); }
}

/** Ai bấm Start bằng link riêng trong CRM thì gắn Telegram với tài khoản của người đó. */
function noiTele() {
  var P = PropertiesService.getScriptProperties(), tu = Number(P.getProperty('OFFSET') || 0);
  var l = tele('getUpdates', { offset: tu, timeout: 0, allowed_updates: ['message'] }) || [];
  l.forEach(function (u) {
    P.setProperty('OFFSET', String(u.update_id + 1));
    var m = u.message; if (!m || m.chat.type !== 'private') return;
    var k = /^\/start ([0-9a-f]{24})$/.exec(m.text || ''), q = k && tim('crm_quyen', 'tm', k[1])[0];
    if (!q || q.khoa) return gui(m.chat.id, 'Bạn mở CRM và bấm nút "Nối Telegram" để nhận khách mới nhé.');
    ghi([sua(q._p, { tg: String(m.chat.id) })]);
    gui(m.chat.id, '✅ Đã nối Telegram với CRM. Có khách mới được chia, bot sẽ báo ngay tại đây.');
  });
}

function xuLy(now) {
  var ds = tim('crm_khach', 'cho', true); if (!ds.length) return;
  var S = MAC_DINH, s = doc('crm_cai_dat/chung') || {};
  S = { p1: s.p1 || S.p1, p2: s.p2 || S.p2, g1: s.g1 == null ? S.g1 : s.g1, g2: s.g2 || S.g2 };
  if (!trongGio(now, S)) return;
  var NV = {}, TG = {};
  tatCa('crm_nv').forEach(function (n) { NV[n._id] = n; });
  tatCa('crm_quyen').forEach(function (q) { if (q.tg && !q.khoa) TG[q.nv] = q.tg; });
  var ten = function (id) { return id && NV[id] ? NV[id].ten : 'Kho chung'; };
  var chu = function (t, tru) { if (TG.chu && tru !== 'chu') gui(TG.chu, t); };
  ds.sort(function (a, b) { return String(a.giaoLuc).localeCompare(String(b.giaoLuc)); }).forEach(function (c) {
    try { mot(c); } catch (e) { console.error('Khách ' + c._id + ': ' + e.message); }
  });

  function mot(c) {
    var moTa = '<b>' + h(c.name) + '</b>' + (c.project ? '\nDự án: ' + h(c.project) : '') + (c.source ? '\nNguồn: ' + h(c.source) : '');
    if (c.bao !== c.sales) { // mới giao, chưa báo
      ghi([sua(c._p, { bao: c.sales, baoLuc: iso(now), nhac: false }, c._t)]);
      var ok = TG[c.sales] && gui(TG[c.sales], '🔔 Khách mới của bạn\n' + moTa + '\n\nGọi trong ' + S.p1 + ' phút, quá ' + S.p2 + ' phút khách chuyển người khác. Gọi xong bấm "Đã gọi khách".', c._id);
      if (!ok) chu('⚠️ Chưa báo được Telegram cho ' + h(ten(c.sales)) + ' về khách ' + h(c.name) + '.', c.sales);
      return;
    }
    var m = phutLam(c.baoLuc || c.giaoLuc, now, S.g1, S.g2);
    if (m >= S.p2) return dao(c, moTa);
    if (m >= S.p1 && !c.nhac) {
      ghi([sua(c._p, { nhac: true }, c._t)]);
      if (TG[c.sales]) gui(TG[c.sales], '⏰ Khách này chưa được gọi, còn khoảng ' + Math.ceil(S.p2 - m) + ' phút là chuyển người khác\n' + moTa, c._id);
    }
  }

  function dao(c, moTa) {
    var luot = c.luot || [c.sales], cu = c.sales, t = iso(now);
    var ai = luot.length >= TOI_DA ? null : Object.keys(NV).map(function (k) { return NV[k]; }).filter(function (n) {
      return !n.khoa && TG[n._id] && luot.indexOf(n._id) < 0 && (n._id === 'chu' ? n.nhan === true : n.nhan !== false);
    }).sort(function (a, b) { return String(a.giaoCuoi || '').localeCompare(String(b.giaoCuoi || '')); })[0];
    var moi = ai ? ai._id : '', nhom = !ai ? '' : ai.vt === 'gd' ? moi : ai.nhom || moi;
    var x = { sales: moi, nhom: nhom, cho: !!ai, giaoLuc: t, bao: moi, baoLuc: t, nhac: false, luot: ai ? luot.concat(moi) : luot };
    x['log.' + 'm' + now.getTime().toString(36)] = { t: t, by: '', x: 'Quá ' + S.p2 + ' phút chưa gọi, ' + (ai ? 'chuyển từ ' + ten(cu) + ' sang ' + ai.ten : 'đưa về kho chung') };
    var w = [sua(c._p, x, c._t), sua('crm_sdt/' + c.phone, { sales: moi })];
    tim('crm_viec', 'cid', c._id).forEach(function (v) { if (!v.done) w.push(sua(v._p, { sales: moi, nhom: nhom })); });
    if (ai) { w.push(sua('crm_nv/' + moi, { giaoCuoi: t })); ai.giaoCuoi = t; }
    ghi(w); // tất cả cùng lúc; khách vừa được bấm "Đã gọi" thì cả lượt này bị huỷ
    if (TG[cu]) gui(TG[cu], '↪️ Khách ' + h(c.name) + ' đã chuyển đi vì quá ' + S.p2 + ' phút chưa gọi.');
    if (ai) gui(TG[moi], '🔔 Khách chuyển sang cho bạn\n' + moTa + '\n\nGọi trong ' + S.p1 + ' phút. Gọi xong bấm "Đã gọi khách".', c._id);
    chu(ai ? '↪️ Khách ' + h(c.name) + ': ' + h(ten(cu)) + ' chưa gọi, đã chuyển sang ' + h(ai.ten) + '.' : '🚨 Khách ' + h(c.name) + ' đã về kho chung, chưa ai gọi. Anh giao lại giúp.', moi);
  }
}

/* ---- báo việc buổi sáng ---- */
function sang(now) {
  var vn = new Date(+now + 252e5), ngay = vn.toISOString().slice(0, 10), P = PropertiesService.getScriptProperties();
  if (vn.getUTCHours() * 60 + vn.getUTCMinutes() < 450 || P.getProperty('SANG') === ngay) return;
  P.setProperty('SANG', ngay);
  var V = tim('crm_viec', 'done', false), NV = {}, TG = {};
  tatCa('crm_nv').forEach(function (n) { NV[n._id] = n; });
  tatCa('crm_quyen').forEach(function (q) { if (q.tg && !q.khoa) TG[q.nv] = q.tg; });
  var ai = V.filter(function (v) { return v.ai && v.ai.lap !== false; });
  if (ai.length) {
    var nguon = napNguon(), luc = iso(now);
    ai.forEach(function (v) { try { v.kq = chayAI(v.ai, nguon, v.kq, luc); ghi([sua(v._p, { kq: v.kq })]); } catch (e) { console.error('AI ' + v._id + ': ' + e.message); } });
  }
  var dong = function (v) { return '• ' + (v.time ? v.time + ' ' : '') + h(v.type) + ': ' + h(v.text) + (v.kh ? ' – ' + h(v.kh) : ''); };
  Object.keys(TG).forEach(function (id) {
    var l = V.filter(function (v) { return v.sales === id && !v.ai && v.due <= ngay; }).sort(function (a, b) { return (a.due + (a.time || '99')).localeCompare(b.due + (b.time || '99')); });
    var qh = l.filter(function (v) { return v.due < ngay; }), hn = l.filter(function (v) { return v.due === ngay; });
    var am = V.filter(function (v) { return v.sales === id && v.ai && v.kq && v.kq.moi && v.kq.moi.length; });
    var t = '☀️ <b>Việc hôm nay ' + ngay.split('-').reverse().join('/') + '</b>\n';
    t += hn.length ? hn.slice(0, 12).map(dong).join('\n') + (hn.length > 12 ? '\n… và ' + (hn.length - 12) + ' việc nữa' : '') : 'Hôm nay chưa có việc nào trong CRM.';
    if (qh.length) t += '\n\n⚠️ <b>Quá hạn ' + qh.length + ' việc</b>\n' + qh.slice(0, 6).map(dong).join('\n');
    if (am.length) t += '\n\n🤖 <b>Trợ lý tìm được căn mới</b>\n' + am.map(function (v) { return '• ' + v.kq.moi.length + ' căn' + (v.kh ? ' cho ' + h(v.kh) : '') + ': ' + h(v.text.replace(/^[^:]*: /, '')); }).join('\n');
    if (id === 'chu') {
      var ds = Object.keys(NV).filter(function (k) { return k !== 'chu' && !NV[k].khoa; }).map(function (k) {
        var n = V.filter(function (v) { return v.sales === k && !v.ai && v.due < ngay; }).length; return n ? '• ' + h(NV[k].ten) + ': ' + n + ' việc quá hạn' : '';
      }).filter(String);
      if (ds.length) t += '\n\n👥 <b>Cả đội</b>\n' + ds.join('\n');
    }
    if (!hn.length && !qh.length && !am.length && id !== 'chu') return;
    tele('sendMessage', { chat_id: TG[id], text: t, parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: 'Mở Việc hôm nay', url: WEB + '#viec' }]] } });
  });
}
function napNguon() {
  var q = JSON.parse(UrlFetchApp.fetch('https://choduan.com/crm/quy-can.json?t=' + Date.now(), { muteHttpExceptions: true }).getContentText() || '{"ds":[]}');
  var l = q.ds.map(function (x) { return { k: 'q:' + x[0] + ':' + x[1], src: 'quy', p: x[0], ma: x[1], loai: x[2], dt: x[3], gia: x[4], huong: x[5], gd: 'ban' }; });
  hoi({ from: [{ collectionId: 'hang_cho' }], orderBy: [{ field: { fieldPath: 't' }, direction: 'DESCENDING' }], limit: 800 }).forEach(function (o) {
    if (!o.ban) l.push({ k: 'c:' + o._id, src: 'cho', p: o.du_an || '', ma: o.ma || '', loai: [o.loai, o.pn].filter(Boolean).join(' '), dt: Number(o.dt) || 0, gia: Number(o.gia) || 0, huong: o.huong || '', gd: o.gd || 'ban' });
  });
  return l;
}
/* ---- trợ lý tìm căn: giống hệt khối cùng tên trong crm/index.html, sửa thì sửa cả hai ---- */
function fo(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')}
var LOAI_RX={'Căn hộ':/\dpn|\dbr|studio|duplex|penthouse|can ho|simplex|triplex|chung cu/,'Liền kề':/lien ke|nha pho|townhouse/,'Song lập':/song lap/,'Đơn lập':/don lap/,'Shophouse':/shop/,'Đất nền':/dat nen|^dat/};
function daGon(s){return fo(s).replace(/\b(vinhomes|vin|du an|khu do thi|kdt)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim()}
function khopCan(x,a){
 if(a.k==='chu'&&x.src==='quy')return false;
 if((a.gd||'ban')!==(x.gd||'ban'))return false;
 if(a.da){var p=daGon(x.p),q=daGon(a.da);if(!p||!q||!(p===q||(' '+p+' ').indexOf(' '+q+' ')>=0||(' '+q+' ').indexOf(' '+p+' ')>=0))return false}
 var l=fo(x.loai);
 if(a.loai&&LOAI_RX[a.loai]&&(!LOAI_RX[a.loai].test(l)||(a.loai==='Liền kề'&&/shop/.test(l))))return false;
 if(a.pn&&!(a.pn==='Studio'?/studio/:new RegExp(a.pn[0]+' ?(pn|br|n\\b|ngu)')).test(l))return false;
 var g=(x.gia||0)/1e9;if(a.bmin&&!(g>=a.bmin))return false;if(a.bmax&&!(g>0&&g<=a.bmax))return false;
 if(a.dmin&&!(x.dt>=a.dmin))return false;if(a.dmax&&!(x.dt>0&&x.dt<=a.dmax))return false;
 if(a.huong&&String(x.huong||'').split(/\s*[–,\/-]\s*/).map(fo).indexOf(fo(a.huong))<0)return false;
 return true}
function chayAI(a,nguon,kq,luc){kq=kq||{};var l=nguon.filter(function(x){return khopCan(x,a)}).sort(function(x,y){return(x.gia||9e15)-(y.gia||9e15)}),k=l.map(function(x){return x.k}),cu=kq.seen,mo=kq.moi||[];
 var moi=cu?k.filter(function(x){return cu.indexOf(x)<0||mo.indexOf(x)>=0}).slice(0,50):[],seen=k.slice(0,300);(cu||[]).forEach(function(x){if(seen.length<400&&seen.indexOf(x)<0)seen.push(x)});
 return{t:luc,n:l.length,seen:seen,moi:moi}}

/* ---- giờ làm việc (giờ Việt Nam), giống phutLam trong crm/index.html ---- */
function phutLam(a, b, g1, g2) {
  var s = 0, A = +new Date(a) + 252e5, B = +new Date(b) + 252e5;
  for (var d = Math.floor(A / 864e5); d <= Math.floor(B / 864e5); d++) {
    var x = Math.max(A, d * 864e5 + g1 * 36e5), y = Math.min(B, d * 864e5 + g2 * 36e5); if (y > x) s += y - x;
  }
  return s / 6e4;
}
function trongGio(n, S) { var g = ((+n + 252e5) % 864e5) / 36e5; return g >= S.g1 && g < S.g2; }

/* ---- Telegram ---- */
function tele(m, o) {
  var k = PropertiesService.getScriptProperties().getProperty('TELE_TOKEN'); if (!k) throw new Error('Thiếu TELE_TOKEN');
  var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + k + '/' + m, { method: 'post', contentType: 'application/json', payload: JSON.stringify(o), muteHttpExceptions: true });
  var j = JSON.parse(r.getContentText()); if (!j.ok) console.warn('Telegram ' + m + ': ' + j.description); return j.ok ? j.result : null;
}
function gui(id, t, kh) {
  var o = { chat_id: id, text: t, parse_mode: 'HTML' };
  if (kh) o.reply_markup = { inline_keyboard: [[{ text: 'Mở khách trong CRM', url: WEB + '#khach=' + kh }]] };
  return tele('sendMessage', o);
}
function h(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function iso(d) { return d.toISOString(); }

/* ---- Firestore ---- */
function goi(p, o) {
  var r = UrlFetchApp.fetch(API + p, { method: o ? 'post' : 'get', contentType: 'application/json', payload: o ? JSON.stringify(o) : undefined, muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': 'ngohieu-ed4c5' } });
  var c = r.getResponseCode(); if (c === 404 && !o) return null;
  if (c >= 300) throw new Error('Firestore ' + c + ' ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText());
}
function ra(v) {
  if ('mapValue' in v) return raO(v.mapValue.fields || {});
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(ra);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('nullValue' in v) return null;
  return v[Object.keys(v)[0]];
}
function raO(f) { var o = {}; Object.keys(f).forEach(function (k) { o[k] = ra(f[k]); }); return o; }
function vao(v) {
  if (v == null) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return v % 1 ? { doubleValue: v } : { integerValue: String(v) };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(vao) } };
  if (typeof v === 'object') return { mapValue: { fields: vaoO(v) } };
  return { stringValue: String(v) };
}
function vaoO(o) { var f = {}; Object.keys(o).forEach(function (k) { f[k] = vao(o[k]); }); return f; }
function banGhi(d) { var o = raO(d.fields || {}); o._p = d.name.split('/documents/')[1]; o._id = d.name.split('/').pop(); o._t = d.updateTime; return o; }
function doc(p) { var d = goi(DB + '/' + p); return d && banGhi(d); }
function hoi(q) { return goi(DB + ':runQuery', { structuredQuery: q }).filter(function (x) { return x.document; }).map(function (x) { return banGhi(x.document); }); }
function tatCa(c) { return hoi({ from: [{ collectionId: c }] }); }
function tim(c, k, v) { return hoi({ from: [{ collectionId: c }], where: { fieldFilter: { field: { fieldPath: k }, op: 'EQUAL', value: vao(v) } } }); }
/** Sửa vài trường; khoá dạng "log.abc" ghi vào trong log. t: chỉ ghi nếu bản ghi chưa đổi kể từ lúc đọc. */
function sua(p, o, t) {
  var x = {}; Object.keys(o).forEach(function (k) { var i = k.indexOf('.'); if (i < 0) x[k] = o[k]; else { x[k.slice(0, i)] = x[k.slice(0, i)] || {}; x[k.slice(0, i)][k.slice(i + 1)] = o[k]; } });
  var w = { update: { name: DB + '/' + p, fields: vaoO(x) }, updateMask: { fieldPaths: Object.keys(o) } };
  if (t) w.currentDocument = { updateTime: t }; return w;
}
function ghi(w) { return goi(DB + ':commit', { writes: w }); }

/* appsscript.json:
{ "timeZone": "Asia/Ho_Chi_Minh", "runtimeVersion": "V8", "exceptionLogging": "STACKDRIVER",
  "oauthScopes": ["https://www.googleapis.com/auth/datastore", "https://www.googleapis.com/auth/script.external_request", "https://www.googleapis.com/auth/script.scriptapp"] }
*/
