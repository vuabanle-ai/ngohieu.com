// Bố cục chung mọi dự án (đi cùng bo-cuc.css): thanh "Thông tin dự án", mục lục, thẻ tóm tắt căn nổi trên sa bàn, thu gọn danh sách dài.
(() => {
  const D = document, R = D.documentElement, B = D.body, $ = id => D.getElementById(id);
  const thanh = $('bcThanh'), nut = $('bcNut'), muc = $('bcMuc'); if (!thanh) return;
  const san = D.querySelector('.bc-san') || D.querySelector('.bc-b #map, .bc-c #khung, .bc-e #v3d #g3, .bc-e #map'), tt = D.querySelector('.bc-tt');
  const la = k => B.classList.contains('bc-' + k), hd = D.querySelector('header.top, header#top');

  // chiều cao thanh đầu trang, và phần của nó còn dính trên cùng khi kéo xuống
  const doDau = () => { if (!hd) return; const h = Math.round(hd.getBoundingClientRect().height), p = getComputedStyle(hd).position, vn = $('vnav');
    R.style.setProperty('--bc-hd', (la('a') ? 0 : h + (vn ? vn.offsetHeight : 0)) + 'px');
    R.style.setProperty('--bc-top', (!la('a') && (p === 'sticky' || p === 'fixed') ? h + (vn ? vn.offsetHeight : 0) : 0) + 'px') };
  doDau(); if (hd && window.ResizeObserver) new ResizeObserver(doDau).observe(hd);

  const dau = () => scrollTo({ top: 0, behavior: 'smooth' });
  const toi = el => el && el.scrollIntoView({ block: 'start' });
  const duoi = () => thanh.classList.contains('duoi');
  const xet = () => { const d = scrollY > 120; if (d === duoi()) return; thanh.classList.toggle('duoi', d); nut.firstElementChild.textContent = d ? 'Sa bàn' : 'Thông tin dự án'; nut.setAttribute('aria-label', d ? 'Về sa bàn' : 'Xuống thông tin dự án') };
  addEventListener('scroll', xet, { passive: true }); xet();
  nut.onclick = () => { if (duoi()) return dau(); const dich = D.querySelector('.bc-da') || $('tt') || $('tong-quan') || $('v-thong-tin') || (tt && [...D.querySelectorAll('.bc-tt h2, .bc-e .sec')].find(x => /^(thông tin|tổng quan) dự án/i.test(x.textContent.trim()))); if (dich) return toi(dich); const y = thanh.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(R).getPropertyValue('--bc-top')) || 0); scrollTo({ top: Math.max(y, 130), behavior: 'smooth' }) };

  // thanh phân loại nội dung (kiểu trang dự án môi giới): gom tiêu đề về nhóm quen thuộc, có biểu tượng, để khách dễ tra
  const IC = {
    tq: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    vt: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    pk: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    mb: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
    qc: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    bd: '<path d="M4 19h16M6 15l4-4 3 3 5-6"/>',
    ck: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
    db: '<path d="M20 12 12 20 4 12V4h8z"/><circle cx="8.5" cy="8.5" r="1.5"/>',
    ti: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    an: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    td: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    cs: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
    tl: '<path d="M4 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H4zM20 5h-6a3 3 0 0 0-3 3"/><path d="M20 5v13h-7"/>',
    hd: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>',
    tt: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>' };
  const NHOM = [[/theo số trên mặt bằng/i, 'Mặt bằng', 'mb'], [/thông tin dự án|tổng quan/i, 'Tổng quan', 'tq'], [/^tiện ích/i, 'Tiện ích', 'ti'], [/vị trí(?! từng lô)|vị thế|liên kết vùng/i, 'Vị trí', 'vt'], [/phân khu/i, 'Phân khu', 'pk'],
    [/mặt bằng|sơ đồ/i, 'Mặt bằng', 'mb'], [/biến động/i, 'Biến động quỹ hàng', 'bd'], [/check/i, 'Check hàng', 'ck'], [/đã bán/i, 'Đã bán', 'db'],
    [/quỹ căn|còn hàng|bảng hàng|bảng giá|giỏ hàng/i, 'Quỹ căn', 'qc'], [/tiện ích/i, 'Tiện ích', 'ti'], [/(^|\s)ảnh|phối cảnh|360|video/i, 'Hình ảnh', 'an'],
    [/tiến độ(?! thanh toán)/i, 'Tiến độ', 'td'], [/chính sách|giá khảo sát|thanh toán/i, 'CSBH', 'cs'], [/tài liệu|brochure/i, 'Tài liệu', 'tl'],
    [/hỏi đáp|câu hỏi|thắc mắc|faq/i, 'Hỏi đáp', 'hd'], [/tin tức|bài viết|tin mới/i, 'Tin tức', 'tt']];
  // mục ngoài nhóm quen thuộc: rút tên cho gọn, vẫn có biểu tượng
  const PHU = [[/pháp lý/i, 'Pháp lý', 'cs'], [/^[\d.]+ (căn|lô)$|^danh sách căn/i, 'Danh sách căn', 'tt'], [/^sản phẩm/i, 'Sản phẩm', 'pk'], [/^giá( bán)?$/i, 'Giá bán', 'db'],
    [/chuyển nhượng/i, 'Chuyển nhượng', 'db'], [/^mẫu nhà/i, 'Mẫu nhà', 'qc'], [/^kết nối/i, '', 'vt'], [/giá|đóng tiền/i, '', 'db'], [/bảng|lọc|tìm/i, '', 'tt'], [/^/, '', 'pk']];
  const phan = t => { const g = NHOM.find(([r]) => r.test(t)); if (g) return [g[1], g[2]]; const p = PHU.find(([r]) => r.test(t)); return [p[1] || t, p[2]] };
  // mục quen thuộc còn thiếu: tìm thêm ở mọi tiêu đề trên trang, rồi ở dòng "Vị trí", "Tiện ích" trong bảng thông tin; bỏ câu hỏi, thẻ căn, phần nằm trên sa bàn
  const buThieu = () => { const co = t => TD.some(x => x[0] === t), duoc = h => h.offsetParent && !h.closest('#card, .bc-san, .bc-thanh, header, footer, dialog, .bdg') && !(san && san.contains(h));
    const nav = D.querySelector('header nav[aria-label="Các phần trên trang"]');
    if (nav) nav.querySelectorAll('a[href^="#"]').forEach((a, i) => { const e = D.querySelector(a.getAttribute('href')), [n, ic] = phan(a.textContent.trim()); if (i && e && e.offsetParent && !co(n)) TD.push([n, e, ic]) });
    ['h2', 'h3'].forEach(q => D.querySelectorAll(q).forEach(h => { const t = h.textContent.trim(); if (/\?$/.test(t) || !duoc(h)) return; if (TD.some(([, e]) => e === h || (e.querySelector && e.querySelector('h2') === h))) return; const g = NHOM.find(([r]) => r.test(t)); if (g && g[1] !== 'Đã bán' && !co(g[1])) TD.push([g[1], h, g[2]]) }));
    [['Vị trí', 'vt', /^vị trí/i], ['Tiện ích', 'ti', /^tiện ích/i]].forEach(([n, ic, r]) => { if (co(n)) return; const e = [...D.querySelectorAll('.bc-tt th, .bc-tt dt, .bc-tt b, .bc-tt h4, .bc-tt td:first-child, main th, main dt')].find(x => r.test(x.textContent.trim()) && duoc(x)); if (e) TD.push([n, e, ic]) }) };

  // mục lục: lấy từ các tiêu đề đang hiện (nhóm C có sẵn mục lục trên đầu trang thì dùng lại)
  let cu = '', TD = [];
  const lapMuc = () => {
    const nav = la('c') && hd && hd.querySelector('nav[aria-label="Các phần trên trang"]');
    TD = nav ? [...nav.querySelectorAll('a[href^="#"]')].slice(1).map(a => [a.textContent.trim(), D.querySelector(a.getAttribute('href'))])
      : tt ? [...(la('e') ? D : tt).querySelectorAll('h2, .sec')].filter(h => h.offsetParent && !h.closest('#card, .tl-z, .bc-san')).map(h => [h.closest('.bc-da') && h.parentNode.classList.contains('bc-da') ? 'Thông tin dự án' : (h.firstChild && h.firstChild.nodeType === 3 && h.firstChild.textContent.trim().length > 3 ? h.firstChild.textContent : h.textContent).split(/ [·–] /)[0].trim(), h]) : [];
    const ten = (D.querySelector('.bc-da h2') || {}).textContent; const tenDA = ten ? ten.replace(/^Thông tin dự án\s*/i, '').trim() : '';
    const tenTrang = (tenDA || (D.querySelector('.top .brand b, header .brand b') || {}).textContent || '').trim();
    TD = TD.map(([t, e]) => { if (tenTrang && t.length > tenTrang.length && t.includes(tenTrang)) t = t.replace(tenTrang, '').replace(/\s+/g, ' ').replace(/^[\s·–-]+|[\s·–-]+$/g, ''); const [n, ic] = phan(t); return [n, e, ic] }).filter(([t, e]) => e && t && t !== tenDA && t !== 'Đã bán' && t.length < 34);
    if (tt) D.querySelectorAll('.bc-da h3').forEach(h => { const t = h.textContent; if (/ở đâu|vị trí/i.test(t)) TD.push(['Vị trí', h, 'vt']); else if (/tiện ích/i.test(t)) TD.push(['Tiện ích', h, 'ti']) });
    buThieu();
    // không có mục Tổng quan, Vị trí đúng tên: lấy mục mang tên dự án, mục kết nối
    const thay = (n, ic, r) => { if (TD.some(x => x[0] === n)) return; const x = TD.find(x => r(x[0])); if (x) { x[0] = n; x[2] = ic } };
    thay('Tổng quan', 'tq', t => D.title.startsWith(t)); thay('Vị trí', 'vt', t => /kết nối/i.test(t));
    if (thanh.dataset.hd || D.querySelector('a[href="tong-quan/"]')) TD.push(['Hỏi đáp', 'tong-quan/#hoi-dap', 'hd']);
    TD = TD.filter(x => x[0] !== 'Về sa bàn này');
    const THU = ['Tổng quan', 'Vị trí', 'Phân khu', 'Sản phẩm', 'Mẫu nhà', 'Mặt bằng', 'Danh sách căn', 'Quỹ căn', 'Biến động quỹ hàng', 'Check hàng', 'Đã bán', 'Tiện ích', 'Hình ảnh', 'Tiến độ', 'Giá bán', 'CSBH', 'Pháp lý', 'Tài liệu', 'Hỏi đáp', 'Tin tức'], thu = t => { const i = THU.indexOf(t); return i < 0 ? 50 : i };
    TD = TD.filter(([t], i) => TD.findIndex(x => x[0] === t) === i).sort((a, b) => thu(a[0]) - thu(b[0])).slice(0, 11);
    const m = TD.map(x => x[0]).join('|'); if (m === cu) return; cu = m; muc.textContent = '';
    TD.forEach(([t, , ic], i) => { const b = D.createElement('button'); b.type = 'button'; b.innerHTML = (IC[ic] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[ic]}</svg>` : '') + '<span></span>'; b.lastChild.textContent = t; if (t.split(' ').length >= 4) b.classList.add('d2'); b.onclick = () => typeof TD[i][1] === 'string' ? (location.href = TD[i][1]) : toi(TD[i][1]); muc.append(b) });
  };

  // danh sách dài: hiện trước một phần, bấm để xem hết (không còn khung cuộn lồng trong trang)
  const gon = ul => { const dong = ul.children, n = ul.id === 'list' ? 24 : ul.closest('.bdg') ? 8 : 24; let b = ul.nextElementSibling; if (!b || !b.classList.contains('bc-them')) b = null;
    const mo = ul.dataset.bcMo === '1', che = dong.length > n + 4 && !mo;
    for (let i = 0; i < dong.length; i++) dong[i].classList.toggle('bc-an', che && i >= n);
    if (!che) { if (b) b.remove(); return }
    if (!b) { b = D.createElement('button'); b.type = 'button'; b.className = 'bc-them'; ul.after(b); b.onclick = e => { e.stopPropagation(); ul.dataset.bcMo = '1'; gon(ul) } }
    const chu = `Xem tất cả ${(+ul.dataset.so || dong.length).toLocaleString('vi-VN')} căn`; if (b.textContent !== chu) b.textContent = chu };
  const soat = () => { if (la('a') || la('d')) D.querySelectorAll('.bc-tt .quy, .bc-tt #list, .bc-tt .bdg ul').forEach(gon); lapMuc() };
  let h = 0; const hen = () => { clearTimeout(h); h = setTimeout(soat, 250) };
  if (tt) new MutationObserver(ds => { if (ds.some(m => !(m.target.closest && m.target.closest('#card')))) hen() }).observe(tt, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
  soat(); addEventListener('load', hen);

  // nút "Thông tin" cũ trên sa bàn -> "Tìm căn": xuống thẳng ô tìm
  const bi = la('a') && $('bInfo'), q = $('q');
  if (bi && q) { bi.textContent = 'Tìm căn'; bi.style.display = ''; bi.addEventListener('click', e => { e.stopImmediatePropagation(); q.focus({ preventScroll: true }); toi(q.form || q) }, true) }

  // thẻ tóm tắt căn
  const card = $('card') || D.querySelector('.bc-e .side .card'); if (!card || !san) return;
  const tom = D.createElement('div'); tom.className = 'bc-tom'; tom.hidden = true; tom.setAttribute('role', 'status');
  (san.id === 'g3' ? san.parentNode : san).append(tom);
  ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'mousedown', 'click', 'dblclick', 'wheel'].forEach(t => tom.addEventListener(t, e => e.stopPropagation(), { passive: true }));
  let ten = '', tuDuoi = 0, dong = '';
  // thẻ căn đang ở ngay trước mắt, hoặc bấm ngay trên sơ đồ cạnh thẻ căn: đứng yên tại chỗ
  const trongTT = e => { if (!tt || !tt.contains(e.target) || card.contains(e.target)) return; const r = card.getBoundingClientRect(); tuDuoi = (r.height && r.top < innerHeight - 120 && r.bottom > 120) || (la('b') && e.target.closest('section') === card.closest('section')) ? 0 : Date.now() };
  // bảng hàng căn hộ (Alumi) nằm trên sa bàn: bấm căn ở danh sách dưới thì đưa về sa bàn để xem
  if (tt) tt.addEventListener('click', e => { if (e.target.closest('.quy button')) { let n = 0; const cho = setInterval(() => { const bh = $('bh'), hien = bh && bh.classList.contains('show') && !card.getClientRects().length; if (hien || ++n > 20) clearInterval(cho); if (hien) dau() }, 150) } }, true);
  ['pointerdown', 'submit', 'keydown'].forEach(t => D.addEventListener(t, trongTT, true));
  const hien = el => !!(el && el.getClientRects().length);
  const doc = () => {
    const t = [...card.querySelectorAll('.unit h4, h3, h2, b.m, .cd')].find(hien), dt = [...card.querySelectorAll('dt')].filter(x => hien(x) && !x.classList.contains('h') && x.nextElementSibling);
    if (!hien(card) || !t || !t.textContent.trim() || /^(chọn|bấm) /i.test(t.textContent.trim()) || !dt.length) return null;
    const ds = dt.map(x => [x.textContent.trim(), x.nextElementSibling.textContent.trim(), x.nextElementSibling.classList.contains('big')]).filter(x => x[1] && x[1].length < 46);
    const gia = ds.filter(x => x[2] || /^(giá|tổng giá|tttđ|ttsớm|tt sớm|chuyển nhượng)/i.test(x[0])).slice(0, 2);
    const tag = card.querySelector('#cTag, .bg, .badge, .tt, .tag');
    return { ten: t.textContent.trim(), tag: hien(tag) ? tag.textContent.trim() : '', ds: [...gia, ...ds.filter(x => !gia.includes(x))].slice(0, innerWidth < 700 ? 4 : 6) };
  };
  // căn có trang riêng (/can/...): thêm nút mở trang, tiện gửi khách. Danh sách mã: /can/<dự án>/ds.json do tools/trang_can.py tạo
  const TC = { 'Vinhomes-Green-Paradise-Can-Gio': 'vinhomes-can-gio', 'Vinhomes-Hai-Van-Bay': 'vinhomes-hai-van-bay', 'Vinhomes-Saigon-Park': 'vinhomes-saigon-park', 'Vinhomes-Global-Gate-Ha-Long': 'vinhomes-ha-long-xanh', 'Vinhomes-Global-Gate-Co-Loa': 'vinhomes-co-loa', 'Happy-Home-Pho-Hien': 'pho-hien', 'Elegant-Park-Thach-Ban': 'elegant-park' };
  const thu = location.pathname.split('/')[2] || ''; let dsCan;
  const trangCan = async t => {
    try {
      const s = TC[thu] || thu.toLowerCase(); dsCan = dsCan || fetch(`/can/${s}/ds.json`).then(r => r.ok ? r.json() : {}).catch(() => ({}));
      const m = await dsCan, k = [t, t.replace(/^(căn|mã căn)\s+/i, ''), t.split(/\s/)[0]].find(x => m[x]); if (!k || ten !== t || tom.querySelector('.tc')) return;
      const a = D.createElement('a'); a.className = 'x tc'; a.href = `/can/${s}/${m[k]}/`; a.textContent = 'Tính giá, đặt lịch, gửi khách'; a.style.cssText = 'display:grid;place-items:center;box-sizing:border-box;margin-top:8px;background:#fff;color:#b5121a;border:1px solid #e31b23;text-decoration:none'; tom.append(a);
    } catch (_) { }
  };
  const ve = () => {
    const d = doc(); if (!d) { ten = dong = ''; tom.hidden = true; return }
    const moi = d.ten !== ten; ten = d.ten; if (moi) dong = '';
    if (dong === ten) return;
    tom.innerHTML = '<div class="d"><b></b><button type="button" aria-label="Đóng">×</button></div><span class="t"></span><dl></dl><button type="button" class="x">Xem chi tiết căn</button>';
    tom.querySelector('b').textContent = d.ten; const s = tom.querySelector('.t'); s.textContent = d.tag; s.hidden = !d.tag;
    const dl = tom.querySelector('dl'); d.ds.forEach(([a, b]) => { const x = D.createElement('dt'), y = D.createElement('dd'); x.textContent = a; y.textContent = b; dl.append(x, y) });
    tom.querySelector('.d button').onclick = () => { dong = ten; tom.hidden = true; const x = card.querySelector('.x'); if (x) x.click() };
    tom.querySelector('.x').onclick = async () => { if (D.fullscreenElement) try { await D.exitFullscreen() } catch (_) { } if (R.classList.contains('tmh-bat')) { const b = $('tmh'); if (b) b.click(); await new Promise(r => setTimeout(r, 350)) } toi(card) };
    tom.hidden = false;
    trangCan(d.ten);
    // chọn căn từ danh sách bên dưới: đưa người xem về sa bàn, trừ khi thẻ căn đang ở ngay trước mắt
    if (moi && Date.now() - tuDuoi < 2500) dau()
  };
  let h2 = 0; new MutationObserver(() => { clearTimeout(h2); h2 = setTimeout(ve, 60) }).observe(card, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  setTimeout(ve, 300);
})();
