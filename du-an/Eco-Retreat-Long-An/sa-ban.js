// Trang Eco Retreat: sa bàn toàn dự án (canh-3d.js). Rừng Hồng, Rừng Phượng, Rừng Mai, Retreat Forest, Retreat Island, Home Retreat (Mùa Xuân, Hạ, Thu) có mã từng căn; phân khu khác là điểm bấm có thông tin, ảnh.
const $ = s => document.querySelector(s), tai = u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(u));
const LOAI = { tt: ['Nhà phố trung tâm', '#e87a90'], dl: ['Nhà phố đại lộ', '#f2a154'], v: ['Nhà phố vườn', '#52b3a4'], bp: ['Biệt thự phố', '#8cc573'], sl: ['Biệt thự quảng trường song lập', '#a98adf'], dn: ['Biệt thự quảng trường đơn lập', '#8763cc'],
  vrs: ['Villa rừng song lập', '#73e68c'], vrd: ['Villa rừng đơn lập', '#00bf63'], vds: ['Villa rừng đặc biệt song lập', '#dff05f'], vdd: ['Villa rừng đặc biệt đơn lập', '#f5d445'], rq: ['Dinh thự rừng đặc biệt rẻ quạt', '#ffab33'], dls: ['Villa đại lộ song lập', '#f7b5e8'], dld: ['Villa đại lộ đơn lập', '#fc87c9'],
  // Home Retreat: mặt bằng chủ đầu tư phân dòng sản phẩm bằng màu, bản xem được chưa đủ nét để tách từng căn nên chỉ ghi theo khu
  // Rừng Phượng: dòng sản phẩm đọc theo màu lô trên mặt bằng chủ đầu tư (tools/eco-retreat/mau_lo.py)
  pdl: ['Nhà phố đại lộ 7,2 × 20 m', '#f4a964'], pd6: ['Nhà phố đại lộ 6 × 30 m', '#e3cf74'], pvu: ['Nhà phố vườn', '#7fcdb6'], pbd: ['Biệt thự đơn lập', '#4f9fe0'], pbs: ['Biệt thự song lập', '#9fd3f2'],
  // Rừng Mai: cũng đọc theo màu lô
  msh: ['Shophouse', '#f0b7a6'], msd: ['Shop Villa đơn lập', '#d98fc0'], mss: ['Shop Villa song lập', '#dcbfe0'], mth: ['Townhouse', '#9fd9c4'], mpd: ['Park Villa đơn lập', '#5aa3dc'], mps: ['Park Villa song lập', '#a9d6f2'],
  rix: ['Retreat Island', '#e9e3d2'],
  hx: ['Home Retreat Mùa Xuân', '#f0b95c'], hh: ['Home Retreat Mùa Hạ', '#5cc3e8'], ht: ['Home Retreat Mùa Thu', '#d48ae6'] };
