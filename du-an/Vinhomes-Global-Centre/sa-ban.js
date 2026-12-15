// Sa bàn 4 phân khu Vinhomes Global Centre trên ảnh vệ tinh (Leaflet + Esri World Imagery)
// du-lieu.json: khu {A..D: ranh phân khu}, duong [{t tên, k loại, p toạ độ}], diem [{t,p,k}], san ranh sân vận động, xa [[tên,[lat,lng]]]
// quy-hang.json: {"cap_nhat":"dd/mm/yyyy","can":{}}. Khi chủ đầu tư ra hàng thì nạp căn vào đây. KHÔNG đưa tên đại lý.
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const D = await fetch('du-lieu.json?v=1').then(r => r.json());
const KHU = {
  A: { c: '#e0b040', ten: 'Đô thị TOD, trung tâm thương mại', s: '1.858 ha', v: 'Phía bắc, từ đường Phan Trọng Tuệ tới Vành đai 4', x: 'Nhà cao tầng, văn phòng, thương mại quanh tổ hợp ga Ngọc Hồi', t: [20.922, 105.812] },
  B: { c: '#ff5a52', ten: 'Trung tâm thể thao', s: '3.009 ha', v: 'Ở giữa và phía nam, từ Vành đai 4 xuống', x: 'Sân vận động VinFast – Trống Đồng, cung thể thao dưới nước, khu liên hợp thể thao', t: [20.881, 105.832] },
  C: { c: '#58a6ff', ten: 'Đô thị sinh thái ven sông', s: '1.626 ha', v: 'Phía đông, giữa cao tốc Pháp Vân – Cầu Giẽ và sông Hồng', x: 'Nhà ở, nghỉ dưỡng, vui chơi giải trí, hành lang xanh ven sông', t: [20.864, 105.897] },
  D: { c: '#4fd184', ten: 'Thể thao và nghỉ dưỡng', s: '2.645 ha', v: 'Phía tây, hai bên quốc lộ 21B tới trục 21C', x: 'Nhà ở, sân golf, công viên bách thảo – bách thú', t: [20.826, 105.786] }
};
const NET = { ct: ['#ffb020', 5], ql: ['#fff', 3], xd: ['#ffb020', 5, '10 8'], mt: ['#d58bff', 4], ds: ['#fff', 3, '4 8'] };
const map = L.map('map', { zoomSnap: .25, zoomDelta: .5, wheelPxPerZoomLevel: 90, minZoom: 10, maxZoom: 18, zoomControl: false }).setView([20.87, 105.835], 11.5);
L.control.zoom({ position: 'topleft', zoomInTitle: 'Phóng to', zoomOutTitle: 'Thu nhỏ' }).addTo(map);
map.attributionControl.setPrefix(false);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 18, maxZoom: 18, attribution: 'Ảnh vệ tinh © Esri, Maxar. Đường, ga © OpenStreetMap' }).addTo(map);
const nhan = (t, p, c, o = {}) => L.tooltip({ permanent: true, direction: 'center', className: c, interactive: false, ...o }).setLatLng(p).setContent(t);

