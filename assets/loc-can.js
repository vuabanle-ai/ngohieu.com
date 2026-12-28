/* Thanh lọc căn trên sa bàn, dùng chung cho mọi dự án chung cư: Mã căn, Khoảng tầng, Loại căn, Tài chính (thanh kéo 0 đến căn cao nhất), Hướng ban công.
   Thanh nằm ở dải trống phía trên sa bàn; màn hẹp thu thành một nút "Lọc căn". Kết quả hiện thành danh sách, bấm căn là mở trên sa bàn.
   Nạp /assets/tim-thong-minh.js trước tệp này, rồi gọi:
     const LC = LocCan.tao({ khung: '#g3',                      // khung sa bàn (position khác static)
       can: () => LocCan.tuQuy(Q, ma => ({ huong, loai, tang, dt })),   // danh sách căn còn hàng và check; hàm bù điền thông số bảng hàng thiếu
       chon: ma => mo(ma),                                       // mở một căn
       loc: tap => S3 && S3.loc(tap) });                         // tap: Set mã căn khớp, null là bỏ lọc (không bắt buộc)
     Thêm mục: them: ['toa', 'dt'] bật lọc theo Tòa (trường toa của căn) và Diện tích (trường dt); ô hẹp nhất mỗi mục: hep (px, mặc định 118).
   Tuỳ chọn thấp tầng (King Park): thuTu: ['ma','dt',…] xếp lại thứ tự mục; nhan: { gia: 'Khoảng tài chính' } đổi tên mục; loaiDu: [...] luôn hiện đủ loại hình kể cả đang 0 căn;
     dau: { nhan: 'Quỹ hàng cập nhật', ngan: 'Quỹ', chu: () => '16:02 26/12' } thêm ô đầu bên trái, bấm là mở danh sách cả quỹ;
     hang: [y…] các hàng thử đặt thanh; trong: '.top' khung chỉ để xếp nút, quét từng nút bên trong; ghiHuong: câu chú thích mục Hướng.
   Căn chỉ biết dải tầng: truyền thêm tangTen ('10–19') để danh sách ghi đúng dải.
   Điện thoại (html.gon-dt): không thu thành nút "Lọc căn" mà hiện một hàng tiêu chí trên cùng sa bàn, vuốt ngang; bấm mục nào mở đúng mục đó. LocCan.ds() trả danh sách căn đang nạp (gon-dt.js dùng đếm căn từng tòa).
   LC.dat({ loai: ['2PN'] }), LC.xoa(), LC.capNhat(), LC.tt. Mục nào bảng hàng không có số liệu thì tự ẩn. Không hiện tên đại lý. */