const DONG_RI = 'Shop Villas đơn lập, song lập; dinh thự; biệt thự rẻ quạt; biệt thự đơn lập; biệt thự song lập, kiểu Modern Country, Lux Country, Modern Zen';
const DONG_HR = 'Shop Villas, Park Villas (đơn lập, song lập), Shophouse Đại lộ (7,5 × 18 – 20 m), Shophouse Mùa Hạ (6 × 30 m), Town Villas Mùa Xuân (6,5 × 20 m và 6,5 × 18 – 22 m), Town Villas Mùa Thu (7,5 × 16 – 18 m), Townhouse Mùa Xuân (6 × 15 – 23 m), Townhouse Mùa Hạ (6 × 20 – 22 m), Townhouse Mùa Thu (5 × 18 m)';
const KT = { tt: ['7,2 × 18 m và 7,2 × 20 m', '284,9 – 331 m²'], dl: ['7,2 × 20 m và 11,2 × 20 m', '280,1 – 335,2 m²'], v: ['6 × 13,5 m và 6 × 14,5 m', '190,6 – 214 m²'], bp: ['9 × 13,5 m', '222,1 – 238,3 m²'], sl: ['9,5 × 20 m', '310,4 m²'], dn: ['12 × 20 m và 15,5 × 20 m', '312,3 – 403,9 m²'] };
const TT = { con: ['Còn hàng', '#17a34a'], check: ['Check admin', '#f2b705'], ban: ['Đã bán', '#9aa0a6'] };
// thông tin từng phân khu; số căn theo tài liệu bán hàng. Khu có lo: 1 trong vt.json là khu đã có mã từng căn
const KHU = { rh: ['Rừng Hồng', 'Nhà phố và biệt thự quanh ba quảng trường, cạnh Forest Onsen. Bàn giao dự kiến tháng 12/2028.', 'toan-canh-rung-hong', '304 căn'],
  rf: ['Retreat Forest', 'Villa rừng, villa đại lộ và dinh thự rẻ quạt bên hồ Thiên Nga, gồm Rừng Thông và Rừng Bách.', 'retreat-forest-ven-ho', ''],
  fo: ['Forest Onsen', 'Bốn tòa tháp căn hộ F1, F2, R1, R2 bên hồ Thiên Nga.', 'pho-di-bo-forest-onsen', '662 căn hộ'],
  rp: ['Rừng Phượng', 'Nhà phố, biệt thự phía bắc Rừng Hồng, có trường Edison cạnh sông.', 'rung-phuong-toan-canh', '325 căn'],
  ri: ['Retreat Island', 'Khu đảo giữa dự án, nhà nằm dọc các nhánh kênh, giữa Đại lộ Mùa Hạ, Mùa Xuân và Vịnh Đảo.', 'mb-retreat-island', '483 căn'],
  rm: ['Rừng Mai', 'Shophouse, shop villa, townhouse và park villa dọc Đại lộ Công Viên, phía nam hồ Thiên Nga, có Zen Clubhouse.', 'mb-rung-mai', ''],
  thu: ['Home Retreat · Mùa Thu', 'Dải nhà phía bắc dự án, dọc Đại lộ Mùa Thu, có Tropical Clubhouse. Bàn giao dự kiến tháng 12/2027.', 'mb-home-retreat', ''],
  ha: ['Home Retreat · Mùa Hạ', 'Dải nhà phía tây bắc, dọc Đại lộ Mùa Hạ, sát sông. Bàn giao dự kiến tháng 12/2027.', 'mb-home-retreat', ''],
  xuan: ['Home Retreat · Mùa Xuân', 'Dải nhà phía nam Retreat Island, dọc Đại lộ Mùa Xuân. Bàn giao dự kiến tháng 12/2027.', 'mb-home-retreat', ''],
  sky: ['Sky Retreat', 'Hai tòa căn hộ 41 tầng và khu thấp tầng ở cửa ngõ phía tây nam.', 'toan-du-an', '2 tòa 41 tầng'] };
const [D, Q] = await Promise.all([tai('du-lieu.json?v=6'), tai('quy-hang.json?v=' + Math.floor(Date.now() / 3e5)).catch(() => ({}))]);
const CAN = D.can, THEO = new Map(CAN.map(c => [c.m, c])), so = s => parseFloat(String(s).replace(',', '.')), QH = {};
for (const [k, t] of [['sold', 'ban'], ['check', 'check'], ['available', 'con']]) for (const [m, x] of Object.entries(Q[k] || {})) QH[m] = { ...(x || {}), tt: t };
const coHang = Object.keys(QH).length > 0, gia = g => (g > 1e6 ? g / 1e9 : g / 1e3).toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + ' tỷ';
const CO_LO = new Set(CAN.map(c => c.k)), demKhu = k => CAN.filter(c => c.k === k).length; for (const k of ['rf', 'rp', 'rm', 'ri', 'thu', 'ha', 'xuan']) if (CO_LO.has(k)) KHU[k][3] = demKhu(k) + ' căn';
let chon = null, tap = null, khu = null, dong = null, S3 = null, phang = false;
const hopDong = c => !dong || c.l === dong || (dong === 'qt' && (c.l === 'sl' || c.l === 'dn'));
const MAI = { rh: '#b89c84', rf: '#b4bccb', rp: '#bfa58f', rm: '#c4ad98', ri: '#b9b2a6', thu: '#c7b3a2', ha: '#bcc4c0', xuan: '#cdb9a0' };
const mau = ma => { const c = THEO.get(ma), q = QH[ma], hop = !khu || c.k !== khu || hopDong(c), loc = tap && tap.has(ma), n = LOAI[c.l][1]; return { nen: loc ? '#1f7ae0' : q ? TT[q.tt][1] : hop ? n : '#d5d8d2', mai: loc ? '#1f7ae0' : q ? TT[q.tt][1] : dong && khu === c.k && hop ? n : c.k === 'rf' && ma.charCodeAt(ma.length - 1) % 3 === 0 ? '#c9917f' : MAI[c.k] } };

