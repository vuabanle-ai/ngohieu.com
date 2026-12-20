// Sa bàn Capital Square Đà Nẵng: bảng tầng 6 tòa (C1, C4, C6, C7, S3, S4), tổng mặt bằng, mặt bằng tầng của chủ đầu tư.
// Dãy căn, loại căn, diện tích: chép đúng mặt bằng điển hình chủ đầu tư (C1 theo tờ giới thiệu, chỉ có DT thông thủy).
// Trạng thái, giá: quy-hang.json (bảng hàng tạm tòa S3, 19/12/2026). Mã căn: TÒA-TẦNG-CĂN, ví dụ S3-06-01.
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ty = v => v ? (v / 1e9).toLocaleString('vi-VN', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' tỷ' : '';
const m2 = v => v == null ? 'Sơ đồ không ghi' : Number(v).toLocaleString('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' m²';
const TRACK = (t, d) => window.__track && window.__track(t, d);
const TEN_TT = { con: 'Còn hàng', check: 'Check admin', ban: 'Đã bán', ngoai: 'Chưa có giá trong bảng hàng' };
const LOAI = { '1PN': '1 ngủ', '2PN': '2 ngủ', '2PN+1': '2 ngủ + 1', '3PN': '3 ngủ' };
const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i).padStart(2, '0'));

// [căn, loại, DT thông thủy, DT tim tường]
const cA = [['01','2PN+1',77.69,84.55],['02','2PN',64.76,71.09],['03','2PN',64.87,70.99],['03A','1PN',45.21,48.91],['05','2PN',66.50,71.43],['06','2PN',66.62,72.57],['06A','2PN',61.95,68.22],['08','1PN',45.16,49.18],['09','1PN',45.28,49.07],['10','2PN',63.52,69.41],['11','2PN',64.58,70.53],['12','2PN+1',77.84,84.63]];
const cB = cA.filter(u => u[0] !== '03A').map(u => u[0] === '05' ? ['05','2PN',74.07,80.41] : u[0] === '06' ? ['06','3PN',104.28,112.58] : u);
const c1A = [['01','2PN+1',78.45],['02','2PN',65.82],['03','2PN',65.82],['03A','1PN',46.12],['05','2PN',72.26],['06','1PN',47.43],['06A','1PN',45.01],['08','2PN',66.15],['09','2PN',65.93],['10','2PN+1',78.39]];
const c1B = c1A.filter(u => u[0] !== '03A').map(u => u[0] === '05' ? ['05','3PN',119.71] : u);
const s3 = [['01','3PN',101.25,109.36],['02','2PN',73.58,78.49],['03','2PN',73.58,78.45],['03A','2PN',73.58,78.45],['05','2PN',73.55,78.45],['06','3PN',101.35,108.36],['06A','3PN',100.45,108.24],['08','3PN',101.29,109.43],['09','2PN',73.35,78.19],['10','1PN',47.26,51.55],['11','1PN',47.27,51.42],['12','2PN',74.47,79.28],['12A','3PN',101.29,109.45]];
const s4 = [['01','3PN',91.29,98.64],['02','3PN',101.24,108.39],['03','2PN',72.27,77.15],['03A','2PN',72.58,77.45],['05','2PN',72.59,77.45],['06','2PN',72.25,77.15],['06A','3PN',101.25,108.39],['08','3PN',91.40,98.64],['09','3PN',101.62,109.86],['10','2PN',73.12,78.12],['11','2PN',72.00,77.22],['12','1PN',47.17,51.56],['12A','1PN',46.33,50.44],['12B','2PN',74.31,79.29],['15','3PN',101.00,109.19]];
const cF = [...rng(5, 10).map(f => [f, cA]), ...['11', '12', ...rng(14, 27)].map(f => [f, cB])];

