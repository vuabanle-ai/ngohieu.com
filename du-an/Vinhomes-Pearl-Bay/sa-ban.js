// Sa bàn Vinhomes Pearl Bay Nha Trang trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: 898 lô {m mã, z phân khu N|L|R, k loại, s diện tích đất, u=1 nếu diện tích là số đo gần đúng, h hướng mặt tiền (độ), g đầu dãy, b sát biển, p ranh lô, c tâm, a góc chữ, l dài, w rộng (m)}
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"NT2-14":{"tt":"con|check|ban","gia":45000}}}, gia tính theo triệu. KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(u); return r.json() });
const [D, Q] = await Promise.all([tai('du-lieu.json?v=3'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const so = (x, n = 1) => x.toLocaleString('vi-VN', { minimumFractionDigits: n, maximumFractionDigits: n }), so0 = x => x.toLocaleString('vi-VN');
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), QH = Q.can || {}, dtich = c => c.u ? '≈ ' + so0(c.s) : so(c.s);
const KHU = { N: 'Ngọc Trai', L: 'Lam Ngọc', R: 'Ruby' };
const LOAI = {
  lk: ['Nhà liền kề', '#f2e573', '4 tầng'], dl: ['Biệt thự đơn lập', '#ef8fa6', '3 – 4 tầng'], sl: ['Biệt thự song lập', '#a99be0', '3 – 4 tầng'],
  sh: ['Shop TMDV', '#5fd3dc', '4 tầng'], bv: ['Biệt thự biển TMDV', '#2f9bff', ''], ht: ['Boutique hotel', '#ff9f43', '8 tầng']
};
const SH = { N: 'Lâu dài', L: '50 năm', R: '50 năm' }, BG = { N: 'Theo đợt từ 10/2026', L: '3/2027', R: '3/2027' };
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const H8 = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'], nhomH = h => Math.round(h / 45) % 8;
const PHO = { HN: 'Hồng Ngọc', HN1: 'Hồng Ngọc 1', TP: 'Trần Phú' }, pho = m => { const d = m.split('-')[0]; return PHO[d] || (d.startsWith('NT') ? 'Ngọc Trai ' : 'Lam Ngọc ') + d.slice(2) };
const gia = g => g >= 1000 ? so0(Math.round(g / 10) / 100) + ' tỷ' : so0(g) + ' tr';

// ---------- bản đồ
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 13, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
// Lớp tô xanh mặt biển phủ trên ảnh vệ tinh (3 độ nét: xa, vừa, gần dự án)
map.createPane('bien').style.zIndex = 300; map.getPane('bien').style.pointerEvents = 'none';
for (const [n, k] of [["xa",[[12.0425082,108.9992041],[12.3585971,109.4303955]]],["vua",[[12.1373744,109.1285615],[12.2638101,109.3010381]]],["gan",[[12.1907218,109.2013251],[12.2104774,109.2282745]]]]) L.imageOverlay(`bien-${n}.webp`, k, { pane: 'bien' }).addTo(map);
map.createPane('mb').style.zIndex = 350;
const MB = L.imageOverlay('mat-bang-ve-tinh.webp', D.khung, { pane: 'mb' });
let chon = null, xemMB = false; const loc = { z: null, k: null, h: null, s: null, v: null };
const DT = [['Dưới 80 m²', 0, 80], ['80 – 100 m²', 80, 100.05], ['100 – 160 m²', 100.05, 160], ['160 – 300 m²', 160, 300], ['Trên 300 m²', 300, 1e9]];
const VT = [['Sát biển', c => c.b], ['Đầu dãy, lô góc', c => c.g]];
const hop = c => (loc.z == null || c.z === loc.z) && (loc.k == null || c.k === loc.k) && (loc.h == null || nhomH(c.h) === loc.h) && (loc.s == null || c.s >= DT[loc.s][1] && c.s < DT[loc.s][2]) && (loc.v == null || VT[loc.v][1](c));
const CDT = { lk: '#f2e573', dl: '#e894a8', sl: '#a29bcd', sh: '#99dcdf', bv: '#99dcdf', ht: '#99dcdf' }; // màu gốc trên mặt bằng
const kieu = c => {
  const q = QH[c.m], t = q && TT[q.tt], on = hop(c), s = c === chon, gan = xemMB && map.getZoom() >= 18.5;
  return { color: s ? '#e31b23' : xemMB ? '#333' : '#14303a', weight: s ? 4 : xemMB ? .6 : 1, opacity: on || s ? 1 : .35, fillColor: t ? t[1] : gan ? CDT[c.k] : LOAI[c.k][1], fillOpacity: gan && on ? .94 : !on ? (xemMB ? 0 : .08) : t ? .8 : xemMB ? (locCo() ? .35 : 0) : .74 };
};
const locCo = () => Object.values(loc).some(v => v != null);
const ve2 = L.canvas({ padding: .3 });
for (const c of CAN) c.o = L.polygon(c.p, { ...kieu(c), renderer: ve2, smoothFactor: 0 }).addTo(map).on('click', () => mo(c.m));
const TI = L.layerGroup(D.tienIch.map(t => L.tooltip({ permanent: true, direction: 'center', className: 'ti' + (t.o ? ' o' : ''), interactive: false }).setLatLng(t.p).setContent(esc(t.t)))).addTo(map);
const khungLo = L.latLngBounds(CAN.flatMap(c => c.p)), toan = () => map.fitBounds(khungLo, { paddingTopLeft: [14, 14], paddingBottomRight: [14, innerWidth > 900 ? 74 : 110] });

// Lớp chữ: mã căn và diện tích xoay theo chiều dài lô, vẽ trên canvas cho nhẹ (898 lô)
const nhan = document.createElement('canvas'); nhan.id = 'nhan'; nhan.className = 'leaflet-zoom-hide'; map.createPane('chu').style.zIndex = 620; map.getPane('chu').style.pointerEvents = 'none'; map.getPane('chu').append(nhan);
const font = (n, d = 800) => `${d} ${n}px "Be Vietnam Pro",system-ui,sans-serif`;
function veChu() {
  const z = map.getZoom(), k = map.getSize(), px = k.x * .25, py = k.y * .25, r = Math.min(devicePixelRatio || 1, 2);
  const goc = map.containerPointToLayerPoint([-px, -py]), W = k.x + 2 * px, H = k.y + 2 * py; L.DomUtil.setPosition(nhan, goc);
  nhan.width = W * r; nhan.height = H * r; nhan.style.width = W + 'px'; nhan.style.height = H + 'px'; window.Nhay?.moi(nhan);
  $('#map').classList.toggle('kt', z < 16); $('#map').classList.toggle('xa', z > 18.4);
  const g = nhan.getContext('2d'), met = 256 * 2 ** z / (40075016.7 * Math.cos(12.2 * Math.PI / 180)); g.scale(r, r); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const c of CAN) {
    if (!hop(c) && c !== chon) continue;
    const p = map.latLngToLayerPoint(c.c).subtract(goc); if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) continue;
    const q = QH[c.m], co = q && q.gia && q.tt !== 'ban', rong = c.w * met, dai = c.l * met;
    let f = Math.min(rong * .62, dai / (c.m.length * .8), 13); const f2 = Math.min(rong * .36, dai / 6.6, 16), hai = f2 >= 9; if (hai) f = f2;
    if (co) { // giá trên căn còn hàng / check
      const t = gia(q.gia), n = Math.max(5.5, Math.min(f, 15)); g.font = font(n); const w = g.measureText(t).width + 10; g.fillStyle = '#fff'; g.strokeStyle = TT[q.tt][1]; g.lineWidth = 2; g.beginPath(); g.roundRect(p.x - w / 2, p.y - n * .8, w, n * 1.6, 5); g.fill(); g.stroke(); g.fillStyle = '#1d2023'; g.fillText(t, p.x, p.y + .5); if (c !== chon) window.Nhay?.o(nhan, g, p.x - w / 2, p.y - n * .8, w, n * 1.6, q.tt, t, n); continue
    }
    if (f < 7 || xemMB && z < 18.5) continue;
    g.save(); g.translate(p.x, p.y); g.rotate(c.a * Math.PI / 180); g.fillStyle = '#10181c'; g.strokeStyle = '#ffffffd9'; g.lineJoin = 'round';
    g.font = font(f); g.lineWidth = f * .22; const y = hai ? -f * .58 : 0; g.strokeText(c.m, 0, y); g.fillText(c.m, 0, y);
    if (hai) { g.font = font(f * .88, 600); const s = dtich(c) + ' m²'; g.strokeText(s, 0, f * .62); g.fillText(s, 0, f * .62) }
    g.restore();
  }
}
map.on('moveend resize', veChu); map.on('zoomend', () => { if (xemMB) CAN.forEach(c => c.o.setStyle(kieu(c))); veChu() }); toan(); document.fonts?.ready.then(veChu);
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const ve = () => { CAN.forEach(c => c.o.setStyle(kieu(c))); veChu() };

