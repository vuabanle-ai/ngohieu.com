import { lopVeTinh } from '/assets/mat-nuoc.js?v=17';
// Sa bàn Vinhomes Star City (Hạc Thành, Thanh Hóa) trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: 1.709 lô {m mã, k loại lk|sh|nv|sl|dl|gc, u phân khu, h hướng phía đường (độ, đo trên bản đồ), c tâm, t [góc chữ, dài, rộng mét], p ranh lô [lat,lng], d diện tích đất m² (không có = bản vẽ không ghi), n 1 = in trên sơ đồ chủ đầu tư. Giữ nguyên số lẻ như sơ đồ, KHÔNG làm tròn, KHÔNG tự tính, g ghi chú cần đối chiếu}
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"HH9-45":{"tt":"con|check|ban","gia":10500,"dt":90}}} – gia tính theo triệu, dt là m² theo sổ. KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(u); return r.json() });
const [D, Q] = await Promise.all([tai('du-lieu.json?v=4'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const so0 = x => x.toLocaleString('vi-VN');
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), QH = Q.can || {};
const LOAI = { sh: ['Shophouse', '#8db4ff', '', '4,5 tầng'], lk: ['Liền kề', '#ffe94a', '', '4 tầng'], nv: ['Nhà vườn', '#8fe08a', '', '4 tầng'], sl: ['Biệt thự song lập', '#ffa45c', '', '3,5 – 4,5 tầng'], dl: ['Biệt thự đơn lập', '#ff7fe0', '', '3,5 – 4,5 tầng'], gc: ['Căn góc đầu dãy', '#d9c9ff', '', ''] };
const KHU = { HH: 'Hoa Hồng', NQ: 'Nguyệt Quế', PL: 'Phong Lan', HD: 'Hướng Dương', MD: 'Mẫu Đơn' };
// khoảng diện tích chủ đầu tư công bố cho Mẫu Đơn, dùng khi bản vẽ không ghi từng lô
const MDKH = { dl: '220 – 513 m²', sl: '140 – 247 m²', lk: '110 – 154 m²' };
const chauAu = c => { const a = c.m.split('-')[0], n = parseInt(c.m.split('-')[1]); return a === 'HH9' && n >= 39 || a === 'HH15' && n >= 35 || a === 'HH16' && n <= 14 || c.m === 'HH16-15A' || a === 'NQ6' && n >= 31 || a === 'NQ7' && n <= 10 };
const duong = c => { const [, a, n] = c.m.match(/^([A-Z]+)(\d*)-/); return chauAu(c) ? 'Đại lộ Châu Âu' : KHU[a] + (n ? ' ' + n : '') };
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const HG = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'], nhomH = h => h == null ? -1 : Math.round(h / 45) % 8;
const tenH = c => c.h == null ? '' : HG[nhomH(c.h)];
const gia = g => g >= 1000 ? so0(Math.round(g / 10) / 100) + ' tỷ' : so0(g) + ' tr';

// diện tích đất: ưu tiên số theo sổ trong quy-hang.json
const dt = c => QH[c.m]?.dt || c.d || 0, dtChu = c => dt(c) ? so0(dt(c)) + ' m²' : '';

// ---------- bản đồ
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 13, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
lopVeTinh(L, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('mb').style.zIndex = 350;
const MB = L.imageOverlay('mat-bang-ve-tinh.webp?v=1', D.khung, { pane: 'mb' });
const MAUBV = { sh: '#bcc2e0', lk: '#fdf7cd', nv: '#e3eedb', sl: '#e6e2e0', dl: '#f1d1bb', gc: '#fbf5cf' };
let chon = null, xemMB = false; const loc = { k: null, u: null, h: null };
const hop = c => (loc.k == null || c.k === loc.k) && (loc.u == null || c.u === loc.u) && (loc.h == null || nhomH(c.h) === loc.h);
const coLoc = () => loc.k != null || loc.u != null || loc.h != null;
let manh = 1;
const R = L.canvas({ padding: .3 });
const kieu = c => {
  const q = QH[c.m], t = q && TT[q.tt], on = hop(c), s = c === chon;
  return { renderer: R, color: s ? '#e31b23' : on ? (xemMB ? '#1d2023' : '#fff') : '#cfd4d8', weight: s ? 4 : (on ? (xemMB ? .4 : 1) : .6) * manh, opacity: on || s ? 1 : .35, fillColor: t ? t[1] : LOAI[c.k][1], fillOpacity: s ? .15 : !on ? .03 : t ? .65 : xemMB ? (coLoc() ? .25 : .01) : .42 };
};
D.ranh.forEach(r => L.polygon(r, { renderer: R, interactive: false, fill: false, color: '#ffd34d', weight: 2, dashArray: '7 6' }).addTo(map));
for (const c of CAN) c.o = L.polygon(c.p, kieu(c)).addTo(map).on('click', () => mo(c.m));
// chữ mã căn vẽ bằng canvas, xoay theo lô như bản vẽ, để 1.709 căn vẫn mượt trên điện thoại
const Chu = L.Layer.extend({
  onAdd(m) { this.e = L.DomUtil.create('canvas', 'chu leaflet-zoom-hide', m.getPanes().tooltipPane); m.on('moveend zoomend resize', this.ve, this); this.ve() },
  onRemove(m) { window.Nhay?.go(this.e); this.e.remove(); m.off('moveend zoomend resize', this.ve, this) },
  ve() {
    const m = this._map; if (!m) return; const s = m.getSize(), dp = Math.min(devicePixelRatio || 1, 2), e = this.e, P = Math.round(s.x * .25), g = e.getContext('2d');
    const W = s.x + 2 * P, H = s.y + 2 * P; e.width = W * dp; e.height = H * dp; e.style.width = W + 'px'; e.style.height = H + 'px';
    const o = m.containerPointToLayerPoint([-P, -P]); L.DomUtil.setPosition(e, o); window.Nhay?.moi(e);
    g.setTransform(dp, 0, 0, dp, 0, 0); const z = m.getZoom(), k = 2 ** z * 256 / (40075016.69 * Math.cos(19.815 * Math.PI / 180));
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const c of CAN) {
      const q = QH[c.m], cg = q && q.gia && q.tt !== 'ban'; const net = xemMB && !cg; if (net && z < 18.25) continue; if (!hop(c) && c !== chon) continue;
      const a = m.latLngToLayerPoint(c.c), x = a.x - o.x, y = a.y - o.y; if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      if (cg) { const t = gia(q.gia), n = Math.max(6, Math.min(12, 12 * 2 ** ((z - 18.75) * .75)));   // thu nhỏ bản đồ thì ô giá nhỏ theo (anh Hiếu 23/12/2026)
        g.font = `700 ${n}px "Be Vietnam Pro",sans-serif`; const w = g.measureText(t).width + n * .84; if (z < 17.5) { g.fillStyle = TT[q.tt][1]; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); continue } g.fillStyle = '#fff'; g.strokeStyle = TT[q.tt][1]; g.lineWidth = n / 6; g.fillRect(x - w / 2, y - n * .75, w, n * 1.5); g.strokeRect(x - w / 2, y - n * .75, w, n * 1.5); g.fillStyle = '#1d2023'; g.fillText(t, x, y + .5); if (c !== chon) window.Nhay?.o(e, g, x - w / 2, y - n * .75, w, n * 1.5, q.tt, t, n); continue }
      // nền "Mặt bằng": ảnh bản vẽ mờ khi phóng sâu nên vẽ lại mã căn bằng chữ nét, đúng màu bản vẽ
      if (net) {
        const [goc, dai, rong] = c.t, nha = c.u !== 'HD' && c.u !== 'MD', f1 = Math.min(rong * k * .5, dai * k * .84 / (c.m.length * .6), 22), hai = dt(c) > 0 && Math.min(f1, rong * k * .37) >= 7, f = hai ? Math.min(f1, rong * k * .37) : f1;
        if (nha) { g.beginPath(); c.p.forEach((q, i) => { const b = m.latLngToLayerPoint(q); g[i ? 'lineTo' : 'moveTo'](x + (b.x - a.x) * .94, y + (b.y - a.y) * .94) }); g.closePath(); g.fillStyle = MAUBV[c.k]; g.fill() }
        g.save(); g.translate(x, y); g.rotate(goc * Math.PI / 180); g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`;
        if (!nha) { const w = g.measureText(c.m).width + f * .7; g.fillStyle = MAUBV[c.k]; g.fillRect(-w / 2, -f * (hai ? 1.2 : .75), w, f * (hai ? 2.4 : 1.5)) }
        g.fillStyle = '#14181c'; g.fillText(c.m, 0, hai ? -f * .5 : 0); if (hai) { g.font = `600 ${f * .86}px "Be Vietnam Pro",sans-serif`; g.fillText(dtChu(c), 0, f * .58) } g.restore(); continue;
      }
      const [goc, dai, rong] = c.t, f1 = Math.min(rong * k * .62, dai * k * .92 / (c.m.length * .62), 20), f2 = Math.min(f1, rong * k * .37), hai = dt(c) > 0 && f2 >= 7, f = hai ? f2 : f1; if (f < 6.2) continue;
      g.save(); g.translate(x, y); g.rotate(goc * Math.PI / 180); g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`; g.lineWidth = Math.max(2, f * .28); g.strokeStyle = 'rgba(0,0,0,.78)'; g.fillStyle = '#fff'; const y1 = hai ? -f * .52 : 0; g.strokeText(c.m, 0, y1); g.fillText(c.m, 0, y1); if (hai) { const t = dtChu(c); g.font = `600 ${f * .86}px "Be Vietnam Pro",sans-serif`; g.strokeText(t, 0, f * .6); g.fillText(t, 0, f * .6) } g.restore();
    }
  }
});
const CHU = new Chu().addTo(map);
document.fonts?.load('700 12px "Be Vietnam Pro"').then(() => CHU.ve());
const tip = (p, cls, h) => L.tooltip({ permanent: true, direction: 'center', className: cls, interactive: false }).setLatLng(p).setContent(h);
const TI = L.layerGroup(D.tienIch.map(t => tip(t.p, 'ti', (t.n ? `<b>${t.n}</b>` : '') + esc(t.t)))).addTo(map);
const KU = L.layerGroup(D.khu.map(t => tip(t.p, 'ku', esc(t.t)))).addTo(map);
const khungLo = L.latLngBounds(D.ranh.flat()), toan = () => map.fitBounds(khungLo, { padding: [10, 10] });
const muc = () => { const z = map.getZoom(), e = $('#map'); e.classList.toggle('xa', z < 17.6); e.classList.toggle('gan', z >= 18); const w = z < 16.5 ? .35 : z < 17.75 ? .6 : 1; if (w !== manh) { manh = w; CAN.forEach(c => c.o.setStyle(kieu(c))) } };
map.on('zoomend', muc); toan(); muc();
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const ve = () => { CAN.forEach(c => c.o.setStyle(kieu(c))); CHU.ve() };

const doiNen = v => { xemMB = v; $('#bm').classList.toggle('on', v); $('#bv').classList.toggle('on', !v); $('#mo').hidden = !v; v ? MB.addTo(map) : MB.remove(); ve() };
$('#bm').onclick = () => doiNen(true); $('#bv').onclick = () => doiNen(false);
$('#mo input').oninput = e => MB.setOpacity(e.target.value / 100);
$('#bt').onclick = e => { const on = map.hasLayer(TI); on ? TI.remove() : TI.addTo(map); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on) };
$('#br').onclick = toan;
const kh = $('#khung'); if (!kh.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kh.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to' });

// ---------- thẻ căn
function the() {
  const c = chon;
  if (!c) { $('#card').innerHTML = '<h3>Bấm vào một căn trên sa bàn</h3><p class="mut" style="margin:0">Xem mã căn, diện tích đất, loại hình, phân khu, tuyến đường và hướng. Màu trên sa bàn là loại hình. Phóng to để đọc mã và diện tích từng căn.</p>'; return }
  const q = QH[c.m], t = q && TT[q.tt], l = LOAI[c.k];
  $('#card').innerHTML = `<b class="m">${c.m}</b>${t ? `<span class="tt ${q.tt}">${t[0]}${q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : ''}</span>` : ''}
<dl><div><dt>Loại hình</dt><dd>${l[0]}</dd></div><div><dt>Diện tích đất</dt><dd>${dtChu(c) || (c.u === 'MD' ? 'Sơ đồ không ghi' : 'Xem theo sổ')}</dd></div><div><dt>Phân khu</dt><dd>${KHU[c.u]}</dd></div>
<div><dt>Đường trước nhà</dt><dd>${duong(c)}</dd></div><div><dt>Hướng phía đường</dt><dd>${tenH(c)}</dd></div>${l[3] ? `<div><dt>Số tầng</dt><dd>${l[3]}</dd></div>` : ''}</dl>
${c.g ? `<p class="mut" style="margin:8px 0 0"><b>Lưu ý:</b> ${esc(c.g)}</p>` : ''}${!dt(c) && c.u === 'MD' ? '<p class="mut" style="margin:8px 0 0">Sơ đồ Mẫu Đơn của chủ đầu tư chỉ in mã căn, không in diện tích từng lô. Khoảng công bố cho loại hình này: ' + MDKH[c.k] + '.</p>' : ''}<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi giá căn ${c.m} qua Zalo</a></p>`;
}
function mo(ma, bay) {
  const c = THEO.get(ma); if (!c) return; const cu = chon; chon = c; cu?.o.setStyle(kieu(cu)); c.o.setStyle(kieu(c)); c.o.bringToFront(); CHU.ve(); the(); danhDau(); window.__track?.(bay ? 'tim_can' : 'xem_can');
  if (bay) { $('#sa-ban').scrollIntoView(); map.setView(c.c, Math.max(map.getZoom(), 19.5)) }
  else if (innerWidth > 900) $('#panel').scrollTop = 0;
}

// ---------- lọc
const nut = (el, ds, khoa) => { el.innerHTML = ds.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) dat(khoa, loc[khoa] === b.dataset.v || loc[khoa] === +b.dataset.v ? null : khoa === 'h' ? +b.dataset.v : b.dataset.v) } };
const dat = (khoa, v) => { loc[khoa] = v; for (const [id, k] of [['#loai', 'k'], ['#khu', 'u'], ['#huong', 'h']]) [...$(id).children].forEach(x => { const on = loc[k] != null && String(loc[k]) === x.dataset.v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }); hien = 100; ve(); dem(); veBang() };
nut($('#loai'), Object.entries(LOAI).map(([k, l]) => [`<i style="background:${l[1]}"></i>${l[0]}`, k]), 'k');
nut($('#khu'), Object.entries(KHU).map(([k, n]) => [n, k]), 'u');
nut($('#huong'), HG.map((n, i) => [n, i]), 'h');
const dem = () => { const n = CAN.filter(hop).length; $('#kq').textContent = n === CAN.length ? `Đang hiện cả ${so0(n)} căn.` : n ? `${so0(n)} căn hợp bộ lọc.` : 'Không có căn nào hợp bộ lọc. Bỏ bớt một điều kiện để xem thêm.' };
document.addEventListener('click', e => { const b = e.target.closest('[data-khu]'); if (!b) return; dat('u', b.dataset.khu); $('#sa-ban').scrollIntoView(); map.fitBounds(L.latLngBounds(CAN.filter(c => c.u === b.dataset.khu).flatMap(c => c.p)), { padding: [16, 16] }) });