// ---------- thẻ căn, thẻ phân khu
const zalo = t => `<p style="margin:12px 0 0"><a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">${t}</a></p>`;
function the() { const c = chon;
  if (!c && khu) { const k = KHU[khu], co = CO_LO.has(khu); $('#card').innerHTML = `<b class="m" style="font-size:21px">${k[0]}</b><span class="tt">${k[3] || 'Chủ đầu tư chưa công bố số căn'}</span><p style="margin:10px 0 8px">${k[1]}</p><button type="button" class="anhK" data-anh="${k[2]}"><img src="pc/${k[2]}-nho.webp" alt="${k[0]}, Eco Retreat" loading="lazy"></button>
<p class="mut" style="margin:8px 0 0">${co ? 'Bấm vào một căn trên sa bàn để xem mã, diện tích.' : 'Phân khu này chưa có mã từng căn trên sa bàn, đang chờ bản vẽ nét của chủ đầu tư.'}</p>${zalo('Hỏi giá ' + k[0] + ' qua Zalo')}`; return }
  if (!c) { $('#card').innerHTML = `<h3>Bấm vào một phân khu hoặc một căn</h3><p class="mut" style="margin:0">Sa bàn gồm ${Object.keys(KHU).length} phân khu của Eco Retreat. Rừng Hồng, Rừng Phượng, Rừng Mai, Retreat Forest, Retreat Island và Home Retreat đã có mã, diện tích ${CAN.length.toLocaleString('vi-VN')} căn. ${coHang ? 'Màu xanh lá là còn hàng, vàng là check admin, xám là đã bán.' : 'Chưa có bảng hàng từng căn, giá và tình trạng sẽ hiện khi có.'}</p>`; return }
  const q = QH[c.m], t = q && TT[q.tt], k = KT[c.l];
  $('#card').innerHTML = `<b class="m">${c.m}</b><span class="tt ${q ? q.tt : ''}">${t ? t[0] + (q.gia && q.tt !== 'ban' ? ' · ' + gia(q.gia) : '') : 'Chưa có bảng hàng'}</span>
<dl><div><dt>Phân khu</dt><dd>${KHU[c.k][0]}</dd></div><div><dt>Dòng sản phẩm</dt><dd>${c.g === 'hr' || c.g === 'ri' ? 'Chưa tách từng căn' : LOAI[c.l][0] + (c.x ? ' · căn góc hoặc cạnh xẻ khe' : '')}</dd></div><div><dt>Diện tích đất</dt><dd>${c.d} m²</dd></div><div><dt>Mặt đường${c.k === 'rh' ? '' : ' (theo mã căn)'}</dt><dd>${c.r}</dd></div>${c.h ? `<div><dt>Hướng (theo bản đồ)</dt><dd>${c.h}</dd></div>` : '<div><dt>Hướng</dt><dd>Sơ đồ không ghi</dd></div>'}${k ? `<div><dt>Kích thước điển hình</dt><dd>${k[0]}</dd></div><div><dt>Tổng DT sàn của dòng</dt><dd>${k[1]}</dd></div>` : ''}</dl>${c.g ? '<p class="mut" style="margin:8px 0 0">Mã căn, diện tích chép đúng mặt bằng chủ đầu tư. Hình lô trên sa bàn dựng lại theo vị trí nhãn, lệch 1 – 2 m, chờ đối chiếu bản vẽ gốc.' + (c.g === 'hr' ? ' Home Retreat gồm các dòng: ' + DONG_HR + '.' : c.g === 'ri' ? ' Retreat Island gồm: ' + DONG_RI + '.' : ' Dòng sản phẩm đọc theo màu lô trên mặt bằng.') + '</p>' : ''}${zalo('Hỏi giá căn ' + c.m + ' qua Zalo')}` }
function mo(ma, toi) { const c = THEO.get(ma); if (!c) return; if (!$('#tc').hidden) toanCanh(false); if (khu && khu !== c.k) datKhu(c.k, true); chon = c; S3?.chon(ma, !!toi); the(); danhDau(); window.__track?.(toi ? 'tim_can' : 'xem_can'); if (toi) $('#sa-ban').scrollIntoView() }

