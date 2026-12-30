import { lopVeTinh } from '/assets/mat-nuoc.js?v=17';
// Sa bàn Vinhomes Golden Avenue Móng Cái, phân khu Asia Vibe (Leaflet + Esri World Imagery), dùng chung cách dựng với Vincom Shophouse Royal Park
// du-lieu.json, nen-mat-bang.json do tools/build_golden_avenue.py dựng: 746 căn {m mã, u khu phố theo màu sơ đồ, k lk|sh|sl|dl|sv, d diện tích đất (đúng số in trên sơ đồ chủ đầu tư, KHÔNG làm tròn), r đường theo mã căn, h hướng phía đường (độ), p hình lô, c tâm, t [góc chữ, dài, rộng mét]}
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"TC3-28":{"tt":"con|check|ban","gia":4500}}} – gia tính theo triệu. KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(u); return r.json() });
const [D, N, Q] = await Promise.all([tai('du-lieu.json?v=1'), tai('nen-mat-bang.json?v=1'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const so0 = x => x.toLocaleString('vi-VN');
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), QH = Q.can || {};
const LOAI = { lk: 'Liền kề', sh: 'Shophouse', sl: 'Biệt thự song lập', dl: 'Biệt thự đơn lập', sv: 'Shop villa' };
const KHU = { at: ['Ẩm thực Việt – Trung', '#ffc48f', '#f7c69c'], xt: ['Trường Xuân Thọ', '#8fdcff', '#9bd3ec'], pt: ['Phố Tây Thương Cảng', '#f58cf7', '#ea82ec'], hn: ['Hà Nội phố', '#a886ff', '#a585ff'], ff: ['Fast food & dessert', '#8df0a4', '#98e8a9'], ti: ['Dịch vụ tiện ích', '#d0fb7a', '#c7ee7f'], mt: ['Mua sắm miễn thuế, OCOP', '#ff928e', '#ee8784'] };
const CO = [['54 – 60 m²', 0, 60], ['67,5 – 75 m²', 60.01, 75], ['77,5 – 100 m²', 75.01, 100], ['100,5 – 160 m²', 100.01, 160], ['Trên 160 m²', 160.01, 1e9]], nhomD = c => CO.findIndex(x => c.d >= x[1] && c.d <= x[2]);
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const HG = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'], nhomH = h => h == null ? -1 : Math.round(h / 45) % 8;
const tenH = c => c.h == null ? '' : HG[nhomH(c.h)];
const gia = g => g >= 1000 ? so0(Math.round(g / 10) / 100) + ' tỷ' : so0(g) + ' tr';

const m2 = v => so0(v) + ' m²';

// ---------- bản đồ
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 14, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
lopVeTinh(L, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('mb').style.zIndex = 350; map.createPane('mba').style.zIndex = 351;
// nền "Mặt bằng" vẽ lại theo sơ đồ chủ đầu tư, nét ở mọi mức phóng
const RN = L.svg({ pane: 'mb', padding: .5 }), MAUNEN = { duong: '#7a7a7a', he: '#b9b9b9', loi: '#dfe9cf', xanh: '#cfe6a0', giai: '#a9b68c', truong: '#f6e3c4' };
const MB = L.layerGroup([...Object.entries(MAUNEN).flatMap(([k, mau]) => N[k].map(p => L.polygon(p, { renderer: RN, pane: 'mb', interactive: false, smoothFactor: .4, stroke: k === 'he', color: '#f4f4f4', weight: 1, fillColor: mau, fillOpacity: 1 }))), ...N.anh.map(([u, k]) => L.imageOverlay(u + '?v=1', k, { pane: 'mba' }))]);
let chon = null, xemMB = false; const loc = { k: null, u: null, h: null, d: null };
const hop = c => (loc.k == null || c.k === loc.k) && (loc.u == null || c.u === loc.u) && (loc.h == null || nhomH(c.h) === loc.h) && (loc.d == null || nhomD(c) === loc.d);
const coLoc = () => loc.k != null || loc.u != null || loc.h != null || loc.d != null;
let manh = 1;
const R = L.canvas({ padding: .3 });
const kieu = c => {
  const q = QH[c.m], t = q && TT[q.tt], on = hop(c), s = c === chon;
  return { renderer: R, smoothFactor: 0, color: s ? '#e31b23' : on ? (xemMB ? '#1d2023' : '#fff') : '#cfd4d8', weight: s ? 4 : (on ? (xemMB ? .4 : 1) : .6) * manh, opacity: on || s ? 1 : .35, fillColor: t ? t[1] : KHU[c.u][xemMB ? 2 : 1], fillOpacity: s ? .25 : !on ? (xemMB ? .25 : .03) : t ? .7 : xemMB ? 1 : .42 };
};
for (const c of CAN) c.o = L.polygon(c.p, kieu(c)).addTo(map).on('click', () => mo(c.m));
// chữ mã căn vẽ bằng canvas, xoay theo lô như bản vẽ, để hơn 500 căn vẫn mượt trên điện thoại
const Chu = L.Layer.extend({
  onAdd(m) { this.e = L.DomUtil.create('canvas', 'chu leaflet-zoom-hide', m.getPanes().tooltipPane); m.on('moveend zoomend resize', this.ve, this); this.ve() },
  onRemove(m) { window.Nhay?.go(this.e); this.e.remove(); m.off('moveend zoomend resize', this.ve, this) },
  ve() {
    const m = this._map; if (!m) return; const s = m.getSize(), dp = Math.min(devicePixelRatio || 1, 2), e = this.e, P = Math.round(s.x * .25), g = e.getContext('2d');
    const W = s.x + 2 * P, H = s.y + 2 * P; e.width = W * dp; e.height = H * dp; e.style.width = W + 'px'; e.style.height = H + 'px';
    const o = m.containerPointToLayerPoint([-P, -P]); L.DomUtil.setPosition(e, o); window.Nhay?.moi(e);
    g.setTransform(dp, 0, 0, dp, 0, 0); const z = m.getZoom(), k = 2 ** z * 256 / (40075016.69 * Math.cos(21.53 * Math.PI / 180));
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (z >= (xemMB ? 16.6 : 17.4)) for (const d of xemMB ? D.duong.concat(D.nhan.map(x => ({ ...x, g: 0 }))) : D.duong) { const toi = /^Đất /.test(d.t), a = m.latLngToLayerPoint(d.p), f = Math.min(xemMB ? 24 : 15, (xemMB ? 5.2 : 3.6) * k * (toi ? .8 : 1)); if (f < 6) continue; g.save(); g.translate(a.x - o.x, a.y - o.y); g.rotate(d.g * Math.PI / 180); g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.6)'; if (!xemMB) g.strokeText(d.t, 0, 0); g.fillStyle = toi ? '#4a4f55' : '#fff'; g.fillText(d.t, 0, 0); g.restore() }
    for (const c of CAN) {
      const q = QH[c.m], cg = q && q.gia && q.tt !== 'ban'; if (!hop(c) && c !== chon) continue;
      const a = m.latLngToLayerPoint(c.c), x = a.x - o.x, y = a.y - o.y; if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      if (cg) { const t = gia(q.gia), n = Math.max(6, Math.min(12, 12 * 2 ** ((z - 18.75) * .75)));   // thu nhỏ bản đồ thì ô giá nhỏ theo (anh Hiếu 23/12/2026)
        g.font = `700 ${n}px "Be Vietnam Pro",sans-serif`; const w = g.measureText(t).width + n * .84; if (z < 17.5) { g.fillStyle = TT[q.tt][1]; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); continue } g.fillStyle = '#fff'; g.strokeStyle = TT[q.tt][1]; g.lineWidth = n / 6; g.fillRect(x - w / 2, y - n * .75, w, n * 1.5); g.strokeRect(x - w / 2, y - n * .75, w, n * 1.5); g.fillStyle = '#1d2023'; g.fillText(t, x, y + .5); if (c !== chon) window.Nhay?.o(e, g, x - w / 2, y - n * .75, w, n * 1.5, q.tt, t, n); continue }
      const [goc, dai, rong] = c.t, w = c.m.length * .62, f1 = Math.min(rong * k * .62, dai * k * .9 / w, 22), f2 = Math.min(f1, rong * k * .3), f3 = Math.min(f1, rong * k * .42), so = f3 >= 6 ? 2 : 1, f = so === 2 ? f3 : f1; if (f < 5.6) continue;
      const dong = so === 2 ? [c.m, m2(c.d)] : [c.m];
      g.save(); g.translate(x, y); g.rotate(goc * Math.PI / 180); g.lineWidth = Math.max(2, f * .26); g.strokeStyle = 'rgba(0,0,0,.78)'; g.fillStyle = xemMB && !q ? '#14181c' : '#fff';
      dong.forEach((t, i) => { let s = i ? f * .84 : f; g.font = `${i ? 600 : 800} ${s}px "Be Vietnam Pro",sans-serif`; const r = g.measureText(t).width / (dai * k * .94); if (r > 1) { s /= r; g.font = `${i ? 600 : 800} ${s}px "Be Vietnam Pro",sans-serif` } const yy = (i - (dong.length - 1) / 2) * f * 1.08; if (!xemMB || q) g.strokeText(t, 0, yy); g.fillText(t, 0, yy) }); g.restore();
    }
  }
});
const CHU = new Chu().addTo(map);
document.fonts?.load('700 12px "Be Vietnam Pro"').then(() => CHU.ve());
const tip = (p, cls, h) => L.tooltip({ permanent: true, direction: 'center', className: cls, interactive: false }).setLatLng(p).setContent(h);
const TI = L.layerGroup(D.tienIch.map(t => tip(t.p, 'ti', (t.n ? `<b>${t.n}</b>` : '') + esc(t.t)))).addTo(map);
const khungLo = L.latLngBounds(D.khung), toan = () => map.fitBounds(khungLo, { padding: [10, 10] });
const muc = () => { const z = map.getZoom(), e = $('#map'); e.classList.toggle('xa', z < 17); e.classList.toggle('gan', z >= 18.5); const w = z < 16.5 ? .4 : z < 17.75 ? .7 : 1; if (w !== manh) { manh = w; CAN.forEach(c => c.o.setStyle(kieu(c))) } };
map.on('zoomend', muc); toan(); muc();
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const ve = () => { CAN.forEach(c => c.o.setStyle(kieu(c))); CHU.ve() };

const doiNen = v => { xemMB = v; $('#bm').classList.toggle('on', v); $('#bv').classList.toggle('on', !v); $('#map').classList.toggle('mb', v); v ? MB.addTo(map) : MB.remove(); ve() };
$('#bm').onclick = () => doiNen(true); $('#bv').onclick = () => doiNen(false);
$('#bt').onclick = e => { const on = map.hasLayer(TI); on ? TI.remove() : TI.addTo(map); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on) };
$('#br').onclick = toan;
const kh = $('#khung'); if (!kh.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kh.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to' });

// ---------- thẻ căn
function the() {
  const c = chon;
  if (!c) { $('#card').innerHTML = '<h3>Bấm vào một căn trên sa bàn</h3><p class="mut" style="margin:0">Xem mã căn, diện tích đất, loại hình, khu phố, đường trước nhà và hướng. Màu trên sa bàn là khu phố, giống sơ đồ chủ đầu tư.</p>'; return }
  const q = QH[c.m], t = q && TT[q.tt];
  $('#card').innerHTML = `<b class="m">${c.m}</b>${t ? `<span class="tt ${q.tt}">${t[0]}${q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : ''}</span>` : ''}
<dl><div><dt>Diện tích đất</dt><dd>${m2(c.d)}</dd></div><div><dt>Loại hình</dt><dd>${LOAI[c.k]}</dd></div><div><dt>Khu phố</dt><dd>${KHU[c.u][0]}</dd></div>
<div><dt>Đường</dt><dd>${esc(c.r)}</dd></div><div><dt>Hướng phía đường</dt><dd>${tenH(c)}</dd></div></dl>
<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi giá căn ${c.m} qua Zalo</a></p>`;
}
function mo(ma, bay) {
  const c = THEO.get(ma); if (!c) return; const cu = chon; chon = c; cu?.o.setStyle(kieu(cu)); c.o.setStyle(kieu(c)); c.o.bringToFront(); CHU.ve(); the(); danhDau(); window.__track?.(bay ? 'tim_can' : 'xem_can');
  if (bay) { $('#sa-ban').scrollIntoView(); map.setView(c.c, Math.max(map.getZoom(), 19.5)) }
  else if (innerWidth > 900) $('#panel').scrollTop = 0;
}

// ---------- lọc
const nut = (el, ds, khoa) => { el.innerHTML = ds.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) dat(khoa, loc[khoa] === b.dataset.v || loc[khoa] === +b.dataset.v ? null : khoa === 'h' || khoa === 'd' ? +b.dataset.v : b.dataset.v) } };
const dat = (khoa, v) => { loc[khoa] = v; for (const [id, k] of [['#loai', 'k'], ['#khu', 'u'], ['#huong', 'h'], ['#dt', 'd']]) [...$(id).children].forEach(x => { const on = loc[k] != null && String(loc[k]) === x.dataset.v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }); hien = 100; ve(); dem(); veBang() };
nut($('#loai'), Object.entries(LOAI).map(([k, l]) => [l, k]), 'k');
nut($('#khu'), Object.entries(KHU).map(([k, n]) => [`<i style="background:${n[1]}"></i>${n[0]}`, k]), 'u');
nut($('#dt'), CO.map((x, i) => [x[0], i]), 'd');
nut($('#huong'), HG.map((n, i) => [n, i]).filter(x => CAN.some(c => nhomH(c.h) === x[1])), 'h');
const dem = () => { const n = CAN.filter(hop).length; $('#kq').textContent = n === CAN.length ? `Đang hiện cả ${so0(n)} căn.` : n ? `${so0(n)} căn hợp bộ lọc.` : 'Không có căn nào hợp bộ lọc. Bỏ bớt một điều kiện để xem thêm.' };
document.addEventListener('click', e => { const b = e.target.closest('[data-khu]'); if (!b) return; dat('u', b.dataset.khu); $('#sa-ban').scrollIntoView(); map.fitBounds(L.latLngBounds(CAN.filter(c => c.u === b.dataset.khu).flatMap(c => c.p)), { padding: [16, 16] }) });

