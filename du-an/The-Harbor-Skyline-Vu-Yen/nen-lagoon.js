// Lớp nền nét phân khu The Lagoon (sơ đồ tiện ích chủ đầu tư) trải lên tổng mặt bằng; phép đặt ở `lagoon` trong hinh-3d.json. Gọi qua `them` của trang-cc.js.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
export async function nenLagoon({ scene, r, can }, N, url) {
  const [a, b, c, d, e, f] = N.m, P = (u, v) => [a * u + b * v + c, .22, d * u + e * v + f], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...P(0, 0), ...P(N.w, 0), ...P(N.w, N.h), ...P(0, N.h)], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const t = new THREE.TextureLoader().load(url, () => can()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r.capabilities.getMaxAnisotropy();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2.4 })); m.renderOrder = 1; scene.add(m); can();
}