// ---------- chọn phân khu, dòng sản phẩm
const TTU = ['rh', 'rf', 'fo', 'rp', 'ri', 'rm', 'thu', 'ha', 'xuan', 'sky'];
$('#chips').innerHTML = `<button type="button" data-k="" class="on" aria-pressed="true">Cả dự án<small>${TTU.length} khu</small></button>` + TTU.map(k => `<button type="button" data-k="${k}" aria-pressed="false">${KHU[k][0].replace('Home Retreat · ', '')}<small>${CO_LO.has(k) ? demKhu(k) : KHU[k][3].replace(/ căn.*| tòa.*/, '') || '·'}</small></button>`).join('');
const NHOM = { rh: [['tt'], ['dl'], ['v'], ['bp'], ['qt', 'Biệt thự quảng trường', LOAI.sl[1]]], rf: [['vrs'], ['vrd'], ['vds'], ['vdd'], ['rq'], ['dls'], ['dld']], rp: [['pdl'], ['pd6'], ['pvu'], ['pbd'], ['pbs']], rm: [['msh'], ['mth'], ['msd'], ['mss'], ['mpd'], ['mps']] };
const cua = (k, d) => CAN.filter(c => (!k || !CO_LO.has(k) || c.k === k) && (!d || c.l === d || (d === 'qt' && (c.l === 'sl' || c.l === 'dn'))));
function veDong() { const ds = NHOM[khu]; $('#dong').hidden = !ds; if (!ds) return; $('#dong').innerHTML = `<button type="button" data-d="" class="${dong ? '' : 'on'}" aria-pressed="${!dong}"><i style="background:#244b38"></i>Cả ${KHU[khu][0]}<small>${demKhu(khu)}</small></button>` + ds.map(([d, t, m]) => `<button type="button" data-d="${d}" class="${dong === d ? 'on' : ''}" aria-pressed="${dong === d}"><i style="background:${m || LOAI[d][1]}"></i>${t || LOAI[d][0]}<small>${cua(khu, d).length}</small></button>`).join('') }
function datKhu(k, im) { khu = k || null; dong = null; for (const b of $('#chips').children) { const on = b.dataset.k === (k || ''); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on) } veDong(); if (!im) { chon = null; S3?.chon(null) } S3?.capNhat(); if (!im) S3?.nhinKhu(khu); the(); hien = 60; veBang(); $('#bDu').hidden = !khu }
$('#chips').onclick = e => { const b = e.target.closest('button'); if (b) { datKhu(b.dataset.k); window.__track?.('chon_khu', { v: b.dataset.k || 'tat_ca' }) } };
$('#dong').onclick = e => { const b = e.target.closest('button'); if (!b) return; dong = b.dataset.d || null; veDong(); chon = null; S3?.chon(null); S3?.capNhat(); S3?.nhin(cua(khu, dong).map(c => c.m)); the(); hien = 60; veBang() };
document.addEventListener('click', e => { const b = e.target.closest('[data-khu]'); if (b) { if (!$('#tc').hidden) toanCanh(false); $('#sa-ban').scrollIntoView(); datKhu(b.dataset.khu) } const a = e.target.closest('.anhK'); if (a) { const ds = Object.values(ANH).flat(), i = ds.findIndex(x => x[0] === a.dataset.anh); moX(i < 0 ? [[a.dataset.anh, KHU[khu]?.[0] || '']] : ds, Math.max(i, 0)) } });

