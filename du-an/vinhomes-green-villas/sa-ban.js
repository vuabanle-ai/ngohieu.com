import { lopVeTinh } from '/assets/mat-nuoc.js?v=17';
// Sa bàn Vinhomes Green Villas trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: 98 lô {m mã, k mẫu DL, s diện tích đất, h hướng mặt tiền (độ), g lô góc, p ranh lô [lat,lng]}
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"GV7-12":{"tt":"con|check|ban","gia":60000}}} – gia tính theo triệu. Chỉ đưa căn chuyển nhượng, KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(u); return r.json() });
const [D, Q] = await Promise.all([tai('du-lieu.json?v=1'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const so = (x, n = 1) => x.toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n }), so0 = x => x.toLocaleString('vi-VN');
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), QH = Q.can || {};
// Mẫu nhà: [tổng DT xây dựng, tầng 1, 2, 3, tum, phụ trợ] theo bản vẽ chủ đầu tư.
// DL-06: bản vẽ in tổng 311,0 (trùng DL-05) nhưng cộng các tầng là 416,0.
const MAU = { 1: [194.4, 58.8, 62.7, 57.2, 16.7, 14.6], 2: [230.3, 70.4, 73.2, 68.2, 18.5, 16.7], 3: [249.8, 76.2, 79.1, 73.3, 21.2, 16.7], 4: [271.2, 84.5, 85.3, 78.3, 23.1, 8.6], 5: [311, 96, 96.9, 90.1, 28, 11.3], 6: [416, 126.1, 132.2, 123.6, 34.1, 8.2], 7: [349.2, 107.2, 110.4, 102.5, 29.1, 13.1] };
const GHI = { 1: 'Tổng theo bản vẽ. Cộng từng tầng được 195,4 m².', 6: 'Tổng cộng từ các tầng. Bản vẽ gốc in 311,0 m², trùng số của mẫu DL-05.' };
const MAUSAC = { 1: '#ffffff', 2: '#3fa7ff', 3: '#b08cff', 4: '#ff9f43', 5: '#ff6fa8', 6: '#e31b23', 7: '#22d3ee' };
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const TANG = [['t1', 'Tầng 1'], ['t2', 'Tầng 2'], ['t3', 'Tầng 3'], ['tum', 'Tum']];
const DL = k => 'DL-0' + k, anh = (k, t) => `tk/dl0${k}-${t}.webp`;
const NHOM = [['Bắc – Đông Bắc', 22], ['Đông – Đông Nam', 112], ['Nam – Tây Nam', 202], ['Tây – Tây Bắc', 292]];
const nhomH = h => NHOM.findIndex(n => Math.abs(n[1] - h) < 12);
const moTaH = h => ['Bắc lệch Đông', 'Đông lệch Nam', 'Nam lệch Tây', 'Tây lệch Bắc'][Math.floor(h / 90)] + ' khoảng ' + h % 90 + '°';
const duong = m => { const d = m.split('-')[0].slice(2); return 'Green Villas' + (d ? ' ' + d : '') };
const gia = g => g >= 1000 ? so0(Math.round(g / 10) / 100) + ' tỷ' : so0(g) + ' tr';

