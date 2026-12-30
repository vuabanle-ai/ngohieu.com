// Cảnh 3D Masteri Sky Quarter – dựng theo phối cảnh chủ đầu tư: Sky Tower B (từng căn bấm được), Sky Tower A, 4 dãy thấp tầng, đại lộ, công viên.
// Căn còn hàng / check tô màu; căn khác giữ màu thật của toà. Dùng bởi index.html (init3d / build3d / loc3d).
import * as THREE from 'three';

export const FH = 4;                       // chiều cao tầng Sky Tower (đúng tỷ lệ với bề ngang mặt bằng)
const THAN = { T: 0x666b75, N: 0x6a707c, S: 0xb7b1a6 };
const LEN = 62, MAU = { con: 0x18a85c, check: 0xf0b010 };
export const XA = 190;                     // tâm Sky Tower A theo trục x của cảnh
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261215);
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t };

// ---------- trời, ánh sáng, nền ----------
export function dungTroi(r, scene, cam) {
  r.localClippingEnabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .95;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const sky = cv(2048, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h * .53); g.addColorStop(0, '#2f66a4'); g.addColorStop(.45, '#5d95ca'); g.addColorStop(.8, '#a5cbe6'); g.addColorStop(1, '#e6eff2');
    x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#b9c9b4'; x.fillRect(0, h * .53, w, h);
    for (let i = 0; i < 34; i++) { const cx = rnd() * w, cy = h * (.22 + rnd() * .25), n = 14 + rnd() * 16, L = 70 + rnd() * 170;
      for (let k = 0; k < n; k++) { const t = k / n - .5, a = cx + t * L * 2, b = cy + (rnd() - .5) * 16 + t * 14, R = (1 - Math.abs(t) * 1.6) * 26 + 8, q = x.createRadialGradient(a, b, 0, a, b, R);
        q.addColorStop(0, 'rgba(255,255,255,.17)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.save(); x.translate(0, b * .45); x.scale(1, .55); x.fillRect(a - R, b - R, 2 * R, 2 * R); x.restore() } }
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 40, 24), new THREE.MeshBasicMaterial({ map: sky, side: THREE.BackSide, fog: false, toneMapped: false })); dome.rotation.y = 1.1;
  const es = new THREE.Scene(); es.add(dome.clone()); const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(es, 0, 1, 3000).texture; pm.dispose();
  scene.add(dome); scene.fog = new THREE.Fog(0xdbe7ea, 420, 1250);
  scene.add(new THREE.HemisphereLight(0xdcebff, 0xa39a80, .6));
  const sun = new THREE.DirectionalLight(0xffe9cb, 3.3); sun.position.set(190, 200, 210); sun.target.position.set(40, 0, 0); sun.castShadow = true;
  { const n = innerWidth < 800 ? 2048 : 4096; sun.shadow.mapSize.set(n, n) }; Object.assign(sun.shadow.camera, { left: -230, right: 230, top: 210, bottom: -210, near: 10, far: 800 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .25;
  scene.add(sun, sun.target);
}

// ---------- gom khối hộp theo vật liệu (InstancedMesh) ----------
function Gom() {
  const L = {}; const o = new THREE.Object3D(), bg = new THREE.BoxGeometry(1, 1, 1);
  return { add(m, x, y, z, sx, sy, sz) { (L[m] ||= []).push([x, y, z, sx, sy, sz]) },
    xuat(M, G, bong) { for (const k in L) { const a = L[k], im = new THREE.InstancedMesh(bg, M[k], a.length);
      a.forEach((b, i) => { o.position.set(b[0], b[1], b[2]); o.scale.set(b[3], b[4], b[5]); o.updateMatrix(); im.setMatrixAt(i, o.matrix) });
      im.castShadow = !!bong && !M[k].transparent; im.receiveShadow = true; im.frustumCulled = false; G.add(im) } } };
}
function vatLieu() {
  const S = (color, roughness, metalness = 0, x = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: metalness > .5 ? 1.15 : .5, ...x });
  const shop = cv(512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ffe2ae'); g.addColorStop(1, '#c98a4e'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { x.fillStyle = ['#8a5a38', '#f7ead2', '#5c4636', '#d9b48a', '#a4483c', '#6d7f76'][i % 6]; const bw = 10 + rnd() * 34, bh = 20 + rnd() * 90; x.globalAlpha = .75; x.fillRect(rnd() * w, h - bh, bw, bh) }
    x.globalAlpha = 1; for (let i = 0; i < 16; i++) { x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(16 + i * 32, 22 + (i % 2) * 8, 5, 0, 7); x.fill() }
    x.fillStyle = '#2d2622'; for (let i = 0; i <= 4; i++) x.fillRect(i * w / 4 - 3, 0, 6, h); x.fillRect(0, h * .3, w, 4) });
  return { op: S(0x666b75, .78), dong: S(0x86624e, .5, .15), dongd: S(0x75503f, .55, .15), kinh: S(0xa9cdec, .1, .75), kinhs: S(0xffdda6, .4, 0, { emissive: 0xffb765, emissiveIntensity: .55 }),
    toi: S(0x25282d, .8), khe: S(0x33363c, .9), san: S(0xd9d6cf, .7), lan: S(0xcfe6f6, .08, .3, { transparent: true, opacity: .5, depthWrite: false }), shop: S(0xffffff, .35, .1, { map: shop, emissive: 0xffffff, emissiveMap: shop, emissiveIntensity: .5 }),
    vang: S(0xf2cf8d, .4, .3, { emissive: 0xe8b765, emissiveIntensity: .6 }), xam: S(0xa8a59e, .85), btong: S(0xb7b1a6, .85), cay: S(0x4f7d35, .95), go: S(0xa9794f, .7), nuoc: S(0x2d9fd0, .08, .2), den: S(0x3c4046, .5, .5) };
}

// ---------- toà Sky Tower ----------
// cans: [{f, h (số tầng), pts:[[x,z]], st}] ; trả về nhóm {nong, lanh, khung}
function matDung(cans, zG, G, M, tang, dinhF, ten) {
  const bien = [], nong = Gom(), lanh = Gom(), khung = Gom(), X = LEN / 2, ZN = zG[0], ZS = zG[1], g0 = zG[2], g1 = zG[3];
  const trong = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c } return c };
  const theoTang = {}; cans.forEach(c => (theoTang[c.f] ||= []).push(c));
  for (const f in theoTang) theoTang[f].forEach((c, ci) => { const D = c.st === 'con' || c.st === 'check' ? nong : lanh, P = c.pts;
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 2.2) return;
      const ux = dx / L, uz = dz / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; let nx = -uz, nz = ux; if (trong(P, mx + nx * .3, mz + nz * .3)) { nx = -nx; nz = -nz }
      for (let s = .6; s < 34; s += 1.1) if (theoTang[f].some(o => trong(o.pts, mx + nx * s, mz + nz * s))) return;
      const dai = Math.abs(nz) > .5;                       // mặt dài (nhìn ra đại lộ / công viên)
      if (!dai && Math.abs(mx) < X - 3) return;            // khe giữa các căn
      const o = (m, t, y, w, h, out, dep) => { const x = a[0] + ux * t + nx * out, z = a[1] + uz * t + nz * out; D.add(m, x, y, z, dai ? w : dep, h, dai ? dep : w) };
      for (let k = 0; k < c.h; k++) { const y = (c.f - 1 + k) * FH, f2 = c.f + k;
        if (dai) { const n = Math.max(1, Math.round(L / 3.9)), w = L / n;
          const tr = Math.min(a[0], b[0]) < 0; // đối xứng qua tim toà
          for (let q = 0; q < n; q++) { const tx = (q + .5) * w, gx = a[0] + ux * tx, i2 = Math.round((gx + X) / 3.9), bc = i2 % 2 === 1, goc = Math.abs(gx) > X - 3.6;
            if (goc) { o('kinh', tx, y + 1.95, w * .8, 3.1, .03, .16); o('dongd', tx, y + 1.95, .1, 3.1, .08, .16) }
            else if (bc) { o('toi', tx, y + 1.8, w * .82, 3.1, .02, .12); o((i2 * 7 + f2 * 5) % 6 === 0 ? 'kinhs' : 'kinh', tx + w * .08, y + 1.6, w * .5, 2.6, .08, .1); o('san', tx, y + .14, w * .88, .24, .55, 1.1); o('lan', tx, y + .82, w * .88, 1.15, 1.06, .07) }
            else { o((i2 * 5 + f2 * 3) % 9 === 0 ? 'kinhs' : 'kinh', tx, y + 2, w * .52, 2.35, .04, .14); o('san', tx, y + 2, .1, 2.35, .1, .1); o('san', tx, y + 2.35, w * .52, .08, .1, .1) } } }
        else { const nam = mz > (g0 + g1) / 2, kh = nam ? g1 : g0, zc = nam ? ZS : ZN, dz2 = v => { const t = (v - a[1]) / uz; return t > .8 && t < L - .8 ? t : null };
          const s = Math.sign(zc - kh); let t;
          if ((t = dz2(kh + s * 3.2)) != null) { if (nam === mx < 0) { o((f2 * 7) % 5 === 0 ? 'kinhs' : 'kinh', t, y + 2, 2, 2.35, .04, .14); o('san', t, y + 2, .1, 2.35, .1, .1) }
            else { o('toi', t, y + 1.8, 2.9, 3.1, .02, .12); o(f2 % 4 === 1 ? 'kinhs' : 'kinh', t, y + 1.6, 1.7, 2.6, .08, .1); o('san', t, y + .14, 3, .24, .5, 1); o('lan', t, y + .82, 3, 1.15, .98, .07) } }
          if ((t = dz2((kh + zc) / 2 + s * .4)) != null) o('san', t, y + 2.3, .42, 1.05, .04, .14);
          if ((t = dz2(zc - s * 1.25)) != null) o('kinh', t, y + 1.95, 2.1, 3.1, .03, .16) } } }) });
  // khung đồng trên 2 mặt dài: chữ U ngược so le + thanh ngang
  const day = 2 * FH, yT = f => f * FH;
  for (const [zf, s] of [[ZS, 1], [ZN, -1]]) { const zc = zf + s * .8, U = u => (u - .5) * LEN, V = (u, y0, y1, d = 1.6, w = .85) => khung.add('dong', U(u), (y0 + y1) / 2, zc, w, y1 - y0, d), Hh = (u0, u1, y, d = 1.6, h = .85) => khung.add('dong', (U(u0) + U(u1)) / 2, y, zc, U(u1) - U(u0) + .85, h, d);
    const k = tang / 21, T = t => yT(Math.round(t * k));
    for (const [a, b, t] of [[.065, .19, 19], [.19, .44, 17], [.31, .69, 14], [.56, .81, 17], [.81, .935, 19]]) { V(a, day, T(t)); V(b, day, T(t)); Hh(a, b, T(t)) }
    for (const [a, b, t] of [[.31, .44, 10], [.31, .44, 6], [.44, .56, 12], [.44, .56, 8], [.44, .56, 4], [.56, .69, 10], [.56, .69, 6], [.19, .31, 13], [.69, .81, 13], [.19, .31, 8], [.69, .81, 8]]) Hh(a, b, T(t), 1.5, .6);
    V(.44, T(14), yT(tang)); V(.56, T(14), yT(tang)) }
  // đai ngang ở 2 đầu hồi, ôm góc
  for (let f = 6; f <= tang - 2; f += 4) for (const s of [-1, 1]) { const y = yT(f);
    khung.add('dong', s * (X + .45), y, (ZS + g1) / 2 + .5, 1.1, .5, ZS - g1 + 1); khung.add('dong', s * (X + .45), y, (ZN + g0) / 2 - .5, 1.1, .5, g0 - ZN + 1);
    for (const z of [ZS + .45, ZN - .45]) khung.add('dong', s * (X - 1.6), y, z, 4.2, .5, 1.1) }
  // khe lõi giữa đầu hồi + 2 cánh đồng cao vượt mái
  const H = yT(tang); khung.add('khe', 0, (day + H) / 2, (g0 + g1) / 2, LEN - 3, H - day, g1 - g0 + 1.5);
  for (const s of [-1, 1]) for (const z of [g0 + .5, g1 - .5]) khung.add('dongd', s * (X + .2), (day + H + 6) / 2, z, 3, H + 6 - day, .75);
  // sân thượng: mái đua, pergola, bảng tên
  const D = ZS - ZN, Zc = (ZS + ZN) / 2, yS = yT(tang - 2);
  const maiDua = (x0, x1, y, o, h = .9) => { khung.add('dong', (x0 + x1) / 2, y, Zc, x1 - x0, h, D + 2 * o); khung.add('go', (x0 + x1) / 2, y - h / 2 - .05, Zc, x1 - x0 - 1, .1, D + 2 * o - 1) };
  khung.add('dong', 0, yS + .05, Zc, LEN + 2.6, .6, D + 2.6);
  for (const z of [ZS + 1.15, ZN - 1.15]) khung.add('lan', 0, yS + 1, z, LEN + 2.2, 1.35, .08);
  for (const s of [-1, 1]) khung.add('lan', s * (X + 1.15), yS + 1, Zc, .08, 1.35, D + 2.2);
  for (const s of [-1, 1]) { const a = s * (X + 2.6), b = s * (X - 13); maiDua(Math.min(a, b), Math.max(a, b), H + 1.6, 2.4); khung.add('op', s * (X - 8), H + .7, Zc, 12, 1.4, D - 4);
    for (const z of [ZS - .6, ZN + .6]) for (const x of [X - 12.5, X - 20]) { khung.add('dong', s * x, H + 2.2, z, .7, 5, .9) }
    for (const z of [ZS + .2, ZN - .2]) { khung.add('dong', s * (X - 16.2), H + 4.6, z, 8.4, .8, 3); for (let i = 0; i < 5; i++) khung.add('dongd', s * (X - 13.2 - i * 1.5), H + 4.2, z - Math.sign(z - Zc) * 3, .3, .5, 5) } }
  khung.add('op', 0, H + .9, Zc, LEN - 24, 1.8, D - 6); khung.add('xam', 4, H + 4, Zc, 20, 5, 9); khung.add('xam', -14, H + 2.8, Zc, 8, 3, 5);
  for (const s of [1, -1]) { const z = s > 0 ? ZS + .9 : ZN - .9, w = 10.4, y0 = yT(tang - 2), y1 = H + 7.4;
    khung.add('toi', 0, (y0 + y1) / 2, z, w, y1 - y0, 1); khung.add('dong', -w / 2 - .4, (y0 + y1) / 2, z, .9, y1 - y0 + 1, 1.8); khung.add('dong', w / 2 + .4, (y0 + y1) / 2, z, .9, y1 - y0 + 1, 1.8); khung.add('dong', 0, y1 + .3, z, w + 1.7, .8, 1.8);
    for (let i = 0; i < 15; i++) khung.add('den', -w / 2 + .5 + i * (w - 1) / 14, (y0 + y1) / 2, z + s * .6, .22, y1 - y0, .3);
    const tx = cv(512, 512, (x, W) => { x.clearRect(0, 0, W, W); x.fillStyle = '#ffe3ac'; x.textAlign = 'center'; x.font = '800 128px "Be Vietnam Pro",sans-serif'; x.fillText('SKY', W / 2, 190); x.font = '800 250px "Be Vietnam Pro",sans-serif'; x.fillText(ten, W / 2, 425) });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, clippingPlanes: M.op.clippingPlanes })); p.position.set(0, (y0 + y1) / 2 + 1, z + s * .82); if (s < 0) p.rotation.y = Math.PI; bien.push(p) }
  const gN = new THREE.Group(), gL = new THREE.Group(), gK = new THREE.Group(); nong.xuat(M, gN); lanh.xuat(M, gL); khung.xuat(M, gK, 1); gK.add(...bien); G.add(gN, gL, gK);
  return { nong: gN, lanh: gL, khung: gK };
}
function khoiDe(G, M) {                    // khối đế thương mại 2 tầng + sân vườn, hồ bơi trên mái đế
  const k = Gom(), x0 = -43, x1 = 40, z0 = -17, z1 = 22, H = 2 * FH, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0;
  k.add('toi', cx, H / 2, cz, W - 1.6, H, D - 1.6); k.add('dong', cx, H - .55, cz, W + .5, 1.5, D + .5); k.add('dongd', cx, H / 2 + .1, cz, W + .5, .95, D + .5); k.add('san', cx, H + .25, cz, W, .12, D); k.add('san', cx, .08, cz, W + 5, .16, D + 5);
  const mat = (L, f) => { const n = Math.round(L / 7.2), w = L / n; for (let i = 0; i <= n; i++) f('dong', -L / 2 + i * w, H / 2, .85, H, .5); for (let i = 0; i < n; i++) { const t = -L / 2 + (i + .5) * w; f('shop', t, 1.95, w - .9, 3.5, 0); f('shop', t, 5.65, w - .9, 2.5, 0); for (const q of [-.25, 0, .25]) { f('dongd', t + q * w, 5.65, .12, 2.5, .12); f('dongd', t + q * w, 1.95, .1, 3.5, .12) } if (i % 2 === 0) f('vang', t, H / 2 + .1, 2.6, .34, .62) } };
  mat(W, (m, t, y, w, h, o) => { for (const s of [1, -1]) k.add(m, cx + t, y, s > 0 ? z1 - .4 + o * .55 : z0 + .4 - o * .55, w, h, .5) });
  mat(D, (m, t, y, w, h, o) => { for (const s of [1, -1]) k.add(m, s > 0 ? x1 - .4 + o * .55 : x0 + .4 - o * .55, y, cz + t, .5, h, w) });
  k.add('dong', 4, H / 2 + .9, z1 + 1.2, 7, H + 1.8, .5); k.add('shop', 4, H / 2, z1 + 1.5, 4.6, H - 1.4, .2); k.add('dong', 4, 4.1, z1 + 2.6, 8, .4, 3.4);   // sảnh chính
  for (const z of [z0 + .3, z1 - .3]) k.add('lan', cx, H + 1, z, W - .6, 1.3, .1); for (const x of [x0 + .3, x1 - .3]) k.add('lan', x, H + 1, cz, .1, 1.3, D - .6);
  k.add('nuoc', -38.6, H + .36, 2, 5.6, .12, 30); k.add('go', -34.4, H + .34, 2, 2.6, .1, 30); for (let i = 0; i < 7; i++) k.add('san', -34.4, H + .6, -10 + i * 4, 1.8, .3, .8);
  const g = new THREE.Group(); k.xuat(M, g, 1); G.add(g); return g;
}