// ---------- bảng cơ cấu
const dong = (ten, ds) => { const d = ds.map(c => c.d), a = Math.min(...d), b = Math.max(...d); return `<tr><td>${ten}</td><td class="n">${so0(ds.length)}</td><td class="n">${a === b ? so0(a) : so0(a) + ' – ' + so0(b)} m²</td></tr>` };
$('#coCau').innerHTML = `<table><thead><tr><th>Loại hình</th><th class="n">Số căn</th><th class="n">Diện tích đất</th></tr></thead><tbody>${Object.entries(LOAI).map(([k, t]) => dong(`<b>${t}</b>`, CAN.filter(c => c.k === k))).join('')}${dong('<b>Tổng</b>', CAN)}</tbody></table>`;

// ---------- bảng căn
const COT = [['Mã căn', c => c.m], ['Đất', c => m2(c.d), c => c.d], ['Loại hình', c => LOAI[c.k]], ['Khu phố', c => KHU[c.u][0]], ['Đường', c => c.r], ['Hướng', tenH]];
let cot = 0, chieu = 1, hien = 100; const tn = new Intl.Collator('vi', { numeric: true });
const xep = (a, b) => (COT[cot][2] ? COT[cot][2](a) - COT[cot][2](b) : tn.compare(COT[cot][1](a), COT[cot][1](b))) * chieu || tn.compare(a.m, b.m);
const danhDau = () => document.querySelectorAll('#bang tr[data-r]').forEach(r => r.style.background = r.dataset.r === chon?.m ? '#fdecee' : '');
function veBang() {
  const cu = $('#bang').scrollTop, ds = CAN.filter(hop).sort(xep);
  $('#bang').innerHTML = `<table><thead><tr>${COT.map((x, i) => `<th aria-sort="${i === cot ? (chieu > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-c="${i}">${x[0]}${i === cot ? (chieu > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${ds.slice(0, hien).map(c => `<tr data-r="${c.m}"><td><button type="button" data-m="${c.m}">${c.m}</button></td>${COT.slice(1).map(x => `<td>${x[1](c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${ds.length > hien ? `<div class="them"><button type="button" class="nut" data-them>Xem thêm ${Math.min(200, ds.length - hien)} căn (còn ${so0(ds.length - hien)})</button></div>` : ''}`;
  $('#bang').scrollTop = cu; danhDau();
}
$('#bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('them' in b.dataset) { hien += 200; return veBang() } if (b.dataset.m) return mo(b.dataset.m, 1); const i = +b.dataset.c; chieu = i === cot ? -chieu : 1; cot = i; veBang() };

// ---------- phóng to bản vẽ
const P = $('#phong'), pi = P.querySelector('img'); let rong = 0, tro = null;
const moAnh = (u, t, e) => { tro = e; P.querySelector('b').textContent = t; pi.alt = t; pi.onload = () => { const w = P.querySelector('.cu'); rong = Math.min(w.clientWidth, w.clientHeight * pi.naturalWidth / pi.naturalHeight); pi.style.width = rong + 'px' }; pi.removeAttribute('src'); pi.src = u; P.hidden = false; document.body.style.overflow = 'hidden'; P.querySelector('[data-d]').focus() };
const dongAnh = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { rong = Math.max(200, Math.min(6200, rong * b.dataset.k)); pi.style.width = rong + 'px' } else dongAnh() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dongAnh() });
document.addEventListener('click', e => { const z = e.target.closest('[data-z]'); if (z) moAnh(z.dataset.z, z.dataset.t, z) });

