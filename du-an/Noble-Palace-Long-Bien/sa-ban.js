// Sa bàn Noble Palace Long Biên (Sunshine Group): 172 lô biệt thự song lập, phân khu Venus (80 lô) và Artemis (92 lô)
// du-lieu.json: viền lô dò từ mặt bằng phân khu Venus, Artemis của chủ đầu tư (toạ độ điểm ảnh bản vẽ, Artemis dời sang phải 1800).
// can[]: {m mã, pk v|a, d diện tích đất, x tổng diện tích xây dựng (đúng số in trên sơ đồ, KHÔNG làm tròn), p viền lô, c tâm, t [góc chữ, dài, rộng], in: mã sơ đồ in nhầm}
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"V1-01":{"tt":"con|check|ban","gia":45000}}} – gia tính theo triệu. KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(u); return r.json() });
const [D, Q] = await Promise.all([tai('du-lieu.json?v=1'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const so0 = x => x.toLocaleString('vi-VN'), CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), QH = Q.can || {};
const PK = { v: ['Venus', '#f6eab8', '#d9b84a'], a: ['Artemis', '#cfe6fb', '#4f8fc9'] };
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const CO = [['Dưới 140 m²', 0, 139.99], ['140 – 150 m²', 140, 150], ['150,1 – 170 m²', 150.01, 170], ['170,1 – 200 m²', 170.01, 200], ['Trên 200 m²', 200.01, 1e9]], nhomD = c => CO.findIndex(x => c.dn >= x[1] && c.dn <= x[2]);
const gia = g => g >= 1000 ? so0(Math.round(g / 10) / 100) + ' tỷ' : so0(g) + ' tr';
const coHang = Object.keys(QH).length > 0;
const ll = p => [-p[1], p[0]];

// ---------- bản đồ (toạ độ phẳng theo bản vẽ)
const map = L.map('map', { crs: L.CRS.Simple, zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: -3, maxZoom: 3, zoomControl: false, tap: false, attributionControl: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
const R = L.canvas({ padding: .4 });
for (const [, p] of D.nuoc) L.polygon(p.map(ll), { renderer: R, interactive: false, stroke: false, fillColor: '#8ec9e8', fillOpacity: 1 }).addTo(map);
for (const [, p] of D.xanh) L.polygon(p.map(ll), { renderer: R, interactive: false, stroke: false, fillColor: '#b9d99a', fillOpacity: 1 }).addTo(map);
for (const [, p] of D.khoi) L.polygon(p.map(ll), { renderer: R, interactive: false, color: '#b5b9bc', weight: 1, fillColor: '#f7f7f5', fillOpacity: 1 }).addTo(map);
let chon = null; const loc = { pk: null, d: null, tt: null };
const hop = c => (loc.pk == null || c.pk === loc.pk) && (loc.d == null || nhomD(c) === loc.d) && (loc.tt == null || (QH[c.m]?.tt || 'chua') === loc.tt);
const kieu = c => {
  const q = QH[c.m], t = q && TT[q.tt], on = hop(c), s = c === chon;
  return { renderer: R, color: s ? '#e31b23' : '#6b6f73', weight: s ? 4 : 1, opacity: on || s ? 1 : .35, fillColor: t ? t[1] : PK[c.pk][1], fillOpacity: !on ? .25 : t ? .85 : 1 };
};
for (const c of CAN) c.o = L.polygon(c.p.map(ll), kieu(c)).addTo(map).on('click', () => mo(c.m));
// chữ: mã lô, diện tích đất (hoặc giá khi có bảng hàng), tên đường — vẽ canvas, xoay theo lô
const Chu = L.Layer.extend({
  onAdd(m) { this.e = L.DomUtil.create('canvas', 'chu leaflet-zoom-hide', m.getPanes().tooltipPane); m.on('moveend zoomend resize', this.ve, this); this.ve() },
  onRemove(m) { window.Nhay?.go(this.e); this.e.remove(); m.off('moveend zoomend resize', this.ve, this) },
  ve() {
    const m = this._map; if (!m) return; const s = m.getSize(), dp = Math.min(devicePixelRatio || 1, 2), e = this.e, P = Math.round(s.x * .25), g = e.getContext('2d');
    const W = s.x + 2 * P, H = s.y + 2 * P; e.width = W * dp; e.height = H * dp; e.style.width = W + 'px'; e.style.height = H + 'px';
    const o = m.containerPointToLayerPoint([-P, -P]); L.DomUtil.setPosition(e, o); window.Nhay?.moi(e);
    g.setTransform(dp, 0, 0, dp, 0, 0); const k = 2 ** m.getZoom();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const d of D.nhan) { const a = m.latLngToLayerPoint(ll(d.p)), f = Math.min(17, 15 * k * (d.k ? 1 : .9)); if (f < 7) continue; g.save(); g.translate(a.x - o.x, a.y - o.y); g.rotate(d.g * Math.PI / 180); g.font = `${d.k ? 600 : 700} ${f}px "Be Vietnam Pro",sans-serif`; g.fillStyle = d.k === 2 ? '#1f5f86' : d.k ? '#3d5a2a' : '#5c6166'; g.fillText(d.t.toUpperCase(), 0, 0); g.restore() }
    for (const c of CAN) {
      if (!hop(c) && c !== chon) continue;
      const a = m.latLngToLayerPoint(ll(c.c)), x = a.x - o.x, y = a.y - o.y; if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue;
      const q = QH[c.m], cg = q && q.gia && q.tt !== 'ban';
      let [goc, dai, rong] = c.t; const doc = Math.abs(goc) > 45; // lô dài theo chiều đứng: chữ xoay dọc như bản vẽ
      const w = Math.max(c.m.length, 6) * .64, f1 = Math.min(rong * k * .4, dai * k * .86 / w, 22); if (f1 < 5.5) continue;
      const dong = [c.m, cg ? gia(q.gia) : c.d + ' m²'];
      g.save(); g.translate(x, y); g.rotate(goc * Math.PI / 180);
      dong.forEach((t, i) => { const fs = i ? f1 * .8 : f1; g.font = `${i ? 600 : 800} ${fs}px "Be Vietnam Pro",sans-serif`; const yy = (i - .5) * f1 * 1.1; g.lineWidth = 3; g.strokeStyle = q ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.85)'; g.strokeText(t, 0, yy); g.fillStyle = q ? '#fff' : i ? '#4a4f55' : '#14181c'; g.fillText(t, 0, yy) });
      if (q && q.tt !== 'ban' && c !== chon) { g.font = `800 ${f1}px "Be Vietnam Pro",sans-serif`; const rw = g.measureText(c.m).width + f1 * .8; window.Nhay?.o(e, g, -rw / 2, -f1 * 1.2, rw, f1 * 1.25, q.tt, c.m, f1) }
      g.restore();
    }
  }
});
const CHU = new Chu().addTo(map);
document.fonts?.load('700 12px "Be Vietnam Pro"').then(() => CHU.ve());
const kh = k => L.latLngBounds(k.map(ll)), TOAN = kh([D.khung.v[0], D.khung.a[1]]).extend(kh(D.khung.v)).extend(kh(D.khung.a));
let khuDang = null, che3 = true, S3 = null;
const xem = k => { khuDang = k; if (!che3 || !S3) map.fitBounds(k === 'v' ? kh(D.khung.v) : k === 'a' ? kh(D.khung.a) : TOAN, { padding: [8, 8] }); if (che3) S3?.nhin(k || 't'); for (const [id, v] of [['#bTk', null], ['#bV', 'v'], ['#bA', 'a']]) $(id).classList.toggle('on', v === k) };
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
xem(null);
const ve = () => { CAN.forEach(c => c.o.setStyle(kieu(c))); CHU.ve(); S3?.capNhat() };
$('#bTk').onclick = () => xem(null); $('#bV').onclick = () => xem('v'); $('#bA').onclick = () => xem('a');
const khF = $('#khung'); if (!khF.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : khF.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to' });

// ---------- thẻ căn
function the() {
  const c = chon;
  if (!c) { $('#card').innerHTML = `<h3>Bấm vào một lô trên sa bàn</h3><p class="mut" style="margin:0">Xem mã lô, phân khu, diện tích đất và tổng diện tích xây dựng theo mặt bằng chủ đầu tư. ${coHang ? 'Màu xanh lá là còn hàng, xám là đã bán, vàng là cần check admin.' : 'Chưa có bảng hàng: giá và tình trạng từng lô sẽ hiện khi có quỹ căn.'}</p>`; return }
  const q = QH[c.m], t = q && TT[q.tt];
  $('#card').innerHTML = `<b class="m">${c.m}</b><span class="tt ${q ? q.tt : ''}">${t ? t[0] + (q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : '') : 'Chưa có bảng hàng'}</span>
<dl><div><dt>Phân khu</dt><dd>${PK[c.pk][0]}</dd></div><div><dt>Loại hình</dt><dd>Biệt thự song lập</dd></div><div><dt>Diện tích đất</dt><dd>${c.d} m²</dd></div><div><dt>Tổng DT xây dựng</dt><dd>${c.x} m²</dd></div>
<div><dt>Dãy</dt><dd>${c.r}</dd></div><div><dt>Mặt tiền, hướng</dt><dd>Sơ đồ không ghi</dd></div></dl>
${c.in ? `<p class="mut" style="margin:0 0 8px">Mặt bằng phân khu của chủ đầu tư in nhầm lô này là ${c.in} (trùng mã dãy V4). Sa bàn đánh lại theo thứ tự dãy V5, cần đối chiếu hợp đồng.</p>` : ''}
<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi giá lô ${c.m} qua Zalo</a></p>`;
}
function mo(ma, bay) {
  const c = THEO.get(ma); if (!c) return; const cu = chon; chon = c; cu?.o.setStyle(kieu(cu)); c.o.setStyle(kieu(c)); c.o.bringToFront(); CHU.ve(); S3?.chon(ma, !!bay); the(); danhDau(); window.__track?.(bay ? 'tim_can' : 'xem_can');
  if (bay) { $('#sa-ban').scrollIntoView(); if (!che3) map.setView(ll(c.c), Math.max(map.getZoom(), 1)) }
  else if (innerWidth > 900) $('#panel').scrollTop = 0;
}

// ---------- lọc
const nut = (el, ds, khoa) => { el.innerHTML = ds.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = khoa === 'd' ? +b.dataset.v : b.dataset.v; dat(khoa, loc[khoa] === v ? null : v) } };
const dat = (khoa, v) => { loc[khoa] = v; for (const [id, k] of [['#pk', 'pk'], ['#dt', 'd'], ['#tt', 'tt']]) [...$(id).children].forEach(x => { const on = loc[k] != null && String(loc[k]) === x.dataset.v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }); hien = 100; ve(); dem(); veBang() };
nut($('#pk'), Object.entries(PK).map(([k, n]) => [`<i style="background:${n[1]};border:1px solid ${n[2]}"></i>${n[0]}`, k]), 'pk');
nut($('#dt'), CO.map((x, i) => [x[0], i]), 'd');
if (coHang) nut($('#tt'), [...Object.entries(TT).map(([k, n]) => [`<i style="background:${n[1]}"></i>${n[0]}`, k])], 'tt'); else $('#tt').hidden = true;
const dem = () => { const n = CAN.filter(hop).length; $('#kq').textContent = n === CAN.length ? `Đang hiện cả ${n} lô.` : n ? `${n} lô hợp bộ lọc.` : 'Không có lô nào hợp bộ lọc. Bỏ bớt một điều kiện để xem thêm.' };

// ---------- bảng cơ cấu
const dong = (ten, ds) => { const d = ds.map(c => c.dn), a = Math.min(...d), b = Math.max(...d), f = v => so0(v); return `<tr><td>${ten}</td><td class="n">${ds.length}</td><td class="n">${f(a)} – ${f(b)} m²</td></tr>` };
$('#coCau').innerHTML = `<table><thead><tr><th>Phân khu</th><th class="n">Số lô</th><th class="n">Diện tích đất</th></tr></thead><tbody>${Object.entries(PK).map(([k, t]) => dong(`<b>${t[0]}</b>`, CAN.filter(c => c.pk === k))).join('')}${dong('<b>Toàn dự án</b>', CAN)}</tbody></table>`;

// ---------- bảng lô
const COT = [['Mã lô', c => c.m], ['Phân khu', c => PK[c.pk][0]], ['Đất', c => c.d + ' m²', c => c.dn], ['Tổng DTXD', c => c.x + ' m²', c => parseFloat(c.x.replace(',', '.'))], ['Tình trạng', c => QH[c.m] ? TT[QH[c.m].tt]?.[0] || '' : 'Chưa có bảng hàng']];
let cot = 0, chieu = 1, hien = 100; const tn = new Intl.Collator('vi', { numeric: true });
const xep = (a, b) => (COT[cot][2] ? COT[cot][2](a) - COT[cot][2](b) : tn.compare(COT[cot][1](a), COT[cot][1](b))) * chieu || tn.compare(a.m, b.m);
const danhDau = () => document.querySelectorAll('#bang tr[data-r]').forEach(r => r.style.background = r.dataset.r === chon?.m ? '#fdecee' : '');
function veBang() {
  const cu = $('#bang').scrollTop, ds = CAN.filter(hop).sort(xep);
  $('#bang').innerHTML = `<table><thead><tr>${COT.map((x, i) => `<th aria-sort="${i === cot ? (chieu > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-c="${i}">${x[0]}${i === cot ? (chieu > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${ds.slice(0, hien).map(c => `<tr data-r="${c.m}"><td><button type="button" data-m="${c.m}">${c.m}</button></td>${COT.slice(1).map(x => `<td>${x[1](c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${ds.length > hien ? `<div class="them"><button type="button" class="nut" data-them>Xem thêm ${Math.min(100, ds.length - hien)} lô (còn ${ds.length - hien})</button></div>` : ''}`;
  $('#bang').scrollTop = cu; danhDau();
}
$('#bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('them' in b.dataset) { hien += 100; return veBang() } if (b.dataset.m) return mo(b.dataset.m, 1); const i = +b.dataset.c; chieu = i === cot ? -chieu : 1; cot = i; veBang() };

// ---------- tìm mã lô: nhận V1-01, v1.1, "a3 12a", A312A…
const khoa = v => { const m = v.toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim().match(/^([VA])\s*(\d)\s*0*(\d+A?)$/); return m ? `${m[1]}${m[2]}-${m[3].padStart(m[3].endsWith('A') ? 3 : 2, '0')}` : '' };
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), r = khoa(q.value); if (THEO.has(r)) { q.setCustomValidity(''); q.blur(); if (!hop(THEO.get(r))) { loc.pk = loc.d = null; dat('tt', null) } mo(r, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng V1-01, V4-12A, A3-08 hoặc A6-18.'); q.reportValidity() } };
$('#q').oninput = e => e.target.setCustomValidity('');
document.addEventListener('click', e => { const b = e.target.closest('[data-pk]'); if (!b) return; $('#sa-ban').scrollIntoView(); xem(b.dataset.pk) });
if (Q.cap_nhat) $('#capNhat').textContent = 'Quỹ căn cập nhật ' + Q.cap_nhat;
the(); dem(); veBang();

// ---------- sa bàn 3D trên ảnh vệ tinh (mặc định) và mặt bằng 2D
const g3 = $('#g3');
const cheDo = ba => { che3 = ba; g3.hidden = !ba; $('#map').hidden = ba; S3?.bat(ba); for (const [id, v] of [['#b3', true], ['#b2', false]]) { $(id).classList.toggle('on', v === ba); $(id).setAttribute('aria-pressed', v === ba) }
  if (!ba) { map.invalidateSize(); xem(khuDang); if (chon) map.setView(ll(chon.c), Math.max(map.getZoom(), 0)) } else if (chon) S3?.chon(chon.m, true); window.__track?.('che_do', { v: ba ? '3d' : '2d' }) };
$('#b3').onclick = () => cheDo(true); $('#b2').onclick = () => cheDo(false);
const moi3 = () => cheDo(false);
try {
  const [M, K] = await Promise.all([import('./canh-3d.js?v=7'), tai('vt.json?v=2')]);
  S3 = M.taoCanh(g3, K, {
    dau: 't',
    mau: ma => { const c = THEO.get(ma), q = QH[ma], t = q && TT[q.tt]; return { tt: q?.tt, mai: t ? t[1] : null, mo: hop(c), gia: !!(q && q.gia && q.tt !== 'ban') } },
    nhan: ma => { const c = THEO.get(ma), q = QH[ma]; return [ma, q && q.gia && q.tt !== 'ban' ? gia(q.gia) : c.d + ' m²'] },
    onLo: ma => mo(ma),
  });
  if (chon) S3.chon(chon.m);
} catch (e) { console.warn('3D', e); $('#b3').hidden = true; moi3() }
window.__noblepalace = { map, mo, xem, cheDo, get S3() { return S3 } };
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => chon ? chon.p.map(ll) : null);
