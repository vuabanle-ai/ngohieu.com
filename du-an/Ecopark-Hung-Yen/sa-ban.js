import { lopVeTinh } from '/assets/mat-nuoc.js?v=17';
// Sa bàn Ecopark Hưng Yên trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: khu {id, lop: ảnh phân lô đã nắn theo mái nhà, khung [[lat,lng],[lat,lng]], vien, t tên, so, sp, dt, g, c tâm nhãn, anh: bản gốc trong goc/}, toa {id, t, g, c tâm cụm tòa, x chỗ đặt nhãn khi nhìn xa (null: chỉ hiện khi phóng gần), vt: [[tên tháp, [lat,lng]]], mb: [[tệp trong can-ho/, tên tầng, rộng, cao]]}, ti, qh: bản vẽ quy hoạch chủ đầu tư công bố (QĐ 547/QĐ-UBND ngày 12/8/2025)
// Thông số chép đúng số in trên sơ đồ chủ đầu tư, không tự đo. KHÔNG đưa tên đại lý, số điện thoại.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const D = await fetch('du-lieu.json?v=23').then(r => r.json());
const KHU = D.khu, THEO = new Map(KHU.map(k => [k.id, k]));
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 13, maxZoom: 21, zoomControl: false, tap: false });
map.attributionControl.setPrefix(false);
lopVeTinh(L, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('qh').style.zIndex = 340; map.createPane('mb').style.zIndex = 350;

// góc cạnh dài của lô trên màn hình (chữ nhãn chạy dọc lô như sơ đồ)
const gocLo = p => { let b = 0, g = 0; for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length], dx = (c[1] - a[1]) * Math.cos(a[0] * Math.PI / 180), dy = -(c[0] - a[0]), l = Math.hypot(dx, dy); if (l > b) { b = l; g = Math.atan2(dy, dx) * 180 / Math.PI } } g = ((g + 90) % 180 + 180) % 180 - 90; return Math.round(g) };
let dam = .9, nen = 'sb', chon = null, toa = null, dau = 0;
for (const k of KHU) {
  // khu có lô vector (k.lo: mã, DT chép đúng sơ đồ): vẽ từng lô, nhãn mã + DT hiện khi phóng gần; khu khác: ảnh phân lô đã nắn
  k.o = k.lo ? Object.assign(L.layerGroup(k.lo.map(x => L.polygon(x.p, { pane: 'mb', color: '#7a4a1c', weight: 1, fillColor: '#f6c78e', fillOpacity: dam * .85 })
      .bindTooltip(`<span style="transform:rotate(${gocLo(x.p)}deg)"><b>${esc(x.m)}</b>${esc(x.dt)} m²</span>`, { permanent: true, direction: 'center', className: 'lo' }).on('click', () => mo(k.id)))), { setOpacity(v) { this.eachLayer(l => l.setStyle({ fillOpacity: v * .85 })) } })
    : L.imageOverlay(k.lop + '?v=3', k.khung, { pane: 'mb', opacity: dam, alt: 'Mặt bằng phân lô ' + k.t });
  if (!k.khung) k.khung = L.polygon(k.vien.map(v => [v])).getBounds();
  k.p = L.polygon(k.vien.map(v => [v]), { color: '#ffd34d', weight: 1.6, opacity: .9, fillColor: '#fff', fillOpacity: .01 }).on('click', () => mo(k.id));
  k.n = L.tooltip({ permanent: true, direction: 'center', className: 'ku', interactive: true }).setLatLng(k.c).setContent(esc(k.t.replace(/^(Biệt thự|Nhà phố) (?!Đảo)/, ''))).on('click', () => mo(k.id, 1));
}
const QH = L.imageOverlay(D.qh.lop + '?v=3', D.qh.khung, { pane: 'qh', opacity: .85, alt: 'Bản vẽ quy hoạch của chủ đầu tư' });
const nhan = (ds, cls, o = {}) => L.layerGroup(ds.map(t => { const x = L.tooltip({ permanent: true, direction: 'center', className: cls, interactive: !!o.bam }).setLatLng(t.c).setContent(esc(t.t)); if (o.bam) x.on('click', () => moT(t)); return x }));
const bay = t => map.setView(t.c, t.mb ? (innerWidth < 600 ? 17.25 : 17.75) : Math.max(map.getZoom(), 18));
D.toa.forEach(t => { if (!t.h || !t.h.length) return; const q = t.h.flatMap(h => h[2]), y = Math.min(...q.map(p => p[0])), x = q.reduce((s, p) => s + p[1], 0) / q.length; t.c = t.x = [y - .00028, x] });
const TOA = L.layerGroup(D.toa.flatMap(t => {
  t.n = L.tooltip({ permanent: true, direction: 'center', className: 'to' + (t.x && !/Thủy Tiên/.test(t.t) ? '' : ' tg') + (t.vt.length ? ' co' : ''), interactive: true }).setLatLng(t.x || t.c).setContent(esc(t.t)).on('click', () => t.d3 ? location.href = t.d3 : moT(t));
  return [t.n, ...t.vt.map(([n, c]) => L.tooltip({ permanent: true, direction: 'center', className: 'to thap', interactive: true }).setLatLng(c).setContent(`${esc(t.t)}<b>${esc(n)}</b>`).on('click', () => t.d3 ? location.href = t.d3 + '#' + n : moT(t, n)))] })), TI = nhan(D.ti, 'ti'), RANH = L.layerGroup(KHU.map(k => k.p)), NH = L.layerGroup(KHU.map(k => k.n));
