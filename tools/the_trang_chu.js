// Ghi sẵn thẻ dự án vào index.html để trang chủ không nhảy bố cục khi tải (tools/seo.py tự gọi).
// Mẫu thẻ và cách chia nhóm lấy thẳng từ đoạn giữa "// <THE>" và "// </THE>" trong index.html, chỉ sửa ở đó.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(R, f), 'utf8');
(async () => {
  const js = doc('assets/projects.js').replace(/^import [^\n]*\n/gm, '');
  const { PROJECTS, TYPE, TAG } = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  let h = doc('index.html');
  // ảnh nhẹ do tools/anh_the.py tạo, chỉ dùng khi đúng mã của ảnh gốc hiện tại
  const nhe = {};
  for (const p of PROJECTS) if (p.img) try {
    const f = p.img.split('?')[0], ma = require('crypto').createHash('md5').update(fs.readFileSync(path.join(R, f))).digest('hex').slice(0, 8);
    const x = '/assets/the/' + path.basename(f, path.extname(f)).replace(/[^\p{L}\p{N}_-]/gu, '-') + '-' + ma + '.webp';
    if (fs.existsSync(path.join(R, x))) nhe[p.img] = x;
  } catch (e) { }
  h = h.replace(/^const NHE=.*$/m, () => 'const NHE=' + JSON.stringify(nhe) + ';');
  const doan = h.match(/\/\/ <THE>[^\n]*\n([\s\S]*?)\/\/ <\/THE>/);
  if (!doan) throw Error('index.html thiếu đoạn // <THE> … // </THE>');
  const { card, coHang, chiaNhom } = new Function('TYPE', 'TAG', doan[1] + ';return{card,coHang,chiaNhom}')(TYPE, TAG);
  const moBan = new Set(PROJECTS.filter(p => p.tags.includes('sap-mo-ban') && p.quy).filter(p => { try { return coHang(JSON.parse(doc(p.quy))) } catch (e) { return false } }).map(p => p.id));
  const nhom = chiaNhom(PROJECTS, moBan);
  for (const id in nhom) {
    const re = new RegExp(`<div class="frow" id="(\\w+)"(?: hidden)?>(<h3 class="fh">[^<]*</h3><div class="grid fgrid" id="${id}">)[\\s\\S]*?</div><!-- /${id} --></div>`);
    if (!re.test(h)) throw Error('index.html thiếu khung ' + id);
    h = h.replace(re, (_, row, dau) => `<div class="frow" id="${row}"${nhom[id].length ? '' : ' hidden'}>${dau}${nhom[id].map((p, i) => card(p, i, id)).join('')}</div><!-- /${id} --></div>`);
  }
  h = h.replace(/(<b id="nP">)[^<]*/, (_, a) => a + PROJECTS.length + '+');
  fs.writeFileSync(path.join(R, 'index.html'), h);
  console.log('Thẻ trang chủ:', Object.entries(nhom).map(([k, v]) => k + ' ' + v.length).join(', '));
})().catch(e => { console.error(e); process.exit(1) });
