/* Tìm kiếm hiểu ý dùng chung cho ngohieu.com (trang chủ, dự án, tìm căn rẻ, ẩm thực, tiện ích).
   Không phân biệt dấu, chữ hoa, gõ liền hay gõ cách ("ha noi" = "Hanoi"); hiểu viết tắt (OCP2, HN, HCM, HSG),
   chữ Telex/VNI chưa ra dấu ("haf nooij"), gõ sai vài ký tự, gõ đảo thứ tự. Chạy ngay trên máy khách, không gọi máy chủ.
   TTM.tao(ds, x => [[chữ, trọng số], …]).tim(câu) -> { ds: [x, …] xếp hợp nhất trước, kieu: 'het'|'dung'|'gan' } */
(function (G) {
  const chuan = s => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/&/g, ' ').replace(/[^a-z0-9぀-ヿ㐀-鿿가-힯]+/g, ' ').trim();
  const tach = s => { s = chuan(s); return s ? s.split(' ') : [] };
  const VT = { hn: 'ha noi', hcm: 'ho chi minh', tphcm: 'ho chi minh', tpchm: 'ho chi minh', sg: 'ho chi minh', saigon: 'ho chi minh', hp: 'hai phong', hy: 'hung yen', qn: 'quang ninh', bn: 'bac ninh', dn: 'da nang', hl: 'ha long', vh: 'vinhomes', vhome: 'vinhomes', vhomes: 'vinhomes', vinhome: 'vinhomes', vihomes: 'vinhomes', ocp: 'ocean park', op: 'ocean park', cc: 'chung cu', bt: 'biet thu', lk: 'lien ke', sh: 'shophouse', tmdv: 'thuong mai' };
  const THUA = new Set('du an bang gia quy can mua ban cho tim kiem toi minh anh em muon o tai gan khu xem cac nhung co nao gi la va thue voi the hoi nhe a oi nhat can do thi phan'.split(' '));
  // bung viết tắt: ocp2 -> ocean park 2, hn -> ha noi
  const bung = ts => ts.flatMap((t, i) => { if (t === 'sai' && ts[i + 1] === 'gon') return ['ho', 'chi', 'minh']; if (t === 'gon' && ts[i - 1] === 'sai') return []; const m = t.match(/^(?:vh)?(ocp|op|oceanpark)(\d)$/); return m ? ['ocean', 'park', m[2]] : VT[t] ? VT[t].split(' ') : [t] });
  const telex = t => { const u = t.replace(/dd/g, 'd').replace(/aa/g, 'a').replace(/ee/g, 'e').replace(/oo/g, 'o').replace(/([aou])w/g, '$1'); return /[aeiouy]/.test(u) && u.length > 2 ? u.replace(/([aeiouy][a-z]*?)[sfrxj]$/, '$1') : u };
  const vni = t => /^[a-z]+\d[a-z0-9]*$/.test(t) ? t.replace(/\d/g, '') : t;
  // đưa về âm đọc để bắt lỗi chính tả: x/s, ch/tr, k/c/q, i/y, ph/f, l/n đầu từ…
  const am = w => w.replace(/ngh/g, 'ng').replace(/gh/g, 'g').replace(/ph/g, 'f').replace(/ch|tr/g, 'c').replace(/th/g, 't').replace(/ck|[kq]/g, 'c').replace(/y/g, 'i').replace(/[xz]/g, 's').replace(/w/g, 'v').replace(/^gi(?=[aeou])/, 'd').replace(/^n(?=[aeiou])/, 'l').replace(/(.)\1+/g, '$1');
  function cach(a, b, max) {               // khoảng cách sửa chữ, có tính đảo hai chữ liền nhau
    const m = a.length, n = b.length; if (Math.abs(m - n) > max) return 99; let p2 = null, p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const c = [i]; let be = i; for (let j = 1; j <= n; j++) { const k = a[i - 1] === b[j - 1] ? 0 : 1; c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + k); if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1); if (c[j] < be) be = c[j] } if (be > max) return 99; p2 = p; p = c }
    return p[n];
  }
  function tao(ds, lay) {
    const D = ds.map((x, i) => ({ x, i, f: lay(x).filter(f => f[0]).map(([t, w, vt]) => { const ts = tach(t), dau = new Set(), cuoi = new Set(); let sq = ''; for (const u of ts) { dau.add(sq.length); sq += u; cuoi.add(sq.length) } return { ts, sq, dau, cuoi, w, vt: vt ? ts.map(u => u[0]).join('') : '' } }) }));
    let TV = null;                          // kho từ: mọi từ và cặp từ liền nhau, chỉ dựng khi cần đoán lỗi gõ
    const khoTu = () => { if (TV) return TV; const M = new Map(); for (const d of D) { const r = new Set(); for (const f of d.f) f.ts.forEach((t, k) => { r.add(t); if (f.ts[k + 1] && f.w > 1) r.add(t + f.ts[k + 1]) }); r.forEach(t => M.set(t, (M.get(t) || 0) + 1)) } return TV = [...M].map(([t, n]) => ({ t, n, a: am(t) })) };
    // mảnh u (đã dính liền) có nằm đúng đầu từ trong ô chữ f không: 3 trọn từ, 2 đầu từ, 1 nằm giữa mã
    const khop = (u, f, cuoiCau, so) => { let i = -1, r = 0; while ((i = f.sq.indexOf(u, i + 1)) >= 0) { if (f.dau.has(i)) { if (f.cuoi.has(i + u.length)) return 3; if (!so && (u.length > 2 || cuoiCau)) r = 2 } else if (!r && /\d/.test(u) && u.length > 2 && !so) r = 1 }
      if (!r && f.vt && u.length > 2) { const v = u.replace(/^vh/, 'v'); if (f.vt.includes(v) || (u !== v && v.length > 2 && f.vt.includes(v.slice(1)))) r = 2.5 } return r };
    // gõ tắt: một hai chữ đầu ("lu ha se") hoặc bỏ nguyên âm ("mst", "lmr"), chỉ xét ở tên, tên khác, từ khoá, khu vực
    const xuong = w => w[0] + w.slice(1).replace(/[aeiouy]/g, '');
    const khopTat = (u, f) => { if (f.w < 4 || /^\d/.test(u)) return 0; for (const i of f.dau) if (f.sq.startsWith(u, i)) return 1.5; return u.length > 2 && !/[aeiouy]/.test(u.slice(1)) && f.ts.some(t => t.length > 3 && xuong(t).startsWith(u)) ? 1.2 : 0 };
    function cham(d, ts, tat) {                  // ghép các từ khách gõ thành mảnh dài nhất có trong d; thiếu một từ là 0
      const n = ts.length, nho = new Map();
      const di = i => { if (i === n) return 0; if (nho.has(i)) return nho.get(i); let best = -1;
        for (let j = n; j > i; j--) { const u = ts.slice(i, j).join(''), so = j - i > 1 && /^\d{1,2}$/.test(ts[j - 1]); let s = 0;
          if (!tat && j < n && /^\d{1,2}$/.test(ts[j]) && !/\d/.test(ts[j - 1])) continue;        // "park 2" phải đi liền nhau
          for (const f of d.f) { const k = khop(u, f, j === n, so || /^\d{1,2}$/.test(u)) || (tat ? khopTat(u, f) : 0); if (k) s = Math.max(s, f.w * k * (u.length + (j - i - 1) * 3)) }
          if (s) { const r = di(j); if (r >= 0) best = Math.max(best, s + r) } }
        nho.set(i, best); return best };
      const s = di(0); if (s <= 0) return 0; const q = ts.join(''); let t = 0; for (const f of d.f) if (f.sq === q) t = f.w * 40; else if (f.sq.startsWith(q)) t = Math.max(t, f.w * 12); return s + t;
    }
    const cao = r => r.length ? Math.max(...r.map(x => x.s)) : 0;
    const xep = r => r.sort((a, b) => b.s - a.s || a.d.i - b.d.i).map(x => x.d.x);
    const dung = (cau, tat) => { let r = []; for (const d of D) { let s = 0, lien = false; for (const ts of cau) if (ts.length) { const k = cham(d, ts, tat); if (k) { s = Math.max(s, k); const u = ts.join(''), so = /^\d{1,2}$/.test(ts[ts.length - 1]); lien = lien || (ts.length > 1 && d.f.some(f => khop(u, f, true, so) >= 2)) } } if (s) r.push({ d, s, lien }) }
      if (r.some(x => x.lien)) r = r.filter(x => x.lien); return r };   // cả câu nằm liền nhau thì chỉ lấy những dòng như vậy
    const ganTu = t => { if (/\d/.test(t) || t.length < 2) return []; const a = am(t), max = t.length < 4 ? 0 : t.length < 6 ? 1 : 2, r = [];
      for (const v of khoTu()) { if (/\d/.test(v.t)) continue; let c = v.a === a ? .3 : max ? cach(a, v.a, max) : 99; if (c > max && a.length > 4 && v.a.length > a.length) c = cach(a, v.a.slice(0, a.length), max - (max > 1)) + .5; if (c <= max + .5) r.push([v.t, c, v.n]) }
      return r.sort((x, y) => x[1] - y[1]).slice(0, 14) };
    function doan(ts) {                     // chịu gõ sai: mỗi từ được thay bằng các từ gần giống nhất đang có
      const SO = /^\d{1,2}$/, kem = []; ts = ts.filter((t, i) => { if (i && SO.test(t) && !/\d/.test(ts[i - 1])) { kem[i - 1 - kem.bo] = t; kem.bo++; return false } return true }, kem.bo = 0);      // số đi kèm từ đứng trước: "park 2"
      const alt = ts.map(t => [[t, 0], ...ganTu(t).filter(x => x[0] !== t)]); let r = [];
      for (const d of D) { let s = 0, sai = 0, ok = true; for (let i = 0; i < ts.length; i++) { let b = 0, c0 = 0; for (const [w, c] of alt[i]) for (const f of d.f) { if (c && f.w < 4) continue; const k = khop(w + (kem[i] || ''), f, i === ts.length - 1, !!kem[i] || SO.test(w)); if (k) { const v = f.w * k * ts[i].length / (1 + c * 1.5); if (v > b) { b = v; c0 = c } } } if (!b) { ok = false; break } s += b; sai += c0 } if (ok) r.push({ d, s, sai }) }
      if (r.length) { const m = Math.min(...r.map(x => x.sai)); r = r.filter(x => x.sai <= m + .35); const M = Math.max(...r.map(x => x.s)); r = r.filter(x => x.s >= M * .4) } return r;
    }
    function phan(ts) {                     // khớp một phần: bỏ từ lạ, giữ từ đặc trưng (không tính từ có ở quá nhiều dòng như "vinhomes")
      const tong = ts.join('').length, co = ts.map(t => D.map(d => t.length < 3 && !/\d/.test(t) ? 0 : Math.max(0, ...d.f.filter(f => f.w >= 4).map(f => khop(t, f, false, /^\d{1,2}$/.test(t)) > 1 ? f.w * t.length : 0)))), r = [];
      const hiem = co.map(c => c.filter(Boolean).length <= Math.max(3, D.length * .25));
      D.forEach((d, k) => { let s = 0, dai = 0, dt = false; ts.forEach((t, i) => { if (co[i][k]) { s += co[i][k]; dai += t.length; if (hiem[i] && t.length > 2) dt = true } }); if (dt && dai >= tong * .34) r.push({ d, s, dai }) });
      const m = Math.max(0, ...r.map(x => x.dai)); return r.filter(x => x.dai === m);
    }
    function tim(q) {
      const t0 = tach(q); if (!t0.length) return { ds: ds.slice(), kieu: 'het' };
      const loc = t => { const r = t.filter(w => !THUA.has(w)); return r.length ? r : t }, b0 = bung(t0);
      let r = dung([t0, b0]); if (r.length) return { s: cao(r), ds: xep(r), kieu: 'dung' };
      const t1 = loc(t0), b1 = bung(t1); if (t1.length < t0.length) { r = dung([t1, b1]); if (r.length) return { s: cao(r), ds: xep(r), kieu: 'dung' } }
      const tl = loc(t0.map(telex)); r = dung([tl, bung(tl)]); if (r.length) return { s: cao(r), ds: xep(r), kieu: 'dung' };
      const vn = loc(t0.map(vni)); if (vn.join() !== t1.join()) { r = dung([vn]); if (r.length) return { s: cao(r), ds: xep(r), kieu: 'dung' } }
      if (b1.length > 2 && b1.length < 5 && !b1.some(t => /^[a-z]$/.test(t))) { const hv = a => a.length < 2 ? [a] : a.flatMap((t, i) => hv([...a.slice(0, i), ...a.slice(i + 1)]).map(x => [t, ...x])); r = dung(hv(b1)); if (r.length) return { s: cao(r), ds: xep(r), kieu: 'dung' } }      // gõ đảo thứ tự
      r = dung([b1], true); if (r.length) { const M = Math.max(...r.map(x => x.s)); return { s: cao(r), ds: xep(r.filter(x => x.s >= M * .5)), kieu: 'dung' } }      // gõ tắt
      const roi = b1.flatMap(t => (t.match(/^([a-z]{3,})(\d{1,3})$/) || [0, t]).slice(1));          // lanmark81 -> lanmark 81
      const co = new Set(khoTu().map(v => v.t)), dinh = c => { const r = []; for (let i = 0; i < c.length; i++) if (c[i + 1] && !/\d/.test(c[i] + c[i + 1]) && co.has(c[i] + c[i + 1])) { r.push(c[i] + c[i + 1]); i++ } else r.push(c[i]); return r }, cap = b1.slice(1).map((t, i) => [...b1.slice(0, i), b1[i] + t, ...b1.slice(i + 2)]).filter((c, i) => b1[i].length < 7 && b1[i + 1].length < 7 && !/\d/.test(c.join('')));
      for (const c of [dinh(b1), b1, roi, tl, ...cap]) { r = doan(c); if (r.length) return { s: cao(r), ds: xep(r), kieu: 'gan' } }
      r = phan(b1); return { s: cao(r), ds: xep(r), kieu: 'gan' };
    }
    return { tim };
  }
  /* Đọc ý về giá: "dưới 5 tỷ", "từ 3 đến 5 tỷ", "tầm 4 tỷ", "trên 10 tỷ" -> {min, max (tỷ), con: phần câu còn lại} */
  function gia(q) {
    let c = ' ' + String(q || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/(\d),(\d)/g, '$1.$2') + ' ', min = 0, max = 0; const so = '(\\d+(?:\\.\\d+)?)\\s*', ty = '(?:ty|ti)(?![a-z])';
    const an = (re, f) => { const m = c.match(re); if (!m) return false; f(m); c = c.replace(m[0], ' '); return true };
    an(new RegExp('(?:tu\\s*)?' + so + '(?:' + ty + ')?\\s*(?:-|den|toi)\\s*' + so + ty), m => { min = +m[1]; max = +m[2] })
      || an(new RegExp('(?:duoi|khong qua|toi da|nho hon|<)\\s*' + so + ty), m => { max = +m[1] })
      || an(new RegExp('(?:tren|tu|hon|toi thieu|>)\\s*' + so + ty), m => { min = +m[1] })
      || an(new RegExp('(?:tam|khoang|co|quanh|gia)?\\s*' + so + ty + '(\\s*\\d{1,3}(?!\\d|\\s*(?:m|pn|n|ng|ph)))?'), m => { let v = +m[1]; if (m[2] && !/\./.test(m[1])) v += +m[2].trim().padEnd(3, '0') / 1000; min = v * .9; max = v * 1.1 });
    return { min, max, con: c.replace(/(\d)\s*(?:phong ngu|phong|ngu)(?![a-z])/g, '$1pn').replace(/(\d)\s+pn/g, '$1pn').replace(/\s+/g, ' ').trim() };
  }
  /* Danh sách gợi ý xổ xuống dưới ô tìm. o: { lay: câu -> { ds: [{ten, phu, anh, nhan, href, gt}], kieu }, chon: mục => … , duoi: câu -> chữ dòng cuối } */
  function goiY(ip, o) {
    if (!ip || ip.__goiy) return; ip.__goiy = 1; const doc = document, esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    if (!doc.getElementById('ttm-css')) doc.head.insertAdjacentHTML('beforeend', `<style id="ttm-css">.ttm{position:absolute;z-index:900;background:#fff;color:#1f2327;border:1px solid #e3e5e8;border-radius:14px;box-shadow:0 14px 40px rgba(20,24,28,.18);overflow:auto;overscroll-behavior:contain;padding:6px;font:400 14.5px/1.35 inherit;font-family:inherit;-webkit-overflow-scrolling:touch}.ttm[hidden]{display:none}.ttm p{margin:4px 8px 6px;font-size:13px;color:#6b7077}.ttm a{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 8px;border-radius:10px;color:inherit;text-decoration:none;cursor:pointer}.ttm a:hover,.ttm a.on{background:#f2f4f6}.ttm a:active{background:#e8ebee}.ttm img,.ttm i{flex:none;width:52px;height:40px;border-radius:8px;object-fit:cover;background:#eef0f2;display:grid;place-items:center;font-style:normal;font-size:19px}.ttm span{flex:1;min-width:0}.ttm b{display:block;font-weight:700}.ttm small{display:block;color:#6b7077;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ttm em{flex:none;font-style:normal;font-size:12px;font-weight:600;color:#1b6b3a;background:#e8f6ec;border-radius:99px;padding:3px 9px}@media(max-width:480px){.ttm em{display:none}}</style>`);
    const h = doc.createElement('div'); h.className = 'ttm'; h.hidden = true; h.id = 'ttm-' + (ip.id || 'q'); h.setAttribute('role', 'listbox'); h.setAttribute('aria-label', 'Gợi ý'); const cha = ip.closest('dialog') || doc.body; cha.appendChild(h);
    ip.setAttribute('autocomplete', 'off'); ip.setAttribute('autocorrect', 'off'); ip.setAttribute('spellcheck', 'false'); ip.setAttribute('role', 'combobox'); ip.setAttribute('aria-controls', h.id); ip.setAttribute('aria-expanded', 'false');
    let ds = [], at = -1, tat = false; const dong = () => { h.hidden = true; at = -1; ip.setAttribute('aria-expanded', 'false') };
    const dat = () => { const b = ip.getBoundingClientRect(), c = cha === doc.body ? { left: -scrollX, top: -scrollY } : (r => ({ left: r.left + cha.clientLeft - cha.scrollLeft, top: r.top + cha.clientTop - cha.scrollTop }))(cha.getBoundingClientRect()), vh = (G.visualViewport || { height: innerHeight }).height; h.style.left = b.left - c.left + 'px'; h.style.top = b.bottom - c.top + 6 + 'px'; h.style.width = b.width + 'px'; h.style.maxHeight = Math.max(190, Math.min(460, vh - b.bottom - 14)) + 'px' };
    const ve = () => { if (tat || doc.activeElement !== ip) return; const q = ip.value.trim(); if (!q) return dong(); const r = o.lay(q); ds = r.ds; if (!ds.length) return dong(); at = -1;
      h.innerHTML = (r.kieu === 'gan' || r.loi ? `<p>${esc(r.loi || o.gan || 'Có phải anh/chị tìm:')}</p>` : '') + ds.map((x, i) => `<a role="option" data-i="${i}"${x.href ? ` href="${esc(x.href)}"` : ''}>${x.anh ? `<img src="${esc(x.anh)}" alt="" loading="lazy">` : x.hinh ? `<i>${x.hinh}</i>` : ''}<span><b>${esc(x.ten)}</b>${x.phu ? `<small>${esc(x.phu)}</small>` : ''}</span>${x.nhan ? `<em>${esc(x.nhan)}</em>` : ''}</a>`).join(''); h.scrollTop = 0; h.hidden = false; dat(); ip.setAttribute('aria-expanded', 'true') };
    const chon = i => { const x = ds[i]; dong(); if (o.chon) { o.chon(x); return } if (x.href) location.href = x.href };
    ip.addEventListener('input', () => { tat = false; ve() }); ip.addEventListener('focus', () => { tat = false; ve() });
    ip.addEventListener('keydown', e => { if (h.hidden) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + ds.length) % ds.length; [...h.querySelectorAll('a')].forEach((a, i) => { a.classList.toggle('on', i === at); if (i === at) a.scrollIntoView({ block: 'nearest' }) }) } else if (e.key === 'Enter' && !e.isComposing) { if (at >= 0) { e.preventDefault(); e.stopPropagation(); chon(at) } else { tat = true; dong() } } else if (e.key === 'Escape') { tat = true; dong() } }, true);
    h.addEventListener('mousedown', e => e.preventDefault());                       // giữ bàn phím, không làm mất danh sách trước khi bấm trúng
    h.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (o.chon) { e.preventDefault(); chon(+a.dataset.i) } });
    ip.addEventListener('blur', () => setTimeout(() => { if (doc.activeElement !== ip) dong() }, 180)); doc.addEventListener('pointerdown', e => { if (!h.hidden && e.target !== ip && !h.contains(e.target)) dong() });
    addEventListener('resize', () => { if (!h.hidden) dat() });
  }
  G.TTM = { tao, gia, chuan, goiY };
})(typeof window !== 'undefined' ? window : globalThis);