// Khối tòa cao tầng nổi khối: chân tòa đúng vị trí, mái dời theo đúng hướng nghiêng của ảnh vệ tinh Esri ở khu đó (đông Ecopark: mái lệch đông-bắc 0,23 / 0,31 m mỗi mét cao, khớp mái tòa thật trên ảnh; tây: ảnh gần thẳng đứng, tòa đặt theo mái nên mái giữ nguyên chỗ, chân dời xuống nam 0,07 m/m để thấy tường)
map.createPane('khoi').style.zIndex = 380;
const KHOI = L.layerGroup(D.toa.flatMap(t => (t.h || []).map(([ma, cao, p]) => ({ t, ma, cao, p }))).sort((a, b) => { const k = q => q.p.reduce((s, [y, x]) => s + y * .3055 + x * .216, 0) / q.p.length; return k(b) - k(a) }).flatMap(({ t, ma, cao, p }) => {
  const T0 = p[0][1] > 105.9272, [le, ln] = T0 ? [.2314, .3055] : [0, .07], d = cao * ln / 111320, e = cao * le / 111320 / Math.cos(p[0][0] * Math.PI / 180), m = T0 ? p.map(([y, x]) => [y + d, x + e]) : p, n = p.length, mo = () => t.d3 ? location.href = t.d3 + '#' + ma : moT(t, ma);
  if (!T0) p = p.map(([y, x]) => [y - d, x - e]);
  let A = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; A += a[1] * b[0] - b[1] * a[0] }
  const mat = []; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], dx = b[1] - a[1], dy = b[0] - a[0], k = A > 0 ? 1 : -1, nx = dy * k, ny = -dx * k, l = Math.hypot(nx, ny) || 1; if ((ny * ln + nx * le) / l > .02) continue;
    const sang = .62 + .3 * nx / l; mat.push(L.polygon([a, b, m[(i + 1) % n], m[i]], { pane: 'khoi', color: `rgb(${Math.round(190 * sang)},${Math.round(118 * sang)},${Math.round(86 * sang)})`, weight: .5, fillColor: `rgb(${Math.round(236 * sang)},${Math.round(156 * sang)},${Math.round(112 * sang)})`, fillOpacity: 1 }).on('click', mo)) }
  return [...mat, L.polygon(m, { pane: 'khoi', color: '#8a5a3c', weight: .8, fillColor: '#f6ecdc', fillOpacity: 1 }).on('click', mo).bindTooltip(`${esc(t.t)} · ${esc(ma)}${t.d3 ? ' · bấm xem 3D từng tầng' : ''}`, { sticky: true })] }));
