// Thu nhỏ chữ trong thẻ dự án nhiều chữ để mọi thẻ cao bằng nhau (đi cùng the-deu.css). Đọc hết rồi mới ghi, không gây giật.
(() => {
  const O = [...document.querySelectorAll('.fgrid,#grid')], NHO = .78;
  const vua = () => {
    let L = O.flatMap(o => [...o.querySelectorAll('.pcard .bd')]);
    L.forEach(b => { b.style.removeProperty('--k'); b.classList.remove('gon', 'gon2') });
    for (let k = .96; L.length && k >= NHO; k -= .04) {
      L = L.filter(b => b.clientHeight && b.scrollHeight > b.clientHeight + 1);
      L.forEach(b => b.style.setProperty('--k', k.toFixed(2)));
    }
    for (const c of ['gon', 'gon2']) L.filter(b => b.clientHeight && b.scrollHeight > b.clientHeight + 1).forEach(b => b.classList.add(c));
  };
  let r = 0; const hen = () => { cancelAnimationFrame(r); r = requestAnimationFrame(vua) };
  O.forEach(o => new MutationObserver(hen).observe(o, { childList: true }));
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; hen() } });
  document.fonts && document.fonts.ready.then(hen);
  vua();
})();
