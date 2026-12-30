// Thanh tên căn NHÁY (anh Hiếu yêu cầu 31/12/2026, mọi dự án): căn còn hàng bôi xanh lá, căn check admin bôi vàng, đều nháy để khách thấy ngay.
// Nạp ở mọi trang dự án, trong <head>: <script src="/assets/nhay.js?v=1"></script>
// 1) Nhãn bằng thẻ HTML (nhan-ngoai.js, .lb.code, ô giá Leaflet .ma.gia…): tự nháy bằng CSS, trang không phải làm gì.
// 2) Nhãn vẽ trên canvas 2D:  Nhay.moi(canvas) ngay sau khi đặt cỡ, vị trí canvas; rồi mỗi ô:  Nhay.o(canvas, g, x, y, rộng, cao, 'con'|'check', chữ, cỡ chữ)  (x, y là góc trái trên, theo toạ độ đang vẽ của g)
// 3) Ô giá là THREE.Sprite:  sp.userData.nh = [chữ, 'con'|'check'];  sau mỗi renderer.render gọi  Nhay.ba(canvas, camera, [sprite…])
// Lớp nháy là một canvas riêng bật tắt bằng CSS, KHÔNG vẽ lại sa bàn khi đứng yên (xem mục "Sa bàn không được vẽ liên tục" trong CLAUDE.md). Căn đang chọn (đỏ) không nháy.
(() => {
  if (window.Nhay) return;
  const X = '#0f8a4a', X2 = '#7dffa8', V = '#f5b800', V2 = '#fff59a', ck = '1.1s step-end infinite';
  const con = ['.nn.con:not(.on) b', '.lb.code.av', '.ma.gia:not(.check)', '.plan .lb.con', '.nhan3 .c.con'], check = ['.nn.check:not(.on) b', '.lb.code.ck', '.ma.gia.check', '.plan .lb.check', '.nhan3 .c.check'];
  const s = document.createElement('style');
  s.textContent = `@keyframes nhayCon{0%{background-color:${X};color:#fff}55%{background-color:${X2};color:#053d1f}}@keyframes nhayCheck{0%{background-color:${V};color:#2b2100}55%{background-color:${V2};color:#2b2100}}@keyframes nhayLop{0%{opacity:0}55%{opacity:1}}
${con}{animation:nhayCon ${ck}}${check}{animation:nhayCheck ${ck}}.nn.check:not(.on) b{background:${V};color:#2b2100}.nhay-lop{animation:nhayLop ${ck};pointer-events:none!important}@media print{${con},${check},.nhay-lop{animation:none}}`;
  document.head.append(s);
  const F = '"Be Vietnam Pro",system-ui,sans-serif';
  const lop = c => { let n = c.__nhay; if (!n) { n = c.__nhay = document.createElement('canvas'); n.setAttribute('aria-hidden', 'true'); const q = getComputedStyle(c); n.vt = [q.position, q.zIndex] } if (!n.isConnected && c.isConnected) c.after(n); return n };
  const ve = (g, x, y, w, h, tt, t, co, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fillStyle = tt === 'check' ? '#ffd91a' : '#12a653'; g.fill(); g.lineWidth = Math.max(1, h * .07); g.strokeStyle = '#fff'; g.stroke();
    if (t) { g.font = `800 ${co}px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = tt === 'check' ? '#2b2100' : '#fff'; g.fillText(t, x + w / 2, y + h * .53, w * .94) } };
  window.Nhay = {
    // nhịp chung cho nhãn nằm trong cảnh 3D: fn(sáng?) mỗi nửa chu kỳ, chỉ khi khung el đang hiện trên màn hình. Trả hàm dừng
    nhip(el, fn) { let b = false; const h = setInterval(() => { if (document.hidden || !el.isConnected) return; const q = el.getBoundingClientRect(); if (q.bottom < 0 || q.top > innerHeight || !q.width) return; fn(b = !b) }, 550); return () => clearInterval(h) },
    moi(c) { const n = lop(c), k = n.k = Math.min(1, 1.5 * (c.clientWidth || c.width) / c.width), w = Math.round(c.width * k), h = Math.round(c.height * k); n.className = c.className + ' nhay-lop'; n.style.cssText = c.style.cssText; n.style.position = n.vt[0]; n.style.zIndex = n.vt[1]; if (!c.style.width) { n.style.width = c.clientWidth + 'px'; n.style.height = c.clientHeight + 'px' }
      if (n.width !== w || n.height !== h) { n.width = w; n.height = h } else { const g = n.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h) } },
    o(c, g, x, y, w, h, tt, t, co) { const n = c.__nhay; if (!n) return; const m = g.getTransform(), k = n.k, q = n.getContext('2d'); q.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k); ve(q, x, y, w, h, tt, t, co || h * .7, h * .22) },
    go(c) { c.__nhay && c.__nhay.remove() },
    ba(c, cam, ds) { const W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; const n = lop(c), k = Math.min(devicePixelRatio || 1, 1.5), g = n.getContext('2d'); if (n.className !== 'nhay-lop') n.className = 'nhay-lop';
      if (n.width !== Math.round(W * k) || n.height !== Math.round(H * k)) { n.width = Math.round(W * k); n.height = Math.round(H * k) } if (n.W !== W || n.H !== H || n.L !== c.offsetLeft || n.T !== c.offsetTop) { n.W = W; n.H = H; n.L = c.offsetLeft; n.T = c.offsetTop; const z = getComputedStyle(c).zIndex; n.style.cssText = `position:absolute;left:${n.L}px;top:${n.T}px;width:${W}px;height:${H}px;z-index:${z}` }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n.width, n.height); g.setTransform(k, 0, 0, k, 0, 0); cam.updateMatrixWorld(); const E = cam.matrixWorldInverse.elements, P = cam.projectionMatrix.elements;
      for (const s of ds) { const u = s.userData.nh; if (!u || !s.visible) continue; const p = s.position, x = E[0] * p.x + E[4] * p.y + E[8] * p.z + E[12], y = E[1] * p.x + E[5] * p.y + E[9] * p.z + E[13], z = E[2] * p.x + E[6] * p.y + E[10] * p.z + E[14], w = P[11] * z + P[15]; if (w <= 0) continue;
        const sx = (((P[0] * x + P[8] * z + P[12]) / w) + 1) * W / 2, sy = (1 - (P[5] * y + P[9] * z + P[13]) / w) * H / 2, bw = s.scale.x * P[0] / w * W / 2, bh = s.scale.y * P[5] / w * H / 2; if (bw < 5 || sx < -bw || sx > W + bw || sy < -bh || sy > H + bh * 2) continue;
        const v = u[2] || [0, 1], x0 = sx - bw * s.center.x, y0 = sy - bh * (1 - s.center.y) + bh * v[0]; ve(g, x0 + bw * .02, y0 + bh * .04, bw * .96, bh * v[1] * .92, u[1], bw > 14 ? u[0] : '', bh * v[1] * .62, bh * v[1] * .4) } } };
})();
