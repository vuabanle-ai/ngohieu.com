// Các tòa chung cư, khách sạn, văn phòng quanh dự án trong Vinhomes Global Gate Cổ Loa, dựng khối 3D (quanh.json, mt-*.webp: tools/co_loa_quanh.py).
// Dùng chung cho mọi sa bàn three.js trong khu: taoQuanh({ scene, r, can, ve, nang, bo, vo }). ve(x, z): mét trên bản đồ khu -> cảnh; nang: véc-tơ hướng nắng; bo: mảng dự án không dựng;
// vo: dự án của chính trang: chỉ dựng vỏ mặt ngoài vào nhóm `vo` (không nhãn, không bắt bấm) để trang tự bật khi xem toàn cảnh, tắt khi cắt tầng, lọc căn.
import * as THREE from 'three';
const GOC = '/du-an/Vinhomes-Global-Gate-Co-Loa/quanh/', V = '4';
const anh2 = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return new THREE.CanvasTexture(c) };
const VE = {
  // Lumière Essence Peak: đúng mặt đứng của trang dự án (sa-ban.js, MD): 4 nhịp 14,4 m x 4 tầng 13,4 m
  ep: [14.4, 13.4, () => anh2(1024, 1024, (x,w,h)=>{const c=w/4,r=h/4;x.fillStyle='#4a4e54';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const X=i*c,Y=j*r,b=(i+j)%2;
 const g=x.createLinearGradient(0,Y,0,Y+r);g.addColorStop(0,'#8fa9b8');g.addColorStop(.45,'#5d7786');g.addColorStop(1,'#3d525f');
 if(i%2){x.fillStyle='#2b3036';x.fillRect(X+14,Y+18,c-28,r-30);x.fillStyle=g;x.fillRect(X+26,Y+30,c-52,r-78);x.fillStyle=(i*7+j*5)%4?'#e9c88a':'#f6dfae';x.globalAlpha=(i+j*3)%3?.16:.5;x.fillRect(X+26,Y+30,c-52,r-78);x.globalAlpha=1;x.fillStyle='#9db3bf';x.globalAlpha=.75;x.fillRect(X+10,Y+r-92,c-20,66);x.globalAlpha=1;x.fillStyle='#c9a36a';x.fillRect(X+8,Y+r-98,c-16,7);x.fillStyle='#22262b';x.fillRect(X+c/2-3,Y+30,6,r-120)}
 else{x.fillStyle=g;x.fillRect(X+(b?30:44),Y+30,c-(b?60:88),r-62);x.fillStyle='#dfeaf0';x.globalAlpha=.22;x.beginPath();x.moveTo(X+60,Y+30);x.lineTo(X+120,Y+30);x.lineTo(X+70,Y+r-32);x.lineTo(X+44,Y+r-32);x.fill();x.globalAlpha=1;x.fillStyle='#2a2f34';x.fillRect(X+c/2-4,Y+30,8,r-62);x.fillRect(X+30,Y+r*.62,c-60,6)}
 x.fillStyle='#6a6e74';x.fillRect(X,Y+r-14,c,14)}
 x.fillStyle='#b98d52';for(const i of[0,2])x.fillRect(i*c-5+(i?0:5),0,9,h)})],
  // khối đế thương mại sáng đèn: 12 m x 1 tầng 4,5 m
  de: [12, 9, () => anh2(256, 256, (x, w, h) => { x.fillStyle = '#7b5c3d'; x.fillRect(0, 0, w, h); for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const g = x.createLinearGradient(0, j * 128, 0, j * 128 + 128); g.addColorStop(0, '#ffe3a8'); g.addColorStop(1, '#b98a55'); x.fillStyle = g; x.fillRect(i * 85 + 6, j * 128 + 20, 73, 96) } })],
};
const dt = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0) / 2;
const no = (p, d) => p.map((b, i) => { const n = p.length, a = p[(i + n - 1) % n], c = p[(i + 1) % n], u = dv(a, b), v = dv(b, c), k = Math.max(.35, 1 + u[0] * v[0] + u[1] * v[1]); return [b[0] + d * (u[1] + v[1]) / k, b[1] - d * (u[0] + v[0]) / k] });
const dv = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
const loiBao = q => { q = q.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), nua = q => { const s = []; for (const p of q) { while (s.length > 1 && c(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p) } s.pop(); return s }; return [...nua(q), ...nua(q.slice().reverse())] };
function khoi() {
  const P = [], N = [], U = []; const o = {
    // tường: mỗi mảng tường đi liền u theo mét, v theo chiều cao; p0 -> p1 cho phép loe
    tuong(p0, y0, p1, y1, rong, cao, loc) { let s = 0; p0.forEach((a, i) => { const j = (i + 1) % p0.length, b = p0[j], A = p1[i], B = p1[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .02) return; const [x, z] = dv(a, b); if (loc && !loc(z, -x)) return; const u0 = s / rong, u1 = (s + L) / rong, v0 = y0 / cao, v1 = y1 / cao;
      for (const [q, y, u, v] of [[a, y0, u0, v0], [B, y1, u1, v1], [b, y0, u1, v0], [a, y0, u0, v0], [A, y1, u0, v1], [B, y1, u1, v1]]) { P.push(q[0], y, q[1]); N.push(z, 0, -x); U.push(u, v) } s += L }); return o },
    mat(p, y) { const v = p.map(a => new THREE.Vector2(a[0], a[1])); for (const t of THREE.ShapeUtils.triangulateShape(v, [])) for (const i of [t[0], t[2], t[1]]) { P.push(v[i].x, y, v[i].y); N.push(0, 1, 0); U.push(0, 0) } return o },
    hinh() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g } }; return o;
}
export async function taoQuanh({ scene, r, can, ve, nang, bo = [], vo = [] }) {
  const D = await (await fetch(GOC + 'quanh.json?v=' + V)).json(), G = new THREE.Group(), AN = Math.min(8, r.capabilities.getMaxAnisotropy()), tai = new THREE.TextureLoader(), VL = {}, VO = new THREE.Group(); let NH = G; scene.add(G, VO);
  const lam = o => new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...o }), mMai = lam({ color: 0x8d9396 }), mVien = lam({ color: 0xa88455 }), mKt = lam({ color: 0x62676b }), mBe = lam({ color: 0xc9cac6 }), mSan = lam({ color: 0xd8d4cc }), mDen = new THREE.MeshBasicMaterial({ color: 0xf3cf86 });
  const mBong = new THREE.MeshBasicMaterial({ color: 0x10181c, transparent: true, opacity: .2, depthWrite: false, stencilWrite: false });
  const vatLieu = mt => mt === 'be' ? mBe : VL[mt] || (VL[mt] = (() => { const m = lam({ color: mt[0] === 'k' || mt === 'ep' ? 0xffffff : ['conti', 'prime', 'mga'].includes(mt) ? 0xf4f4f4 : 0xd2d2d2 }); let t; if (VE[mt]) { t = VE[mt][2]() } else { m.visible = false; t = tai.load(`${GOC}mt-${mt}.webp?v=${V}`, () => { m.visible = true; can() }, undefined, () => { m.map = null; m.color.set(0x7d858b); m.visible = m.needsUpdate = true; can() }) }
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = D.o[mt] ? THREE.RepeatWrapping : THREE.MirroredRepeatWrapping; t.wrapT = VE[mt] || D.o[mt] ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = AN; m.map = t; return m })());
  const bam = [], DA = {}, them = (g, m, da) => { const k = new THREE.Mesh(g, m); if (NH === G) k.userData.da = da; NH.add(k); return k };
  // tường kính khách sạn, văn phòng: mặt quay về phía -X của bản đồ khu ăn nắng chiều nên màu vàng, các mặt khác kính xanh
  const g0 = ve(0, 0), g1 = ve(-1, 0), gx = g1[0] - g0[0], gz = g1[1] - g0[1], vang = (x, z) => (x * gx + z * gz) / Math.hypot(gx, gz) > .6;
  const kinh = (p0, y0, p1, y1, da) => { const [a, b] = D.o.ks; bam.push(them(khoi().tuong(p0, y0, p1, y1, a, b, (x, z) => !vang(x, z)).hinh(), vatLieu('ks'), da), them(khoi().tuong(p0, y0, p1, y1, a, b, vang).hinh(), vatLieu('ks-vang'), da)) };
  const san = (p, y, da) => { const q = no(p, 3); them(khoi().tuong(q, y, q, y + 1, 9, 9).mat(q, y + 1).mat(q, y).hinh(), mBe, da) };
  for (const t of D.toa) { if (bo.includes(t.da)) continue; const rieng = vo.includes(t.da); NH = rieng ? VO : G; let p = t.p.map(q => ve(...q)); if (dt(p) < 0) p.reverse(); const h = t.h, [rg, ca] = VE[t.mt] || D.o[t.mt] || [D.rong[t.mt] || 9, h], d = rieng ? {} : DA[t.da] || (DA[t.da] = { ma: t.da, ten: D.da[t.da][0], url: D.da[t.da][1], mo: D.da[t.da][2], toa: [], x: 0, z: 0, n: 0, h: 0 });
    if (t.mt === 'ks') kinh(p, 0, p, h, t.da); else bam.push(them(khoi().tuong(p, 0, p, h, rg, ca).hinh(), vatLieu(t.mt), t.da)); bam.push(them(khoi().mat(p, h).hinh(), mMai, t.da));
    if (t.mt === 'ks') { kinh(p, h, p, h + 3.5, t.da); const kt = no(p, -4); if (dt(kt) > 40 && dt(kt) < dt(p)) them(khoi().tuong(kt, h, kt, h + 3, 9, 9).mat(kt, h + 3).hinh(), mKt, t.da);
      // tầng sky lounge sáng đèn giữa hai mái loe
      for (const k of t.dai || []) { const y = h * k, q = no(p, 2.8), d = no(p, .25); kinh(no(p, .1), y - 9, q, y, t.da); san(p, y, t.da); them(khoi().tuong(d, y + 1, d, y + 6, 9, 9).hinh(), mDen, t.da); san(p, y + 6, t.da); kinh(q, y + 7, no(p, .1), y + 17, t.da) }
      if (t.de) { const q = no(p, 2.8), d = no(p, .25); them(khoi().tuong(d, 0, d, 11, 9, 9).hinh(), mDen, t.da); san(p, 11, t.da); kinh(q, 12, no(p, .1), 21, t.da) } }
    else if (t.mt === 'de') { for (let y = 4.5; y <= h + .1; y += 4.6) san(no(p, -1), y - .5, t.da) }
    else if (t.mt !== 'be') { if (t.mt === 'ep') { const s = khoi(), q = no(p, .28); for (let y = 5.4 + 3.35; y < h - 1; y += 3.35) s.tuong(q, y - .26, q, y + .02, 9, 9).mat(q, y + .02); them(s.hinh(), mSan, t.da) } const v = no(p, .5), tr = no(p, -.3); them(khoi().tuong(v, h - .8, v, h + 4, 9, 9).tuong(tr, h, tr, h + 4, 9, 9).hinh(), mVien, t.da); const kt = no(p, -4.5); if (dt(kt) > 60 && dt(kt) < dt(p)) them(khoi().tuong(kt, h, kt, h + 3.2, 9, 9).mat(kt, h + 3.2).hinh(), mKt, t.da) }
    if (nang) { const kx = -nang.x / nang.y * h, kz = -nang.z / nang.y * h, b = loiBao([...p, ...p.map(q => [q[0] + kx, q[1] + kz])]), m = new THREE.Mesh(khoi().mat(dt(b) < 0 ? b.reverse() : b, .03).hinh(), mBong); m.renderOrder = -6; m.userData.bong = t.da; NH.add(m) }
    if (rieng) continue;
    const x = p.reduce((s, q) => s + q[0], 0) / p.length, z = p.reduce((s, q) => s + q[1], 0) / p.length; if (t.mt !== 'de' && t.mt !== 'be') { d.x += x; d.z += z; d.n++; d.h = Math.max(d.h, h) } if (t.ten && t.mt !== 'de') d.toa.push({ ten: t.ten, x, y: h + 9, z }) }
  NH = G; for (const m of VO.children) { const i = bam.indexOf(m); if (i >= 0) bam.splice(i, 1) }
  // sân trước tổ hợp khách sạn, văn phòng: che ảnh phối cảnh in phẳng trên bản đồ khu, vẽ sân lát, thảm cỏ và cây minh họa
  if (!bo.includes('ks')) { const [x0, z0, x1, z1] = D.san, t = anh2(1024, 1024 * (z1 - z0) / (x1 - x0) | 0, (x, w, h) => { x.fillStyle = '#d9d3c6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9c2b3'; x.lineWidth = 2; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke() } for (let i = 0; i < h; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke() }
      const co = (a, b, c, d) => { x.fillStyle = '#8fb06a'; x.beginPath(); x.roundRect(a * w, b * h, c * w, d * h, 26); x.fill() }; co(.03, .04, .44, .2); co(.53, .04, .44, .2); co(.03, .78, .44, .18); co(.53, .78, .44, .18); x.fillStyle = '#7fbccb'; x.beginPath(); x.roundRect(w * .36, h * .1, w * .28, h * .09, 40); x.fill() }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = AN;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].flatMap(q => { const [a, b] = ve(...q); return [a, .01, b] }), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = -7; G.add(m);
    const C = []; for (let i = 0; i < 22; i++) for (const k of [.035, .22, .8, .965]) C.push([x0 + (x1 - x0) * (.04 + i * .0438), z0 + (z1 - z0) * k, 1 + (i * 7 + k * 40 | 0) % 5 * .12]);
    const c = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(3.1, 1), new THREE.MeshLambertMaterial({ color: 0x55803f }), C.length), M = new THREE.Matrix4(); C.forEach(([x, z, k], i) => { const [a, b] = ve(x, z); M.makeScale(k, k * 1.25, k).setPosition(a, 4.4 * k, b); c.setMatrixAt(i, M) }); G.add(c) }
  for (const d of Object.values(DA)) { d.x /= d.n; d.z /= d.n } can();
  return { G, vo: VO, da: DA, bam: ray => { const k = ray.intersectObjects(bam, false)[0]; return k ? { d: k.distance, da: DA[k.object.userData.da] } : null } };
}
