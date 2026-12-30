import { lopVeTinh } from '/assets/mat-nuoc.js?v=17';
// Sa bàn Vinhomes Thăng Long (Nam An Khánh, Hà Nội) trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: 816 lô {m mã tuyến-số, k loại lk|sh|sl|dl, b bàn giao H|T|1|B|2 theo sơ đồ bán hàng (thiếu = không ghi rõ), u phân khu, n mẫu nhà, h hướng phía đường theo mã (độ, đo trên bản đồ), c tâm, t [góc chữ, dài, rộng mét], p ranh lô [lat,lng]}
// duong: tim đường {k mã, t tên, m màu, r rộng mét, p điểm}. Chế độ Mặt bằng vẽ nền, đường, lô, số nhà bằng canvas nên phóng to mấy cũng nét.
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{"LP4-36":{"tt":"con|check|ban","gia":26000,"dt":130}}} – gia tính theo triệu, dt là m² theo sổ. KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tai = (u, o) => fetch(u, o).then(r => { if (!r.ok) throw Error(u); return r.json() });
const [D, Q] = await Promise.all([tai('du-lieu.json?v=3'), tai('quy-hang.json', { cache: 'no-cache' }).catch(() => ({}))]);
const so0 = x => x.toLocaleString('vi-VN');
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), QH = Q.can || {};
const LOAI = { sl: ['Biệt thự song lập', '#ffd34d'], dl: ['Biệt thự đơn lập', '#ff7fe0'], lk: ['Liền kề', '#8db4ff'], sh: ['Shophouse', '#ff9b4a'] };
const KHU = { LCT: 'Long Cảnh Tây', LCD: 'Long Cảnh Đông', LH: 'Long Hưng', LK: 'Long Khánh', LP: 'Long Phú' };
// mẫu nhà: [đất, xây dựng, sàn (m²), số tầng, công năng, bản vẽ]
const MAU = {
  T5: ['436', '170', '325,07', 2, '4 ngủ, 4 vệ sinh, phòng giúp việc', 't5'], T4: ['250', '110', '283,81', 3, '4 ngủ, 4 vệ sinh, phòng giúp việc', 't4'],
  'T3-A': ['154', '76', '296,04', 4, '5 ngủ, 6 vệ sinh, phòng thờ', 't3a'], 'T3-B': ['154', '76', '266,83', 4, '5 ngủ, 6 vệ sinh, phòng gym', 't3b'], 'T3-C': ['196,2', '79,8', '274,81', 4, '', ''],
  'T2-A': ['123', '66', '254,72', 4, '5 ngủ, 6 vệ sinh, phòng thờ', 't2a'], 'T2-B': ['123', '66', '230,76', 4, '5 ngủ, 6 vệ sinh', 't2b'], 'T2-C': ['129,5', '69,8', '258,53', 4, '', ''],
  'T1-B': ['90', '66', '256,16', 4, '4 ngủ, 5 vệ sinh, phòng thờ', 't1b'], 'T1-A': ['90', '66', '256,17', 4, 'Tầng 1 kinh doanh, 3 ngủ, 4 vệ sinh, phòng thờ', 't1a'] };
const DUONG = { LCT: 'Long Cảnh Tây', LCĐ: 'Long Cảnh Đông', LC: 'Long Cảnh', LH: 'Long Hưng', LK: 'Long Khánh', LP: 'Long Phú' };
const duong = c => { const [, a, n] = c.m.match(/^(\D+)(\d*)-/); return DUONG[a] + (n ? ' ' + n : '') };
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const HG = ['Bắc', 'Đông Bắc', 'Đông', 'Đông Nam', 'Nam', 'Tây Nam', 'Tây', 'Tây Bắc'], nhomH = h => h == null ? -1 : Math.round(h / 45) % 8;
const tenH = c => c.h == null ? '' : HG[nhomH(c.h)];
// tình trạng bàn giao ban đầu theo sơ đồ bán hàng: [tên, màu nhạt để đọc rõ số nhà]
const BG = { H: ['Hoàn thiện', '#f7a3cb'], T: ['Thô', '#8ed3a0'], 1: ['Thô 1', '#f9c65c'], B: ['Bán hoàn thiện 1', '#8fcaf3'], 2: ['Bán hoàn thiện 2', '#fff27d'], X: ['Không ghi rõ', '#ffffff'] };
const bg = c => c.b || 'X';
const gia = g => g >= 1000 ? so0(Math.round(g / 10) / 100) + ' tỷ' : so0(g) + ' tr';

