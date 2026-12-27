// Sa bàn Vinhomes Dragon Bay Hạ Long trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: 376 lô {m mã, k mẫu nhà, h hướng mặt tiền (độ), g lô góc, v nhìn ra (1 vịnh, 2 công viên, 3 quảng trường), k2 mẫu ghi khác ở bản mặt bằng kia, p ranh lô [lat,lng]}
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"HG01-05":{"tt":"con|check|ban","gia":15000,"dt":96}}} – gia tính theo triệu, dt là diện tích đất theo sổ. KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(u); return r.json() });
const [D, Q] = await Promise.all([tai('du-lieu.json?v=1'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const so = (x, n = 1) => x.toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n }), so0 = x => x.toLocaleString('vi-VN');
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), QH = Q.can || {};
// Mẫu nhà: [tổng DT sàn, tầng 1, 2, 3, 4] theo bản vẽ điển hình của chủ đầu tư. Mẫu không có trong bảng: chưa có bản vẽ.
const MAU = { '1A': [311.1, 69, 85.1, 75.8, 81.2], '1B': [299.5, 69.3, 85.1, 74.5, 70.6], '1C': [316.1, 70.1, 86.4, 77, 82.6], '1D': [303, 69.3, 86.4, 75.7, 71.6], '3A': [379.6, 72.9, 106.8, 92.5, 107.4], '3B': [378.9, 72.9, 107.9, 92, 106.1], '3C': [378.7, 72.6, 110.5, 93, 102.6], '3D': [335.6, 66.9, 99.4, 81, 88.3], '4A': [446.4, 86.5, 129.2, 107.3, 123.4], '4B': [445.8, 86.5, 128.7, 107.8, 122.8] };
const MT = [['Mặt tiền 6 m', '6 m', ['1A', '1B', '1C', '1D', '2A', '2B']], ['9 – 10 m', '9 – 10 m', ['3D', '5B', '6C']], ['15 – 21,3 m', '15 – 21,3 m', ['3A', '3B', '3C', '3E', '4A', '4B', '5A']]];
const nhomMT = k => MT.findIndex(x => x[2].includes(k));
const KHU = { PG: ['Phú Gia', '#3fae74'], HG: ['Hoàng Gia', '#2f7fe0'], MG: ['Mỹ Gia', '#f0876a'] }, khu = c => c.m.slice(0, 2);
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const HUONG = ['Đông Bắc', 'Đông Nam', 'Tây Nam', 'Tây Bắc'], nhomH = c => Math.floor(c.h / 90);
const NHIN = [, 'Đường bao biển và vịnh Hạ Long', 'Công viên trung tâm', 'Quảng trường Châu Âu'];
const anh = k => `tk/${k.toLowerCase()}.webp`, gia = g => g >= 1000 ? so0(Math.round(g / 10) / 100) + ' tỷ' : so0(g) + ' tr';

