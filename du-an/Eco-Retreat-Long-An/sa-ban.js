// Trang Eco Retreat: sa bàn 304 căn Rừng Hồng (canh-3d.js), toàn cảnh kiểu 360, thẻ căn, lọc, danh sách, ảnh.
const $ = s => document.querySelector(s), tai = u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(u));
const LOAI = { tt: ['Nhà phố trung tâm', '#e87a90'], dl: ['Nhà phố đại lộ', '#f2a154'], v: ['Nhà phố vườn', '#52b3a4'], bp: ['Biệt thự phố', '#8cc573'], sl: ['Biệt thự quảng trường song lập', '#a98adf'], dn: ['Biệt thự quảng trường đơn lập', '#8763cc'] };
const KT = { tt: ['7,2 × 18 m và 7,2 × 20 m', '284,9 – 331 m²'], dl: ['7,2 × 20 m và 11,2 × 20 m', '280,1 – 335,2 m²'], v: ['6 × 13,5 m và 6 × 14,5 m', '190,6 – 214 m²'], bp: ['9 × 13,5 m', '222,1 – 238,3 m²'], sl: ['9,5 × 20 m', '310,4 m²'], dn: ['12 × 20 m và 15,5 × 20 m', '312,3 – 403,9 m²'] };
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
const [D, Q] = await Promise.all([tai('du-lieu.json?v=1'), tai('quy-hang.json?v=' + Math.floor(Date.now() / 3e5)).catch(() => ({}))]);
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), so = s => parseFloat(String(s).replace(',', '.')), QH = {};
for (const [k, t] of [['sold', 'ban'], ['check', 'check'], ['available', 'con']]) for (const [m, x] of Object.entries(Q[k] || {})) QH[m] = { ...(x || {}), tt: t };
const coHang = Object.keys(QH).length > 0, gia = g => (g > 1e6 ? g / 1e9 : g / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + ' tỷ';
let chon = null, tap = null, dong = null, S3 = null, phang = false;
const mau = ma => { const c = THEO.get(ma), q = QH[ma], hop = dong ? c.l === dong || (dong === 'qt' && (c.l === 'sl' || c.l === 'dn')) : true; const n = LOAI[c.l][1]; return { nen: tap && tap.has(ma) ? '#1f7ae0' : q ? TT[q.tt][1] : hop ? n : '#d5d8d2', mai: tap && tap.has(ma) ? '#1f7ae0' : q ? TT[q.tt][1] : dong && hop ? n : '#b89c84' } };

// ---------- thẻ căn
function the() { const c = chon; if (!c) { $('#card').innerHTML = `<h3>Bấm vào một căn trên sa bàn</h3><p class="mut" style="margin:0">Xem mã căn, dòng sản phẩm, diện tích đất, hướng và kích thước. ${coHang ? 'Màu xanh lá là còn hàng, vàng là check admin, xám là đã bán.' : 'Rừng Hồng chưa có bảng hàng từng căn, giá và tình trạng sẽ hiện khi có.'}</p>`; return }
  const q = QH[c.m], t = q && TT[q.tt], k = KT[c.l];
  $('#card').innerHTML = `<b class="m">${c.m}</b><span class="tt ${q ? q.tt : ''}">${t ? t[0] + (q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : '') : 'Chưa có bảng hàng'}</span>
<dl><div><dt>Dòng sản phẩm</dt><dd>${LOAI[c.l][0]}</dd></div><div><dt>Diện tích đất</dt><dd>${c.d} m²</dd></div><div><dt>Hướng (theo bản đồ)</dt><dd>${c.h}</dd></div><div><dt>Mặt đường</dt><dd>${c.r}</dd></div><div><dt>Kích thước điển hình</dt><dd>${k[0]}</dd></div><div><dt>Tổng DT sàn của dòng</dt><dd>${k[1]}</dd></div></dl>
<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">Hỏi giá căn ${c.m} qua Zalo</a></p>` }
function mo(ma, toi) { const c = THEO.get(ma); if (!c) return; if (!$('#tc').hidden) toanCanh(false); chon = c; S3?.chon(ma, !!toi); the(); danhDau(); window.__track?.(toi ? 'tim_can' : 'xem_can'); if (toi) $('#sa-ban').scrollIntoView() }

// ---------- nút dòng sản phẩm
const NH = [[null, 'Cả Rừng Hồng', '#244b38'], ['tt', 'Nhà phố trung tâm', LOAI.tt[1]], ['dl', 'Nhà phố đại lộ', LOAI.dl[1]], ['v', 'Nhà phố vườn', LOAI.v[1]], ['bp', 'Biệt thự phố', LOAI.bp[1]], ['qt', 'Biệt thự quảng trường', LOAI.sl[1]]];
const cua = k => CAN.filter(c => !k || c.l === k || (k === 'qt' && (c.l === 'sl' || c.l === 'dn')));
$('#dong').innerHTML = NH.map(([k, t, m]) => `<button type="button" data-k="${k || ''}" class="${k ? '' : 'on'}" aria-pressed="${!k}"><i style="background:${m}"></i>${t}<small>${cua(k).length}</small></button>`).join('');
const locDong = k => { dong = k || null; for (const b of $('#dong').children) { const on = b.dataset.k === (k || ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) } chon = null; S3?.chon(null); S3?.capNhat(); S3?.nhin(dong ? cua(dong).map(c => c.m) : null); the(); hien = 60; veBang() };
$('#dong').onclick = e => { const b = e.target.closest('button'); if (b) locDong(b.dataset.k) };
document.addEventListener('click', e => { const b = e.target.closest('[data-dong]'); if (!b) return; if (!$('#tc').hidden) toanCanh(false); $('#sa-ban').scrollIntoView(); locDong(b.dataset.dong) });

// ---------- danh sách
const COT = [['Mã căn', c => c.m], ['Dòng sản phẩm', c => LOAI[c.l][0]], ['Đất', c => c.d + ' m²', c => so(c.d)], ['Hướng', c => c.h], ['Tình trạng', c => QH[c.m] ? TT[QH[c.m].tt][0] + (QH[c.m].gia ? ' · ' + gia(QH[c.m].gia) : '') : 'Hỏi giá']];
let cot = 0, chieu = 1, hien = 60; const tn = new Intl.Collator('vi', { numeric: true });
const danhDau = () => document.querySelectorAll('#bang tr[data-r]').forEach(r => r.style.background = r.dataset.r === chon?.m ? '#fdecee' : '');
function veBang() { const ds = cua(dong).filter(c => !tap || tap.has(c.m)).sort((a, b) => (COT[cot][2] ? COT[cot][2](a) - COT[cot][2](b) : tn.compare(COT[cot][1](a), COT[cot][1](b))) * chieu || tn.compare(a.m, b.m));
  $('#bang').innerHTML = `<table><thead><tr>${COT.map((x, i) => `<th><button type="button" data-c="${i}">${x[0]}${i === cot ? (chieu > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${ds.slice(0, hien).map(c => `<tr data-r="${c.m}"><td><button type="button" data-m="${c.m}">${c.m}</button></td>${COT.slice(1).map(x => `<td>${x[1](c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${ds.length > hien ? `<div class="them"><button type="button" class="nut" data-them>Xem thêm (còn ${ds.length - hien} căn)</button></div>` : ''}`; danhDau() }
$('#bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('them' in b.dataset) { hien += 100; return veBang() } if (b.dataset.m) return mo(b.dataset.m, 1); const i = +b.dataset.c; chieu = i === cot ? -chieu : 1; cot = i; veBang() };

// ---------- tìm mã căn
const gon = v => v.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/([A-Z])0+(?=\d)/g, '$1'), KHOA = new Map(CAN.map(c => [gon(c.m), c.m]));
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), m = KHOA.get(gon(q.value)); if (m) { q.setCustomValidity(''); q.blur(); mo(m, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng TN-52, TN5-12, QT-81.'); q.reportValidity() } }; $('#q').oninput = e => e.target.setCustomValidity('');

// ---------- ảnh
const ANH = { 'Rừng Hồng': [['toan-canh-rung-hong', 'Toàn cảnh Rừng Hồng và Forest Onsen'], ['rung-hong-va-ho-thien-nga', 'Rừng Hồng và hồ Thiên Nga'], ['quang-truong-le-hoi', 'Quảng trường Lễ Hội'], ['quang-truong-sang-tao', 'Quảng trường Sáng Tạo'], ['nha-pho-trung-tam-dai-lo', 'Nhà phố trung tâm trên đại lộ'], ['nha-pho-trung-tam-goc', 'Nhà phố trung tâm, căn góc'], ['nha-pho-trung-tam-goc-2', 'Nhà phố trung tâm, góc phố'], ['nha-pho-trung-tam-ho-thien-nga-3', 'Nhà phố trung tâm đường Hồ Thiên Nga 3'], ['pho-di-bo-forest-onsen', 'Phố đi bộ Forest Onsen'], ['nha-pho-dai-lo', 'Nhà phố đại lộ'], ['nha-pho-vuon', 'Nhà phố vườn'], ['biet-thu-pho', 'Biệt thự phố'], ['biet-thu-quang-truong', 'Biệt thự quảng trường'], ['biet-thu-quang-truong-tren-cao', 'Biệt thự quảng trường nhìn từ trên cao'], ['ban-cong-hoa-hong', 'Ban công hoa hồng']],
  'Rừng Phượng': [['rung-phuong-toan-canh', 'Toàn cảnh Rừng Phượng'], ['rung-phuong-dai-lo-quang-truong', 'Đại lộ Quảng Trường'], ['rung-phuong-dai-lo-mua-thu', 'Đại lộ Mùa Thu và Forest Onsen'], ['rung-phuong-truong-edison', 'Trường Edison'], ['rung-phuong-ven-song', 'Dãy nhà ven sông'], ['rung-phuong-vuon-cong-dong', 'Vườn cộng đồng'], ['rung-phuong-nha-pho-vuon-tren-cao', 'Nhà phố vườn nhìn từ trên cao'], ['rung-phuong-shophouse-ban-ngay', 'Shophouse ban ngày'], ['rung-phuong-shophouse-chieu-toi', 'Shophouse chiều tối'], ['rung-phuong-biet-thu-song-lap', 'Biệt thự song lập'], ['rung-phuong-biet-thu', 'Biệt thự'], ['rung-phuong-phong-khach', 'Phòng khách'], ['rung-phuong-phong-ngu', 'Phòng ngủ']],
  'Retreat Forest': [['retreat-forest-ven-ho', 'Retreat Forest bên hồ Thiên Nga'], ['retreat-forest-tu-tren-cao', 'Retreat Forest từ trên cao'], ['retreat-forest-duong-ven-ho', 'Đường dạo ven hồ'], ['ho-thien-nga-cau-go', 'Cầu gỗ hồ Thiên Nga'], ['retreat-forest-vuon-boi-thu', 'Vườn Bội Thu'], ['retreat-forest-vuon-binh-minh', 'Vườn Bình Minh'], ['retreat-forest-villa-song-lap', 'Villa Rừng song lập']],
  'Ảnh thực tế': [['tt-hoang-hon-cau-go', 'Cầu gỗ hồ Thiên Nga lúc hoàng hôn'], ['tt-binh-minh', 'Bình minh trên hồ'], ['tt-nha-mau-ven-ho', 'Nhà mẫu ven hồ'], ['tt-duong-cay', 'Đường dạo và hàng cây'], ['tt-bo-ho', 'Bờ hồ Thiên Nga'], ['tt-duong-dao', 'Đường quanh hồ'], ['tt-thien-nga-den', 'Thiên nga đen trên hồ']] };
let nhomA = 'Rừng Hồng', xi = 0, xds = [];
$('#tabA').innerHTML = Object.keys(ANH).map(k => `<button type="button" data-k="${k}">${k} · ${ANH[k].length}</button>`).join('');
const veAnh = k => { nhomA = k; for (const b of $('#tabA').children) b.classList.toggle('on', b.dataset.k === k); $('#luoi').innerHTML = ANH[k].map(([f, t], i) => `<button type="button" data-i="${i}"><img src="pc/${f}-nho.webp" alt="${t}, Eco Retreat" loading="lazy" width="720" height="450"><span>${t}</span></button>`).join('') };
$('#tabA').onclick = e => { const b = e.target.closest('button'); if (b) veAnh(b.dataset.k) }; veAnh(nhomA);
const X = $('#xem'); document.body.append(X); const veX = () => { const [f, t] = xds[xi]; X.querySelector('img').src = `pc/${f}.webp`; X.querySelector('img').alt = t; X.querySelector('p').textContent = `${t} (${xi + 1}/${xds.length})` }, moX = (ds, i) => { xds = ds; xi = i; X.hidden = false; veX() }, sangX = d => { xi = (xi + d + xds.length) % xds.length; veX() };
$('#luoi').onclick = e => { const b = e.target.closest('button'); if (b) moX(ANH[nhomA], +b.dataset.i) }; $('#xDong').onclick = () => X.hidden = true; $('#xT').onclick = () => sangX(-1); $('#xS').onclick = () => sangX(1); X.onclick = e => { if (e.target === X) X.hidden = true };
addEventListener('keydown', e => { if (X.hidden) return; if (e.key === 'Escape') X.hidden = true; if (e.key === 'ArrowLeft') sangX(-1); if (e.key === 'ArrowRight') sangX(1) }); let vx = 0; X.addEventListener('touchstart', e => vx = e.touches[0].clientX, { passive: true }); X.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - vx; if (Math.abs(d) > 50) sangX(d < 0 ? 1 : -1) });

// ---------- toàn cảnh kiểu 360: điểm bấm chỉ đặt ở chỗ nhận ra chắc trên phối cảnh (x, y tính theo % ảnh)
const CANH = [
  { a: 'toan-canh-rung-hong', t: 'Rừng Hồng', d: [[61, 50, 'Forest Onsen', '4 tòa tháp căn hộ F1, F2, R1, R2, tổng 662 căn.'], [41.5, 47, 'Hồ Thiên Nga', 'Hồ trung tâm rộng 12 ha.'], [57, 71, 'Rừng Hồng', '304 căn nhà phố, biệt thự quanh ba quảng trường. Vào sa bàn để xem mã từng căn.', 1]] },
  { a: 'rung-phuong-toan-canh', t: 'Rừng Phượng', d: [[74, 52, 'Trường Edison', 'Trường nằm cạnh sông, trong khu Rừng Phượng.'], [45, 57, 'Rừng Phượng', '325 căn nhà phố, biệt thự hai bên đại lộ.'], [40, 32, 'Hồ Thiên Nga', 'Hồ trung tâm rộng 12 ha.'], [27, 26, 'Forest Onsen', '4 tòa tháp căn hộ, 662 căn.']] },
  { a: 'retreat-forest-ven-ho', t: 'Retreat Forest', d: [[52, 45, 'Retreat Forest', '604 căn villa, nhà phố trong rừng, bên hồ Thiên Nga.'], [62, 82, 'Hồ Thiên Nga', 'Hồ trung tâm rộng 12 ha.'], [96, 57, 'Cầu gỗ', 'Cầu gỗ ra đảo cây trên hồ, đã có ngoài thực tế.']] },
  { a: 'quang-truong-le-hoi', t: 'Quảng trường Lễ Hội', d: [] }, { a: 'rung-phuong-dai-lo-mua-thu', t: 'Đại lộ Mùa Thu', d: [] }, { a: 'ho-thien-nga-cau-go', t: 'Hồ Thiên Nga', d: [] }, { a: 'tt-hoang-hon-cau-go', t: 'Ảnh thực tế', d: [] }];
let ci = 0; $('#tcD').innerHTML = CANH.map((c, i) => `<button type="button" data-i="${i}"><img src="pc/${c.a}-nho.webp" alt="" loading="lazy"><span>${c.t}</span></button>`).join('');
const veCanh = i => { ci = i; const c = CANH[i], im = $('#tcA img'); for (const b of $('#tcD').children) b.classList.toggle('on', +b.dataset.i === i); im.src = `pc/${c.a}.webp`; im.alt = `Phối cảnh ${c.t}, Eco Retreat`; $('#tcA').querySelectorAll('.dg').forEach(x => x.remove()); $('#tcT').hidden = true;
  const dat = () => { const W = $('#tcK').clientWidth, H = $('#tcK').clientHeight, k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k, le = (H - h) / 2; $('#tcA').style.width = w + 'px'; $('#tcA').querySelectorAll('.dg').forEach(x => x.remove());
    c.d.forEach(([x, y, t], j) => $('#tcA').insertAdjacentHTML('beforeend', `<button type="button" class="dg" data-j="${j}" style="left:${Math.min(Math.max(x / 100 * w, 66), w - 66)}px;top:${le + y / 100 * h}px"><span>${t}</span></button>`)); $('#tcK').scrollLeft = (w - W) / 2 };
  if (im.complete && im.naturalWidth) dat(); im.onload = dat; veCanh.dat = dat };
$('#tcA').onclick = e => { const b = e.target.closest('.dg'); if (!b) return; $('#tcA').querySelectorAll('.dg').forEach(x => x.classList.toggle('on', x === b)); const [, , t, m, vao] = CANH[ci].d[+b.dataset.j]; $('#tcT').innerHTML = `<b>${t}</b><p>${m}</p>${vao ? '<button type="button" data-dong="">Xem 304 căn trên sa bàn</button>' : ''}`; $('#tcT').hidden = false };
$('#tcD').onclick = e => { const b = e.target.closest('button'); if (b) veCanh(+b.dataset.i) };
{ const K = $('#tcK'); let x0 = null, s0 = 0; K.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { x0 = e.clientX; s0 = K.scrollLeft; e.preventDefault() } }); addEventListener('pointermove', e => { if (x0 != null) K.scrollLeft = s0 - (e.clientX - x0) }); addEventListener('pointerup', () => x0 = null); new ResizeObserver(() => { if (!$('#tc').hidden) veCanh.dat?.() }).observe(K) }
const toanCanh = on => { $('#tc').hidden = !on; if (on) { veCanh(ci); window.__track?.('che_do', { v: 'toan_canh' }) } };
$('#tcX').onclick = () => toanCanh(false);

// ---------- kiểu xem
const kieu = (v2) => { phang = v2; S3?.phang(v2); for (const [id, v] of [['#b3', false], ['#b2', true]]) { $(id).classList.toggle('on', v === v2); $(id).setAttribute('aria-pressed', v === v2) } $('#bTh').hidden = v2; if (chon) S3?.chon(chon.m, true) };
$('#b3').onclick = () => kieu(false); $('#b2').onclick = () => kieu(true); $('#bTc').onclick = () => toanCanh(true);
let thap = true; $('#bTh').onclick = () => { thap = !thap; S3?.thap(thap); $('#bTh').textContent = thap ? 'Ẩn tháp' : 'Hiện tháp' };
$('#bDu').onclick = () => locDong('');
the(); veBang();
try { const [M, K] = await Promise.all([import('./canh-3d.js?v=1'), tai('vt.json?v=1')]);
  S3 = M.taoCanh($('#g3'), K, { mau, gia: ma => !!(QH[ma]?.gia && QH[ma].tt !== 'ban'), nhan: ma => { const q = QH[ma]; return [ma, q?.gia && q.tt !== 'ban' ? gia(q.gia) : THEO.get(ma).d + ' m²'] }, onLo: ma => mo(ma) });
} catch (e) { console.warn('3D', e); toanCanh(true) }
// thanh tiêu chí tìm căn: chưa có bảng hàng thì lọc trên đủ 304 căn
if (window.LocCan) LocCan.tao({ khung: '#khung', them: ['dt'], thuTu: ['ma', 'loai', 'dt', 'huong', 'gia'], nhan: { huong: 'Hướng', gia: 'Khoảng tài chính', loai: 'Dòng sản phẩm' }, can: () => { const bu = ma => { const c = THEO.get(ma) || {}; return { loai: LOAI[c.l]?.[0], dt: so(c.d), huong: c.h } }; const ds = LocCan.tuQuy(Q, bu); return ds.length >= 5 ? ds : CAN.map(c => ({ ma: c.m, ten: c.m, tt: '', gia: null, dt: so(c.d), loai: LOAI[c.l][0], huong: c.h, tang: '' })) }, chon: ma => mo(ma, 1), loc: t => { tap = t; S3?.capNhat(); hien = 60; veBang() } });
const h = decodeURIComponent(location.hash.slice(1)); if (KHOA.has(gon(h))) mo(KHOA.get(gon(h)), 1); else if (h === 'toan-canh') toanCanh(true);
window.__eco = { mo, kieu, locDong, toanCanh, get S3() { return S3 } };
