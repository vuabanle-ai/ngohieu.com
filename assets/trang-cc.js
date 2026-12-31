// Giao diện sa bàn chung cư dùng chung (mẫu Lumière): cột tầng bên trái, nút tòa góc phải dưới, chú thích, mặt bằng tầng chủ đầu tư,
// thẻ căn, thanh lọc căn (loc-can.js), link #toa-tang hoặc #mã-căn. Dựng 3D bằng assets/sa-ban-cc.js.
// Trang chỉ cần: <div class="bc-san" id="stage">…<header class="top">…</header></div>, nạp tim-thong-minh.js, loc-can.js, nhan-ngoai.js, rồi:
//   import { moTrang } from '/assets/trang-cc.js?v=45';
//   moTrang({ hinh: 'hinh-3d.json?v=1', quy: 'quy-hang.json',           // quy: { available, check, sold } theo mã căn; null nếu chưa có
//     ten3d: 'Sa bàn 3D …', TEN: { T1: 'Tòa T1' }, tenTang: (t, f) => 'tầng hiển thị',
//     can: (t, f, u, nhom) => ({ ma, l, loai, sd, xd, dl: [['DTSD', '…']] }),   // u: căn trong hinh-3d.json; trả null để bỏ
//     mb: (t, f, nhom) => ({ anh, ap }),  khac: (t, f) => 'ghi chú tầng chưa có mặt bằng',
//     dau: 'T1' (tòa mở khi bấm tầng lúc chưa chọn tòa), ghiChu: 'dòng nhỏ dưới chú thích', zalo: 'https://zalo.me/…' });
import { taoSaBan, MAU_LOAI, loaiChung } from '/assets/sa-ban-cc.js?v=40';
const CSS = `
#stage .top{position:absolute;left:12px;right:68px;top:12px;z-index:5;display:flex;gap:10px;align-items:center;flex-wrap:wrap;pointer-events:none}#stage .top>*{pointer-events:auto}
#stage .brand{background:#e31b23;color:#fff;border-radius:14px;padding:8px 16px;line-height:1.1;box-shadow:0 6px 20px rgba(227,27,35,.3)}#stage .brand b{display:block;font-size:19px;font-weight:800}#stage .brand span{font-size:12px;opacity:.9}
#stage canvas{display:block;position:absolute;inset:0;width:100%!important;height:100%!important}
#stage{touch-action:none;user-select:none;isolation:isolate;background:linear-gradient(#cfe0ea,#dbe4ea 60%)}
#tangNav{position:absolute;left:12px;top:96px;bottom:64px;z-index:6;width:76px;background:rgba(255,255,255,.96);border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.18);display:flex;flex-direction:column;overflow:hidden}
#tangNav>b{display:block;background:#e31b23;color:#fff;font-size:15px;text-align:center;padding:8px 2px}
#tangToa{border:0;border-bottom:1px solid #d9dbdd;background:#1d2023 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23fff'/%3E%3C/svg%3E") no-repeat right 6px center;color:#fff;font:700 13px "Be Vietnam Pro",system-ui,sans-serif;min-height:38px;padding:0 16px 0 6px;-webkit-appearance:none;appearance:none;text-align:center;text-align-last:center;cursor:pointer;flex:none;width:100%}#tangToa option{color:#1d2023;background:#fff}
#tangDs{overflow-y:auto;display:flex;flex-direction:column;overscroll-behavior:contain}
#tangDs button{border:0;border-bottom:1px solid #eceef0;background:none;min-height:40px;font:700 16px "Be Vietnam Pro",system-ui,sans-serif;color:#1d2023;flex:none;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 4px;cursor:pointer}
#tangDs button:hover{background:#f1f2f3}#tangDs button.ca{font-size:14px;background:#1d2023;color:#fff}#tangDs button[aria-pressed=true]{background:#e31b23;color:#fff}#tangDs button.de{color:#a3a8ad;font-weight:500}
#tangDs button u{text-decoration:none;min-width:20px;height:20px;border-radius:10px;background:#16874a;color:#fff;font-size:11px;display:inline-flex;align-items:center;justify-content:center;padding:0 5px}
#toaNut{position:absolute;right:12px;bottom:12px;z-index:6;display:flex;background:#fff;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.2);overflow:hidden;max-width:calc(100% - 24px);overflow-x:auto}
#toaNut button{border:0;border-left:1px solid #e2e4e6;background:none;min-height:44px;padding:0 14px;font:700 14.5px "Be Vietnam Pro",system-ui,sans-serif;color:#1d2023;white-space:nowrap;cursor:pointer;flex:none}
#toaNut button:first-child{border-left:0}#toaNut button:hover{background:#f1f2f3}#toaNut button[aria-pressed=true]{background:#1d2023;color:#fff}
/* iPad, máy tính (từ 701 px): hàng nút trên sa bàn xếp gọn, thẳng hàng, không để khoảng trống (anh Hiếu chốt kiểu này 31/12/2026 cho mọi sa bàn chung cư).
   Hàng 1: tiêu đề, Ẩm thực, Tiện ích, Toàn màn hình. Hàng 2: thanh tên tòa (bỏ chữ "Tòa") sát mép trái, tiêu chí lọc căn liền bên phải, nút vệ tinh #nenBtn ở mép phải.
   Cột tầng ngay dưới, kéo tới đáy; lọc căn không đủ chỗ ở hàng 2 thì xuống hàng 3 sát cột tầng. Vị trí do xepDau trong moTrang tính (--cc-h2…). Điện thoại do gon-dt.js lo */
#toaNut i{font-style:normal}
@media(min-width:701px){#stage header.top{top:10px;right:calc(var(--cc-tmh,155px) + 20px);flex-wrap:nowrap}#stage header.top .brand{padding:5px 16px;min-width:0;flex:0 1 auto}#stage header.top .brand :is(b,span){display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#stage #tmh{top:10px!important}
#toaNut{top:var(--cc-h2,62px)!important;bottom:auto!important;left:12px!important;right:auto!important;max-width:calc(100% - 24px - var(--cc-nb,0px))}#toaNut button{min-height:44px;padding:0 11px;font-size:14px}#toaNut i{display:none}
#tangNav{top:calc(var(--cc-h2,62px) + 52px);bottom:12px}#tangToa{font-size:12px;padding:0 13px 0 3px;background-position:right 4px center}
#stage #nenBtn#nenBtn{top:var(--cc-h2,62px)!important;bottom:auto!important;right:var(--cc-nbr,12px)!important;left:auto!important;min-height:44px;font-size:14px}
#mbBg{top:calc(var(--cc-h2,62px) + 52px)}#stage.lc-h3 #mbBg{top:calc(var(--cc-h2,62px) + 104px)}#stage .chu{bottom:12px!important}
#stage .lc.cc-x{top:var(--lc-t)!important;left:var(--lc-l)!important;right:auto!important;width:var(--lc-w)!important}
#stage:has(#tangDs button[aria-pressed=true]:not(.ca)) .chu{min-width:0;max-width:none}#stage:has(#tangDs button[aria-pressed=true]:not(.ca)) .chu :is(br,span){display:none}#stage:has(#tangDs button[aria-pressed=true]:not(.ca)) .chu::after{content:"© Esri";color:#5c6166;font-size:12px;margin-left:12px}}
@media(min-width:701px) and (max-width:1279px){#toaNut button{padding:0 6px;font-size:13.5px}#stage #nenBtn#nenBtn{padding:0 10px}}
@media(min-width:701px) and (max-width:900px){#stage header.top .brand{padding:5px 12px}#stage header.top .brand b{font-size:17px}}
#stage .chu{position:absolute;left:100px;bottom:12px;z-index:5;background:rgba(255,255,255,.95);border-radius:12px;padding:8px 12px;font-size:13px;max-width:min(470px,calc(100% - 520px));min-width:260px;box-shadow:0 6px 20px rgba(0,0,0,.15)}
#stage .chu i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin:0 5px 0 8px}#stage .chu i:first-child{margin-left:0}#stage .chu span{color:#5c6166;font-size:12px}
#mbt{position:absolute;right:12px;top:128px;max-height:calc(100% - 196px);z-index:6;width:min(440px,calc(100% - 120px));background:#fff;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);overflow:hidden;display:flex;flex-direction:column}
#mbt[hidden]{display:none}#mbt img[hidden]{display:none}#mbt select{border:1px solid #d9dbdd;background:#f4f5f6;border-radius:8px;min-height:34px;padding:0 6px;font:700 16px "Be Vietnam Pro",system-ui,sans-serif;color:#1d2023;max-width:46%}#mbt .d #mbtTo{margin-left:auto}#mbt .d{display:flex;align-items:center;gap:8px;padding:8px 10px 6px 14px}#mbt .d b{flex:1;font-size:15px}
#mbt .d button{border:0;background:#eceef0;border-radius:8px;min-height:32px;padding:0 10px;font-weight:600;font-size:13px;cursor:pointer}#mbt .d button.x{width:32px;padding:0;font-size:20px;line-height:1}
#mbt p{margin:0 14px 6px;font-size:13px;color:#5c6166}
#mbBg{position:absolute;right:12px;top:128px;z-index:6;border:0;background:#fff;border-radius:10px;min-height:38px;padding:0 14px;font:600 14px "Be Vietnam Pro",system-ui,sans-serif;color:#1d2023;box-shadow:0 4px 14px rgba(0,0,0,.22);cursor:pointer}#mbBg[hidden]{display:none}
#mbt img{display:block;width:100%;height:auto;max-height:38%;min-height:120px;flex:0 1 auto;object-fit:contain;background:#f4f5f6;cursor:zoom-in}
#mbt .dsc{overflow:auto;min-height:0;flex:1 1 auto}
.dsc{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:4px 10px;margin:0 14px 8px;padding:0;list-style:none;font-size:13px}
.dsc li{display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;cursor:pointer;border-bottom:1px solid #d9dbdd;padding:3px 0}.dsc li b{font-weight:600;white-space:nowrap}.dsc li.on b,.dsc li:hover b{color:#e31b23}
.dsc li i{font-style:normal;color:#5c6166;font-size:12px;margin:0 6px;white-space:nowrap}.dsc li span{color:#5c6166;white-space:nowrap}
#tom{position:absolute;left:100px;bottom:62px;z-index:7;width:min(320px,calc(100% - 112px));background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:10px 12px 12px}
#tom[hidden]{display:none}#tom .d{display:flex;align-items:center;gap:8px}#tom .d b{flex:1;font-size:17px}#tom .d button{border:0;background:#eceef0;border-radius:8px;width:32px;height:32px;font-size:20px;line-height:1;cursor:pointer}
#canhThe{position:absolute;left:100px;bottom:62px;z-index:7;width:min(300px,calc(100% - 112px));background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.28);padding:10px 12px 12px;font-size:14px}#canhThe[hidden]{display:none}#canhThe .d{display:flex;align-items:center;gap:8px}#canhThe .d b{flex:1;font-size:16.5px}#canhThe .d button{border:0;background:#eceef0;border-radius:8px;width:32px;height:32px;font-size:20px;cursor:pointer}#canhThe p{margin:4px 0 10px;color:#5c6166}#canhThe a{display:block;text-align:center;background:#e31b23;color:#fff;border-radius:9px;padding:10px;font-weight:700;text-decoration:none}
#tom .t{display:inline-block;margin:2px 0 6px;font-size:12.5px;font-weight:700;border-radius:6px;padding:1px 8px;background:#eceef0}
#tom dl{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin:0 0 10px;font-size:14px}#tom dt{color:#5c6166}#tom dd{margin:0;font-weight:600}
#tom .nn2{display:flex;gap:6px}#tom .nn2 a,#tom .nn2 button{flex:1;min-height:40px;border:0;border-radius:9px;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer}
#tom .nn2 a{background:#0068ff;color:#fff}#tom .nn2 button{background:#eceef0}
#tangTin{position:absolute;left:100px;bottom:62px;z-index:6;margin:0;max-width:min(360px,calc(100% - 170px));background:rgba(255,255,255,.94);border-radius:10px;padding:7px 11px;font-size:13px;line-height:1.35;box-shadow:0 4px 14px rgba(0,0,0,.2);pointer-events:none}#tangTin[hidden]{display:none}@media(max-width:700px){#tangTin{left:58px;bottom:44px;font-size:12px}}
#loi3d{position:absolute;left:100px;right:12px;bottom:70px;margin:0;background:rgba(255,255,255,.95);border-radius:10px;padding:8px 12px;font-size:13px;z-index:8}#loi3d button{border:0;background:#e31b23;color:#fff;border-radius:8px;padding:4px 10px;font-weight:600}
#xem{position:fixed;inset:0;z-index:2000;background:rgba(10,12,14,.92);display:flex;align-items:center;justify-content:center;padding:16px}#xem[hidden]{display:none}
#xem img{max-width:100%;max-height:calc(100% - 50px);object-fit:contain}#xem button{position:absolute;top:12px;right:12px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;font-size:24px;line-height:1}
#xem p{position:absolute;left:16px;bottom:10px;right:16px;margin:0;color:#fff;font-size:14px;text-align:center}
@media(max-width:900px){#stage .chu{display:none}}
@media(max-width:700px){#stage .top{flex-wrap:nowrap}#stage .brand{min-width:0;padding:7px 12px}#stage .brand b{font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#stage .brand span{display:none}#tangNav{top:72px;width:58px;bottom:118px}#tangDs button{min-height:36px;font-size:15px}#tangToa{font-size:11px;padding:0 12px 0 2px;background-position:right 3px center}
 #toaNut{left:6px;right:6px;bottom:6px}#toaNut button{flex:1 0 auto;padding:0 8px;font-size:13px}#mbt{left:70px;right:6px;width:auto;top:auto;bottom:56px;height:46%}#mbt img{max-height:40%}
 #tom{left:70px;right:6px;width:auto;bottom:56px}.dsc{grid-template-columns:1fr}#loi3d{left:70px;bottom:60px}}`;