// Nhà thấp tầng nổi khối (nha-thap.json, tools/ecopark-3d/nha_thap.py): khung nhà OSM + lô nhà phố CĐT, cao minh họa; vẽ theo ô canvas từ zoom 15,5
const NHA = L.gridLayer({ pane: 'khoi', minZoom: 15.5, attribution: 'Khung nhà thấp tầng © OpenStreetMap', maxNativeZoom: 21, tileSize: 256, updateWhenZooming: false });
let NHD = null; fetch('nha-thap.json?v=2').then(r => r.json()).then(j => { NHD = j.nha.map(([h, ...d]) => { const p = []; let y = 0, x = 0; for (let i = 0; i < d.length; i += 2) { y += d[i]; x += d[i + 1]; p.push([20.9 + y / 1e6, 105.9 + x / 1e6]) } const ys = p.map(q => q[0]), xs = p.map(q => q[1]); return { h, p, b: [Math.min(...ys), Math.min(...xs), Math.max(...ys), Math.max(...xs)] } }).sort((a, b) => (b.p[0][0] * .3055 + b.p[0][1] * .216) - (a.p[0][0] * .3055 + a.p[0][1] * .216)); NHA.redraw() });
NHA.createTile = function (c) {
  const t = document.createElement('canvas'), r = devicePixelRatio > 1 ? 2 : 1; t.width = t.height = 256 * r; if (!NHD) return t;
  const g = t.getContext('2d'), z = c.z, n = 256 * 2 ** z, X = c.x * 256, Y = c.y * 256, px = ([la, lo]) => { const s = Math.sin(la * Math.PI / 180); return [((lo + 180) / 360 * n - X) * r, ((.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n - Y) * r] };
  const nw = map.unproject([X - 40, Y - 40], z), se = map.unproject([X + 296, Y + 296], z); g.lineJoin = 'round';
  for (const o of NHD) { if (o.b[0] > nw.lat || o.b[2] < se.lat || o.b[1] > se.lng || o.b[3] < nw.lng) continue;
    const T0 = o.p[0][1] > 105.9272, [le, ln] = T0 ? [.2314, .3055] : [0, .07], d = o.h * ln / 111320, e = o.h * le / 111320 / .9338, A = T0 ? o.p.map(px) : o.p.map(([y, x]) => px([y - d, x - e])), M = T0 ? o.p.map(([y, x]) => px([y + d, x + e])) : o.p.map(px), k = A.length;
    let S = 0; for (let i = 0; i < k; i++) { const a = A[i], b = A[(i + 1) % k]; S += a[0] * b[1] - b[0] * a[1] }
    for (let i = 0; i < k; i++) { const a = A[i], b = A[(i + 1) % k], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (S > 0 ? dy : -dy) / l, ny = (S > 0 ? -dx : dx) / l; if (ny * -ln + nx * le > .02) continue;
      const sg = .62 + .3 * nx; g.fillStyle = `rgb(${236 * sg | 0},${214 * sg | 0},${188 * sg | 0})`; g.strokeStyle = `rgba(120,90,60,.6)`; g.lineWidth = .6 * r; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...M[(i + 1) % k]); g.lineTo(...M[i]); g.closePath(); g.fill(); g.stroke() }
    g.fillStyle = '#c9634a'; g.strokeStyle = '#7d3a2a'; g.lineWidth = .7 * r; g.beginPath(); M.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fill(); g.stroke() }
  return t };
NHA.addTo(map); RANH.addTo(map); NH.addTo(map); KHOI.addTo(map); TOA.addTo(map); TI.addTo(map);
const toan = () => map.fitBounds(D.toan, { paddingTopLeft: [6, 10], paddingBottomRight: [6, innerWidth < 600 ? 120 : 76] });
const muc = () => { const z = map.getZoom(), e = $('#map'); e.classList.toggle('xa', z < 15.6); e.classList.toggle('gan', z >= 17.75); e.classList.toggle('thay', z >= 17.25); e.classList.toggle('lohien', z >= 18.25); D.toa.forEach(t => t.n.setLatLng(z < 15.6 && t.x || t.c)) }; map.on('zoomend', muc); toan(); muc();
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const kieu = () => KHU.forEach(k => k.p.setStyle(k === chon ? { color: '#e31b23', weight: 3.5 } : { color: '#ffd34d', weight: 1.6 }));

// ---------- đổi nền: sa bàn phân lô | ảnh vệ tinh | quy hoạch 1/500
const doi = v => { nen = v; pcTat(); KHU.forEach(k => v === 'sb' ? k.o.addTo(map) : k.o.remove()); v === 'qh' ? QH.addTo(map) : QH.remove(); for (const [id, x] of [['#bm', 'sb'], ['#bv', 'vt'], ['#bq', 'qh']]) { $(id).classList.toggle('on', x === v); $(id).setAttribute('aria-pressed', x === v) } $('#mo').hidden = v === 'vt' };
$('#bm').onclick = () => doi('sb'); $('#bv').onclick = () => doi('vt'); $('#bq').onclick = () => doi('qh');
$('#mo input').oninput = e => { const v = e.target.value / 100; KHU.forEach(k => k.o.setOpacity(v)); QH.setOpacity(v) };
$('#bt').onclick = e => { const on = map.hasLayer(TI); [TI, TOA].forEach(x => on ? x.remove() : x.addTo(map)); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on) };
$('#br').onclick = toan; doi('sb');