// ---------- danh sách
const COT = [['Mã căn', c => c.m], ['Phân khu', c => KHU[c.k][0]], ['Dòng sản phẩm', c => LOAI[c.l][0]], ['Đất', c => c.d + ' m²', c => so(c.d)], ['Tình trạng', c => QH[c.m] ? TT[QH[c.m].tt][0] + (QH[c.m].gia ? ' · ' + gia(QH[c.m].gia) : '') : 'Hỏi giá']];
let cot = 0, chieu = 1, hien = 60; const tn = new Intl.Collator('vi', { numeric: true });
const danhDau = () => document.querySelectorAll('#bang tr[data-r]').forEach(r => r.style.background = r.dataset.r === chon?.m ? '#fdecee' : '');
function veBang() { const ds = cua(khu, dong).filter(c => !tap || tap.has(c.m)).sort((a, b) => (COT[cot][2] ? COT[cot][2](a) - COT[cot][2](b) : tn.compare(COT[cot][1](a), COT[cot][1](b))) * chieu || tn.compare(a.m, b.m));
  $('#bangTin').textContent = `Đang hiện ${ds.length.toLocaleString('vi-VN')} căn${khu && CO_LO.has(khu) ? ' của ' + KHU[khu][0] : ''}. Bấm mã căn để xem vị trí trên sa bàn, bấm tiêu đề cột để sắp xếp.`;
  $('#bang').innerHTML = `<table><thead><tr>${COT.map((x, i) => `<th><button type="button" data-c="${i}">${x[0]}${i === cot ? (chieu > 0 ? ' ↑' : ' ↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${ds.slice(0, hien).map(c => `<tr data-r="${c.m}"><td><button type="button" data-m="${c.m}">${c.m}</button></td>${COT.slice(1).map(x => `<td>${x[1](c)}</td>`).join('')}</tr>`).join('')}</tbody></table>${ds.length > hien ? `<div class="them"><button type="button" class="nut" data-them>Xem thêm (còn ${ds.length - hien} căn)</button></div>` : ''}`; danhDau() }
$('#bang').onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('them' in b.dataset) { hien += 150; return veBang() } if (b.dataset.m) return mo(b.dataset.m, 1); const i = +b.dataset.c; chieu = i === cot ? -chieu : 1; cot = i; veBang() };

// ---------- tìm mã căn
const gon = v => v.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/([A-Z])0+(?=\d)/g, '$1'), KHOA = new Map(CAN.map(c => [gon(c.m), c.m]));
$('#f').onsubmit = e => { e.preventDefault(); const q = $('#q'), m = KHOA.get(gon(q.value)); if (m) { q.setCustomValidity(''); q.blur(); mo(m, 1) } else { q.setCustomValidity('Chưa thấy mã này. Mã có dạng TN-52, QT-81 (Rừng Hồng), T1-12, B10-05, MT-121 (Retreat Forest).'); q.reportValidity() } }; $('#q').oninput = e => e.target.setCustomValidity('');

// ---------- ảnh
const ANH = { 'Toàn dự án': [['toan-du-an', 'Toàn cảnh Eco Retreat và các tiện ích'], ['mb-home-retreat', 'Tổng mặt bằng, khu Home Retreat tô màu'], ['mb-retreat-island', 'Mặt bằng Retreat Island'], ['mb-rung-mai', 'Mặt bằng Rừng Mai']],
  'Rừng Hồng': [['toan-canh-rung-hong', 'Toàn cảnh Rừng Hồng và Forest Onsen'], ['rung-hong-va-ho-thien-nga', 'Rừng Hồng và hồ Thiên Nga'], ['quang-truong-le-hoi', 'Quảng trường Lễ Hội'], ['quang-truong-sang-tao', 'Quảng trường Sáng Tạo'], ['nha-pho-trung-tam-dai-lo', 'Nhà phố trung tâm trên đại lộ'], ['nha-pho-trung-tam-goc', 'Nhà phố trung tâm, căn góc'], ['nha-pho-trung-tam-goc-2', 'Nhà phố trung tâm, góc phố'], ['nha-pho-trung-tam-ho-thien-nga-3', 'Nhà phố trung tâm đường Hồ Thiên Nga 3'], ['pho-di-bo-forest-onsen', 'Phố đi bộ Forest Onsen'], ['nha-pho-dai-lo', 'Nhà phố đại lộ'], ['nha-pho-vuon', 'Nhà phố vườn'], ['biet-thu-pho', 'Biệt thự phố'], ['biet-thu-quang-truong', 'Biệt thự quảng trường'], ['biet-thu-quang-truong-tren-cao', 'Biệt thự quảng trường nhìn từ trên cao'], ['ban-cong-hoa-hong', 'Ban công hoa hồng']],
  'Retreat Forest': [['retreat-forest-ven-ho', 'Retreat Forest bên hồ Thiên Nga'], ['retreat-forest-tu-tren-cao', 'Retreat Forest từ trên cao'], ['retreat-forest-duong-ven-ho', 'Đường dạo ven hồ'], ['ho-thien-nga-cau-go', 'Cầu gỗ hồ Thiên Nga'], ['retreat-forest-vuon-boi-thu', 'Vườn Bội Thu'], ['retreat-forest-vuon-binh-minh', 'Vườn Bình Minh'], ['retreat-forest-villa-song-lap', 'Villa rừng song lập']],
  'Rừng Phượng': [['rung-phuong-toan-canh', 'Toàn cảnh Rừng Phượng'], ['rung-phuong-dai-lo-quang-truong', 'Đại lộ Quảng Trường'], ['rung-phuong-dai-lo-mua-thu', 'Đại lộ Mùa Thu và Forest Onsen'], ['rung-phuong-truong-edison', 'Trường Edison'], ['rung-phuong-ven-song', 'Dãy nhà ven sông'], ['rung-phuong-vuon-cong-dong', 'Vườn cộng đồng'], ['rung-phuong-nha-pho-vuon-tren-cao', 'Nhà phố vườn nhìn từ trên cao'], ['rung-phuong-shophouse-ban-ngay', 'Shophouse ban ngày'], ['rung-phuong-shophouse-chieu-toi', 'Shophouse chiều tối'], ['rung-phuong-biet-thu-song-lap', 'Biệt thự song lập'], ['rung-phuong-biet-thu', 'Biệt thự'], ['rung-phuong-phong-khach', 'Phòng khách'], ['rung-phuong-phong-ngu', 'Phòng ngủ']],
  'Ảnh thực tế': [['tt-hoang-hon-cau-go', 'Cầu gỗ hồ Thiên Nga lúc hoàng hôn'], ['tt-binh-minh', 'Bình minh trên hồ'], ['tt-nha-mau-ven-ho', 'Nhà mẫu ven hồ'], ['tt-duong-cay', 'Đường dạo và hàng cây'], ['tt-bo-ho', 'Bờ hồ Thiên Nga'], ['tt-duong-dao', 'Đường quanh hồ'], ['tt-thien-nga-den', 'Thiên nga đen trên hồ']] };
let nhomA = 'Toàn dự án', xi = 0, xds = [];
$('#tabA').innerHTML = Object.keys(ANH).map(k => `<button type="button" data-k="${k}">${k} · ${ANH[k].length}</button>`).join('');
const veAnh = k => { nhomA = k; for (const b of $('#tabA').children) b.classList.toggle('on', b.dataset.k === k); $('#luoi').innerHTML = ANH[k].map(([f, t], i) => `<button type="button" data-i="${i}"><img src="pc/${f}-nho.webp" alt="${t}, Eco Retreat" loading="lazy" width="720" height="450"><span>${t}</span></button>`).join('') };
$('#tabA').onclick = e => { const b = e.target.closest('button'); if (b) veAnh(b.dataset.k) }; veAnh(nhomA);
const X = $('#xem'); document.body.append(X); const veX = () => { const [f, t] = xds[xi]; X.querySelector('img').src = `pc/${f}.webp`; X.querySelector('img').alt = t; X.querySelector('p').textContent = `${t} (${xi + 1}/${xds.length})` }, moX = (ds, i) => { xds = ds; xi = i; X.hidden = false; veX() }, sangX = d => { xi = (xi + d + xds.length) % xds.length; veX() };
$('#luoi').onclick = e => { const b = e.target.closest('button'); if (b) moX(ANH[nhomA], +b.dataset.i) }; $('#xDong').onclick = () => X.hidden = true; $('#xT').onclick = () => sangX(-1); $('#xS').onclick = () => sangX(1); X.onclick = e => { if (e.target === X) X.hidden = true };
addEventListener('keydown', e => { if (X.hidden) return; if (e.key === 'Escape') X.hidden = true; if (e.key === 'ArrowLeft') sangX(-1); if (e.key === 'ArrowRight') sangX(1) }); let vx = 0; X.addEventListener('touchstart', e => vx = e.touches[0].clientX, { passive: true }); X.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - vx; if (Math.abs(d) > 50) sangX(d < 0 ? 1 : -1) });

