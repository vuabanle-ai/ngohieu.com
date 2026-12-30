// Nút trái tim trên thẻ dự án (anh Hiếu yêu cầu 30/12/2026): sales bấm tim dự án mình quan tâm bán; sau khi đăng nhập,
// dự án đã tim xếp lên đầu nhóm của nó (Đang bán, Mới mở bán…), dự án còn lại giữ thứ tự bình thường.
// - Nạp (không defer) trước mã vẽ thẻ ở trang chủ và /du-an/. Thẻ phải có data-id. Mã vẽ thẻ gọi timTruoc(a, b) khi xếp.
// - Lưu trên máy (nh_tim) và theo tài khoản (Firestore users/{uid}.tim) qua window.NHTV của assets/cua-dang-ky.js.
(() => {
  const kho = { get: k => { try { return localStorage.getItem(k) } catch (_) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (_) {} } };
  let T; try { T = new Set(JSON.parse(kho.get('nh_tim') || '[]')) } catch (_) { T = new Set() }
  const vao = () => kho.get('nh_thanh_vien') === '1';
  const diem = id => vao() && T.has(id) ? 0 : 1;
  window.timTruoc = (a, b) => diem(a.id) - diem(b.id);
  window.timCo = id => T.has(id);                    // nút lọc "Dự án yêu thích" ở trang chủ
  const doi = () => dispatchEvent(new Event('nh-tim'));

  const st = document.createElement('style');
  st.textContent = `.pcard .ph{position:relative}.pcard .tags{padding-right:44px}
.tim{position:absolute;top:8px;right:8px;z-index:2;width:38px;height:38px;border:0;border-radius:50%;padding:8px;background:rgba(255,255,255,.94);color:#4b5157;box-shadow:0 2px 8px rgba(0,0,0,.24);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s}
.tim::after{content:"";position:absolute;inset:-6px}.tim:active{transform:scale(.88)}.tim svg{display:block;width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}
.tim:hover,.tim.on{color:#e31b23}.tim.on svg{fill:currentColor}.tim:focus-visible{outline:3px solid #e31b23;outline-offset:2px}
@media(max-width:520px){.tim{top:6px;right:6px;width:34px;height:34px;padding:7px}.tim svg{width:20px;height:20px}.pcard .tags{padding-right:36px}}
#timBao{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9000;width:max-content;max-width:calc(100vw - 24px);display:flex;align-items:center;gap:12px;background:#24272b;color:#fff;border-radius:14px;padding:11px 14px;font:600 14.5px/1.4 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}#timBao[hidden]{display:none}
#timBao button{flex:none;border:0;border-radius:10px;background:#e31b23;color:#fff;font:inherit;font-weight:700;padding:8px 12px;cursor:pointer}`;
  document.head.appendChild(st);

  let hen;
  function bao(chu, nut) {
    let b = document.getElementById('timBao');
    if (!b) { b = document.createElement('div'); b.id = 'timBao'; b.setAttribute('role', 'status'); document.body.appendChild(b) }
    b.textContent = ''; const s = document.createElement('span'); s.textContent = chu; b.append(s);
    if (nut) { const n = document.createElement('button'); n.type = 'button'; n.textContent = 'Đăng nhập'; n.onclick = () => { b.hidden = true; nut() }; b.append(n) }
    b.hidden = false; clearTimeout(hen); hen = setTimeout(() => b.hidden = true, nut ? 7000 : 3500);
  }
  const khung = () => document.querySelectorAll('.fgrid,#grid');
  const ten = a => (a.querySelector('h3') || {}).textContent || 'Dự án';
  function gan() {                                   // gắn nút, tô màu
    khung().forEach(k => k.querySelectorAll('.pcard[data-id]').forEach(a => {
      let b = a.querySelector('.tim');
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'tim'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3 15.2 3 8.9A4.9 4.9 0 0 1 12 6.2a4.9 4.9 0 0 1 9 2.7C21 15.2 12 20.5 12 20.5z"/></svg>'; a.querySelector('.ph').append(b) }
      const on = T.has(a.dataset.id); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Bỏ quan tâm ' : 'Quan tâm bán ') + ten(a));
    }));
  }
  const AZ = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
  function xep() {                                   // xếp lại thẻ đang có; ô tìm đang gõ thì giữ thứ tự kết quả
    const q = document.getElementById('hq') || document.getElementById('q'); if (q && q.value.trim()) return;
    khung().forEach(k => {
      const L = [...k.querySelectorAll(':scope>.pcard[data-id]')];
      const M = [...L].sort((a, b) => diem(a.dataset.id) - diem(b.dataset.id) || AZ.compare(ten(a), ten(b)));
      if (M.some((a, i) => a !== L[i])) k.append(...M);
    });
  }
  // Đồng bộ theo tài khoản. Máy chủ chưa nhận thì tim vẫn giữ trên máy này, lần sau gửi lại.
  async function dongBo(gop) {
    if (!vao() || !window.NHTV) return;
    try {
      const { F, auth, db } = await NHTV.fb(), u = auth.currentUser; if (!u) return;
      const r = F.doc(db, 'users', u.uid), doi = kho.get('nh_tim_doi') === '1';
      if (gop || !doi) {
        const s = await F.getDoc(r), t = s.exists() && Array.isArray(s.data().tim) ? s.data().tim : [];
        if (gop) t.forEach(x => T.add(x)); else if (s.exists() && s.data().tim) T = new Set(t);
        kho.set('nh_tim', JSON.stringify([...T])); gan(); xep(); doi();
      }
      if (gop || doi) { const g = JSON.stringify([...T]); await F.setDoc(r, { phone: '+' + u.email.split('@')[0], tim: [...T] }, { merge: true }); if (g === JSON.stringify([...T])) kho.set('nh_tim_doi', '') }
    } catch (_) {}
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.tim'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const a = b.closest('.pcard'), id = a.dataset.id, on = !T.has(id), n = ten(a);
    on ? T.add(id) : T.delete(id); kho.set('nh_tim', JSON.stringify([...T])); kho.set('nh_tim_doi', '1'); gan(); doi();
    if (vao()) { xep(); bao(on ? `Đã đưa ${n} lên đầu danh sách` : `Đã bỏ quan tâm ${n}`); dongBo() }
    else if (on) bao(`Đã lưu ${n}. Đăng nhập để dự án này lên đầu danh sách.`, window.NHTV && (() => NHTV.mo()));
    else bao(`Đã bỏ quan tâm ${n}`);
  }, true);
  addEventListener('nh-dang-nhap', () => { gan(); xep(); if (T.size) bao('Dự án anh/chị quan tâm đã lên đầu danh sách'); dongBo(true) });

  const chay = () => { gan(); xep(); khung().forEach(k => new MutationObserver(gan).observe(k, { childList: true })) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chay); else chay();
  addEventListener('load', () => setTimeout(dongBo, 1500, false));
})();
