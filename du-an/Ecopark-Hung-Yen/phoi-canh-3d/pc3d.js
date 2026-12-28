// Phối cảnh 3D Ecopark trên nền thành phố 3D chụp thật của Google (Photorealistic 3D Tiles),
// phát qua Cesium ion (miễn phí) hoặc khóa Google Maps. Nhãn phân khu, tòa đặt theo toạ độ thật
// trong pc3d-diem.json; bấm nhãn mở sa bàn / trang 3D của khu. Bàn phím điều khiển góc dưới.
(async () => {
  const $ = s => document.querySelector(s);
  const ION = (window.PC3D_ION || '').trim();
  const GOOGLE = (window.PC3D_GOOGLE || '').trim();
  const guide = $('#huongDan');
  if (!ION && !GOOGLE) { guide.hidden = false; return; }

  function loi(msg) {
    guide.hidden = false;
    const b = guide.querySelector('[data-loi]');
    if (b) { b.hidden = false; if (msg) b.textContent = msg; }
    const c = $('#cesiumContainer'); if (c) c.hidden = true;
    $('#dieuKhien')?.setAttribute('hidden', '');
  }

  if (typeof Cesium === 'undefined') { loi('Không tải được thư viện bản đồ 3D. Anh thử tải lại trang.'); return; }

  let viewer, tileset;
  try {
    Cesium.Ion.defaultAccessToken = ION || Cesium.Ion.defaultAccessToken;
    viewer = new Cesium.Viewer('cesiumContainer', {
      globe: false, baseLayerPicker: false, geocoder: false, homeButton: false,
      sceneModePicker: false, timeline: false, animation: false, navigationHelpButton: false,
      infoBox: false, selectionIndicator: false, fullscreenButton: false, creditContainer: $('#ghiNguon'),
    });
    viewer.scene.skyAtmosphere.show = true;
    viewer.scene.globe && (viewer.scene.globe.show = false);
    tileset = GOOGLE
      ? await Cesium.createGooglePhotorealistic3DTileset({ key: GOOGLE })
      : await Cesium.Cesium3DTileset.fromIonAssetId(2275207);
    viewer.scene.primitives.add(tileset);
  } catch (e) {
    loi('Chưa vào được nền 3D của Google. Anh kiểm tra lại token Cesium ion (nhớ thêm asset "Google Photorealistic 3D Tiles" trong tài khoản) hoặc khóa Google.');
    return;
  }

  // Dữ liệu nhãn (phân khu + tòa), toạ độ thật
  let data;
  try { data = await fetch('../pc3d-diem.json?v=1').then(r => r.json()); }
  catch (e) { data = { tam: [20.959179, 105.930935], diem: [] }; }
  const [la, lo] = data.tam;

  // Góc nhìn đầu: nhìn chếch từ phía nam lên khu đô thị, Ecopark nằm trọn giữa khung
  const GOC_DAU = {
    destination: Cesium.Cartesian3.fromDegrees(lo, la - 0.021, 1500),
    orientation: { heading: Cesium.Math.toRadians(0), pitch: Cesium.Math.toRadians(-33), roll: 0 },
  };
  viewer.camera.setView(GOC_DAU);

  const mauKhu = Cesium.Color.fromCssColorString('#c0531e').withAlpha(.92);
  const mauToa = Cesium.Color.fromCssColorString('#1f2630').withAlpha(.9);
  for (const d of data.diem) {
    const khu = d.loai === 'khu';
    const t = d.t.length > 15 ? d.t.replace(/^(Biệt thự|Nhà phố|Phân khu) /, '') : d.t;
    const ent = viewer.entities.add({
      position: Cesium.Cartesian3.fromDegrees(d.lo, d.la, khu ? 95 : 72),
      label: {
        text: t + (d.d3 ? '  ›' : ''),
        font: (khu ? '600 15px ' : '500 13px ') + '"Be Vietnam Pro",system-ui,sans-serif',
        fillColor: Cesium.Color.WHITE, showBackground: true,
        backgroundColor: khu ? mauKhu : mauToa,
        backgroundPadding: new Cesium.Cartesian2(10, 6),
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(600, 1.08, 6500, .5),
        translucencyByDistance: new Cesium.NearFarScalar(5000, 1, 10000, 0),
        pixelOffset: new Cesium.Cartesian2(0, khu ? -4 : 0),
      },
    });
    ent.__d = d;
  }

  // Bấm nhãn → mở sa bàn / trang 3D
  const h = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
  h.setInputAction(m => {
    const p = viewer.scene.pick(m.position);
    const d = p && p.id && p.id.__d;
    if (!d) return;
    if (d.d3) location.href = '/du-an/Ecopark-Hung-Yen/' + d.d3;
    else location.href = '/du-an/Ecopark-Hung-Yen/#' + (d.id || '');
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

  // ---- Bàn phím điều khiển (giữ để chạy liên tục) ----
  const cam = viewer.camera, scene = viewer.scene;
  const tamCart = Cesium.Cartesian3.fromDegrees(lo, la, 0);
  function buoc() { return Math.max(40, cam.positionCartographic.height * 0.08); }
  const act = {
    xoayT: () => cam.rotate(Cesium.Cartesian3.UNIT_Z, -0.035),
    xoayP: () => cam.rotate(Cesium.Cartesian3.UNIT_Z, 0.035),
    nghiengL: () => cam.lookUp(0.03),
    nghiengX: () => cam.lookDown(0.03),
    phongTo: () => cam.zoomIn(buoc()),
    phongNho: () => cam.zoomOut(buoc()),
    lenT: () => cam.moveForward(buoc()),
    xuongT: () => cam.moveBackward(buoc()),
    traiT: () => cam.moveLeft(buoc()),
    phaiT: () => cam.moveRight(buoc()),
  };
  let giu = null;
  function batDau(fn) { dung(); fn(); giu = setInterval(fn, 33); }
  function dung() { if (giu) { clearInterval(giu); giu = null; } }
  document.querySelectorAll('#dieuKhien [data-act]').forEach(b => {
    const fn = act[b.dataset.act]; if (!fn) return;
    const start = e => { e.preventDefault(); batDau(fn); };
    b.addEventListener('pointerdown', start);
    b.addEventListener('touchstart', start, { passive: false });
    b.addEventListener('pointerup', dung);
    b.addEventListener('pointerleave', dung);
    b.addEventListener('pointercancel', dung);
    window.addEventListener('pointerup', dung);
  });
  $('#veTam')?.addEventListener('click', () => cam.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(lo, la - 0.0135, 1650),
    orientation: { heading: 0, pitch: Cesium.Math.toRadians(-32), roll: 0 }, duration: 1.2,
  }));
})();