const doiNen = v => { xemMB = v; $('#bm').classList.toggle('on', v); $('#bv').classList.toggle('on', !v); $('#mo').hidden = !v; v ? MB.addTo(map) : MB.remove(); ve() };
$('#bm').onclick = () => doiNen(true); $('#bv').onclick = () => doiNen(false);
$('#mo input').oninput = e => MB.setOpacity(e.target.value / 100);
$('#bt').onclick = e => { const on = map.hasLayer(TI); on ? TI.remove() : TI.addTo(map); e.target.classList.toggle('on', !on); e.target.setAttribute('aria-pressed', !on) };
$('#br').onclick = toan;
const kh = $('#khung'); if (!kh.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kh.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to' });

// ---------- thẻ căn
const ANH = { lk: 'lien-ke-ngoc-trai', dl: 'biet-thu-ngoc-trai', sl: 'biet-thu-ngoc-trai', sh: 'shop-lam-ngoc', ht: 'boutique-hotel', bv: 'toan-canh' };
function the() {
  const c = chon;
  if (!c) { $('#card').innerHTML = `<h3>Bấm vào một căn trên sa bàn</h3><p class="mut">Xem mã căn, phân khu, loại hình, diện tích đất và hướng mặt tiền. Màu trên sa bàn là loại hình.</p><button type="button" class="bv" style="border-top:1px solid var(--line);padding:0" data-z="pc/toan-canh.jpg" data-t="Toàn cảnh Vinhomes Pearl Bay"><img style="height:auto" src="pc/toan-canh.jpg" width="800" height="449" alt="Phối cảnh toàn cảnh Vinhomes Pearl Bay bên vịnh Nha Trang"></button>`; return }
  const q = QH[c.m], t = q && TT[q.tt], l = LOAI[c.k];
  $('#card').innerHTML = `<b class="m">${c.m}</b>${t ? `<span class="tt ${q.tt}">${t[0]}${q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : ''}</span>` : ''}
<dl><div><dt>Phân khu</dt><dd>${KHU[c.z]}</dd></div><div><dt>Loại hình</dt><dd>${l[0]}</dd></div>
<div><dt>Diện tích đất</dt><dd>${dtich(c)} m²</dd></div><div><dt>Số tầng</dt><dd>${l[2] || 'Đang cập nhật'}</dd></div>
<div><dt>Đường trước nhà</dt><dd>${pho(c.m)}</dd></div><div><dt>Hướng mặt tiền</dt><dd>${H8[nhomH(c.h)]}</dd></div>
<div><dt>Sở hữu</dt><dd>${SH[c.z]}</dd></div><div><dt>Bàn giao dự kiến</dt><dd>${BG[c.z]}</dd></div>
${c.b || c.g ? `<div style="grid-column:1/-1"><dt>Vị trí</dt><dd>${[c.b && 'Sát biển', c.g && 'Đầu dãy'].filter(Boolean).join(', ')}</dd></div>` : ''}</dl>
${c.u ? '<p class="mut">Diện tích lô này bị che trên mặt bằng, số hiện là số đo gần đúng.</p>' : ''}
<button type="button" class="bv" style="border-top:1px solid var(--line);padding:0" data-z="pc/${ANH[c.k]}.jpg" data-t="Phối cảnh ${l[0]}"><img style="height:auto" src="pc/${ANH[c.k]}.jpg" width="800" height="449" alt="Phối cảnh minh họa ${l[0]}"></button>
<p style="margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap"><a class="nut r" target="_blank" rel="noopener" href="https://zalo.me/0914669669">Hỏi giá căn này</a><a class="nut" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${c.c[0]},${c.c[1]}">Chỉ đường</a></p>`;
}
function mo(ma, bay) {
  const c = THEO.get(ma); if (!c) return; chon = c; ve(); c.o.bringToFront(); the(); danhDau();
  history.replaceState(null, '', '#' + ma);
  if (bay) { $('#sa-ban').scrollIntoView(); map.setView(c.c, Math.max(map.getZoom(), 19)) } else if (innerWidth > 900) $('#panel').scrollTop = 0;
}

// ---------- lọc
const nut = (el, ds, khoa) => { el.innerHTML = ds.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) dat(khoa, loc[khoa] != null && String(loc[khoa]) === b.dataset.v ? null : b.dataset.v) }; el.dataset.khoa = khoa };
function dat(khoa, v) {
  loc[khoa] = v == null ? null : 'zk'.includes(khoa) ? v : +v;
  document.querySelectorAll('.chips[data-khoa]').forEach(el => [...el.children].forEach(x => { const on = loc[el.dataset.khoa] != null && String(loc[el.dataset.khoa]) === x.dataset.v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }));
  ve(); dem(); veBang();
}
const demC = f => CAN.filter(f).length;
nut($('#khu'), Object.entries(KHU).map(([k, n]) => [`${n} (${demC(c => c.z === k)})`, k]), 'z');
nut($('#loai'), Object.entries(LOAI).map(([k, l]) => [`<i style="background:${l[1]}"></i>${l[0]} (${demC(c => c.k === k)})`, k]), 'k');
nut($('#vtri'), VT.map((n, i) => [n[0], i]), 'v'); nut($('#huong'), H8.map((n, i) => [n, i]), 'h'); nut($('#dt'), DT.map((n, i) => [n[0], i]), 's');
const dem = () => { const n = demC(hop); $('#kq').textContent = n === CAN.length ? `Đang hiện cả ${n} lô.` : n ? `${n} lô hợp bộ lọc.` : 'Không có lô nào hợp bộ lọc. Bỏ bớt một điều kiện để xem thêm.'; $('#xoa').hidden = !locCo() };
$('#xoa').onclick = () => { for (const k in loc) loc[k] = null; dat('z', null) };