const TOA = [
 { id: 'S3', ten: 'Broadway Place', khu: 'Square District', pos: [57.6, 54.1], tang: [...rng(5, 12).map(f => [f, s3]), ['12A', s3.filter(u => u[0] !== '12')], ...rng(14, 24).map(f => [f, s3])], mb: [['mb-s3.jpg', 'Mặt bằng điển hình tầng 12A (trên) và tầng 5 – 12, 14 – 24 (dưới)']] },
 { id: 'S4', ten: 'Hudson Place', khu: 'Square District', pos: [58.1, 65.2], tang: [...rng(5, 12).map(f => [f, s4]), ['12A', s4.filter(u => u[0] !== '12B')], ...rng(14, 24).map(f => [f, s4])], mb: [['mb-s4-a.jpg', 'Mặt bằng điển hình tầng 5 – 12, 14 – 24'], ['mb-s4-b.jpg', 'Mặt bằng tầng 12A']] },
 { id: 'C1', ten: 'Times Place', khu: 'Capital State', pos: [42.8, 32.8], tang: [...rng(5, 9).map(f => [f, c1A]), ...['10', '11', '12', ...rng(14, 25)].map(f => [f, c1B])], mb: [] },
 { id: 'C4', ten: 'Queens Place', khu: 'Capital State', pos: [55.3, 26], tang: cF, mb: [['mb-c4.jpg', 'Mặt bằng điển hình tầng 11 – 12, 14 – 27 (trên) và tầng 5 – 10 (dưới)']] },
 { id: 'C6', ten: 'Kings Place', khu: 'Capital State', pos: [61, 40.8], tang: cF, mb: [['mb-c6.jpg', 'Mặt bằng điển hình tầng 11 – 12, 14 – 27 (trên) và tầng 5 – 10 (dưới)']] },
 { id: 'C7', ten: 'Victory Place', khu: 'Capital State', pos: [71.2, 37.2], tang: cF, mb: [['mb-c7-a.jpg', 'Mặt bằng điển hình tầng 5 – 10'], ['mb-c7-b.jpg', 'Mặt bằng điển hình tầng 11 – 12, 14 – 27']] }
];
const KHAC = [['C5', 65.8, 22.6], ['C2', 31.1, 31.3], ['C3', 34.8, 43.9], ['S1', 34.5, 54.5], ['S2', 34.7, 65.2], ['S5', 74.7, 52.6], ['S6', 77.6, 62.6], ['S7', 81.5, 72.1]];