// ---------- toàn cảnh kiểu 360: ảnh phủ kín, điểm bấm từng phân khu (x, y theo % ảnh, chỉ đặt ở chỗ nhận ra chắc trên phối cảnh)
const K1 = k => [KHU[k][0], KHU[k][1] + (KHU[k][3] ? ' ' + KHU[k][3][0].toUpperCase() + KHU[k][3].slice(1) + '.' : ''), k];
const CANH = [
  { a: 'toan-du-an', t: 'Toàn dự án', d: [[59, 30, ...K1('thu')], [27.5, 58, ...K1('ha')], [38, 87.5, ...K1('xuan')], [41, 69, ...K1('ri')], [62, 49, ...K1('rf')], [87.5, 42, ...K1('rh')], [84, 27, 'Forest Onsen', KHU.fo[1] + ' 662 căn hộ.', 'fo'], [80.5, 20, ...K1('rp')], [69, 69, ...K1('rm')], [12, 88, ...K1('sky')]] },
  { a: 'toan-canh-rung-hong', t: 'Rừng Hồng', d: [[61, 50, 'Forest Onsen', '4 tòa tháp căn hộ F1, F2, R1, R2, tổng 662 căn.', 'fo'], [41.5, 47, 'Hồ Thiên Nga', 'Hồ trung tâm rộng 12 ha.'], [57, 71, 'Rừng Hồng', '304 căn nhà phố, biệt thự quanh ba quảng trường.', 'rh']] },
  { a: 'retreat-forest-ven-ho', t: 'Retreat Forest', d: [[52, 45, 'Retreat Forest', KHU.rf[1], 'rf'], [62, 82, 'Hồ Thiên Nga', 'Hồ trung tâm rộng 12 ha.'], [96, 57, 'Cầu gỗ', 'Cầu gỗ ra đảo cây trên hồ, đã có ngoài thực tế.']] },
  { a: 'rung-phuong-toan-canh', t: 'Rừng Phượng', d: [[74, 52, 'Trường Edison', 'Trường nằm cạnh sông, trong khu Rừng Phượng.'], [45, 57, 'Rừng Phượng', KHU.rp[1], 'rp'], [40, 32, 'Hồ Thiên Nga', 'Hồ trung tâm rộng 12 ha.'], [27, 26, 'Forest Onsen', '4 tòa tháp căn hộ, 662 căn.', 'fo']] },
  { a: 'mb-retreat-island', t: 'Retreat Island', d: [] }, { a: 'mb-rung-mai', t: 'Rừng Mai', d: [] }, { a: 'quang-truong-le-hoi', t: 'Quảng trường Lễ Hội', d: [] }, { a: 'ho-thien-nga-cau-go', t: 'Hồ Thiên Nga', d: [] }, { a: 'tt-hoang-hon-cau-go', t: 'Ảnh thực tế', d: [] }];