// ---------- bảng danh sách
const tn = new Intl.Collator('vi', { numeric: true }), TK = Object.keys(KHU), TL = Object.keys(LOAI);
const COT = [['Mã căn', c => c.m, 0], ['Phân khu', c => TK.indexOf(c.z), 0], ['Loại hình', c => TL.indexOf(c.k), 0], ['Đất (m²)', c => c.s, 1], ['Hướng', c => nhomH(c.h), 0]];
let cot = 0, chieu = 1;
const xep = (a, b) => { const f = COT[cot][1], x = f(a), y = f(b); return (typeof x === 'string' ? tn.compare(x, y) : x - y) * chieu || tn.compare(a.m, b.m) };
function veBang() {
  $('#bang').innerHTML = `<table><thead><tr>${COT.map((x, i) => `<th class="${x[2] ? 'n' : ''}" aria-sort="${i === cot ? (chieu > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-c="${i}">${x[0]}${i === cot ? (chieu > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${CAN.filter(hop).sort(xep).map(c => `<tr><td><button type="button" data-m="${c.m}">${c.m}</button></td><td>${KHU[c.z]}</td><td>${LOAI[c.k][0]}</td><td class="n">${dtich(c)}</td><td>${H8[nhomH(c.h)]}</td></tr>`).join('')}</tbody></table>`;
  $('#bang').scrollTop = 0; danhDau();
}
function danhDau() { $('#bang tr[style]')?.removeAttribute('style'); if (chon) $(`#bang [data-m="${chon.m}"]`)?.closest('tr').setAttribute('style', 'background:#fdecee') }
$('#bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) return mo(b.dataset.m, 1); const i = +b.dataset.c; chieu = i === cot ? -chieu : 1; cot = i; veBang() };

// ---------- phóng to ảnh
const P = $('#phong'), pi = P.querySelector('img'); let rong = 0, tro = null;
const moAnh = (u, t, e) => { tro = e; P.querySelector('b').textContent = t; pi.alt = t; pi.onload = () => { const w = P.querySelector('.cu'); rong = Math.min(w.clientWidth, w.clientHeight * pi.naturalWidth / pi.naturalHeight); pi.style.width = rong + 'px' }; pi.removeAttribute('src'); pi.src = u; P.hidden = false; document.body.style.overflow = 'hidden'; P.querySelector('[data-d]').focus() };
const dong = () => { P.hidden = true; document.body.style.overflow = ''; tro?.focus?.() };
P.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { rong = Math.max(200, Math.min(6000, rong * b.dataset.k)); pi.style.width = rong + 'px' } else dong() };
addEventListener('keydown', e => { if (e.key === 'Escape' && !P.hidden) dong() });
document.addEventListener('click', e => {
  const z = e.target.closest('[data-z]'); if (z) return moAnh(z.dataset.z, z.dataset.t, z);
  const k = e.target.closest('[data-khu]'); if (k) { for (const x in loc) loc[x] = null; dat('z', k.dataset.khu); $('#sa-ban').scrollIntoView(); map.fitBounds(L.latLngBounds(CAN.filter(hop).flatMap(c => c.p)), { padding: [20, 20] }) }
});

// ---------- tìm mã căn
const chuan = s => s.toUpperCase().replace(/[^A-Z0-9-]/g, '').replace(/-0+(?=\d)/, '-'), gon = s => chuan(s).replace('-', '');
const MA = new Map(CAN.flatMap(c => [[chuan(c.m), c.m], [c.m.replace('-', ''), c.m]]));
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), r = MA.get(chuan(q.value)) || MA.get(gon(q.value)); if (r) { q.setCustomValidity(''); q.blur(); mo(r, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng NT2-14, LN5-49, HN-51 hoặc TP-07.'); q.reportValidity() } };
$('#q').oninput = e => e.target.setCustomValidity('');
the(); dem(); veBang();
const h = decodeURIComponent(location.hash.slice(1)); if (THEO.has(h)) mo(h, 1);
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => chon?.p || null);
