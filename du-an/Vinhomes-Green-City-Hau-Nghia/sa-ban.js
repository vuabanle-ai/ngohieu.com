// Sa bàn Vinhomes Green City (Hậu Nghĩa) trên ảnh vệ tinh: Leaflet + Esri World Imagery, mặt bằng chủ đầu tư nắn theo toạ độ thật (mat-bang-ve-tinh.webp)
// du-lieu.json: khu = 5 phân khu {id, ten, n, p ranh [vĩ độ, kinh độ], sp [[loại, số căn, diện tích đất, [giá từ, đến] tỷ | null, vị trí]]}, tienIch
// Chưa có quỹ căn từng mã. KHÔNG đưa tên đại lý lên trang.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const D = await fetch('du-lieu.json?v=2').then(r => { if (!r.ok) throw Error(r.status); return r.json() }).catch(() => { $('#card').innerHTML = '<h3>Chưa tải được dữ liệu sa bàn</h3><p class="mut">Kiểm tra kết nối mạng rồi tải lại trang.</p>'; throw Error('du-lieu') });
const KHU = D.khu, THEO = new Map(KHU.map(k => [k.id, k])), vi = x => x.toLocaleString('vi-VN');
const LH = { bt: 'Biệt thự', lk: 'Liền kề, shophouse', ch: 'Căn hộ' };
const GIA = [['Dưới 6 tỷ', 0, 6], ['6 – 10 tỷ', 6, 10], ['Trên 10 tỷ', 10, 1e9]];
const loc = { m: null, g: null }; let chon = null;
const hopSP = s => (loc.m == null || s[0] === loc.m) && (loc.g == null || s[3] && s[3][0] < GIA[loc.g][2] && s[3][1] > GIA[loc.g][1]);
const hop = k => k.sp.some(hopSP), dangLoc = () => loc.m != null || loc.g != null;
const gia = g => g ? `${vi(g[0])} – ${vi(g[1])} tỷ` : 'Chưa có giá';

// ---------- bản đồ
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 10, maxZoom: 19, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
L.tileLayer(ESRI + 'World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 19, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('mb').style.zIndex = 350; map.createPane('ten').style.zIndex = 340; map.getPane('ten').style.pointerEvents = 'none';
const DUONG = L.layerGroup(['World_Transportation', 'World_Boundaries_and_Places'].map(n => L.tileLayer(ESRI + 'Reference/' + n + '/MapServer/tile/{z}/{y}/{x}', { pane: 'ten', maxNativeZoom: 17, maxZoom: 19 }))).addTo(map);
const MB = L.imageOverlay('mat-bang-ve-tinh.webp?v=1', D.khung, { pane: 'mb', alt: 'Mặt bằng tổng thể Vinhomes Green City' }).addTo(map);
const kKhu = k => { const s = k === chon, on = hop(k); return { color: '#fff', weight: s ? 5 : 2, opacity: s ? 1 : on ? .9 : .4, fillColor: s ? '#e31b23' : on ? '#fff' : '#000', fillOpacity: s ? .12 : on ? .01 : .6 } };
const NK = L.layerGroup().addTo(map);
for (const k of KHU) {
  k.o = L.polygon(k.p, kKhu(k)).addTo(map).on('click', () => mo(k.id));
  L.tooltip({ permanent: true, direction: 'center', className: 'pk', interactive: false }).setLatLng(k.c).setContent(`${esc(k.ten)}<small>${esc(k.n)}</small>`).addTo(NK);
}
const TI = L.layerGroup(D.tienIch.map(t => L.circleMarker(t.p, { radius: 6, color: '#fff', weight: 2, fillColor: '#e31b23', fillOpacity: 1, pane: 'markerPane' }).bindTooltip(`<b>${esc(t.t)}</b><br>${esc(t.m)}`, { direction: 'top', offset: [0, -6] }))).addTo(map);
const nhan = L.layerGroup(D.tienIch.map(t => L.tooltip({ permanent: true, direction: 'bottom', offset: [0, 4], className: 'ti', interactive: false }).setLatLng(t.p).setContent(esc(t.t))));
const khung = L.latLngBounds(KHU.flatMap(k => k.p)), toan = () => map.fitBounds(khung, { padding: [14, 14] }), vung = () => map.setView(khung.getCenter(), innerWidth < 700 ? 11.5 : 12.5);
L.tooltip({ permanent: true, direction: 'top', className: 'pk da', interactive: false }).setLatLng([khung.getNorth(), khung.getCenter().lng]).setContent('Vinhomes Green City').addTo(map);
const chu = () => { const z = map.getZoom(), e = $('#map'); e.classList.toggle('xa', z < 13.75); e.classList.toggle('nho', z < 14.75); e.classList.toggle('to', z >= 17); z >= 16 && map.hasLayer(TI) ? nhan.addTo(map) : nhan.remove() };
map.on('zoomend', chu); toan(); chu();
let tuDong = true; map.on('dragstart', () => tuDong = false); $('#khung').addEventListener('wheel', () => tuDong = false, { passive: true }); $('#khung').addEventListener('click', e => { if (e.target.closest('.leaflet-control-zoom')) tuDong = false });
new ResizeObserver(() => { map.invalidateSize(); tuDong && !chon && toan() }).observe($('#khung'));
const ve = () => { KHU.forEach(k => k.o.setStyle(kKhu(k))); chon && chon.o.bringToFront() };
const bat = (n, l) => { $(n).onclick = e => { const on = map.hasLayer(l); on ? l.remove() : l.addTo(map); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on); chu() } };
bat('#bt', TI); bat('#bm', MB); bat('#bd', DUONG); $('#bv').onclick = () => { tuDong = false; vung() }; $('#br').onclick = () => { tuDong = true; toan() };

