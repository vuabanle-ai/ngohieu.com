// Tổng mặt bằng Vinhomes Ocean Park 1 ốp lên ảnh vệ tinh cho sa bàn chung cư assets/sa-ban-cc.js (tuỳ chọn `them`).
// Ảnh nen.webp (cả khu) và gan.webp (vùng phía bắc nét hơn) cùng 4 góc theo mét cảnh The Senique (vin1.json, tools/senique_vin1.py).
// Cách gọi: moTrang({ ..., them: c => import('/du-an/The-Senique/vin1/nen-cc.js?v=1').then(m => m.nenVin1(c)) })
const THU = '/du-an/The-Senique/vin1/', TAM = [11794351, 2392034], KS = 1 / Math.cos(21.0013 * Math.PI / 180);
export async function nenVin1({ THREE, scene, r, can, met }) {
  const D = await (await fetch(THU + 'vin1.json?v=2')).json(), G = new THREE.Group(), tai = new THREE.TextureLoader(), an = Math.min(8, r.capabilities.getMaxAnisotropy());
  const ve = ([x, z]) => met(TAM[0] + x * KS, TAM[1] - z * KS);
  D.nen.forEach((n, i) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(n.g.flatMap(p => { const [x, z] = ve(p); return [x, 0, z] }), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xf4f4f2, toneMapped: false, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.position.y = -.2 + i * .05; m.renderOrder = -1.6 + i * .05; m.visible = false; G.add(m);
    tai.load(THU + n.u + '?v=2', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; m.material.map = t; m.material.needsUpdate = true; m.visible = true; can() }) });
  scene.add(G); let bat = true;
  return { ve() {}, bat: () => bat, doi(on) { bat = !!on; G.visible = bat; can() } };
}
