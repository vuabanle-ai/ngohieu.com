// Nền mặt bằng Vinhomes Vũ Yên của chủ đầu tư cho sa bàn (thay ảnh vệ tinh). Dựng bằng tools/harbor_skyline_nen_dao.py.
// nen-dao.webp: cả đảo và sông; nen-phoi-canh.webp: phối cảnh nhìn từ trên quanh dự án. Trả { ve, doi(bật/tắt), bat }.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
const V = '?v=1', THU = '/du-an/The-Harbor-Skyline-Vu-Yen/';
export function nenDao({ scene, r, can }) {
  let bat = true; const G = new THREE.Group(), tai = new THREE.TextureLoader(), an = r.capabilities.getMaxAnisotropy(), mu = scene.fog && [scene.fog.color.getHex(), scene.fog.near, scene.fog.far], dia = scene.children.find(m => m.geometry && m.geometry.type === 'CircleGeometry'), mauDia = dia && dia.material.color.getHex();
  scene.add(G);
  const anh = u => { const t = tai.load(THU + u + V, () => can()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = an; return t };
  const luoi = (hang, y, map, them) => { const p = [], uv = [], ix = []; hang.forEach(([v, a, b], i) => { p.push(a[0], y, a[1], b[0], y, b[1]); uv.push(0, 1 - v, 1, 1 - v); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1) } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, ...them })); G.add(m); return m };
  const [mapDao, mapPC] = [anh('nen-dao.webp'), anh('nen-phoi-canh.webp')];
  fetch(THU + 'nen-dao.json' + V).then(x => x.json()).then(j => { const [x0, z0, x1, z1] = j.dao;
    luoi([[0, [x0, z0], [x1, z0]], [1, [x0, z1], [x1, z1]]], -.2, mapDao, { polygonOffsetFactor: -1 }).renderOrder = -1.5;
    // nền trong suốt vẽ trước tổng mặt bằng dự án: để transparent = false, hoà mép bằng CustomBlending
    luoi(j.pc, 0, mapPC, { polygonOffsetFactor: -1.5, depthWrite: false, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }).renderOrder = -1.4; can() }).catch(e => console.warn('nền đảo Vũ Yên', e));
  const dat = () => { G.visible = bat; if (dia) dia.material.color.set(bat ? 0x889a6b : mauDia); if (mu) { scene.fog.color.set(bat ? 0xe3edf2 : mu[0]); scene.fog.near = bat ? 2600 : mu[1]; scene.fog.far = bat ? 7200 : mu[2] } }; dat();
  // ô ảnh vệ tinh (PlaneGeometry, renderOrder -5, -4, -2 theo `vt` của trang) ẩn khi đang xem mặt bằng
  const ve = () => { for (const m of scene.children) if (m.isMesh && m.renderOrder <= -2 && m.geometry.type === 'PlaneGeometry') m.visible = !bat };
  return { ve, bat: () => bat, doi(on) { bat = !!on; dat(); can() } };
}