// ---------- thẻ phân khu
function the() {
  const k = chon;
  if (!k) { $('#card').innerHTML = '<h3>Bấm vào một phân khu trên sa bàn</h3><p class="mut" style="margin:0">Xem số căn, diện tích đất điển hình, khoảng giá và mặt bằng từng dãy.</p>'; return }
  $('#card').innerHTML = `<b class="m">${esc(k.ten)}</b><span class="mut">${esc(k.phu)}</span><p class="mo">${esc(k.mt)}</p>
<dl><div><dt>Quy mô</dt><dd>${esc(k.n)}${k.dt ? ' · ' + k.dt : ''}</dd></div><div><dt>Phong cách</dt><dd>${esc(k.pc)}</dd></div><div style="grid-column:1/-1"><dt>Tình trạng</dt><dd>${esc(k.tt)}</dd></div>${k.bg ? `<div style="grid-column:1/-1"><dt>Tiến độ xây</dt><dd>${esc(k.bg)}</dd></div>` : ''}</dl>
<table class="sp"><thead><tr><th>Loại hình</th><th class="n">Số căn</th><th class="n">Giá tham khảo</th></tr></thead><tbody>${k.sp.map(s => `<tr${dangLoc() && hopSP(s) ? ' class="on"' : ''}><td>${LH[s[0]]}<small>${s[2] ? 'Đất ' + esc(s[2]) + ' m²' : ''}${s[4] ? (s[2] ? ', ' : '') + esc(s[4]) : ''}</small></td><td class="n">${s[1] ? vi(s[1]) : ''}</td><td class="n">${gia(s[3])}</td></tr>`).join('')}</tbody></table>
${k.mb ? `<button type="button" class="nut" data-anh="${k.mb}" data-t="Mặt bằng khu ${esc(k.ten)}">Xem mặt bằng khu ${esc(k.ten)}</button>` : ''}<a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Nhắn Zalo hỏi căn ${esc(k.ten)}</a>`;
}
function mo(id, bay) {
  chon = THEO.get(id) || null; $('#sel').value = chon ? id : ''; ve(); the(); ds();
  if (chon && bay) { $('#sa-ban').scrollIntoView(); map.flyToBounds(chon.o.getBounds(), { padding: [30, 30], maxZoom: 17, duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : .8 }) }
  if (innerWidth > 900) $('#panel').scrollTop = 0;
}

// ---------- lọc và danh sách
const nut = (el, list, khoa) => { el.innerHTML = list.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = khoa === 'g' ? +b.dataset.v : b.dataset.v; loc[khoa] = loc[khoa] === v ? null : v;[...el.children].forEach(x => { const on = x.dataset.v === String(loc[khoa]); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }); ve(); the(); ds() } };
nut($('#loai'), Object.entries(LH).map(([k, v]) => [v, k]), 'm'); nut($('#gia'), GIA.map((g, i) => [g[0], i]), 'g');
function ds() {
  const n = KHU.filter(hop).length;
  $('#kq').textContent = !dangLoc() ? '' : n ? `${n} phân khu có sản phẩm hợp bộ lọc.` : 'Không có phân khu nào hợp. Bỏ bớt một điều kiện để xem thêm.';
  $('#ds').innerHTML = KHU.map(k => `<button type="button" data-k="${k.id}" class="${k === chon ? 'on' : hop(k) ? '' : 'mo'}">${esc(k.ten)}<span>${esc(k.n)}</span></button>`).join('');
}
$('#sel').innerHTML += KHU.map(k => `<option value="${k.id}">${esc(k.ten)}</option>`).join(''); $('#sel').onchange = e => e.target.value ? mo(e.target.value, 1) : (mo(''), toan());

// ---------- phóng to ảnh
const P = $('#phong'), pi = P.querySelector('img'); let rong = 0, tro = null;
const moAnh = (u, t, e) => { tro = e; P.querySelector('b').textContent = t; pi.alt = t; pi.onload = () => { const w = P.querySelector('.cu'); rong = Math.min(w.clientWidth, w.clientHeight * pi.naturalWidth / pi.naturalHeight); pi.style.width = rong + 'px' }; pi.removeAttribute('src'); pi.src = u; P.hidden = false; document.body.style.overflow = 'hidden'; P.querySelector('[data-d]').focus() };
const dong = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z) { rong = Math.max(200, Math.min(5200, rong * b.dataset.z)); pi.style.width = rong + 'px' } else dong() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dong() });
document.addEventListener('click', e => { const a = e.target.closest('[data-anh]'); if (a) return moAnh(a.dataset.anh, a.dataset.t, a); const b = e.target.closest('[data-k]'); if (b) mo(b.dataset.k, 1) });
the(); ds();