// ---------- thẻ khu
const ten = a => ({ 'dao-jade': 'Đảo Jade', 'dao-sapphire': 'Đảo Sapphire', 'dao-topaz': 'Đảo Topaz', 'dao-asteria': 'Đảo Asteria', 'dao-emerald': 'Đảo Emerald', 'dao-starlight': 'Đảo Starlight' }[a]);
// ảnh phối cảnh chủ đầu tư theo khu (Drive "1. ECOPARK HƯNG YÊN / THẤP TẦNG / BIỆT THỰ ĐẢO", 26/12/2026)
const PHOI = { dao: [['dao-tong-quan', 'Toàn cảnh Biệt thự Đảo'], ['dao-ven-ho', 'Biệt thự ven mặt nước'], ['dao-du-thuyen', 'Nhìn từ du thuyền'], ['dao-ban-cong', 'Ban công nhìn ra hồ'], ['dao-loi-vao', 'Lối vào biệt thự'], ['dao-pho-noi-khu', 'Đường nội khu'], ['dao-tieu-canh', 'Tiểu cảnh nội khu']] };
const nutPhoi = k => (PHOI[k.id] || []).map(([a, t]) => `<button type="button" data-z="phoi-canh/${a}.webp?v=1" data-t="${esc(t)} (phối cảnh chủ đầu tư)">${esc(t)}</button>`).join('');
const nutAnh = k => k.anh.map(a => `<button type="button" data-z="goc/${a}.jpg?v=3" data-t="Mặt bằng ${esc(ten(a) || k.t)}">Mặt bằng ${esc(ten(a) || 'phân lô')}</button>`).join('');
const nutMB = (t, n) => t.mb.slice(0, n).map((m, i) => `<button type="button" data-mb="${t.id}" data-i="${i}">${esc(m[1])}</button>`).join('');
function the() {
  const k = chon;
  if (toa) { $('#card').innerHTML = `<b class="m">${esc(toa.t)}</b><dl><div><dt>Loại hình</dt><dd>Chung cư</dd></div><div><dt>Mặt bằng</dt><dd>${toa.mb.length} bản vẽ</dd></div><div style="grid-column:1/-1"><dt>Ghi chú</dt><dd>${esc(toa.g)}</dd></div></dl><div class="mbg">${nutMB(toa)}</div>${toa.d3 ? `<p style="margin:12px 0 0"><a class="nut r" href="${toa.d3}">Xem sa bàn 3D ${esc(toa.t)}: từng tầng, từng căn</a></p>` : ''}<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi căn hộ ${esc(toa.t)} qua Zalo</a></p>`; return }
  $('#card').innerHTML = !k ? '<h3>Bấm vào một khu trên sa bàn</h3><p class="mut" style="margin:0">Phóng to để đọc mã căn, hướng và diện tích in trên mặt bằng phân lô. Bấm tên khu để xem thông số và mở bản gốc.</p>'
    : `<b class="m">${esc(k.t)}</b><dl><div><dt>Quy mô</dt><dd>${esc(k.so)}</dd></div><div><dt>Sản phẩm</dt><dd>${esc(k.sp)}</dd></div><div><dt>Diện tích đất</dt><dd>${esc(k.dt)}</dd></div><div><dt>Ghi chú</dt><dd>${esc(k.g)}</dd></div></dl><div class="mbg">${nutAnh(k)}</div>${PHOI[k.id] ? `<p class="mut" style="margin:10px 0 4px">Ảnh phối cảnh</p><div class="mbg">${nutPhoi(k)}</div>` : ''}<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi căn ${esc(k.t)} qua Zalo</a></p>`;
}
// chọn tòa chung cư: bay tới, hiện thẻ có nút mở mặt bằng tầng
function moT(t, thap) { dau = Math.max(0, t.mb.findIndex(m => thap && new RegExp('^(Tháp |Tầng điển hình tháp .*)?' + thap + '\\b').test(m[1]))); toa = t; chon = null; kieu(); the(); chips(); luoiT(t); window.__track?.('xem_can'); if (t.c) bay(t) }
function mo(id, bayToi) { toa = null; chon = THEO.get(id); if (!chon) return; kieu(); the(); chips(); window.__track?.('xem_can'); if (bayToi) { scrollTo({ top: 0, behavior: 'smooth' }); map.fitBounds(chon.khung, { padding: [14, 14], maxZoom: 19 }) } }
const chips = () => { $('#khu').innerHTML = KHU.map(k => `<button type="button" data-khu="${k.id}" aria-pressed="${k === chon}" class="${k === chon ? 'on' : ''}">${esc(k.t)}</button>`).join('') };
$('#dsKhu').innerHTML = KHU.map(k => `<article><h3>${esc(k.t)}</h3><p><b>${esc(k.so)}.</b> ${esc(k.sp)}. ${esc(k.dt)}.</p><button type="button" data-khu="${k.id}">Xem trên sa bàn</button></article>`).join('');
const anhMB = (u, w) => `srcset="can-ho/nho/${u}.webp ${Math.min(760, w)}w, can-ho/${u}.webp ${w}w" sizes="(max-width:600px) 92vw, (max-width:900px) 46vw, 400px"`;
function luoiT(t) {
  $('#dsToa').innerHTML = D.toa.map(x => `<button type="button" data-toa="${x.id}" aria-pressed="${x === t}" class="${x === t ? 'on' : ''}">${esc(x.t)}</button>`).join('');
  $('#toaG').innerHTML = esc(t.g) + (t.d3 ? ` <a href="${t.d3}"><b>Xem sa bàn 3D ${esc(t.t)} từng tầng, từng căn</b></a>` : '');
  $('#dsCH').innerHTML = t.mb.map((m, i) => `<button type="button" class="anh" data-mb="${t.id}" data-i="${i}"><img src="can-ho/nho/${m[0]}.webp" ${anhMB(m[0], m[2])} width="${m[2]}" height="${m[3]}" loading="lazy" alt="Mặt bằng căn hộ ${esc(t.t)} Ecopark, ${esc(m[1])}"><span>${esc(m[1])}</span></button>`).join('');
}
luoiT(D.toa.find(t => t.id === 'sky-oasis'));
$('#dsMB').innerHTML = KHU.flatMap(k => k.anh.map(a => `<button type="button" class="anh" data-z="goc/${a}.jpg?v=3" data-t="Mặt bằng ${esc(ten(a) || k.t)}"><img src="goc/nho/${a}.webp?v=3" data-net="goc/${a}.jpg?v=3" loading="lazy" alt="Mặt bằng phân lô ${esc(ten(a) || k.t)} Ecopark"><span>${esc(ten(a) || k.t)}</span></button>`)).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-khu]'); if (b) mo(b.dataset.khu, 1); const x = e.target.closest('[data-toa]'); if (x) luoiT(D.toa.find(t => t.id === x.dataset.toa)) });