// ---------- tìm mã căn: nhận TĐ1-07, td1.7, "TC 3 28", dltc 98, TP3-94…
const chuan = v => v.toUpperCase().replace(/Đ/g, 'D').replace(/[^A-Z0-9]+/g, ' ').trim().replace(/^([A-Z]+)\s+(\d+)\s+/, '$1$2 '), khoa = v => { const m = v.match(/^([A-Z]+\d*)\s+0*(\d+A?)$/); return m ? m[1].replace(/([A-Z]+)0+/, '$1') + '-' + m[2] : v };
const MA = new Map(), LIEN = new Map();
for (const c of CAN) { MA.set(c.m.replace(/Đ/g, 'D').replace(/([A-Z]+)0+/, '$1').replace(/-0+/, '-'), c.m); const k = c.m.replace(/Đ/g, 'D').replace('-', ''); LIEN.set(k, LIEN.has(k) ? null : c.m) }
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), v = chuan(q.value), r = MA.get(khoa(v)) || LIEN.get(v.replace(/ /g, '')); if (r) { q.setCustomValidity(''); q.blur(); if (!hop(THEO.get(r))) { loc.k = loc.u = loc.d = null; dat('h', null) } mo(r, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng TĐ1-07, TC3-28, ĐLTC-45 hoặc TP3-94.'); q.reportValidity() } };
$('#q').oninput = e => e.target.setCustomValidity('');
doiNen(true); the(); dem(); veBang();
window.__goldenavenue = { map, mo, doiNen };
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => chon?.p || null);
