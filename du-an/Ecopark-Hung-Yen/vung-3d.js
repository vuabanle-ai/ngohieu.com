// Sa bàn 3D các khu chung cư Ecopark dựng từ bản vẽ vector chủ đầu tư (tools/ecopark-3d/vung.py): Onsen, Landmark, Sky Oasis, Sol Forest…
// hinh-3d.json mang sẵn: tên tầng từng tòa (vung.toa[t].tang), mỗi căn { c, l, tt, th, sv, h, v, vt, tren?, f0? }, ảnh mặt bằng từng nhóm tầng (anh, ap).
<<<<<<< HEAD
import { moTrang } from '/assets/trang-cc.js?v=34';
=======
import { moTrang } from '/assets/trang-cc.js?v=32';
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
const so = v => v == null ? '' : String(v).replace('.', ',');
const DAI = { B: 'Bắc', 'ĐB': 'Đông Bắc', 'Đ': 'Đông', 'ĐN': 'Đông Nam', N: 'Nam', TN: 'Tây Nam', T: 'Tây', TB: 'Tây Bắc' };
const LOAI = l => /studio/i.test(l) ? 'Studio' : /penthouse/i.test(l) ? 'Penthouse' : (l.match(/^\d\s*PN/i) || [''])[0].replace(/\s/g, '').toUpperCase();
export async function moVung(o) {
  const H = await fetch(o.hinh).then(r => r.json()), V = H.vung;
  const tenTang = (t, f) => (V.toa[t || o.dau] || V.toa[o.dau]).tang[f - 1] ?? String(f);
  const pad = s => /^\d$/.test(s) ? '0' + s : s;
  return moTrang({
<<<<<<< HEAD
    hinh: H, quy: o.quy || null, khongBang: true, phu: c => c.d1 ? `${c.l} · ${c.d1} m²` : c.xd ? `${c.xd} / ${c.sd} m²` : (c.l || ''), dau: o.dau, ten3d: o.ten3d, TEN: o.TEN, goc: o.goc, tenTang, matTien: o.matTien, canh: o.canh, nha: o.nha, sanLoai: o.sanLoai,
    ghiChu: o.ghiChu || 'Khung căn lấy từ bản vẽ mặt bằng tầng chủ đầu tư; vị trí tòa khớp ảnh vệ tinh, chiều cao tầng minh họa; hướng, tầm view ước tính theo bản đồ; ảnh vệ tinh © Esri.',
    ghiDs: o.ghiDs || 'Mã căn, loại, DT tim tường / thông thủy (m²) theo sơ đồ:',
    can: (t, f, u, n) => {
      const ft = tenTang(t, f), ma = u.ma || `${t}-${pad(ft)}-${u.c}`, l = u.l || 'Sơ đồ không ghi', tr = u.tren;
      const dl = u.dg ? [['Diện tích', u.dg]] : u.d2 ? [['Diện tích', so(u.d) + ' m²'], ['Số thứ hai trên sơ đồ', so(u.d2) + ' m² (sơ đồ không ghi tên cột)']] : u.d ? [['Diện tích', so(u.d) + ' m² (sơ đồ ghi một số, không nói tim tường hay thông thủy)']] : [['DT tim tường', u.tt ? so(u.tt) + ' m²' + (tr ? ` (tầng ${ft})` : '') : 'Sơ đồ không ghi'], ['DT thông thủy', u.th ? so(u.th) + ' m²' + (tr ? ` (tầng ${ft})` : '') : 'Sơ đồ không ghi']];
=======
    hinh: H, quy: o.quy || null, khongBang: true, phu: c => c.d1 ? `${c.l} · ${c.d1} m²` : c.xd ? `${c.xd} / ${c.sd} m²` : (c.l || ''), dau: o.dau, ten3d: o.ten3d, TEN: o.TEN, goc: o.goc, tenTang, matTien: o.matTien, canh: o.canh, nha: o.nha,
    ghiChu: o.ghiChu || 'Khung căn lấy từ bản vẽ mặt bằng tầng chủ đầu tư; vị trí tòa khớp ảnh vệ tinh, chiều cao tầng minh họa; hướng, tầm view ước tính theo bản đồ; ảnh vệ tinh © Esri.',
    ghiDs: 'Mã căn, loại, DT tim tường / thông thủy (m²) theo sơ đồ:',
    can: (t, f, u, n) => {
      const ft = tenTang(t, f), ma = u.ma || `${t}-${pad(ft)}-${u.c}`, l = u.l || 'Sơ đồ không ghi', tr = u.tren;
      const dl = u.dg ? [['Diện tích', u.dg]] : u.d ? [['Diện tích', so(u.d) + ' m² (sơ đồ ghi một số, không nói tim tường hay thông thủy)']] : [['DT tim tường', u.tt ? so(u.tt) + ' m²' + (tr ? ` (tầng ${ft})` : '') : 'Sơ đồ không ghi'], ['DT thông thủy', u.th ? so(u.th) + ' m²' + (tr ? ` (tầng ${ft})` : '') : 'Sơ đồ không ghi']];
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
      if (u.sv) dl.push(['Sân vườn', so(u.sv) + ' m²']);
      if (tr) dl.push(['Tầng trên (' + tr.f + ')', `${so(tr.tt)} / ${so(tr.th)} m²${tr.sv ? ', sân vườn ' + so(tr.sv) + ' m²' : ''}`], ['Kiểu căn', `Căn 2 tầng ${ft} – ${tr.f}`]);
      if (u.f0) dl.push(['Kiểu căn', `Tầng trên của căn 2 tầng ${t}-${pad(u.f0)}-${u.c}`]);
      if (n.ghi) dl.push(['Ghi chú', n.ghi]);
      if (u.h) dl.push(['Hướng mặt ngoài', u.h.split('-').map(x => DAI[x] || x).join(' – ')]);
      if (u.v) dl.push(['Tầm view', u.v]);
      if (u.d) return { ma, ten: ma, l, loai: LOAI(l), d1: so(u.d), sd: so(u.d), xd: null, dt: +u.d, dsc: so(u.d) + ' m²', dl, huong: u.h || '', view: u.vt || [], an: false };
      return { ma, ten: ma, l, loai: LOAI(l), sd: u.th ? so(u.th) : null, xd: u.tt ? so(u.tt) : null, dt: u.th ? +u.th : null,
        dsc: u.tt ? `${so(u.tt)} / ${so(u.th)} m²` : '', dl, huong: u.h || '', view: u.vt || [], an: !!u.f0 };
    },
<<<<<<< HEAD
    mb: (t, f, n) => n && n.anh ? { anh: o.thuMuc + n.anh + '.webp', ap: n.ap } : null,
=======
    mb: (t, f, n) => n ? { anh: o.thuMuc + n.anh + '.webp', ap: n.ap } : null,
>>>>>>> 8988e7d27 (SEO: cập nhật tự động 12:26 25/12/2026)
    khac: (t, f) => (V.khac || {})[tenTang(t, f)] || `Chủ đầu tư chưa công bố mặt bằng tầng ${tenTang(t, f)} tòa ${t}.`
  });
}
