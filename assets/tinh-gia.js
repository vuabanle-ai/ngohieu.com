// Phiếu tính giá tạm tính và tính vay, dùng cho trang từng căn (/can/...). Không đụng DOM để thử được bằng node.
// Chính sách (CS): cg = Cần Giờ, CSBH 19/11/2026 (du-an/Vinhomes-Green-Paradise-Can-Gio/csbh); dn, bv, vm = Hải Vân Bay (ptg.js của dự án).
//   ck: chiết khấu thanh toán sớm 100% trong 30 ngày; v70, v80: phần trả thêm khi vay, được hỗ trợ lãi suất 0% (số tháng: tỷ lệ);
//   ls: phương án khách trả lãi suất cố định, giá giữ nguyên (số tháng: %/năm); xay: đơn giá xây trước VAT ước tính (đ/m² sàn).
// Tỷ lệ tính trên giá trị đất và thương mại (căn giãn tiến độ xây), hoặc toàn bộ giá trị nhà (căn xây luôn).
// Đã đối chiếu căn VN56-02 với phiếu của chủ đầu tư (22/12/2026): lệch dưới 0,2%.
export const CS = {
  cg: { ten: 'Vinhomes Cần Giờ', ngay: '19/11/2026', coc: 3e8, ck: .075, xay: 8.4e6, v70: { 18: .035, 24: .08, 30: .135, 36: .195 }, v80: { 18: .055, 24: .105, 30: .175, 36: .25 }, ls: { 18: 3, 24: 4.5, 30: 6, 36: 7.5, 48: 8.5, 60: 9 } },
  dn: { ten: 'Đảo Ngọc', ngay: '20/09/2026', coc: 2e8, xay: 8.7e6, v70: { 18: .035, 24: .08, 30: .135, 36: .195 } },
  bv: { ten: 'Bạch Vân', ngay: '21/07/2026', coc: 2e8, ck: .075, xay: 8.7e6, v70: { 18: .035, 24: .08, 30: .135, 36: .195 } },
  vm: { ten: 'Vịnh Mây', ngay: '12/09/2026', coc: 2e8, ck: .075, xay: 8.7e6, v70: { 24: .045, 30: .09, 36: .14, 60: .25 } },
};
const pt = r => (r * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%';

export function phieu(u) {           // -> {pa: [{nhom, ten, tong, chu}], tach, cs} hoặc null
  const c = CS[u.cs], bg = u.bg || {}, pa = [], G = u.gia, them = (nhom, ten, tong, chu) => pa.push({ nhom, ten, tong: Math.round(tong), chu });
  const giaBH = k => bg[k] && bg[k] > G * .6 && bg[k] < G * 1.4 ? bg[k] : 0;
  const tt = (u.tcbg || '').toLowerCase(), gian = /giãn/.test(tt), xong = /hoàn thiện|^thô|xây luôn/.test(tt) && !gian;
  if (!c || !u.dtxd || !(gian || xong)) {                    // chưa có chính sách đủ số: chỉ hiện giá theo phương án có trong bảng hàng
    if (!giaBH('tts') && !giaBH('tttd') && !giaBH('vay')) return null;
    them('co', 'Giá trên bảng hàng', G, '');
    if (giaBH('tttd')) them('co', 'Thanh toán theo tiến độ', bg.tttd, '');
    if (giaBH('tts')) them('co', 'Thanh toán sớm', bg.tts, 'Không vay ngân hàng');
    if (giaBH('vay')) them('vay', 'Vay ngân hàng, có hỗ trợ lãi suất', bg.vay, '');
    return { pa, tach: null, cs: null };
  }
  const KP = G / 1.099 * .005, XV = xong ? 0 : u.dtxd * c.xay * 1.1, L = G - KP - XV;
  them('co', 'Thanh toán theo tiến độ', G, 'Giá niêm yết gồm VAT và kinh phí bảo trì');
  if (giaBH('tts')) them('co', 'Thanh toán sớm', bg.tts, 'Theo bảng hàng, không vay ngân hàng');
  else if (c.ck) them('co', 'Thanh toán sớm 100% trong 30 ngày', G - c.ck * L, `Chiết khấu ${pt(c.ck)}, không vay ngân hàng`);
  for (const [k, v] of [['v70', 70], ['v80', 80]]) if (c[k] && (k === 'v70' || gian))
    for (const [m, r] of Object.entries(c[k])) them(k, `Vay ${v}%, lãi suất 0% trong ${m} tháng`, G + r * L, `Trả thêm ${pt(r)}, tự có khoảng ${Math.round((G + r * L - v / 100 * L * (1 + r)) / 1e7) / 100} tỷ`.replace('.', ','));
  for (const [m, r] of Object.entries(c.ls || {})) them('ls', `Vay 70%, trả lãi cố định ${String(r).replace('.', ',')}%/năm trong ${m} tháng`, G, 'Giá giữ nguyên');
  return { pa, tach: { L, XV, KP }, cs: c };
}

export function vay({ gia, tile, nam, ls, mien = 0 }) {   // mien: số tháng đầu chưa trả gốc
  const V = gia * tile / 100, n = Math.round(nam * 12), k = Math.min(Math.max(0, mien | 0), n - 1), i = ls / 1200, m = n - k;
  const goc = V / m, lai0 = V * i;
  const deu = i ? V * i / (1 - (1 + i) ** -m) : V / m;
  return { vay: V, tuCo: gia - V, laiAnHan: lai0, giamDan: { dau: goc + lai0, cuoi: goc + goc * i, lai: lai0 * k + lai0 * (m + 1) / 2 }, deu: { thang: deu, lai: lai0 * k + deu * m - V } };
}