let Q = { available: {}, check: {}, sold: {} }, CAN = {}, toa = 'S3', che = '3d', tap = null, chon = null, LC = null;
// ---- sa bàn 3D trên ảnh vệ tinh (canh-3d.js): chọn tòa, chọn tầng, mặt bằng tầng ----
let S3D = null, dang3d = false, tang3d = null;
const TIM = id => TOA.find(x => x.id === id);
const mbTang = (t, f) => t.id === 'S4' ? t.mb[f === '12A' ? 1 : 0] : t.id === 'C7' ? t.mb[parseInt(f) <= 10 ? 0 : 1] : t.mb[0];
function mau3d() {
  if (!S3D) return; const m = {};
  for (const t of TOA) { const o = m[t.id] = {};
    for (const [f] of t.tang) { const ds = Object.values(CAN).filter(k => k.t === t && k.tang === f);
      o[f] = tap ? (ds.some(k => tap.has(k.ma)) ? 'loc' : 'mo') : ds.some(k => k.st === 'con') ? 'con' : ds.some(k => k.st === 'check') ? 'check' : ds.length && ds.every(k => k.st === 'ban') ? 'ban' : '' } }
  S3D.mau(m);
}
function nav3d() {
  const t = TIM(toa), nav = $('tangNav'); if (che !== '3d' || !t) { nav.hidden = true; return }
  $('tangTen').textContent = t.id; nav.hidden = false;
  $('tangDs').innerHTML = [...t.tang].reverse().map(([f]) => { const n = Object.values(CAN).filter(k => k.t === t && k.tang === f && (k.st === 'con' || k.st === 'check') && (!tap || tap.has(k.ma))).length;
    return `<button type="button" data-tang="${f}" aria-pressed="${tang3d === f}">${f.replace(/^0/, '')}${n ? `<i>${n}</i>` : ''}</button>` }).join('');
  const b = $('tangDs').querySelector('[aria-pressed=true]'); if (b) b.scrollIntoView({ block: 'nearest' });
}
function mbt3d() {
  const t = TIM(toa), f = tang3d, p = $('mbt'); if (S3D) S3D.capNhat();
  if (che !== '3d' || !t || !f || (S3D && S3D.coOp(t.id, f))) { p.hidden = true; return }   // tầng có mặt bằng ốp lên tòa: xem và bấm căn ngay trên 3D, không mở bảng bên cạnh
  const ds = t.tang.find(x => x[0] === f)[1], mb = mbTang(t, f);
  $('mbtTen').textContent = `${t.id} ${t.ten} · Tầng ${f.replace(/^0/, '')}`;
  $('mbtCan').innerHTML = ds.map(u => { const k = CAN[`${t.id}-${f}-${u[0]}`];
    const cls = [k.st !== 'ngoai' ? k.st : '', chon === k.ma ? 'chon' : '', tap && !tap.has(k.ma) ? 'mo' : ''].join(' ').trim();
    return `<button type="button" class="${cls}" data-ma="${k.ma}" aria-label="Căn ${k.ma}, ${TEN_TT[k.st]}">${k.ma}<small>${k.gia ? ty(k.gia) : (LOAI[k.loai] || k.loai) + ' · ' + m2(k.dt)}</small></button>` }).join('');
  $('mbtHinh').innerHTML = mb ? `<a href="img/${mb[0]}" target="_blank" rel="noopener"><img src="img/${mb[0]}" alt="${esc(mb[1])} tòa ${t.id} ${t.ten}" draggable="false"></a><p>${esc(mb[1])} · bấm ảnh để phóng to</p>` : '<p>Tòa này chưa có ảnh mặt bằng tầng đủ nét của chủ đầu tư.</p>';
  p.hidden = false;
}
function chonTang(f) { tang3d = f; if (S3D) { if (f) S3D.tang(toa, f); else S3D.chon(toa) } nav3d(); mbt3d() }
function mo3d() {
  if (S3D || dang3d) return; dang3d = true;
  Promise.all([import('./canh-3d.js?v=3'), fetch('canh.json?v=3').then(r => r.json())]).then(([m, K]) => {
    const DS = Object.fromEntries(TOA.map(t => [t.id, { ten: t.ten, tang: t.tang.map(x => x[0]) }]));
    S3D = m.taoCanh($('v3d'), K, DS, {
      onToa: id => { if (!id) return; if (!TIM(id)) { $('loi3d').textContent = `Tòa ${id} chưa có tài liệu bán hàng.`; $('loi3d').hidden = false; clearTimeout(mo3d.t); mo3d.t = setTimeout(() => $('loi3d').hidden = true, 2500); return }
        toa = id; tang3d = null; S3D.chon(id); ve() },
      onTang: (id, f) => { toa = id; chonTang(f); ve() },
      onCan: ma => mo(ma, false),
      canTang: (id, f) => { const t = TIM(id); if (!t) return []; const x = t.tang.find(z => z[0] === f); return x ? x[1].map(u => { const k = CAN[`${id}-${f}-${u[0]}`];
        return { so: u[0], ma: k.ma, tt: k.st === 'ngoai' ? '' : k.st, on: chon === k.ma, mo: !!(tap && !tap.has(k.ma)), phu: k.gia ? ty(k.gia) : m2(k.dt) } }) : [] } });
    mau3d(); S3D.chay(che === '3d'); if (tang3d) S3D.tang(toa, tang3d); else if (toa && location.hash) S3D.chon(toa);
  }).catch(e => { console.error(e); $('sV').querySelector('[data-v="3d"]').hidden = true; if (che === '3d') { che = 'tm'; ve() } });   // máy không có WebGL: ẩn nút 3D, hiện tổng mặt bằng
}

function dung() {
  CAN = {};
  for (const t of TOA) for (const [f, ds] of t.tang) for (const [so, loai, dt, tim] of ds) {
    const ma = `${t.id}-${f}-${so}`, qa = Q.available[ma], qc = Q.check[ma], qs = Q.sold[ma];
    const st = qa ? 'con' : qc ? 'check' : qs ? 'ban' : 'ngoai', q = qa || qc || qs || {};
    CAN[ma] = { ma, t, tang: f, so, loai, dt, tim, st, gia: q.gia || null };
  }
}

