// Trang từng căn /can/<dự án>/<mã>/ : tình trạng mới nhất, phiếu tính giá, tính vay, đặt lịch.
import '/assets/chong-copy.js?v=1';   // chặn sao chép như các trang khác
import { phieu, vay } from '/assets/tinh-gia.js?v=1';
const $ = id => document.getElementById(id), u = JSON.parse($('can').textContent), ZALO = 'https://zalo.me/0914669669';
const ty = n => (n / 1e9).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' tỷ', tr = n => (n / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const link = location.origin + location.pathname;

// ---- phiếu tính giá
const TEN = { co: 'Vốn tự có', vay: 'Vay ngân hàng', v70: 'Vay 70%, trả thêm vào giá', v80: 'Vay 80%, trả thêm vào giá', ls: 'Vay 70%, trả lãi cố định' };
let nhom = 'co';
function vePhieu() {
  const p = $('tt').classList.contains('ban') ? null : phieu(u); $('ptg').hidden = !p; if (!p) return;
  const ks = [...new Set(p.pa.map(x => x.nhom))]; if (!ks.includes(nhom)) nhom = ks[0];
  $('ptgT').innerHTML = ks.length > 1 ? ks.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === nhom}">${TEN[k]}</button>`).join('') : '';
  $('ptgB').innerHTML = `<table class="pa"><tbody>${p.pa.filter(x => x.nhom === nhom).map(x => `<tr><td>${esc(x.ten)}${x.chu ? `<small>${esc(x.chu)}</small>` : ''}</td><td>${ty(x.tong)}</td></tr>`).join('')}</tbody></table>`
    + `<p class="chu">${p.cs ? `Tạm tính theo chính sách bán hàng ${esc(p.cs.ten)} áp dụng từ ${p.cs.ngay}.${p.tach.XV ? ' Tiền xây ' + ty(p.tach.XV) + ' là số ước tính.' : ''} Đặt cọc ${tr(p.cs.coc)}. Chưa trừ ưu đãi thành viên, voucher.` : 'Giá từng phương án lấy theo bảng hàng.'} Số chính thức theo phiếu tính giá của chủ đầu tư.</p>`;
}
$('ptgT').onclick = e => { const b = e.target.closest('button'); if (b) { nhom = b.dataset.k; vePhieu() } };
vePhieu();

// ---- tính vay
$('vay').innerHTML = `<div class="f"><label>Giá mua (tỷ đồng)<input id="vG" inputmode="decimal" value="${(u.gia / 1e9).toFixed(2).replace('.', ',')}"></label>
<label>Tỷ lệ vay (%)<input id="vT" inputmode="decimal" value="70"></label><label>Thời hạn vay (năm)<input id="vN" inputmode="decimal" value="25"></label>
<label>Lãi suất giả định (%/năm)<input id="vL" inputmode="decimal" value="8"></label><label>Số tháng đầu chưa trả gốc<input id="vK" inputmode="numeric" value="0"></label></div><div class="kq" id="vR" aria-live="polite"></div>
<p class="chu">Lãi suất 8%/năm chỉ là số ví dụ. Anh chị thay bằng lãi suất ngân hàng đang báo để có kết quả sát thực tế.</p>`;
function tinhVay() {
  const s = id => parseFloat($(id).value.replace(/\s/g, '').replace(',', '.')), a = { gia: s('vG') * 1e9, tile: s('vT'), nam: s('vN'), ls: s('vL'), mien: s('vK') || 0 };
  if (!(a.gia > 0 && a.tile > 0 && a.tile <= 100 && a.nam > 0 && a.nam <= 50 && a.ls >= 0 && a.ls <= 40)) { $('vR').innerHTML = '<p class="loi">Kiểm tra lại các ô: tỷ lệ vay từ 1 đến 100%, thời hạn tối đa 50 năm.</p>'; return }
  const r = vay(a), o = (t, v, c) => `<div>${t}<b>${v}</b>${c || ''}</div>`;
  $('vR').innerHTML = o('Vốn tự có', ty(r.tuCo)) + o('Số tiền vay', ty(r.vay)) + (a.mien ? o('Trong thời gian chưa trả gốc', tr(r.laiAnHan), 'mỗi tháng, chỉ trả lãi') : '')
    + o('Trả theo dư nợ giảm dần', tr(r.giamDan.dau), `tháng đầu trả gốc, giảm dần. Tổng lãi ${ty(r.giamDan.lai)}`) + o('Trả đều hằng tháng', tr(r.deu.thang), `mỗi tháng. Tổng lãi ${ty(r.deu.lai)}`);
}
$('vay').addEventListener('input', tinhVay); tinhVay();

// ---- chép link
$('chep').onclick = async () => { const b = $('chep'), cu = b.textContent; try { await navigator.clipboard.writeText(link); b.textContent = 'Đã chép link' } catch (_) { prompt('Chép link này:', link) } setTimeout(() => { b.textContent = cu }, 2500) };

