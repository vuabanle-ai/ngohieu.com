// Hình ảnh Vinhomes Hải Vân Bay: album phối cảnh chủ đầu tư (nút "Hình ảnh") + ảnh minh họa trên thẻ căn.
// Ảnh lấy từ thư mục phối cảnh dự án (Drive), đã bỏ ảnh có logo đại lý. Ảnh lớn: pc/<tên>.jpg, ảnh nhẹ: pc/<tên>-nho.webp
const GAL = [
  ['tong-the', 'Tổng thể Vinhomes Hải Vân Bay'],
  ['dao-ngoc-vinh-may', 'Vịnh Mây và bờ biển Đảo Ngọc'],
  ['vinh-may-dao-ngoc', 'Vịnh Mây hướng về Đảo Ngọc'],
  ['tong-the-bach-van', 'Tổng thể khu Bạch Vân'],
  ['bach-van-view-bien', 'Bạch Vân nhìn ra biển'],
  ['bv-dong-duong', 'Bạch Vân · kiến trúc Đông Dương'],
  ['bv-nhat', 'Bạch Vân · kiến trúc Nhật'],
  ['bv-view-suoi', 'Bạch Vân · dãy nhà view suối'],
  ['bv-view-suoi-2', 'Bạch Vân · hồ cảnh quan và cầu'],
  ['noi-that-1', 'Nội thất phòng ngủ view biển'],
  ['noi-that-2', 'Nội thất phòng khách view biển']
];
// Ảnh trên thẻ căn theo phân khu (Bạch Vân theo loại căn). Đây là phối cảnh minh họa phân khu, không phải mẫu nhà của riêng căn.
const ANH = { DN: 'tong-the', VM: 'vinh-may-dao-ngoc', BV: { Y: 'bv-view-suoi-2', P: 'bv-nhat', K: 'bv-dong-duong' } };
const $ = id => document.getElementById(id);
let cur = null;
window.anhCan = L => {
  const a = ANH[L.zone]; cur = typeof a === 'string' ? a : (a && (a[L.t] || a.Y)) || 'tong-the';
  const g = GAL.find(x => x[0] === cur);
  const im = $('cImg'); im.src = 'pc/' + cur + '-nho.webp'; im.alt = g ? g[1] + ' (ảnh minh họa)' : '';
  $('cCap').textContent = g ? g[1] + ' · ảnh minh họa' : '';
};
const gal = $('gal'), strip = $('strip');
strip.innerHTML = GAL.map(([f, t]) => `<figure><img loading="lazy" src="pc/${f}-nho.webp" data-net="pc/${f}.jpg" alt="${t}"><figcaption>${t}</figcaption></figure>`).join('');
const idx = () => Math.max(0, Math.min(GAL.length - 1, Math.round(strip.scrollLeft / strip.clientWidth)));
const net = i => { const im = strip.children[i]?.querySelector('img'); if (im && im.dataset.net && !im.dataset.ok) { im.dataset.ok = 1; const n = new Image(); n.onload = () => im.src = n.src; n.src = im.dataset.net } };
strip.addEventListener('scroll', () => net(idx()), { passive: true });
const open = f => { gal.classList.add('show'); const i = Math.max(0, GAL.findIndex(g => g[0] === f)); strip.children[i].scrollIntoView({ inline: 'center' }); net(i); window.__track && window.__track('xem_anh', { img: GAL[i][0] }) };
const step = d => { const w = strip.clientWidth; strip.scrollTo({ left: (idx() + d) * w, behavior: 'smooth' }) };
$('bGal').onclick = () => open();
$('cImg').onclick = $('cPic').onclick = () => open(cur);
$('galX').onclick = () => gal.classList.remove('show');
$('gPrev').onclick = () => step(-1); $('gNext').onclick = () => step(1);
$('gDl').onclick = async () => {
  const g = GAL[idx()], url = 'pc/' + g[0] + '.jpg', name = 'Vinhomes-Hai-Van-Bay-' + g[0] + '.jpg';
  window.__track && window.__track('tai_anh', { img: g[0] });
  try {
    const blob = await (await fetch(url)).blob(), file = new File([blob], name, { type: 'image/jpeg' });
    if (navigator.maxTouchPoints > 1 && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: g[1] }); return }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500);
  } catch (e) { if (e && e.name === 'AbortError') return; location.href = url }
};
addEventListener('keydown', e => { if (!gal.classList.contains('show')) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); if (e.key === 'Escape') gal.classList.remove('show') });