// ---- bảng tầng ----
function veBt() {
  const t = TOA.find(x => x.id === toa), cot = [...new Set(t.tang.flatMap(x => x[1].map(u => u[0])))];
  const dau = t.tang[0][1], loaiCot = c => (dau.find(u => u[0] === c) || t.tang[t.tang.length - 1][1].find(u => u[0] === c) || [])[1] || '';
  let h = `<table class="bt"><thead><tr><th class="t">Tầng</th>${cot.map(c => `<th>${c}<small>${loaiCot(c)}</small></th>`).join('')}</tr></thead><tbody>`;
  for (const [f, ds] of [...t.tang].reverse()) {
    const co = new Set(ds.map(u => u[0]));
    h += `<tr><td class="t">${f.replace(/^0/, '')}</td>` + cot.map(c => { if (!co.has(c)) return '<td></td>'; const k = CAN[`${t.id}-${f}-${c}`];
      const cls = [k.st !== 'ngoai' ? k.st : '', chon === k.ma ? 'chon' : '', tap && !tap.has(k.ma) ? 'mo' : ''].join(' ').trim();
      return `<td><button type="button" class="${cls}" data-ma="${k.ma}" aria-label="Căn ${k.ma}, ${TEN_TT[k.st]}">${c}<small>${k.gia ? ty(k.gia).replace(' tỷ', '') : k.loai}</small></button></td>` }).join('') + '</tr>';
  }
  $('vBt').innerHTML = h + '</tbody></table>';
}
// ---- tổng mặt bằng ----
function veTm() {
  const tm = $('tm'); tm.querySelectorAll('.pin').forEach(x => x.remove());
  tm.insertAdjacentHTML('beforeend', TOA.map(t => `<button type="button" class="pin${t.id === toa ? ' on' : ''}" data-toa="${t.id}" style="left:${t.pos[0]}%;top:${t.pos[1]}%">${t.id} ${t.ten}</button>`).join('') +
    KHAC.map(o => `<span class="pin off" style="left:${o[1]}%;top:${o[2]}%">${o[0]}</span>`).join(''));
}
// ---- mặt bằng tầng chủ đầu tư ----
function veMb() {
  const t = TOA.find(x => x.id === toa);
  $('vMb').innerHTML = !t.mb.length ? `<p style="padding-top:40px">Tòa ${t.id} ${t.ten}: bộ tài liệu chưa có ảnh mặt bằng tầng đủ nét. Xem lưới căn ở chế độ Bảng tầng.</p>`
    : `<div class="${t.mb.length > 1 ? 'hai' : ''}" style="height:100%">${t.mb.map(([f, cap]) => `<figure style="margin:0;height:100%;display:flex;flex-direction:column;justify-content:center"><a href="img/${f}" target="_blank" rel="noopener"><img src="img/${f}" alt="${esc(cap)} tòa ${t.id} ${t.ten} Capital Square" draggable="false"></a><p>${esc(cap)} · bấm ảnh để phóng to</p></figure>`).join('')}</div>`;
}
function ve() {
  document.querySelectorAll('#sV button').forEach(b => b.classList.toggle('on', b.dataset.v === che));
  document.querySelectorAll('#sT button').forEach(b => b.classList.toggle('on', b.dataset.toa === toa));
  $('vBt').hidden = che !== 'bt'; $('vTm').hidden = che !== 'tm'; $('vMb').hidden = che !== 'mb'; $('v3d').hidden = che !== '3d'; $('cgiai').hidden = che !== 'bt' && che !== '3d';
  $('g3').classList.toggle('la3d', che === '3d'); if (S3D) S3D.chay(che === '3d');
  if (che === 'bt') veBt(); else if (che === 'tm') veTm(); else if (che === 'mb') veMb(); else { mo3d(); mau3d(); }
  nav3d(); mbt3d();
}

// ---- thẻ căn ----
function mo(ma, cuon) {
  const k = CAN[ma]; if (!k) return;
  const cung = che === '3d' && toa === k.t.id && tang3d === k.tang; chon = ma; if (che === '3d') { toa = k.t.id; tang3d = k.tang; if (S3D && !cung) S3D.tang(toa, tang3d) } else if (toa !== k.t.id || che !== 'bt') { toa = k.t.id; che = 'bt' } ve();
  const b = $('vBt').querySelector(`[data-ma="${ma}"]`); if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const tag = $('cTag'); tag.className = 'tag ' + k.st; tag.textContent = TEN_TT[k.st];
  $('cMa').textContent = ma;
  $('cGia').innerHTML = k.gia ? `${ty(k.gia)}<small>Tổng giá thanh toán sớm 95%, đã gồm VAT và phí bảo trì</small>` : k.st === 'ban' ? '' : '<small>Chưa có giá trong bảng hàng, nhắn Zalo để được báo giá</small>';
  const dl = [['Tòa', `${k.t.id} ${k.t.ten} · ${k.t.khu}`], ['Tầng', k.tang.replace(/^0/, '')], ['Căn', k.so], ['Loại căn', LOAI[k.loai] || k.loai], ['DT thông thủy', m2(k.dt)]];
  if (k.tim) dl.push(['DT tim tường', m2(k.tim)]);
  $('cDl').innerHTML = dl.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('');
  $('cNote').textContent = k.t.id === 'S3' && k.gia ? 'Giá theo bảng hàng tạm ngày 19/12/2026: chiết khấu 18%, quà Early Bird 3% + 2% và chuyến du lịch 100 triệu. Giá chính thức theo phiếu tính giá tại thời điểm giao dịch.' : 'Diện tích theo mặt bằng điển hình của chủ đầu tư; thông số chính thức theo văn bản ký kết.';
  $('card').hidden = false; TRACK('xem_can', { ma }); if (cuon) $('card').scrollIntoView({ behavior: 'smooth' });
}
$('card').querySelector('.x').onclick = () => { $('card').hidden = true; chon = null; ve() };