// ---------- bản đồ
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 13, maxZoom: 21, zoomControl: false, tap: false });
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
lopVeTinh(L, 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 19, maxZoom: 21, attribution: 'Ảnh vệ tinh © Esri, Maxar, Earthstar Geographics' }).addTo(map);
map.createPane('mb').style.zIndex = 350;
let chon = null, xemMB = false, xemBH = false; const loc = { b: null, k: null, u: null, h: null, n: null };
const hop = c => (loc.b == null || bg(c) === loc.b) && (loc.k == null || c.k === loc.k) && (loc.u == null || c.u === loc.u) && (loc.h == null || nhomH(c.h) === loc.h) && (loc.n == null || c.n === loc.n);
const coLoc = () => loc.b != null || loc.k != null || loc.u != null || loc.h != null || loc.n != null;
let manh = 1, dam = 1; const NHAT = { sl: '#fff3bf', dl: '#ffd9f4', lk: '#d6e4ff', sh: '#ffdcc0' };
const R = L.canvas({ padding: .3 });
const kieu = c => {
  const q = QH[c.m], t = q && TT[q.tt], on = hop(c), s = c === chon;
  return { renderer: R, color: s ? '#e31b23' : on ? (xemMB ? '#5b646b' : '#fff') : '#cfd4d8', weight: s ? 4 : (on ? (xemMB ? .9 : 1) : .6) * manh, opacity: on || s ? 1 : .35, fillColor: t ? t[1] : xemMB ? (on ? (xemBH ? BG[bg(c)][1] : NHAT[c.k]) : '#f2f3f3') : LOAI[c.k][1], fillOpacity: s ? .15 : !on ? (xemMB ? dam : .03) : t ? .65 : xemMB ? dam : .42 };
};
L.polygon(D.ranh, { renderer: R, interactive: false, fill: false, color: '#ffd34d', weight: 2.5, dashArray: '7 6' }).addTo(map);
for (const c of CAN) c.o = L.polygon(c.p, kieu(c)).addTo(map).on('click', () => mo(c.m));
// ---------- lớp canvas: nền mặt bằng (dưới lô) và chữ (trên lô), vẽ lại theo mức phóng nên luôn nét
const DAY = new Map(); for (const c of CAN) { const [, d, n] = c.m.match(/^(.+)-(\d+)A?$/), k = d + n % 2; c.so = c.m.split('-')[1]; DAY.has(k) || DAY.set(k, []); DAY.get(k).push(c) }
// cả dãy cùng cỡ chữ: rg bề ngang lô, dg cỡ chữ tối đa theo chiều sâu lô; ut thứ tự ưu tiên khi ghi thưa
for (const ds of DAY.values()) { const v = ds.map(c => c.t[2]).sort((a, b) => a - b)[ds.length >> 1]; const dg = Math.min(...ds.map(c => c.t[1])), lm = Math.max(...ds.map(c => c.m.length)); ds.forEach((c, i) => { c.dg = dg * .9 / (lm * .62); c.rg = Math.min(v, c.t[2] * 1.7); c.ut = i === 0 || i === ds.length - 1 ? 0 : i % 4 === 0 ? 1 : i % 2 === 0 ? 2 : 3 }) }
const THU = [...CAN].sort((a, b) => a.ut - b.ut);
const FONT = '"Be Vietnam Pro",system-ui,sans-serif';
const Lop = L.Layer.extend({
  initialize(pane, ham) { this.pn = pane; this.ham = ham },
  onAdd(m) { this.e = L.DomUtil.create('canvas', 'chu leaflet-zoom-hide', m.getPane(this.pn)); m.on('moveend zoomend resize', this.ve, this); this.ve() },
  onRemove(m) { window.Nhay?.go(this.e); this.e.remove(); m.off('moveend zoomend resize', this.ve, this) },
  ve() {
    const m = this._map; if (!m) return; const s = m.getSize(), dp = Math.min(devicePixelRatio || 1, 3), e = this.e, P = Math.round(s.x * (dp > 2 ? .12 : .2)), g = e.getContext('2d');
    const W = s.x + 2 * P, H = s.y + 2 * P; e.width = W * dp; e.height = H * dp; e.style.width = W + 'px'; e.style.height = H + 'px';
    const o = m.containerPointToLayerPoint([-P, -P]).round(); L.DomUtil.setPosition(e, o); if (this.ham === veChu) window.Nhay?.moi(e); g.setTransform(dp, 0, 0, dp, 0, 0); g.lineJoin = g.lineCap = 'round';
    const k = 2 ** m.getZoom() * 256 / (40075016.69 * Math.cos(21 * Math.PI / 180)); this.ham(g, p => { const a = m.latLngToLayerPoint(p); return [a.x - o.x, a.y - o.y] }, k, W, H);
  }
});
const net = (g, ds) => { g.beginPath(); ds.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)) };
function veNen(g, T, k) {
  net(g, D.ranh.map(T)); g.closePath(); g.fillStyle = '#e6eddf'; g.fill(); g.save(); g.clip();
  const ds = D.duong.map(d => [d, d.p.map(T)]);
  for (const [d, p] of ds) { net(g, p); g.strokeStyle = '#fff'; g.lineWidth = (d.r + 3.5) * k; g.stroke() }
  for (const [d, p] of ds) { net(g, p); g.strokeStyle = d.m; g.lineWidth = d.r * .82 * k; g.stroke() }
  g.restore();
}
function veChu(g, T, k, W, H, chiSo) {
  g.textAlign = 'center'; g.textBaseline = 'middle'; const day = []; let cam = 0;
  // chiếm chỗ: mỗi chữ là một dãy hình tròn dọc theo chữ, đè nhau thì bỏ chữ sau
  const cho = (x, y, w, h, a, ep) => { const n = Math.max(1, Math.ceil(w / h)), c = Math.cos(a), s = Math.sin(a), v = []; for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : -(w - h) / 2 + (w - h) * i / (n - 1); v.push([x + c * t, y + s * t, h / 2]) } if (v.some(p => (ep ? day.slice(0, cam) : day).some(q => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < (p[2] + q[2]) ** 2))) return false; day.push(...v); return true };
  const chu = (t, x, y, a, f, dam, nen, vien) => { g.save(); g.translate(x, y); g.rotate(a); g.font = `${dam} ${f}px ${FONT}`; if (vien) { g.lineWidth = vien; g.strokeStyle = nen === '#fff' ? 'rgba(0,0,0,.82)' : '#fff'; g.strokeText(t, 0, 0) } g.fillStyle = nen; g.fillText(t, 0, 0); g.restore() };
  const nhan = (ds, cao, rong) => ds.forEach(t => { const [x, y] = T(t.p); cho(x, y, t.t.length * rong + 26, cao, 0, 1) });
  const z = map.getZoom(); if (z < 17.25) nhan(D.khu, 30, 9); if (z >= 17.6 && map.hasLayer(TI)) nhan(D.tienIch, 26, 7.4); cam = day.length;
  // căn có giá hoặc đang chọn
  for (const c of CAN) {
    const q = QH[c.m]; if (!(q && q.gia && q.tt !== 'ban') || !hop(c)) continue; const [x, y] = T(c.c), t = gia(q.gia);
    const n = Math.max(6, Math.min(13, 13 * 2 ** ((z - 18.75) * .75))); g.font = `700 ${n}px ${FONT}`; const w = g.measureText(t).width + n * .9; if (z < 17 || !cho(x, y, w, 20, 0)) { g.fillStyle = TT[q.tt][1]; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); continue }
    g.fillStyle = '#fff'; g.strokeStyle = TT[q.tt][1]; g.lineWidth = 2; g.fillRect(x - w / 2, y - n * .77, w, n * 1.54); g.strokeRect(x - w / 2, y - n * .77, w, n * 1.54); chu(t, x, y + .5, 0, n, 700, '#1d2023'); if (c !== chon) window.Nhay?.o(g.canvas, g, x - w / 2, y - n * .77, w, n * 1.54, q.tt, t, n);
  }
  // tên đường chạy theo tim đường
  const fd = Math.max(12.5, Math.min(d0(k), 19)); g.font = `800 ${fd}px ${FONT}`;
  for (const d of D.duong) {
    if (!d.t) continue; const p = d.p.map(T), L0 = [0]; for (let i = 1; i < p.length; i++) L0.push(L0[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const dai = L0.at(-1), tai = s => { let i = 1; while (i < L0.length - 1 && L0[i] < s) i++; const t = (s - L0[i - 1]) / (L0[i] - L0[i - 1] || 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t] };
    for (const t of [d.t, d.k]) {
      const w = g.measureText(t).width, n = Math.max(1, Math.floor(dai / Math.max(340, w * 2.6))); let duoc = 0; if (w > dai * .92) continue;
      for (let i = 0; i < n; i++) for (const le of [0, -.18, .18, -.34, .34]) {
        const s = dai * (i + .5 + le) / n; if (s < w / 2 || s > dai - w / 2) continue; const a = tai(s - w / 2), b = tai(s + w / 2), c = tai(s); if (Math.hypot(b[0] - a[0], b[1] - a[1]) < w * .94) continue;
        const x = (a[0] + b[0] + 2 * c[0]) / 4, y = (a[1] + b[1] + 2 * c[1]) / 4; if (x < -60 || y < -60 || x > W + 60 || y > H + 60) continue;
        let goc = Math.atan2(b[1] - a[1], b[0] - a[0]); if (goc > Math.PI / 2) goc -= Math.PI; if (goc <= -Math.PI / 2) goc += Math.PI;
        if (!cho(x, y, w + 6, fd + 2, goc)) continue; chu(t, x, y, goc, fd, 800, xemMB ? '#1d2023' : '#fff', 4); duoc = 1; break;
      }
      if (duoc) break;
    }
  }
  // số nhà: đủ chỗ thì ghi mọi lô, chưa đủ thì ghi thưa, chữ nhỏ dần theo bản đồ (anh Hiếu 23/12/2026)
  const mau = xemMB ? '#1d2023' : '#fff';
  for (const c of chon ? [chon, ...THU] : THU) {
    if (!hop(c) && c !== chon) continue; const q = QH[c.m]; if (q && q.gia && q.tt !== 'ban') continue; const [x, y] = T(c.c); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
    const a = c.t[0] * Math.PI / 180, doc = chiSo ? 0 : Math.min(c.rg * .66, c.dg) * k, to = Math.min(c.rg * k * .78, 17);
    if (doc >= 13) { const f = Math.min(doc, 21); if (cho(x, y, c.m.length * f * .62, f, a, 1)) chu(c.m, x, y, a, f, 700, mau, xemMB ? 0 : f * .26); continue }
    const f = to >= 10.9 ? Math.max(11.5, to) : Math.max(5.5, to * 1.05), w = c.so.length * f * .64; if (to >= 10.9) { if (cho(x, y, w, f, a, 1)) chu(c.so, x, y, a, f, 700, mau, xemMB ? 0 : 3); continue }
    if (cho(x, y, w + 3, f + 1.5, 0)) chu(c.so, x, y, 0, f, 700, mau, 3);
  }
}
const d0 = k => 11.5 * k * .62;
const MB = new Lop('mb', veNen);
const CHU = new Lop('tooltipPane', veChu);
const tip = (p, cls, h) => L.tooltip({ permanent: true, direction: 'center', className: cls, interactive: false }).setLatLng(p).setContent(h);
const TI = L.layerGroup(D.tienIch.map(t => tip(t.p, 'ti', (t.n ? `<b>${t.n}</b>` : '') + esc(t.t)))).addTo(map);
const KU = L.layerGroup(D.khu.map(t => tip(t.p, 'ku', esc(t.t)))).addTo(map);
CHU.addTo(map); Promise.all(['700', '800'].map(w => document.fonts?.load(w + ' 13px "Be Vietnam Pro"', 'Đường 0123'))).then(() => CHU.ve());
const khungLo = L.latLngBounds(D.ranh), toan = () => map.fitBounds(khungLo, { padding: [10, 10] });
const muc = () => { const z = map.getZoom(), e = $('#map'); e.classList.toggle('xa', z < 17.6); e.classList.toggle('gan', z >= 17.25); const w = z < 16.5 ? .45 : z < 17.75 ? .6 : 1; if (w !== manh) { manh = w; CAN.forEach(c => c.o.setStyle(kieu(c))) } };
map.on('zoomend', muc); toan(); muc();
new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const ve = () => { CAN.forEach(c => c.o.setStyle(kieu(c))); CHU.ve() };

const doiNen = (v, b) => { xemMB = !!v; xemBH = !!b; $('#bm').classList.toggle('on', v && !b); $('#bh').classList.toggle('on', !!b); $('#cg').hidden = !b; if (!b && loc.b != null) dat('b', null); $('#bv').classList.toggle('on', !v); $('#mo').hidden = !v; v ? MB.addTo(map) : MB.remove(); $('#map').classList.toggle('mbm', v); tienIch(!v); ve() };
const tienIch = on => { on ? TI.addTo(map) : TI.remove(); $('#bt').classList.toggle('on', on); $('#bt').setAttribute('aria-pressed', on) };
$('#bm').onclick = () => doiNen(true); $('#bh').onclick = () => doiNen(true, true); $('#bv').onclick = () => doiNen(false);
$('#mo input').oninput = e => { dam = e.target.value / 100; map.getPane('mb').style.opacity = dam; CAN.forEach(c => c.o.setStyle(kieu(c))) };
$('#bt').onclick = () => { tienIch(!map.hasLayer(TI)); CHU.ve() };
$('#br').onclick = toan;
const kh = $('#khung'); if (!kh.requestFullscreen) $('#bf').hidden = true;
$('#bf').onclick = () => document.fullscreenElement ? document.exitFullscreen() : kh.requestFullscreen().catch(() => { });
document.addEventListener('fullscreenchange', () => { $('#bf').textContent = document.fullscreenElement ? 'Thu lại' : 'Phóng to' });

// ---------- thẻ căn
function the() {
  const c = chon;
  if (!c) { $('#card').innerHTML = '<h3>Bấm vào một căn trên sa bàn</h3><p class="mut" style="margin:0">Xem mã căn, mẫu nhà, diện tích thiết kế, hướng và bản vẽ các tầng. Phóng to để đọc mã từng căn.</p>'; return }
  const q = QH[c.m], t = q && TT[q.tt], l = LOAI[c.k], u = MAU[c.n];
  $('#card').innerHTML = `<b class="m">${c.m}</b>${t ? `<span class="tt ${q.tt}">${t[0]}${q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : ''}</span>` : ''}
<dl><div><dt>Loại hình</dt><dd>${l[0]}</dd></div><div><dt>Phân khu</dt><dd>${KHU[c.u]}</dd></div>
<div><dt>Tuyến đường</dt><dd>${duong(c)}</dd></div><div><dt>Hướng phía đường này</dt><dd>${tenH(c)}</dd></div>
${c.b ? `<div style="grid-column:1/-1"><dt>Bàn giao ban đầu theo sơ đồ bán hàng</dt><dd>${BG[c.b][0]}</dd></div>` : ''}
${u ? `<div><dt>Mẫu nhà</dt><dd>${c.n}, ${u[3]} tầng</dd></div>${q?.dt ? `<div><dt>Diện tích đất</dt><dd>${so0(q.dt)} m²</dd></div>` : `<div><dt>Đất của mẫu ${c.n}</dt><dd>${u[0]} m²</dd></div>`}<div><dt>Xây dựng tầng 1</dt><dd>${u[1]} m²</dd></div><div><dt>Tổng diện tích sàn</dt><dd>${u[2]} m²</dd></div>${u[4] ? `<div style="grid-column:1/-1"><dt>Công năng thiết kế</dt><dd>${u[4]}</dd></div>` : ''}` : `<div style="grid-column:1/-1"><dt>Diện tích, mẫu nhà</dt><dd>Mặt bằng không ghi mẫu cho lô này, liên hệ để kiểm tra</dd></div>`}</dl>
${u?.[5] ? `<button type="button" class="bv bvm" data-z="mb/${u[5]}.webp" data-t="Mẫu ${c.n}: mặt bằng các tầng"><img src="mb/${u[5]}.webp" alt="Mặt bằng các tầng mẫu ${c.n} Vinhomes Thăng Long"></button>` : ''}
<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi giá căn ${c.m} qua Zalo</a></p>`;
}
function mo(ma, bay) {
  const c = THEO.get(ma); if (!c) return; const cu = chon; chon = c; cu?.o.setStyle(kieu(cu)); c.o.setStyle(kieu(c)); c.o.bringToFront(); CHU.ve(); the(); danhDau(); window.__track?.(bay ? 'tim_can' : 'xem_can');
  if (bay) { $('#sa-ban').scrollIntoView(); map.setView(c.c, Math.max(map.getZoom(), 19.5)) }
  else if (innerWidth > 900) $('#panel').scrollTop = 0;
}

// ---------- lọc
const nut = (el, ds, khoa) => { el.innerHTML = ds.map(([n, v]) => `<button type="button" data-v="${v}" aria-pressed="false">${n}</button>`).join(''); el.onclick = e => { const b = e.target.closest('button'); if (b) dat(khoa, loc[khoa] === b.dataset.v || loc[khoa] === +b.dataset.v ? null : khoa === 'h' ? +b.dataset.v : b.dataset.v) } };
const dat = (khoa, v) => { loc[khoa] = v; for (const [id, k] of [['#cg', 'b'], ['#loai', 'k'], ['#khu', 'u'], ['#mau', 'n'], ['#huong', 'h']]) [...$(id).children].forEach(x => { const on = loc[k] != null && String(loc[k]) === x.dataset.v; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on) }); hien = 100; ve(); dem(); veBang() };
nut($('#cg'), ['H', 'T', '1', 'B', '2', 'X'].map(k => [`<i style="background:${BG[k][1]}"></i>${BG[k][0]}`, k]), 'b');
nut($('#loai'), Object.entries(LOAI).map(([k, l]) => [`<i style="background:${l[1]}"></i>${l[0]}`, k]), 'k');
nut($('#khu'), Object.entries(KHU).map(([k, n]) => [n, k]), 'u');
nut($('#mau'), Object.keys(MAU).map(k => [k, k]), 'n');
nut($('#huong'), HG.map((n, i) => [n, i]), 'h');
const dem = () => { const n = CAN.filter(hop).length; $('#kq').textContent = n === CAN.length ? `Đang hiện cả ${so0(n)} căn.` : n ? `${so0(n)} căn hợp bộ lọc.` : 'Không có căn nào hợp bộ lọc. Bỏ bớt một điều kiện để xem thêm.' };
document.addEventListener('click', e => { const b = e.target.closest('[data-mau]'); if (!b) return; loc.b = loc.k = loc.u = loc.h = null; dat('n', b.dataset.mau); $('#sa-ban').scrollIntoView(); toan() });
document.addEventListener('click', e => { const b = e.target.closest('[data-khu]'); if (!b) return; loc.b = loc.k = loc.n = loc.h = null; dat('u', b.dataset.khu); $('#sa-ban').scrollIntoView(); map.fitBounds(L.latLngBounds(CAN.filter(c => c.u === b.dataset.khu).flatMap(c => c.p)), { padding: [16, 16] }) });