// ---------- bảng cơ cấu
const dc = (u, k) => CAN.filter(c => (!u || c.u === u) && (!k || c.k === k)).length;
$('#coCau').innerHTML = `<table><thead><tr><th>Phân khu</th>${Object.values(LOAI).map(l => `<th class="n">${l[0].replace('Biệt thự song', 'Song').replace('Biệt thự đơn', 'Đơn').replace(' đầu dãy', '')}</th>`).join('')}<th class="n">Tổng</th></tr></thead><tbody>${[...Object.entries(KHU), ['', 'Toàn dự án']].map(([u, n]) => `<tr><td><b>${n}</b></td>${Object.keys(LOAI).map(k => `<td class="n">${so0(dc(u, k)) === '0' ? '–' : so0(dc(u, k))}</td>`).join('')}<td class="n"><b>${so0(dc(u))}</b></td></tr>`).join('')}</tbody></table>`;

// ---------- bảng căn
const COT = [['Mã căn', c => c.m], ['Diện tích đất', c => dtChu(c) || '–', dt], ['Loại hình', c => LOAI[c.k][0]], ['Phân khu', c => KHU[c.u]], ['Hướng phía đường', c => tenH(c) || '–']];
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
const dong = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { rong = Math.max(200, Math.min(6200, rong * b.dataset.k)); pi.style.width = rong + 'px' } else dong() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dong() });
document.addEventListener('click', e => { const z = e.target.closest('[data-z]'); if (z) moAnh(z.dataset.z, z.dataset.t, z) });