// ---------- bản đồ (ảnh vệ tinh khu này chỉ có tới mức 18)
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 13, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('mb').style.zIndex = 350;
let MB = null, dam = 1; // lớp mặt bằng vẽ nét, chỉ nạp khi bấm nút Mặt bằng
const hienMB = async () => { MB ??= await (await import('./mat-bang.js?v=2')).default(map, { pane: 'mb', bounds: D.khung, minZoom: 13, maxZoom: 21, keepBuffer: 1 }); MB.setOpacity(dam); xemMB ? MB.addTo(map) : MB.remove() };
let chon = null, xemMB = false; const loc = { u: null, t: null, h: null, v: null };
const hop = c => (loc.u == null || khu(c) === loc.u) && (loc.t == null || nhomMT(c.k) === loc.t) && (loc.h == null || nhomH(c) === loc.h) && (loc.v == null || c.v === loc.v);
const kieu = c => {
  const q = QH[c.m], t = q && TT[q.tt], on = hop(c), s = c === chon;
  if (xemMB) return { color: '#e41b23', weight: s ? 4 : 0, opacity: s ? 1 : 0, fillColor: !on ? '#fff' : t ? t[1] : '#fff', fillOpacity: s ? .05 : !on ? .78 : t ? .6 : .01 };
  return { color: '#fff', weight: s ? 4 : 1, opacity: on || s ? 1 : .3, fillColor: t ? t[1] : KHU[khu(c)][1], fillOpacity: s ? .1 : !on ? .04 : t ? .65 : .34 };
};
// góc xoay chữ theo chiều sâu lô để mã căn nằm gọn trong lô 6 x 15 m
const xoay = h => { let a = h - 90; while (a > 90) a -= 180; while (a < -90) a += 180; return a };
for (const c of CAN) {
  const q = QH[c.m], ban = q && q.gia && q.tt !== 'ban', r = `style="transform:rotate(${xoay(c.h)}deg)"`;
  c.o = L.polygon(c.p, kieu(c)).addTo(map).on('click', () => mo(c.m));
  c.o.bindTooltip(ban ? `<b>${esc(gia(q.gia))}</b>` : `<b class="n1" ${r}>${c.m.slice(5)}</b><b class="n2" ${r}>${c.m}</b>`, { permanent: true, direction: 'center', className: 'ma' + (ban ? ' gia ' + (q.tt === 'check' ? 'check' : '') : '') });
}
const CLUB = L.polygon(D.club, { color: '#fff', weight: 1.5, fillColor: '#3b4045', fillOpacity: .35, interactive: false }).addTo(map);
const nhan = (x, cl) => L.tooltip({ permanent: true, direction: 'center', className: cl, interactive: false }).setLatLng(x.p).setContent(esc(x.t));
D.day.forEach(x => nhan(x, 'day').addTo(map));
const TI = L.layerGroup(D.tienIch.map(x => nhan(x, 'ti'))).addTo(map);
const khungLo = L.latLngBounds(CAN.flatMap(c => c.p)), toan = () => map.fitBounds(khungLo, { padding: [14, 14] });
const chu = () => { const z = map.getZoom(), px = 9.5 * 2 ** (z - 19), e = $('#map'); e.style.setProperty('--cl', (px >= 9 ? Math.min(px, 19) : Math.max(px * 1.5, 4.5)) + 'px'); e.classList.toggle('z0', z < 18 || xemMB); e.classList.toggle('z2', px >= 9); e.classList.toggle('gan', z >= 18); e.classList.toggle('mb', xemMB); e.classList.toggle('kt', z < 17.4); CAN.forEach(c => c.o.getTooltip().update()) };
map.on('zoomend', chu); toan(); chu();
new ResizeObserver(() => { map.invalidateSize() }).observe($('#khung'));
const ve = () => CAN.forEach(c => c.o.setStyle(kieu(c)));

