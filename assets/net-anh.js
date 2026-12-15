// Ảnh sơ đồ, mặt bằng luôn nét: trang hiện bản nhẹ trước, rồi tự thay bằng bản nét khi màn hình cần nhiều điểm ảnh hơn
// (iPad, màn hình 2x/3x, hoặc khách chụm tay phóng to trang).
// Dùng: <img src="ban-nhe.webp" data-net="ban-net.jpg">
(function () {
  var ds = [].slice.call(document.querySelectorAll('img[data-net]')), hen = 0, vv = window.visualViewport;
  function xet() {
    hen = 0; var phong = vv ? vv.scale : 1, cao = vv ? vv.height : innerHeight, tren = vv ? vv.offsetTop : 0;
    ds = ds.filter(function (i) {
      var r = i.getBoundingClientRect();
      if (!r.width || r.bottom < tren - 600 || r.top > tren + cao + 600) return true;
      var rong = +(i.getAttribute('width') || 0); if (i.naturalWidth) rong = i.naturalWidth;
      if (r.width * phong * (window.devicePixelRatio || 1) <= rong * 1.05) return true;
      var net = new Image(); net.onload = function () { i.src = net.src }; net.src = i.dataset.net; return false;
    });
  }
  function goi() { if (!hen && ds.length) hen = setTimeout(xet, 120) }
  ['scroll', 'resize', 'load'].forEach(function (t) { addEventListener(t, goi, { passive: true }) });
  if (vv) { vv.addEventListener('resize', goi); vv.addEventListener('scroll', goi) }
  goi();
})();