// ---------- cây, xe, đèn ----------
function rai(G, geo, mat, ds, bong = 1) { const o = new THREE.Object3D(), c = new THREE.Color(), im = new THREE.InstancedMesh(geo, mat, ds.length);
  ds.forEach((d, i) => { o.position.set(d[0], d[1], d[2]); o.rotation.set(0, d[5] ?? rnd() * 6.3, 0); o.scale.set(d[3], d[6] ?? d[3], d[3]); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (d[4] != null) im.setColorAt(i, c.set(d[4])) });
  im.castShadow = !!bong; im.receiveShadow = true; im.frustumCulled = false; G.add(im) }
function gop(ds) { const p = [], n = [], col = []; ds.forEach(([g, c]) => { const q = g.index ? g.toNonIndexed() : g; if (!g.userData.n) q.computeVertexNormals(); p.push(...q.attributes.position.array); n.push(...q.attributes.normal.array); const k = new THREE.Color(c ?? 0xffffff); for (let i = 0; i < q.attributes.position.count; i++) col.push(k.r, k.g, k.b) });
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return b }
function tan(R, x, y, z, c) { const g = new THREE.IcosahedronGeometry(R, 1), a = g.attributes.position, nn = g.attributes.normal; g.userData.n = 1; for (let i = 0; i < a.count; i++) { const X = a.getX(i), Y = a.getY(i), Z = a.getZ(i), s = 1 + .17 * Math.sin(X * 5.1 + y) * Math.cos(Z * 4.7 + x) + .12 * Math.sin(Y * 7.3 + z); a.setXYZ(i, X * s, Y * s * .82, Z * s); const fl = .25 * Math.sin(X * 9 + Z * 7 + Y * 5) / R; const l = Math.hypot(X / R + fl, Y / R, Z / R - fl); nn.setXYZ(i, (X / R + fl) / l, Y / R / l, (Z / R - fl) / l) } g.translate(x, y, z); return [g, c] }
function cayCoi(G, cam, toa) {                  // cam(x,z) -> true nếu không được trồng
  const V = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, envMapIntensity: .45 });
  const than = new THREE.CylinderGeometry(.16, .26, 3, 6); than.translate(0, 1.5, 0);
  const cay = gop([[than, 0x6b5541], tan(1.7, 0, 4.4, 0, 0xffffff), tan(1.25, 1.2, 3.8, .5, 0xe4e4e4), tan(1.2, -1, 3.9, -.7, 0xd8d8d8), tan(1.1, .1, 5.5, -.3, 0xffffff), tan(1, -.3, 3.7, 1.2, 0xeeeeee)]);
  const tc = new THREE.CylinderGeometry(.2, .3, 6.4, 7); tc.translate(0, 3.2, 0); const la = [[tc, 0xb09a7c]];
  for (let i = 0; i < 13; i++) { const g = new THREE.PlaneGeometry(.75, 3.6, 2, 5), a = g.attributes.position, dz = i % 2 ? .5 : .05; for (let j = 0; j < a.count; j++) { const t = (a.getY(j) + 1.8) / 3.6, w = a.getX(j) * (1 - t * .75); a.setXYZ(j, w, 6.4 + t * (1.5 - dz) - t * t * (2.6 + dz) - Math.abs(w) * .5, t * 3.1) } g.rotateY(i * Math.PI * 2 / 13); la.push([g, i % 3 ? 0x5f8f3c : 0x7da64c]) }
  const co = gop(la), bui = gop([tan(.7, 0, .35, 0, 0xffffff), tan(.5, .7, .3, .2, 0xe0e0e0), tan(.5, -.6, .3, -.2, 0xeeeeee)]);
  const X = [0x5d8c3a, 0x6c9a44, 0x4c7a33, 0x7aa34d, 0x587f39], H = [0xd99a2b, 0xe0ad3c], C = [], K = [], B = [];
  const tr = (x, z, s, c) => { if (!cam(x, z)) C.push([x, 0, z, s, c ?? (rnd() < .1 ? H[rnd() * 2 | 0] : X[rnd() * 5 | 0])]) };
  for (let i = 0; i < 170; i++) tr(-60 - rnd() * 170, -120 + rnd() * 150, 1 + rnd() * .8);          // công viên phía tây
  for (let i = 0; i < 60; i++) tr(-40 + rnd() * 90, -70 + rnd() * 42, .9 + rnd() * .6);
  for (let i = 0; i < 70; i++) tr(-230 + rnd() * 285, 84 + rnd() * 80, 1 + rnd() * .7);
  for (let i = 0; i < 520; i++) { const a = rnd() * 6.283, R = 250 + rnd() * 330; C.push([40 + Math.cos(a) * R, 0, Math.sin(a) * R * .8, 1.6 + rnd() * 1.6, X[rnd() * 5 | 0]]) }
  for (let x = -225; x < 300; x += 12) { if (Math.abs(x + 52) > 8) K.push([x, 0, 32.5, .85 + rnd() * .3]); if (x < 60) K.push([x + 5, 0, 79, .85 + rnd() * .3]) }
  for (let x = -225; x < 300; x += 1.5) for (const z of [53.2, 55, 56.8]) if (rnd() < .86) B.push([x + rnd(), 0, z + rnd() * .8 - .4, .7 + rnd() * .6, rnd() < .3 ? [0xc9463f, 0xd9637c, 0xd9a03a][rnd() * 3 | 0] : X[rnd() * 5 | 0]]);
  for (let x = -225; x < 300; x += 14) C.push([x + 3, 0, 55, .75 + rnd() * .3, rnd() < .45 ? H[0] : X[0]]);
  for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, b = i % 5, cx = [-75, -100, -140, -80, -120][b], cz = [8, 95, 10, -70, -80][b], R = 11 + rnd() * 3, x = cx + Math.cos(a) * R * 1.5, z = cz + Math.sin(a) * R; if (!cam(x, z)) B.push([x, 0, z, .7 + rnd() * .6, rnd() < .35 ? [0xc9463f, 0xe08a9c, 0xe0ad3c][rnd() * 3 | 0] : X[rnd() * 5 | 0]]) }
  for (const g of toa) { const B = [], C = [], dx = 0; for (let x = -30; x < 38; x += 1.7) B.push([dx + x, 8.3, 20.3 + rnd(), .7 + rnd() * .5, X[rnd() * 5 | 0]]); for (let x = -28; x < 36; x += 5.5) C.push([dx + x, 8.2, 18.4 + rnd(), .42 + rnd() * .15, X[rnd() * 5 | 0]]); for (let z = -14; z < 20; z += 1.8) B.push([dx + 37.6, 8.3, z, .8, X[rnd() * 5 | 0]]);
    for (let x = -28; x < 30; x += 3) B.push([dx + x, 8.3, -15.6, .7, X[rnd() * 5 | 0]]); rai(g, cay, V, C); rai(g, bui, V, B, 0) }
  rai(G, cay, V, C); rai(G, co, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, envMapIntensity: .45, side: THREE.DoubleSide }), K); rai(G, bui, V, B, 0);
  // xe
  const bx = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return [g, c] };
  const xe = gop([bx(5, .9, 2.1, 0, .85, 0, 0xffffff), bx(2.8, .75, 1.85, -.2, 1.6, 0, 0x2b3036), bx(2.4, .12, 1.8, -.2, 2.02, 0, 0xffffff), ...[[-1.6, 1], [1.6, 1], [-1.6, -1], [1.6, -1]].map(([x, s]) => bx(.85, .75, .3, x, .42, s * .95, 0x15171a))]);
  const MX = [0xf4f4f2, 0xb3221f, 0x24282d, 0xdfe3e6, 0x3a4a5c, 0xf4f4f2], XE = []; for (let i = 0; i < 30; i++) { const l = i % 4; XE.push([-215 + (i * 67) % 510 + rnd() * 10, .1, [40, 46.5, 64, 71][l], 1, MX[i % 6], l < 2 ? Math.PI : 0]) }
  rai(G, xe, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .35 }), XE);
  const cot = new THREE.CylinderGeometry(.12, .2, 11, 6); cot.translate(0, 5.5, 0); const den = gop([[cot, 0x9aa0a6], bx(.16, .16, 3.4, 0, 11, 1.6, 0x9aa0a6), bx(.5, .18, 1.3, 0, 10.95, 3.3, 0xfff3d0)]), DE = [];
  for (let x = -210; x < 300; x += 34) { DE.push([x, 0, 34.6, 1, null, 0]); if (x < 50) DE.push([x + 17, 0, 76.6, 1, null, Math.PI]) }
  rai(G, den, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 }), DE);
}
function nen(G) {
  const W = 560, D = 360, K = 7.3, ox = 235, oz = 190;        // thế giới x∈[-235,325], z∈[-190,170]
  const tx = cv(W * K | 0, D * K | 0, (x, w, h) => { x.scale(K, K); x.translate(ox, oz);
    x.fillStyle = '#88a563'; x.fillRect(-ox, -oz, W, D); for (let i = 0; i < 9000; i++) { x.fillStyle = rnd() < .5 ? 'rgba(120,160,80,.25)' : 'rgba(70,100,45,.2)'; x.fillRect(-ox + rnd() * W, -oz + rnd() * D, 1 + rnd() * 3, .6 + rnd() * 2) }
    const R = (c, a, b, e, f) => { x.fillStyle = c; x.fillRect(a, b, e, f) }, lat = '#cfc9bd', nh = '#4b4e54';
    const duong = (pts, c, r) => { x.strokeStyle = c; x.lineWidth = r; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) x.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); x.lineTo(...pts.at(-1)); x.stroke() };
    for (const p of [[[-235, 18], [-180, -10], [-140, 25], [-95, -5], [-62, 20]], [[-200, -120], [-160, -60], [-120, -45], [-90, -80], [-62, -40]], [[-120, 30], [-105, -20], [-130, -60], [-110, -120]], [[-235, 110], [-170, 90], [-110, 120], [-40, 96], [40, 120], [62, 84]], [[-150, 165], [-110, 120], [-60, 140], [0, 165]]]) duong(p, lat, 4.5);
    for (const [a, b, r] of [[-75, 8, 10], [-100, 95, 11], [-80, -70, 10]]) { x.fillStyle = '#d8cfbd'; x.beginPath(); x.ellipse(a, b, r * 1.25, r * .8, 0, 0, 7); x.fill(); x.fillStyle = '#e0b878'; x.beginPath(); x.ellipse(a, b, r * .7, r * .42, 0, 0, 7); x.fill(); x.fillStyle = '#8fb062'; x.beginPath(); x.ellipse(a, b, r * .35, r * .2, 0, 0, 7); x.fill() }
    R(lat, -ox, 26, W, 10.5); R(lat, -ox, 75, W, 8);                                                            // vỉa hè đại lộ
    for (const X of [0, 190]) R(lat, X - 49, -23, 95, 52); R(lat, 64, 82, 250, 60); R(lat, -75, -142, 275, 62);    // sân quanh toà, dãy nhà
    for (const [a, b, e, f] of [[-ox, 36, W, 14], [-ox, 60.5, W, 14], [-59, -190, 11, 226], [56, 74, 10, 96], [62, 106, 263, 8], [-235, -114, 560, 8], [92, -86, 11, 122], [-59, -76, 390, 10]]) R(nh, a, b, e, f);
    x.strokeStyle = '#f2f2ee'; x.lineWidth = .28; const ke = (a, b, c, d, s) => { x.setLineDash(s || []); x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke() };
    for (const z of [43, 67.5]) ke(-ox, z, W - ox, z, [4, 4]); for (const z of [36.5, 49.5, 61, 74]) ke(-ox, z, W - ox, z); ke(-53.5, -190, -53.5, 34, [3, 3]); ke(97.5, -76, 97.5, 34, [3, 3]); ke(-59, -71, 331, -71, [3, 3]); ke(62, 110, 325, 110, [3, 3]); x.setLineDash([]);
    for (const X of [-62, 50, 106]) for (let i = 0; i < 9; i++) { R('#f2f2ee', X, 37 + i * 1.45, 4, .75); R('#f2f2ee', X, 61.2 + i * 1.45, 4, .75) }
    x.strokeStyle = 'rgba(120,112,100,.28)'; x.lineWidth = .12; for (let i = -ox; i < W - ox; i += 2.4) { ke(i, 26, i, 36); ke(i, 75, i, 82) } for (let z = -22; z < 29; z += 2.4) { ke(-49, z, 46, z); ke(141, z, 236, z) }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: tx, roughness: .95, envMapIntensity: .6 })); m.rotation.x = -Math.PI / 2; m.position.set(-ox + W / 2, .05, -oz + D / 2); m.receiveShadow = true;
  const xa = new THREE.Mesh(new THREE.CircleGeometry(1450, 48), new THREE.MeshStandardMaterial({ color: 0x7f9f57, roughness: 1, envMapIntensity: .6 })); xa.rotation.x = -Math.PI / 2; xa.position.y = -.4; G.add(m, xa);
}

