import { lopVeTinh } from '/assets/mat-nuoc.js?v=17';
// Sa bàn Vinhomes Imperia Hải Phòng trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: 1.513 lô {m mã, k loại lk|bh|sl|dl, u phân khu, h hướng phía đường (độ), c tâm, t [góc chữ, dài, rộng mét], p ranh lô [lat,lng], d m² đất theo bản vẽ. Không có d nghĩa là chưa có số chính thức: KHÔNG ghi số ước tính, x mẫu nhà, s m² sàn}
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"VEN04-05":{"tt":"con|check|ban","gia":13400,"dt":144}}} – gia tính theo triệu, dt là m² theo sổ. KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(u); return r.json() });
const [D, Q] = await Promise.all([tai('du-lieu.json?v=5'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const so0 = x => x.toLocaleString('vi-VN');
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), QH = Q.can || {};
const LOAI = { lk: ['Liền kề', '#ffd24d', '96 – 120 m²', '3 – 4 tầng'], bh: ['Boutique House', '#4fe3ea', '105 – 135 m²', '4,5 – 5,5 tầng'], sl: ['Biệt thự song lập', '#ff9fd0', '140 – 500 m²', '3 – 4 tầng'], dl: ['Biệt thự đơn lập', '#ff8a3d', '140 – 500 m²', '3 – 4 tầng'] };
const KHU = { PAR: 'The Paris', VEN: 'The Venice', MHT: 'The Manhattan', BH: 'Boutique House', MNC: 'The New Monaco' };
const DUONG = { PAR: 'Paris', VEN: 'Venice', MHT: 'Manhattan', BH: 'Dãy BH', MNC: 'Monaco' };
const duong = c => { const [, a, n] = c.m.match(/^([A-Z]+)(\d+A?)-/); return a === 'BH' ? 'Dãy BH' + n : DUONG[a] + ' ' + n.replace(/^0/, '') };
const dat1 = c => { const q = QH[c.m]; return q?.dt ? so0(q.dt) + ' m²' : c.d ? so0(c.d) + ' m²' : 'Theo sổ' };
const datNgan = c => { const d = QH[c.m]?.dt || c.d; return d ? so0(d) + ' m²' : '' }; // rỗng khi chưa có số chính thức
// cỡ Vinhomes công bố theo loại, chỉ hiện trong thẻ căn khi chưa có số riêng
const CO = { PARdl: '287, 300 và 400 m²', MHTsl: '140 – 160 m²', MHTdl: '250 – 280 m²', BHbh: '105 – 135 m²', PARsl: '200 m²', VENlk: '96 – 120 m²', VENdl: '216, 300 và 400 m²' };
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const HG = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'], nhomH = h => h == null ? -1 : Math.round(h / 45) % 8;
const tenH = c => c.h == null ? '' : HG[nhomH(c.h)];
const gia = g => g >= 1000 ? so0(Math.round(g / 10) / 100) + ' tỷ' : so0(g) + ' tr';

// ---------- bản đồ
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 13, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
lopVeTinh(L, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('mb').style.zIndex = 350;
const MB = L.imageOverlay('mat-bang-ve-tinh.webp?v=3', D.khung, { pane: 'mb' });
const MAUBV = { lk: '#f2c14b', bh: '#5fe0e4', sl: '#ffb092', dl: '#ff8350' }, MAUMNC = { sl: '#ffc766', dl: '#fff08a' }; // màu bản vẽ, khu Monaco tô riêng
let chon = null, xemMB = false; const loc = { k: null, u: null, h: null };
const hop = c => (loc.k == null || c.k === loc.k) && (loc.u == null || c.u === loc.u) && (loc.h == null || nhomH(c.h) === loc.h);
const coLoc = () => loc.k != null || loc.u != null || loc.h != null;
let manh = 1;
const R = L.canvas({ padding: .3 });
const kieu = c => {
  const q = QH[c.m], t = q && TT[q.tt], on = hop(c), s = c === chon;
  return { renderer: R, color: s ? '#e31b23' : on ? (xemMB ? '#1d2023' : '#fff') : '#cfd4d8', weight: s ? 4 : (on ? (xemMB ? .4 : 1) : .6) * manh, opacity: on || s ? 1 : .35, fillColor: t ? t[1] : LOAI[c.k][1], fillOpacity: s ? .15 : !on ? .03 : t ? .65 : xemMB ? (coLoc() ? .25 : .01) : .42 };
};
L.polygon(D.ranh, { renderer: R, interactive: false, fill: false, color: '#ffd34d', weight: 2.5, dashArray: '7 6' }).addTo(map);
for (const c of CAN) c.o = L.polygon(c.p, kieu(c)).addTo(map).on('click', () => mo(c.m));
// chữ mã căn vẽ bằng canvas, xoay theo lô như bản vẽ, để 1.513 căn vẫn mượt trên điện thoại
const Chu = L.Layer.extend({
  onAdd(m) { this.e = L.DomUtil.create('canvas', 'chu leaflet-zoom-hide', m.getPanes().tooltipPane); m.on('moveend zoomend resize', this.ve, this); this.ve() },
  onRemove(m) { window.Nhay?.go(this.e); this.e.remove(); m.off('moveend zoomend resize', this.ve, this) },
  ve() {
    const m = this._map; if (!m) return; const s = m.getSize(), dp = Math.min(devicePixelRatio || 1, 2), e = this.e, P = Math.round(s.x * .25), g = e.getContext('2d');
    const W = s.x + 2 * P, H = s.y + 2 * P; e.width = W * dp; e.height = H * dp; e.style.width = W + 'px'; e.style.height = H + 'px';
    const o = m.containerPointToLayerPoint([-P, -P]); L.DomUtil.setPosition(e, o); window.Nhay?.moi(e);
    g.setTransform(dp, 0, 0, dp, 0, 0); const z = m.getZoom(), k = 2 ** z * 256 / (40075016.69 * Math.cos(20.865 * Math.PI / 180));
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (xemMB ? z >= 17.75 : z >= 16.5) for (const d of D.duong) { const a = m.latLngToLayerPoint(d.p), f = xemMB ? Math.min(26, 4.12 * k) : Math.min(16, 6 * k); if (f < 8) break; g.save(); g.translate(a.x - o.x, a.y - o.y); g.rotate(d.a * Math.PI / 180); g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`; if (xemMB) { const w = 4.6 * d.t.length * .62 * k; g.fillStyle = '#f9fafa'; g.fillRect(-w / 2, -3.1 * k, w, 6.2 * k) } else { g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.8)'; g.strokeText(d.t, 0, 0) } g.fillStyle = xemMB ? '#bf141f' : '#ffe27a'; g.fillText(d.t, 0, 0); g.restore() }
    for (const c of CAN) {
      const q = QH[c.m], cg = q && q.gia && q.tt !== 'ban'; const net = xemMB && !cg; if (net && z < 17.75) continue; if (!hop(c) && c !== chon) continue;
      const a = m.latLngToLayerPoint(c.c), x = a.x - o.x, y = a.y - o.y; if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      if (cg) { const t = gia(q.gia), n = Math.max(6, Math.min(12, 12 * 2 ** ((z - 18.75) * .75)));   // thu nhỏ bản đồ thì ô giá nhỏ theo (anh Hiếu 23/12/2026)
        g.font = `700 ${n}px "Be Vietnam Pro",sans-serif`; const w = g.measureText(t).width + n * .84; if (z < 17.5) { g.fillStyle = TT[q.tt][1]; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); continue } g.fillStyle = '#fff'; g.strokeStyle = TT[q.tt][1]; g.lineWidth = n / 6; g.fillRect(x - w / 2, y - n * .75, w, n * 1.5); g.strokeRect(x - w / 2, y - n * .75, w, n * 1.5); g.fillStyle = '#1d2023'; g.fillText(t, x, y + .5); if (c !== chon) window.Nhay?.o(e, g, x - w / 2, y - n * .75, w, n * 1.5, q.tt, t, n); continue }
      // nền "Mặt bằng": ảnh mờ khi phóng sâu nên vẽ lại ô và mã căn bằng canvas
      if (net) {
        const [goc, dai, rong] = c.t, f = Math.min(rong * k * .4, dai * k * .84 / (c.m.length * .63), 24);
        g.beginPath(); c.p.forEach((p, i) => { const b = m.latLngToLayerPoint(p); g[i ? 'lineTo' : 'moveTo'](b.x - o.x, b.y - o.y) }); g.closePath(); g.fillStyle = (c.u === 'MNC' ? MAUMNC : MAUBV)[c.k]; g.fill(); g.strokeStyle = c === chon ? '#e31b23' : '#47474d'; g.lineWidth = c === chon ? 4 : 1; g.stroke();
        g.save(); g.translate(x, y); g.rotate(goc * Math.PI / 180); g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`; const dn = datNgan(c); g.fillStyle = '#14181c'; g.fillText(c.m, 0, dn ? -f * .54 : 0); g.font = `600 ${f * .92}px "Be Vietnam Pro",sans-serif`; g.fillText(dn, 0, f * .6); g.restore(); continue;
      }
      const [goc, dai, rong] = c.t, hai = datNgan(c) && rong * k * .4 >= 7.5, f = Math.min(rong * k * (hai ? .4 : .5), dai * k * .84 / (c.m.length * .66), 20); if (f < 6.2) continue;
      g.save(); g.translate(x, y); g.rotate(goc * Math.PI / 180); g.font = `700 ${f}px "Be Vietnam Pro",sans-serif`; g.lineWidth = Math.max(2, f * .28); g.strokeStyle = 'rgba(0,0,0,.78)'; for (const [t, dy] of hai ? [[c.m, -f * .56], [datNgan(c), f * .6]] : [[c.m, 0]]) { g.strokeText(t, 0, dy); g.fillStyle = '#fff'; g.fillText(t, 0, dy) } g.restore();
    }
  }
});
const CHU = new Chu().addTo(map);
document.fonts?.load('700 12px "Be Vietnam Pro"').then(() => CHU.ve());
const tip = (p, cls, h) => L.tooltip({ permanent: true, direction: 'center', className: cls, interactive: false }).setLatLng(p).setContent(h);
const TI = L.layerGroup(D.tienIch.map(t => tip(t.p, 'ti', (t.n ? `<b>${t.n}</b>` : '') + esc(t.t)))).addTo(map);
const KU = L.layerGroup(D.khu.map(t => tip(t.p, 'ku', esc(t.t)))).addTo(map);
const khungLo = L.latLngBounds(D.ranh), toan = () => map.fitBounds(khungLo, { padding: [10, 10] });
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
  if (!c) { $('#card').innerHTML = '<h3>Bấm vào một căn trên sa bàn</h3><p class="mut" style="margin:0">Xem mã căn, loại hình, phân khu, diện tích đất, tuyến đường và hướng. Màu trên sa bàn là loại hình. Phóng to để đọc mã từng căn.</p>'; return }
  const q = QH[c.m], t = q && TT[q.tt], l = LOAI[c.k];
  $('#card').innerHTML = `<b class="m">${c.m}</b>${t ? `<span class="tt ${q.tt}">${t[0]}${q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : ''}</span>` : ''}
<dl><div><dt>Loại hình</dt><dd>${l[0]}</dd></div><div><dt>Phân khu</dt><dd>${KHU[c.u]}</dd></div>
<div><dt>Đường theo mã căn</dt><dd>${duong(c)}</dd></div><div><dt>Hướng phía đường này</dt><dd>${tenH(c) || 'Liên hệ để kiểm tra'}</dd></div>
<div><dt>Diện tích đất</dt><dd>${q?.dt || c.d ? dat1(c) : 'Theo hợp đồng, sổ'}</dd></div>${!q?.dt && !c.d && CO[c.u + c.k] ? `<div><dt>Cỡ phổ biến của loại này</dt><dd>${CO[c.u + c.k]}</dd></div>` : ''}${c.s ? `<div><dt>Tổng diện tích sàn${c.x ? ', mẫu ' + c.x : ''}</dt><dd>${so0(c.s)} m²</dd></div>` : c.x ? `<div><dt>Mẫu nhà</dt><dd>${c.x}</dd></div>` : ''}<div><dt>Số tầng</dt><dd>${l[3]}</dd></div></dl>
<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi giá căn ${c.m} qua Zalo</a></p>`;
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
$('#coCau').innerHTML = `<table><thead><tr><th>Phân khu</th>${Object.values(LOAI).map(l => `<th class="n">${l[0].replace('Biệt thự song', 'Song').replace('Biệt thự đơn', 'Đơn')}</th>`).join('')}<th class="n">Tổng</th></tr></thead><tbody>${[...Object.entries(KHU), ['', 'Toàn dự án']].map(([u, n]) => `<tr><td><b>${n}</b></td>${Object.keys(LOAI).map(k => `<td class="n">${so0(dc(u, k)) === '0' ? '–' : so0(dc(u, k))}</td>`).join('')}<td class="n"><b>${so0(dc(u))}</b></td></tr>`).join('')}</tbody></table>`;

// ---------- bảng căn
const COT = [['Mã căn', c => c.m], ['Loại hình', c => LOAI[c.k][0]], ['Phân khu', c => KHU[c.u]], ['Diện tích đất', dat1, c => QH[c.m]?.dt || c.d || 1e9], ['Hướng phía đường', c => tenH(c) || '–']];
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

// ---------- tìm mã căn: nhận VEN04-05, "Venice 4-5", par1612a, "MHT 09.01"…
const lien = m => m.replace(/[^A-Z0-9]/g, ''), LIEN = new Map(CAN.map(c => [lien(c.m), c.m]));
const tim = s => {
  const v = s.toUpperCase().trim().replace(/^THE /, '').replace(/^VENICE/, 'VEN').replace(/^PARIS/, 'PAR').replace(/^MANHATTAN/, 'MHT').replace(/^(NEW )?MONACO/, 'MNC').replace(/^BOUTIQUE( HOUSE)?/, 'BH');
  const g = v.match(/^([A-Z]+)\s*[-._]?\s*(\d{1,2})(A?)\s*[-._ ,]+\s*(\d{1,2})([AB]?)$/), h = x => x.padStart(2, '0');
  return g && LIEN.get(g[1] + h(g[2]) + g[3] + h(g[4]) + g[5]) || LIEN.get(lien(v));
};
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), r = tim(q.value); if (r) { q.setCustomValidity(''); q.blur(); if (!hop(THEO.get(r))) { loc.k = loc.u = null; dat('h', null) } mo(r, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng VEN04-05, PAR16-07, MHT09-18, BH03-15 hoặc MNC05-02.'); q.reportValidity() } };
$('#q').oninput = e => e.target.setCustomValidity('');
the(); dem(); veBang();
window.__imperia = { map, mo, doiNen };
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => chon?.p || null);