// ---------- phóng to bản vẽ
const P = $('#phong'), pi = P.querySelector('img'); let rong = 0, tro = null;
const chonTang = P.querySelector('select');
const moAnh = (u, t, e, ds) => { tro = e; chonTang.hidden = !ds; P.classList.toggle('tang2', !!ds); P.querySelector('b').textContent = t; pi.alt = t; pi.onload = () => { const w = P.querySelector('.cu'); rong = Math.min(w.clientWidth, w.clientHeight * pi.naturalWidth / pi.naturalHeight); pi.style.width = rong + 'px' }; pi.removeAttribute('src'); pi.src = u; P.hidden = false; document.body.style.overflow = 'hidden'; P.querySelector('[data-d]').focus() };
const moMB = (id, i, e) => { const t = D.toa.find(x => x.id === id), m = t.mb[i]; chonTang.innerHTML = t.mb.map((x, j) => `<option value="${j}"${j === +i ? ' selected' : ''}>${esc(x[1])}</option>`).join(''); chonTang.dataset.t = id; moAnh(`can-ho/${m[0]}.webp`, t.t, e || tro, t.mb) };
chonTang.onchange = () => moMB(chonTang.dataset.t, chonTang.value);
const dong = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { rong = Math.max(200, Math.min(6200, rong * b.dataset.k)); pi.style.width = rong + 'px' } else dong() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dong() });
document.addEventListener('click', e => { const z = e.target.closest('[data-z]'); if (z) moAnh(z.dataset.z, z.dataset.t, z); const b = e.target.closest('[data-mb]'); if (b) moMB(b.dataset.mb, b.dataset.i, b) });
// thẻ tóm tắt nổi trên sa bàn: tòa chung cư thì nút mở thẳng mặt bằng
document.addEventListener('click', e => { const x = e.target.closest('.bc-tom .x'); if (x && toa) { e.stopPropagation(); e.preventDefault(); const mo2 = () => moMB(toa.id, dau, x); document.fullscreenElement ? document.exitFullscreen().then(mo2, mo2) : mo2() } }, true);

