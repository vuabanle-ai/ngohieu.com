// Hai nút "Ẩm thực tại dự án" và "Tiện ích tại dự án" trên thanh đầu trang sa bàn các dự án chuyển nhượng.
// Dự án mới bán xong: thêm một dòng vào KHU (thư mục dự án -> khu ở /am-thuc/ và /tien-ich/) rồi nạp file này trong index.html của dự án.
(function () {
  var KHU = {
    'vinhomes-riverside': 'vinhomes-riverside',
    'vinhomes-symphony': 'vinhomes-riverside',
    'vinhomes-green-bay': 'vinhomes-green-bay',
    'vinhomes-west-point': 'vinhomes-west-point',
    'vinhomes-gardenia': 'vinhomes-gardenia',
    'vinhomes-skylake': 'vinhomes-skylake',
    'vinhomes-golden-river': 'vinhomes-golden-river',
    'vinhomes-central-park': 'vinhomes-central-park',
    'vinhomes-imperia-hai-phong': 'vinhomes-imperia-hai-phong',
    'vinhomes-marina': 'vinhomes-marina',
    'ecopark-hung-yen': 'ecopark',
    'vinhomes-star-city': 'vinhomes-star-city',
    'vinhomes-dragon-bay': 'vinhomes-dragon-bay',
    'vinhomes-thang-long': 'vinhomes-thang-long',
    'lumiere-prime-hills': 'vinhomes-co-loa', // nằm trong khu đô thị Vinhomes Global Gate Cổ Loa
    'the-senique': 'vinhomes-ocean-park-1', // nằm trong khu đô thị Ocean Park 1
    'imperia-signature-co-loa': 'vinhomes-co-loa', // ô A5 và HH3, Vinhomes Global Gate
    'masteri-grand-coast': 'vinhomes-ocean-park-2', // nằm trong khu đô thị Ocean Park 2
    'masteri-trinity-square': 'vinhomes-ocean-park-2', // nằm trong khu đô thị Ocean Park 2, cạnh Empire Park
    'masteri-era-landmark': 'vinhomes-ocean-park-3', // nằm trong khu đô thị Ocean Park 3
    'lumiere-ocean-crest': 'vinhomes-ocean-park-2', // nằm trong khu đô thị Ocean Park 2, cạnh hồ Wonder Wave Park
    'lumiere-spring-bay': 'vinhomes-ocean-park-2', // nằm trong khu đô thị Ocean Park 2, bên hồ Wonders Wave Park
    'vincom-shophouse-royal-park': 'vincom-royal-park',
    'vinhomes-golden-avenue': 'vinhomes-golden-avenue',
    'vinhomes-green-villas': 'vinhomes-smart-city' // sát Smart City, trong khu chỉ có biệt thự
  };
  var duAn = (location.pathname.split('/')[2] || '').toLowerCase(), khu = KHU[duAn];
  if (!khu) return;
  var o = duAn === 'vinhomes-green-villas' || duAn === 'vinhomes-thang-long' || duAn === 'the-senique' || duAn === 'masteri-grand-coast' || duAn === 'lumiere-ocean-crest' || duAn === 'lumiere-spring-bay' || duAn === 'masteri-trinity-square' || duAn === 'masteri-era-landmark' || duAn === 'imperia-signature-co-loa' || duAn === 'lumiere-prime-hills' ? 'cạnh dự án' : 'tại dự án';
  function them() {
    var hd = document.querySelector('header.top, header#top');
    if (!hd || document.getElementById('nutKhu')) return;
    var tim = hd.querySelector('#f, #q');
    var st = document.createElement('style');
    st.textContent =
      '#nutKhu{display:flex;gap:8px;flex:none;margin-left:auto}#nutKhu+#f{margin-left:0}' +
      '#nutKhu a{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:44px;padding:0 14px;border-radius:10px;color:#fff;font-size:15px;font-weight:700;line-height:1.1;text-decoration:none;white-space:nowrap}' +
      '#nutKhu .nk-at{background:#b04a08}#nutKhu .nk-ti{background:#1f7a4d}#nutKhu a:hover{filter:brightness(.92)}#nutKhu a:focus-visible{outline:3px solid #5d636b;outline-offset:2px}' +
      '#nutKhu span{font-size:17px}header#top #nutKhu a{height:40px}header#top h1{min-width:0}header#top .logo{flex:none}header#top .sp{display:none}' +
      '@media(max-width:1500px){.top nav~#nutKhu em{display:none}}' +
      '#nutKhu em{font-style:normal}#nutKhu b{font-weight:inherit}' +
      '@media(max-width:1000px){#nutKhu em{display:none}#nutKhu a{padding:0 11px}}' +
      '@media(max-width:700px){header.top{flex-wrap:wrap}header.top #nutKhu{order:9;flex:1 0 100%;margin:0}header.top #nutKhu a{flex:1;height:40px;padding:0 6px;gap:5px;font-size:14px}header.top #nutKhu em{display:inline}header.top #f{margin-left:auto;flex:1 1 0}' +
      'header#top .logo{display:none}header#top #nutKhu{gap:6px;margin:0}header#top #nutKhu a{flex-direction:column;gap:1px;padding:0 7px;font-size:11.5px}header#top #nutKhu span{font-size:15px;line-height:1}header#top #q{flex:1 1 0;width:auto;min-width:0}}';
    document.head.appendChild(st);
    var d = document.createElement('nav');
    d.id = 'nutKhu'; d.setAttribute('aria-label', 'Ẩm thực và tiện ích ' + o);
    var nut = function (c, ic, ten, href) { return '<a class="' + c + '" href="' + href + '"><span aria-hidden="true">' + ic + '</span><b>' + ten + '<em> ' + o + '</em></b></a>'; };
    d.innerHTML = (khu === 'vincom-royal-park' || khu === 'vinhomes-golden-avenue' ? '' /* chưa có danh bạ quán đã kiểm chứng */ : nut('nk-at', '🍜', 'Ẩm thực', '/am-thuc/' + khu + '/')) + nut('nk-ti', '🧭', 'Tiện ích', '/tien-ich/' + khu + '/');
    hd.insertBefore(d, tim && tim.parentNode === hd ? tim : null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', them); else them();
})();