// ---- đặt lịch
const vn = d => new Date(Date.now() + 7 * 36e5 + d * 864e5).toISOString().slice(0, 10);
$('lich').innerHTML = `<form class="f" id="fL" novalidate><label>Họ tên<input name="ten" autocomplete="name" maxlength="80"></label><label>Số điện thoại<input name="sdt" type="tel" autocomplete="tel" maxlength="20"></label>
<label>Ngày xem<input name="ngay" type="date" min="${vn(0)}" max="${vn(60)}" value="${vn(1)}"></label><label>Khung giờ<select name="gio"><option>Sáng</option><option>Chiều</option><option>Tối</option><option>Chưa rõ, gọi tư vấn trước</option></select></label>
<label class="w">Ghi chú<textarea name="gc" maxlength="500"></textarea></label><label class="ck w"><input type="checkbox" name="dy"><span>Tôi đồng ý để Chợ Dự Án liên hệ tư vấn theo số điện thoại này. <a href="/chinh-sach-bao-mat/" target="_blank">Chính sách bảo mật</a></span></label>
<p class="loi w" id="lE" role="alert" hidden></p><div class="nut w" style="margin:0"><button class="btn red" type="submit">Gửi yêu cầu</button><a class="btn line" href="${ZALO}" target="_blank" rel="noopener">Nhắn Zalo</a></div></form>`;
let F, db;
async function gui(p) {
  if (!db) {
    const V = '10.12.2', g = x => import(`https://www.gstatic.com/firebasejs/${V}/firebase-${x}.js`), [{ FIREBASE }, A, Fs] = await Promise.all([import('/firebase-config.js?v=2'), g('app'), g('firestore-lite')]);
    F = Fs; db = F.getFirestore(A.initializeApp(FIREBASE, 'lich'));
  }
  await F.addDoc(F.collection(db, 'lich_hen'), { ...p, t: F.serverTimestamp() });
}
$('fL').onsubmit = async e => {
  e.preventDefault(); const f = e.target, v = k => f.elements[k].value.trim(), loi = (t, k) => { $('lE').textContent = t; $('lE').hidden = !t; if (k) f.elements[k].focus() };
  let so = v('sdt').replace(/[^\d+]/g, '').replace(/^\+?84(?=\d{9}$)/, '0'); loi('');
  if (v('ten').length < 2) return loi('Anh chị cho biết họ tên.', 'ten');
  if (!/^0\d{9}$/.test(so)) return loi('Số điện thoại chưa đúng, cần đủ 10 số.', 'sdt');
  if (!f.elements.dy.checked) return loi('Anh chị tích ô đồng ý để được liên hệ.', 'dy');
  const b = f.querySelector('[type=submit]'); b.disabled = true; b.textContent = 'Đang gửi…';
  const p = { ten: v('ten'), sdt: so, da: u.da, ma: u.ma, ngay: v('ngay'), gio: v('gio'), gc: v('gc'), link: location.pathname, tt: 'moi' };
  try {
    await Promise.race([gui(p), new Promise((_, x) => setTimeout(() => x({ code: 'cham' }), 15000))]);
    $('lich').innerHTML = `<p role="status"><b>Đã nhận yêu cầu xem căn ${esc(u.ma)}.</b> Chợ Dự Án sẽ liên hệ theo số ${esc(so)}. Cần gấp, anh chị nhắn Zalo.</p><a class="btn line" href="${ZALO}" target="_blank" rel="noopener">Nhắn Zalo</a>`;
    try { gtag('event', 'dat_lich', { can: u.ma, du_an: u.da }) } catch (_) { }
  } catch (_) {                      // chưa gửi được: soạn sẵn tin để khách dán vào Zalo, không báo thành công giả
    const tin = `Tôi muốn xem căn ${u.ma}, ${u.da}. Ngày ${p.ngay.split('-').reverse().join('/')}, ${p.gio}. ${p.ten}, ${so}. ${p.gc} ${link}`.replace(/\s+/g, ' ');
    let ok = false; try { await navigator.clipboard.writeText(tin); ok = true } catch (_) { }
    b.disabled = false; b.textContent = 'Gửi yêu cầu'; loi('Chưa gửi được qua web. ' + (ok ? 'Tin nhắn đã chép sẵn, anh chị bấm Nhắn Zalo rồi dán vào là xong.' : 'Anh chị bấm Nhắn Zalo để đặt lịch.'));
  }
};

// ---- tình trạng mới nhất từ quỹ hàng (trang tĩnh chỉ làm mới vài lần một ngày)
(async () => {
  try {
    const q = await (await fetch(u.quy + '?t=' + Math.floor(Date.now() / 3e5))).json(), c = u.k, a = q.price ? (q.available[c] && q.price[c] ? { gia: q.price[c].tot } : null) : q.available[c], k = q.check && q.check[c], x = a || (k && (typeof k === 'object' && !Array.isArray(k) ? k : {}));
    const dat = (t, l) => { $('tt').textContent = t; $('tt').className = 'nh ' + l };
    if (!x) dat('Đã bán hoặc không còn trên bảng hàng', 'ban'); else dat(a ? 'Còn hàng' : 'Cần kiểm tra lại', a ? 'con' : 'check');
    const g = x && x.gia;
    if (g && Math.abs(g - u.gia) > 1e6 && g / u.gia > .5 && g / u.gia < 2) {
      u.gia = g; $('gia').textContent = ty(g); $('dg').textContent = (g / u.dt / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu/m²' + (u.cc ? '' : ' đất');
      const b = {}; for (const m of ['tttd', 'tts', 'vay']) { const v = x[m] || (x.bg && x.bg[m]); if (v) b[m] = v } u.bg = b; $('vG').value = (g / 1e9).toFixed(2).replace('.', ','); tinhVay();
    }
    vePhieu();
    const m = String(q.updated || '').match(/(?:(\d\d:\d\d) )?(\d\d\/\d\d\/\d{4})/); if (m) $('cn').textContent = `Bảng hàng cập nhật ${m[1] ? m[1] + ' ' : ''}${m[2]}. Giá có thể thay đổi, nhắn Zalo để kiểm tra trước khi đặt cọc.`;
  } catch (_) { }
})();
