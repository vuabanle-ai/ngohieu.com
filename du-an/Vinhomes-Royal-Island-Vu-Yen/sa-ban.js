// Sa bàn Vinhomes Royal Island (đảo Vũ Yên) trên ảnh vệ tinh: Leaflet + Esri World Imagery, lô nhà vẽ vector (lop-lo.js)
// du-lieu.json: khu = 12 phân khu {id, ten, n số căn, sp [[loại, số căn, diện tích đất, [giá từ, đến] tỷ | null, vị trí]], p ranh}, tienIch
// lo.json: từng lô [khu, mã căn, diện tích in trên sơ đồ, loại, viền], nền mặt bằng, dãy nhà của khu chưa có mã căn. KHÔNG đưa tên đại lý lên trang.
import { lopVeTinh } from '/assets/mat-nuoc.js?v=17';
import { docLo, trongLo, LopLo } from './lop-lo.js?v=1';
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = u => fetch(u).then(r => { if (!r.ok) throw Error(r.status); return r.json() });
const [D, G] = await Promise.all([tai('du-lieu.json?v=2'), tai('lo.json?v=2').then(docLo)]).catch(() => { $('#card').innerHTML = '<h3>Chưa tải được dữ liệu sa bàn</h3><p class="mut">Kiểm tra kết nối mạng rồi tải lại trang.</p>'; throw Error('du-lieu') });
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
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 12, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
lopVeTinh(L, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('day').style.zIndex = 420;
const LO = G.lo, CO_LO = new Set(LO.map(l => l.khu)), SO_LO = {}; for (const l of LO) SO_LO[l.khu] = (SO_LO[l.khu] || 0) + 1;
let hienLo = true, doMB = 1, chonLo = null;
const sang = (id, m) => (loc.m == null || loc.m === m) && hop(THEO.get(id)), LD = new LopLo({ D: G, kieu: () => ({ mb: xemMB, hienLo, do: doMB, sang, chon: chonLo }) });
const kKhu = k => { const s = k === chon, on = hop(k); return { color: s ? '#fff' : '#ffffff', weight: s ? 4 : 2, opacity: s ? 1 : on ? .85 : .3, fillColor: s ? '#e31b23' : on ? '#fff' : '#000', fillOpacity: s ? 0 : on ? 0 : .35 } };
for (const k of KHU) {
  k.o = L.polygon(k.p, { ...kKhu(k), interactive: false }).addTo(map);
  L.tooltip({ permanent: true, direction: 'center', className: 'pk', interactive: false }).setLatLng(k.c).setContent(`${esc(k.ten)}<small>${so0(k.n)} căn</small>`).addTo(map);
}
LD.addTo(map);
// bấm: trúng lô thì mở lô, không thì mở phân khu
const taiDiem = ll => { const p = map.project(ll, 0); return hienLo && map.getZoom() >= 15 ? LO.find(l => p.x >= l.b[0] && p.x <= l.b[2] && p.y >= l.b[1] && p.y <= l.b[3] && trongLo(l.r, p.x, p.y)) : null };
map.on('click', e => { const l = taiDiem(e.latlng); if (l) return moLo(l); const k = KHU.find(k => trongLo(k.p.flat(), e.latlng.lat, e.latlng.lng)); if (k) mo(k.id) });
if (matchMedia('(hover:hover)').matches) map.on('mousemove', e => { map.getContainer().style.cursor = taiDiem(e.latlng) ? 'pointer' : '' });
const TI = L.layerGroup(D.tienIch.map(t => L.circleMarker(t.p, { radius: 6, color: '#fff', weight: 2, fillColor: '#e31b23', fillOpacity: 1, pane: 'markerPane' }).bindTooltip(`<b>${esc(t.t)}</b><br>${esc(t.m)}`, { direction: 'top', offset: [0, -6] })));
const nhan = L.layerGroup(D.tienIch.map(t => L.tooltip({ permanent: true, direction: 'bottom', offset: [0, 4], className: 'ti', interactive: false }).setLatLng(t.p).setContent(esc(t.t)))); TI.addTo(map);
const khungDao = L.latLngBounds(KHU.flatMap(k => k.p)), toan = () => map.fitBounds(khungDao, { padding: [12, 12] });
const chu = () => { const z = map.getZoom(), e = $('#map'); e.classList.toggle('nho', z < 14.25); e.classList.toggle('to', z >= 16.75); z >= 15.25 && map.hasLayer(TI) ? nhan.addTo(map) : nhan.remove() };
map.on('zoomend', chu); toan(); chu();
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const ve = () => { KHU.forEach(k => k.o.setStyle(kKhu(k))); LD.ve(); chon && chon.o.bringToFront() };

const doiNen = v => { xemMB = v; $('#bm').classList.toggle('on', v); $('#bv').classList.toggle('on', !v); $('#mo').hidden = !v; LD.ve() };
$('#bm').onclick = () => doiNen(true); $('#bv').onclick = () => doiNen(false);
$('#mo input').oninput = e => { doMB = e.target.value / 100; LD.ve() };
const bat = (n, l) => { $(n).onclick = e => { const on = map.hasLayer(l); on ? l.remove() : l.addTo(map); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on); chu() } };
bat('#bt', TI); $('#bd').onclick = e => { hienLo = !hienLo; e.target.classList.toggle('on', hienLo); e.target.setAttribute('aria-pressed', hienLo); LD.ve() }; $('#br').onclick = () => { toan() };
const kh = $('#khung'); if (!kh.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kh.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to' });

// ---------- thẻ phân khu
let nhom = null;
function the() {
  const k = chon, l = chonLo;
  if (l) {
    const s = k.sp.find(x => x[0] === l.loai) || k.sp.find(x => LH[x[0]][1] === l.mau);
    $('#card').innerHTML = `<b class="m">${esc(l.ma)}</b><span class="mut">Phân khu ${esc(k.ten)}</span>
<dl><div><dt>Diện tích đất</dt><dd>${String(l.dt).replace('.', ',')} m²</dd></div><div><dt>Loại hình</dt><dd>${LH[l.loai][0]}</dd></div><div><dt>Phân khu</dt><dd>${esc(k.ten)}</dd></div><div><dt>Bàn giao</dt><dd>${esc(k.bg || 'Đang cập nhật')}</dd></div>
<div style="grid-column:1/-1"><dt>Giá tham khảo cùng loại trong khu</dt><dd>${gia(s && s[3])}</dd></div></dl><p class="mut">Diện tích theo bản vẽ phân khu của chủ đầu tư. Giá và tình trạng từng căn đổi theo ngày, anh/chị nhắn Zalo để kiểm tra.</p>
<a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Nhắn Zalo hỏi căn ${esc(l.ma)}</a><button type="button" class="nut" data-k="${k.id}">Xem phân khu ${esc(k.ten)}</button>`; return }
  if (!k) { $('#card').innerHTML = '<h3>Bấm vào một phân khu trên sa bàn</h3><p class="mut" style="margin:0">Xem số căn, diện tích đất, khoảng giá và hiện trạng xây dựng. Màu từng dãy nhà là loại hình sản phẩm.</p>'; return }
  $('#card').innerHTML = `<b class="m">${esc(k.ten)}</b>${k.phu ? `<span class="mut">Còn gọi là ${esc(k.phu)}</span>` : ''}<p class="mo">${esc(k.mt)}</p>
<dl><div><dt>Quy mô</dt><dd>${so0(k.n)} căn${k.dt ? ' · ' + k.dt : ''}</dd></div><div><dt>Phong cách</dt><dd>${esc(k.pc)}</dd></div><div><dt>Mô hình</dt><dd>${esc(k.mo)}</dd></div><div><dt>Bàn giao</dt><dd>${esc(k.bg || 'Đang cập nhật')}</dd></div>
<div style="grid-column:1/-1"><dt>Hiện trạng trên ảnh vệ tinh</dt><dd>${esc(k.ht)}</dd></div></dl>
<table class="sp"><thead><tr><th>Loại hình</th><th class="n">Số căn</th><th class="n">Giá tham khảo</th></tr></thead><tbody>${k.sp.map(s => `<tr${nhom === LH[s[0]][1] || dangLoc() && hopSP(s) ? ' class="on"' : ''}><td><i style="background:${MAU[LH[s[0]][1]][1]}"></i>${LH[s[0]][0]}<small>${s[2] ? 'Đất ' + s[2] + ' m²' : ''}${s[4] ? (s[2] ? ', ' : '') + esc(s[4]) : ''}</small></td><td class="n">${so0(s[1])}</td><td class="n">${gia(s[3])}</td></tr>`).join('')}</tbody></table>
<a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Nhắn Zalo hỏi căn ${esc(k.ten)}</a>`;
}
function moLo(l, bay) {
  chonLo = l; chon = THEO.get(l.khu); $('#sel').value = l.khu; ve(); the(); ds();
  if (bay) { $('#sa-ban').scrollIntoView(); if (!hienLo) $('#bd').click(); map.setView(map.unproject([l.cx, l.cy], 0), 20, { animate: false }) }
}
function mo(id, bay, m) {
  chonLo = null; chon = THEO.get(id) || null; nhom = m || null; $('#sel').value = chon ? id : ''; ve(); the(); ds();
  if (chon && bay) { $('#sa-ban').scrollIntoView(); map.flyToBounds(chon.o.getBounds(), { padding: [30, 30], maxZoom: 17.5, duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : .8 }) }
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
// ---------- tìm mã căn, phân khu
if (window.TTM) {
  const T = TTM.tao(KHU, k => [[k.ten, 10], [k.phu || '', 8]]), gom = t => TTM.chuan(t).replace(/ /g, ''), M = LO.map(l => [gom(l.ma), l]);
  const lay = q => { const c = gom(q), so = /\d/.test(c), r = so ? M.filter(x => x[0] === c).concat(M.filter(x => x[0] !== c && x[0].startsWith(c))).slice(0, 8).map(([, l]) => ({ ten: l.ma, phu: `${THEO.get(l.khu).ten} · ${LH[l.loai][0]} · ${String(l.dt).replace('.', ',')} m²`, l })) : [];
    if (r.length || so) return { kieu: 'het', ds: r }; const k = T.tim(q); return { kieu: k.kieu, ds: k.ds.slice(0, 6).map(k => ({ ten: k.ten, phu: so0(k.n) + ' căn', k })) } };
  const chonTim = x => { $('#q').value = x.ten; $('#q').blur(); x.l ? moLo(x.l, 1) : mo(x.k.id, 1) };
  TTM.goiY($('#q'), { gan: 'Có phải anh/chị tìm:', lay, chon: chonTim });
  $('#f').onsubmit = e => { e.preventDefault(); const r = lay($('#q').value.trim()).ds[0]; r ? chonTim(r) : ($('#kq').textContent = 'Không tìm thấy mã căn này trên sơ đồ.') };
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
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => { if (!chonLo) return null; const r = chonLo.r, o = []; for (let i = 0; i < r.length; i += 2) { const q = map.unproject([r[i], r[i + 1]], 0); o.push([q.lat, q.lng]) } return o }, 430);