let ci = 0; $('#tcD').innerHTML = CANH.map((c, i) => `<button type="button" data-i="${i}"><img src="pc/${c.a}-nho.webp" alt="" loading="lazy"><span>${c.t}</span></button>`).join('');
const veCanh = i => { ci = i; const c = CANH[i], im = $('#tcA img'); for (const b of $('#tcD').children) b.classList.toggle('on', +b.dataset.i === i); im.src = `pc/${c.a}.webp`; im.alt = `Phối cảnh ${c.t}, Eco Retreat`; $('#tcA').querySelectorAll('.dg').forEach(x => x.remove()); $('#tcT').hidden = true;
  const dat = () => { const W = $('#tcK').clientWidth, H = $('#tcK').clientHeight, k = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k, le = (H - h) / 2; $('#tcA').style.width = w + 'px'; $('#tcA').querySelectorAll('.dg').forEach(x => x.remove());
    c.d.forEach(([x, y, t], j) => $('#tcA').insertAdjacentHTML('beforeend', `<button type="button" class="dg" data-j="${j}" style="left:${Math.min(Math.max(x / 100 * w, 66), w - 66)}px;top:${le + y / 100 * h}px"><span>${t}</span></button>`)); $('#tcK').scrollLeft = (w - W) / 2 };
  if (im.complete && im.naturalWidth) dat(); im.onload = dat; veCanh.dat = dat };
