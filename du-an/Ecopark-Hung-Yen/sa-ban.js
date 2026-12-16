import { lopVeTinh } from '/assets/mat-nuoc.js?v=8';
// Sa bàn Ecopark Hưng Yên trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: khu {id, lop: ảnh phân lô đã nắn theo mái nhà, khung [[lat,lng],[lat,lng]], vien, t tên, so, sp, dt, g, c tâm nhãn, anh: bản gốc trong goc/}, toa, ti, qh: bản vẽ quy hoạch chủ đầu tư công bố (QĐ 547/QĐ-UBND ngày 12/8/2025)
// Thông số chép đúng số in trên sơ đồ chủ đầu tư, không tự đo. KHÔNG đưa tên đại lý, số điện thoại.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const D = await fetch('du-lieu.json?v=1').then(r => r.json());
const KHU = D.khu, THEO = new Map(KHU.map(k => [k.id, k]));
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 13, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map); map.attributionControl.setPrefix(false);
lopVeTinh(L, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('qh').style.zIndex = 340; map.createPane('mb').style.zIndex = 350;

let dam = .9, nen = 'sb', chon = null;
for (const k of KHU) {
  k.o = L.imageOverlay(k.lop + '?v=1', k.khung, { pane: 'mb', opacity: dam, alt: 'Mặt bằng phân lô ' + k.t });
  k.p = L.polygon(k.vien.map(v => [v]), { color: '#ffd34d', weight: 1.6, opacity: .9, fillColor: '#fff', fillOpacity: .01 }).on('click', () => mo(k.id));
  k.n = L.tooltip({ permanent: true, direction: 'center', className: 'ku', interactive: true }).setLatLng(k.c).setContent(esc(k.t.replace(/^(Biệt thự|Nhà phố) (?!Đảo)/, ''))).on('click', () => mo(k.id, 1));
}
const QH = L.imageOverlay(D.qh.lop + '?v=1', D.qh.khung, { pane: 'qh', opacity: .85, alt: 'Bản vẽ quy hoạch của chủ đầu tư' });
const nhan = (ds, cls, o = {}) => L.layerGroup(ds.map(t => { const x = L.tooltip({ permanent: true, direction: 'center', className: cls, interactive: !!o.bam }).setLatLng(t.c).setContent(esc(t.t)); if (o.bam) x.on('click', () => bay(t)); return x }));
const bay = t => map.setView(t.c, Math.max(map.getZoom(), 18));
const TOA = nhan(D.toa, 'to', { bam: 1 }), TI = nhan(D.ti, 'ti'), RANH = L.layerGroup(KHU.map(k => k.p)), NH = L.layerGroup(KHU.map(k => k.n));
RANH.addTo(map); NH.addTo(map); TOA.addTo(map); TI.addTo(map);
const toan = () => map.fitBounds(D.toan, { paddingTopLeft: [6, 10], paddingBottomRight: [6, innerWidth < 600 ? 120 : 76] });
const muc = () => { const z = map.getZoom(), e = $('#map'); e.classList.toggle('xa', z < 15.6); e.classList.toggle('gan', z >= 17.75) }; map.on('zoomend', muc); toan(); muc();
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const kieu = () => KHU.forEach(k => k.p.setStyle(k === chon ? { color: '#e31b23', weight: 3.5 } : { color: '#ffd34d', weight: 1.6 }));

// ---------- đổi nền: sa bàn phân lô | ảnh vệ tinh | quy hoạch 1/500
const doi = v => { nen = v; KHU.forEach(k => v === 'sb' ? k.o.addTo(map) : k.o.remove()); v === 'qh' ? QH.addTo(map) : QH.remove(); for (const [id, x] of [['#bm', 'sb'], ['#bv', 'vt'], ['#bq', 'qh']]) { $(id).classList.toggle('on', x === v); $(id).setAttribute('aria-pressed', x === v) } $('#mo').hidden = v === 'vt' };
$('#bm').onclick = () => doi('sb'); $('#bv').onclick = () => doi('vt'); $('#bq').onclick = () => doi('qh');
$('#mo input').oninput = e => { const v = e.target.value / 100; KHU.forEach(k => k.o.setOpacity(v)); QH.setOpacity(v) };
$('#bt').onclick = e => { const on = map.hasLayer(TI); [TI, TOA].forEach(x => on ? x.remove() : x.addTo(map)); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on) };
$('#br').onclick = toan; doi('sb');

