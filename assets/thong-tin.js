// Album ảnh trong khung thông tin dự án: <figure class="al" data-anh="url|chú thích;url|chú thích"></figure>
// Bấm ảnh nhỏ để đổi ảnh lớn; bấm ảnh lớn thì phát sự kiện "xem-anh" {src, ten} cho trang tự phóng to.
document.querySelectorAll('.tq .al[data-anh]').forEach(f => {
  const ds = f.dataset.anh.split(';').map(x => x.trim().split('|')), to = document.createElement('button'), im = new Image, cap = document.createElement('figcaption'), nho = document.createElement('div'); let cu = 0;
  to.type = 'button'; to.className = 'to'; to.append(im); nho.className = 'nho';
  const dat = i => { cu = i; im.src = ds[i][0]; im.alt = ds[i][1]; to.setAttribute('aria-label', 'Phóng to ảnh ' + ds[i][1]); cap.textContent = ds[i][1]; [...nho.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)) };
  ds.forEach(([u, t], i) => { const b = document.createElement('button'), n = new Image; b.type = 'button'; b.setAttribute('aria-label', t); n.loading = 'lazy'; n.alt = ''; n.src = u; b.append(n); b.onclick = () => dat(i); nho.append(b) });
  to.onclick = () => dispatchEvent(new CustomEvent('xem-anh', { detail: { src: ds[cu][0], ten: ds[cu][1], tu: to } })); f.append(to, cap); if (ds.length > 1) f.append(nho); dat(0);
});