// ---------- dựng toàn cảnh ----------
export function dungCanh(t, Q, H) {
  const { scene, units } = t, { poly, groupOf, nhan } = H, M = vatLieu(), MB = vatLieu(), st = ma => (Q.can[ma] || { st: 'na' }).st;
  // vật liệu căn: dùng chung theo tình trạng × loại nhà, để lọc đổi độ mờ một lần
  const vl = {}, mat = (s, l) => vl[s + l] ||= new THREE.MeshStandardMaterial({ color: MAU[s] ?? THAN[l.at(-1)], roughness: .72, envMapIntensity: .5, emissive: MAU[s] ?? 0, emissiveIntensity: MAU[s] ? .3 : 0, transparent: false });
  t.vl = vl; t.cat = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e4);      // mặt cắt ngang Sky Tower B khi chọn tầng
  const catM = m => { m.clippingPlanes = [t.cat]; m.clipShadows = true; return m }; Object.values(MB).forEach(catM);
  const matB = s => vl[s + 'bT'] || catM(mat(s, 'bT'));
  nen(scene);
  // --- mặt bằng -> toạ độ: mỗi ảnh mặt bằng tự co về đúng khung toà nhà
  const P = Q.towerB.plans, ref = P['msq-t10'], SC = LEN / ((97.47 - 2.42) / 100 * ref.w);
  const khungPl = pl => { let b = [1e9, -1e9, 1e9, -1e9]; pl.units.forEach(u => poly(u.s).forEach(([x, y]) => b = [Math.min(b[0], x), Math.max(b[1], x), Math.min(b[2], y), Math.max(b[3], y)])); return b };
  const rb = khungPl(ref), ZH = (rb[3] - rb[2]) / 100 * ref.h * SC / 2;
  const ve = (pl, s) => { const b = khungPl(pl); return poly(s).map(([x, y]) => [((x - b[0]) / (b[1] - b[0]) - .5) * LEN, ((y - b[2]) / (b[3] - b[2]) - .5) * 2 * ZH]).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > .01) };
  const zy = y => ((y - rb[2]) / (rb[3] - rb[2]) - .5) * 2 * ZH, zG = [-ZH, ZH, zy(48.47), zy(56.24)];
  const hinh = (pts, h) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g };
  // --- Sky Tower B
  const TB = new THREE.Group(); scene.add(TB); const cans = [];
  for (let f = 3; f <= 21; f++) { const g = groupOf(f), pl = g && P[g.plan]; if (!pl) continue;
    pl.units.forEach(u => { const ma = u.ma || `HH4-3-${String(f).padStart(2, '0')}-${u.c.replace('D', '')}`, dupT = /Duplex/.test(u.t);
      if (f === 21 && u.ma) return;                        // tầng trên của duplex 20–21: đã dựng cao 2 tầng ở tầng 20
      if (f === 19 && dupT) return;                        // tầng trên của duplex 18–19
      let pts = ve(pl, u.s); if (pts.length < 3) return; if (f >= 20) pts = pts.map(([x, z]) => [x * .965, z * .93]);
      const h = dupT && (f === 18 || f === 20) ? 2 : 1, s0 = st(ma), m = new THREE.Mesh(hinh(pts, h * FH - .16), matB(s0));
      m.position.y = (f - 1) * FH; m.castShadow = m.receiveShadow = true; m.userData = { ma, st: s0, l: u.t, net: u.net, img: u.img, B: 1, f, h, pts }; TB.add(m); units.push(m); cans.push({ f, h, pts, st: s0 }) }) }
  t.gB = matDung(cans, zG, TB, MB, 21, 21, 'B'); khoiDe(TB, M); t.TB = TB; t.ZH = ZH; t.plans = P; t.khungPl = khungPl; t.groupOf = groupOf;
  const lb = nhan(THREE, 'Sky Tower B', 112, 26); lb.position.set(0, 21 * FH + 16, 0); TB.add(lb); t.lbB = lb;
  // --- Sky Tower A: dựng từng căn theo mặt bằng tầng của chủ đầu tư (tầng 4–8, 9–12), tô theo tình trạng
  const TA = new THREE.Group(); TA.position.set(XA, 0, 0); scene.add(TA); const cA = [], A2 = Q.towerA2;
  const stA = ma => (Q.can[ma] || {}).st || ((A2 && A2.ban || []).includes(ma) ? 'ban' : 'na');
  // tòa A có mặt cắt riêng (chọn tầng tòa A), vật liệu riêng để cắt không ảnh hưởng thấp tầng
  t.catA = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e4); const MA = vatLieu(); Object.values(MA).forEach(m => { m.clippingPlanes = [t.catA]; m.clipShadows = true });
  const matA = s => vl[s + 'aT'] || Object.assign(mat(s, 'aT'), { clippingPlanes: [t.catA], clipShadows: true });
  if (A2) {
    const kA = pl => { const u = pl.units; return [Math.min(...u.map(x => x.r[0])), Math.max(...u.map(x => x.r[1])), Math.min(...u.map(x => x.r[2])), Math.max(...u.map(x => x.r[3]))] };
    const pr = A2.plans.a912, br = kA(pr), ZA = LEN * (br[3] - br[2]) * pr.h / ((br[1] - br[0]) * pr.w) / 2; t.ZA = ZA; t.kA = kA; t.A2 = A2;
    const veA = (pl, u) => { const b = kA(pl), [x0, x1, y0, y1] = u.r, X = v => ((v - b[0]) / (b[1] - b[0]) - .5) * LEN, Z = v => ((v - b[2]) / (b[3] - b[2]) - .5) * 2 * ZA;
      return [[X(x0) + .1, Z(y0) + .1], [X(x1) - .1, Z(y0) + .1], [X(x1) - .1, Z(y1) - .1], [X(x0) + .1, Z(y1) - .1]] };
    const da = {};
    for (let f = 3; f <= 16; f++) { const pad = String(f).padStart(2, '0'), g = A2.groups.find(g => f >= g.from && f <= g.to), pl = A2.plans[(g || { plan: 'a912' }).plan];
      const gr = Q.towerA.find(x => x.tang.includes(pad)); if (!gr) continue;
      gr.cot.forEach((c, i) => { if (da[c] === f) return; const u = pl.units.find(x => x.c === c); if (!u) return;
        const l = ((gr.loai || [])[i] || '').replace('(góc)', '').trim(), h = /DUPLEX/i.test(l) ? 2 : 1; if (h === 2) da[c] = f + 1;
        let pts = veA(pl, u); if (f >= 14) pts = pts.map(([x, z]) => [x * .965, z * .93]);
        const ma = `HH2E-2-${pad}-${c}`, s0 = stA(ma), m = new THREE.Mesh(hinh(pts, h * FH - .16), matA(s0));
        m.position.y = (f - 1) * FH; m.castShadow = m.receiveShadow = true; m.userData = { ma, st: s0, l: l || 'Căn hộ', net: (gr.dt || [])[i] || '', A: 1, f, c, h, pts }; TA.add(m); units.push(m); cA.push({ f, h, pts, st: s0 }) }) }
    const zyA = v => ((v - br[2]) / (br[3] - br[2]) - .5) * 2 * ZA, top = pr.units.find(x => x.c === '05A'), bot = pr.units.find(x => x.c === '03');
    matDung(cA, [-ZA, ZA, zyA(top.r[3]), zyA(bot.r[2])], TA, MA, 16, 16, 'A');
  }
  khoiDe(TA, M);
  const la = nhan(THREE, 'Sky Tower A', 112, 26); la.position.set(0, 16 * FH + 16, 0); TA.add(la); t.TA = [TA]; t.gA = TA; t.lbA = la;
  // --- Thấp tầng: mỗi dãy một hàng lô, đế sáng có shop, thân xám, viền đồng
  const LW = 6.4, DEP = 14, HT = 3.6, F2 = 3.3; t.lbTh = []; t.thL = []; t.thN = []; t.bmN = []; t.bmL = []; t.day = {};
  const day = (k, z, x0) => { const los = Q.khoi[k], G = new THREE.Group(); G.position.set(x0, 0, z); scene.add(G); const kn = Gom(), kl = Gom(), L = los.length * LW;
    los.forEach((u, i) => { const x = (i - (los.length - 1) / 2) * LW;
      const add = (ma, y0, h, l, kk, lo) => { const s0 = st(ma), m = new THREE.Mesh(new THREE.BoxGeometry(LW - .12, h - .12, DEP), mat(s0, lo)); m.position.set(x, y0 + h / 2, 0); m.castShadow = m.receiveShadow = true; m.userData = { ma, st: s0, l, k: kk, th: 1 }; G.add(m); units.push(m);
        const D = s0 === 'con' || s0 === 'check' ? kn : kl;
        for (const s of [1, -1]) { const zz = s * (DEP / 2);
          if (lo === 'S') { D.add('shop', x, 1.7, zz + s * .05, LW - 1.5, 2.9, .14); D.add('shop', x, 5.5, zz + s * .05, LW - 2, 2, .14); D.add('dongd', x, 3.65, zz + s * .55, LW - .9, .3, 1.2) }
          else for (let yy = y0; yy < y0 + h - 1; yy += F2) { D.add('toi', x - .9, yy + 1.65, zz + s * .04, 3.4, 2.7, .12); D.add((i + (yy | 0)) % 3 ? 'kinh' : 'kinhs', x - .9, yy + 1.5, zz + s * .1, 2.8, 2.4, .1); D.add('lan', x - .9, yy + .6, zz + s * .85, 3.5, 1, .08); D.add('san', x - .9, yy + .08, zz + s * .45, 3.6, .18, .9); D.add('kinh', x + 2.1, yy + 1.7, zz + s * .05, .9, 2.1, .14) } } };
      add(u.tm, 0, 2 * HT, 'Shop TMDV', u.k, 'S');
      if (u.k === 'sd') { add(u.c3, 2 * HT, F2, 'Simplex', 'sd', 'N'); add(u.c4, 2 * HT + F2, 2 * F2, 'Duplex', 'sd', 'N') } else add(u.c3, 2 * HT, 3 * F2, 'Triplex', 't', 'N') });
    const yM = 2 * HT + 3 * F2; kl.add('dong', 0, yM + .25, 0, L + .8, .55, DEP + 1.4); kl.add('xam', 0, yM + .6, 0, L - 2, .2, DEP - 1.5); for (let i = 0; i < los.length; i += 4) kl.add('xam', (i - los.length / 2 + 2) * LW, yM + 1.5, 0, 4, 1.8, 4);
    for (let i = 0; i <= los.length; i += 2) for (const s of [1, -1]) kl.add('dong', -L / 2 + i * LW, HT * 2 + 1.5 * F2, s * (DEP / 2 + .3), .3, 3 * F2, .7);
    const gn = new THREE.Group(), gl = new THREE.Group(); kn.xuat(M, gn); kl.xuat(M, gl, 1); G.add(gn, gl); t.thN.push(gn); t.thL.push(gl);
    bienMa(t, G, los, LW, DEP, HT, F2, yM, st, H.gia); t.day[k] = { z, x0, n: los.length, LW, quay: k === 'HH5-2' || k === 'HH6-3' ? -1 : 1 };
    const s = nhan(THREE, 'Dãy ' + k, 74, 22); s.material.depthTest = true; s.position.set(x0 - L / 2 + 6, yM + 8, z); scene.add(s); t.lbTh.push(s) };
  day('HH5-2', 93, 176); day('HH5-3', 125, 176); day('HH6-2', -95, 62); day('HH6-3', -128, 62);
  for (const [n, x, z] of [['River Quarter', 176, 109], ['Park Quarter', 62, -111]]) { const s = nhan(THREE, n, 110, 26); s.material.depthTest = true; s.position.set(x, 33, z); scene.add(s); t.lbTh.push(s) }
  // --- mái vòm công viên, nhà xa, cây, xe
  const vom = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb9c4cc, metalness: .85, roughness: .28, flatShading: true })); vom.scale.set(26, 13, 17); vom.position.set(-125, 0, -22); vom.rotation.y = .4; vom.castShadow = true; scene.add(vom);
  const xa = Gom(); for (let i = 0; i < 90; i++) { const a = rnd() * 6.283, R = 900 + rnd() * 250, h = 8 + rnd() * rnd() * 55; xa.add(i % 3 ? 'san' : 'xam', Math.cos(a) * R, h / 2, Math.sin(a) * R, 14 + rnd() * 26, h, 14 + rnd() * 20) } xa.xuat(M, scene);
  const O = (x, z, a, b, c, d) => x > a && x < b && z > c && z < d;
  cayCoi(scene, (x, z) => O(x, z, -62, -45, -200, 40) || O(x, z, -300, 400, 24, 85) || O(x, z, -50, 47, -24, 30) || O(x, z, -160, -90, -48, 4) || O(x, z, -78, 205, -145, -78) || O(x, z, 52, 400, 78, 145) || O(x, z, -300, 400, -118, -104) || O(x, z, -62, 400, -78, -64) || O(x, z, 90, 105, -90, 40), [TB, TA]);
  t.r.shadowMap.needsUpdate = true;
}
export function locCanh(t, f) {            // f: all | con | B | cc (hai tòa A, B) | th | pc (phối cảnh, không tô màu)
  for (const k in t.vl) { const m = t.vl[k], hot = /^(con|check)/.test(k), s = k.startsWith('con') ? 'con' : 'check'; const mo = f === 'con' && !hot;
    if (m.transparent !== mo) { m.transparent = mo; m.needsUpdate = true } m.opacity = mo ? .13 : 1; m.depthWrite = !mo;
    if (hot) { const pc = f === 'pc'; m.color.set(pc ? THAN[k.at(-1)] : MAU[s]); m.emissive.set(pc ? 0 : MAU[s]) } }
  const cc = f === 'B' || f === 'cc';
  t.units.forEach(u => { const d = u.userData; u.visible = f === 'B' ? !!d.B : f === 'cc' ? !!(d.B || d.A) : f === 'th' ? !!d.th : true; u.castShadow = !(f === 'con' && d.st !== 'con' && d.st !== 'check') });
  t.gB.nong.parent.visible = f !== 'th'; t.gB.lanh.visible = t.gB.khung.visible = f !== 'con'; t.TA.forEach(o => o.visible = f === 'all' || f === 'pc' || f === 'con' || f === 'cc');
  t.thL.forEach(o => o.visible = f !== 'con' && !cc); t.thN.forEach(o => o.visible = !cc); t.lbTh.forEach(o => o.visible = !cc && f !== 'pc'); t.bmN.forEach(o => o.visible = !cc && f !== 'pc'); t.bmL.forEach(o => o.visible = f === 'all' || f === 'th');
  t.r.shadowMap.needsUpdate = true;
}