// ---------- tìm mã căn: nhận HH9-45, hh9.45, "HH 9 45", NQ6-5, MD2-33…
const chuan = v => v.toUpperCase().replace(/Đ/g, 'D').replace(/[^A-Z0-9]+/g, ' ').trim().replace(/^([A-Z]+)\s+(\d+)\s+/, '$1$2 '), khoa = v => { const m = v.match(/^([A-Z]+\d*)\s+0*(\d+A?)$/); return m ? m[1] + '-' + m[2] : v };
const MA = new Map(), LIEN = new Map();
for (const c of CAN) { MA.set(c.m.replace(/-0+/, '-'), c.m); const k = c.m.replace('-', ''); LIEN.set(k, LIEN.has(k) ? null : c.m) }
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), v = chuan(q.value), r = MA.get(khoa(v)) || LIEN.get(v.replace(/ /g, '')); if (r) { q.setCustomValidity(''); q.blur(); if (!hop(THEO.get(r))) { loc.k = loc.u = null; dat('h', null) } mo(r, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng HH9-45, NQ6-20, PL3-70, HD4-81 hoặc MD2-33.'); q.reportValidity() } };
$('#q').oninput = e => e.target.setCustomValidity('');
the(); dem(); veBang();
window.__starcity = { map, mo, doiNen };
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => chon?.p || null);