let chon = null, diem = null;
const kieu = k => ({ color: KHU[k].c, weight: k === chon ? 5 : 3, fillColor: KHU[k].c, fillOpacity: k === chon ? .42 : chon ? .12 : .27 });
const O = {}, LK = L.featureGroup().addTo(map), GT = L.layerGroup().addTo(map), XA = L.layerGroup();
for (const k in KHU) { O[k] = L.polygon(D.khu[k], kieu(k)).addTo(LK); nhan(`<b>${k}</b>${KHU[k].s}`, KHU[k].t, 'ten').addTo(LK) }
for (const r of D.duong) { L.polyline(r.p, { color: '#1d2023', weight: NET[r.k][1] + 2.5, opacity: .5, interactive: false }).addTo(GT); L.polyline(r.p, { color: NET[r.k][0], weight: NET[r.k][1], dashArray: NET[r.k][2] }).bindTooltip(esc(r.t), { sticky: true }).addTo(GT) }
L.polygon(D.san, { color: '#fff', weight: 2, fillColor: '#e31b23', fillOpacity: .9, interactive: false }).addTo(map);
for (const d of D.diem) { const g = d.k === 'ga'; L.circleMarker(d.p, { radius: g ? 5 : 7, color: '#fff', weight: 2, fillColor: g ? '#8d35c9' : d.k === 'sv' ? '#e31b23' : '#e08a00', fillOpacity: 1, interactive: false }).addTo(g ? GT : map); nhan(esc(d.t), d.p, 'ti' + (g && d.t !== 'Ga Ngọc Hồi' ? ' g' : ''), { direction: d.k === 'sv' ? 'bottom' : /Yên Phú|Tam Hưng|Mễ Sở/.test(d.t) ? 'left' : 'right', offset: d.k === 'sv' ? [0, 8] : [/Yên Phú|Tam Hưng|Mễ Sở/.test(d.t) ? -8 : 8, 0] }).addTo(g ? GT : map) }
for (const [t, p] of D.xa) nhan(esc(t), p, 'ti xa').addTo(XA);
const toan = () => map.fitBounds(L.featureGroup(Object.values(O)).getBounds(), { paddingTopLeft: [16, 16], paddingBottomRight: [16, innerWidth > 900 ? 70 : 60] });
const kt = () => { $('#map').classList.toggle('kt', map.getZoom() < 11.6); $('#map').classList.toggle('vua', map.getZoom() < 12.7) };
map.on('zoomend', kt); toan(); kt(); new ResizeObserver(() => map.invalidateSize()).observe($('#khung'));
const bat = (id, l) => $(id).onclick = e => { const on = !map.hasLayer(l); on ? l.addTo(map) : l.remove(); e.currentTarget.classList.toggle('on', on); e.currentTarget.setAttribute('aria-pressed', on) };
bat('#bt', GT); bat('#bx', XA); $('#br').onclick = () => { chon = null; ve(); toan() };

