// Nhịp vẽ tiết kiệm cho sa bàn 3D (22/12/2026): chỉ vẽ dày khi khách đang thao tác, đang bay camera hoặc cảnh có chuyển động.
// Đứng yên thì vẽ thưa (4 lần/giây, đủ để ô ảnh nét, giá mới hiện ra), kéo xuống phần thông tin hoặc ẩn tab thì ngừng hẳn.
// Máy yếu: lúc xoay, kéo tự giảm độ nét để khỏi giật, dừng tay là nét lại như cũ.
// Dùng: const nhip = NhipVe(renderer, camera);  trong vòng vẽ: if (!nhip(t, đangBay, coXeChay)) return;
export function NhipVe(R, cam, { yen = 250, sau = 1500, dau = 8000 } = {}) {
  const el = R.domElement, bd = performance.now(), net0 = R.getPixelRatio(), M = new Float64Array(17);
  let song = bd + dau, truoc = 0, hien = true, cham = 0, net = net0;
  const thuc = () => { song = Math.max(song, performance.now() + sau) };
  for (const k of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchstart', 'touchmove', 'touchend', 'keydown', 'click', 'input', 'change', 'resize', 'hashchange', 'visibilitychange'])
    addEventListener(k, thuc, { passive: true, capture: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { hien = e[e.length - 1].isIntersecting; if (hien) thuc() }).observe(el);
  const doiNet = n => { net = n; R.setPixelRatio(n) };
  return (t, bay, dong) => {
    if (!hien || document.hidden) return false;
    const nay = performance.now(), qua = nay - truoc;
    let doi = false; const a = cam.matrixWorld.elements; for (let i = 0; i < 16; i++) if (Math.abs(M[i] - a[i]) > 1e-5 * Math.max(1, Math.abs(a[i]))) { doi = true; M[i] = a[i] } if (M[16] !== cam.projectionMatrix.elements[0]) { doi = true; M[16] = cam.projectionMatrix.elements[0] }
    const ban = bay || doi || nay < song;
    if (!ban) { if (qua < (dong ? 32 : yen)) return false; if (net < net0 && !dong) doiNet(net0) }
    else if ((bay || doi) && nay > bd + 4000 && qua < 400) {      // đang chuyển động: đo độ mượt
      cham = qua > 42 ? cham + 1 : Math.max(0, cham - 1);
      if (cham > 10 && net > 1) { cham = 0; doiNet(Math.max(1, net * .75)) }
    }
    truoc = nay; return true;
  };
}