// ---------- bản đồ
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 14, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
lopVeTinh(L, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('mb').style.zIndex = 350;
const MB = L.imageOverlay('mat-bang-ve-tinh.webp', D.khung, { pane: 'mb' });
let chon = null, xemMB = false; const loc = { k: null, h: null, s: null };
const DT = [['Dưới 250 m²', 0, 250], ['250 – 300 m²', 250, 300], ['300 – 350 m²', 300, 350], ['Trên 350 m²', 350, 1e9]];
const hop = c => (loc.k == null || c.k === loc.k) && (loc.h == null || nhomH(c.h) === loc.h) && (loc.s == null || c.s >= DT[loc.s][1] && c.s < DT[loc.s][2]);
const kieu = c => {
  const q = QH[c.m], t = q && TT[q.tt], on = hop(c), s = c === chon;
  return { color: s ? '#fff' : on ? '#fff' : '#cfd4d8', weight: s ? 4 : 1.2, opacity: on || s ? 1 : .35, fillColor: t ? t[1] : MAUSAC[c.k], fillOpacity: s ? .12 : !on ? .04 : t ? .6 : xemMB ? .12 : .3 };
};
for (const c of CAN) {
  const q = QH[c.m], ban = q && q.gia && q.tt !== 'ban';
  c.o = L.polygon(c.p, kieu(c)).addTo(map).on('click', () => mo(c.m));
  c.o.bindTooltip(ban ? `${esc(gia(q.gia))}<small>${so(c.s)} m²</small>` : `<span>${c.m}</span><small>${so(c.s)} m²</small><i>${so0(Math.round(c.s))}</i>`, { permanent: true, direction: 'center', className: 'ma' + (ban ? ' gia ' + (q.tt === 'check' ? 'check' : '') : '') });
}
const TI = L.layerGroup(D.tienIch.map(t => L.tooltip({ permanent: true, direction: 'center', className: 'ti', interactive: false }).setLatLng(t.p).setContent(esc(t.t)))).addTo(map);
const khungLo = L.latLngBounds(CAN.flatMap(c => c.p)), toan = () => map.fitBounds(khungLo, { padding: [14, 14] });
// chữ trên lô to theo mức phóng; toàn cảnh chỉ hiện số m²; phóng lên hiện mã căn kèm diện tích; quá nhỏ (điện thoại) thì ẩn
const chu = () => { const z = map.getZoom(), px = 11 * 2 ** (z - 19), e = $('#map'); e.style.setProperty('--cl', Math.min(px, 22) + 'px'); e.classList.toggle('z0', px < 3.8 || xemMB); e.classList.toggle('z1', px >= 3.8 && px < 7.6); e.classList.toggle('kt', z < 17.5); CAN.forEach(c => c.o.getTooltip().update()) };
map.on('zoomend', chu); toan(); chu();
new ResizeObserver(() => { map.invalidateSize() }).observe($('#khung'));
const ve = () => CAN.forEach(c => c.o.setStyle(kieu(c)));

const doiNen = v => { xemMB = v; $('#bm').classList.toggle('on', v); $('#bv').classList.toggle('on', !v); $('#mo').hidden = !v; v ? MB.addTo(map) : MB.remove(); ve(); chu() };
$('#bm').onclick = () => doiNen(true); $('#bv').onclick = () => doiNen(false);
$('#mo input').oninput = e => MB.setOpacity(e.target.value / 100);
$('#bt').onclick = e => { const on = map.hasLayer(TI); on ? TI.remove() : TI.addTo(map); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on) };
$('#br').onclick = toan;
const kh = $('#khung'); if (!kh.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kh.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to'; });

// ---------- thẻ căn
let tangThe = 't1';
const theBV = k => `<div class="tang">${TANG.map(([t, n]) => `<button type="button" data-tg="${t}" class="${t === tangThe ? 'on' : ''}">${n}</button>`).join('')}</div><button type="button" class="bv" data-z="${anh(k, tangThe)}" data-t="Mẫu ${DL(k)} · ${TANG.find(x => x[0] === tangThe)[1]}"><img src="${anh(k, tangThe)}" alt="Sơ đồ ${TANG.find(x => x[0] === tangThe)[1]} mẫu ${DL(k)}"></button>`;
function the() {
  const c = chon;
  if (!c) { $('#card').innerHTML = '<h3>Bấm vào một căn trên sa bàn</h3><p class="mut" style="margin:0">Xem mã căn, diện tích, hướng mặt tiền và sơ đồ từng tầng. Màu trên sa bàn là mẫu nhà.</p>'; return }
  const m = MAU[c.k], q = QH[c.m], t = q && TT[q.tt];
  $('#card').innerHTML = `<b class="m">${c.m}</b>${t ? `<span class="tt ${q.tt}">${t[0]}${q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : ''}</span>` : ''}
<dl><div><dt>Diện tích đất</dt><dd>${so(c.s)} m²</dd></div><div><dt>Tổng DT xây dựng</dt><dd>${so(m[0])} m²</dd></div>
<div><dt>Mẫu nhà</dt><dd>${DL(c.k)}${c.g ? ' · lô góc' : ''}</dd></div><div><dt>Đường trước nhà</dt><dd>${duong(c.m)}</dd></div>
<div style="grid-column:1/-1"><dt>Hướng mặt tiền (đo trên bản đồ)</dt><dd>${moTaH(c.h)}</dd></div>
<div><dt>Tầng 1</dt><dd>${so(m[1])} m²</dd></div><div><dt>Tầng 2</dt><dd>${so(m[2])} m²</dd></div><div><dt>Tầng 3</dt><dd>${so(m[3])} m²</dd></div><div><dt>Tum</dt><dd>${so(m[4])} m²</dd></div></dl>
${theBV(c.k)}<p style="margin:12px 0 0"><button type="button" class="nut" data-mau="${c.k}">Xem đủ 4 tầng mẫu ${DL(c.k)}</button></p>`;
}
function mo(ma, bay) {
  const c = THEO.get(ma); if (!c) return; chon = c; ve(); c.o.bringToFront(); the(); veBang();
  if (bay) { $('#sa-ban').scrollIntoView(); map.setView(c.o.getBounds().getCenter(), Math.max(map.getZoom(), 19.25)) }
  else if (innerWidth > 900) $('#panel').scrollTop = 0;
}
$('#card').onclick = e => { const b = e.target.closest('[data-tg]'); if (b) { tangThe = b.dataset.tg; the() } };

// ---------- lọc
const nut = (el, ds, khoa) => { el.innerHTML = ds.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = +b.dataset.v; loc[khoa] = loc[khoa] === v ? null : v; [...el.children].forEach(x => { const on = +x.dataset.v === loc[khoa]; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }); ve(); dem(); veBang() } };
nut($('#loai'), Object.keys(MAU).map(k => [`<i style="background:${MAUSAC[k]}"></i>${DL(k)}`, k]), 'k');
nut($('#huong'), NHOM.map((n, i) => [n[0], i]), 'h'); nut($('#dt'), DT.map((n, i) => [n[0], i]), 's');
const dem = () => { const n = CAN.filter(hop).length; $('#kq').textContent = n === CAN.length ? 'Đang hiện cả 98 căn.' : n ? `${n} căn hợp bộ lọc.` : 'Không có căn nào hợp bộ lọc. Bỏ bớt một điều kiện để xem thêm.' };

