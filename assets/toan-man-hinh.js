// Nút "Toàn màn hình" ở góc trên bên phải sa bàn, dùng chung cho mọi dự án.
// Bấm: sa bàn phủ kín màn hình (ẩn đầu trang, bảng bên). Bấm căn vẫn hiện thẻ thông tin. Bấm "Thu nhỏ" hoặc Esc để về như cũ.
// Máy có Fullscreen API thì ẩn luôn thanh trình duyệt; máy không có (iPhone, Zalo, Facebook) vẫn phủ kín trang bằng CSS.
(function () {
  var d = document, H = d.documentElement, $ = function (s) { return d.querySelector(s) };
  var MO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6"/></svg>';
  var THU = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h6V3M21 9h-6V3M3 15h6v6M21 15h-6v6"/></svg>';
  var iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function chay() {
    if ($('#tmh')) return;
    // 3 kiểu trang: (nen) sa bàn nằm nền cả trang, (xem) khung #view cố định, (hop) sa bàn nằm trong một khung
    var kieu, hop, dau = $('header.top') || $('#top');
    if ($('canvas#c') || $('#stage')) kieu = 'nen';
    else if ($('#view')) { kieu = 'xem'; hop = $('#view') }
    else if ((hop = $('#khung') || $('#g3') || $('main #map') || $('#map') || $('#mapin'))) kieu = 'hop';
    else return;

    var st = d.createElement('style');
    st.textContent =
      '#tmh{position:absolute;right:10px;top:10px;z-index:1001;display:inline-flex;align-items:center;gap:8px;height:44px;margin:0;padding:0 14px;border:0;border-radius:10px;background:#fff;color:#1d2023;font:600 14px/1 "Be Vietnam Pro",system-ui,sans-serif;white-space:nowrap;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.28);touch-action:manipulation;-webkit-user-select:none;user-select:none}' +
      '#tmh svg{flex:none;pointer-events:none}#tmh:hover{background:#f3f4f4}#tmh:focus-visible{outline:3px solid #e31b23;outline-offset:2px}' +
      '@media(max-width:600px){#tmh{width:44px;padding:0;justify-content:center}#tmh span{display:none}}' +
      '#bf{display:none!important}#xo,#g3 #tang{top:62px!important}' +
      'html.tmh-bat,html.tmh-bat body{overflow:hidden!important}html.tmh-bat #tmh{top:calc(12px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px))}' +
      'html.tmh-bat .tmh-hop{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important;aspect-ratio:auto!important}' +
      (kieu === 'nen' ? '#tmh{position:fixed;right:12px;z-index:auto}html.tmh-bat #tmh{z-index:11}html.tmh-bat header.top,html.tmh-bat #side,html.tmh-bat .side,html.tmh-bat .legend,html.tmh-bat .contact,html.tmh-bat #who{display:none!important}' +
        'html.tmh-bat .card{max-height:62vh!important}@media(min-width:701px){html.tmh-bat .card{left:auto!important;right:12px!important;bottom:12px!important;top:auto!important;width:380px!important;max-height:min(70vh,calc(100vh - 80px))!important;border-radius:18px!important}}html.tmh-bat #stage~#card{top:68px}html.tmh-bat #bh{top:68px!important}@media(max-width:1100px){html.tmh-bat #stage~#card{top:auto}}' : '') +
      (kieu === 'xem' ? '#tmh{z-index:6}html.tmh-bat #top,html.tmh-bat #side,html.tmh-bat #note,html.tmh-bat #xuong{display:none!important}html.tmh-bat #zoom{right:12px!important;bottom:12px!important}html.tmh-bat #che{top:12px!important}html.tmh-bat #view~#card{max-height:calc(100% - 80px)}' : '') +
      'html.tmh-bat #card.tmh-the{position:fixed!important;right:12px;bottom:12px;left:auto;top:auto;width:min(380px,calc(100vw - 24px));max-height:min(62vh,560px);overflow:auto;margin:0!important;padding:14px 16px!important;background:#fff!important;border:0!important;border-radius:12px;box-shadow:0 12px 36px rgba(0,0,0,.35)}' +
      '#tmhX{float:right;width:44px;height:44px;margin:-8px -10px 0 6px;border:0;background:none;color:#5c6166;font:400 26px/1 system-ui,sans-serif;cursor:pointer}html:not(.tmh-bat) #tmhX{display:none}';
    d.head.appendChild(st);

    var b = d.createElement('button'); b.type = 'button'; b.id = 'tmh';
    var bat = false, cuon = 0, cha = [], lop = 2;
    function ve() {
      b.innerHTML = (bat ? THU : MO) + '<span>' + (bat ? 'Thu nhỏ' : 'Toàn màn hình') + '</span>';
      b.setAttribute('aria-label', bat ? 'Thu nhỏ sa bàn' : 'Xem sa bàn toàn màn hình'); b.title = bat ? 'Thu nhỏ sa bàn' : 'Xem sa bàn toàn màn hình';
    }
    ve();
    // không để bấm nút lọt xuống sa bàn
    ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchend', 'dblclick', 'click'].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation() }) });

    if (kieu === 'nen') {
      dau.parentNode.insertBefore(b, dau);
      var dat = function () { b.style.top = bat ? '' : Math.round((dau.offsetParent || dau.parentNode.classList.contains('bc-san') ? dau.offsetTop + dau.offsetHeight : dau.getBoundingClientRect().bottom) + 10) + 'px' };
      dat(); addEventListener('resize', dat); if (window.ResizeObserver) new ResizeObserver(dat).observe(dau);
    } else {
      hop.appendChild(b);
      // trang vẽ lại nội dung khung sa bàn thì gắn lại nút
      new MutationObserver(function () { if (b.parentNode !== hop) hop.appendChild(b) }).observe(hop, { childList: true });
    }

    // ảnh mặt bằng (không phải bản đồ kéo được): giữ đúng tỉ lệ khi phủ màn hình
    var anh = hop && hop.id === 'mapin';
    function tiLe() {
      if (!anh) return; var s = hop.style;
      if (!bat) { s.cssText = hop._cu || ''; return }
      var r = hop._tl, w = Math.min(innerWidth, innerHeight * r), h = w / r;
      s.setProperty('width', w + 'px', 'important'); s.setProperty('height', h + 'px', 'important');
      s.setProperty('inset', (innerHeight - h) / 2 + 'px auto auto ' + (innerWidth - w) / 2 + 'px', 'important');
      s.boxShadow = '0 0 0 100vmax #1d2023';
    }
    addEventListener('resize', tiLe);

    // Thẻ căn nằm trong bảng bên: khi toàn màn hình thì nổi lên góc dưới sa bàn
    var the = kieu === 'hop' && $('#card'), trong = the && getComputedStyle(the).position !== 'fixed', x = d.createElement('button');
    x.type = 'button'; x.id = 'tmhX'; x.setAttribute('aria-label', 'Đóng thẻ căn'); x.textContent = '×';
    function dongThe() { if (trong) { the.classList.remove('tmh-the'); the.style.zIndex = ''; x.remove() } }
    x.onclick = function (e) { e.stopPropagation(); dongThe() };
    if (trong) new MutationObserver(function (ds) {
      if (!bat || ds.every(function (m) { return m.type === 'childList' && [].concat([].slice.call(m.addedNodes), [].slice.call(m.removedNodes)).every(function (n) { return n === x }) })) return;
      if (the.hidden || !the.querySelector('b.m,#cCd')) return dongThe();
      if (the.contains(x)) return;
      the.insertBefore(x, the.firstChild); the.classList.add('tmh-the'); the.style.zIndex = lop; the.scrollTop = 0;
    }).observe(the, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });

    function doi(v) {
      if (v === bat) return; bat = v;
      if (v) {
        cuon = scrollY;
        if (hop) {
          var z = (dau && parseInt(getComputedStyle(dau).zIndex, 10) || 0) + 1;
          if (anh) { hop._cu = hop.style.cssText; hop._tl = hop.offsetWidth / hop.offsetHeight }
          hop.classList.add('tmh-hop'); if (kieu === 'hop') hop.style.setProperty('z-index', z, 'important');
          lop = z + 1;
          // khung cha có lớp riêng (sticky, relative) thì nâng theo để không bị đầu trang đè
          for (var p = hop.parentElement; p && p !== d.body; p = p.parentElement) if (getComputedStyle(p).position !== 'static') { cha.push([p, p.style.zIndex]); p.style.zIndex = z }
        }
      } else {
        if (hop) { hop.classList.remove('tmh-hop'); hop.style.removeProperty('z-index'); }
        cha.forEach(function (c) { c[0].style.zIndex = c[1] }); cha = []; dongThe();
      }
      H.classList.toggle('tmh-bat', v); ve(); tiLe();
      var bao = function () { dispatchEvent(new Event('resize')) };
      bao(); setTimeout(bao, 250); if (!v) setTimeout(function () { scrollTo({ top: cuon, behavior: 'instant' }) }, 60);
    }
    // ảnh mặt bằng: bấm chọn tòa thì thu nhỏ lại để thấy bảng căn của tòa đó
    if (anh) hop.addEventListener('click', function (e) { if (bat && e.target.closest('button,[data-k]')) b.onclick() });
    function dangFS() { return d.fullscreenElement || d.webkitFullscreenElement }
    b.onclick = function () {
      if (bat) { doi(false); if (dangFS()) { var t = (d.exitFullscreen || d.webkitExitFullscreen).call(d); t && t.catch && t.catch(function () { }) } return }
      doi(true);
      var f = H.requestFullscreen || H.webkitRequestFullscreen;
      if (f && (d.fullscreenEnabled || d.webkitFullscreenEnabled)) try { var q = f.call(H); q && q.catch && q.catch(function () { }) } catch (e) { }
    };
    // Trên iPad vuốt xuống có thể làm Safari tự thoát toàn màn hình: vẫn giữ sa bàn phủ kín trang, chỉ thu nhỏ khi bấm nút
    function khiDoi() { if (!dangFS() && bat && !iOS) doi(false) }
    d.addEventListener('fullscreenchange', khiDoi); d.addEventListener('webkitfullscreenchange', khiDoi);
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && bat && !dangFS()) doi(false) });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', chay); else chay();
})();