window.LocCan = (() => {
  const bo = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const so = (v, n = 1) => Number(v).toLocaleString('vi-VN', { maximumFractionDigits: n });
  const HUONG = { B: 'Bắc', DB: 'Đông Bắc', D: 'Đông', DN: 'Đông Nam', N: 'Nam', TN: 'Tây Nam', T: 'Tây', TB: 'Tây Bắc' }, TH = Object.keys(HUONG);
  const TEN = { dongbac: 'DB', dongnam: 'DN', taybac: 'TB', taynam: 'TN', dong: 'D', tay: 'T', nam: 'N', bac: 'B' };
  // "TN-TB", "ĐN - TN", "Tây Nam, Tây Bắc" -> ['TN','TB']
  const huongMa = h => [...new Set(String(h || '').split(/[-–,/&+_]| và /).map(x => { const k = bo(x).replace(/[^a-z]/g, ''); return TEN[k] || (HUONG[k.toUpperCase()] ? k.toUpperCase() : '') }).filter(Boolean))];
  // loại căn về tên chung; "+", "+1", "+1MR", "+MA" đều là căn có phòng đa năng
  const loaiChuan = s => { const x = bo(s).replace(/\s+/g, '').replace(/^(canho|sky)(?=\d|studio|duplex)/, '');
    if (/studio|^st/.test(x)) return 'Studio'; if (/penthouse|^ph/.test(x)) return 'Penthouse'; if (/triplex/.test(x)) return 'Triplex'; if (/duplex|^dup/.test(x)) return 'Duplex'; if (/simplex/.test(x)) return 'Simplex';
    const m = x.match(/^(\d)(?:pn|br|n)(\+)?/); if (m) return m[1] + 'PN' + (m[2] ? '+' : ''); if (/shop|tmdv|thuongmai/.test(x)) return 'Shophouse'; return s ? String(s).trim() : '' };
  const THU = ['Studio', '1PN', '1PN+', '2PN', '2PN+', '3PN', '3PN+', '4PN', '4PN+', '5PN', 'Simplex', 'Duplex', 'Triplex', 'Penthouse', 'Shophouse'], thu = l => { const i = THU.indexOf(l); return i < 0 ? 99 : i };
  const tenLoai = l => l.replace(/^(\d)PN(\+?)$/, (_, n, c) => n + ' ngủ' + (c ? ' +' : ''));
  // 05A đứng trước 05, 08A trước 08, 15A trước 15; 12A, 12B, 03A đứng sau
  const tangSo = f => { const m = String(f ?? '').match(/^(\d{1,2})([AB])?$/i); if (!m) return null; const n = +m[1]; return !m[2] ? n : /[58]$/.test(m[1]) ? n - 1 : n + (/b/i.test(m[2]) ? 2 : 1) };
  const tenTang = f => String(f).replace(/^0(?=\d)/, '');

  function tuQuy(Q, bu) {
    const ra = [], them = {}; if (!Q) return ra;
    for (const [k, t] of Object.entries(Q.toa || {})) if (Array.isArray(t.tang) && Array.isArray(t.o)) t.tang.forEach((f, i) => (t.cot || []).forEach((c, j) => { if (!(t.o[i] || [])[j]) return;
      const lech = t.k && t.k[i], x = (t.khoi && t.k && t.khoi[t.k[i]] && (t.khoi[t.k[i]].x || {})[c.c]) || {}; them[`${k}.${f}${c.c}`] = { tang: f, huong: lech ? '' : c.h, loai: x.l || c.l, dt: x.tt ?? c.tt } }));
    for (const [nh, tt] of [['available', 'con'], ['check', 'check']]) for (const [ma, o] of Object.entries(Q[nh] || {})) { if (tt === 'check' && (Q.available || {})[ma]) continue;
      const b = { ...(them[ma] || {}) }; for (const n of [o || {}, (bu && bu(ma, o)) || {}]) for (const k in n) if (n[k] != null && n[k] !== '') b[k] = n[k];
      if (b.tang == null || b.tang === '') b.tang = (ma.match(/[.-](\d{1,2}[AB]?)-\d{2}[AB]?$/) || ma.match(/\.(\d{2}[AB]?)\d{2}[AB]?$/) || [])[1];   // mã căn ghi sẵn tầng
      let g = +(b.gia || b.vay || 0); if (g > 0 && g < 1e6) g *= 1e6;                  // bảng ghi theo triệu đồng
      ra.push({ ma, ten: b.ten || ma, tt, gia: g || null, dt: b.dt || null, loai: b.loai || '', tang: b.tang ?? '', huong: b.huong || '' }) }
    return ra;
  }

  const CSS = `.lc{position:absolute;z-index:6;font:14px/1.3 "Be Vietnam Pro",system-ui,sans-serif;color:#1d2023;cursor:default;touch-action:manipulation;-webkit-user-select:none;user-select:none;text-align:left}.lc *{box-sizing:border-box}.lc [hidden]{display:none!important}
.lc button,.lc input{font:inherit;color:inherit;margin:0}.lc button{cursor:pointer}.lc :focus-visible{outline:3px solid #1d2023;outline-offset:1px}
.lc-t{display:flex;height:44px;background:#fff;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.26)}
.lc-o{position:relative;flex:1 1 0;min-width:0;border:0;background:none;padding:4px 18px 4px 11px!important;text-align:left;display:flex;flex-direction:column;justify-content:center;border-radius:0;height:44px;min-height:0!important}.lc-o+.lc-o:before{content:"";position:absolute;left:0;top:9px;bottom:9px;border-left:1px solid #d3d5d8}
.lc-o small{display:block;font-size:11.5px;font-weight:500;color:#5c6166;white-space:nowrap}.lc-o b{display:block;font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lc-o:after{content:"";position:absolute;right:8px;top:50%;width:6px;height:6px;border:solid #5c6166;border-width:0 1.8px 1.8px 0;transform:translateY(-70%) rotate(45deg)}.lc-o[aria-expanded=true]{background:#f1f2f3}.lc-o.co b{color:#d0121a}
.lc-o.dau{background:#d0121a;color:#fff;border-radius:10px 0 0 10px!important}.lc-o.dau small{color:#fff}.lc-o.dau:after{border-color:#fff}.lc-o.dau[aria-expanded=true]{background:#a90d14}.lc-o.dau+.lc-o:before{display:none}.lc-o.g{flex-grow:1.25}.lc-o.ma{flex-grow:.95}
.lc-n{height:44px;min-height:0!important;display:inline-flex;align-items:center;gap:7px;border:0;border-radius:10px;background:#fff;padding:0 13px!important;font-weight:700!important;box-shadow:0 2px 8px rgba(0,0,0,.28);white-space:nowrap}.lc-n i{font-style:normal;background:#d0121a;color:#fff;border-radius:10px;min-width:20px;height:20px;line-height:20px;text-align:center;font-size:12px;padding:0 5px}
.lc svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.lc-p{position:absolute;top:50px;background:#fff;border-radius:12px;box-shadow:0 10px 32px rgba(0,0,0,.3);width:340px;display:flex;flex-direction:column;overflow:hidden}
.lc-p .th{overflow-y:auto;overscroll-behavior:contain;padding:12px 14px;touch-action:pan-y;-webkit-overflow-scrolling:touch}.lc-m+.lc-m{margin-top:14px}.lc-m h5{margin:0 0 8px;font-size:14px;font-weight:700;display:flex;justify-content:space-between;gap:10px}.lc-m h5 span{color:#d0121a;font-variant-numeric:tabular-nums}
.lc-m .tim{width:100%;height:44px;border:1px solid #b9bdc1;border-radius:8px;background:#fff;padding:0 12px;font-size:16px;-webkit-user-select:text;user-select:text}
.lc-c{display:flex;flex-wrap:wrap;gap:6px}.lc-c button{min-height:40px;border:1px solid #b9bdc1;border-radius:8px;background:#fff;padding:0 12px;font-weight:600}.lc-c button small{font-weight:500;color:#5c6166;font-size:12px;margin-left:4px}.lc-c button[aria-pressed=true]{background:#2f3439;border-color:#2f3439;color:#fff}.lc-c button[aria-pressed=true] small{color:#d5d8db}
.lc-k{position:relative;height:36px;margin:0 2px;touch-action:none}.lc-k:before,.lc-k u{content:"";position:absolute;top:16px;height:5px;border-radius:3px;background:#d5d8db;left:0;right:0}.lc-k u{background:#d0121a}
.lc-k input{position:absolute;inset:0;width:100%;height:36px;margin:0;background:none;-webkit-appearance:none;appearance:none;pointer-events:none;touch-action:none;outline-offset:-4px!important}.lc-k input::-webkit-slider-runnable-track{background:none;height:36px}.lc-k input::-moz-range-track{background:none}
.lc-k input::-webkit-slider-thumb{-webkit-appearance:none;pointer-events:auto;width:26px;height:26px;margin-top:5px;border-radius:50%;background:#fff;border:3px solid #d0121a;box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:grab}.lc-k input::-moz-range-thumb{pointer-events:auto;width:20px;height:20px;border-radius:50%;background:#fff;border:3px solid #d0121a;cursor:grab}
.lc-h{display:flex;justify-content:space-between;font-size:12.5px;color:#5c6166}.lc-g{margin:6px 0 0;font-size:12.5px;color:#5c6166;line-height:1.4}
.lc-f{display:flex;gap:8px;padding:9px 12px;border-top:1px solid #e2e4e6;align-items:center}.lc-f button{min-height:42px;border-radius:8px;border:0;font-weight:700;padding:0 14px}.lc-f .xem{flex:1;background:#d0121a;color:#fff}.lc-f .xem:disabled{background:#c4c7ca;cursor:default}.lc-f .xoa{background:#eceef0}
.lc-d{list-style:none;margin:0;padding:0}.lc-d li+li{border-top:1px solid #e6e8ea}.lc-d button{width:100%;min-height:54px;border:0;background:none;padding:7px 0;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1px 10px;text-align:left;align-items:baseline}.lc-d b{font-size:15px;font-weight:800}.lc-d strong{font-size:15px;font-weight:800;color:#0f7a43;white-space:nowrap}.lc-d small{grid-column:1/-1;font-size:13px;color:#4b5157}.lc-d em{font-style:normal;font-size:11.5px;font-weight:700;background:#ffe08a;border-radius:5px;padding:1px 6px;margin-left:6px;white-space:nowrap}
.lc-kq{display:flex;align-items:center;gap:2px;margin:6px 0 0 auto;width:max-content;max-width:100%;height:38px;background:#1d2023;color:#fff;border-radius:10px;box-shadow:0 2px 8px rgba(0,0,0,.3);overflow:hidden}.lc-kq button{height:38px;min-height:0!important;border:0;background:none;color:#fff;font-weight:700;padding:0 12px}.lc-kq button+button{border-left:1px solid #555b61;font-weight:600;border-radius:0}.lc.mo .lc-kq{display:none}
.lc.gon .lc-t{display:none}.lc:not(.gon) .lc-n{display:none}.lc.gon .lc-kq{height:38px}.lc.gon{display:flex;flex-direction:column;align-items:flex-end}.lc.trai.gon{align-items:flex-start}.lc.trai.gon .lc-kq{margin-left:0}
.lc.mo{z-index:1002}.lc.lc-hang .lc-p[data-mo=ma] h5{display:none}
.lc .ng{display:none}.lc.lc-hang .da{display:none}.lc.lc-hang .ng{display:inline}
.lc.lc-hang .lc-n{display:none}.lc.lc-hang .lc-t{display:flex;gap:4px;width:100%;height:34px;background:none;box-shadow:none;border-radius:9px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;touch-action:pan-x;-webkit-overflow-scrolling:touch}.lc.lc-hang .lc-t::-webkit-scrollbar{display:none}
.lc.lc-hang .lc-o{flex:1 0 auto;height:34px;padding:0 15px 0 8px!important;background:rgba(255,255,255,.94);border-radius:9px;box-shadow:0 1px 4px rgba(0,0,0,.22)}.lc.lc-hang .lc-o+.lc-o:before{display:none}.lc.lc-hang .lc-o small{font-size:12px;font-weight:700;color:#1d2023}.lc.lc-hang .lc-o b{display:none}.lc.lc-hang .lc-o:after{right:6px;width:4px;height:4px;border-width:0 1.5px 1.5px 0}
.lc.lc-hang .lc-o.co{background:#d0121a}.lc.lc-hang .lc-o.co small{display:none}.lc.lc-hang .lc-o.co b{display:block;font-size:12px;color:#fff;max-width:130px}.lc.lc-hang .lc-o.co:after{border-color:#fff}
.lc.lc-hang .lc-o.dau{background:#d0121a;border-radius:9px!important}.lc.lc-hang .lc-o.dau small{color:#fff}.lc.lc-hang .lc-kq{height:32px;margin:5px calc(54px - var(--gd-lp,46px)) 0 auto;font-size:12px}.lc.lc-hang .lc-kq button{height:32px;padding:0 9px;white-space:nowrap}html:not(.gon-dt) .lc.thap{display:none!important}
@media(prefers-reduced-motion:no-preference){.lc-p{animation:lcm .14s ease-out}@keyframes lcm{from{opacity:0;transform:translateY(-4px)}}}`;
  const NG = { tang: 'Tầng', huong: 'Hướng', view: 'View' }; let dsMoi = () => [];
  const KINH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>';

  function tao(o) {
    const khung = typeof o.khung === 'string' ? document.querySelector(o.khung) : o.khung; if (!khung) return null;
    if (!document.getElementById('lcCss')) { const s = document.createElement('style'); s.id = 'lcCss'; s.textContent = CSS; document.head.append(s) }
    const R = document.createElement('div'); R.className = 'lc'; R.hidden = true; R.setAttribute('role', 'search'); R.setAttribute('aria-label', 'Lọc căn trên bảng hàng');
    const S = { ma: '', t0: null, t1: null, loai: [], g0: null, g1: null, huong: [], view: [], toa: [], d0: null, d1: null }, RONG = JSON.stringify(S);
    let DS = [], T = [], L = [], H = [], VW = [], TO = [], DT = [], GM = 0, mo = '', kq = [], gon = false, dau = '', TIM = null, choTT = 0;
    const du = f => DS.filter(f).length >= DS.length * .6, co = () => JSON.stringify(S) !== RONG, dsMuc = () => [TO.length > 1 && ['toa', 'Tòa'], ['ma', 'Mã căn'], T.length > 1 && ['tang', 'Khoảng tầng'], L.length > 1 && ['loai', 'Loại căn'], DT.length > 2 && ['dt', 'Diện tích'], GM && ['gia', 'Tài chính'], H.length > 1 && ['huong', 'Hướng ban công'], VW.length > 1 && ['view', 'Tầm view']].filter(Boolean).map(([k, t]) => [k, (o.nhan || {})[k] || t]).sort((a, b) => o.thuTu ? (o.thuTu.indexOf(a[0]) + 99) % 99 - (o.thuTu.indexOf(b[0]) + 99) % 99 : 0), soO = () => dsMuc().length + (o.dau ? 1 : 0);

    function nap() {
      const d = o.can() || [], k = d.length + '|' + d.reduce((s, u) => s + (u.gia || 0) % 9999991 + u.ma.length, 0) + (d[0] ? d[0].ma : ''); if (k === dau) return false; dau = k;
      DS = d.map(u => ({ ...u, l: loaiChuan(u.loai), h: huongMa(u.huong), n: tangSo(u.tang) }));
      const t = new Map(); DS.forEach(u => { if (u.n != null && !t.has(u.n)) t.set(u.n, tenTang(u.tang)) }); T = du(u => u.n != null) ? [...t].sort((a, b) => a[0] - b[0]) : [];
      L = o.loaiDu ? o.loaiDu : !du(u => u.l) ? [] : [...new Set(DS.map(u => u.l).filter(Boolean))].sort((a, b) => thu(a) - thu(b) || a.localeCompare(b)); H = du(u => u.h.length) ? TH.filter(h => DS.some(u => u.h.includes(h))) : [];
      GM = Math.ceil(Math.max(0, ...DS.map(u => u.gia || 0)) / 1e8) / 10; S.loai = S.loai.filter(l => L.includes(l)); S.huong = S.huong.filter(h => H.includes(h));
      { const dem = {}; DS.forEach(u => (u.view || []).forEach(v => dem[v] = (dem[v] || 0) + 1)); VW = Object.keys(dem).filter(v => dem[v] >= 2).sort((a, b) => dem[b] - dem[a]).slice(0, 12); S.view = S.view.filter(v => VW.includes(v)) }
      const bat = k => (o.them || []).includes(k); TO = bat('toa') ? [...new Set(DS.map(u => u.toa).filter(Boolean))] : []; S.toa = S.toa.filter(t => TO.includes(t)); DT = bat('dt') && du(u => u.dt) ? [...new Set(DS.map(u => +u.dt).filter(Boolean))].sort((a, b) => a - b) : [];
      TIM = window.TTM ? TTM.tao(DS, u => [[u.ten, 5], [u.ma, 5]]) : null; return true;
    }
    // mã căn: gõ liền, gõ cách, thiếu dấu gạch đều ra; gõ đủ mã thì chỉ ra căn đó
    function theoMa(q) { const g = s => bo(s).replace(/[^a-z0-9]/g, ''), x = g(q); if (!x) return null; const dung = DS.filter(u => g(u.ma) === x || g(u.ten) === x); if (dung.length) return new Set(dung);
      const trong = DS.filter(u => g(u.ma).includes(x) || g(u.ten).includes(x)); if (trong.length) return new Set(trong); return new Set(TIM ? TIM.tim(q).ds : []) }
    const khop = (u, bo1) => (bo1 === 'tang' || (S.t0 == null && S.t1 == null) || (u.n != null && (S.t0 == null || u.n >= S.t0) && (S.t1 == null || u.n <= S.t1))) && (bo1 === 'loai' || !S.loai.length || S.loai.includes(u.l)) && (bo1 === 'toa' || !S.toa.length || S.toa.includes(u.toa)) && (bo1 === 'dt' || (S.d0 == null && S.d1 == null) || (u.dt && (S.d0 == null || u.dt >= S.d0) && (S.d1 == null || u.dt <= S.d1)))
      && (bo1 === 'gia' || (S.g0 == null && S.g1 == null) || (u.gia && (S.g0 == null || u.gia >= S.g0 * 1e9) && (S.g1 == null || u.gia <= S.g1 * 1e9))) && (bo1 === 'huong' || !S.huong.length || u.h.some(h => S.huong.includes(h))) && (bo1 === 'view' || !S.view.length || (u.view || []).some(v => S.view.includes(v)));
    const loc1 = bo1 => { const m = bo1 === 'ma' ? null : theoMa(S.ma); return DS.filter(u => (!m || m.has(u)) && khop(u, bo1)) };

    const chu = { toa: () => S.toa.length ? S.toa.join(', ') : 'Tất cả', dt: () => `${so(S.d0 ?? DT[0])} – ${so(S.d1 ?? DT[DT.length - 1])} m²`, ma: () => S.ma || 'Nhập mã', tang: () => S.t0 == null && S.t1 == null ? 'Tất cả' : `${tenS(S.t0 ?? T[0][0])} – ${tenS(S.t1 ?? T[T.length - 1][0])}`, loai: () => S.loai.length ? S.loai.map(tenLoai).join(', ') : 'Tất cả',
      gia: () => S.g0 == null && S.g1 == null ? `0 – ${so(GM)} tỷ` : `${so(S.g0 || 0)} – ${so(S.g1 ?? GM)} tỷ`, huong: () => S.huong.length ? S.huong.map(h => HUONG[h]).join(', ') : 'Tất cả', view: () => S.view.length ? S.view.join(', ') : 'Tất cả' };
    const tenS = n => (T.find(t => t[0] === n) || [0, n])[1], dung = k => ({ toa: !!S.toa.length, dt: S.d0 != null || S.d1 != null, ma: !!S.ma, tang: S.t0 != null || S.t1 != null, loai: !!S.loai.length, gia: S.g0 != null || S.g1 != null, huong: !!S.huong.length, view: !!S.view.length }[k]);

    function keo(k, a, b, buoc, v0, v1, nh) { return `<div class="lc-k" data-k="${k}"><u></u><input type="range" min="${a}" max="${b}" step="${buoc}" value="${v0}" data-d="0" aria-label="${nh} từ"><input type="range" min="${a}" max="${b}" step="${buoc}" value="${v1}" data-d="1" aria-label="${nh} đến"></div>` }
    const than = { toa: () => chip('toa', TO, t => t, (u, t) => u.toa === t),
      dt: () => { const i = v => DT.indexOf(v), n = DT.length - 1; return keo('dt', 0, n, 1, S.d0 == null ? 0 : i(S.d0), S.d1 == null ? n : i(S.d1), 'Diện tích') + `<div class="lc-h"><span>${so(DT[0])} m²</span><span>${so(DT[n])} m²</span></div>` },
      ma: () => `<input class="tim" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="search" placeholder="Ví dụ ${esc(DS[0] ? DS[0].ten : '')}" aria-label="Mã căn" value="${esc(S.ma)}">`,
      tang: () => { const i = n => T.findIndex(t => t[0] === n); return keo('tang', 0, T.length - 1, 1, S.t0 == null ? 0 : i(S.t0), S.t1 == null ? T.length - 1 : i(S.t1), 'Tầng') + `<div class="lc-h"><span>Tầng ${T[0][1]}</span><span>Tầng ${T[T.length - 1][1]}</span></div>` },
      loai: () => chip('loai', L, tenLoai, (u, l) => u.l === l), huong: () => chip('huong', H, h => HUONG[h], (u, h) => u.h.includes(h)) + `<p class="lc-g">${o.ghiHuong || 'Căn góc hai hướng hiện ở cả hai hướng.'}</p>`,
      view: () => chip('view', VW, v => v, (u, v) => (u.view || []).includes(v)) + '<p class="lc-g">Tầm nhìn ước tính theo hướng mặt ngoài căn và bản đồ quanh tòa.</p>',
      gia: () => { const n = DS.filter(u => !u.gia).length; return keo('gia', 0, GM, .1, S.g0 || 0, S.g1 ?? GM, 'Giá') + `<div class="lc-h"><span>0</span><span>${so(GM)} tỷ, căn cao nhất</span></div>${n ? `<p class="lc-g">${n} căn chưa có giá sẽ ẩn khi kéo thanh này.</p>` : ''}` } };
    const chip = (k, ds, ten, f) => { const c = loc1(k); return `<div class="lc-c" data-k="${k}">${ds.map(x => `<button type="button" data-v="${esc(x)}" aria-pressed="${S[k].includes(x)}">${esc(ten(x))}<small>${c.filter(u => f(u, x)).length}</small></button>`).join('')}</div>` };

    function veThanh() { const m = dsMuc();
      R.querySelector('.lc-t').innerHTML = (o.dau ? `<button type="button" class="lc-o dau" data-mo="ds" aria-expanded="${mo === 'ds'}"><small><span class="da">${esc(o.dau.nhan)}</span><span class="ng">${esc((o.dau.ngan || o.dau.nhan) + ' ' + o.dau.chu())}</span></small><b>${esc(o.dau.chu())}</b></button>` : '') + m.map(([k, t]) => `<button type="button" class="lc-o ${k === 'gia' ? 'g' : k}${dung(k) ? ' co' : ''}" data-mo="${k}" aria-expanded="${mo === k}"><small><span class="da">${t}</span><span class="ng">${NG[k] || t}</span></small><b>${esc(chu[k]())}</b></button>`).join('');
      const n = m.filter(([k]) => dung(k)).length; R.querySelector('.lc-n').innerHTML = `${KINH}${o.dau ? 'Tìm căn · quỹ ' + esc(o.dau.chu()) : 'Lọc căn'}${n ? `<i>${n}</i>` : ''}`; R.querySelector('.lc-n').setAttribute('aria-expanded', !!mo);
      const q = R.querySelector('.lc-kq'); q.hidden = !co(); if (co()) q.innerHTML = `<button type="button" data-mo="ds">${kq.length ? `${kq.length} căn khớp` : 'Không có căn khớp'}</button><button type="button" data-xoa>Xóa lọc</button>` }
    const mucO = (k, t) => `<div class="lc-m" data-m="${k}"><h5>${t}<span>${k === 'ma' || !dung(k) && k !== 'gia' && k !== 'dt' ? '' : esc(k === 'loai' || k === 'toa' || k === 'huong' || k === 'view' ? '' : chu[k]())}</span></h5>${than[k]()}</div>`;
    function veP() { const P = R.querySelector('.lc-p'); P.hidden = !mo; R.classList.toggle('mo', !!mo); if (!mo) { P.innerHTML = ''; return }
      const ds = mo === 'ds', th = P.querySelector('.th'), y = th ? th.scrollTop : 0, cu = P.dataset.mo; P.dataset.mo = mo; P.setAttribute('aria-label', ds ? 'Danh sách căn khớp' : 'Chọn điều kiện lọc');
      P.innerHTML = `<div class="th">${ds ? veDs() : mo === 'het' ? dsMuc().map(([k, t]) => mucO(k, t)).join('') : mucO(mo, (dsMuc().find(m => m[0] === mo) || [])[1])}${mo === 'ma' ? `<div style="margin-top:8px" data-goi>${S.ma ? veDs(8) : ''}</div>` : ''}</div><div class="lc-f"><button type="button" class="xoa" data-xoa>Xóa lọc</button><button type="button" class="xem" ${ds ? 'data-dong' : 'data-mo="ds"'}></button></div>`;
      if (cu === mo) P.querySelector('.th').scrollTop = y; veNut(); datKeo(); datP() }
    function veNut() { const b = R.querySelector('.lc-f .xem'); if (!b) return; const ds = mo === 'ds'; b.textContent = ds ? 'Xem trên sa bàn' : kq.length === 1 ? `Mở căn ${kq[0].ten}` : kq.length ? `Xem ${kq.length} căn` : 'Không có căn khớp'; b.disabled = !ds && !kq.length; R.querySelector('.lc-f .xoa').hidden = !co() }
    function veDs(n = 400) { const d = kq.slice(0, n); if (!d.length) return '<p class="lc-g">Không có căn khớp. Nới khoảng giá, diện tích hoặc bỏ bớt điều kiện.</p>';
      return `<ul class="lc-d">${d.map(u => `<li><button type="button" data-can="${esc(u.ma)}"><span><b>${esc(u.ten)}</b>${u.tt === 'check' ? '<em>Check admin</em>' : ''}</span><strong>${u.gia ? so(u.gia / 1e9, 2) + ' tỷ' : 'Hỏi giá'}</strong><small>${[u.l && tenLoai(u.l), u.dt && so(u.dt, 2) + ' m²', u.n != null && 'Tầng ' + (u.tangTen || tenTang(u.tang)), u.h.map(h => HUONG[h]).join(' – ')].filter(Boolean).map(esc).join(' · ')}</small></button></li>`).join('')}</ul>${kq.length > n ? `<p class="lc-g">Còn ${kq.length - n} căn nữa. ${mo === 'ds' ? 'Chọn thêm điều kiện để thu gọn danh sách.' : `Bấm "Xem ${kq.length} căn".`}</p>` : ''}` }
    const datKeo = () => R.querySelectorAll('.lc-k').forEach(k => { const [a, b] = k.querySelectorAll('input'), M = +a.max - +a.min || 1, p = v => (v - a.min) / M * 100; const u = k.querySelector('u'); u.style.left = p(+a.value) + '%'; u.style.right = 100 - p(+b.value) + '%'; a.style.zIndex = +a.value > +a.min + M * .6 ? 2 : 1; b.style.zIndex = 1 });

    function apDung() { kq = loc1().sort((a, b) => (a.tt === 'con' ? 0 : 1) - (b.tt === 'con' ? 0 : 1) || (a.gia || 1e15) - (b.gia || 1e15) || a.ma.localeCompare(b.ma)); veThanh(); veNut(); clearTimeout(choTT); choTT = setTimeout(() => o.loc && o.loc(co() ? new Set(kq.map(u => u.ma)) : null, S, kq), 90) }
    // đổi điều kiện mà không dựng lại ô đang thao tác
    function soLai() { R.querySelectorAll('.lc-c').forEach(c => { const k = c.dataset.k, d = loc1(k); c.querySelectorAll('button').forEach(b => { const v = b.dataset.v; b.setAttribute('aria-pressed', S[k].includes(v)); b.lastChild.textContent = d.filter(u => k === 'loai' ? u.l === v : k === 'toa' ? u.toa === v : k === 'view' ? (u.view || []).includes(v) : u.h.includes(v)).length }) });
      R.querySelectorAll('.lc-m').forEach(m => { const k = m.dataset.m; if (k === 'tang' || k === 'gia' || k === 'dt') m.querySelector('h5 span').textContent = dung(k) || k !== 'tang' ? chu[k]() : '' }); const g = R.querySelector('[data-goi]'); if (g) g.innerHTML = S.ma ? veDs(8) : '' }
    function doiMo(k) { nap(); mo = mo === k ? '' : k; kq = loc1(); apDung(); veP(); if (mo === 'ma') { const i = R.querySelector('.tim'); i && i.focus({ preventScroll: true }) } }
    function xoa() { Object.assign(S, JSON.parse(RONG)); if (mo === 'ds') mo = ''; apDung(); veP() }

    R.innerHTML = '<div class="lc-t" role="group" aria-label="Điều kiện lọc"></div><button type="button" class="lc-n"></button><div class="lc-kq" aria-live="polite" hidden></div><div class="lc-p" role="dialog" hidden></div>';
    R.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; let d = b.dataset;
      if (b.classList.contains('lc-n')) return doiMo('het'); if ('xoa' in d) return xoa(); if ('dong' in d) { mo = ''; veThanh(); return veP() }
      if (d.mo === 'ds' && kq.length === 1) d = { can: kq[0].ma };   // chỉ còn một căn thì mở thẳng căn đó, không qua danh sách
      if (d.can) { mo = ''; veThanh(); veP(); clearTimeout(choTT); o.loc && o.loc(co() ? new Set(kq.map(u => u.ma)) : null, S, kq); return o.chon(d.can) } if (d.mo) return doiMo(d.mo);
      const c = b.closest('.lc-c'); if (c) { const a = S[c.dataset.k], i = a.indexOf(d.v); i < 0 ? a.push(d.v) : a.splice(i, 1); const tt = c.dataset.k === 'loai' ? L : c.dataset.k === 'toa' ? TO : c.dataset.k === 'view' ? VW : H; a.sort((x, y) => tt.indexOf(x) - tt.indexOf(y)); apDung(); soLai() } });
    R.addEventListener('input', e => { const i = e.target; if (i.classList.contains('tim')) { S.ma = i.value.trim().toUpperCase(); apDung(); return soLai() }
      const k = i.closest('.lc-k'); if (!k) return; const [a, b] = k.querySelectorAll('input'); if (+a.value > +b.value) i === a ? a.value = b.value : b.value = a.value; const x = +a.value, y = +b.value;
      if (k.dataset.k === 'tang') { S.t0 = x <= 0 ? null : T[x][0]; S.t1 = y >= T.length - 1 ? null : T[y][0] } else if (k.dataset.k === 'dt') { S.d0 = x <= 0 ? null : DT[x]; S.d1 = y >= DT.length - 1 ? null : DT[y] } else { S.g0 = x <= 0 ? null : x; S.g1 = y >= GM - .001 ? null : y } datKeo(); apDung(); soLai() });
    R.addEventListener('keydown', e => { if (e.key === 'Escape' && mo) { const k = mo; mo = ''; veThanh(); veP(); const b = R.querySelector(`.lc-t [data-mo="${k}"]`); b && b.focus() } if (e.key === 'Enter' && e.target.classList.contains('tim') && kq.length) { e.preventDefault(); e.target.blur(); if (kq.length === 1) { mo = ''; veThanh(); veP(); o.chon(kq[0].ma) } else doiMo('ds') } e.stopPropagation() });
    // thao tác trên thanh lọc không lọt xuống sa bàn; bấm ra ngoài thì đóng ô đang mở
    ['pointerdown', 'mousedown', 'touchstart', 'touchmove', 'wheel', 'dblclick', 'contextmenu', 'gesturestart'].forEach(t => R.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    document.addEventListener('pointerdown', e => { if (mo && !R.contains(e.target)) { mo = ''; veThanh(); veP() } }, true);

    /* ---- tìm chỗ trống phía trên sa bàn, né các nút đang có ---- */
    let cheO = '';
    function xep() { if (R.hidden) return; const hg = document.documentElement.classList.contains('gon-dt'); R.classList.toggle('lc-hang', hg);
      if (hg) { gon = true; R.classList.add('gon'); if (cheO !== 'hang') { cheO = 'hang'; R.style.top = R.style.right = R.style.width = ''; if (mo) veP() } return } const K = khung.getBoundingClientRect(), W = K.width; if (!W) return; const bo2 = /^(lb|nhan|vach|lc|bc-tom|nn|nhan3|tip)/;
      const V = [], quet = (e, trong) => { if (e === R || e.tagName === 'CANVAS' || e.tagName === 'svg' || bo2.test(e.className || '') || bo2.test(e.id || '') || (o.boQua && e.matches(o.boQua))) return; const q = e.getBoundingClientRect(), c = getComputedStyle(e); if (!q.width || !q.height || c.display === 'none' || c.visibility === 'hidden' || (!trong && c.position !== 'absolute' && c.position !== 'fixed')) return;
        if (o.trong && e.matches(o.trong)) return void [...e.children].forEach(x => quet(x, true));
        if ((q.width > W * .97 && q.height > K.height * .6) || (q.width > W * .6 && e.children.length && q.height < 140)) return void [...e.children].forEach(x => quet(x, q.height < 140)); V.push([q.left - K.left, q.top - K.top, q.right - K.left, q.bottom - K.top]) };
      [...khung.children].forEach(quet); const tm = document.getElementById('tmh'); if (tm && tm.parentNode !== khung) { const q = tm.getBoundingClientRect(); V.push([q.left - K.left, q.top - K.top, q.right - K.left, q.bottom - K.top]) }
      const muon = soO() * (o.hep || 118), gonW = 118; let tot = null;
      for (const y of o.hang || [10, 62, 114, 166]) { const can = V.filter(v => v[1] < y + 48 && v[3] > y - 4).sort((a, b) => a[0] - b[0]); let x = 10; const k = []; for (const v of can) { if (v[0] - 8 > x) k.push([x, v[0] - 8]); x = Math.max(x, v[2] + 8) } if (W - 10 > x) k.push([x, W - 10]);
        k.sort((a, b) => b[1] - b[0] - a[1] + a[0]); const r = k[0]; if (!r) continue; const w = r[1] - r[0]; if (w >= muon && W >= 760 && y < 115) { tot = { y, r, w, day: true }; break } if (!tot && w >= gonW + 4) tot = { y, r, w } }
      if (!tot) tot = { y: 62, r: [10, W - 10], w: W - 20 }; gon = !tot.day; const rong = Math.min(tot.w, soO() * 168), key = [gon, tot.y, Math.round(tot.r[1]), Math.round(rong), Math.round(W)].join(); if (key === cheO) return; cheO = key;
      R.classList.toggle('gon', gon); R.style.top = tot.y + 'px'; R.style.right = Math.round(W - tot.r[1]) + 'px'; R.style.width = gon ? '' : Math.floor(rong) + 'px'; if (gon && mo && mo !== 'ds') mo = 'het'; if (!gon && mo === 'het') mo = ''; veP() }
    function datP() { const P = R.querySelector('.lc-p'), K = khung.getBoundingClientRect(), q = R.getBoundingClientRect(); P.style.maxHeight = Math.max(220, Math.min(K.bottom, innerHeight) - q.top - 62) + 'px'; P.style.left = P.style.top = P.style.bottom = P.style.width = ''; P.style.right = '0';
      if (gon) { if (K.width > 700 && mo !== 'ma') return;
        if (mo === 'ma' && R.classList.contains('lc-hang')) {   // ô nhập mã căn xổ ngay dưới nút "Mã căn", danh sách gợi ý dừng trên bàn phím (anh Hiếu yêu cầu 28/12/2026)
          const t = R.querySelector('.lc-t').getBoundingClientRect(), v = window.visualViewport, day = Math.min(K.bottom, v ? v.offsetTop + v.height : innerHeight), w = Math.min(K.width - 16, 420);
          Object.assign(P.style, { right: '', left: K.left + 8 - q.left + 'px', width: w + 'px', top: t.bottom - q.top + 5 + 'px', maxHeight: Math.max(150, day - t.bottom - 13) + 'px' }); return }
        if (K.width > 700) return; Object.assign(P.style, { right: q.right - K.right + 8 + 'px', width: K.width - 16 + 'px', top: 'auto', bottom: q.bottom - Math.min(K.bottom, innerHeight) + 8 + 'px', maxHeight: Math.min(K.bottom, innerHeight) - Math.max(K.top, 0) - 16 + 'px' }); return }   // điện thoại: khung kéo từ đáy sa bàn
      const b = mo === 'ds' ? null : R.querySelector(`.lc-t [data-mo="${mo}"]`); if (b) { const w = 340, x = Math.min(b.offsetLeft, q.width - w); P.style.right = ''; P.style.left = Math.max(x, 10 - (q.left - K.left)) + 'px' } }
    window.visualViewport && visualViewport.addEventListener('resize', () => { if (mo === 'ma') datP() });   // bàn phím bật, tắt
    let hen = 0; const henXep = () => { clearTimeout(hen); hen = setTimeout(xep, 60) };

    function capNhat() { const doi = nap(); const it = DS.length < (document.documentElement.classList.contains('gon-dt') ? 1 : o.it || 5); if (R.hidden !== it) { R.hidden = it; cheO = '' } if (it) return; if (doi && !mo) { apDung() } henXep() }
    dsMoi = () => DS; if (o.lop) R.classList.add(o.lop); addEventListener('resize', () => { capNhat(); henXep() });
    khung.append(R); new ResizeObserver(henXep).observe(khung); [0, 400, 1500, 4000].forEach(t => setTimeout(capNhat, t)); setInterval(() => { if (!document.hidden && !mo) capNhat() }, 60000);
    new MutationObserver(m => { if (m.some(x => !R.contains(x.target) && [...x.addedNodes, ...x.removedNodes].some(n => n.nodeType === 1 && n !== R && !bo3.test(n.className || '')))) henXep() }).observe(khung, { childList: true }); document.addEventListener('fullscreenchange', henXep); addEventListener('click', () => setTimeout(henXep, 320));
    const bo3 = /^(lb|nhan|nh\b|nn)/;
    document.fonts && document.fonts.ready.then(henXep);
    return { el: R, tt: S, capNhat, xoa, get kq() { return kq }, get co() { return co() }, dat(x) { nap(); Object.assign(S, x); apDung(); veP() } };
  }
  return { tao, ds: () => dsMoi(), tuQuy, loaiChuan, huongMa, tangSo, tenLoai };
})();
