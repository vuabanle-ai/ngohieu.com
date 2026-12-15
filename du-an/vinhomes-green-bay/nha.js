// Dựng nhà thấp tầng Vinhomes Green Bay theo mẫu: mặt tiền dựng theo phối cảnh, kích thước theo mặt bằng mẫu nhà.
// l.m = [x, y, rộng, sâu, lật, hở bên vách chung, hở bên ngoài, mái (0 bằng · 1 dốc bốn phía · 2 nửa mái, nóc ở vách chung)]; l.r = cạnh lô có hàng rào.
// Hệ trục riêng từng nhà: x từ vách chung (0) ra phía ngoài (W), z = 0 tại mặt tiền, âm về sau. Đơn vị mét.
import * as THREE from 'three';
const T1 = .55, T2 = 4.05, T3 = 7.3, TM = 10.6; // cốt sàn 1, 2, 3 và chân mái
const KEM = '#eee4cd', NAU = '#bba78d', TRANG = '#fbf8f0', KHUNG = '#3d4147', KINH = '#6f8796';
const c3 = h => new THREE.Color(h);

/* ---------- bản vẽ mặt đứng (canvas) ---------- */
// mỗi mặt: [rộng, hàm vẽ]; toạ độ mét, y tính từ đất lên
const kinh = (g, x, y, w, h, cot = 2, ngang = .72) => { const k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, '#556b79'); k.addColorStop(1, '#93a9b4'); g.fillStyle = KHUNG; g.fillRect(x, y, w, h); g.fillStyle = k; const d = .07, o = w / cot; for (let i = 0; i < cot; i++) { for (const [a, b] of ngang ? [[0, ngang], [ngang, 1]] : [[0, 1]]) g.fillRect(x + i * o + d, y + a * h + d, o - d * 2, (b - a) * h - d * 2) }
  g.fillStyle = 'rgba(255,250,235,.34)'; g.fillRect(x + d, y + d, w * .17, h * (ngang || 1) - d * 2); g.fillRect(x + w * .83 - d, y + d, w * .17, h * (ngang || 1) - d * 2) };