const doiNen = v => { xemMB = v; $('#bm').classList.toggle('on', v); $('#bv').classList.toggle('on', !v); $('#mo').hidden = !v; CLUB.setStyle({ opacity: v ? 0 : 1, fillOpacity: v ? 0 : .35 }); hienMB(); ve(); chu() };
$('#bm').onclick = () => doiNen(true); $('#bv').onclick = () => doiNen(false);
$('#mo input').oninput = e => { dam = e.target.value / 100; MB?.setOpacity(dam) };
$('#bt').onclick = e => { const on = map.hasLayer(TI); on ? TI.remove() : TI.addTo(map); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on) };
$('#br').onclick = toan;
const kh = $('#khung'); if (!kh.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kh.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to'; });

// ---------- thẻ căn
function the() {
  const c = chon;
  if (!c) { $('#card').innerHTML = '<h3>Bấm vào một căn trên sa bàn</h3><p class="mut" style="margin:0">Xem mã căn, mẫu nhà, mặt tiền, diện tích sàn, hướng và bản vẽ các tầng. Màu trên sa bàn là phân khu.</p>'; return }
  const m = MAU[c.k], q = QH[c.m], t = q && TT[q.tt], o = (a, b, r) => `<div${r ? ' style="grid-column:1/-1"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`;
  $('#card').innerHTML = `<b class="m">${c.m}</b>${t ? `<span class="tt ${q.tt}">${t[0]}${q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : ''}</span>` : ''}
<dl>${o('Phân khu', `${KHU[khu(c)][0]}, dãy ${c.m.slice(0, 4)}`)}${o('Mẫu nhà', c.k + (c.g ? ' · lô góc' : ''))}
${o('Mặt tiền', MT[nhomMT(c.k)][1])}${o('Diện tích đất', q?.dt ? so0(q.dt) + ' m²' : c.k[0] === '1' ? 'Lô mẫu 6 × 15 m' : 'Theo sổ từng căn')}
${o('Hướng mặt tiền (đo trên bản đồ)', `${HUONG[nhomH(c)]}, khoảng ${c.h}°`, 1)}${c.v ? o('Mặt tiền nhìn ra', NHIN[c.v], 1) : ''}
${m ? o('Tổng diện tích sàn', so(m[0]) + ' m²', 1) + [1, 2, 3, 4].map(i => o('Sàn tầng ' + i, so(m[i]) + ' m²')).join('') : ''}</dl>
${c.k2 ? `<p class="mut">Hai bản mặt bằng ghi khác nhau ở căn này: ${c.k} và ${c.k2}.</p>` : ''}${m ? `<button type="button" class="bv" style="border-top:1px solid var(--line)" data-z="${anh(c.k)}" data-t="Bản vẽ điển hình mẫu ${c.k}"><img src="${anh(c.k)}" alt="Bản vẽ 4 tầng mẫu ${c.k}"></button><p style="margin:12px 0 0"><button type="button" class="nut" data-mau="${c.k}">Xem mẫu ${c.k} cỡ lớn</button></p>` : `<p class="mut" style="margin:0">Mẫu ${c.k} chưa có bản vẽ và diện tích sàn.</p>`}`;
}
function mo(ma, bay) {
  const c = THEO.get(ma); if (!c) return; chon = c; ve(); c.o.bringToFront(); the(); veBang();
  if (bay) { $('#sa-ban').scrollIntoView(); map.setView(c.o.getBounds().getCenter(), Math.max(map.getZoom(), 19.5)) }
  else if (innerWidth > 900) $('#panel').scrollTop = 0;
}

// ---------- lọc
const nut = (el, ds, khoa) => { el.innerHTML = ds.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = ds.find(x => String(x[1]) === b.dataset.v)[1]; loc[khoa] = loc[khoa] === v ? null : v; [...el.children].forEach(x => { const on = x.dataset.v === String(loc[khoa]); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }); ve(); dem(); veBang() } };
nut($('#lkhu'), Object.entries(KHU).map(([k, x]) => [`<i style="background:${x[1]}"></i>${x[0]}`, k]), 'u');
nut($('#lmt'), MT.map((x, i) => [x[0], i]), 't'); nut($('#lhuong'), HUONG.map((n, i) => [n, i]), 'h');
nut($('#lnhin'), [['Nhìn ra vịnh', 1], ['Nhìn công viên', 2], ['Nhìn quảng trường', 3]], 'v');
const dem = () => { const n = CAN.filter(hop).length; $('#kq').textContent = n === CAN.length ? `Đang hiện cả ${n} căn.` : n ? `${n} căn hợp bộ lọc.` : 'Không có căn nào hợp bộ lọc. Bỏ bớt một điều kiện để xem thêm.' };