// ---------- chọn tầng: cắt ngang Sky Tower B, trải mặt bằng thật lên mặt cắt ----------
const anh = {};
function anhXam(src, t) {                  // mặt bằng chuyển xám nhạt để màu chỉ còn nói tình trạng căn
  const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const im = new Image();
  im.onload = () => { c.width = im.naturalWidth; c.height = im.naturalHeight; x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const v = Math.max(a[i], a[i + 1], a[i + 2]), g = v > 150 ? 205 + (v - 150) * .476 : v * 1.36; a[i] = a[i + 1] = a[i + 2] = g } x.putImageData(d, 0, 0); tx.dispose(); tx.needsUpdate = true; t.ve = true };
  im.src = src; return tx;
}
export const canTang = (t, f, toa = t.toa || 'B') => t.units.map(u => u.userData).filter(d => d[toa] && d.f <= f && f < d.f + d.h);
// thông số cắt tầng từng tòa: nhóm, mặt cắt, ảnh mặt bằng, phép đổi toạ độ -> ảnh, co tầng trên
function khungCat(t, toa, f) {
  if (toa === 'A') { const A2 = t.A2, g = A2 && A2.groups.find(g => f >= g.from && f <= g.to), pl = g && A2.plans[g.plan], k = f >= 14 ? [.965, .93] : [1, 1];
    const b = pl && t.kA(pl), uv = b && ((x, z) => [b[0] + (x / k[0] / LEN + .5) * (b[1] - b[0]), 1 - (b[2] + (z / k[1] / (2 * t.ZA) + .5) * (b[3] - b[2]))]);
    return { G: t.gA, cat: t.catA, lb: t.lbA, img: pl && pl.img, uv, k, Z: t.ZA } }
  const pl = t.plans[t.groupOf(f).plan], b = t.khungPl(pl), k = f >= 20 ? [.965, .93] : [1, 1];
  return { G: t.TB, cat: t.cat, lb: t.lbB, img: pl.img, uv: (x, z) => [(b[0] + (x / k[0] / LEN + .5) * (b[1] - b[0])) / 100, 1 - (b[2] + (z / k[1] / (2 * t.ZH) + .5) * (b[3] - b[2])) / 100], k, Z: t.ZH };
}
export function catTang(t, f, gia) {       // f = 0: bỏ cắt; tòa đang chọn: t.toa ('B' | 'A')
  if (t.mc) { t.mc.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material) { if (o.isSprite) o.material.map.dispose(); o.material.dispose() } }); t.mc.parent.remove(t.mc); t.mc = null } t.tam = null;
  const toa = t.toa || 'B'; t.cat.constant = t.catA.constant = 1e4; t.lbB.visible = t.lbA.visible = true;
  t.r.shadowMap.needsUpdate = true; t.NN ||= NhanNgoai.tao(t.box, { chon: ma => { const d = canTang(t, t.fN).find(d => d.ma === ma); if (d) t.onNhan(d) } }); t.fN = f; if (!f) { t.NN.dat('', null); return } const nc = [];
  const K = khungCat(t, toa, f); K.cat.constant = f * FH - .3; K.lb.visible = false;
  const G = t.mc = new THREE.Group(), y = f * FH - .2; t.yN = y + .1; K.G.add(G); t.tam = [];
  const tex = K.img ? (anh[K.img] ||= anhXam(K.img, t)) : null;
  const tam = (pts, yy, mau, op = 1) => { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))), p = g.attributes.position, q = g.attributes.uv; if (tex) for (let i = 0; i < p.count; i++) q.setXY(i, ...K.uv(p.getX(i), -p.getY(i))); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color: mau, toneMapped: false, fog: false, transparent: op < 1, opacity: op })); m.position.y = yy; G.add(m); return m };
  const X = LEN / 2 * K.k[0], Z = K.Z * K.k[1];
  // sàn cắt phủ kín mép khung đồng, lan can, ban công (chỗ thân tòa bị cắt), để mặt bằng nằm khít trong thân tòa
  const san = new THREE.Mesh(new THREE.BoxGeometry(LEN + 3.6, .5, 2 * K.Z + 3.4), new THREE.MeshStandardMaterial({ color: 0x86624e, roughness: .5, metalness: .15, envMapIntensity: .8 })); san.position.y = y - .27; san.receiveShadow = true; G.add(san);
  const vien = new THREE.Mesh(new THREE.BoxGeometry(LEN + 3.7, .14, 2 * K.Z + 3.5), new THREE.MeshStandardMaterial({ color: 0x5a4034, roughness: .6 })); vien.position.y = y - .58; G.add(vien);
  tam([[-X, -Z], [X, -Z], [X, Z], [-X, Z]], y, tex ? 0xffffff : 0xeeebe4);
  for (const d of canTang(t, f, toa)) { const m = tam(d.pts, y + .06, { con: 0x7fe0a6, check: 0xffd566 }[d.st] ?? (tex ? 0xe6e4df : 0xf7f5f0)); m.userData = d; t.tam.push(m);
    const v = [...d.pts, d.pts[0]].map(([x, z]) => new THREE.Vector3(x, y + .14, z)), hot = d.st === 'con' || d.st === 'check'; G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(v), new THREE.LineBasicMaterial({ color: hot ? 0x0b6b39 : 0x5a5148, toneMapped: false })));
    const g = hot && gia(d.ma), n = d.net ? String(d.net).replace('.', ',') + ' m²</i><i>' : ''; nc.push({ ma: d.ma, ten: d.ma.split('-').pop(), phu: n + (g || (d.st === 'ban' ? 'Đã bán' : d.l === 'Căn hộ' ? '' : String(d.l).split(' ')[0])), tt: d.st === 'na' ? '' : d.st, uu: { con: 5, check: 4 }[d.st] || 1, p: d.pts }) }
  t.NN.dat(++lanN, nc, [[[-X, -Z], [X, -Z], [X, Z], [-X, Z]]]); t.NN.chon(t.maChon);
}
// mã căn, giá nằm ngoài mép tòa, có đường gióng vào căn
let lanN = 0; const vN = new THREE.Vector3();
export function xepNhan(t) { if (!t.mc || !t.NN) return; const w = t.box.clientWidth, h = t.box.clientHeight; t.NN.xep(p => { vN.set(p[0], t.yN, p[1]); t.mc.localToWorld(vN).project(t.cam); return [(vN.x + 1) / 2 * w, (1 - vN.y) / 2 * h] }) }

