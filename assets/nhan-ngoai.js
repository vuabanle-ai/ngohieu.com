// Nhãn căn (mã căn, diện tích, giá) đặt NGOÀI mép tòa, có đường gióng vào căn, không che layout.
// 1) Sa bàn 3D:  const N = NhanNgoai.tao(khung, { chon: ma => … });
//      N.dat(khoa, [{ ma, ten, phu, tt, uu, mo, p: [[x, y], …] }]);   // p: viền căn trên mặt sàn; khoa đổi mới dựng lại
//      N.xep(p => [xManHinh, yManHinh]);                              // gọi sau mỗi lần vẽ
//      Thu nhỏ bản đồ thì nhãn, đường gióng, khoảng cách tới tòa tự nhỏ theo trên MỌI trang (anh Hiếu 23/12/2026): đủ cỡ khi mặt bằng tầng chiếm hơn một phần ba màn hình,
//      nhỏ nhất 20% (nhoNhat). thuNho: số px bề rộng một căn để nhãn đủ cỡ, chỉ khai khi muốn tự đặt mốc. CSS trang phải dùng calc(…*var(--nn,1))
//      Trang nhiều căn, rối mắt: khai window.NN_NHO = rộng => hệ số (> 1) để nhãn nhỏ hơn lúc mới mở tầng, phóng gần thì to dần lên đủ cỡ (xem Lumiere-Spring-Bay, anh Hiếu 30/12/2026)
//      Nhãn DÍNH theo căn như Gamuda Central Park (anh Hiếu yêu cầu 31/12/2026, mọi sa bàn chung cư): vị trí nhãn tính MỘT lần trên mặt sàn rồi nằm yên ở đó,
//      rê, phóng, xoay thì nhãn đi cùng mặt bằng, to nhỏ theo mặt bằng, không chạy chỗ khác. Hướng chữ lấy theo góc nhìn lúc mở tầng (khách chạm vào sa bàn là khoá); xoay quá khoảng 50 độ thì xếp lại một lần cho chữ khỏi nghiêng, xoay ngược thì chữ tự lật tại chỗ.
//      Mặc định bật; trang nào cần kiểu cũ (nhãn xếp lại theo màn hình) thì tao(khung, { dinh: false }). rong: hệ số bề ngang nhãn (mặc định 1 = nhãn rộng gần bằng mặt ngoài của căn điển hình, để các nhãn xếp một hàng sát căn).
// 2) Mặt bằng 2D: <script src="/assets/nhan-ngoai.js" data-phang="#plan"></script>
//      tự nhận khối có svg (polygon/path) và nhãn .lb hoặc <text> nằm giữa căn, rồi đẩy nhãn ra ngoài.
(() => {
  if (window.NhanNgoai) return;
  const css = document.createElement('style');
  css.textContent = `.nn-lop{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}.nn-lop svg,.nn-vach{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.nn-v{fill:none!important;stroke:#1d2023!important;stroke-width:calc(1.3px*var(--nn,1))!important;pointer-events:none}.nn-v.con{stroke:#0f8a4a!important;stroke-width:calc(2px*var(--nn,1))!important}.nn-v.check{stroke:#c58a00!important;stroke-width:calc(2px*var(--nn,1))!important}.nn-v.on{stroke:#e31b23!important;stroke-width:calc(2.4px*var(--nn,1))!important}
.nn-chi .nn,.nn-chi .nn-v{display:none!important}
.nn{position:absolute;left:0;top:0;transform-origin:0 0;white-space:nowrap;text-align:center;background:#fff;color:#1d2023;box-shadow:0 1px 4px #0005;border-radius:calc(4px*var(--nn,1));overflow:hidden;font:600 calc(11px*var(--nn,1))/1.25 "Be Vietnam Pro",system-ui,sans-serif;will-change:transform}
.nn b{display:block;background:#1f4a3c;color:#fff;font-weight:800;font-size:calc(12px*var(--nn,1));padding:1px calc(6px*var(--nn,1))}.nn i{display:block;font-style:normal;padding:1px calc(5px*var(--nn,1))}.nn.gon i{display:none}
.nn.con b{background:#0f8a4a}.nn.check b{background:#c58a00}.nn.ban b{background:#6d7378}.nn.on b{background:#e31b23}.nn.mo,.nn-v.mo{opacity:.35}
@media(max-width:820px){.nn{font-size:calc(9.5px*var(--nn,1))}.nn b{font-size:calc(10.5px*var(--nn,1));padding:0 calc(4px*var(--nn,1))}.nn i{padding:0 calc(3px*var(--nn,1))}}
.nn,.nn-vach{grid-area:auto!important}.nn-goc{display:none!important}.nn-phang{position:relative;overflow:visible!important}.nn-phang .nn{z-index:2;cursor:pointer}
.nn-toi{fill:rgba(10,14,20,.2)!important;stroke:none!important;pointer-events:none}.nn-sang{fill:none!important;stroke:#ff2a34!important;stroke-width:2.6px!important;stroke-linejoin:round;pointer-events:none}.nn-co .nn:not(.on){filter:brightness(.9)}.nn-co .nn-v:not(.on){opacity:.7}.nn-co .nn.on{box-shadow:0 0 0 2px #fff,0 2px 10px #000a}`;
  document.head.append(css);
  const NS = 'http://www.w3.org/2000/svg';
  const trong = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c };
  const cham = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  const cat = (a, b, q) => { let t0 = 0, t1 = 1; const d = [b[0] - a[0], b[1] - a[1]]; for (const k of [0, 1]) { if (Math.abs(d[k]) < 1e-9) { if (a[k] < q[k] || a[k] > q[k + 2]) return false; continue } let u = (q[k] - a[k]) / d[k], v = (q[k + 2] - a[k]) / d[k]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false } return true };
  // Lưới chiếm chỗ của mặt sàn (căn + hành lang, lõi thang), tính một lần cho mỗi tầng
  function san(ds, nen) { // nen(x, y): điểm thuộc mặt bằng (lõi thang, hành lang) dù không thuộc căn nào
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, S = 0; for (const u of ds) { let a = 0; u.p.forEach((q, i) => { const r = u.p[(i + 1) % u.p.length]; a += q[0] * r[1] - r[0] * q[1]; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]) }); u.s = Math.abs(a / 2) }
    const c = Math.sqrt(ds.map(u => u.s).sort((a, b) => a - b)[ds.length >> 1] || 1), o = Math.max(c / 9, Math.max(x1 - x0, y1 - y0) / 260), R = Math.ceil(c * .6 / o), L = R + 2;
    const nx = Math.ceil((x1 - x0) / o) + 2 * L, ny = Math.ceil((y1 - y0) / o) + 2 * L, X0 = x0 - L * o, Y0 = y0 - L * o; let g = new Uint8Array(nx * ny);
    for (const u of ds) { let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (const q of u.p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]) } for (let j = Math.max(0, (b - Y0) / o - 1 | 0); j <= Math.min(ny - 1, (f - Y0) / o + 1); j++) for (let i = Math.max(0, (a - X0) / o - 1 | 0); i <= Math.min(nx - 1, (e - X0) / o + 1); i++) if (!g[j * nx + i] && trong(u.p, X0 + (i + .5) * o, Y0 + (j + .5) * o)) g[j * nx + i] = 1 }
    if (nen) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (!g[j * nx + i] && nen(X0 + (i + .5) * o, Y0 + (j + .5) * o)) g[j * nx + i] = 1;
    // đóng hình: nở R rồi co R, để hành lang và lõi thang cũng tính là trong tòa
    const lan = (s, dau) => { for (const [n, m, b, k] of [[ny, nx, nx, 1], [nx, ny, 1, nx]]) { const t = new Uint8Array(s.length); for (let j = 0; j < n; j++) { const w = new Int32Array(m + 1); for (let i = 0; i < m; i++) w[i + 1] = w[i] + (s[j * b + i * k] === dau ? 1 : 0); for (let i = 0; i < m; i++) { const h = w[Math.min(m, i + R + 1)] - w[Math.max(0, i - R)] > 0; t[j * b + i * k] = h ? dau : 1 - dau } } s = t } return s };
    g = lan(lan(g, 1), 0);
    const co = (x, y) => { const i = (x - X0) / o | 0, j = (y - Y0) / o | 0; return x >= X0 && y >= Y0 && i < nx && j < ny && g[j * nx + i] === 1 };
    for (const u of ds) { // điểm neo: giữa mặt ngoài của căn
      const G = {}; let dt = 0; u.p.forEach((q, i) => { const r = u.p[(i + 1) % u.p.length]; dt += q[0] * r[1] - r[0] * q[1] }); const d = dt > 0 ? 1 : -1, b = c / 12;
      u.p.forEach((q, i) => { const r = u.p[(i + 1) % u.p.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); if (l < 1e-6) return; const n = [(r[1] - q[1]) / l * d, -(r[0] - q[0]) / l * d], m = Math.max(1, Math.round(l / b)); for (let k = 0; k < m; k++) { const t = (k + .5) / m, x = q[0] + (r[0] - q[0]) * t, y = q[1] + (r[1] - q[1]) * t; if (co(x + n[0] * o * 2.2, y + n[1] * o * 2.2) || co(x + n[0] * c * .5, y + n[1] * c * .5)) continue; const a = Math.round(Math.atan2(n[1], n[0]) / (Math.PI / 4)) & 7; (G[a] = G[a] || []).push([x, y, n[0], n[1]]); G[a].d = (G[a].d || 0) + l / m } });
      u.mt = Math.max(0, ...Object.values(G).map(a => a.d));   // bề ngang mặt ngoài dài nhất của căn
      u.neo = Object.values(G).sort((a, b) => b.length - a.length).slice(0, 3).filter((a, i, z) => !i || a.length > z[0].length * .3).map(a => { const m = [0, 1, 2, 3].map(k => a.reduce((s, q) => s + q[k], 0) / a.length), z = a.reduce((s, q) => Math.hypot(q[0] - m[0], q[1] - m[1]) < Math.hypot(s[0] - m[0], s[1] - m[1]) ? q : s); return { p: [z[0], z[1]], n: [m[2], m[3]] } });
      if (!u.neo.length) { const m = u.p.reduce((s, q) => [s[0] + q[0] / u.p.length, s[1] + q[1] / u.p.length], [0, 0]); let t = null; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, n = [Math.cos(a), Math.sin(a)]; let l = 0; while (l < c * 12 && co(m[0] + n[0] * l, m[1] + n[1] * l)) l += o; if (!t || l < t.l) t = { l, n } } u.neo = [{ p: [m[0] + t.n[0] * t.l, m[1] + t.n[1] * t.l], n: t.n, g: m }] }
      u.sau = Math.sqrt(u.s) * .16 }
    const mts = ds.map(u => u.mt).filter(v => v > 0).sort((a, b) => a - b); return { co, c, b: [x0, y0, x1, y1], mt: mts[mts.length >> 1] || c };
  }
  // Phép chiếu phẳng: hệ số từ 4 góc, trả hàm đổi ngược màn hình -> mặt sàn
  function nguoc(chieu, b) {
    const P = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]].map(chieu); if (P.some(p => !p || !isFinite(p[0]) || !isFinite(p[1]))) return null;
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = P, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1; if (Math.abs(D) < 1e-6) return null;
    const g = (dx3 * dy2 - dx2 * dy3) / D, h = (dx1 * dy3 - dx3 * dy1) / D, A = x1 - x0 + g * x1, B = x3 - x0 + h * x3, C = x0, E = y1 - y0 + g * y1, F = y3 - y0 + h * y3, I = y0;
    const m = [F - I * h, C * h - B, B * I - C * F, I * g - E, A - C * g, C * E - A * I, E * h - F * g, B * g - A * h, A * F - B * E], w = b[2] - b[0], z = b[3] - b[1];
    return (x, y) => { const k = m[6] * x + m[7] * y + m[8]; return [b[0] + (m[0] * x + m[1] * y + m[2]) / k * w, b[1] + (m[3] * x + m[4] * y + m[5]) / k * z] };
  }
  // Chọn một căn (on): căn đó giữ sáng, viền đỏ; mặt sàn và các căn khác tối đi, nhãn vẫn đọc được (anh Hiếu yêu cầu 27/12/2026, áp dụng mọi dự án). Đóng thẻ căn thì sáng lại
  const vong = p => { let a = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1] }); return a < 0 ? p.slice().reverse() : p }, duong = p => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z';
  let soToi = 0;
  function lopToi(svg) { const id = 'nnToi' + ++soToi, g = document.createElementNS(NS, 'g'); g.innerHTML = `<clipPath id="${id}"><path clip-rule="evenodd"/></clipPath><path class="nn-toi" clip-path="url(#${id})"/><path class="nn-sang"/>`; svg.prepend(g); const [c, t, s] = g.querySelectorAll('path');
    return (hinh, chon) => { const co = chon.length > 0; g.style.display = co ? '' : 'none'; if (!co) return; const d = chon.map(duong).join(''); c.setAttribute('d', 'M-20000-20000H40000V40000H-20000Z' + d); t.setAttribute('d', hinh.map(p => duong(vong(p))).join('')); s.setAttribute('d', d) } }
  // Chỗ của nhãn theo ô đã xếp trước đó (u.o), tính lại theo góc nhìn hiện tại: [x, y, gọn?, A, B] hoặc null khi căn ra ngoài màn
  function choCu(u, S, chieu, co, w, h) {
    const { N, k, e, gon } = u.o, g = N.g || [N.p[0] - N.n[0] * u.sau, N.p[1] - N.n[1] * u.sau], A = chieu(g), B = chieu(N.p), C = chieu([N.p[0] + N.n[0] * S.c * .3, N.p[1] + N.n[1] * S.c * .3]); if (!A || !B || !C || B[0] < 0 || B[1] < 0 || B[0] > w || B[1] > h) return null;
    let dx = C[0] - B[0], dy = C[1] - B[1]; const l = Math.hypot(dx, dy); if (l < .01) return null; dx /= l; dy /= l; const W = (gon ? u.w2 : u.w) * (u.tl || 1), H = (gon ? u.h2 : u.h) * (u.tl || 1), D = (7 + k * 9) * co + Math.min(W / 2 / Math.max(.01, Math.abs(dx)), H / 2 / Math.max(.01, Math.abs(dy)));
    return [B[0] + dx * D - dy * e * 14 * co, B[1] + dy * D + dx * e * 14 * co, gon, A, B];
  }
  // Xếp nhãn: ds đã có .neo, .w/.h (đủ) và .w2/.h2 (gọn); trả về .r = [x, y, gọn?, A] hoặc null
  function xepNhan(ds, S, chieu, { w, h, vat = [], le = 3, xa = 14, gonDuoc = true, co = 1, giu = false }) {
    const ng = nguoc(chieu, S.b), da = [...vat], vach = []; for (const u of ds) u.r = null; if (!ng) return;
    const che = q => { const nx = Math.max(2, Math.ceil((q[2] - q[0]) / 9)), ny = Math.max(2, Math.ceil((q[3] - q[1]) / 9)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { const [x, y] = ng(q[0] + (q[2] - q[0]) * i / nx, q[1] + (q[3] - q[1]) * j / ny); if (S.co(x, y)) return true } return false };
    const qua = (B, X, Y) => { const n = Math.ceil(Math.hypot(X - B[0], Y - B[1]) / 8); for (let i = 1; i < n; i++) { const t = i / n, [x, y] = ng(B[0] + (X - B[0]) * t, B[1] + (Y - B[1]) * t); if (i * 8 > 10 && S.co(x, y)) return true } return false }; // đường gióng không cắt qua căn khác
    // giu: chỗ cũ (u.o) còn hợp lệ thì giữ nguyên, để nhãn không nhảy chỗ mỗi lần xoay
    if (giu) for (const u of ds) { const o = u.o; if (!o || o.gon || o.k > 5 || !u.neo.includes(o.N)) continue; const z = choCu(u, S, chieu, co, w, h); if (!z) continue; const [X, Y, , A, B] = z, q = [X - u.w / 2 - le, Y - u.h / 2 - le, X + u.w / 2 + le, Y + u.h / 2 + le];
      if (q[0] < 0 || q[1] < 0 || q[2] > w || q[3] > h || da.some(o => cham(q, o)) || qua(B, X, Y) || vach.some(v => cat(v[0], v[1], q)) || da.some(o => cat(A, [X, Y], o)) || che(q)) continue; u.r = [X, Y, 0, A]; da.push(q); vach.push([A, [X, Y]]) }
    for (const chat of [true, false]) for (const u of ds) { if (u.r) continue;
      tim: for (const gon of gonDuoc ? [0, 1] : [0]) { const W = gon ? u.w2 : u.w, H = gon ? u.h2 : u.h; let tot = null;
        for (const N of u.neo) { const g = N.g || [N.p[0] - N.n[0] * u.sau, N.p[1] - N.n[1] * u.sau], A = chieu(g), B = chieu(N.p), C = chieu([N.p[0] + N.n[0] * S.c * .3, N.p[1] + N.n[1] * S.c * .3]); if (!A || !B || !C || B[0] < 0 || B[1] < 0 || B[0] > w || B[1] > h) continue;
          let dx = C[0] - B[0], dy = C[1] - B[1], l = Math.hypot(dx, dy); if (l < .01) continue; dx /= l; dy /= l; const nua = Math.min(W / 2 / Math.max(.01, Math.abs(dx)), H / 2 / Math.max(.01, Math.abs(dy)));
          for (let k = 0; k < xa; k++) { const D = (7 + k * 9) * co + nua; if (tot && D + 0 >= tot.d) break; for (const e of k ? [0, 1, -1, 2, -2, 3, -3] : [0, .5, -.5]) { const d = D + Math.abs(e) * 9 * co; if (tot && d >= tot.d) continue; const X = B[0] + dx * D - dy * e * 14 * co, Y = B[1] + dy * D + dx * e * 14 * co, q = [X - W / 2 - le, Y - H / 2 - le, X + W / 2 + le, Y + H / 2 + le];
              if (q[0] < 0 || q[1] < 0 || q[2] > w || q[3] > h || da.some(o => cham(q, o)) || (chat && (qua(B, X, Y) || vach.some(v => cat(v[0], v[1], q)) || da.some(o => cat(A, [X, Y], o)))) || che(q)) continue; tot = { d, X, Y, q, A, N, k, e } } } }
        if (tot) { u.r = [tot.X, tot.Y, gon, tot.A]; u.o = { N: tot.N, k: tot.k, e: tot.e, gon }; da.push(tot.q); vach.push([tot.A, [tot.X, tot.Y]]); break tim } } }
  }
  // anh Hiếu yêu cầu 20/12/2026: nhãn căn luôn ghi đủ tòa, tầng, mã căn (VD M2.2501), không chỉ số căn
  const ten = u => { const t = String(u.ten ?? ''), m = String(u.ma ?? ''), k = t.replace(/ tầng trên$/, ''), g = s => s.replace(/[^0-9A-Za-z]/g, '').toUpperCase(); return m && m !== t && /\d/.test(k) && g(m).endsWith(g(k)) && m.length > k.length ? m + t.slice(k.length) : t };
  const dung = u => { const e = document.createElement('span'); e.className = `nn ${u.tt || ''}${u.on ? ' on' : ''}${u.mo ? ' mo' : ''}`; e.innerHTML = `<b>${ten(u)}</b>${u.phu ? `<i>${u.phu}</i>` : ''}`; return e };
  const do2 = u => { u.e.style.display = ''; u.e.classList.remove('gon'); u.w = u.e.offsetWidth; u.h = u.e.offsetHeight; u.e.classList.add('gon'); u.w2 = u.e.offsetWidth; u.h2 = u.e.offsetHeight };
  const dat1 = (u, ox = 0, oy = 0) => { const an = !u.r; u.e.style.display = u.v.style.display = an ? 'none' : ''; if (an) return; const [x, y, gon, A] = u.r; u.e.classList.toggle('gon', !!gon); u.e.style.transform = `translate(${Math.round(x - (gon ? u.w2 : u.w) / 2 - ox)}px,${Math.round(y - (gon ? u.h2 : u.h) / 2 - oy)}px)`; u.v.setAttribute('d', `M${(A[0] - ox).toFixed(1)} ${(A[1] - oy).toFixed(1)}L${(x - ox).toFixed(1)} ${(y - oy).toFixed(1)}`) };

  // Nhãn CỐ ĐỊNH trên mặt sàn (kiểu Gamuda Central Park): xếp chỗ một lần theo mét, không phụ thuộc góc nhìn. ds: [{ p, w, h (mét) }], nen: [viền tòa],
  // ex: trục ngang của chữ trên mặt sàn. Trả [{ x, z: tâm ô; ax, az: điểm gióng trong căn }] theo thứ tự ds, null nếu hết chỗ. Dùng trong sa-ban-cc.js (nhanCoDinh)
  function coDinh(ds, nen, ex, { le = .5, xa = 34 } = {}) {
    const ey = [-ex[1], ex[0]], s = 10, D = ds.map(u => ({ p: u.p, w: u.w * s, h: u.h * s, w2: u.w * s, h2: u.h * s })), S = san(D, nen && ((x, y) => nen.some(p => trong(p, x, y)))), O = [(S.b[0] + S.b[2]) / 2, (S.b[1] + S.b[3]) / 2], K = 2000;
    const chieu = p => { const a = p[0] - O[0], b = p[1] - O[1]; return [K + (a * ex[0] + b * ex[1]) * s, K + (a * ey[0] + b * ey[1]) * s] }, met = (X, Y) => { const a = (X - K) / s, b = (Y - K) / s; return [O[0] + a * ex[0] + b * ey[0], O[1] + a * ex[1] + b * ey[1]] };
    xepNhan(D, S, chieu, { w: 2 * K, h: 2 * K, le: le * s / 2, xa, gonDuoc: false }); return D.map(u => { if (!u.r) return null; const [x, z] = met(u.r[0], u.r[1]), [ax, az] = met(...u.r[3]); return { x, z, ax, az } });
  }

  function tao(khung, { chon, chiToi = false, boQua = '', xa = 14, le = 3, thuNho = 0, nhoNhat = .2, dinh = true, rong = 1 } = {}) {   // xa: số nấc được đẩy nhãn ra xa; le: khe hở giữa hai nhãn. Tầng nhiều căn nhỏ thì tăng xa, giảm le
    const lop = document.createElement('div'), svg = document.createElementNS(NS, 'svg'); lop.className = 'nn-lop'; lop.setAttribute('aria-hidden', 'true'); lop.append(svg); khung.append(lop); if (chiToi) lop.classList.add('nn-chi');   // chiToi: chỉ vẽ lớp tối và viền căn đang chọn, nhãn do trang tự vẽ
    let khoa = null, T = [], vat = [], vatT = -1e9, dn = null, chuaDo = false, cu = null, kCo = 1, toi = null, NEN = null, tat = false, moc0 = null, daXep = false, xepT = 0, hen = 0, khung0 = 0, duoi = false;
    const tay = new Set(), TRUOT = 240;   // ngón tay đang giữ trên sa bàn; thời gian nhãn trượt sang chỗ mới (ms)
    khung.addEventListener('pointerdown', e => tay.add(e.pointerId), true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (tay.delete(e.pointerId) && !tay.size && hen) henXep() }, true); addEventListener('blur', () => tay.clear());
    // vẽ một nhãn: chỗ đã xếp + phần còn lệch so với chỗ cũ (tắt dần), tl: tỉ lệ co giãn tạm trong lúc đang phóng
    const ve1 = (u, t) => { const an = !u.r, d = an ? 'none' : ''; if (u.dd !== d) { u.dd = d; u.e.style.display = u.v.style.display = d } if (an) return false; let [x, y, gon, A] = u.r, con = false; if (u.lech) { const q = (t - u.lech[2]) / TRUOT; if (q >= 1) u.lech = null; else { const m = (1 - Math.max(0, q)) ** 3; x += u.lech[0] * m; y += u.lech[1] * m; con = true } }
      const s = u.tl || 1; u.e.classList.toggle('gon', !!gon); u.e.style.transform = `translate(${(x - (gon ? u.w2 : u.w) * s / 2).toFixed(1)}px,${(y - (gon ? u.h2 : u.h) * s / 2).toFixed(1)}px)${s === 1 ? '' : ` scale(${s.toFixed(3)})`}`; u.v.setAttribute('d', `M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`); u.ve = [x, y]; return con };
    const truot = () => { if (khung0) return; const b = t => { khung0 = 0; let con = false; for (const g of T) for (const u of g.ds) if (u.lech) con = ve1(u, t) || con; if (con) khung0 = requestAnimationFrame(b) }; khung0 = requestAnimationFrame(b) };
    const henXep = () => { clearTimeout(hen); hen = setTimeout(() => { if (tay.size) return; hen = 0; if (cu && T.length) xepLai() }, 280) };
    const chonO = u => u.e.classList.contains('on'), veToi = () => { if (!toi) return; const co = !tat && T.some(t => t.ds.some(chonO)); lop.classList.toggle('nn-co', co); if (!co || !cu) return toi([], []); const H = [], C = []; T.forEach((t, i) => { const c = typeof cu === 'function' ? cu : cu[i], m = p => { const q = p.map(c); return q.every(x => x && isFinite(x[0]) && isFinite(x[1])) ? q : null }; for (const u of t.ds) { const q = m(u.p); if (q) (chonO(u) ? C : H).push(q) } if (!i && NEN) for (const p of NEN) { const q = p && p.length > 2 && m(p); if (q) H.push(q) } }); toi(H, C) };
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.bc-tom .d button')) { tat = true; veToi() } }, true);   // bấm × ở thẻ tóm tắt căn: sáng lại hết
    document.fonts?.ready.then(() => { chuaDo = true; if (cu && T.length) api.xep(cu) });
    const docVat = () => { const t = performance.now(); if (t - vatT < 400) return; vatT = t; const m = khung.getBoundingClientRect(); vat = [];
      const goc = khung.closest('.bc-san') || khung.parentElement, xet = e => { for (const c of e.children) { if (c === lop || c === khung || c.tagName === 'CANVAS' || c.tagName === 'STYLE' || c.tagName === 'SCRIPT' || (c.tagName === 'svg' && c.clientWidth > khung.clientWidth * .5) || (boQua && c.matches(boQua))) continue; const q = c.getBoundingClientRect(); if (c.contains(khung)) { xet(c); continue } if (!q.width || !q.height || q.right < m.left || q.left > m.right || q.bottom < m.top || q.top > m.bottom) continue; const s = getComputedStyle(c); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0) continue; if (q.width > m.width * .8 && q.height > m.height * .5) { xet(c); continue } if (s.backgroundColor === 'rgba(0, 0, 0, 0)' && s.backgroundImage === 'none' && c.tagName !== 'svg' && c.children.length && (q.width > m.width * .8 || ![...c.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()))) { xet(c); continue } /* khung bọc trong suốt: chỉ né các nút bên trong */ vat.push([q.left - m.left - 3, q.top - m.top - 3, q.right - m.left + 3, q.bottom - m.top + 3]) } };
      xet(khung); if (goc && goc !== khung && goc !== document.body) xet(goc) };
    if (chon) { khung.addEventListener('pointerdown', e => { dn = e.isPrimary && !e.target.closest('button,input,select,a,nav,.lc,.bc-tom') ? [e.clientX, e.clientY] : null }, true); khung.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 7) return; const m = khung.getBoundingClientRect(), ma = api.tai(e.clientX - m.left, e.clientY - m.top); if (ma != null) setTimeout(() => chon(ma), 0) }, true) }
    // cỡ nhãn theo độ phóng: 1 = đủ cỡ
    const tiLe = () => { const S = T[0].S, c0 = typeof cu === 'function' ? cu : cu[0], m = [(S.b[0] + S.b[2]) / 2, (S.b[1] + S.b[3]) / 2], a = c0(m), b = c0([m[0] + S.c, m[1]]), d = c0([m[0], m[1] + S.c]); if (!a || !b || !d) return 0;
      const B = T.reduce((q, t) => [Math.min(q[0], t.S.b[0]), Math.min(q[1], t.S.b[1]), Math.max(q[2], t.S.b[2]), Math.max(q[3], t.S.b[3])], [1e9, 1e9, -1e9, -1e9]), rx = khung.clientWidth, ry = khung.clientHeight, dai = Math.max(B[2] - B[0], B[3] - B[1]), ngan = Math.min(B[2] - B[0], B[3] - B[1]), moc = thuNho || S.c * .36 * Math.min(Math.max(rx, ry) / dai, Math.min(rx, ry) / ngan);
      return Math.min(1, Math.max(nhoNhat, (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(d[0] - a[0], d[1] - a[1])) / 2 / (moc * (window.NN_NHO?.(rx) || 1)))) };
    const xepLai = () => { if (!T.length || !khung.clientWidth) return; clearTimeout(hen); hen = 0; const k = Math.round((tiLe() || kCo) * 100) / 100, t = xepT = performance.now(), lan1 = !daXep; daXep = true;
      if (Math.abs(k - kCo) > .012) { kCo = k; khung.style.setProperty('--nn', k); chuaDo = true } if (!T[0].ds[0].w || chuaDo) { chuaDo = false; for (const g of T) for (const u of g.ds) { do2(u); u.dd = '' } }
      docVat(); const w = khung.clientWidth, h = khung.clientHeight, v = vat.slice(); let con = false; T.forEach((g, i) => { for (const u of g.ds) { u.tl = 1; u.cu = u.r && u.ve } xepNhan(g.ds, g.S, typeof cu === 'function' ? cu : cu[i], { w, h, vat: v, xa, le, co: kCo, giu: true });
        for (const u of g.ds) { if (u.r) { const W = u.r[2] ? u.w2 : u.w, H = u.r[2] ? u.h2 : u.h; v.push([u.r[0] - W / 2 - le, u.r[1] - H / 2 - le, u.r[0] + W / 2 + le, u.r[1] + H / 2 + le]); const l = u.cu && !lan1 ? [u.cu[0] - u.r[0], u.cu[1] - u.r[1], t] : null; u.lech = l && Math.hypot(l[0], l[1]) > .4 ? l : null } con = ve1(u, t) || con } }); if (con) truot(); veToi() };
    // ---- nhãn dính theo căn: xếp một lần trên mặt sàn, mỗi lần vẽ chỉ chiếu 4 góc nhãn ra màn hình ----
    // Mỗi "bộ" (cả mặt bằng, hoặc từng tòa khi mỗi tòa có phép chiếu riêng) có khung F = { m, ex, ey, s }: ex là hướng chữ trên mặt sàn lúc mở tầng, s = số px nhãn (cỡ gốc) ứng với 1 đơn vị mặt bằng.
    // Có 4 hướng chữ cách nhau 90 độ (k = 0..3): k chẵn dùng cách xếp 0, k lẻ dùng cách xếp 1 (xếp lại một lần cho chữ khỏi nằm nghiêng quá 53 độ), k >= 2 là lật ngược nhãn tại chỗ.
    const NHO = new Map(); let chuKy = '', BO = null, qCu = 0;
    let chamLuc = 0; if (dinh) for (const k of ['pointerdown', 'wheel', 'touchstart']) khung.addEventListener(k, () => { chamLuc = performance.now() }, { capture: true, passive: true });
    const khungNhin = (c, S) => { const m = [(S.b[0] + S.b[2]) / 2, (S.b[1] + S.b[3]) / 2], a = c(m), b = c([m[0] + S.c, m[1]]), d = c([m[0], m[1] + S.c]); if (!a || !b || !d) return null;
      const j11 = b[0] - a[0], j21 = b[1] - a[1], j12 = d[0] - a[0], j22 = d[1] - a[1], D = j11 * j22 - j12 * j21; if (!isFinite(D) || Math.abs(D) < 1e-9) return null;
      let ex = [j22 / D, -j21 / D]; const l = Math.hypot(ex[0], ex[1]); ex = [ex[0] / l, ex[1] / l]; let ey = [-ex[1], ex[0]]; if (j21 * ey[0] + j22 * ey[1] < 0) ey = [-ey[0], -ey[1]]; return { m, ex, ey } };
    const maTran = (P, w, h) => { const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = P, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1; if (Math.abs(D) < 1e-9) return null;
      const g = (sx * dy2 - dx2 * sy) / D, k = (dx1 * sy - sx * dy1) / D; if (1 + g < .05 || 1 + k < .05 || 1 + g + k < .05) return null; const f = v => +v.toFixed(9);
      return `matrix3d(${f((x1 - x0 + g * x1) / w)},${f((y1 - y0 + g * y1) / w)},0,${f(g / w)},${f((x3 - x0 + k * x3) / h)},${f((y3 - y0 + k * y3) / h)},0,${f(k / h)},0,0,1,0,${f(x0)},${f(y0)},0,1)` };
    const anNhan = u => { u.r = u.q = null; if (u.e.style.display !== 'none') u.e.style.display = u.v.style.display = 'none' };
    const doGoc = () => { lop.style.setProperty('--nn', 1); qCu = 1; for (const t of T) for (const u of t.ds) { do2(u); anNhan(u); u.e.style.display = u.v.style.display = 'none'; u.cd = null; u.gonCu = null } if (BO) for (const bo of BO) bo.L = [0, 0] };
    const taoBo = chung => (chung ? [T] : T.map(t => [t])).map((ts, i) => ({ ts, i, F: null, L: [0, 0], k: 0, S: ts[0].S, ma: chuKy + '#' + i + '/' + ts.length,
      b: ts.reduce((q, x) => [Math.min(q[0], x.S.b[0]), Math.min(q[1], x.S.b[1]), Math.max(q[2], x.S.b[2]), Math.max(q[3], x.S.b[3])], [1e9, 1e9, -1e9, -1e9]) }));
    const khungBo = (bo, c, now) => { const nho = NHO.get(bo.ma), n = khungNhin(c, bo.S); if (!nho && !n) return null; const rs = bo.ts.flatMap(t => t.ds.map(u => u.w)).sort((a, b) => a - b);
      return { m: [(bo.S.b[0] + bo.S.b[2]) / 2, (bo.S.b[1] + bo.S.b[3]) / 2], ex: (nho || n).ex, ey: (nho || n).ey, khoa: !!nho, luc: now, s: (rs[rs.length >> 1] || 70) / Math.min(bo.S.c * 1.25, Math.max(bo.S.c * .75, bo.S.mt * .92 * rong)) } };
    const xepBo = (bo, j) => {   // tính chỗ đặt nhãn trên mặt sàn cho cách xếp j, một lần
      const F = bo.F, ex = j ? F.ey : F.ex, ey = j ? [-F.ex[0], -F.ex[1]] : F.ey, s = F.s, B = bo.b, R = Math.hypot(B[2] - B[0], B[3] - B[1]) * s + 700, coBo = (x, y) => bo.ts.some(t => t.S.co(x, y));
      const v = p => [((p[0] - F.m[0]) * ex[0] + (p[1] - F.m[1]) * ex[1]) * s + R, ((p[0] - F.m[0]) * ey[0] + (p[1] - F.m[1]) * ey[1]) * s + R], ng = (X, Y) => [F.m[0] + (ex[0] * (X - R) + ey[0] * (Y - R)) / s, F.m[1] + (ex[1] * (X - R) + ey[1] * (Y - R)) / s]; const da = [];
      for (const t of bo.ts) { xepNhan(t.goc, { co: bo.ts.length > 1 ? coBo : t.S.co, c: t.S.c, b: t.S.b }, v, { w: 2 * R, h: 2 * R, vat: da.slice(), le, xa: Math.max(xa, 60), co: 1, gonDuoc: false });
        for (const u of t.goc) { u.cd = u.cd || [null, null]; if (!u.r) { u.cd[j] = null; continue } const [X, Y, gon, A] = u.r, W = gon ? u.w2 : u.w, H = gon ? u.h2 : u.h; da.push([X - W / 2 - le, Y - H / 2 - le, X + W / 2 + le, Y + H / 2 + le]); u.cd[j] = { c: ng(X, Y), a: ng(A[0], A[1]), gon, W, H }; u.r = null } }
      bo.L[j] = 1 };
    const veBo = (bo, c, w, h) => { const F = bo.F, S = bo.S, a = F && c(F.m), huong = e => { const b = c([F.m[0] + e[0] * S.c, F.m[1] + e[1] * S.c]); return b && [b[0] - a[0], b[1] - a[1]] }, dX = a && huong(F.ex), dY = a && huong(F.ey), an = () => bo.ts.forEach(t => t.ds.forEach(anNhan));
      if (!dX || !dY) return an(); const lx = Math.hypot(dX[0], dX[1]), ly = Math.hypot(dY[0], dY[1]); if (!(lx > 1e-6) || !(ly > 1e-6)) return an();
      const cs = [dX[0] / lx, dY[0] / ly, -dX[0] / lx, -dY[0] / ly]; if (cs[bo.k] < .6) bo.k = cs.indexOf(Math.max(...cs)); const j = bo.k & 1, lat = bo.k > 1; if (!bo.L[j]) xepBo(bo, j);
      if (bo === BO[0]) { const n = (j ? ly : lx) / S.c / F.s, q = Math.min(4, Math.max(.5, Math.pow(1.19, Math.ceil(Math.log(n) / Math.log(1.19) - 1e-6)))); if (Math.abs(q - qCu) > 1e-6) { qCu = q; lop.style.setProperty('--nn', +q.toFixed(4)) } }
      const ex = j ? F.ey : F.ex, ey = j ? [-F.ex[0], -F.ex[1]] : F.ey, hx = ex[0] / F.s / 2, hy = ex[1] / F.s / 2, vx = ey[0] / F.s / 2, vy = ey[1] / F.s / 2;
      for (const t of bo.ts) for (const u of t.ds) { const d = u.cd && u.cd[j]; if (!d) { anNhan(u); continue } const X = d.c[0], Y = d.c[1], ax = hx * d.W, ay = hy * d.W, bx = vx * d.H, by = vy * d.H;
        const P = [c([X - ax - bx, Y - ay - by]), c([X + ax - bx, Y + ay - by]), c([X + ax + bx, Y + ay + by]), c([X - ax + bx, Y - ay + by])], C = c(d.c), A = c(d.a);
        if (!C || !A || P.some(p => !p || !isFinite(p[0]) || !isFinite(p[1])) || P.every(p => p[0] < -60) || P.every(p => p[0] > w + 60) || P.every(p => p[1] < -60) || P.every(p => p[1] > h + 60)) { anNhan(u); continue }
        const M = maTran(lat ? [P[2], P[3], P[0], P[1]] : P, d.W * qCu, d.H * qCu); if (!M) { anNhan(u); continue }
        if (u.gonCu !== d.gon) { u.gonCu = d.gon; u.e.classList.toggle('gon', !!d.gon) } if (u.e.style.display === 'none') u.e.style.display = u.v.style.display = '';
        u.e.style.transform = M; u.v.setAttribute('d', `M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${C[0].toFixed(1)} ${C[1].toFixed(1)}`); u.r = [C[0], C[1], d.gon, A]; u.q = P } };
    const xepDinh = chieu => { const now = performance.now(), chung = typeof chieu === 'function'; cu = chieu; if (!BO || BO.chung !== chung) { BO = taoBo(chung); BO.chung = chung }
      if (!T[0].ds[0].w || chuaDo) { chuaDo = false; doGoc() } const w = khung.clientWidth, h = khung.clientHeight;
      for (const bo of BO) { const c = chung ? chieu : chieu[bo.i]; if (!c) continue;
        if (!bo.F) bo.F = khungBo(bo, c, now);
        else if (!bo.F.khoa) { const F = bo.F;   // tầng vừa mở, khách chưa chạm vào sa bàn: camera còn tự bay tới thì xếp theo góc nhìn mới cho chữ nằm ngang. Khách chạm vào (rê, phóng, xoay) là khoá: từ đó nhãn nằm yên trên mặt bằng, lần sau mở lại tầng này vẫn ở chỗ cũ
          if (chamLuc > F.luc) { F.khoa = true; NHO.set(bo.ma, { ex: F.ex, ey: F.ey }) }
          else { const n = khungNhin(c, bo.S); if (n && Math.abs(n.ex[0] * F.ex[1] - n.ex[1] * F.ex[0]) > .05) { F.ex = n.ex; F.ey = n.ey; bo.L = [0, 0]; bo.k = 0 } } }
        veBo(bo, c, w, h) }
      veToi() };

    const api = {
      // nhom: mảng căn của một tầng, hoặc mảng nhiều tòa [[…], […]]
      dat(k, nhom, nen) { if (k === khoa) return; const truoc = new Map(T.flatMap(t => t.ds.map(u => [u.ma, u]))); khoa = k; tat = false; daXep = false; clearTimeout(hen); hen = 0; lop.querySelectorAll('.nn').forEach(e => e.remove()); svg.textContent = ''; T = []; toi = null; NEN = nen || null; lop.classList.remove('nn-co'); if (!nhom || !nhom.length) return; if (!Array.isArray(nhom[0])) nhom = [nhom];
        for (const ds0 of nhom) { const ds = ds0.filter(u => u.p && u.p.length > 2); if (!ds.length) continue; const S = san(ds, nen && ((x, y) => nen.some(p => trong(p, x, y)))); for (const u of ds) { const q = truoc.get(u.ma), i = q && q.o && !q.o.gon ? q.neo.indexOf(q.o.N) : -1; if (i >= 0 && u.neo[i] && Math.hypot(u.neo[i].p[0] - q.o.N.p[0], u.neo[i].p[1] - q.o.N.p[1]) < 1e-6) u.o = { ...q.o, N: u.neo[i] }; /* chọn, lọc căn: vẫn tầng đó thì giữ chỗ nhãn */ u.e = dung(u); u.v = document.createElementNS(NS, 'path'); u.v.setAttribute('class', `nn-v ${u.tt || ''}${u.on ? ' on' : ''}${u.mo ? ' mo' : ''}`); svg.append(u.v); lop.append(u.e); if (dinh) u.e.classList.add('nn-d') } const goc = ds.slice(); ds.sort((a, b) => (b.uu || 0) - (a.uu || 0)); T.push({ ds, S, goc }) }
        if (dinh && !chiToi) { chuKy = T.map(t => t.goc.length + ':' + t.S.b.map(v => v.toFixed(1)) + ':' + t.goc.map(u => u.p[0][0].toFixed(1) + ',' + u.p[0][1].toFixed(1) + ',' + u.p.length).join(';')).join('|'); BO = null; doGoc() } else for (const t of T) t.ds.forEach(do2); toi = lopToi(svg); veToi() },
      chon(ma) { tat = false; for (const t of T) for (const u of t.ds) { const o = u.ma === ma; u.e.classList.toggle('on', o); u.v.classList.toggle('on', o) } veToi() },
      doLai() { if (dinh) { chuaDo = true; return } for (const t of T) t.ds.forEach(do2) },
      // gọi sau mỗi lần vẽ. Đang xoay, phóng: nhãn đi theo căn, giữ nguyên chỗ đã xếp (không nhảy). Dừng tay 0,28 giây mới xếp lại, nhãn nào phải đổi chỗ thì trượt sang (anh Hiếu báo giật 30/12/2026)
      xep(chieu) { if (!T.length || !khung.clientWidth) return; cu = chieu; if (chiToi) return veToi(); if (dinh) return xepDinh(chieu); const S = T[0].S, c0 = typeof chieu === 'function' ? chieu : chieu[0], P = [[S.b[0], S.b[1]], [S.b[2], S.b[1]], [S.b[0], S.b[3]]].map(c0), t = performance.now();
        const di = moc0 ? Math.max(...P.map((p, i) => p && moc0[i] ? Math.hypot(p[0] - moc0[i][0], p[1] - moc0[i][1]) : !p !== !moc0[i] ? 99 : 0)) : 99, dong = di > .05; moc0 = P; if (di > 3 || tay.size) duoi = false;
        if (!daXep || chuaDo) return xepLai(); if (!dong) { if (!hen && t - xepT > 600) xepLai(); return }
        const k = tiLe() || kCo, w = khung.clientWidth, h = khung.clientHeight; T.forEach((g, i) => { const c = typeof chieu === 'function' ? chieu : chieu[i]; for (const u of g.ds) { u.tl = k / kCo; u.r = u.o && u.neo.includes(u.o.N) ? choCu(u, g.S, c, k, w, h) : null; ve1(u, t) } }); veToi(); if (di < 1.5 && !duoi && !tay.size) { duoi = true; return xepLai() } /* đã thả tay, cảnh chỉ còn trôi nhẹ: xếp luôn, không chờ trôi hết */ henXep() },
      tai(x, y) { if (dinh) { for (const t of T) for (const u of t.ds) if (u.q && trong(u.q, x, y)) return u.ma; return null } for (const t of T) for (const u of t.ds) if (u.r && Math.abs(x - u.r[0]) < (u.r[2] ? u.w2 : u.w) / 2 + 4 && Math.abs(y - u.r[1]) < (u.r[2] ? u.h2 : u.h) / 2 + 4) return u.ma; return null },   // mã căn của nhãn tại điểm bấm
      get thieu() { return T.flatMap(t => t.ds.filter(u => !u.r).map(u => u.ten)) }
    };
    return api;
  }

  // ---------- mặt bằng 2D ----------
  const diem = s => { if (s.points) return [...s.points].map(p => [p.x, p.y]); const L = s.getTotalLength(), n = 72, a = []; for (let i = 0; i < n; i++) { const p = s.getPointAtLength(L * i / n); a.push([p.x, p.y]) } return a };
  // ảnh bản vẽ thu nhỏ: chỗ có nét vẽ (hoặc không trong suốt) là thuộc mặt bằng
  const KHO = {}, docAnh = u => KHO[u] ||= new Promise((ok, no) => { const i = new Image; i.onload = () => { try { const w = Math.min(360, i.naturalWidth), h = Math.max(1, Math.round(w * i.naturalHeight / i.naturalWidth)), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let tr = 0; for (let k = 3; k < d.length; k += 4) if (d[k] < 40) tr++; const suot = tr > w * h * .03, o = new Uint8Array(w * h); for (let k = 0; k < o.length; k++) o[k] = d[k * 4 + 3] > 60 && (suot || Math.min(d[k * 4], d[k * 4 + 1], d[k * 4 + 2]) < 225) ? 1 : 0; KHO[u].o = (a, b) => { const p = a * w | 0, q = b * h | 0; return a >= 0 && b >= 0 && p < w && q < h && o[q * w + p] === 1 }; ok() } catch (e) { no(e) } }; i.onerror = no; i.src = u });
  function phang(goc) {
    const svg = goc.querySelector('svg[viewBox]') || (goc.matches('svg[viewBox]') ? goc : null); if (!svg) return; const nha = svg.parentElement, vb = svg.viewBox.baseVal; if (!vb.width) return;
    const hinh = [...svg.querySelectorAll('polygon,path')].filter(s => !s.closest('.nn-vach') && (s.dataset.m || s.dataset.ma || s.dataset.u || s.dataset.c || s.dataset.i || s.closest('[data-ma],[data-u]'))); if (!hinh.length) return;
    const lb = [...nha.querySelectorAll(':scope > .lb,:scope > .pl')], chu = [...svg.querySelectorAll('text')], img = nha.querySelector(':scope > img');
    const cu = nha.__nn; if (cu) { cu.forEach(e => e.remove()) } nha.__nn = null;
    const khoi = img ? nha : svg; khoi.style.margin = khoi.style.width = khoi.style.maxWidth = khoi.style.minWidth = ''; khoi.style.boxSizing = 'border-box';
    const W0 = khoi.getBoundingClientRect().width, ch = khoi.parentElement, cs = getComputedStyle(ch), trai = khoi.getBoundingClientRect().left - ch.getBoundingClientRect().left - ch.clientLeft + ch.scrollLeft - parseFloat(cs.paddingLeft), giua = Math.max(0, trai);
    const dat = (t, r, b, l) => { khoi.style.maxWidth = 'none'; khoi.style.minWidth = '0'; khoi.style.width = W0 - l - r + 'px'; khoi.style.margin = `${t}px ${giua + r}px ${b}px ${giua + l}px` }; nha.classList.add('nn-phang');
    let le = [40, 40, 40, 40], ds = null, vach = null;
    const tinhLai = () => {
      dat(...le); const R = svg.getBoundingClientRect(), N = nha.getBoundingClientRect(); if (!R.width) return null;
      const m = svg.getScreenCTM(), T = (x, y) => [m.a * x + m.c * y + m.e - R.left, m.b * x + m.d * y + m.f - R.top];
      return { p: hinh.map(s => diem(s).map(q => T(...q))), W: R.width, H: R.height, dx: R.left - N.left - nha.clientLeft, dy: R.top - N.top - nha.clientTop, T } };
    let g = tinhLai(); if (!g) return;
    const nd = hinh.map((s, i) => { if (lb.length === hinh.length) { const e = lb[i], b = e.querySelector('b') || e.firstChild, ten = b.textContent.trim(); return { ten, phu: [...e.childNodes].filter(n => n !== b).map(n => n.textContent.trim()).filter(Boolean).join(' '), cls: e.className } }
      const c = [], nh = s.closest('g[data-ma],g[data-u]'), ds = nh ? [...nh.querySelectorAll('text')] : chu; for (const t of ds) { const [x, y] = g.T(+t.getAttribute('x'), +t.getAttribute('y')); if (nh || trong(g.p[i], x, y)) { c.push(t); t.classList.add('nn-goc') } } const tx = c.flatMap(t => { const sp = [...t.querySelectorAll('tspan')]; return sp.length ? [[...t.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(''), ...sp.map(n => n.textContent)] : [t.textContent] }).map(t => t.trim()).filter(Boolean); return { ten: tx[0] || '', phu: tx.slice(1).join(' '), cls: '' } });
    lb.forEach(e => e.classList.add('nn-goc'));
    const hh = s => (s.getAttribute('class') || '') + ' ' + (s.closest('g')?.getAttribute('class') || '');
    vach = document.createElementNS(NS, 'svg'); vach.setAttribute('class', 'nn-vach'); vach.setAttribute('aria-hidden', 'true');
    ds = hinh.map((s, i) => { const k = (nd[i].cls + ' ' + hh(s)).split(/\s+/), u = { i, ten: nd[i].ten, phu: nd[i].phu, tt: ['con', 'check', 'ban'].find(x => k.includes(x)) || (k.includes('ck') || k.includes('chk') ? 'check' : k.includes('het') ? 'ban' : k.includes('pl') && !k.includes('ax') ? 'con' : ''), on: k.includes('on') || k.includes('chon') || k.includes('hit'), mo: k.includes('mo') || k.includes('dim') || k.includes('off'), s0: s }; u.uu = u.on ? 5 : u.tt === 'con' ? 4 : u.tt === 'check' ? 3 : 1; return u }).filter(u => u.ten);
    if (!ds.length) return;
    for (const u of ds) { u.e = dung(u); u.v = document.createElementNS(NS, 'path'); u.v.setAttribute('class', `nn-v ${u.tt}${u.on ? ' on' : ''}${u.mo ? ' mo' : ''}`); u.e.onclick = () => u.s0.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); vach.append(u.v); nha.append(u.e) } nha.append(vach); nha.__nn = [vach, ...ds.map(u => u.e)];
    ds.forEach(do2); ds.sort((a, b) => b.uu - a.uu);
    const ve = svg.querySelector('image'), nguon = img ? img.currentSrc || img.src : ve && new URL(ve.getAttribute('href'), document.baseURI).href;
    if (nguon && !KHO[nguon]?.o) docAnh(nguon).then(() => { if (nha.__nn && nha.__nn[0] === vach) phang(goc) }).catch(() => {});
    const M = 130; for (let lan = 0; lan < 5; lan++) { // chừa lề vừa đủ cho nhãn, đo lại tới khi khớp
      if (lan) g = tinhLai(); ds.forEach(u => u.p = g.p[u.i]); const R0 = svg.getBoundingClientRect(), A = nguon && KHO[nguon]?.o && (img || ve).getBoundingClientRect(), S = san(ds, A && ((x, y) => KHO[nguon].o((x + R0.left - A.left) / A.width, (y + R0.top - A.top) / A.height))), vat = chu.filter(t => !t.classList.contains('nn-goc')).map(t => t.getBoundingClientRect()).filter(q => q.width).map(q => [q.left - R0.left + M - 2, q.top - R0.top + M - 1, q.right - R0.left + M + 2, q.bottom - R0.top + M + 1]);
      xepNhan(ds, S, p => [p[0] + M, p[1] + M], { vat, w: g.W + 2 * M, h: g.H + 2 * M, xa: 16 });
      const z = [0, 0, 0, 0]; for (const u of ds) if (u.r) { const W = (u.r[2] ? u.w2 : u.w) / 2 + 3, H = (u.r[2] ? u.h2 : u.h) / 2 + 3; z[0] = Math.max(z[0], M - (u.r[1] - H)); z[1] = Math.max(z[1], u.r[0] + W - M - g.W); z[2] = Math.max(z[2], u.r[1] + H - M - g.H); z[3] = Math.max(z[3], M - (u.r[0] - W)) }
      const m = z.map(v => Math.ceil(v)); if (lan === 4 || m.every((v, i) => v <= le[i] + 2 && le[i] - v < 14)) break; le = lan < 3 ? m : m.map((v, i) => Math.max(v, le[i])) }
    vach.style.cssText = `left:${g.dx}px;top:${g.dy}px;width:1px;height:1px`; for (const u of ds) { dat1(u, M, M); u.e.style.left = g.dx + 'px'; u.e.style.top = g.dy + 'px' }
    { const C = ds.filter(u => u.on); nha.classList.toggle('nn-co', C.length === 1); if (C.length === 1) lopToi(vach)(g.p.filter((_, i) => i !== C[0].i), [C[0].p]) }
    nha.dataset.nnThieu = ds.filter(u => !u.r).map(u => u.ten).join(',');
  }
  function canh(sel) {
    const rong = e => e.getBoundingClientRect().width, rs = new Map(), lam = e => { if (!rong(e) || e.__nnBan) return; e.__nnBan = true; try { phang(e) } catch (x) { console.warn('nhan-ngoai', x) } rs.set(e, rong(e)); requestAnimationFrame(() => { e.__nnBan = false }) };
    const xet = e => { if (e.__nnCo) return; e.__nnCo = true; let h = 0; const hen = () => { if (e.__nnBan) return; clearTimeout(h); h = setTimeout(() => lam(e), 30) };
      new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && !n.matches('.nn,.nn-vach,.nn-vach *')))) hen() }).observe(e, { childList: true, subtree: true });
      new MutationObserver(ms => { if (ms.some(m => m.target.matches('polygon,path') && !m.target.closest('.nn-vach'))) hen() }).observe(e, { attributes: true, subtree: true, attributeFilter: ['class'] });
      const c = e.tagName === 'svg' ? e.parentElement : e; let w0 = rong(c); new ResizeObserver(() => { if (Math.abs(w0 - rong(c)) > 2) { w0 = rong(c); hen() } }).observe(c); lam(e) };
    const quet = () => document.querySelectorAll(sel).forEach(xet); quet(); new MutationObserver(quet).observe(document.body, { childList: true, subtree: true }); document.fonts?.ready.then(() => document.querySelectorAll(sel).forEach(lam));
  }
  window.NhanNgoai = { tao, phang, canh, coDinh };
  const sel = document.currentScript && document.currentScript.dataset.phang; if (sel) { if (document.body && document.readyState !== 'loading') canh(sel); else document.addEventListener('DOMContentLoaded', () => canh(sel)) }
})();
