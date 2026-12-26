// Điện thoại: sa bàn vệ tinh là giao diện chính. Các hàng nút, bảng chú thích che sa bàn được thay bằng nút nhỏ dạt hai mép:
//   mép trái  = ô chọn khu, tòa, kiểu xem (bấm mới xổ danh sách), cột tầng hẹp; mép phải = công cụ; góc dưới trái = nút "Chú thích".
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
  var mq = matchMedia('(max-width:700px),(max-height:500px) and (pointer:coarse)'), khung, T, P, DD, M, mo = null, bang = null, hen = 0, cu = {};

  function chuNha() { var c = $('canvas#c') || $('#stage'); return c ? $('.bc-san') : $('#view') || $('#khung') || $('#g3') || $('main #map') || $('#map') }
  function thay(e) { return e.getClientRects().length > 0 && !e.hidden }
  function chu(e) { var c = e.cloneNode(true); $$('.dai,.an,script,style', c).forEach(function (x) { if (!x.matches('.dai') || $('.ngan', c)) x.remove() }); $$('*', c).forEach(function (x) { x.before(' '); x.after(' ') }); var t = c.textContent.replace(/\s+/g, ' ').trim(); return t || e.getAttribute('aria-label') || e.title || '' }
  function dang(e) { return e.classList.contains('on') || e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true' }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function tren(e) { return !!e.closest('header.top, header#top') || (khung.closest('.bc-san') || khung).contains(e) }
  function tim(s) { return $$(s).filter(function (e) { return e.tagName !== 'CANVAS' && !$('canvas', e) && tren(e) }) }
  function an(e) { if (!e.classList.contains('gd-an')) e.classList.add('gd-an') }
  function dat(hop, k, html) { if (cu[k] !== html) { cu[k] = html; hop.innerHTML = html } }

  function dung() {
    khung = chuNha(); if (!khung) return false;
    T = D.createElement('div'); T.className = 'gd gd-t'; P = D.createElement('div'); P.className = 'gd gd-p'; DD = D.createElement('div'); DD.className = 'gd gd-d'; M = D.createElement('div'); M.className = 'gd-m'; M.hidden = true;
    T.setAttribute('role', 'group'); T.setAttribute('aria-label', 'Chọn khu, tòa, kiểu xem'); P.setAttribute('role', 'group'); P.setAttribute('aria-label', 'Công cụ sa bàn');
    [T, P, DD, M].forEach(function (x) { ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'dblclick', 'wheel', 'click'].forEach(function (t) { x.addEventListener(t, function (e) { e.stopPropagation() }, { passive: true }) }) });
    T.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) moDs(+b.dataset.i) });
    P.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; dong(); var g = nguon.nut[+b.dataset.i]; if (g) g.click(); henVe(60); henVe2() });
    DD.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) moBang(nguon.bang[+b.dataset.i][0]) });
    M.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var g = muc[+b.dataset.i]; dong(); if (g) g.click(); henVe(60); henVe2() });
    M.addEventListener('change', function (e) { var g = muc[+e.target.dataset.i]; if (g) { g.value = e.target.value; g.dispatchEvent(new Event('change', { bubbles: true })) } dong(); henVe2() });
    // bấm ra sa bàn thì đóng danh sách, bảng chú thích
    D.addEventListener('pointerdown', function (e) { if (!H.classList.contains('gon-dt')) return; if (T.contains(e.target) || M.contains(e.target) || DD.contains(e.target)) return; if (mo != null) dong(); if (bang && !bang.contains(e.target)) tatBang() }, { capture: true, passive: true });
    new MutationObserver(function (ds) { if (ds.some(function (m) { var t = m.target; return !(T.contains(t) || P.contains(t) || DD.contains(t) || M.contains(t)) && !(t.id === 'labels' || t.classList && t.classList.contains('leaflet-marker-pane')) })) henVe(200) }).observe(khung.closest('.bc-san') || khung, { childList: true, subtree: true });
    return true;
  }
  var laNhom = new WeakMap();
  function nhom(e) { if (!laNhom.has(e)) { var b = $$('button', e); if (!b.length) return false; laNhom.set(e, b.length > 2 && b.filter(dang).length === 1 && !b.some(function (x) { return /^toàn cảnh$/i.test(chu(x)) })) } return laNhom.get(e) }
  var nguon = { chon: [], nut: [], bang: [] }, muc = [], theoDoi = new WeakSet(), mat = new MutationObserver(function () { henVe(80) });
  function canh(e) { if (theoDoi.has(e)) return; theoDoi.add(e); mat.observe(e, { attributes: true, attributeFilter: ['class', 'hidden', 'style', 'aria-pressed', 'aria-label'], childList: true, characterData: true, subtree: true }) }
  function henVe(ms) { if (hen || !H.classList.contains('gon-dt')) return; hen = setTimeout(function () { hen = 0; ve() }, ms) }
  function henVe2() { setTimeout(function () { henVe(0) }, 700) }

  function ve() {
    [T, P, DD, M].forEach(function (x) { if (x.parentNode !== khung) khung.appendChild(x) });
    var tm = $('#tmh'); if (tm && !khung.contains(tm) && !(khung.closest('.bc-san') || khung).contains(tm)) khung.appendChild(tm);
    var d = $('header.top') || $('header#top'), lot = d && (khung.contains(d) || (khung.closest('.bc-san') || khung).contains(d));
    if (!lot && $('body.bc-d') && d && getComputedStyle(d).position !== 'static') { var kq = khung.getBoundingClientRect(), hq = d.getBoundingClientRect(); lot = false; if (hq.bottom > kq.top + 2) khung.style.setProperty('--gd-phai', Math.round(hq.bottom - kq.top + 6) + 'px') }
    var phai = parseFloat(khung.style.getPropertyValue('--gd-phai')) || 6;
    khung.style.setProperty('--gd-dau', (lot && !H.classList.contains('tmh-bat') ? 44 : phai) + 'px');
    // ô chọn
    nguon.chon = []; nguon.le = []; CHON.forEach(function (c) { tim(c[0]).forEach(function (e) { canh(e); an(e); if (!thay(e)) return; var ds = $$('button,select,a', e).filter(function (b) { return thay(b) && !BO.test((b.getAttribute('aria-label') || chu(b)).trim()) }); if (ds.length > 1) nguon.chon.push([e, c[1], ds]); else if (ds.length) nguon.le.push(ds[0]) }) });
    if (!$('body.bc-b')) tim('#ct .nh').forEach(function (e) { if (!nhom(e)) return; canh(e); an(e.closest('#ct')); if (thay(e)) nguon.chon.push([e, 'Kiểu xem', $$('button', e).filter(thay)]) });
    dat(T, 't', nguon.chon.map(function (c, i) { var on = c[2].filter(dang), t = on.length ? on.map(chu).join(' · ') : c[1]; return '<button type="button" data-i="' + i + '" aria-haspopup="true" aria-expanded="' + (mo === i) + '"' + (i ? '' : ' class="chinh"') + '><span>' + esc(t) + '</span></button>' }).join(''));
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
    khung.classList.toggle('co-mau', !!nguon.bang.length); khung.classList.toggle('co-lc', $$('.lc').some(function (e) { return khung.contains(e) && thay(e) }));
    T.hidden = !nguon.chon.length; P.hidden = !nt.length; DD.hidden = !nguon.bang.length;
    khung.style.setProperty('--gd-tang', ((T.hidden ? parseFloat(khung.style.getPropertyValue('--gd-dau')) : T.offsetTop + T.offsetHeight + 6)) + 'px');
    khung.style.setProperty('--gd-day', (DD.hidden ? 8 : DD.offsetHeight + 12) + 'px');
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
    H.classList.toggle('gon-dt', v); [T, P, DD].forEach(function (x) { x.hidden = !v });
    if (v) ve(); else { dong(); tatBang(); $$('.gd-an').forEach(function (e) { e.classList.remove('gd-an') }); ['--gd-phai', '--gd-dau', '--gd-tang', '--gd-day'].forEach(function (k) { khung.style.removeProperty(k) }) }
    dispatchEvent(new Event('resize'));
  }
  function chay() { doi(); (mq.addEventListener ? mq.addEventListener.bind(mq, 'change') : mq.addListener.bind(mq))(doi); [600, 2000, 5000, 9000].forEach(function (t) { setTimeout(function () { henVe(0) }, t) }); addEventListener('load', function () { henVe(100) });
    new MutationObserver(function () { henVe(60) }).observe(H, { attributes: true, attributeFilter: ['class'] }) }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', chay); else chay();
})();