// ---------- bảng 98 căn
const COT = [['Mã căn', c => c.m, 0], ['Mẫu', c => c.k, 0], ['Đất (m²)', c => c.s, 1], ['Xây dựng (m²)', c => MAU[c.k][0], 1], ['Hướng', c => nhomH(c.h), 0]];
let cot = 0, chieu = 1; const tn = new Intl.Collator('vi', { numeric: true });
const xep = (a, b) => { const f = COT[cot][1], x = f(a), y = f(b); return (typeof x === 'string' ? tn.compare(x, y) : x - y) * chieu || tn.compare(a.m, b.m) };
function veBang() {
  const cu = $('#bang').scrollTop;
  $('#bang').innerHTML = `<table><thead><tr>${COT.map((x, i) => `<th class="${x[2] ? 'n' : ''}" aria-sort="${i === cot ? (chieu > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-c="${i}">${x[0]}${i === cot ? (chieu > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${CAN.filter(hop).sort(xep).map(c => `<tr${c === chon ? ' style="background:#fdecee"' : ''}><td><button type="button" data-m="${c.m}">${c.m}</button></td><td>${DL(c.k)}</td><td class="n">${so(c.s)}</td><td class="n">${so(MAU[c.k][0])}</td><td>${NHOM[nhomH(c.h)][0]}</td></tr>`).join('')}</tbody></table>`;
  $('#bang').scrollTop = cu;
}
$('#bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) return mo(b.dataset.m, 1); const i = +b.dataset.c; chieu = i === cot ? -chieu : 1; cot = i; veBang() };

// ---------- mẫu nhà
const demMau = k => CAN.filter(c => c.k === k).length; let mau = 4;
function veMau() {
  const m = MAU[mau], ds = CAN.filter(c => c.k === mau).sort((a, b) => tn.compare(a.m, b.m)), ss = ds.map(c => c.s), a = Math.min(...ss), b = Math.max(...ss);
  $('#mau').innerHTML = Object.keys(MAU).map(k => `<button type="button" data-k="${k}" class="${+k === mau ? 'on' : ''}" aria-pressed="${+k === mau}">${DL(k)}<small>${demMau(+k)} căn</small></button>`).join('');
  $('#chitiet').innerHTML = `<div class="so" style="margin-bottom:18px"><div><b>${so(m[0])} m²</b><span>tổng diện tích xây dựng</span></div><div><b>${a === b ? so(a) : so(a) + ' – ' + so(b)} m²</b><span>diện tích đất</span></div><div><b>${demMau(mau)} căn</b><span>trên toàn dự án</span></div><div><b>${so(m[5])} m²</b><span>diện tích phụ trợ</span></div></div>${GHI[mau] ? `<p class="mut">${GHI[mau]}</p>` : ''}
<div class="bon">${TANG.map(([t, n], i) => `<figure><figcaption>${n}<span>${so(m[i + 1])} m²</span></figcaption><button type="button" class="anh" data-z="${anh(mau, t)}" data-t="Mẫu ${DL(mau)} · ${n}"><img src="${anh(mau, t)}" alt="Sơ đồ ${n} mẫu ${DL(mau)}" loading="lazy"></button></figure>`).join('')}</div>
<h3 style="margin:22px 0 0">Các căn dùng mẫu ${DL(mau)}</h3><div class="dsm">${ds.map(c => `<button type="button" data-m="${c.m}">${c.m}</button>`).join('')}</div>`;
}
$('#mau').onclick = e => { const b = e.target.closest('button'); if (b) { mau = +b.dataset.k; veMau() } };

// ---------- chú thích mặt bằng
$('#ct24').innerHTML = ['Hồ cảnh quan', 'Bể bơi ngoài trời có mái che', 'Khu phụ trợ trong bể bơi', 'Điểm nhấn cảnh quan lối vào', 'Sân tập dưỡng sinh', 'Thảm cỏ tập dưỡng sinh', 'Vườn thiền', 'Vườn cờ', 'Thảm cỏ đa năng', 'Sân chơi trẻ em', 'Sân vận động liên hoàn', 'Sân tập gym ngoài trời, 20 máy', 'Khu BBQ', 'Vườn cảnh quan', 'Sân bóng chuyền hơi', 'Sân cầu lông', 'Sân tennis', 'Sân tập bóng bàn', 'Sân tập bóng rổ', 'Chòi nghỉ cảnh quan', 'Lối vào', 'Giàn hoa kết hợp ghế nghỉ chân', 'Đồi cỏ cảnh quan', 'Khu phụ trợ'].map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('');

// ---------- phóng to bản vẽ
const P = $('#phong'), pi = P.querySelector('img'); let rong = 0, tro = null;
const moAnh = (u, t, e) => { tro = e; P.querySelector('b').textContent = t; pi.alt = t; pi.onload = () => { const w = P.querySelector('.cu'); rong = Math.min(w.clientWidth, w.clientHeight * pi.naturalWidth / pi.naturalHeight); pi.style.width = rong + 'px' }; pi.removeAttribute('src'); pi.src = u; P.hidden = false; document.body.style.overflow = 'hidden'; P.querySelector('[data-d]').focus() };
addEventListener('xem-anh', e => moAnh(e.detail.src, e.detail.ten, e.detail.tu));
const dong = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { rong = Math.max(200, Math.min(5200, rong * b.dataset.k)); pi.style.width = rong + 'px' } else dong() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dong() });
document.addEventListener('click', e => {
  const z = e.target.closest('[data-z]'); if (z) return moAnh(z.dataset.z, z.dataset.t, z);
  const m = e.target.closest('[data-mau]'); if (m) { mau = +m.dataset.mau; veMau(); $('#mau-nha').scrollIntoView(); return }
  const c = e.target.closest('.dsm [data-m]'); if (c) mo(c.dataset.m, 1);
});

// ---------- tìm mã căn
const chuan = s => s.toUpperCase().replace(/[^A-Z0-9]/g, ''), MA = new Map(CAN.map(c => [chuan(c.m), c.m]));
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), v = chuan(q.value), r = MA.get(v) || MA.get('GV' + v); if (r) { q.setCustomValidity(''); q.blur(); mo(r, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng GV7-12 hoặc GV-25.'); q.reportValidity() } };
$('#q').oninput = e => e.target.setCustomValidity('');
the(); dem(); veBang(); veMau();
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => chon?.p || null);