// ---------- tìm khu, tòa, tiện ích
const DS = [...KHU.map(k => ({ n: k.t, l: 'Khu thấp tầng', k })), ...D.toa.map(t => ({ n: 'Chung cư ' + t.t, l: 'Chung cư', t })), ...D.ti.map(t => ({ n: t.t, l: 'Địa điểm trong khu', t }))];
const toi = x => { const q = $('#q'); q.value = x.n; q.blur(); if (x.k) mo(x.k.id, 1); else if (x.t.mb) { scrollTo({ top: 0, behavior: 'smooth' }); moT(x.t) } else { scrollTo({ top: 0, behavior: 'smooth' }); bay(x.t) } };
const MAY = window.TTM && TTM.tao(DS, x => [[x.n, 10, 1], [x.l, 4], [x.k && x.k.sp, 3]]);
if (MAY) TTM.goiY($('#q'), { gan: 'Có phải anh/chị tìm:', lay: q => { const r = MAY.tim(q); return { kieu: r.kieu, ds: r.ds.slice(0, 7).map(x => ({ ten: x.n, phu: x.l, x })) } }, chon: o => toi(o.x) });
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), r = MAY && MAY.tim(q.value).ds[0]; if (r) { q.setCustomValidity(''); toi(r) } else { q.setCustomValidity('Chưa thấy khu này. Thử gõ Marina, Mimosa, Vườn Tùng, Sky Oasis.'); q.reportValidity() } };
$('#q').addEventListener('input', e => e.target.setCustomValidity(''));
the(); chips();
new MutationObserver(() => { const x = document.querySelector('.bc-tom .x'); const c = toa ? 'Xem mặt bằng căn hộ' : 'Xem thông tin khu'; if (x && x.textContent !== c) x.textContent = c }).observe($('#khung'), { childList: true, subtree: true });
window.__ecopark = { map, mo, doi, moT, D };
// Thanh phân khu ngang trên sa bàn: thấp tầng theo ABC rồi cao tầng theo ABC; bấm là bay tới khu, thông tin khu hiện ở phần dưới
{ const so = (a, b) => a.t.localeCompare(b.t, 'vi'),
    soKhu = k => (Array.isArray(k.lo) && k.lo.length) ? k.lo.length : (((k.so || '').match(/^(\d+)\s*(?:lô|căn|ô)(?![a-zà-ỹ])/i) || [])[1] | 0),
    d = document.createElement('div'); d.className = 'dsk'; d.setAttribute('role', 'toolbar'); d.setAttribute('aria-label', 'Các phân khu Ecopark');
  d.innerHTML = `<b>Thấp tầng</b>${[...KHU].sort(so).map(k => `<button type="button" data-k="${k.id}">${esc(k.t)}${soKhu(k) ? ` <i class="sl">${soKhu(k)}</i>` : ''}</button>`).join('')}<i class="xd"></i><b>Cao tầng</b>${[...D.toa].sort(so).map(t => `<button type="button" data-t="${esc(t.t)}">${esc(t.t)}${t.d3 ? ' <i>3D</i>' : ''}</button>`).join('')}`;
  $('#khung').append(d); L.DomEvent.disableClickPropagation(d); L.DomEvent.disableScrollPropagation(d);
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    d.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on');
    if (!$('#pcMap').hidden) doi(nen);
    if (b.dataset.k) { mo(b.dataset.k); const k = THEO.get(b.dataset.k); map.fitBounds(k.khung, { padding: [40, 40], maxZoom: k.lo ? 19.25 : 18 }) }
    else { const t = D.toa.find(x => x.t === b.dataset.t); if (t.d3) { location.href = t.d3; return } moT(t); if (t.h && t.h.length) map.fitBounds(t.h.flatMap(h => h[2]), { padding: [90, 90], maxZoom: 18 }) } };
  new MutationObserver(() => { const n = (chon && `[data-k="${chon.id}"]`) || (toa && `[data-t="${toa.t}"]`), b = n && d.querySelector(n); d.querySelectorAll('.on').forEach(x => x !== b && x.classList.remove('on')); if (b && !b.classList.contains('on')) { b.classList.add('on'); b.scrollIntoView({ block: 'nearest', inline: 'center' }) } }).observe($('#card'), { childList: true }) }

