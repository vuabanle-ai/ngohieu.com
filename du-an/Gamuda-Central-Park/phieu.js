// Phiếu tính giá tạm tính Gamuda Central Park (anh Hiếu yêu cầu 30/12/2026: bấm căn phải ra phiếu tính giá, thông số căn).
// CK: chiết khấu trên giá chưa VAT; cách tính khớp mọi dòng bảng hàng có ghi sẵn giá theo phương án (nguồn 2, 5: 47 dòng x 5 phương án, lệch dưới 1.000 đ):
//   giá sau CK = P x (1 - CK); VAT = 10% x (giá sau CK - tiền SD đất); KPBT = 2% x giá sau CK. Có CSBH mới thì sửa PA ở đây và mục #csbh trong index.html.
(() => {
  const SDD = 8107028.4; // tiền sử dụng đất, đ/m² thông thủy: mọi dòng bảng hàng có ghi mục này đều ra đúng số này
  // mỗi đợt: [mốc, %, 'nh' = ngân hàng giải ngân]
  const HD = 'Ký HĐMB · dự kiến 01/2027', BG = 'Bàn giao · dự kiến Quý IV/2029', SO = 'Nhận sổ';
  const PA = [
    { k: 'chuan', ten: 'Chuẩn', ck: .05, bang: ['TT chuẩn'], dot: [[HD, 10], ...[3, 6, 9, 12, 15].map(t => [`Sau ${t} tháng`, 2]), ...[18, 21, 24, 27, 30, 33].map(t => [`Sau ${t} tháng`, 5]), [BG, 45], [SO, 5]] },
    { k: 'tt', ten: 'Thảnh thơi', ck: .03, bang: ['TT thảnh thơi'], dot: [[HD, 10], ['Sau 6 tháng', 3], ['Sau 12 tháng', 3], ['Sau 18 tháng', 5], ['Sau 24 tháng', 5], ['Sau 27 tháng', 12], ['Sau 30 tháng', 12], [BG, 45], [SO, 5]] },
    { k: 'nhanh', ten: 'Nhanh', ck: .13, bang: ['TT nhanh'], dot: null },
    { k: 'ls', ten: 'Hỗ trợ lãi suất', ck: .03, bang: ['Hỗ trợ lãi suất', 'TT HTLS'], dot: [[HD, 10], ['Sau 6 tháng', 10, 'nh'], ['Đợt tiếp theo, cách 3 tháng', 5, 'nh'], ['Đợt tiếp theo, cách 3 tháng', 5, 'nh'], ['Đợt tiếp theo, cách 3 tháng', 10, 'nh'], ['Đợt tiếp theo, cách 3 tháng', 5, 'nh'], ['Đợt tiếp theo', 5, 'nh'], [BG, 30, 'nh'], ['Bàn giao · khách trả', 15], [SO, 5]] },
    { k: 'db', ten: 'Đặc biệt', ck: .06, bang: ['Đặc biệt', 'TT đặc biệt'], dot: [[HD, 10], ['35 đợt hàng tháng, mỗi đợt 1%', 35], [BG, 50], [SO, 5]] }];
  const so = n => Math.round(n).toLocaleString('vi-VN') + ' đ', m2 = n => n.toLocaleString('vi-VN');
  const lay = (pt, ds) => { for (const [k, v] of Object.entries(pt || {})) if (ds.some(x => k.startsWith(x))) return v; return 0 };

  // o: một dòng bảng hàng { gia, dt, pt }
  function tinh(o, pa) {
    const L = lay(o.pt, ['Tiền SD đất']) || SDD * o.dt, P0 = lay(o.pt, ['Giá niêm yết', 'Tổng giá chưa']), P = P0 || (o.gia + .1 * L) / 1.1;
    const g = P * (1 - pa.ck), vat = .1 * (g - L), kp = .02 * g, coVat = g + vat, bang = lay(o.pt, pa.bang);
    return { P, uoc: !P0, giam: P * pa.ck, g, vat, coVat, kp, tong: bang || coVat + kp, theoBang: !!bang,
      dot: pa.dot && pa.dot.map(([moc, p, nh]) => ({ moc: moc === BG && !nh || moc.startsWith('Bàn giao · khách') ? moc + ' (+ KPBT)' : moc, p, nh, tien: coVat * p / 100 + (moc === BG && !nh || moc.startsWith('Bàn giao · khách') ? kp : 0) })) };
  }
  let chon = 'chuan', iO = 0, el, ds, ten, ghi = '';
  function ve() {
    const o = ds[iO], pa = PA.find(x => x.k === chon), r = tinh(o, pa), d = (a, b, c) => `<tr${c ? ` class="${c}"` : ''}><td>${a}</td><td>${b}</td></tr>`;
    el.innerHTML = `<div class="ptg-h">Phiếu tính giá <small>${ghi ? 'tham khảo' : ten} · ${m2(o.dt)} m²</small></div>${ghi ? `<p>${ghi}</p>` : ''}`
      + (ds.length > 1 ? `<div class="ptg-t">${ds.map((x, i) => `<button type="button" data-o="${i}"${i === iO ? ' class="on"' : ''}>Giá ${i + 1}: ${(x.gia / 1e9).toFixed(2).replace('.', ',')} tỷ</button>`).join('')}</div>` : '')
      + `<div class="ptg-t">${PA.map(x => `<button type="button" data-p="${x.k}"${x === pa ? ' class="on"' : ''}>${x.ten}</button>`).join('')}</div>`
      + `<table>${d('Giá chưa VAT', so(r.P))}${d(`Chiết khấu ${m2(pa.ck * 100)}%`, '− ' + so(r.giam))}${d('Giá sau chiết khấu, chưa VAT', so(r.g))}${d('VAT 10% (trừ tiền sử dụng đất)', so(r.vat))}${d('Giá gồm VAT', so(r.coVat))}${d('Kinh phí bảo trì 2%', so(r.kp))}${d('Tổng gồm VAT + KPBT', so(r.tong), 'tong')}</table>`
      + (r.dot ? `<div class="ptg-h ptg-h2">Các đợt thanh toán</div><table>${r.dot.map(x => d(`${x.moc} · <b>${x.p}%</b>${x.nh ? ' <i>ngân hàng</i>' : ''}`, so(x.tien))).join('')}</table>`
        : '<p>Tiến độ: ký HĐMB 30% · sau 2 tháng 12% · bàn giao 45% · nhận sổ 5%. Phần chênh so với 100% đã nằm trong chiết khấu; số tiền từng đợt theo phiếu của chủ đầu tư.</p>')
      + `<p>${r.theoBang ? 'Tổng tiền đúng theo bảng hàng.' : 'Tạm tính: chiết khấu lấy theo tỷ lệ của các căn đã có giá từng phương án trên bảng hàng.'}${r.uoc ? ' Bảng hàng chỉ ghi giá gồm VAT nên giá chưa VAT là tính ngược.' : ''} Số tiền từng đợt là tạm tính, số chính thức theo phiếu của chủ đầu tư.</p>`;
  }
  // khung, tên căn, các dòng bảng hàng có giá
  window.PhieuGCP = (khung, tenCan, dong, ghiChu) => {
    ghi = ghiChu || ''; el = khung; ten = tenCan; ds = dong.filter(o => o.gia && o.dt); iO = 0; el.hidden = !ds.length && !ghi;
    if (!ds.length) { el.innerHTML = ghi ? `<div class="ptg-h">Phiếu tính giá</div><p>${ghi}</p>` : ''; return }
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) chon = b.dataset.p; else iO = +b.dataset.o; ve() };
    ve();
  };
  window.PhieuGCP.tinh = tinh; window.PhieuGCP.PA = PA;
})();
