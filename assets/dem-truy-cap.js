// Bộ đếm truy cập choduan.com (ẩn danh, không thu thông tin cá nhân).
// Mỗi ngày (giờ Việt Nam) một bản ghi stats/YYYY-MM-DD trên Firebase: lượt xem trang, người truy cập,
// người mới / người quay lại, nguồn truy cập, lượt xem từng trang, số căn được bấm xem trên sa bàn.
import { FIREBASE } from '/firebase-config.js?v=2';
{
  const V = '10.12.2';
  const store = {
    get: k => { try { return localStorage.getItem(k) } catch (_) { return null } },
    set: (k, v) => { try { localStorage.setItem(k, v) } catch (_) {} }
  };
  const day = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);  // ngày theo giờ VN
  const slug = (location.pathname.replace(/\/index\.html$/, '').replace(/^\/|\/$/g, '') || 'trang-chu')
    .replace(/[^\w-]+/g, '_').slice(0, 60);
  const source = () => {
    const r = document.referrer, q = new URLSearchParams(location.search);
    const s = (q.get('utm_source') || q.get('fbclid') && 'facebook' || '').toLowerCase();
    const h = s || (r ? new URL(r).hostname : '');
    if (!h) return 'truc_tiep';
    if (h.includes('choduan.com') || h.includes('ngohieu.com')) return null;                       // chuyển trang trong web, không tính nguồn
    for (const [k, re] of [['facebook', /facebook|fb\.|messenger/], ['tiktok', /tiktok/], ['zalo', /zalo/],
                           ['google', /google/], ['youtube', /youtube|youtu\.be/]]) if (re.test(h)) return k;
    return 'khac';
  };

  let F, db, ref, ready;
  const init = () => ready || (ready = (async () => {
    if (!FIREBASE || !FIREBASE.apiKey) return false;
    const [{ initializeApp }, Fs] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore-lite.js`)]);
    F = Fs; db = F.getFirestore(initializeApp(FIREBASE, 'dem')); ref = F.doc(db, 'stats', day());
    return true;
  })().catch(() => false));
  const bump = async data => { try { if (await init()) await F.setDoc(ref, data, { merge: true }) } catch (_) {} };

  const today = day(), inc = n => F.increment(n);
  init().then(ok => {
    if (!ok) return;
    const data = { views: inc(1), pages: { [slug]: inc(1) } };
    if (store.get('nh_ngay') !== today) {                            // lần đầu trong ngày trên máy này
      const first = store.get('nh_lan_dau');
      data.visitors = inc(1);
      if (first && first < today) data.returning = inc(1); else data.newV = inc(1);
      if (!first) store.set('nh_lan_dau', today);
      store.set('nh_ngay', today);
      const src = source(); if (src) data.src = { [src]: inc(1) };
    }
    bump(data);
  });

  // Sa bàn: đếm số căn được bấm xem
  window.__track = (type) => { if (type === 'xem_can' || type === 'tim_can') init().then(ok => ok && bump({ units: inc(1) })) };

  // Đang truy cập: mỗi tab đang mở ghi online/{mã ngẫu nhiên} khoảng 60 giây một lần;
  // con số = số tab có tín hiệu trong 2 phút gần nhất. Ô #dangTruyCap (chân trang chủ) hiện con số này.
  {
    let sid; try { sid = sessionStorage.getItem('nh_sid') } catch (_) {}
    if (!sid || !/^[a-z0-9]{12,30}$/.test(sid)) {
      sid = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => (b % 36).toString(36)).join('');
      try { sessionStorage.setItem('nh_sid', sid) } catch (_) {}
    }
    const beat = async () => {
      if (document.visibilityState !== 'visible') return;
      try { if (await init()) await F.setDoc(F.doc(db, 'online', sid), { t: F.serverTimestamp() }) } catch (_) {}
    };
    const box = document.getElementById('dangTruyCap');
    const show = async () => {
      if (!box || document.visibilityState !== 'visible') return;
      try {
        if (!(await init())) return;
        const q = F.query(F.collection(db, 'online'), F.where('t', '>', F.Timestamp.fromMillis(Date.now() - 120e3)));
        const n = Math.max(1, (await F.getCount(q)).data().count);
        box.querySelector('b').textContent = n.toLocaleString('vi-VN');
        box.hidden = false;
      } catch (_) {}
    };
    // Lượt truy cập hôm nay: số người (máy) đã vào web từ 0h hôm nay, giờ Việt Nam (bản ghi stats/ngày).
    const box2 = document.getElementById('luotHomNay');
    const showDay = async () => {
      if (!box2) return;
      try {
        if (!(await init())) return;
        const d = (await F.getDoc(F.doc(db, 'stats', day()))).data() || {};
        box2.querySelector('b').textContent = Math.max(1, d.visitors || 0).toLocaleString('vi-VN');
        box2.hidden = false;
      } catch (_) {}
    };
    beat().then(show);
    setTimeout(showDay, 2500);
    if (box2) setInterval(showDay, 60e3);
    setInterval(beat, 60e3);
    if (box) setInterval(show, 30e3);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') beat().then(show) });
  }
}