const vien = (g, x, y, w, h, r = .16) => { g.fillStyle = 'rgba(70,55,35,.22)'; g.fillRect(x - r, y - r - .05, w + r * 2 + .06, h + r * 2 + .02); g.fillStyle = TRANG; g.fillRect(x - r, y - r, w + r * 2, h + r * 2); g.fillRect(x - r - .08, y + h + r - .02, w + r * 2 + .16, .13) };
const cs = (g, x, y, w, h, cot, ng) => { vien(g, x, y, w, h); kinh(g, x, y, w, h, cot, ng) };
const vom = (g, x, y, w, h, cua) => { const r = w / 2, v = (d, m) => { g.fillStyle = m; g.beginPath(); g.moveTo(x - d, y); g.lineTo(x - d, y + h - r); g.arc(x + r, y + h - r, r + d, Math.PI, 0, true); g.lineTo(x + w + d, y); g.fill() }; v(.2, TRANG); v(0, KHUNG); g.save(); g.beginPath(); g.moveTo(x + .07, y + .05); g.lineTo(x + .07, y + h - r); g.arc(x + r, y + h - r, r - .07, Math.PI, 0, true); g.lineTo(x + w - .07, y + .05); g.clip(); g.fillStyle = '#7d93a0'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,250,235,.3)'; g.fillRect(x, y, w * .25, h); g.fillRect(x + w * .75, y, w * .25, h); g.restore(); g.fillStyle = KHUNG; g.fillRect(x + r - .035, y, .07, h); g.fillRect(x, y + h - r - .04, w, .08); if (cua) { g.fillStyle = 'rgba(60,45,30,.55)'; g.fillRect(x + .07, y + .05, w - .14, .55) } };
const gara = (g, x, y, w, h) => { vien(g, x, y, w, h); g.fillStyle = '#e4e3de'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(90,90,90,.3)'; for (let i = .28; i < h; i += .28) g.fillRect(x, y + i, w, .035) };
const shop = (g, x, y, w, h) => { vien(g, x, y, w, h); g.fillStyle = KHUNG; g.fillRect(x, y, w, h); const k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, '#8b7a5c'); k.addColorStop(1, '#e8cf9a'); g.fillStyle = k; for (let i = 0; i < 3; i++) g.fillRect(x + i * w / 3 + .06, y + .06, w / 3 - .12, h * .76 - .1); g.fillRect(x + .06, y + h * .78, w - .12, h * .22 - .08) };
const nen = (g, W, kem = KEM, nau = NAU) => { g.fillStyle = kem; g.fillRect(0, 0, W, TM); g.fillStyle = nau; g.fillRect(0, 0, W, T2 - .2); g.fillStyle = 'rgba(70,50,30,.16)'; for (let y = .95; y < T2 - .4; y += .46) g.fillRect(0, y, W, .03); g.fillStyle = '#8f8676'; g.fillRect(0, 0, W, T1 - .1); g.fillStyle = TRANG; g.fillRect(0, T2 - .28, W, .34); g.fillStyle = 'rgba(70,50,30,.2)'; g.fillRect(0, T2 - .33, W, .05); g.fillRect(0, TM - .12, W, .12) };
const hai = (f) => { f(T2 + .12); f(T3 + .12) }; // lặp cho tầng 2, 3
const MAT = {
  sl2: [5.12, g => { nen(g, 5.12); cs(g, .6, T1 + .55, 2.3, 2.2, 2); vom(g, 3.55, T1, 1.1, 2.85, 1); hai(y => { cs(g, .7, y, 2.1, 2.5, 2); cs(g, 3.65, y + .7, .8, 1.75, 1, .5) }) }],
  sl1: [7.42, g => { nen(g, 7.42); cs(g, .6, T1 + .2, 2.7, 2.65, 3); vom(g, 4.95, T1, 1.35, 2.85, 1); hai(y => cs(g, .65, y, 2.6, 2.5, 3)); cs(g, 5.1, T2 + .85, 1.1, 1.7, 2, .5); cs(g, 4.75, T3 + .12, 1.7, 2.4, 2) }],
  bt3: [8.6, g => { nen(g, 8.6); cs(g, .7, T1, 3.6, 2.75, 4); vom(g, 5.75, T1, 1.5, 2.9, 1); cs(g, 1, T2 + .12, 2.5, 2.5, 3); cs(g, 5.6, T2 + .12, 1.8, 2.5, 2); cs(g, .9, T3 + .12, 2.8, 2.45, 3); cs(g, 5.7, T3 + .12, 1.6, 2.45, 2) }],
  btP: [5.5, g => { nen(g, 5.5); gara(g, .9, T1 - .25, 3.7, 2.75); for (const x of [.65, 3.1]) { cs(g, x, T2 + .12, 1.75, 2.45, 2); vom(g, x, T3 + .12, 1.75, 2.75) } }],
  btT: [6, g => { nen(g, 6); cs(g, 1, T1, 4, 2.7, 4); cs(g, 1, T2 + .6, 4, 1.95, 4, .68); cs(g, .7, T3 + .12, 1.5, 2.4, 2); cs(g, 3.6, T3 + .12, 1.5, 2.4, 2) }],
  btG: [2.2, g => { nen(g, 2.2); g.fillStyle = TRANG; vom(g, .5, T1, 1.2, 2.8, 1); vien(g, .45, T2 + .5, 1.3, 5.2); kinh(g, .45, T2 + .5, 1.3, 5.2, 2, 0); g.fillStyle = KHUNG; for (let y = T2 + 1.3; y < T2 + 5.5; y += .85) g.fillRect(.45, y, 1.3, .07) }],
  lk: [5.27, g => { nen(g, 5.27, '#e6dccb', '#ab9787'); gara(g, .55, T1 - .25, 2.65, 2.6); vom(g, 3.8, T1, 1.05, 2.85, 1); hai(y => { cs(g, .6, y, 2.55, 2.5, 3); cs(g, 3.95, y + .6, .75, 1.85, 1, .5) }) }],
  sh: [5.27, g => { nen(g, 5.27, '#ebe6cd', '#c4ae91'); shop(g, .45, T1 - .1, 2.85, 2.9); vom(g, 3.8, T1, 1.05, 2.85, 1); hai(y => { cs(g, .7, y, 2.4, 2.5, 2); cs(g, 3.95, y + .6, .75, 1.85, 1, .5) }) }],
  hong: [14, g => { nen(g, 14); for (const x of [1.3, 10.9]) { cs(g, x, T1 + .55, 1.2, 2.1, 2); hai(y => cs(g, x, y + .55, 1.2, 1.95, 2)) } vien(g, 6, T1 + 1.2, 1.5, 7.6); kinh(g, 6, T1 + 1.2, 1.5, 7.6, 2, 0); g.fillStyle = KHUNG; for (let y = T1 + 2.1; y < 9.3; y += .95) g.fillRect(6, y, 1.5, .07); cs(g, 8.8, T1 + .55, .7, 2.1, 1); hai(y => { cs(g, 3.8, y + .9, .7, 1.4, 1); cs(g, 9, y + .9, .7, 1.4, 1) }) }],
  sau: [5.2, g => { nen(g, 5.2); cs(g, .6, T1 + .4, 2.2, 2.2, 2); g.fillStyle = '#6d5a47'; g.fillRect(3.6, T1, .95, 2.4); hai(y => { cs(g, .7, y + .3, 2, 2.15, 2); cs(g, 3.75, y + 1, .7, 1.2, 1, 0) }) }]
};
function banVe(nhe) { const S = nhe ? 26 : 46, RW = nhe ? 1024 : 2048, P = 4, o = {}; let x = 0, y = 0, hh = Math.ceil(TM * S) + P * 2; for (const k in MAT) { const w = Math.ceil(MAT[k][0] * S); if (x + w + P * 2 > RW) { x = 0; y += hh } o[k] = [x + P, y + P, w]; x += w + P * 2 }
  const c = document.createElement('canvas'); c.width = RW; c.height = y + hh; const g = c.getContext('2d'); g.fillStyle = KEM; g.fillRect(0, 0, c.width, c.height);
  for (const k in MAT) { const [a, b, w] = o[k]; g.save(); g.beginPath(); g.rect(a - P, b - P, w + P * 2, hh); g.clip(); g.translate(a, b + TM * S); g.scale(w / MAT[k][0], -S); MAT[k][1](g); g.restore() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { t, uv: (k, x, y) => { const [a, b, w] = o[k]; return [(a + x / MAT[k][0] * w) / c.width, 1 - (b + (TM - y) * S) / c.height] } } }
const lap = (f, w = 128, h = 128) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t };

