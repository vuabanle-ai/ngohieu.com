// Sa bàn Vinhomes Royal Island (đảo Vũ Yên) trên ảnh vệ tinh: Leaflet + Esri World Imagery
// du-lieu.json: khu = 12 phân khu {id, ten, n số căn, sp [[loại, số căn, diện tích đất, [giá từ, đến] tỷ | null, vị trí]], p ranh}, day = các dãy nhà [id khu, màu loại hình, vòng toạ độ], tienIch
// Chưa có mã từng căn. KHÔNG đưa tên đại lý lên trang.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const D = await fetch('du-lieu.json?v=1').then(r => { if (!r.ok) throw Error(r.status); return r.json() }).catch(() => { $('#card').innerHTML = '<h3>Chưa tải được dữ liệu sa bàn</h3><p class="mut">Kiểm tra kết nối mạng rồi tải lại trang.</p>'; throw Error('du-lieu') });
const so0 = x => x.toLocaleString('vi-VN'), KHU = D.khu, THEO = new Map(KHU.map(k => [k.id, k]));
// loại sản phẩm → [tên, nhóm màu trên sa bàn]
const LH = { dl: ['Biệt thự đơn lập', 'dl'], dltm: ['Đơn lập thương mại', 'dl'], dt: ['Dinh thự', 'dl'], sl: ['Biệt thự song lập', 'sl'], sltm: ['Song lập thương mại', 'sl'], tl: ['Biệt thự tứ lập', 'tl'], lk: ['Liền kề', 'lk'], sh: ['Shophouse', 'lk'] };
const MAU = { dl: ['Đơn lập, dinh thự', '#ff7fa0'], sl: ['Song lập', '#a98bff'], tl: ['Tứ lập', '#20c5bb'], lk: ['Liền kề, shophouse', '#ffd93b'] };
const GIA = [['Dưới 15 tỷ', 0, 15], ['15 – 25 tỷ', 15, 25], ['25 – 40 tỷ', 25, 40], ['Trên 40 tỷ', 40, 1e9]];
const loc = { m: null, g: null }; let chon = null, xemMB = false;
const hopSP = s => (loc.m == null || LH[s[0]][1] === loc.m) && (loc.g == null || s[3] && s[3][0] < GIA[loc.g][2] && s[3][1] > GIA[loc.g][1]);
const hop = k => k.sp.some(hopSP), dangLoc = () => loc.m != null || loc.g != null;
const gia = g => g ? `${g[0]} – ${g[1]} tỷ` : 'Đang cập nhật';

// ---------- bản đồ
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 12, maxZoom: 19, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 19, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('mb').style.zIndex = 350; map.createPane('day').style.zIndex = 420;
const MB = L.imageOverlay('mat-bang-ve-tinh.webp?v=1', D.khung, { pane: 'mb' }), ve2 = L.canvas({ pane: 'day', padding: .3 });
const kKhu = k => { const s = k === chon, on = hop(k); return { color: s ? '#fff' : '#ffffff', weight: s ? 4 : 2, opacity: s ? 1 : on ? .85 : .3, fillColor: s ? '#e31b23' : on ? '#fff' : '#000', fillOpacity: s ? .1 : on ? .03 : .45 } };
for (const k of KHU) {
  k.o = L.polygon(k.p, kKhu(k)).addTo(map).on('click', () => mo(k.id));
  L.tooltip({ permanent: true, direction: 'center', className: 'pk', interactive: false }).setLatLng(k.c).setContent(`${esc(k.ten)}<small>${so0(k.n)} căn</small>`).addTo(map);
}
const kDay = d => { const k = THEO.get(d[0]), on = (loc.m == null || loc.m === d[1]) && hop(k); return { color: '#1d2023', weight: .6, opacity: on ? .6 : 0, fillColor: MAU[d[1]][1], fillOpacity: !on ? 0 : dangLoc() ? .85 : .6 } };
const DAY = D.day.map(d => { const o = L.polygon(d[2], { ...kDay(d), renderer: ve2, pane: 'day' }).on('click', e => { L.DomEvent.stop(e); mo(d[0], 0, d[1]) }); o.d = d; return o }), LD = L.layerGroup(DAY).addTo(map);
const TI = L.layerGroup(D.tienIch.map(t => L.circleMarker(t.p, { radius: 6, color: '#fff', weight: 2, fillColor: '#e31b23', fillOpacity: 1, pane: 'markerPane' }).bindTooltip(`<b>${esc(t.t)}</b><br>${esc(t.m)}`, { direction: 'top', offset: [0, -6] })));
const nhan = L.layerGroup(D.tienIch.map(t => L.tooltip({ permanent: true, direction: 'bottom', offset: [0, 4], className: 'ti', interactive: false }).setLatLng(t.p).setContent(esc(t.t)))); TI.addTo(map);
const khungDao = L.latLngBounds(KHU.flatMap(k => k.p)), toan = () => map.fitBounds(khungDao, { padding: [12, 12] });
const chu = () => { const z = map.getZoom(), e = $('#map'); e.classList.toggle('nho', z < 14.25); e.classList.toggle('to', z >= 16.75); z >= 15.25 && map.hasLayer(TI) ? nhan.addTo(map) : nhan.remove() };
map.on('zoomend', chu); toan(); chu();
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const ve = () => { KHU.forEach(k => k.o.setStyle(kKhu(k))); DAY.forEach(o => o.setStyle(kDay(o.d))); chon && chon.o.bringToFront() };