// ---------- bảng cơ cấu
const dc = (u, k) => CAN.filter(c => (!u || c.u === u) && (!k || c.k === k)).length;
$('#coCau').innerHTML = `<table><thead><tr><th>Phân khu</th>${Object.values(LOAI).map(l => `<th class="n">${l[0].replace('Biệt thự song', 'Song').replace('Biệt thự đơn', 'Đơn')}</th>`).join('')}<th class="n">Tổng</th></tr></thead><tbody>${[...Object.entries(KHU), ['', 'Toàn dự án']].map(([u, n]) => `<tr><td><b>${n}</b></td>${Object.keys(LOAI).map(k => `<td class="n">${so0(dc(u, k)) === '0' ? '–' : so0(dc(u, k))}</td>`).join('')}<td class="n"><b>${so0(dc(u))}</b></td></tr>`).join('')}</tbody></table>`;

// ---------- bảng căn
const COT = [['Mã căn', c => c.m], ['Loại hình', c => LOAI[c.k][0]], ['Phân khu', c => KHU[c.u]], ['Mẫu nhà', c => c.n || '–'], ['Đất theo mẫu', c => c.n ? MAU[c.n][0] + ' m²' : '–'], ['Hướng', c => tenH(c) || '–'], ['Bàn giao ban đầu', c => c.b ? BG[c.b][0] : '–']];
let cot = 0, chieu = 1, hien = 100; const tn = new Intl.Collator('vi', { numeric: true });
const xep = (a, b) => tn.compare(COT[cot][1](a), COT[cot][1](b)) * chieu || tn.compare(a.m, b.m);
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