/* ---------- dựng ---------- */
export function dungNha(Khoi, LO, nhe, mauMai) {
  const A = banVe(nhe), W0 = c3('#ffffff'), tr = c3(TRANG), kt = { tuong: new Khoi, tron: new Khoi, sat: new Khoi, con: new Khoi };
  LO.forEach((l, id) => {
    const [cx, cy, W, D, lat, hoL, hoR, mai] = l.m, f = l.f, s = lat ? 1 : -1, r = [-f[1] * s, f[0] * s], loai = l.l.slice(0, 2), than = mauMai(l) || c3('#4b4e55');
    const P = (x, y, z) => { const a = x - W / 2, b = D / 2 + z; return [cx + r[0] * a + f[0] * b, y, cy + r[1] * a + f[1] * b] };
    const tg = (k, a, b, c, m, u = []) => lat ? kt[k].tri(a, c, b, m, id, u[0], u[2], u[1]) : kt[k].tri(a, b, c, m, id, ...u);
    const tu = (k, a, b, c, d, m, u = []) => { tg(k, a, b, c, m, [u[0], u[1], u[2]]); tg(k, a, c, d, m, [u[0], u[2], u[3]]) }; // a,b,c,d ngược kim đồng hồ nhìn từ ngoài
    // tường dán mặt đứng: đi từ (xa,za) sang (xb,zb), bên trái sang bên phải khi nhìn từ ngoài
    const tuong = (xa, za, xb, zb, y0, y1, k, u0 = 0, u1 = MAT[k][0]) => tu('tuong', P(xa, y0, za), P(xb, y0, zb), P(xb, y1, zb), P(xa, y1, za), W0, [A.uv(k, u0, y0), A.uv(k, u1, y0), A.uv(k, u1, Math.min(y1, TM)), A.uv(k, u0, Math.min(y1, TM))]);
    const hop = (x0, x1, y0, y1, z0, z1, m = tr, k = 'tron') => { const p = (a, b, c) => P(a ? x1 : x0, b ? y1 : y0, c ? z1 : z0); tu(k, p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1), m); tu(k, p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0), m); tu(k, p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), m); tu(k, p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0), m); tu(k, p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0), m) };
    const rao = (k, xa, za, xb, zb, y0, y1) => { const n = Math.hypot(xb - xa, zb - za); tu(k, P(xa, y0, za), P(xb, y0, zb), P(xb, y1, zb), P(xa, y1, za), W0, [[0, 0], [n, 0], [n, 1], [0, 1]]) };
    const bc = (x0, x1, y, z = 0, d = .6) => { hop(x0, x1, y - .16, y, z, z + d); rao('sat', x0, z + d - .04, x1, z + d - .04, y, y + .95); rao('sat', x0 + .04, z, x0 + .04, z + d, y, y + .95); rao('sat', x1 - .04, z + d, x1 - .04, z, y, y + .95) };
    const lc = (xa, za, xb, zb, y) => { rao('con', xa, za, xb, zb, y, y + .9); const e = .09; hop(Math.min(xa, xb) - e, Math.max(xa, xb) + e, y + .86, y + .98, Math.min(za, zb) - e, Math.max(za, zb) + e) };
    const cot = (x, z, y0, y1, a = .19) => { hop(x - a, x + a, y0, y1, z - a, z + a); hop(x - a - .07, x + a + .07, y1 - .2, y1, z - a - .07, z + a + .07) };
    const bac = (x0, x1, z) => { hop(x0, x1, 0, T1 - .05, z, z + .5, c3('#d8d2c6')); hop(x0, x1, 0, T1 * .55, z + .5, z + .95, c3('#d8d2c6')) };
    const go = (x0, x1, z0, z1, y, vl = .45, trai = 1, phai = 1) => hop(x0 - (trai ? vl : 0), x1 + (phai ? vl : 0), y - .12, y + .26, z0 - vl, z1 + vl); // gờ mái
    const tam = (a, b, c, m) => tg('tron', a, b, c, m);
    const doc4 = (x0, x1, z0, z1, y, vl = .42) => { x0 -= vl; x1 += vl; z0 -= vl; z1 += vl; const w = x1 - x0, d = z1 - z0, k = Math.min(w, d) / 2, h = y + k * .5, a = P(x0, y, z1), b = P(x1, y, z1), c = P(x1, y, z0), e = P(x0, y, z0), p = w < d ? P((x0 + x1) / 2, h, z1 - k) : P(x1 - k, h, (z0 + z1) / 2), q = w < d ? P((x0 + x1) / 2, h, z0 + k) : P(x0 + k, h, (z0 + z1) / 2);
      if (w < d) { tam(a, b, p, than); tu('tron', b, c, q, p, than); tam(c, e, q, than); tu('tron', e, a, p, q, than) } else { tu('tron', a, b, p, q, than); tam(b, c, p, than); tu('tron', c, e, q, p, than); tam(e, a, q, than) } };
    const doc2 = (x1, z0, z1, y, vl = .42, vx = vl) => { x1 += vx; z0 -= vl; z1 += vl; const k = Math.min(x1, (z1 - z0) / 2 - .2), h = y + k * .5, a = P(0, y, z1), b = P(x1, y, z1), c = P(x1, y, z0), e = P(0, y, z0), p = P(0, h, z1 - k), q = P(0, h, z0 + k); tam(a, b, p, than); tu('tron', b, c, q, p, than); tam(c, e, q, than); tam(a, p, e, than); tam(e, p, q, than) };
    const san = (x0, x1, z0, z1, y, m = c3('#cfc6b6')) => tu('tron', P(x0, y, z1), P(x1, y, z1), P(x1, y, z0), P(x0, y, z0), m);
    const tran = (x0, x1, z0, z1, y) => tu('tron', P(x0, y, z0), P(x1, y, z0), P(x1, y, z1), P(x0, y, z1), tr);
    const quanh = (x0, x1, z0, z1, hL, hR, y0 = 0, y1 = TM) => { tuong(x1, z1, x1, z0, y0, y1, hR ? 'hong' : 'hong', hR ? 0 : .1, hR ? 14 : 1); tuong(x0, z0, x0, z1, y0, y1, 'hong', hL ? 0 : .1, hL ? 14 : 1); const n = Math.max(1, Math.round((x1 - x0) / 5.4)), o = (x1 - x0) / n; for (let i = 0; i < n; i++) tuong(x1 - i * o, z0, x1 - (i + 1) * o, z0, y0, y1, 'sau') };
    // khoảng lùi trên mặt tiền: tường lùi vào d, hai má, sàn, trần
    const lui = (x0, x1, y0, y1, d, k, u0, u1, mo = [0, 0]) => { tuong(x0, -d, x1, -d, y0, y1, k, u0, u1); if (!mo[0]) tuong(x0, 0, x0, -d, y0, y1, 'hong', .1, 1); if (!mo[1]) tuong(x1, -d, x1, 0, y0, y1, 'hong', .1, 1); san(x0, x1, -d, 0, y0 + .02); tran(x0, x1, -d, 0, y1 - .01) };

    if (loai === 'SL' && !/^SL01/.test(l.l)) { // song lập 02, 03, 05: cửa vòm phía ngoài, cửa sổ ban công giữa cặp nhà
      const k = W / 5.12; quanh(0, W, -D, 0, hoL, hoR); tuong(0, 0, W, 0, 0, TM, 'sl2'); for (const y of [T2 + .1, T3 + .1]) bc(.45 * k, 3.05 * k, y); cot(3.22 * k, .75, 0, T2 - .25, .16); cot(5 * k - .12, .75, 0, T2 - .25, .16); hop(3.05 * k, W, T2 - .42, T2 - .1, 0, .98); bac(3.35 * k, 4.9 * k, 0);
      go(0, W, -D, 0, TM, .45, hoL, 1); mai === 1 ? doc4(0, W, -D, 0, TM + .26) : doc2(W, -D, 0, TM + .26)
    } else if (loai === 'SL') { // song lập 01: sảnh góc ngoài, ban công góc tầng 3
      const k = W / 7.42, X = 4.1 * k, d = 2.1; tuong(W, -d, W, -D, 0, TM, 'hong', 2.2, 14); tuong(W, 0, W, -d, T2 - .28, T3, 'hong', 0, 2.2); quanh(0, W, -D, 0, hoL, hoR, 0, .02); tuong(0, -D, 0, 0, 0, TM, 'hong', hoL ? 0 : .1, hoL ? 14 : 1); for (let i = 0; i < 1; i++) tuong(W, -D, 0, -D, 0, TM, 'sau');
      tuong(0, 0, X, 0, 0, TM, 'sl1', 0, 4.1); tuong(X, 0, W, 0, T2 - .28, T3, 'sl1', 4.1, 7.42); lui(X, W, 0, T2 - .28, d, 'sl1', 4.1, 7.42, [0, 1]); hop(X, W, 0, T1 - .02, -d, 0, c3('#d8d2c6')); lui(X, W, T3, TM, d, 'sl1', 4.1, 7.42, [0, 1]);
      cot(X + .25, -.2, T1, T2 - .28); cot(W - .2, -.2, T1, T2 - .28); cot(W - .2, -.2, T3, TM, .16); lc(X + .05, -.1, W - .1, -.1, T3); lc(W - .1, -.1, W - .1, -d, T3); bac(X + .5, W - .4, 0); for (const y of [T2 + .1, T3 + .1]) bc(.35 * k, 3.55 * k, y);
      go(0, W, -D, 0, TM, .45, hoL, 1); mai === 1 ? doc4(0, W, -D, 0, TM + .26) : doc2(W, -D, 0, TM + .26)
    } else if (loai === 'LK' || loai === 'SH') { // dãy liền kề, shophouse: cửa vòm cạnh gara hoặc mặt kính cửa hàng
      const k = W / 5.27, sh = loai === 'SH', t = sh ? 'sh' : 'lk'; quanh(0, W, -D, 0, hoL, hoR);
      if (mai) { tuong(0, 0, W, 0, 0, TM, t); for (const y of [T2 + .1, T3 + .1]) bc(.4 * k, 3.3 * k, y); go(0, W, -D, 0, TM, .45, hoL, hoR); mai === 1 ? doc4(0, W, -D, 0, TM + .26, hoL || hoR ? .42 : 0) : doc2(W, -D, 0, TM + .26, .42, hoR ? .42 : 0) }
      else { tuong(0, 0, W, 0, 0, T3, t); lui(0, W, T3, TM, 1.5, t, 0, 5.27); bc(.4 * k, 3.3 * k, T2 + .1); lc(.1, -.1, W - .1, -.1, T3); go(0, W, -D, -1.5, TM, .3, hoL, hoR); san(0, W, -D, -1.5, TM + .27, than.clone().lerp(W0, .35)); lc(.1, -1.4, W - .1, -1.4, TM + .26) }
      cot(3.52 * k, .22, 0, T2 - .25, .13); cot(5.13 * k, .22, 0, T2 - .25, .13); hop(3.3 * k, W, T2 - .36, T2 - .08, 0, .42); if (sh) hop(0, W, 0, T1 * .45, 0, 1.1, c3('#d8d2c6')); else bac(3.6 * k, 5.05 * k, 0)
    } else if (/^BT0[36]$/.test(l.l)) { // đơn lập 03: hiên và sảnh dọc mặt tiền, hiên cột tầng 3, lồng thang bên hông
      const B = W - .6, k = B / 8.6, d = 2.2; tuong(B, -d, B, -D, 0, TM, 'hong', 2, 14); tuong(0, -D, 0, -d, 0, TM, 'hong', 0, 12); for (let i = 0; i < 2; i++) tuong(B - i * B / 2, -D, B - (i + 1) * B / 2, -D, 0, TM, 'sau');
      tuong(0, 0, B, 0, T2 - .28, T3, 'bt3'); tuong(B, 0, B, -d, T2 - .28, T3, 'hong', 0, 2); tuong(0, -d, 0, 0, T2 - .28, T3, 'hong', 12, 14); lui(0, B, 0, T2 - .28, d, 'bt3', 0, 8.6, [1, 1]); hop(0, B, 0, T1 - .02, -d, 0, c3('#d8d2c6')); lui(0, B, T3, TM, d, 'bt3', 0, 8.6, [1, 1]);
      for (const x of [.22, 4.9 * k, B - .22]) { cot(x, -.22, T1, T2 - .28, .2); cot(x, -.22, T3, TM, .17) } lc(.1, -.1, B - .1, -.1, T3); lc(.1, -d, .1, -.1, T3); lc(B - .1, -.1, B - .1, -d, T3); bc(.7 * k, 3.9 * k, T2 + .1); bc(5.3 * k, 7.75 * k, T2 + .1); bac(5.4 * k, 7.8 * k, 0);
      hop(B, B + .6, 0, TM + .5, -D * .62, -D * .42, c3(KEM)); tuong(B + .62, -D * .42, B + .62, -D * .62, 0, TM, 'btG'); hop(B - .1, B + .75, TM + .45, TM + .7, -D * .63, -D * .41);
      go(0, B, -D, 0, TM); doc4(0, B, -D, 0, TM + .26)
    } else { // đơn lập lớn: tháp sảnh giữa có cửa sổ tròn, cánh phải cửa vòm tầng 3 và gara, cánh trái sân thượng lan can con tiện
      const a = W * .44, b = W * .6, zt = -2.6, zg = -1.3, d = 2.4; tuong(W, 0, W, -D, 0, TM, 'hong'); tuong(0, -D, 0, zt, 0, T3, 'hong', 0, 11); tuong(0, -D, 0, zt - d, T3, TM, 'hong', 0, 9); for (let i = 0; i < 3; i++) tuong(W - i * W / 3, -D, W - (i + 1) * W / 3, -D, 0, TM, 'sau');
      tuong(0, zt, a, zt, 0, T3, 'btT'); san(0, a, zt - d, zt, T3 + .02); tuong(0, zt - d, a, zt - d, T3, TM, 'btT'); lc(.1, zt + .05, a, zt + .05, T3); lc(.1, zt - d, .1, zt, T3); hop(-.12, a, T3 - .2, T3 + .03, zt, zt + .2);
      tuong(a, zg, b, zg, 0, TM, 'btG'); tuong(a, zt - d, a, zg, 0, TM, 'hong', .1, 1); hop(a, b, TM, TM + 1.9, zg - 3, zg, c3(KEM)); go(a, b, zg - 3, zg, TM + 1.9, .35); { const m = P((a + b) / 2, TM + .95, zg + .04), n = 14, rr = .5, o = [f[0] * .0, 0, f[1] * 0]; for (const [q, mau, e] of [[rr, tr, 0], [rr * .72, c3('#5b6f7c'), .03]]) for (let i = 0; i < n; i++) { const v = j => { const g = j / n * Math.PI * 2; return [m[0] + r[0] * Math.cos(g) * q + f[0] * e, m[1] + Math.sin(g) * q, m[2] + r[1] * Math.cos(g) * q + f[1] * e] }; tam([m[0] + f[0] * e, m[1], m[2] + f[1] * e], v(i), v(i + 1), mau) } }
      hop(a - .1, b + .1, T2 - .5, T2 - .1, zg, zg + 1.5); cot(a + .15, zg + 1.25, 0, T2 - .5); cot(b - .15, zg + 1.25, 0, T2 - .5); bac(a + .3, b - .3, zg);
      tuong(b, 0, W, 0, 0, TM, 'btP'); tuong(b, zg, b, 0, 0, TM, 'hong', .1, 1); const k = (W - b) / 5.5; for (const x of [.45, 2.9]) { bc(b + x * k, b + (x + 2.15) * k, T2 + .1); bc(b + x * k, b + (x + 2.15) * k, T3 + .1) }
      go(b, W, -D, 0, TM); doc4(b, W, -D, 0, TM + .26); go(0, b, -D, zt - d, TM, .45, 1, 0); doc4(0, b, -D, zt - d, TM + .25)
    }
    // hàng rào trụ trắng, song sắt, dải cây cắt tỉa
    if (loai === 'BT' || loai === 'SL') for (const e of l.r) { const p = l.p[e], q = l.p[(e + 1) % l.p.length], n = Math.hypot(q[0] - p[0], q[1] - p[1]); if (n < .6) continue; const t = [(q[0] - p[0]) / n, (q[1] - p[1]) / n], o = [l.tam[0] - p[0], l.tam[1] - p[1]], w = t[0] * -o[1] + t[1] * o[0] > 0 ? [t[1], -t[0]] : [-t[1], t[0]];
      const Q = (a, y, b) => [p[0] + t[0] * a + w[0] * b, y, p[1] + t[1] * a + w[1] * b], box = (a0, a1, y0, y1, b0, b1, m) => { const v = (i, j, k) => Q(i ? a1 : a0, j ? y1 : y0, k ? b1 : b0); for (const [A1, B1, C1, D1] of [[v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)], [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)], [v(0, 1, 0), v(1, 1, 0), v(1, 1, 1), v(0, 1, 1)], [v(0, 0, 0), v(0, 1, 0), v(0, 1, 1), v(0, 0, 1)], [v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)]]) { const ng = (B1[0] - A1[0]) * (C1[2] - A1[2]) - (B1[2] - A1[2]) * (C1[0] - A1[0]); kt.tron.tri(A1, B1, C1, m, id); kt.tron.tri(A1, C1, D1, m, id) } };
      const so = Math.max(1, Math.round(n / 3.4)); for (let i = 0; i <= so; i++) { const a = Math.min(n - .18, Math.max(.18, i * n / so)); box(a - .18, a + .18, .2, 1.95, .1, .46, tr); box(a - .25, a + .25, 1.95, 2.07, .03, .53, tr) } box(0, n, .2, .55, .16, .4, tr);
      const a = Q(0, .55, .28), b = Q(n, .55, .28), c = Q(n, 1.75, .28), d = Q(0, 1.75, .28); kt.sat.tri(a, b, c, W0, id, [0, 0], [n, 0], [n, 1]); kt.sat.tri(a, c, d, W0, id, [0, 0], [n, 1], [0, 1]); if (n > 2) box(.4, n - .4, .25, .95, .6, 1.1, c3('#5f8f48')) }
  });
  const song = lap((g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#26292d'; for (let i = 0; i < 8; i++) g.fillRect(i * 16 + 5, 0, 5, h); g.fillRect(0, 0, w, 9); g.fillRect(0, 22, w, 6); g.fillRect(0, h - 10, w, 10) }), tien = lap((g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#f7f3ea'; for (let i = 0; i < 4; i++) { const x = i * 32 + 16; g.beginPath(); g.ellipse(x, h * .62, 10, h * .24, 0, 0, 7); g.fill(); g.fillRect(x - 5, 0, 10, h); g.fillRect(x - 10, h * .9, 20, h * .1) } g.fillRect(0, 0, w, 16); g.fillRect(0, h - 12, w, 12) });
  const M = { tuong: new THREE.MeshLambertMaterial({ map: A.t }), tron: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }), sat: new THREE.MeshLambertMaterial({ map: song, alphaTest: .4, side: THREE.DoubleSide }), con: new THREE.MeshLambertMaterial({ map: tien, alphaTest: .4, side: THREE.DoubleSide }) };
  return Object.keys(kt).map(k => { const m = kt[k].luoi(M[k]); if (k === 'sat') m.castShadow = false; return m })
}