const doiNen = v => { xemMB = v; $('#bm').classList.toggle('on', v); $('#bv').classList.toggle('on', !v); $('#mo').hidden = !v; v ? MB.addTo(map) : MB.remove() };
$('#bm').onclick = () => doiNen(true); $('#bv').onclick = () => doiNen(false);
$('#mo input').oninput = e => MB.setOpacity(e.target.value / 100);
const bat = (n, l) => { $(n).onclick = e => { const on = map.hasLayer(l); on ? l.remove() : l.addTo(map); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on); chu() } };
bat('#bt', TI); bat('#bd', LD); $('#br').onclick = () => { toan() };
const kh = $('#khung'); if (!kh.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kh.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to' });

// ---------- thẻ phân khu
let nhom = null;
function the() {
  const k = chon;
  if (!k) { $('#card').innerHTML = '<h3>Bấm vào một phân khu trên sa bàn</h3><p class="mut" style="margin:0">Xem số căn, diện tích đất, khoảng giá và hiện trạng xây dựng. Màu từng dãy nhà là loại hình sản phẩm.</p>'; return }
  $('#card').innerHTML = `<b class="m">${esc(k.ten)}</b>${k.phu ? `<span class="mut">Còn gọi là ${esc(k.phu)}</span>` : ''}<p class="mo">${esc(k.mt)}</p>
<dl><div><dt>Quy mô</dt><dd>${so0(k.n)} căn${k.dt ? ' · ' + k.dt : ''}</dd></div><div><dt>Phong cách</dt><dd>${esc(k.pc)}</dd></div><div><dt>Mô hình</dt><dd>${esc(k.mo)}</dd></div><div><dt>Bàn giao</dt><dd>${esc(k.bg || 'Đang cập nhật')}</dd></div>
<div style="grid-column:1/-1"><dt>Hiện trạng trên ảnh vệ tinh</dt><dd>${esc(k.ht)}</dd></div></dl>
<table class="sp"><thead><tr><th>Loại hình</th><th class="n">Số căn</th><th class="n">Giá tham khảo</th></tr></thead><tbody>${k.sp.map(s => `<tr${nhom === LH[s[0]][1] || dangLoc() && hopSP(s) ? ' class="on"' : ''}><td><i style="background:${MAU[LH[s[0]][1]][1]}"></i>${LH[s[0]][0]}<small>${s[2] ? 'Đất ' + s[2] + ' m²' : ''}${s[4] ? (s[2] ? ', ' : '') + esc(s[4]) : ''}</small></td><td class="n">${so0(s[1])}</td><td class="n">${gia(s[3])}</td></tr>`).join('')}</tbody></table>
<a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Nhắn Zalo hỏi căn ${esc(k.ten)}</a>`;
}
function mo(id, bay, m) {
  chon = THEO.get(id) || null; nhom = m || null; $('#sel').value = chon ? id : ''; ve(); the(); ds();
  if (chon && bay) { $('#sa-ban').scrollIntoView(); map.flyToBounds(chon.o.getBounds(), { padding: [30, 30], maxZoom: 17, duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : .8 }) }
  if (innerWidth > 900) $('#panel').scrollTop = 0;
}

// ---------- lọc và danh sách
const nut = (el, list, khoa) => { el.innerHTML = list.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = khoa === 'g' ? +b.dataset.v : b.dataset.v; loc[khoa] = loc[khoa] === v ? null : v; nhom = null;[...el.children].forEach(x => { const on = x.dataset.v === String(loc[khoa]); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }); ve(); the(); ds() } };
nut($('#loai'), Object.entries(MAU).map(([k, v]) => [`<i style="background:${v[1]}"></i>${v[0]}`, k]), 'm'); nut($('#gia'), GIA.map((g, i) => [g[0], i]), 'g');
function ds() {
  const n = KHU.filter(hop).length;
  $('#kq').textContent = !dangLoc() ? '' : n ? `${n} phân khu có sản phẩm hợp bộ lọc.${loc.g != null ? ' Khu chưa có giá không được tính.' : ''}` : 'Không có phân khu nào hợp. Bỏ bớt một điều kiện để xem thêm.';
  $('#ds').innerHTML = KHU.map(k => `<button type="button" data-k="${k.id}" class="${k === chon ? 'on' : hop(k) ? '' : 'mo'}">${esc(k.ten)}<span>${so0(k.n)} căn</span></button>`).join('');
}
$('#sel').innerHTML += KHU.map(k => `<option value="${k.id}">${esc(k.ten)}</option>`).join(''); $('#sel').onchange = e => e.target.value ? mo(e.target.value, 1) : (mo(''), toan());