// ---------- tìm mã căn: nhận LP4-36, lp4 36, "Long Phú 4 số 36", LC-100, 4 = 2A, 13 = 11A…
const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').toUpperCase();
const SO = { 4: '2A', 13: '11A', 44: '42A', 49: '47A', 53: '51A', '42A': 44, '47A': 49 };
const khoa = s => { const x = boDau(s).replace(/LONG\s*CANH\s*TAY/g, 'LCT').replace(/LONG\s*CANH\s*DONG/g, 'LCD').replace(/LONG\s*CANH/g, 'LC').replace(/LONG\s*HUNG/g, 'LH').replace(/LONG\s*KHANH/g, 'LK').replace(/LONG\s*PHU/g, 'LP').replace(/\b(SO|CAN|LO)\b/g, ' '); const m = x.match(/^\W*(LCT|LCD|LC|LH|LK|LP)\W*(.*)$/); if (!m) return []; const g = m[2].match(/\d+A?/g) || []; return m[1] === 'LC' ? (g.length === 1 ? [m[1], '', g[0]] : []) : g.length === 2 ? [m[1], ...g] : [] };
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), [d, t, n] = khoa(q.value), k = d && (d.replace('LCD', 'LCĐ') + t + '-'), r = k && (THEO.has(k + n) ? k + n : THEO.has(k + SO[n]) ? k + SO[n] : null); if (r) { q.setCustomValidity(''); q.blur(); if (!hop(THEO.get(r))) { loc.b = loc.k = loc.u = loc.n = null; dat('h', null) } mo(r, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã gồm tên đường và số nhà, ví dụ LP4-36, LK7-12, LC-100, LCT2-15.'); q.reportValidity() } };
$('#q').oninput = e => e.target.setCustomValidity('');
the(); dem(); veBang();
window.__thangLong = { map, mo, doiNen, D, BG, veNen, veChu };
// căn đang chọn sáng, căn khác tối (assets/sang-can.js)
window.SangCan?.phang(map, () => chon?.p || null);