// ---------- bảng
const COT = [['Mã căn', c => c.m, 0], ['Khu', c => KHU[khu(c)][0], 0], ['Mẫu', c => c.k, 0], ['Mặt tiền', c => nhomMT(c.k), 0], ['Sàn (m²)', c => MAU[c.k]?.[0] || 0, 1], ['Hướng', c => nhomH(c), 0]];
let cot = 0, chieu = 1; const tn = new Intl.Collator('vi', { numeric: true });
const xep = (a, b) => { const f = COT[cot][1], x = f(a), y = f(b); return (typeof x === 'string' ? tn.compare(x, y) : x - y) * chieu || tn.compare(a.m, b.m) };
function veBang() {
  const cu = $('#bang').scrollTop;
  $('#bang').innerHTML = `<table><thead><tr>${COT.map((x, i) => `<th class="${x[2] ? 'n' : ''}" aria-sort="${i === cot ? (chieu > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-c="${i}">${x[0]}${i === cot ? (chieu > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${CAN.filter(hop).sort(xep).map(c => `<tr${c === chon ? ' style="background:#fdecee"' : ''}><td><button type="button" data-m="${c.m}">${c.m}</button></td><td>${KHU[khu(c)][0]}</td><td>${c.k}</td><td>${MT[nhomMT(c.k)][1]}</td><td class="n">${MAU[c.k] ? so(MAU[c.k][0]) : '–'}</td><td>${HUONG[nhomH(c)]}</td></tr>`).join('')}</tbody></table>`;
  $('#bang').scrollTop = cu;
}
$('#bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) return mo(b.dataset.m, 1); const i = +b.dataset.c; chieu = i === cot ? -chieu : 1; cot = i; veBang() };

// ---------- mẫu nhà
const ds = k => CAN.filter(c => c.k === k); let mau = '1A';
function veMau() {
  const m = MAU[mau], d = ds(mau).sort((a, b) => tn.compare(a.m, b.m));
  $('#mau').innerHTML = Object.keys(MAU).map(k => `<button type="button" data-k="${k}" class="${k === mau ? 'on' : ''}" aria-pressed="${k === mau}">${k}<small>${ds(k).length} căn</small></button>`).join('');
  $('#chitiet').innerHTML = `<div class="so" style="margin-bottom:18px"><div><b>${so(m[0])} m²</b><span>tổng diện tích sàn</span></div><div><b>${MT[nhomMT(mau)][1]}</b><span>mặt tiền</span></div><div><b>${d.length} căn</b><span>trên mặt bằng</span></div><div><b>4 tầng</b><span>tầng 1 kinh doanh, tầng 2 – 4 để ở</span></div></div>
<p>Diện tích sàn từng tầng: ${[1, 2, 3, 4].map(i => `tầng ${i}: ${so(m[i])} m²`).join('; ')}.</p>
<button type="button" class="anh bve" data-z="${anh(mau)}" data-t="Bản vẽ điển hình mẫu ${mau}"><img src="${anh(mau)}" alt="Bản vẽ điển hình 4 tầng mẫu ${mau}" loading="lazy"></button>
<h3 style="margin:22px 0 0">Các căn dùng mẫu ${mau}</h3><div class="dsm">${d.map(c => `<button type="button" data-m="${c.m}">${c.m}</button>`).join('')}</div>`;
}
$('#mau').onclick = e => { const b = e.target.closest('button'); if (b) { mau = b.dataset.k; veMau() } };

// ---------- phóng to bản vẽ
const P = $('#phong'), pi = P.querySelector('img'); let rong = 0, tro = null;
const moAnh = (u, t, e) => { tro = e; P.querySelector('b').textContent = t; pi.alt = t; pi.onload = () => { const w = P.querySelector('.cu'); rong = Math.min(w.clientWidth, w.clientHeight * pi.naturalWidth / pi.naturalHeight); pi.style.width = rong + 'px' }; pi.removeAttribute('src'); pi.src = u; P.hidden = false; document.body.style.overflow = 'hidden'; P.querySelector('[data-d]').focus() };
const dong = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { rong = Math.max(200, Math.min(5200, rong * b.dataset.k)); pi.style.width = rong + 'px' } else dong() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dong() });
document.addEventListener('click', e => {
  const z = e.target.closest('[data-z]'); if (z) return moAnh(z.dataset.z, z.dataset.t, z);
  const m = e.target.closest('[data-mau]'); if (m) { mau = m.dataset.mau; veMau(); $('#mau-nha').scrollIntoView(); return }
  const c = e.target.closest('.dsm [data-m]'); if (c) mo(c.dataset.m, 1);
});

// ---------- tìm mã căn: HG01-05A, hg1 5a, MG0420…
const tach = s => { const r = s.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^([PHM]G)0?([1-5])(\d{1,2})([AB]?)$/); return r ? `${r[1]}0${r[2]}-${r[3].padStart(2, '0')}${r[4]}` : '' };
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), r = tach(q.value); if (THEO.has(r)) { q.setCustomValidity(''); q.blur(); mo(r, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng HG01-05, PG02-12A hoặc MG04-20.'); q.reportValidity() } };
$('#q').oninput = e => e.target.setCustomValidity('');
the(); dem(); veBang(); veMau();
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => chon?.p || null);
