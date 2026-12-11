/* ngohieu.com – thêm nút 👁 hiện mật khẩu và "Quên mật khẩu?" cho mọi ô mật khẩu trên trang */
(function () {
  var ZALO = '0914669669';
  var css = document.createElement('style');
  css.textContent =
    '.mk-boc{position:relative;display:block}.mk-boc>input{padding-right:46px!important;width:100%;box-sizing:border-box}' +
    '.mk-mat{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:transparent;font-size:19px;line-height:1;cursor:pointer;padding:6px;border-radius:8px;opacity:.75}' +
    '.mk-mat:hover{opacity:1;background:rgba(0,0,0,.06)}' +
    '.mk-quen{display:inline-block;margin:6px 0 2px;font-size:14px;font-weight:600;color:#1d4ed8;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;font-family:inherit}' +
    '#mkHop{position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center;z-index:2147483000;padding:16px}' +
    '#mkHop.on{display:flex}#mkHop .h{background:#fff;color:#1f2937;max-width:420px;width:100%;border-radius:18px;padding:20px 20px 16px;font:15px/1.55 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.3)}' +
    '#mkHop h3{margin:0 0 8px;font-size:18px}#mkHop ol{margin:8px 0 14px;padding-left:20px}#mkHop .n{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}' +
    '#mkHop .n a,#mkHop .n button{font:700 15px inherit;font-family:inherit;border-radius:999px;padding:10px 16px;border:0;cursor:pointer;text-decoration:none}' +
    '#mkHop .z{background:#0068ff;color:#fff}#mkHop .d{background:#eef1f4;color:#1f2937}';
  document.head.appendChild(css);

  function hop() {
    var d = document.getElementById('mkHop');
    if (!d) {
      d = document.createElement('div'); d.id = 'mkHop';
      d.innerHTML = '<div class="h" role="dialog" aria-modal="true"><h3>🔑 Quên mật khẩu?</h3>' +
        '<p style="margin:0">Mật khẩu được mã hoá, ngay cả quản trị cũng không xem được. Để đặt lại:</p>' +
        '<ol><li>Bấm <b>Nhắn Zalo</b> bên dưới, gửi số điện thoại anh/chị đã đăng ký.</li>' +
        '<li>Ngô Hiếu sẽ xoá mật khẩu cũ, thường trong ngày.</li>' +
        '<li>Anh/chị quay lại trang, chọn <b>Đăng ký / Tạo tài khoản</b> với chính số đó và đặt mật khẩu mới.</li></ol>' +
        '<div class="n"><button type="button" class="d">Đóng</button><a class="z" target="_blank" rel="noopener" href="https://zalo.me/' + ZALO + '">💬 Nhắn Zalo ' + ZALO.replace(/(\d{4})(\d{3})(\d{3})/, '$1.$2.$3') + '</a></div></div>';
      document.body.appendChild(d);
      d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.d')) d.classList.remove('on'); });
    }
    d.classList.add('on');
  }

  function lam(inp) {
    if (inp.dataset.mk) return; inp.dataset.mk = '1';
    var sau = inp.nextElementSibling;
    // trang đã có nút mắt riêng thì giữ nguyên, chỉ thêm "Quên mật khẩu?"
    var coMat = sau && (sau.classList.contains('eye') || /👁/.test(sau.textContent || ''));
    if (!coMat) {
      var boc = document.createElement('span'); boc.className = 'mk-boc';
      inp.parentNode.insertBefore(boc, inp); boc.appendChild(inp);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'mk-mat';
      b.setAttribute('aria-label', 'Hiện mật khẩu'); b.textContent = '👁';
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var hien = inp.type === 'password'; inp.type = hien ? 'text' : 'password';
        b.textContent = hien ? '🙈' : '👁'; b.setAttribute('aria-label', hien ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'); inp.focus();
      });
      boc.appendChild(b);
    }
    var khung = inp.closest('form') || inp.closest('dialog') || inp.parentNode.parentNode || inp.parentNode;
    if (khung && !khung.querySelector('.mk-quen')) {
      var q = document.createElement('button'); q.type = 'button'; q.className = 'mk-quen'; q.textContent = 'Quên mật khẩu?';
      q.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); hop(); });
      var moc = coMat ? (inp.closest('.gbox, .field, label') || sau) : inp.closest('.mk-boc');
      moc.parentNode.insertBefore(q, moc.nextSibling);
    }
  }
  function quet(goc) { (goc || document).querySelectorAll('input[type=password]:not([data-mk])').forEach(lam); }
  function chay() {
    quet();
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { quet(); break; } })
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chay); else chay();
})();