// ---------- Phối cảnh tổng thể của chủ đầu tư: nhãn khu, tòa đặt lên ảnh, bấm mở như trên sa bàn
let pcM = null; const pcK = $('#pcMap');
function pcTat() { g3Tat();  $('#pcMap').hidden = true; $('#bp').classList.remove('on'); $('#bp').setAttribute('aria-pressed', false); $('#mo').hidden = nen === 'vt' }
function pcBat() {
  for (const id of ['#bm', '#bv', '#bq']) { $(id).classList.remove('on'); $(id).setAttribute('aria-pressed', false) }
  $('#bp').classList.add('on'); $('#bp').setAttribute('aria-pressed', true); $('#mo').hidden = true; pcK.hidden = false;
  if (pcM) { pcM.invalidateSize(); return }
  const P = D.pc, B = [[-P.h, 0], [0, P.w]], xy = ([x, y]) => [-y, x];
  pcM = L.map(pcK, { crs: L.CRS.Simple, minZoom: -3, maxZoom: 1.5, zoomSnap: .25, zoomDelta: .5, zoomControl: false, attributionControl: true, maxBounds: B, maxBoundsViscosity: .8 });
  pcM.attributionControl.setPrefix('').addAttribution('Phối cảnh tổng thể © Ecopark');
  L.imageOverlay(P.anh, B, { alt: 'Phối cảnh tổng thể khu đô thị Ecopark' }).addTo(pcM);
  let net = null; const xem = () => { if (!net && pcM.getZoom() > -1.4) net = L.imageOverlay(P.net, B).addTo(pcM) }; pcM.on('zoomend', xem);
  // viền phân khu, lô thấp tầng, chân tòa ốp lên phối cảnh (tools/ecopark-3d/pc_vung.py): bấm vùng mở thẻ khu, rê chuột sáng vùng
  for (const k of KHU) for (const r of (P.v || {})[k.id] || []) L.polygon(r.map(xy), { color: '#ffd34d', weight: 2, opacity: .95, fillColor: '#ffd34d', fillOpacity: .08, dashArray: '6 4' })
    .on('mouseover', e => e.target.setStyle({ fillOpacity: .28, weight: 3 })).on('mouseout', e => e.target.setStyle({ fillOpacity: .08, weight: 2 })).on('click', () => mo(k.id)).bindTooltip(esc(k.t), { sticky: true }).addTo(pcM);
  for (const [id, ds] of Object.entries(P.lo || {})) ds.forEach(([m, dt, r]) => L.polygon(r.map(xy), { color: '#7a4a1c', weight: 1, fillColor: '#f6c78e', fillOpacity: .55 }).bindTooltip(`<b>${esc(m)}</b> · ${esc(dt)} m²`, { sticky: true }).on('click', () => mo(id)).addTo(pcM));
  for (const t of D.toa) for (const [n, r] of (P.ct || {})[t.t] || []) L.polygon(r.map(xy), { color: '#e31b23', weight: 1.5, fillColor: '#e31b23', fillOpacity: .18 }).bindTooltip(`${esc(t.t)} · ${esc(n)}`, { sticky: true }).on('click', () => t.d3 ? location.href = t.d3 + '#' + n : moT(t, n)).addTo(pcM);
  for (const k of KHU) { const p = P.k[k.id]; if (p) L.tooltip({ permanent: true, direction: 'center', className: 'pck', interactive: true }).setLatLng(xy(p)).setContent(esc(k.t.length > 14 ? k.t.replace(/^(Biệt thự|Nhà phố) /, '') : k.t)).on('click', () => { mo(k.id); window.__track?.('xem_can') }).addTo(pcM) }
  for (const t of D.toa) { const ds = P.t[t.t]; if (!ds || /Boutique|Thủy Tiên/.test(t.t)) continue; const x = ds.reduce((s, d) => s + d[1], 0) / ds.length, y = t.t === 'Rừng Cọ' ? ds[0][2] - 260 : Math.max(...ds.map(d => d[2])) + 70;
    const moTo = n => t.d3 ? location.href = t.d3 + (n ? '#' + n : '') : moT(t, n);
    L.tooltip({ permanent: true, direction: 'center', className: 'pct', interactive: true }).setLatLng(xy([x, y])).setContent(esc(t.t) + (t.d3 ? ' <b>3D</b>' : '')).on('click', () => moTo()).addTo(pcM);
    if (ds.length > 1 || ds[0][0]) ds.forEach(([n, a, b]) => n && L.circleMarker(xy([a, b]), { radius: 6, color: '#fff', weight: 2, fillColor: '#e31b23', fillOpacity: 1 }).bindTooltip(`${esc(t.t)} · ${esc(n)}`, { direction: 'top' }).on('click', () => moTo(n)).addTo(pcM)) }
  // phủ kín màn hình (không để mảng trắng), tâm đặt ở vùng xây dựng phía trên, không rơi vào rừng dưới
  const pcVe = () => pcM.setView([-(P.h * 0.42), P.w * 0.5], pcM.getBoundsZoom(B, true));
  pcVe();
  // bàn phím kéo / phóng cho phối cảnh
  const NUT = [['＋', () => pcM.setZoom(pcM.getZoom() + .6)], ['▲', () => pcM.panBy([0, -140])], ['－', () => pcM.setZoom(pcM.getZoom() - .6)],
    ['◀', () => pcM.panBy([-170, 0])], ['⌂', pcVe], ['▶', () => pcM.panBy([170, 0])], ['', 0], ['▼', () => pcM.panBy([0, 140])], ['', 0]];
  const pad = document.createElement('div'); pad.id = 'pcPad';
  pad.innerHTML = NUT.map(([c, f]) => f === 0 ? '<span></span>' : `<button type="button" aria-label="${c}">${c}</button>`).join('');
  pcK.appendChild(pad); L.DomEvent.disableClickPropagation(pad); L.DomEvent.disableScrollPropagation(pad);
  const bam = NUT.filter(n => n[1] !== 0);
  [...pad.querySelectorAll('button')].forEach((b, i) => { b.onclick = bam[i][1] });
}
$('#bp').onclick = () => pcK.hidden ? pcBat() : doi(nen);