const so = (x, n = 2) => Number(x).toLocaleString('vi-VN', { maximumFractionDigits: n });
const tenLoai = l => l.replace(/^(\d)PN(\+?)$/, (_, n, c) => n + ' ngủ' + (c ? ' +' : ''));

export async function moTrang(C) {
  const $ = id => document.getElementById(id), st = $('stage');
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  st.insertAdjacentHTML('beforeend', `<nav id="tangNav" aria-label="Chọn tầng"><b>Tầng</b><select id="tangToa" aria-label="Chọn tòa"></select><div id="tangDs"></div></nav><nav id="toaNut" aria-label="Chọn tòa"></nav><div class="chu"></div>
<div id="mbt" hidden role="region" aria-label="Mặt bằng tầng"><div class="d"><b id="mbtTen" hidden></b><select id="mbtToa" aria-label="Chọn tòa"></select><select id="mbtTang" aria-label="Chọn tầng"></select><button type="button" id="mbtTo">Xem bản gốc</button><button type="button" class="x" id="mbtX" aria-label="Đóng mặt bằng">×</button></div><p id="mbtGhi"></p><img id="mbtImg" alt="" referrerpolicy="no-referrer"><ul class="dsc" id="mbtDs"></ul></div>
<div id="canhThe" hidden role="dialog" aria-live="polite"><div class="d"><b id="canhTen"></b><button type="button" id="canhX" aria-label="Đóng">×</button></div><p id="canhGhi"></p><a id="canhMo" href="#">Mở sa bàn dự án này</a></div><div id="tom" hidden role="dialog" aria-live="polite" aria-label="Căn đang chọn"><div class="d"><b id="tomTen"></b><button type="button" id="tomX" aria-label="Đóng">×</button></div><span class="t" id="tomLoai"></span><dl id="tomDl"></dl><div class="nn2"><button type="button" id="tomMb">Mặt bằng tầng</button><a id="tomZalo" href="${C.zalo || 'https://zalo.me/0914669669'}" target="_blank" rel="noopener">Hỏi căn qua Zalo</a></div></div>
<button type="button" id="mbBg" hidden>Bản vẽ gốc</button>
<p id="tangTin" role="status" hidden></p>
<p id="loi3d" hidden><span id="loi3dChu"></span> <button type="button" id="loi3dNut">Thử lại 3D</button></p>`);
  // màn từ 701 px: xếp hàng nút trên sa bàn (xem khối CSS "iPad, máy tính"). Tiêu đề nằm ngoài sa bàn thì thanh tòa lên sát mép trên, cùng hàng nút Toàn màn hình
  const rong = matchMedia('(min-width:701px)'), vua = matchMedia('(min-width:1090px) and (max-width:1279px)'), NGAN = { 'Xem ảnh vệ tinh': 'Vệ tinh', 'Xem mặt bằng khu': 'Mặt bằng' }, DAI = { 'Vệ tinh': 'Xem ảnh vệ tinh', 'Mặt bằng': 'Xem mặt bằng khu' };
  const px = (k, v) => { v = Math.round(v) + 'px'; if (st.style.getPropertyValue(k) !== v) st.style.setProperty(k, v) }, lop = (e, c, b) => { if (e.classList.contains(c) !== b) e.classList.toggle(c, b) };   // không ghi lại giá trị cũ: MutationObserver sẽ gọi lặp mãi
  const xepDau = () => { const K = st.getBoundingClientRect(); if (!K.width) return; const R = st.querySelector('.lc'), q = e => e.getBoundingClientRect(), hd = st.querySelector('header.top'), tm = $('tmh'), nb = $('nenBtn');
    if (!rong.matches) { R && lop(R, 'cc-x', false); return lop(st, 'lc-h3', false) }
    if (nb) { const c = nb.textContent.trim(), d = (vua.matches ? NGAN : DAI)[c]; if (d) { nb.textContent = d; nb.title = vua.matches ? c : '' } }   // iPad ngang: nút đổi nền ghi ngắn để tiêu chí lọc căn còn chỗ trên cùng hàng
    const tw = tm && st.contains(tm) ? q(tm).width : 0, hb = hd ? q(hd).bottom - K.top : 0, trong = hb > 20, h2 = trong ? Math.max(62, Math.round(hb + 5)) : 10, nw = nb && getComputedStyle(nb).display !== 'none' ? q(nb).width : 0, phai = (nw ? nw + 8 : 0) + (!trong && tw ? tw + 8 : 0);
    px('--cc-tmh', tw || 155); px('--cc-h2', h2); px('--cc-nbr', !trong && tw ? tw + 20 : 12); px('--cc-nb', phai);
    if (!R || R.hidden || R.classList.contains('gon') || R.classList.contains('lc-hang')) { R && lop(R, 'cc-x', false); return lop(st, 'lc-h3', !!R && !R.hidden && parseFloat(R.style.top) > h2 + 40) }
    const n = R.querySelectorAll('.lc-t .lc-o').length || 4, a = q($('toaNut')).right - K.left + 8, b = K.width - 12 - phai, d2 = b - a >= n * 118;
    if (d2) { px('--lc-t', h2); px('--lc-l', a); px('--lc-w', Math.min(n * 168, b - a)) } else { px('--lc-t', h2 + 52); px('--lc-l', 96); px('--lc-w', Math.min(n * 168, K.width - 108)) } lop(R, 'cc-x', true); lop(st, 'lc-h3', !d2) };
  let henDau = 0; const datTn = () => { if (!henDau) henDau = requestAnimationFrame(() => { henDau = 0; xepDau() }) };
  addEventListener('resize', datTn); [0, 300, 800, 2000, 4500].forEach(t => setTimeout(datTn, t)); document.fonts && document.fonts.ready && document.fonts.ready.then(datTn); vua.addEventListener('change', datTn);
  new MutationObserver(datTn).observe(st, { childList: true }); st.addEventListener('click', e => { if (e.target.id === 'nenBtn') setTimeout(datTn, 0) });
  if (!$('xem')) document.body.insertAdjacentHTML('beforeend', '<div id="xem" hidden role="dialog" aria-label="Xem ảnh"><button type="button" aria-label="Đóng">×</button><img alt="" referrerpolicy="no-referrer"><p></p></div>');
  let Q = { available: {}, check: {}, sold: {} };
  if (C.quy) try { const r = await fetch(C.quy, { cache: 'no-cache' }); if (r.ok) { const q = await r.json(); Q = { available: q.available || {}, check: q.check || {}, sold: q.sold || {} } } } catch (e) {}
  if (C.quyBu) Q = C.quyBu(Q) || Q;
  const tt = ma => Q.available[ma] ? 'con' : Q.check[ma] ? 'check' : Q.sold[ma] ? 'ban' : 'na';
  const H = typeof C.hinh === 'string' ? await fetch(C.hinh).then(r => r.json()) : C.hinh;
  const TEN = C.TEN || Object.fromEntries(Object.keys(H.toa).map(k => [k, 'Tòa ' + k])), TK = Object.keys(H.toa);
  const tenTang = C.tenTang || ((t, f) => String(f)), NT = Math.max(...TK.map(t => H.toa[t].n || (H.tang && (H.tang.n || (H.tang.cao || []).length)) || 25));
  // ---- căn ----
  const CAN = {}, TANG = {}, MA = {};
  for (const t of TK) for (const n of H.toa[t].nhom || []) for (const f of n.t) for (const u of n.o) {
    const c = C.can(t, f, u, n); if (!c) continue; c.t = t; c.f = f; c.nhom = n; c.loai = c.loai || loaiChung(c.l); c.dt = c.dt ?? (c.sd ? +String(c.sd).replace(',', '.') : null);
    if (!CAN[c.ma]) CAN[c.ma] = c; ((TANG[t] = TANG[t] || {})[f] = TANG[t][f] || []).push(c.ma); MA[`${t}|${f}|${u.c}`] = c.ma }
  const coQuy = Object.keys(Q.available).length + Object.keys(Q.check).length + Object.keys(Q.sold).length > 0;
  const gia = ma => (Q.available[ma] || Q.check[ma] || {}).gia;
  const nhan = ma => { const c = CAN[ma]; if (!c) return {}; const s = tt(ma), g = gia(ma);
    return { phu: (C.phu ? C.phu(c) : [c.l, c.dsc || (c.sd ? `${c.xd ? c.xd + ' / ' : ''}${c.sd} m²` : '')].filter(Boolean).join('</i><i>')) + (s === 'ban' ? '</i><i>Đã bán' : g ? `</i><i>${so(g > 1e6 ? g / 1e9 : g / 1e3)} tỷ` : s === 'con' ? '</i><i>Hỏi giá' : s === 'check' ? '</i><i>Check admin' : '') } };
  // ---- chú thích ----
  const ghi = C.ghiChu || 'Khung căn theo mặt bằng chủ đầu tư; vị trí tòa, chiều cao tầng minh họa; ảnh vệ tinh © Esri.';
  if (coQuy) st.querySelector('.chu').innerHTML = `<i style="background:#16874a"></i>Còn hàng<i style="background:#f2b705"></i>Check admin<i style="background:#8f9499"></i>Đã bán<i style="background:#fff;border:1px solid #b9bdc1"></i>Chưa có trong bảng hàng<br><span>${ghi}</span>`;
  else { const ds = [...new Set(Object.values(CAN).map(c => c.loai))].filter(l => MAU_LOAI[l]).sort((a, b) => Object.keys(MAU_LOAI).indexOf(a) - Object.keys(MAU_LOAI).indexOf(b));
    st.querySelector('.chu').innerHTML = ds.map(l => `<i style="background:${MAU_LOAI[l]}"></i>${tenLoai(l)}`).join('') + `<br><span>${C.matTien || Object.values(H.toa).some(x => x.mt) ? 'Mặt ngoài tòa theo phối cảnh, ảnh chụp chủ đầu tư; màu theo loại căn hiện trên mặt bằng khi chọn tầng (chưa có bảng hàng).' : 'Màu theo loại căn (chưa có bảng hàng).'} ${ghi}</span>` }
  $('toaNut').innerHTML = `<button type="button" data-t="" aria-pressed="true">Cả dự án</button>` + TK.map(t => `<button type="button" data-t="${t}">${TEN[t].replace(/^Tòa (?=[A-Z0-9])/, '<i>Tòa </i>')}</button>`).join('') + (C.canh && C.canh.khu ? `<button type="button" data-t="*">${C.canh.khu}</button>` : '');
  const S = { t: '', f: null, ma: null }; let S3 = null;
  // ---- cột tầng ----
  const veToaChon = () => { const e = $('tangToa'); if (!e.options.length) e.innerHTML = `<option value="">${TK.length > 1 ? 'Cả ' + TK.length + ' tòa' : 'Cả dự án'}</option>` + TK.map(k => `<option value="${k}">${TEN[k]}</option>`).join(''); e.value = S.t || '' };
  const veTang = () => { veToaChon(); const t = S.t, co = t ? TANG[t] || {} : {}, n = t ? (H.toa[t].n || NT) : NT, dem = f => (t ? [t] : TK).reduce((s, k) => s + ((TANG[k] || {})[f] || []).filter(m => tt(m) === 'con').length, 0), tong = f => coQuy ? 0 : (t ? [t] : TK).reduce((s, k) => s + ((TANG[k] || {})[f] || []).filter(m => !CAN[m].an).length, 0);
    $('tangDs').innerHTML = (t ? `<button type="button" class="ca" data-f="0" aria-pressed="${!S.f}">Cả tòa</button>` : '') + Array.from({ length: n }, (_, k) => n - k).map(f => { const k = dem(f);
      return `<button type="button" data-f="${f}" class="${t && co[f] ? '' : 'de'}" aria-pressed="${S.f === f}" aria-label="Tầng ${tenTang(t || C.dau || TK[0], f)}">${tenTang(t || C.dau || TK[0], f)}${k && coQuy ? `<u>${k}</u>` : tong(f) ? `<small class="sl">${tong(f)}</small>` : ''}</button>` }).join('');
    document.querySelectorAll('#toaNut button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)) };
  $('tangToa').onchange = e => chonToa(e.target.value || '', S.f && e.target.value ? S.f : null);
  $('tangDs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const f = +b.dataset.f; if (!S.t) return chonToa(C.dau || TK.find(t => TANG[t]) || TK[0], f || null); moTang(S.t, f || null) };
  $('toaNut').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === '*') { S.t = ''; S.f = null; S.ma = null; $('tom').hidden = true; veTang(); veMb(); hash(); document.querySelectorAll('#toaNut button').forEach(x => x.setAttribute('aria-pressed', x === b)); return S3 && S3.khu() } chonToa(b.dataset.t || '', S.f && b.dataset.t ? S.f : null) };
  $('canhX').onclick = () => { $('canhThe').hidden = true };
  // ---- mặt bằng tầng ----
  // KHÔNG mở ô danh sách căn khi chọn tầng (anh Hiếu nhắc nhiều lần, 27/12/2026): mặt bằng, mã căn, diện tích nằm ngay trên sàn tòa.
  // Tầng có bản vẽ thì chỉ thêm nút nhỏ "Bản vẽ gốc"; tầng không có căn thì hiện một dòng ghi chú rồi tự tắt.
  let henTin = 0; const tinTang = x => { clearTimeout(henTin); $('tangTin').textContent = x; $('tangTin').hidden = !x; if (x) henTin = setTimeout(() => { $('tangTin').hidden = true }, 5000) };
  const veMb = () => { const t = S.t, f = S.f; $('mbBg').hidden = true; $('mbt').hidden = true; tinTang(''); if (!t || !f || C.khongBang) return; $('mbtTen').textContent = `${TEN[t]} · Tầng ${tenTang(t, f)}`;
    $('mbtToa').innerHTML = TK.map(k => `<option value="${k}"${k === t ? ' selected' : ''}>${TEN[k]}</option>`).join('');
    { const n = H.toa[t].n || NT; $('mbtTang').innerHTML = Array.from({ length: n }, (_, k) => n - k).map(i => `<option value="${i}"${i === f ? ' selected' : ''}>Tầng ${tenTang(t, i)}</option>`).join('') }
    const ds = (TANG[t] || {})[f], im = $('mbtImg'), m = ds && C.mb ? C.mb(t, f, CAN[ds[0]].nhom) : null;
    const ka = !ds && C.khacAnh && C.khacAnh(t, f);   // tầng không có căn nhưng có bản vẽ (sảnh, tiện ích): { anh, ghi }
    if (ka) { $('mbtGhi').textContent = ka.ghi || ''; im.hidden = false; $('mbBg').hidden = false; tinTang(ka.ghi || ''); if (im.dataset.u !== ka.anh) { im.dataset.u = ka.anh; im.src = ka.anh } im.alt = `Mặt bằng ${TEN[t]} tầng ${tenTang(t, f)}`; $('mbtDs').innerHTML = ''; return }
    if (!ds) { $('mbtGhi').textContent = C.khac ? C.khac(t, f) : `Tầng ${tenTang(t, f)} chưa có mặt bằng công bố.`; im.hidden = true; tinTang($('mbtGhi').textContent); $('mbtDs').innerHTML = ''; return }
    $('mbtGhi').textContent = m ? `Mặt bằng tầng chủ đầu tư${m.anh && CAN[ds[0]].nhom.op ? ' ốp trên sàn tòa' : ''}${m.ap ? ', áp dụng ' + m.ap : ''}. ${(typeof C.ghiDs === 'function' ? C.ghiDs(t, f) : C.ghiDs) || 'Loại căn, diện tích theo sơ đồ:'}` : ((typeof C.ghiDs === 'function' ? C.ghiDs(t, f) : C.ghiDs) || 'Loại căn, diện tích theo sơ đồ:');
    if (m && m.anh) { const op = !!CAN[ds[0]].nhom.op; im.hidden = op; $('mbtTo').hidden = false; if (im.dataset.u !== m.anh) { im.dataset.u = m.anh; im.src = m.anh } im.alt = `Mặt bằng ${TEN[t]} ${m.ap || ''}`.trim() } else { im.hidden = true; $('mbtTo').hidden = true }
    $('mbBg').hidden = !(m && m.anh);
    $('mbtDs').innerHTML = [...new Set(ds)].map(ma => { const c = CAN[ma], g = gia(ma), s = tt(ma); return `<li data-ma="${ma}" class="${ma === S.ma ? 'on' : ''}"><b>${ma}</b><i>${c.l || ''}</i><span>${c.dsc || (c.sd ? c.sd + (c.xd ? ' / ' + c.xd : '') : '')}${s === 'ban' ? ' · Đã bán' : g ? ' · ' + so(g > 1e6 ? g / 1e9 : g / 1e3) + ' tỷ' : ''}</span></li>` }).join('') };
  $('mbtToa').onchange = e => chonToa(e.target.value, S.f);
  $('mbtTang').onchange = e => moTang(S.t, +e.target.value);
  $('mbtDs').onclick = e => { const li = e.target.closest('li'); if (li) chonCan(li.dataset.ma) };
  $('mbtImg').addEventListener('error', () => { $('mbtImg').hidden = true; $('mbtTo').hidden = true; $('mbBg').hidden = true });
  $('mbBg').onclick = $('mbtImg').onclick = $('mbtTo').onclick = () => { const x = $('xem'); x.querySelector('img').src = $('mbtImg').src; x.querySelector('p').textContent = $('mbtImg').alt; x.hidden = false };
  $('mbtX').onclick = () => moTang(S.t, null);
  { const x = $('xem'); x.querySelector('button').onclick = () => x.hidden = true; x.onclick = e => { if (e.target === x) x.hidden = true }; addEventListener('keydown', e => { if (e.key === 'Escape') x.hidden = true }) }
  // ---- thẻ căn ----
  const veTom = () => { const c = S.ma && CAN[S.ma]; if (!c) { $('tom').hidden = true; return } const s = tt(c.ma), g = gia(c.ma);
    $('tomTen').textContent = c.ten || c.ma; $('tomLoai').textContent = { con: 'Còn hàng', check: 'Check admin', ban: 'Đã bán', na: coQuy ? 'Chưa có trong bảng hàng' : 'Chuyển nhượng · hỏi căn qua Zalo' }[s];
    $('tomDl').innerHTML = [['Tòa', TEN[c.t]], ['Tầng', tenTang(c.t, c.f)], ['Loại căn', c.l], ...(c.dl || []), ...(g ? [['Giá', so(g > 1e6 ? g / 1e9 : g / 1e3) + ' tỷ']] : [])].filter(r => r[1] != null && r[1] !== '').map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    $('tom').hidden = false };
  $('tomX').onclick = () => { S.ma = null; veTom(); S3 && S3.tang(S.t, S.f); veMb() };
  $('tomMb').onclick = () => { if (!$('mbBg').hidden) return $('mbBg').click(); moTang(S.t, S.f) };
  if (C.khongBang) $('tomMb').hidden = true;
  // ---- điều khiển ----
  const hash = () => history.replaceState(null, '', S.ma ? '#' + S.ma : S.t ? '#' + S.t + (S.f ? '-' + tenTang(S.t, S.f) : '') : location.pathname + location.search);
  function chonToa(t, f) { S.t = t || ''; S.f = null; S.ma = null; $('tom').hidden = true; if (f && t) return moTang(t, f); veTang(); veMb(); hash(); if (!S3) return; t ? S3.chon(t) : (S3.chon(null), S3.nhin(null)) }
  function moTang(t, f) { S.t = t; S.f = f || null; S.ma = null; $('tom').hidden = true; veTang(); veMb(); hash(); S3 && S3.tang(t, S.f); const b = $('tangDs').querySelector('[aria-pressed=true]'); b && b.scrollIntoView({ block: 'nearest' }) }
  function chonCan(ma) { const c = CAN[ma]; if (!c) return; S.t = c.t; S.f = c.f; S.ma = ma; veTang(); veMb(); veTom(); hash(); S3 && S3.can(ma) }
  const mo3d = () => { try { S3 = taoSaBan(st, H, { anh: C.anh || (C.mb ? (t, f, n) => (C.mb(t, f, n) || {}).anh : null), ten: C.ten3d, tt, nhan, ma: (t, f, c) => MA[`${t}|${f}|${c}`] || `${t}-${f}-${c}`, loai: ma => CAN[ma] && CAN[ma].loai, sanLoai: C.sanLoai, toMauLoai: !coQuy, goc: C.goc, matTien: C.matTien, canh: C.canh, nha: C.nha, them: C.them, xa: C.xa, vt: C.vt, coChu: C.coChu, nhanCoDinh: C.nhanCoDinh, onCanh: C.canh && C.canh.the ? (k, url) => { $('tom').hidden = true; $('canhTen').textContent = k.khu || ''; $('canhGhi').textContent = k.ghi || ''; $('canhMo').hidden = !k.d3; $('canhMo').href = url; $('canhThe').hidden = false } : null,
      onToa: (t, f) => { if (!t) return chonToa(S.t, null); t === S.t && f ? moTang(t, f) : chonToa(t, S.f && S.t ? S.f : null) }, onCan: chonCan });
    $('loi3d').hidden = true } catch (e) { $('loi3d').hidden = false; $('loi3dChu').textContent = 'Máy này chưa mở được sa bàn 3D (' + (e && e.message || e) + '). Mặt bằng từng tầng xem ở phần dưới trang.'; console.error(e) } };
  $('loi3dNut').onclick = mo3d; mo3d();
  // ---- thanh lọc căn: danh sách căn từ mặt bằng (và giá từ bảng hàng nếu có) ----
  const DSCAN = Object.values(CAN).filter(c => !c.an).map(c => ({ ma: c.ma, ten: c.ten || c.ma, tt: tt(c.ma) === 'check' ? 'check' : coQuy && tt(c.ma) !== 'con' ? 'na' : 'con', gia: (g => g ? (g > 1e6 ? g : g * 1e6) : null)(gia(c.ma)), dt: c.dt, loai: c.loai, tang: tenTang(c.t, c.f), huong: c.huong || '', view: c.view || [] }))
    .filter(u => !coQuy || tt(u.ma) !== 'ban');
  if (window.LocCan) LocCan.tao({ khung: st, can: () => DSCAN, chon: chonCan, loc: tap => S3 && S3.loc(tap) });
  { const R = st.querySelector('.lc'); if (R) new MutationObserver(datTn).observe(R, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); datTn() }
  veTang();
  const theoHash = () => { const h = decodeURIComponent(location.hash.slice(1)); if (!h) return; if (CAN[h]) return chonCan(h);
    const m = h.match(/^(.+?)(?:-([0-9]+[A-Z]?))?$/i); if (!m) return; const t = TK.find(k => k.toLowerCase() === m[1].toLowerCase()); if (!t) return;
    if (!m[2]) return chonToa(t, null); const n = H.toa[t].n || NT, f = [...Array(n).keys()].map(i => i + 1).find(i => String(tenTang(t, i)).toLowerCase() === m[2].toLowerCase().replace(/^0+(?=\d)/, '')); if (f) moTang(t, f) };
  theoHash(); addEventListener('hashchange', theoHash);
  return { S3: () => S3, CAN, chonCan, chonToa, moTang };
}