// ---------- biển mã căn thấp tầng: mỗi căn một biển (mã + loại + giá) ở mặt trước, mặt sau; số lô trên mái ----------
function bienMa(t, G, los, LW, DEP, HT, F2, yM, st, gia) {
  const o = []; los.forEach((u, i) => { const x = (i - (los.length - 1) / 2) * LW, them = (ma, y, l) => o.push({ ma, x, y, l, s: st(ma) });
    them(u.tm, HT + .05, 'Shop'); if (u.k === 'sd') { them(u.c3, 2 * HT + F2 / 2, 'Simplex'); them(u.c4, 2 * HT + 2 * F2, 'Duplex') } else them(u.c3, 2 * HT + 1.5 * F2, 'Triplex');
    const a = [u.c3, u.c4].filter(Boolean).map(st); o.push({ lo: u.lo, x, s: a.includes('con') ? 'con' : a.includes('check') ? 'check' : 'na' }) });
  const C = 8, cw = 256, ch = 92, R = Math.ceil(o.length / C), tx = cv(C * cw, R * ch, x => { x.textAlign = 'center'; x.textBaseline = 'middle';
    o.forEach((d, i) => { const X = i % C * cw, Y = (i / C | 0) * ch; x.fillStyle = d.s === 'con' ? '#0c8044' : d.s === 'check' ? '#c98e00' : '#3b4149'; x.fillRect(X, Y, cw, ch); x.fillStyle = '#fff';
      if (d.lo) { x.font = '800 62px "Be Vietnam Pro",sans-serif'; x.fillText('Lô ' + d.lo, X + cw / 2, Y + ch / 2 + 3, cw - 16); return }
      x.font = '800 37px "Be Vietnam Pro",sans-serif'; x.fillText(d.ma, X + cw / 2, Y + 27, cw - 14); x.font = '600 31px "Be Vietnam Pro",sans-serif'; const g = (d.s === 'con' || d.s === 'check') && gia(d.ma);
      x.fillText(d.l + (g ? ' · ' + g : d.s === 'con' ? ' · còn hàng' : d.s === 'check' ? ' · check' : d.s === 'ban' ? ' · đã bán' : ''), X + cw / 2, Y + 66, cw - 14) }) });
  const W = 5.7, Hh = W * ch / cw, mat = new THREE.MeshBasicMaterial({ map: tx, toneMapped: false });
  for (const nong of [true, false]) { const P = [], U = []; o.forEach((d, i) => { if ((d.s === 'con' || d.s === 'check') !== nong) return;
      const u0 = i % C / C + .002, u1 = (i % C + 1) / C - .002, v1 = 1 - ((i / C | 0) + .02) / R, v0 = 1 - ((i / C | 0) + .98) / R;
      for (const s of [1, -1]) { const z = s * (DEP / 2 + 1.28), q = d.lo
          ? [[-W / 2, yM + .8, s * (4.5 + Hh / 2)], [W / 2, yM + .8, s * (4.5 + Hh / 2)], [W / 2, yM + .8, s * (4.5 - Hh / 2)], [-W / 2, yM + .8, s * (4.5 - Hh / 2)]].map(([a, b, c]) => [d.x + a * s, b, c])
          : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [d.x + a * s * W / 2, d.y + b * Hh / 2, z]);
        const w = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k]); U.push(...w[k]) } } });
    if (!P.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    const m = new THREE.Mesh(g, nong ? mat.clone() : mat); G.add(m); if (nong) window.Nhay?.nhip(t.box, b => { m.material.color.setScalar(b ? 1.7 : 1); t.ve = true });   // biển căn còn hàng, check nháy (anh Hiếu 31/12/2026)
    (nong ? t.bmN : t.bmL).push(m) }
}
