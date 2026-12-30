// Nút Đăng ký / Đăng nhập ở đầu trang (anh Hiếu yêu cầu 31/12/2026, thay nút Mở sa bàn 3D).
// Khung nhập liệu và Firebase dùng chung window.NHTV của assets/cua-dang-ky.js. Đăng nhập rồi thì nút thành "Thành viên", bấm ra tên và Đăng xuất.
(() => {
  const nut = document.getElementById('nutTV'); if (!nut) return;
  const VAO = 'nh_thanh_vien', MO = 'nh_mo_khung';
  const kho = { get: k => { try { return localStorage.getItem(k) } catch (_) { return null } }, del: k => { try { localStorage.removeItem(k) } catch (_) {} } };
  const vao = () => kho.get(VAO) === '1';
  const ve = () => {
    const v = vao(); nut.classList.toggle('vao', v); nut.setAttribute('aria-label', v ? 'Tài khoản thành viên' : 'Đăng ký / Đăng nhập thành viên');
    if (v) nut.setAttribute('aria-expanded', String(!!bang)); else nut.removeAttribute('aria-expanded');
  };
  let bang = null;
  const dong = () => { if (bang) { bang.remove(); bang = null; ve() } };
  const cho = async () => { for (let i = 0; i < 40 && !window.NHTV; i++) await new Promise(r => setTimeout(r, 150)); return window.NHTV };
  function khung(ten, mo, chu, lam) {
    dong(); bang = document.createElement('div'); bang.id = 'tvBang'; bang.setAttribute('role', 'dialog'); bang.setAttribute('aria-label', 'Tài khoản thành viên');
    const b = document.createElement('b'), p = document.createElement('p'), n = document.createElement('button');
    b.textContent = ten; p.textContent = mo; n.type = 'button'; n.textContent = chu; n.onclick = () => lam(n); bang.append(b, p, n);
    const r = nut.getBoundingClientRect(); bang.style.top = r.bottom + 8 + 'px'; bang.style.right = Math.max(12, document.documentElement.clientWidth - r.right) + 'px';
    document.body.appendChild(bang); ve(); n.focus({ preventScroll: true });
  }
  const loiMang = () => khung('Chưa kết nối được', 'Mạng đang chập chờn, anh/chị kiểm tra kết nối rồi thử lại.', 'Thử lại', () => { dong(); moKhung() });
  async function moKhung() {
    if (nut.getAttribute('aria-busy') === 'true') return;
    nut.setAttribute('aria-busy', 'true');
    try { const T = await cho(); if (!T || await T.mo() === false) loiMang() } finally { nut.removeAttribute('aria-busy') }
  }
  // Máy còn nhớ là thành viên nhưng phiên đã hết: tải lại trang rồi mở khung đăng nhập
  const moLai = () => { kho.del(VAO); try { sessionStorage.setItem(MO, '1') } catch (_) {} location.reload() };
  async function taiKhoan() {
    if (nut.getAttribute('aria-busy') === 'true') return;
    nut.setAttribute('aria-busy', 'true');
    try {
      const T = await cho(), { A, auth } = await T.fb(), u = auth.currentUser;
      if (!u) return moLai();
      khung(u.displayName || 'Thành viên', 'Đã đăng nhập Chợ Dự Án', 'Đăng xuất', async n => {
        n.disabled = true;
        try { await A.signOut(auth); kho.del(VAO); location.reload() } catch (_) { n.disabled = false; n.textContent = 'Chưa được, thử lại' }
      });
    } catch (_) { loiMang() } finally { nut.removeAttribute('aria-busy') }
  }
  nut.addEventListener('click', () => { if (bang) dong(); else if (vao()) taiKhoan(); else moKhung() });
  document.addEventListener('click', e => { if (bang && !bang.contains(e.target) && !nut.contains(e.target)) dong() });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && bang) { dong(); nut.focus() } });
  addEventListener('resize', dong);
  addEventListener('nh-dang-nhap', ve);
  addEventListener('storage', e => { if (e.key === VAO) ve() });
  ve();
  try { if (sessionStorage.getItem(MO)) { sessionStorage.removeItem(MO); if (!vao()) moKhung() } } catch (_) {}
})();
