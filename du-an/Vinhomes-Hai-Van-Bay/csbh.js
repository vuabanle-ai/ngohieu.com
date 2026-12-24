// Tóm tắt chính sách bán hàng Vinhomes Hải Vân Bay theo từng phân khu (nút "Chính sách Bán hàng").
// Số liệu lấy từ cùng tham số CSBH của phiếu tính giá (ptg.js, bảng CSBH đại lý), đổi ở ptg.js là ảnh này tự đổi theo.
import { ZC } from './ptg.js?v=1795593815';
const pc = r => (r * 100).toLocaleString('vi-VN') + '%';
const vay = z => Object.entries(ZC[z].loan).map(([m, r]) => `${m}T +${pc(r)}`).join(' · ');
const tts = z => ZC[z].ckTTS ? `Chiết khấu ${pc(ZC[z].ckTTS)} giá trị đất & TM` : 'Chiết khấu 11%/năm trên số tiền trả trước hạn (theo bảng hàng)';
const SEC = [
  ['Áp dụng', Object.keys(ZC).map(z => [ZC[z].ten, 'CSBH từ ' + ZC[z].csbh])],
  ['Phương án 1 · Tiến độ chuẩn', [
    ['Đợt 1 · ngày T', 'Đặt cọc, ký TTĐC: 200.000.000 đ/căn'],
    ['Đợt 2 · T+15 (D)', 'Ký HĐMB: 10% gồm VAT (trừ cọc) + 5% không VAT'],
    ['Đợt 3 → 6', 'D+15, D+60, D+120, D+180: mỗi đợt 15% gồm VAT'],
    ['Đợt 7 · bàn giao', '25% gồm VAT + VAT của 5%'],
    ['Đợt 8', '5% không VAT theo thông báo CĐT (trừ từ TTĐC)'],
    ['Tiền xây · KPBT', 'Tiền xây giãn theo tiêu chuẩn bàn giao; KPBT nộp khi bàn giao']]],
  ['Phương án 2 · Thanh toán sớm', [
    ['Tiến độ', 'Cọc 200 triệu → T+15: 10% + 5% → D+15: thanh toán đủ đất & TM'],
    ...Object.keys(ZC).map(z => [ZC[z].ten, tts(z)])]],
  ['Phương án 3 · Vay 70%', [
    ['Tiến độ', 'Cọc 200 triệu → T+15: 10% + 5% → D+14: 15% vốn tự có → D+15: ngân hàng giải ngân 70%'],
    ...Object.keys(ZC).map(z => [ZC[z].ten + ' · giá vay cộng', vay(z)])]]
];
function draw() {
  const W = 1080, pad = 56, F = (w, s) => `${w} ${s}px "Be Vietnam Pro",Arial,sans-serif`;
  const m = document.createElement('canvas').getContext('2d');
  const wrap = (t, w, f) => { m.font = f; const o = []; let l = ''; for (const x of t.split(' ')) { const tt = l ? l + ' ' + x : x; if (m.measureText(tt).width > w && l) { o.push(l); l = x } else l = tt } o.push(l); return o };
  const KX = pad, VX = pad + 330, VW = W - pad - VX;
  let H = 250; SEC.forEach(([, r]) => { H += 74; r.forEach(([, v]) => H += wrap(v, VW, F(600, 25)).length * 34 + 16) }); H += 100;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#e31b23'; g.fillRect(0, 0, W, 170);
  g.fillStyle = '#fff'; g.font = F(800, 40); g.fillText('TÓM TẮT CHÍNH SÁCH BÁN HÀNG', pad, 80);
  g.font = F(500, 26); g.fillText('Vinhomes Hải Vân Bay · Đảo Ngọc · Bạch Vân · Vịnh Mây', pad, 128);
  let y = 230;
  SEC.forEach(([h, rows]) => {
    g.fillStyle = '#24272b'; g.font = F(800, 30); g.fillText(h, pad, y); g.fillStyle = '#e31b23'; g.fillRect(pad, y + 14, 60, 4); y += 58;
    rows.forEach(([k, v]) => {
      g.fillStyle = '#666c73'; g.font = F(600, 24); wrap(k, VX - KX - 20, F(600, 24)).forEach((l, i) => g.fillText(l, KX, y + i * 30));
      const ls = wrap(v, VW, F(600, 25)); g.fillStyle = '#24272b'; g.font = F(600, 25); ls.forEach((l, i) => g.fillText(l, VX, y + i * 34));
      y += ls.length * 34 + 16; g.strokeStyle = '#e4e6e9'; g.beginPath(); g.moveTo(pad, y - 26); g.lineTo(W - pad, y - 26); g.stroke() });
    y += 16 });
  g.fillStyle = '#666c73'; g.font = F(500, 21);
  ['Tóm tắt tham khảo, chưa gồm VinClub, voucher và ưu đãi riêng từng đợt.', 'Số liệu chính thức theo CSBH, phiếu tính giá và HĐMB của Chủ đầu tư.'].forEach(t => { g.fillText(t, pad, y); y += 32 });
  return c;
}
const $ = id => document.getElementById(id), v = $('csbhView'), img = $('csbhImg');
$('bCsbh').onclick = () => { if (!img.src) img.src = draw().toDataURL('image/png'); v.hidden = false; window.__track && window.__track('xem_csbh', {}) };
v.onclick = e => { if (e.target === v || e.target.id === 'csbhX') v.hidden = true };
$('csbhDl').onclick = async e => {
  e.stopPropagation(); window.__track && window.__track('tai_csbh', {});
  const blob = await new Promise(r => draw().toBlob(r, 'image/png')), name = 'CSBH-Vinhomes-Hai-Van-Bay.png';
  try { const f = new File([blob], name, { type: 'image/png' }); if (navigator.maxTouchPoints > 1 && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Chính sách bán hàng Vinhomes Hải Vân Bay' }); return } }
  catch (err) { if (err && err.name === 'AbortError') return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500);
};