$('#tcA').onclick = e => { const b = e.target.closest('.dg'); if (!b) return; $('#tcA').querySelectorAll('.dg').forEach(x => x.classList.toggle('on', x === b)); const [, , t, m, k] = CANH[ci].d[+b.dataset.j]; $('#tcT').innerHTML = `<b>${t}</b><p>${m}</p>${k ? `<button type="button" data-khu="${k}">Xem ${KHU[k][0].replace('Home Retreat · ', '')} trên sa bàn</button>` : ''}`; $('#tcT').hidden = false };
$('#tcD').onclick = e => { const b = e.target.closest('button'); if (b) veCanh(+b.dataset.i) };
{ const K = $('#tcK'); let x0 = null, s0 = 0; K.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { x0 = e.clientX; s0 = K.scrollLeft; e.preventDefault() } }); addEventListener('pointermove', e => { if (x0 != null) K.scrollLeft = s0 - (e.clientX - x0) }); addEventListener('pointerup', () => x0 = null); new ResizeObserver(() => { if (!$('#tc').hidden) veCanh.dat?.() }).observe(K) }
const toanCanh = on => { $('#tc').hidden = !on; if (on) { veCanh(ci); window.__track?.('che_do', { v: 'toan_canh' }) } };
$('#tcX').onclick = () => toanCanh(false);

// ---------- kiểu xem
const kieu = v2 => { phang = v2; S3?.phang(v2); for (const [id, v] of [['#b3', false], ['#b2', true]]) { $(id).classList.toggle('on', v === v2); $(id).setAttribute('aria-pressed', v === v2) } $('#bTh').hidden = v2; if (chon) S3?.chon(chon.m, true) };
$('#b3').onclick = () => kieu(false); $('#b2').onclick = () => kieu(true); $('#bTc').onclick = () => toanCanh(true);
let thap = true; $('#bTh').onclick = () => { thap = !thap; S3?.thap(thap); $('#bTh').textContent = thap ? 'Ẩn tháp' : 'Hiện tháp' };
$('#bDu').onclick = () => datKhu(''); $('#bDu').hidden = true;
const h0 = decodeURIComponent(location.hash.slice(1)); if (KHU[h0]) khu = h0;
the(); veBang(); veDong();
try { const [M, K] = await Promise.all([import('./canh-3d.js?v=9'), tai('vt.json?v=6')]);
  S3 = M.taoCanh($('#g3'), K, { mau, tt: ma => QH[ma]?.tt, gia: ma => !!(QH[ma]?.gia && QH[ma].tt !== 'ban'), nhan: ma => { const q = QH[ma]; return [ma, q?.gia && q.tt !== 'ban' ? gia(q.gia) : THEO.get(ma).d + ' m²'] }, onLo: ma => mo(ma),
    khu: id => CO_LO.has(id) ? demKhu(id) + ' căn · có mã từng căn' : KHU[id][3] || 'Bấm để xem', khuOn: () => khu, onKhu: id => datKhu(id) });
  if (khu) datKhu(khu);
} catch (e) { console.warn('3D', e); toanCanh(true) }
// thanh tiêu chí tìm căn: chưa có bảng hàng thì lọc trên đủ các căn có mã
if (window.LocCan) LocCan.tao({ khung: '#khung', them: ['toa', 'dt'], thuTu: ['ma', 'toa', 'loai', 'dt', 'huong', 'gia'], nhan: { toa: 'Phân khu', huong: 'Hướng', gia: 'Khoảng tài chính', loai: 'Dòng sản phẩm' }, can: () => { const bu = ma => { const c = THEO.get(ma) || {}; return { loai: LOAI[c.l]?.[0], dt: so(c.d), huong: c.h, toa: KHU[c.k]?.[0] } }; const ds = LocCan.tuQuy(Q, bu); return ds.length >= 5 ? ds : CAN.map(c => ({ ma: c.m, ten: c.m, tt: '', gia: null, dt: so(c.d), loai: LOAI[c.l][0], huong: c.h || '', tang: '', toa: KHU[c.k][0] })) }, chon: ma => mo(ma, 1), loc: t => { tap = t; S3?.capNhat(); hien = 60; veBang() } });
if (KHOA.has(gon(h0))) mo(KHOA.get(gon(h0)), 1); else if (h0 === 'toan-canh') toanCanh(true);
window.__eco = { mo, kieu, datKhu, toanCanh, get S3() { return S3 } };