// ---------- 3D xoay: toàn khu trên ảnh vệ tinh, xoay, nghiêng xem các tòa (assets/sa-ban-cc.js); bấm tòa mở sa bàn 3D từng tầng của khu
let G3 = null;
function g3Tat() { $('#g3').hidden = true; $('#b3').classList.remove('on'); $('#b3').setAttribute('aria-pressed', false) }
async function g3Bat() {
  pcTat(); $('#g3').hidden = false; $('#b3').classList.add('on'); $('#b3').setAttribute('aria-pressed', true); $('#mo').hidden = true;
  if (G3) return;
  const [{ taoSaBan }, H] = await Promise.all([import('/assets/sa-ban-cc.js?v=39'), fetch('toan-khu-3d.json?v=13').then(r => r.json())]);
  try {
    G3 = taoSaBan($('#g3'), H, { ten: 'Sa bàn 3D toàn khu Ecopark: các tòa cao tầng và nhà thấp tầng trên ảnh vệ tinh', nha: 'nha-thap.json?v=2', xa: 2.6, coChu: 4, toMauLoai: false, goc: [.55, .62, -.7],
      vt: [[15, 3, -4, 6], [17, 5, -2, 4]],
      onToa: k => { const x = k && H.kt[k]; if (x && x.d3) location.href = x.d3; else if (k) G3.chon(k) } });
    $('#g3').insertAdjacentHTML('beforeend', '<p class="g3g">Kéo để xoay, chụm hoặc cuộn để phóng to. Bấm vào tòa để mở sa bàn 3D từng tầng. Khối tòa, nhà thấp tầng (khung nhà © OpenStreetMap), chiều cao minh họa; ảnh vệ tinh © Esri.</p>');
    g3Pad();
  } catch (e) { $('#g3').innerHTML = '<p class="g3g">Máy này không chạy được 3D.</p>' }
}
// Bàn phím điều khiển trên sa bàn 3D (cho người không quen kéo chuột): gọi G3.dk(xoay, nghiêng, zoom, rê ngang, rê dọc). Bấm giữ thì lặp.
function g3Pad() {
  if ($('#g3dk')) return;
  const nut = [['xoay trái', '↺', [.16, 0, 1, 0, 0]], ['nghiêng lên', '▲', [0, -.12, 1, 0, 0]], ['xoay phải', '↻', [-.16, 0, 1, 0, 0]],
    ['sang trái', '◀', [0, 0, 1, -70, 0]], ['về giữa', '⟳', 'reset'], ['sang phải', '▶', [0, 0, 1, 70, 0]],
    ['phóng to', '＋', [0, 0, .86, 0, 0]], ['nghiêng xuống', '▼', [0, .12, 1, 0, 0]], ['thu nhỏ', '－', [0, 0, 1.16, 0, 0]]];
  const pad = document.createElement('div'); pad.id = 'g3dk';
  pad.innerHTML = '<style>#g3dk{position:absolute;left:14px;bottom:16px;z-index:9;display:grid;grid-template-columns:repeat(3,38px);gap:6px}#g3dk button{width:38px;height:38px;border:0;border-radius:9px;background:rgba(255,255,255,.95);color:#1d2023;font-size:18px;line-height:1;box-shadow:0 3px 10px rgba(0,0,0,.25);cursor:pointer;touch-action:none;display:flex;align-items:center;justify-content:center}#g3dk button:active{background:#e31b23;color:#fff}@media(max-width:700px){#g3dk{left:auto;right:12px;bottom:84px;grid-template-columns:repeat(3,34px);gap:5px}#g3dk button{width:34px;height:34px;font-size:16px}}</style>'
    + nut.map(([t, c]) => `<button type="button" aria-label="${t}">${c}</button>`).join('');
  $('#g3').appendChild(pad);
  pad.querySelectorAll('button').forEach((b, i) => {
    const a = nut[i][2]; let tm = 0, rp = 0;
    const lam = () => a === 'reset' ? G3.khu() : G3.dk(...a);
    const batDau = e => { e.preventDefault(); lam(); if (a === 'reset') return; clearTimeout(tm); tm = setTimeout(() => rp = setInterval(lam, 80), 320); };
    const dung = () => { clearTimeout(tm); clearInterval(rp); };
    b.addEventListener('pointerdown', batDau); b.addEventListener('pointerup', dung); b.addEventListener('pointerleave', dung); b.addEventListener('pointercancel', dung);
  });
}
$('#b3').onclick = () => $('#g3').hidden ? g3Bat() : doi(nen);