// ---- danh sách quỹ căn ----
function veDs() {
  const ds = Object.values(CAN).filter(k => k.st === 'con' || k.st === 'check').sort((a, b) => a.gia - b.gia);
  $('ds').innerHTML = ds.length ? ds.map(k => `<button type="button" data-ma="${k.ma}"><b>${k.ma}</b><span>${LOAI[k.loai] || k.loai}<small>${m2(k.dt)} · ${TEN_TT[k.st]}</small></span><span class="g">${ty(k.gia)}</span></button>`).join('') : '<p class="note">Chưa có căn trong bảng hàng.</p>';
}

// ---- sự kiện ----
$('sT').innerHTML = TOA.map(t => `<button type="button" data-toa="${t.id}">${t.id}</button>`).join('');
document.addEventListener('click', e => {
  const v = e.target.closest('#sV button'); if (v) { che = v.dataset.v; return ve() }
  const t = e.target.closest('[data-toa]'); if (t) { toa = t.dataset.toa; tang3d = null; if (t.classList.contains('pin')) che = 'bt'; if (che === '3d' && S3D) S3D.chon(toa); return ve() }
  const tg = e.target.closest('#tangDs [data-tang]'); if (tg) return chonTang(tg.dataset.tang === tang3d ? null : tg.dataset.tang);
  if (e.target.closest('#mbtX')) return chonTang(null);
  const c = e.target.closest('#vBt [data-ma], #mbtCan [data-ma]'); if (c) return mo(c.dataset.ma);
  const d = e.target.closest('#ds [data-ma]'); if (d) { mo(d.dataset.ma); scrollTo({ top: 0, behavior: 'smooth' }) }
});
$('srch').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('q').value.trim().toUpperCase().replace(/[\s._]+/g, '-').replace(/^([CS]\d)-?(\d{1,2}[AB]?)-?(\d{2}[AB]?)$/, (_, a, b, c) => `${a}-${b.padStart(b.length > 2 ? 3 : 2, '0')}-${c}`);
  if (CAN[v]) { $('qm').textContent = ''; mo(v); scrollTo({ top: 0, behavior: 'smooth' }) } else $('qm').textContent = `Không thấy căn ${v}. Nhập theo dạng tòa-tầng-căn, ví dụ S3-15-06.`;
});

fetch('quy-hang.json?v=' + Date.now()).then(r => r.ok ? r.json() : null).catch(() => null).then(d => {
  if (d) Q = { available: d.available || {}, check: d.check || {}, sold: d.sold || {} };
  dung(); ve(); veDs();
  if (window.LocCan) LC = LocCan.tao({ khung: '#g3', can: () => LocCan.tuQuy(Q, ma => { const k = CAN[ma]; return k ? { loai: k.loai, tang: k.tang, dt: k.dt } : {} }),
    chon: ma => mo(ma), loc: s => { tap = s; if (s && s.size) { const m = [...s][0]; if (CAN[m] && CAN[m].t.id !== toa) { toa = CAN[m].t.id; tang3d = null; if (che === '3d' && S3D) S3D.chon(toa) } if (che !== '3d') che = 'bt' } ve() } });
  const h = decodeURIComponent(location.hash.slice(1)).toUpperCase(); if (CAN[h]) mo(h); else if (TOA.some(t => t.id === h)) { toa = h; ve() }
  else { const m = h.match(/^([CS]\d)-(\d{1,2}A?)$/); if (m && TIM(m[1])) { toa = m[1]; const f = m[2].padStart(m[2].length > 2 ? 3 : 2, '0'); if (TIM(toa).tang.some(x => x[0] === f)) chonTang(f); ve() } }
});
dung(); ve();
})();