// ---------- bảng 12 phân khu
const o = (k, t) => { const s = k.sp.filter(x => t.includes(x[0])); return s.length ? s.map(x => x[3] ? `${x[3][0]} – ${x[3][1]}` : 'Đang cập nhật').join('<br>') : '' };
$('#bk').innerHTML = `<table class="bk"><thead><tr><th>Phân khu</th><th class="n">Số căn</th><th>Bàn giao</th><th>Đơn lập</th><th>Song lập</th><th>Tứ lập</th><th>Liền kề</th><th>Shophouse</th><th>Hiện trạng trên ảnh vệ tinh</th></tr></thead><tbody>${KHU.map(k => `<tr><td><button type="button" data-k="${k.id}">${esc(k.ten)}</button></td><td class="n">${so0(k.n)}</td><td>${esc(k.bg || 'Đang cập nhật')}</td>${[['dl', 'dt'], ['sl'], ['tl'], ['lk'], ['sh']].map(t => `<td>${o(k, t)}</td>`).join('')}<td class="r">${esc(k.ht)}</td></tr>`).join('')}</tbody></table>`;

// ---------- phóng to ảnh
const P = $('#phong'), pi = P.querySelector('img'); let rong = 0, tro = null;
const moAnh = (u, t, e) => { tro = e; P.querySelector('b').textContent = t; pi.alt = t; pi.onload = () => { const w = P.querySelector('.cu'); rong = Math.min(w.clientWidth, w.clientHeight * pi.naturalWidth / pi.naturalHeight); pi.style.width = rong + 'px' }; pi.removeAttribute('src'); pi.src = u; P.hidden = false; document.body.style.overflow = 'hidden'; P.querySelector('[data-d]').focus() };
const dong = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z) { rong = Math.max(200, Math.min(5200, rong * b.dataset.z)); pi.style.width = rong + 'px' } else dong() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dong() });
document.addEventListener('click', e => { const a = e.target.closest('[data-anh]'); if (a) return moAnh(a.dataset.anh, a.dataset.t, a); const b = e.target.closest('[data-k]'); if (b) mo(b.dataset.k, 1) });
the(); ds();