// điểm bấm nằm trong phân khu nào, cách các mốc bao xa
const trong = (q, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][0] > q[0]) !== (p[j][0] > q[0]) && q[1] < (p[j][1] - p[i][1]) * (q[0] - p[i][0]) / (p[j][0] - p[i][0]) + p[i][1]) r = !r; return r };
const MOC = [['Sân vận động VinFast – Trống Đồng', [20.8462, 105.8312]], ['Ga Ngọc Hồi', [20.9161, 105.8426]], ['Cầu Mễ Sở', [20.8927, 105.9109]], ['Hồ Gươm', [21.0287, 105.8524]]];
const km = (a, b) => (map.distance(a, b) / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' km';
const zalo = t => `<p style="margin:12px 0 0;display:flex;gap:8px;flex-wrap:wrap"><a class="nut r" target="_blank" rel="noopener" href="https://zalo.me/0914669669">${t}</a>`;
function the() {
  const k = chon && KHU[chon];
  $('#card').innerHTML = (k ? `<b class="m">Phân khu ${chon}</b><dl><div><dt>Diện tích</dt><dd>${k.s}</dd></div><div><dt>Định hướng</dt><dd>${k.ten}</dd></div><div style="grid-column:1/-1"><dt>Vị trí</dt><dd>${k.v}</dd></div><div style="grid-column:1/-1"><dt>Chức năng chính</dt><dd>${k.x}</dd></div><div><dt>Mở bán</dt><dd>Chưa công bố</dd></div><div><dt>Giá bán</dt><dd>Chưa công bố</dd></div></dl>`
    : diem ? '<b class="m">Ngoài 4 phân khu</b><p class="mut" style="margin-top:8px">Điểm anh chị bấm nằm ngoài ranh tham khảo của dự án.</p>'
      : '<h3>Bấm vào một phân khu trên sa bàn</h3><p class="mut">Xem diện tích, định hướng và khoảng cách từ đúng điểm anh chị bấm tới sân vận động, ga Ngọc Hồi, Hồ Gươm.</p>')
    + (diem ? `<h3>Từ điểm đã bấm, theo đường chim bay</h3><table><tbody>${MOC.map(m => `<tr><td>${m[0]}</td><td class="n">${km(diem, m[1])}</td></tr>`).join('')}</tbody></table>` : '')
    + zalo('Nhận tin mở bán') + (diem ? `<a class="nut" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${diem[0].toFixed(5)},${diem[1].toFixed(5)}">Chỉ đường</a>` : '') + '</p>';
}
const ghim = L.circleMarker([0, 0], { radius: 8, color: '#fff', weight: 3, fillColor: '#1d2023', fillOpacity: 1, interactive: false });
const ve = () => { for (const k in O) O[k].setStyle(kieu(k)); document.querySelectorAll('#khu button').forEach(b => { b.classList.toggle('on', b.dataset.k === chon); b.setAttribute('aria-pressed', b.dataset.k === chon) }); the() };
const taiDiem = p => { diem = p; chon = Object.keys(KHU).find(k => trong(p, D.khu[k])) || null; ghim.setLatLng(p).addTo(map); ve(); if (innerWidth > 900) $('#panel').scrollTop = 0 };
map.on('click', e => taiDiem([e.latlng.lat, e.latlng.lng]));
const moKhu = k => { chon = k; diem = null; ghim.remove(); ve(); map.fitBounds(O[k].getBounds(), { padding: [30, 50] }) };
$('#khu').innerHTML = Object.entries(KHU).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false"><i style="background:${v.c}"></i>Khu ${k} · ${v.s}</button>`).join('');
$('#khu').onclick = e => { const b = e.target.closest('button'); if (b) moKhu(b.dataset.k) };
document.querySelectorAll('[data-khu]').forEach(b => b.onclick = () => { $('#sa-ban').scrollIntoView(); moKhu(b.dataset.khu) });

// ô tìm: phân khu, xã phường, sân vận động, ga, cầu
const bo = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();
const TIM = [...Object.keys(KHU).map(k => ['Phân khu ' + k, k]), ...D.diem.map(d => [d.t, d.p]), ...D.xa];
$('#goiy').innerHTML = TIM.map(t => `<option value="${esc(t[0])}">`).join('');
$('#f').onsubmit = e => {
  e.preventDefault(); const q = bo($('#q').value); if (!q) return; const t = TIM.find(x => bo(x[0]) === q) || TIM.find(x => bo(x[0]).includes(q)); $('#q').blur();
  if (!t) { $('#card').innerHTML = `<h3>Chưa tìm thấy “${esc($('#q').value)}”</h3><p class="mut">Thử tên xã như Ngọc Hồi, Thường Tín, Thanh Oai, hoặc “Phân khu B”, “Sân vận động”.</p>`; return }
  $('#sa-ban').scrollIntoView(); if (typeof t[1] === 'string') return moKhu(t[1]);
  map.setView(t[1], D.xa.includes(t) ? 13 : 13.5); if (!D.xa.includes(t)) return taiDiem(t[1]);
  if (!map.hasLayer(XA)) $('#bx').click(); chon = diem = null; ghim.remove(); ve();
  $('#card').innerHTML = `<b class="m">${esc(t[0])}</b><p style="margin-top:8px">Một phần địa bàn nằm trong quy hoạch Vinhomes Global Centre. Bấm đúng vị trí anh chị quan tâm trên sa bàn để xem điểm đó thuộc phân khu nào.</p>`;
};
the();

// xem sơ đồ phóng to
const ph = $('#phong'), pi = ph.querySelector('img'); let tl = 1, truoc;
const co = v => { tl = Math.min(3, Math.max(.2, v)); pi.style.width = pi.naturalWidth * tl + 'px' };
document.addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; truoc = b; pi.onload = () => co(Math.min(1, (innerWidth - 20) / pi.naturalWidth)); pi.src = b.dataset.z; pi.alt = ph.querySelector('b').textContent = b.dataset.t; ph.hidden = false; ph.querySelector('[data-d]').focus() });
ph.onclick = e => { if (e.target.dataset.k) co(tl * e.target.dataset.k); if ('d' in e.target.dataset) dong() };
const dong = () => { ph.hidden = true; truoc?.focus() }; addEventListener('keydown', e => { if (e.key === 'Escape' && !ph.hidden) dong() });