// ---------- thẻ khu
const ten = a => ({ 'dao-jade': 'Đảo Jade', 'dao-sapphire': 'Đảo Sapphire', 'dao-topaz': 'Đảo Topaz', 'dao-asteria': 'Đảo Asteria', 'dao-emerald': 'Đảo Emerald', 'dao-starlight': 'Đảo Starlight' }[a]);
const nutAnh = k => k.anh.map(a => `<button type="button" data-z="goc/${a}.jpg" data-t="Mặt bằng ${esc(ten(a) || k.t)}">Mặt bằng ${esc(ten(a) || 'phân lô')}</button>`).join('');
function the() {
  const k = chon;
  $('#card').innerHTML = !k ? '<h3>Bấm vào một khu trên sa bàn</h3><p class="mut" style="margin:0">Phóng to để đọc mã căn, hướng và diện tích in trên mặt bằng phân lô. Bấm tên khu để xem thông số và mở bản gốc.</p>'
    : `<b class="m">${esc(k.t)}</b><dl><div><dt>Quy mô</dt><dd>${esc(k.so)}</dd></div><div><dt>Sản phẩm</dt><dd>${esc(k.sp)}</dd></div><div><dt>Diện tích đất</dt><dd>${esc(k.dt)}</dd></div><div><dt>Ghi chú</dt><dd>${esc(k.g)}</dd></div></dl><div class="mbg">${nutAnh(k)}</div><p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi căn ${esc(k.t)} qua Zalo</a></p>`;
}
function mo(id, bayToi) { chon = THEO.get(id); if (!chon) return; kieu(); the(); chips(); window.__track?.('xem_can'); if (bayToi) { scrollTo({ top: 0, behavior: 'smooth' }); map.fitBounds(chon.khung, { padding: [14, 14], maxZoom: 19 }) } }
const chips = () => { $('#khu').innerHTML = KHU.map(k => `<button type="button" data-khu="${k.id}" aria-pressed="${k === chon}" class="${k === chon ? 'on' : ''}">${esc(k.t)}</button>`).join('') };
$('#dsKhu').innerHTML = KHU.map(k => `<article><h3>${esc(k.t)}</h3><p><b>${esc(k.so)}.</b> ${esc(k.sp)}. ${esc(k.dt)}.</p><button type="button" data-khu="${k.id}">Xem trên sa bàn</button></article>`).join('');
$('#dsMB').innerHTML = KHU.flatMap(k => k.anh.map(a => `<button type="button" class="anh" data-z="goc/${a}.jpg" data-t="Mặt bằng ${esc(ten(a) || k.t)}"><img src="goc/nho/${a}.webp" data-net="goc/${a}.jpg" loading="lazy" alt="Mặt bằng phân lô ${esc(ten(a) || k.t)} Ecopark"><span>${esc(ten(a) || k.t)}</span></button>`)).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-khu]'); if (b) mo(b.dataset.khu, 1) });

// ---------- phóng to bản vẽ
const P = $('#phong'), pi = P.querySelector('img'); let rong = 0, tro = null;
const moAnh = (u, t, e) => { tro = e; P.querySelector('b').textContent = t; pi.alt = t; pi.onload = () => { const w = P.querySelector('.cu'); rong = Math.min(w.clientWidth, w.clientHeight * pi.naturalWidth / pi.naturalHeight); pi.style.width = rong + 'px' }; pi.removeAttribute('src'); pi.src = u; P.hidden = false; document.body.style.overflow = 'hidden'; P.querySelector('[data-d]').focus() };
const dong = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { rong = Math.max(200, Math.min(6200, rong * b.dataset.k)); pi.style.width = rong + 'px' } else dong() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dong() });
document.addEventListener('click', e => { const z = e.target.closest('[data-z]'); if (z) moAnh(z.dataset.z, z.dataset.t, z) });

// ---------- tìm khu, tòa, tiện ích
const DS = [...KHU.map(k => ({ n: k.t, l: 'Khu thấp tầng', k })), ...D.toa.map(t => ({ n: 'Chung cư ' + t.t, l: 'Chung cư', t })), ...D.ti.map(t => ({ n: t.t, l: 'Địa điểm trong khu', t }))];
const toi = x => { const q = $('#q'); q.value = x.n; q.blur(); if (x.k) mo(x.k.id, 1); else { scrollTo({ top: 0, behavior: 'smooth' }); bay(x.t) } };
const MAY = window.TTM && TTM.tao(DS, x => [[x.n, 10, 1], [x.l, 4], [x.k && x.k.sp, 3]]);
if (MAY) TTM.goiY($('#q'), { gan: 'Có phải anh/chị tìm:', lay: q => { const r = MAY.tim(q); return { kieu: r.kieu, ds: r.ds.slice(0, 7).map(x => ({ ten: x.n, phu: x.l, x })) } }, chon: o => toi(o.x) });
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), r = MAY && MAY.tim(q.value).ds[0]; if (r) { q.setCustomValidity(''); toi(r) } else { q.setCustomValidity('Chưa thấy khu này. Thử gõ Marina, Mimosa, Vườn Tùng, Sky Oasis.'); q.reportValidity() } };
$('#q').addEventListener('input', e => e.target.setCustomValidity(''));
the(); chips();
new MutationObserver(() => { const x = document.querySelector('.bc-tom .x'); if (x && x.textContent !== 'Xem thông tin khu') x.textContent = 'Xem thông tin khu' }).observe($('#khung'), { childList: true, subtree: true });
window.__ecopark = { map, mo, doi };
