// Điện thoại: sa bàn vệ tinh là giao diện chính. Các hàng nút, bảng chú thích che sa bàn được thay bằng nút nhỏ dạt hai mép:
//   mép trái  = ô chọn khu, tòa, kiểu xem (bấm mới xổ danh sách), cột tầng hẹp; mép phải = công cụ; góc dưới trái = nút "Chú thích".
// Hàng trên cùng = tiêu chí tìm căn (loc-can.js, lớp .lc-hang); mép trái = tòa, tầng, số căn còn (anh Hiếu yêu cầu 27/12/2026). Tòa chưa chọn thì cột trái liệt kê các tòa.
// Nút gốc của từng trang vẫn còn trong trang (đẩy ra ngoài màn), nút nhỏ chỉ bấm hộ, nên không phải sửa mã riêng từng dự án.
// Dự án mới: dùng đúng các tên khung trong CHON, NUT, BANG là tự gọn. Đi cùng gon-dt.css, nạp sau bo-cuc.js và toan-man-hinh.js.
(function () {
  var D = document, H = D.documentElement, $ = function (s, g) { return (g || D).querySelector(s) }, $$ = function (s, g) { return [].slice.call((g || D).querySelectorAll(s)) };
  if (!$('.bc')) return;
  // [khung, tên hiện khi chưa có mục nào đang chọn]
  var CHON = [['#chips', 'Chọn khu'], ['header nav.nut', 'Kiểu xem'], ['#toaNut', 'Chọn tòa'], ['#toaBar', 'Chọn tòa'], ['.dsk', 'Chọn khu'], ['#dong', 'Dòng sản phẩm'], ['#c3', 'Kiểu xem'], ['#sV', 'Kiểu xem'], ['#dk .seg:not(.toa)', 'Khung nhìn'],
    ['#sT', 'Chọn tòa'], ['#dk .seg.toa', 'Chọn tòa'], ['.bc-b #ct', 'Khung nhìn'], ['#che', 'Kiểu xem'], ['#g3>.kv', 'Khung nhìn'], ['#nenBar', 'Nền'], ['#t3toa', 'Chọn tòa'], ['#toaSw', 'Chọn tòa'], ['#tangToa:not(select)', 'Chọn tòa']];
  var NUT = ['.tools>*', '#sC button', '#ct .nh>button', '#nenBtn', '#xo button', '#k2', '#zfit', '#zFit', '#nutKhu a'];
  var BANG = [['#legend', 'Chú thích'], ['#goi', 'Chú thích'], ['.cgiai', 'Chú thích'], ['#cg3', 'Chú thích'], ['#lg', 'Chú thích'], ['#locBar', 'Loại căn'], ['#lt3', 'Loại căn'], ['#vtp', 'Lớp bản đồ'], ['#mo', 'Độ đậm']];
  var BO = /^(phóng to|thu nhỏ|[+−-])$/i;
  var NGAN = { 'chính sáchbán hàng': 'CSBH', 'chính sách bán hàng': 'CSBH', 'xem ảnh vệ tinh': 'Vệ tinh', 'xem mặt bằng khu': 'Mặt bằng khu', 'vệ tinh hiện trạng': 'Vệ tinh', '3d vệ tinh': '3D', 'sơ đồ bán hàng': 'Sơ đồ bán', '⤢': 'Toàn cảnh', 'xem quỹ căn': 'Quỹ căn', 'chỉ căn còn hàng': 'Còn hàng' };
  var mq = matchMedia('(max-width:700px),(max-height:500px) and (pointer:coarse)'), khung, T, P, DD, M, C, mo = null, bang = null, hen = 0, cu = {};

  function chuNha() { var c = $('canvas#c') || $('#stage'); return c ? $('.bc-san') : $('#view') || $('#khung') || $('#g3') || $('main #map') || $('#map') }
  function thay(e) { return e.getClientRects().length > 0 && !e.hidden }
  function chu(e) { var c = e.cloneNode(true); $$('.dai,.an,script,style', c).forEach(function (x) { if (!x.matches('.dai') || $('.ngan', c)) x.remove() }); $$('*', c).forEach(function (x) { x.before(' '); x.after(' ') }); var t = c.textContent.replace(/\s+/g, ' ').trim(); return t || e.getAttribute('aria-label') || e.title || '' }
  function dang(e) { return e.classList.contains('on') || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function tren(e) { return !!e.closest('header.top, header#top') || (khung.closest('.bc-san') || khung).contains(e) }
  function tim(s) { return $$(s).filter(function (e) { return e.tagName !== 'CANVAS' && !$('canvas', e) && tren(e) }) }
  function an(e) { if (!e.classList.contains('gd-an')) e.classList.add('gd-an') }
  function dat(hop, k, html) { if (cu[k] !== html) { cu[k] = html; hop.innerHTML = html } }

  function bien(k, v) { khung.style.setProperty(k, v); var g = khung.closest('.bc-san'); if (g && g !== khung) g.style.setProperty(k, v) }
  var nutCu = null;
  function dung() {
    khung = chuNha(); if (!khung) return false;
    T = D.createElement('div'); T.className = 'gd gd-t'; P = D.createElement('div'); P.className = 'gd gd-p'; DD = D.createElement('div'); DD.className = 'gd gd-d'; M = D.createElement('div'); M.className = 'gd-m'; M.hidden = true; C = D.createElement('div'); C.className = 'gd gd-c'; C.hidden = true; C.setAttribute('role', 'group'); C.setAttribute('aria-label', 'Chọn tòa');
    T.setAttribute('role', 'group'); T.setAttribute('aria-label', 'Chọn khu, tòa, kiểu xem'); P.setAttribute('role', 'group'); P.setAttribute('aria-label', 'Công cụ sa bàn');
    [T, P, DD, M, C].forEach(function (x) { ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'dblclick', 'wheel', 'click'].forEach(function (t) { x.addEventListener(t, function (e) { e.stopPropagation() }, { passive: true }) }) });
    C.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; dong(); var g = cot[+b.dataset.i]; if (g) g.click(); henVe(60); henVe2() });
    T.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) moDs(+b.dataset.i) });
    P.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; dong(); var g = nguon.nut[+b.dataset.i]; if (g) g.click(); henVe(60); henVe2() });
    DD.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) moBang(nguon.bang[+b.dataset.i][0]) });
    M.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var g = muc[+b.dataset.i]; dong(); if (g) g.click(); henVe(60); henVe2() });
    M.addEventListener('change', function (e) { var g = muc[+e.target.dataset.i]; if (g) { g.value = e.target.value; g.dispatchEvent(new Event('change', { bubbles: true })) } dong(); henVe2() });
    // bấm ra sa bàn thì đóng danh sách, bảng chú thích
    D.addEventListener('pointerdown', function (e) { if (!H.classList.contains('gon-dt')) return; if (T.contains(e.target) || M.contains(e.target) || DD.contains(e.target)) return; if (mo != null) dong(); if (bang && !bang.contains(e.target)) tatBang() }, { capture: true, passive: true });
    new MutationObserver(function (ds) { if (ds.some(function (m) { var t = m.target; return !(T.contains(t) || P.contains(t) || DD.contains(t) || M.contains(t) || C.contains(t)) && !(t.id === 'labels' || t.classList && t.classList.contains('leaflet-marker-pane')) })) henVe(200) }).observe(khung.closest('.bc-san') || khung, { childList: true, subtree: true });
    return true;
  }
  var laNhom = new WeakMap();
  function nhom(e) { if (!laNhom.has(e)) { var b = $$('button', e); if (!b.length) return false; laNhom.set(e, b.length > 2 && b.filter(dang).length === 1 && !b.some(function (x) { return /^toàn cảnh$/i.test(chu(x)) })) } return laNhom.get(e) }
  // số căn từng tòa: mã tòa lấy ở data-* của nút, so với phần đầu mã căn trong danh sách của thanh lọc. Bảng hàng có giá thì đếm căn còn, chưa có bảng hàng thì đếm tổng số căn
  var cot = [], DS = [], coGia = false, COT = '#tangNav,nav#tang,#g3 #tang,.c3r,#tg,#b3.duoi-sb';
  function maToa(b) { var v = Object.keys(b.dataset).map(function (k) { return b.dataset[k] }).filter(Boolean); return v.find(function (x) { return DS.some(function (u) { return cua(u, x) }) }) }
  function cua(u, x) { var d = String(u.ma).split(/[-.]/)[0]; return d === x || u.toaMa === x || (d.length === x.length + 1 && d.indexOf(x) === 0 && /[A-Z]$/.test(d)) }
  function soCan(x) { return DS.filter(function (u) { return (!coGia || u.tt === 'con') && cua(u, x) }).length }
  // cột "Cắt đến tầng" chỉ có thanh kéo (Maison Privée): dựng danh sách tầng; cột chưa ghi số căn còn (The CityOn): thêm số
  function themSo() {
    var c = $$('.c3r', khung).filter(thay)[0]; if (!c || $('.t3ds,#t3ds,#cutl', c)) return; var k = $('input#cut', c), l = $('#tl', c);
    if (!l && k && k.type === 'range') { l = D.createElement('div'); l.id = 'tl'; l.className = 'gd-tl'; var h = ''; for (var i = +k.max; i >= +k.min; i--) h += '<button type="button" data-f="' + i + '">' + i + '</button>'; l.innerHTML = h; c.appendChild(l); c.classList.add('gd-ds');
      l.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; k.value = b.dataset.f; k.dispatchEvent(new Event('input', { bubbles: true })); henVe(60) }) }
    if (!l) return; if (l.className === 'gd-tl') $$('button', l).forEach(function (b) { b.classList.toggle('on', b.dataset.f === String(k.value)) });
    if (!coGia || !LocCan.tangSo) return; var toa = null; nguon.chon.forEach(function (g) { var on = g[2].filter(dang); if (on.length === 1) toa = maToa(on[0]) || toa });
    var dem = {}; DS.forEach(function (u) { if (u.tt === 'con' && u.n != null && (!toa || cua(u, toa))) dem[u.n] = (dem[u.n] || 0) + 1 });
    $$('button', l).forEach(function (b) { var i = $('i', b), n = dem[LocCan.tangSo((b.firstChild.textContent || '').trim())] || 0; if ((i ? +i.textContent : 0) === n) return; if (i) i.remove(); if (n) b.insertAdjacentHTML('beforeend', '<i class="c">' + n + '</i>') });
  }
  function veCot() {
    themSo();
    var co = $$(COT, khung.closest('.bc-san') || khung).filter(thay)[0], html = ''; cot = [];
    if (co) { var h = $$('b,span', co).filter(function (x) { return x.parentNode === co && /^tầng$/i.test(x.textContent.trim()) })[0]; if (h) { var s = $('button i.k', co) ? 'Khớp' : $('button i,button u', co) ? 'Còn' : $('button .sl', co) ? 'Căn' : ''; if ((h.dataset.sau || '') !== s) h.dataset.sau = s }
      // tầng đang xem luôn nằm trong phần nhìn thấy của cột
      var on = $$('button', co).filter(dang)[0], ten = on && chu(on); if (on && ten !== nutCu) { nutCu = ten; var hop = on.parentNode; while (hop !== co && hop.scrollHeight <= hop.clientHeight + 2) hop = hop.parentNode; var q = on.getBoundingClientRect(), r = hop.getBoundingClientRect(); if (q.top < r.top + 24 || q.bottom > r.bottom - 6) hop.scrollTop += q.top - r.top - r.height / 2 } }
    else { var g = nguon.chon.filter(function (c) { return c[2].filter(maToa).length > 1 })[0] || nguon.chon.filter(function (c) { return c[1] === 'Chọn tòa' })[0];
      if (g && !g[2].some(function (b) { return dang(b) && maToa(b) })) { cot = g[2].filter(function (b) { return b.tagName === 'BUTTON' && (maToa(b) || (g[1] === 'Chọn tòa' && !DS.length && !/^(cả|toàn|tất)/i.test(chu(b)))) });
        if (cot.length > 1) html = '<b>Tòa<span>' + (DS.length ? coGia ? 'Còn' : 'Căn' : '') + '</span></b>' + cot.map(function (b, i) { var m = maToa(b), n = m ? soCan(m) : '', s = $('small,i', b), t = chu(b); if (s && t.endsWith(s.textContent.trim())) t = t.slice(0, -s.textContent.trim().length).trim(); return '<button type="button" data-i="' + i + '"><span>' + esc(t || chu(b)) + '</span>' + (n === '' ? '' : '<i class="' + (!coGia ? 't' : n ? '' : 'k') + '">' + n + '</i>') + '</button>' }).join('') } }
    // cột tòa đã thay ô "Chọn tòa" thì ẩn ô đó cho gọn
    [].forEach.call(T.children, function (b, i) { b.hidden = !!html && nguon.chon.length > 1 && nguon.chon[i][1] === 'Chọn tòa' && nguon.chon[i][2].indexOf(cot[0]) >= 0 });
    if (html) bien('--gd-tang', T.offsetTop + T.offsetHeight + 6 + 'px');
    dat(C, 'c', html); C.hidden = !html;
  }
  // nhà thấp tầng có bảng hàng: dựng thanh tiêu chí từ quy-hang.json, chọn căn thì gọi ô tìm mã căn sẵn có của trang
  var daThap = 0;
  function nap1(u) { return new Promise(function (ok, loi) { var s = D.createElement('script'); s.src = u; s.onload = ok; s.onerror = loi; D.head.appendChild(s) }) }
  function locThap() {
    var f = $('form#srch'), q = f && $('#q', f), s = $('script[src*="tim-3-can-re.js"]'); if (daThap || !q || $('.lc') || window.LocCan) return; daThap = 1;
    var url = (s && s.dataset.quy) || 'quy-hang.json', re = s && s.dataset.ma ? new RegExp(s.dataset.ma) : null;
    Promise.all(url.split(',').map(function (x) { return fetch(x + '?v=' + Math.floor(Date.now() / 3e5)).then(function (r) { return r.ok ? r.json() : {} }).catch(function () { return {} }) })).then(function (ds) {
      var Q = { available: {}, check: {}, price: {} }; ds.forEach(function (d) { ['available', 'check', 'price'].forEach(function (k) { Object.assign(Q[k], d[k] || {}) }) });
      if ( !Object.keys(Q.available).some(function (m) { return !re || re.test(m) })) return;
      return (window.TTM ? Promise.resolve() : nap1('/assets/tim-thong-minh.js?v=2')).then(function () { return nap1('/assets/loc-can.js?v=10') }).then(function () {
        LocCan.tao({ khung: khung, lop: 'thap', them: ['dt'], chon: function (m) { q.value = m; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })) },
          can: function () { return LocCan.tuQuy(Q, function (m) { var p = (Q.price || {})[m]; return p ? { gia: p.tot, dt: p.dt } : {} }).filter(function (u) { return !re || re.test(u.ma) }).map(function (u) { u.tang = ''; u.dt = u.dt ? parseFloat(String(u.dt).replace(',', '.')) : null; return u }) } }); henVe(300) }) }).catch(function () { });
  }
  var nguon = { chon: [], nut: [], bang: [] }, muc = [], theoDoi = new WeakSet(), mat = new MutationObserver(function () { henVe(80) });
  function canh(e) { if (theoDoi.has(e)) return; theoDoi.add(e); mat.observe(e, { attributes: true, attributeFilter: ['class', 'hidden', 'style', 'aria-pressed', 'aria-label'], childList: true, characterData: true, subtree: true }) }
  function henVe(ms) { if (hen || !H.classList.contains('gon-dt')) return; hen = setTimeout(function () { hen = 0; ve() }, ms) }
  function henVe2() { setTimeout(function () { henVe(0) }, 700) }

  function ve() {
    [T, P, DD, M, C].forEach(function (x) { if (x.parentNode !== khung) khung.appendChild(x) });
    var tm = $('#tmh'); if (tm && !khung.contains(tm) && !(khung.closest('.bc-san') || khung).contains(tm)) khung.appendChild(tm);
    var d = $('header.top') || $('header#top'), lot = d && (khung.contains(d) || (khung.closest('.bc-san') || khung).contains(d));
    if (!lot && $('body.bc-d') && d && getComputedStyle(d).position !== 'static') { var kq = khung.getBoundingClientRect(), hq = d.getBoundingClientRect(); lot = false; if (hq.bottom > kq.top + 2) bien('--gd-phai', Math.round(hq.bottom - kq.top + 6) + 'px') }
    var phai = parseFloat(khung.style.getPropertyValue('--gd-phai')) || 6;
    var trong = lot && !H.classList.contains('tmh-bat'), dau = trong ? 44 : phai, lc = $$('.lc').some(function (e) { return khung.contains(e) && !e.hidden && thay(e) });
    bien('--gd-loc', dau + 'px'); bien('--gd-lp', (trong ? 6 : 46) + 'px'); bien('--gd-cc', (trong && lc ? 82 : phai + 40) + 'px'); bien('--gd-dau', dau + (lc ? 39 : 0) + 'px');
    DS = window.LocCan && LocCan.ds ? LocCan.ds() : []; coGia = DS.some(function (u) { return u.gia });
    // ô chọn
    nguon.chon = []; nguon.le = []; CHON.forEach(function (c) { tim(c[0]).forEach(function (e) { canh(e); an(e); if (!thay(e)) return; var ds = $$('button,select,a', e).filter(function (b) { return thay(b) && !BO.test((b.getAttribute('aria-label') || chu(b)).trim()) }); if (ds.length > 1) nguon.chon.push([e, c[1], ds]); else if (ds.length) nguon.le.push(ds[0]) }) });
    if (!$('body.bc-b')) tim('#ct .nh').forEach(function (e) { if (!nhom(e)) return; canh(e); an(e.closest('#ct')); if (thay(e)) nguon.chon.push([e, 'Kiểu xem', $$('button', e).filter(thay)]) });
    dat(T, 't', nguon.chon.map(function (c, i) { var on = c[2].filter(dang), t = on.length ? on.map(chu).join(' · ') : c[1], mt = coGia && on.length === 1 && maToa(on[0]); if (mt && soCan(mt) && !/còn/i.test(t)) t += ' · còn ' + soCan(mt); return '<button type="button" data-i="' + i + '" aria-haspopup="true" aria-expanded="' + (mo === i) + '"' + (i ? '' : ' class="chinh"') + '><span>' + esc(t) + '</span></button>' }).join(''));
    // công cụ
    var nt = nguon.le.slice(), thayRoi = new Set(nt); NUT.forEach(function (s) { tim(s).forEach(function (e) { if (thayRoi.has(e)) return; thayRoi.add(e); if (e.closest('.nh') && nhom(e.closest('.nh'))) return; var c = e.closest('.tools,#sC,#nutKhu,#xo,#zoom,.ph') || (e.closest('#ct') && !$('body.bc-b') ? e.closest('#ct') : e); canh(e); an(c); if (c.id === 'ct') canh(c);
      if (/^tong-quan\/?$/.test(e.getAttribute('href') || '') || BO.test((e.getAttribute('aria-label') || chu(e)).trim()) || !thay(e) || !/^(A|BUTTON)$/.test(e.tagName)) return; nt.push(e) }) });
    nguon.nut = nt;
    dat(P, 'p', nt.map(function (e, i) { var t = chu(e), n = NGAN[t.toLowerCase()] || NGAN[(e.textContent || '').trim().toLowerCase()] || t, co = dang(e) ? ' class="co"' : '';
      if (e.id === 'zfit' || e.id === 'zFit') n = 'Toàn cảnh'; if (e.closest('#nutKhu')) n = n.replace(/ (tại|cạnh) dự án$/, '');
      var trong = !e.textContent.trim() && $('svg', e) ? $('svg', e).outerHTML : e.closest('#nutKhu') ? esc(n).replace(/^(\S+) /, '<em>$1</em>') : esc(n);
      return e.tagName === 'A' ? '<a href="' + esc(e.getAttribute('href')) + '"' + (e.target ? ' target="' + e.target + '" rel="noopener"' : '') + '>' + trong + '</a>' : '<button type="button" data-i="' + i + '"' + co + ' aria-pressed="' + dang(e) + '" aria-label="' + esc(t || n) + '">' + trong + '</button>' }).join(''));
    // chú thích
    nguon.bang = []; BANG.forEach(function (c) { tim(c[0]).forEach(function (e) { canh(e); if (e === bang) { nguon.bang.push([e, c[1]]); return } an(e); if (thay(e) && e.textContent.trim()) nguon.bang.push([e, c[1]]) }) });
    dat(DD, 'd', nguon.bang.map(function (c, i) { var mau = []; $$('i', c[0]).forEach(function (x) { var m = getComputedStyle(x).backgroundColor; if (mau.length < 4 && !/, 0\)|transparent/.test(m) && mau.indexOf(m) < 0) mau.push(m) });
      return '<button type="button" data-i="' + i + '" aria-expanded="' + (bang === c[0]) + '">' + mau.map(function (m) { return '<i style="background:' + m + '"></i>' }).join('') + '<span>' + c[1] + '</span></button>' }).join(''));
    // câu nhắc "Bấm vào tòa…" chỉ để hướng dẫn: bỏ trên điện thoại, còn tên tầng đang xem thì giữ
    tim('#tangTt').forEach(function (e) { canh(e); e.classList.toggle('gd-tat', /^\s*(bấm|chọn)\s/i.test(e.textContent)) });
    khung.classList.toggle('co-mau', !!nguon.bang.length); khung.classList.toggle('co-lc', lc);
    T.hidden = !nguon.chon.length; P.hidden = !nt.length; DD.hidden = !nguon.bang.length;
    bien('--gd-tang', ((T.hidden ? parseFloat(khung.style.getPropertyValue('--gd-dau')) : T.offsetTop + T.offsetHeight + 6)) + 'px');
    veCot();
    bien('--gd-day', (DD.hidden ? 8 : DD.offsetHeight + 12) + 'px');
  }
  function dong() { mo = null; M.hidden = true; henVe(0) }
  function moDs(i) {
    if (mo === i) return dong(); tatBang(); mo = i; muc = nguon.chon[i][2];
    M.innerHTML = muc.map(function (b, j) { var tr = b.previousElementSibling, d = tr && tr.tagName === 'B' ? '<b>' + esc(tr.textContent) + '</b>' : tr && tr.classList.contains('sep') ? '<hr>' : '';
      if (b.tagName === 'SELECT') return d + '<select data-i="' + j + '" aria-label="' + esc(b.getAttribute('aria-label') || '') + '">' + [].map.call(b.options, function (o) { return '<option value="' + esc(o.value) + '"' + (o.selected ? ' selected' : '') + '>' + esc(o.textContent) + '</option>' }).join('') + '</select>';
      var s = $('small', b), t = chu(b); if (s && t.endsWith(s.textContent.trim())) t = t.slice(0, -s.textContent.trim().length); return d + '<button type="button" data-i="' + j + '"' + (dang(b) ? ' class="co"' : '') + '>' + esc(t.trim()) + (s ? '<small>' + esc(s.textContent.trim()) + '</small>' : '') + '</button>' }).join('');
    var n = T.children[i], y = T.offsetTop + n.offsetTop + n.offsetHeight + 4; M.style.top = y + 'px'; M.style.maxHeight = Math.max(160, khung.clientHeight - y - 8) + 'px'; M.hidden = false; M.scrollTop = 0; ve();
    var c = $('.co', M); if (c && c.offsetTop > M.clientHeight - 40) M.scrollTop = c.offsetTop - 60;
  }
  function tatBang() { if (!bang) return; bang.classList.remove('gd-bang', 'sang'); an(bang); bang = null; henVe(0) }
  function moBang(e) { var lai = bang === e; dong(); tatBang(); if (lai) return; bang = e; e.classList.remove('gd-an'); e.classList.add('gd-bang'); var m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g) || [];
    if (m.length === 4 && +m[3] < .6 && !(+m[0] < 90)) e.classList.add('sang'); henVe(0) }

  function doi() {
    var v = mq.matches; if (v && !khung && !dung()) return; if (!khung) return;
    H.classList.toggle('gon-dt', v); [T, P, DD].forEach(function (x) { x.hidden = !v }); if (!v) C.hidden = true;
    if (v) { ve(); setTimeout(locThap, 1500) } else { dong(); tatBang(); $$('.gd-an').forEach(function (e) { e.classList.remove('gd-an') }); ['--gd-phai', '--gd-dau', '--gd-tang', '--gd-day', '--gd-loc', '--gd-lp', '--gd-cc'].forEach(function (k) { khung.style.removeProperty(k); var g = khung.closest('.bc-san'); if (g) g.style.removeProperty(k) }) }
    dispatchEvent(new Event('resize'));
  }
  function chay() { doi(); (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(doi); [600, 2000, 5000, 9000].forEach(function (t) { setTimeout(function () { henVe(0) }, t) }); addEventListener('load', function () { henVe(100) });
    new MutationObserver(function () { henVe(60) }).observe(H, { attributes: true, attributeFilter: ['class'] }) }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', chay); else chay();
})();
