"""Dựng du-an/Masteri-Era-Landmark/index.html (KHÔNG sửa tay index.html; sửa ở đây, chạy lại rồi chạy tools/seo.py). Khung trang lấy từ Masteri Trinity Square."""
import json,os,re
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));D=G+'/du-an/Masteri-Era-Landmark/'
s=open(G+'/du-an/Masteri-Trinity-Square/index.html',encoding='utf-8').read();CAN=json.load(open(G+'/tools/masteri-era/can.json'))
v=lambda x:x.replace('.',',')
dau=s[:s.index('<body')];dau=re.sub(r'<!-- SEO -->.*?<!-- /SEO -->\n?','<!-- SEO -->\n<!-- /SEO -->\n',dau,flags=re.S).replace('Masteri Trinity Square','Masteri Era Landmark')
# hàng nút trên sa bàn của trang này xếp riêng (khối CSS "iPad, máy tính" bên dưới): thay dòng CSS #nenBtn lấy từ trang Masteri Trinity Square bằng bản cố định, để trang kia đổi bố cục không làm lệch trang này
NEN_CSS='#nenBtn{position:absolute;right:12px;bottom:70px;z-index:6;border:0;background:#fff;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.2);min-height:40px;padding:0 14px;font:700 14px "Be Vietnam Pro",system-ui,sans-serif;color:#1d2023;cursor:pointer}#stage .chu{bottom:68px!important}@media(max-width:700px){#stage #mbBg:not([hidden]){top:auto!important;bottom:14px!important;height:34px!important;min-height:34px!important;font-size:13px}#nenBtn{bottom:62px;min-height:36px;font-size:13px}}@media(min-width:701px){#stage #toaNut{top:60px!important;bottom:auto!important;left:84px!important;right:auto!important;max-width:calc(100% - 256px)}#stage #toaNut button{padding:0 9px;font-size:14px;min-height:40px}#nenBtn{bottom:12px}#stage .chu{bottom:12px!important}}'
assert re.search(r'^#nenBtn\{position:absolute.*$',dau,flags=re.M);dau=re.sub(r'^#nenBtn\{position:absolute.*$',lambda m:NEN_CSS,dau,count=1,flags=re.M)
dau=dau.replace('</style>','''.tq .het{border-left:4px solid #e31b23;background:#fdeced;padding:10px 14px;border-radius:0 10px 10px 0;margin:0 0 14px}
.tq .pa{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:14px}.tq .pa>div{border:1px solid #dfe2e5;border-top:4px solid #e31b23;border-radius:12px;padding:14px 16px;background:#fff}.tq .pa h3{margin:0 0 4px}.tq .pa ul,.tq .pa ol{margin:8px 0 0;padding-left:19px}.tq .pa li{margin:4px 0}
.tq .rong{display:block;width:100%;border-radius:12px;margin-top:12px}
/* iPad, máy tính: các thanh xếp gọn, thẳng hàng, không để khoảng trống (anh Hiếu yêu cầu 31/12/2026). Hàng 1: tiêu đề, Ẩm thực, Tiện ích, Toàn màn hình. Hàng 2: tên tòa, tiêu chí lọc căn (đủ chỗ), nút vệ tinh. Cột tầng ngay dưới; lọc căn không đủ chỗ thì xuống hàng 3 sát cột tầng. Chỗ thanh lọc căn do xepLoc cuối trang tính */
@media(min-width:701px){#stage header.top{top:10px;right:175px;flex-wrap:nowrap}#stage header .brand{padding:5px 16px;min-width:0;flex:0 1 auto}#stage header .brand :is(b,span){display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#tmh{top:10px!important}
#stage #toaNut{top:62px!important;left:12px!important;max-width:calc(100% - 32px - var(--nb-w,137px))}#stage #toaNut button{min-height:44px;padding:0 11px}
#stage #tangNav{top:114px;bottom:12px}#stage #tangToa{font-size:12px;padding:0 13px 0 3px;background-position:right 4px center}#stage button#nenBtn{top:62px;bottom:auto!important;min-height:44px;font-size:14px}#stage #mbBg{top:114px}#stage.lc-h3 #mbBg{top:166px}
#stage .lc.mel-x{top:var(--lc-t)!important;left:var(--lc-l)!important;right:auto!important;width:var(--lc-w)!important}}
@media(min-width:701px) and (max-width:1079px){#stage header.top{right:64px}#tmh{width:44px;padding:0;justify-content:center}#tmh span{display:none}}
@media(min-width:701px) and (max-width:1279px){#stage #toaNut button{padding:0 6px;font-size:13.5px}#stage button#nenBtn{padding:0 10px}}
/* đang xem một tầng: chú thích thu còn một dòng màu, không che nhãn căn */
@media(min-width:701px){#stage:has(#tangDs button[aria-pressed=true]:not(.ca)) .chu{min-width:0;max-width:none}#stage:has(#tangDs button[aria-pressed=true]:not(.ca)) .chu :is(br,span){display:none}#stage:has(#tangDs button[aria-pressed=true]:not(.ca)) .chu::after{content:"© Esri";color:#5c6166;font-size:12px;margin-left:12px}}
</style>''',1)
L=['Studio','1PN+','2PN','2PN+','3PN'];PK=[('The Spark','S'),('The Vision','V'),('The Flow','F')]
def dai(k,l,o):
    q=[float(x[o]) for t in CAN if t[0]==k for x in CAN[t]['cao'] if x['l']==l]+([float(CAN[t]['thap']['tt'][x['c']]) for t in CAN if t[0]==k for x in CAN[t]['cao'] if x['l']==l] if o=='tt' else [])
    return f"{v('%.1f'%min(q))} – {v('%.1f'%max(q))} m²" if q else '–'
dt=''.join(f'<tr><td>{l}</td>'+''.join(f"<td>{dai(k,l,'tt')}</td>" for _,k in PK)+'</tr>' for l in L)
hang=''.join(f"<tr><td>{t}</td><td>{CAN[t]['tu']} – 27</td><td>{len(CAN[t]['cao'])}</td><td>"+', '.join(f"{sum(x['l']==l for x in CAN[t]['cao'])} {l}" for l in L if any(x['l']==l for x in CAN[t]['cao']))+'</td></tr>' for t in CAN)
fig=lambda f,a,c:f'<figure><img src="pc/{f}.webp" loading="lazy" alt="{a}"><figcaption>{c}</figcaption></figure>'
than='''<body class="bc bc-a">
<div class="bc-san" id="stage" aria-label="Sa bàn 3D Masteri Era Landmark trong Vinhomes Ocean Park 3">
<header class="top">
 <div class="brand"><b>MASTERI ERA LANDMARK</b><span>Vinhomes Ocean Park 3 · 10 tòa 28 tầng · hàng chuyển nhượng</span></div>
</header>
</div>
'''+s[s.index('<nav class="bc-thanh"'):s.index('</nav>',s.index('<nav class="bc-thanh"'))+6].replace('Masteri Trinity Square','Masteri Era Landmark')+'''
<div class="bc-tt">
<!-- TT-DA --><!-- /TT-DA -->
<div class="tq">
<section class="mk" id="quy-can">
 <h2>Quỹ căn chuyển nhượng Masteri Era Landmark</h2>
 <div class="cho"><p><b>Các căn trên trang này là hàng chuyển nhượng.</b> Danh sách căn đang được cập nhật. Có căn nào thì mã căn và giá hiện ngay trên sa bàn. Trang không điền giá đoán.</p>
 <p>Anh chị cần mua căn cụ thể thì chọn tòa, chọn tầng, bấm vào căn trên sa bàn rồi nhắn Zalo. Chủ căn muốn bán, cho thuê thì <a href="/gui-ban-cho-thue/">gửi thông tin căn tại đây</a>.</p></div>
</section>
<section class="mk xam" id="chinh-sach">
 <h2>Chính sách bán hàng chủ đầu tư tháng 10/2026</h2>
 <p class="het"><b>CSBH của chủ đầu tư tháng 10/2026, áp dụng từ 01/10 đến 31/10/2026, đã hết hạn.</b> Trang giữ lại để tham khảo cách tính và tiến độ. Chưa có bản mới, cần hỏi lại trước khi đặt cọc.</p>
 <p>Áp dụng cho căn hộ The Spark và The Flow, khách nhận chuyển nhượng hợp đồng mua bán. Tổng giá trị giao dịch trong chính sách đã gồm VAT, chưa gồm kinh phí bảo trì. Mỗi căn chọn một trong hai phương án.</p>
 <div class="pa">
  <div><h3>Phương án 1: vốn tự có hoặc vay có bảo đảm lãi suất</h3><p>Chiết khấu <b>14%</b> tổng giá trị giao dịch.</p>
   <ol><li>Ký xác nhận đăng ký: đặt trước 50 triệu đồng</li><li>Trong 10 ngày kể từ ngày ký: đủ 10%, gồm cả tiền đặt trước</li><li>Trong 30 ngày kể từ hạn đợt 1: cọc thêm 20%</li><li>Trong 60 ngày kể từ hạn đợt 1: ký hợp đồng chuyển nhượng và trả đủ 100%, bù trừ tiền cọc</li></ol>
   <p style="margin-top:10px"><b>Nếu vay Techcombank</b>, chỉ dành cho khách Việt Nam:</p>
   <ul><li>Vay tối đa 70% tổng giá trị giao dịch, vốn tự có tối thiểu 30%</li><li>Lãi suất bảo đảm 7,5% trong 24 tháng từ ngày giải ngân đầu tiên. Lãi thực tế cao hơn thì bên chuyển nhượng trả phần chênh</li><li>Ân hạn lãi tới 6 tháng, ân hạn gốc tới 24 tháng</li><li>Phí trả nợ trước hạn theo quy định của Techcombank</li><li>Khoản vay phải giải ngân trước hết ngày 31/10/2026</li></ul></div>
  <div><h3>Phương án 2: vay 70%, hỗ trợ lãi suất 0%</h3><p>Không có chiết khấu.</p>
   <ol><li>Ký xác nhận đăng ký: đặt trước 50 triệu đồng</li><li>Trong 10 ngày kể từ ngày ký: đủ 10%, gồm cả tiền đặt trước</li><li>Trong 30 ngày kể từ hạn đợt 1: cọc thêm 20%, ký hợp đồng chuyển nhượng, ngân hàng giải ngân 70%</li><li>Khi nhận nhà: kinh phí bảo trì, trả cho chủ đầu tư</li></ol>
   <ul><li>Lãi suất 0% từ ngày giải ngân đầu tiên đến hết 6 tháng sau ngày đủ điều kiện bàn giao, hoặc đến 31/08/2028, mốc nào tới trước thì tính</li><li>Hết hỗ trợ: lãi suất bảo đảm 7,5%/năm trong 24 tháng tiếp theo. Lãi thực tế cao hơn thì bên chuyển nhượng trả phần chênh</li><li>Ân hạn gốc đến 24 tháng sau khi hết hỗ trợ lãi suất</li><li>Phí trả nợ trước hạn 0% đến 31/08/2028, trừ khi trả bằng tiền vay ngân hàng khác hoặc chuyển khoản vay sang ngân hàng khác</li></ul></div>
 </div>
 <h3 style="margin-top:16px">Ưu đãi kèm theo</h3>
 <ul><li><b>Early Bird</b>, chỉ áp dụng cho phương án 1: giảm 2% tổng giá trị giao dịch cho cư dân Masterise Homes và người thân (bố mẹ hai bên, vợ chồng, con), 1% cho khách còn lại. Cần mang giấy tờ chứng minh khi ký hợp đồng chuyển nhượng.</li><li><b>Phí quản lý</b>: kế thừa 12 tháng miễn phí quản lý kể từ ngày thông báo bàn giao.</li></ul>
 <p class="nhoc" style="margin-top:10px">Tóm tắt từ văn bản chính sách bán hàng của chủ đầu tư tháng 10/2026. Quyền lợi vay phụ thuộc điều kiện của ngân hàng và việc hoàn tất thủ tục đúng hạn. Điều khoản chính thức theo hợp đồng ký kết. The Vision chưa có chính sách chuyển nhượng riêng.</p>
</section>
<section class="mk" id="mat-bang">
 <h2>Mặt bằng, diện tích căn hộ</h2>
 <p class="dan">Diện tích thông thủy theo mặt bằng tầng của chủ đầu tư. Chọn tòa, chọn tầng ở cột bên trái sa bàn để xem từng căn.</p>
 <div class="cuon"><table class="mb"><tr><th>Loại căn</th>'''+''.join(f'<th>{n}</th>' for n,_ in PK)+'''</tr>'''+dt+'''</table></div>
 <h3 style="margin-top:16px">Số căn mỗi tầng</h3>
 <div class="cuon"><table class="mb"><tr><th>Tòa</th><th>Tầng căn hộ</th><th>Căn mỗi tầng</th><th>Cơ cấu</th></tr>'''+hang+'''</table></div>
 <p class="nhoc" style="margin-top:10px">Hai tầng căn hộ thấp nhất của mỗi tòa có diện tích thông thủy một số căn nhỏ hơn 0,1 – 0,2 m², thẻ căn ghi đúng theo tầng. Bản vẽ có nội thất của chủ đầu tư đã ốp lên sàn tòa F1, F2, F3, V1, V3. Tòa S1, S2, S3 dùng tham khảo bản vẽ tòa F1, F2, F3 (cùng mã, loại, diện tích từng căn); tòa V2 dùng bản vẽ tòa V1 lật đối xứng. Tòa V3A mới có khung căn đo trên tổng mặt bằng. Tầng 28 chưa có mặt bằng.</p>
</section>
<section class="mk xam" id="phan-khu">
 <h2>Ba phân khu, mười tòa</h2>
 <div class="the3">
  <div><h3>The Spark</h3><p>Tòa S1, S2, S3 (mã C1Z1, C1Z2, C1Z3), lô CCCT-01. Màu nhấn đỏ, bể bơi lớn ở giữa ba tòa, sân thể thao ngoài trời.</p></div>
  <div><h3>The Vision</h3><p>Tòa V1, V2, V3, V3A (mã C2Z1, C2Z2, C2Z3, C2Z4), lô CCCT-02. Bể bơi phong cách resort, cầu ngắm cảnh, sân tennis, pickleball.</p></div>
  <div><h3>The Flow</h3><p>Tòa F1, F2, F3 (mã C3Z1, C3Z2, C3Z3), lô CCCT-03. Màu nhấn vàng, bể bơi uốn lượn và đường dạo trên cao quanh sân vườn.</p></div>
 </div>
</section>
<section class="mk" id="tien-ich">
 <h2>Tiện ích</h2>
 <p class="dan">Danh sách theo mặt bằng tổng thể phân khu The Vision của chủ đầu tư. Cư dân được dùng tiện ích chung của Vinhomes Ocean Park 3 theo mức phí của khu đô thị, nếu có.</p>
 <ul class="luoi">
  <li><b>Bể bơi</b>Bể phong cách resort, bể trẻ em, hồ cạn cho bé, bể sục, lounge chìm trong hồ, sàn tắm nắng</li>
  <li><b>Thể thao</b>Tennis, pickleball, sân đa năng, skating, đường chạy bộ, gym ngoài trời</li>
  <li><b>Gia đình</b>Khu vui chơi phun nước, sân chơi phiêu lưu, vườn BBQ, khu dã ngoại, công viên thú cưng</li>
  <li><b>Trong nhà</b>Gym, business lounge, không gian làm việc, phòng chơi trẻ em và thiếu niên</li>
 </ul>
 <img class="rong" src="pc/tien-ich-vision.webp" loading="lazy" alt="Mặt bằng tiện ích phân khu The Vision, Masteri Era Landmark, 51 điểm ngoài trời">
</section>
<section class="mk xam" id="tien-do">
 <h2>Tiến độ, pháp lý</h2>
 <p class="dan">Mốc tiến độ theo thông tin chủ đầu tư công bố trên trang của dự án.</p>
 <div class="cuon"><table class="mb"><tr><th>Mốc</th><th>The Spark (CCCT-01)</th><th>The Vision (CCCT-02)</th><th>The Flow (CCCT-03)</th></tr>
 <tr><td>Nghiệm thu móng, hầm</td><td>28/06/2026</td><td>04/02/2027</td><td>28/06/2026</td></tr>
 <tr><td>Nghiệm thu kết cấu thân</td><td>03/02/2027</td><td>27/08/2027</td><td>04/02/2027</td></tr>
 <tr><td>Hoàn thành</td><td>31/10/2027</td><td>29/04/2028</td><td>30/11/2027</td></tr>
 <tr><td>Bắt đầu bàn giao</td><td>15/11/2027</td><td>15/05/2028</td><td>15/12/2027</td></tr></table></div>
 <h3 style="margin-top:16px">Văn bản chính</h3>
 <ul><li>Quyết định 515/QĐ-TTg ngày 31/03/2021 về chủ trương đầu tư Khu đô thị Đại An</li><li>Quyết định 1382/QĐ-UBND ngày 29/06/2023 điều chỉnh cục bộ quy hoạch 1/500</li><li>Giấy phép xây dựng 06/GPXD-SXD ngày 21/01/2025 (CCCT-01) và 40/GPXD-SXD ngày 31/12/2024 (CCCT-03)</li><li>Công văn 702/SXD-TĐCTXD ngày 23/08/2025: CCCT-02 được miễn thủ tục cấp phép xây dựng</li><li>Văn bản 915/SXD-HTKT&amp;NƠ ngày 27/05/2025 xác nhận CCCT-01, CCCT-03 đủ điều kiện kinh doanh; văn bản 3542/SXD-QLN về nhà ở hình thành trong tương lai tại CCCT-02</li></ul>
 <p>Toàn văn hồ sơ và mẫu hợp đồng mua bán nằm trên <a href="https://daiduongxanh-realestate.com.vn/" target="_blank" rel="noopener">trang của chủ đầu tư</a>, mục Tài liệu dự án.</p>
</section>
<section class="mk" id="ban-giao">
 <h2>Bàn giao</h2>
 <p class="dan">Tiêu chuẩn hoàn thiện căn hộ theo phụ lục vật liệu, trang thiết bị trong căn hộ. Nhãn hiệu có thể thay bằng loại tương đương.</p>
 <ul class="luoi">
  <li><b>Sàn, tường, trần</b>Sàn laminate vân gỗ 12 mm; phòng tắm, ban công lát gạch chống trượt; tường sơn nước; trần thạch cao</li>
  <li><b>Cửa</b>Cửa chính gỗ công nghiệp chống cháy, khóa điện tử; cửa sổ, cửa ban công nhôm kính dán an toàn</li>
  <li><b>Bếp</b>Tủ bếp trên dưới, mặt đá nhân tạo, bếp từ, máy hút mùi, chậu rửa Hafele, Teka hoặc tương đương</li>
  <li><b>Phòng tắm</b>Thiết bị Moen, Toto, Bravat, Roca hoặc tương đương; vách tắm kính, bình nóng lạnh</li>
  <li><b>Điều hòa</b>Máy treo tường Panasonic, LG, Toshiba, Hitachi, Mitsubishi, Samsung hoặc tương đương</li>
  <li><b>Không gồm</b>Đèn trang trí</li>
 </ul>
</section>
<section class="mk xam" id="hinh-anh">
 <h2>Hình ảnh</h2>
 <div class="anh">
'''+'\n'.join([fig('toan-canh','Phối cảnh toàn cảnh 10 tòa Masteri Era Landmark trong Ocean Park 3','Toàn cảnh 10 tòa'),fig('ba-toa-spark','Phối cảnh ba tòa The Spark','Ba tòa The Spark'),fig('cong-vien','Phối cảnh công viên và bể bơi nội khu The Spark','Công viên nội khu The Spark'),fig('be-boi','Phối cảnh bể bơi nội khu Masteri Era Landmark','Bể bơi nội khu'),fig('san-the-thao','Phối cảnh sân thể thao dưới chân tòa The Spark','Sân thể thao The Spark'),fig('sanh-spark','Sảnh chính tòa The Spark','Sảnh chính The Spark'),fig('business-lounge','Business lounge Masteri Era Landmark','Business lounge'),fig('gym','Phòng gym The Spark','Phòng gym The Spark'),fig('thu-vien','Thư viện The Spark','Thư viện The Spark'),fig('can-3pn','Phòng khách, bếp căn 3 phòng ngủ','Phòng khách căn 3PN'),fig('phong-ngu-3pn','Phòng ngủ căn 3 phòng ngủ The Flow','Phòng ngủ căn 3PN The Flow')])+'''
 </div>
 <p class="nhoc" style="margin-top:10px">Phối cảnh của Masterise Homes, mang tính minh họa.</p>
</section>
</div>
</div>
<script>window.NN_NHO=r=>r<=820?1.45:1</script>
<script type="module">
import { moTrang } from '/assets/trang-cc.js?v=44';
// hinh-3d.json, thong-so.json: python3 tools/mel_hinh_3d.py. Có căn chuyển nhượng thì ghi quy-hang.json: available / check / sold theo mã S1-05-08A, gia tính bằng triệu.
const TS = await fetch('thong-so.json?v=1').then(r => r.json()), stage = document.getElementById('stage');
if (!stage.clientWidth) await new Promise(ok => { const o = new ResizeObserver(() => { if (stage.clientWidth) { o.disconnect(); ok() } }); o.observe(stage) });
const p2 = f => String(f).padStart(2, '0'), v = x => x.replace('.', ','), CDT = { S: 'C1Z', V: 'C2Z', F: 'C3Z' }, SO = t => CDT[t[0]] + (t === 'V3A' ? 4 : t.slice(1));
const CO = new Set(['F1', 'F2', 'F3', 'V1', 'V3', 'S1', 'S2', 'S3', 'V2']), TK = { S1: 'tòa F1', S2: 'tòa F2', S3: 'tòa F3', V2: 'tòa V1, lật đối xứng' }; let NEN = null; const DU = [];
const P3 = window.MEL3D = await moTrang({ hinh: 'hinh-3d.json?v=2', nhanCoDinh: true, quy: 'quy-hang.json', dau: 'S1', goc: [-.92, .62, .39], sanLoai: true,
 TEN: Object.fromEntries(Object.keys(TS).map(k => [k, 'Tòa ' + k])),
 them: c => import('/du-an/vinhomes-ocean-park-2/quanh/nen-cc.js?v=11').then(m => m.nenVin2({ ...c, chinh: 'Masteri Era Landmark' })).then(n => (NEN = n)),
 canh: { url: '/du-an/vinhomes-ocean-park-2/quanh/toan-khu-3d.json?v=5', bo: 'Masteri Era Landmark', goc: '/du-an/', khu: 'Cả khu Vin 2, Vin 3', the: true }, xa: 3, coChu: 1.3, vt: [[15, 5, -4.5, 5], [16, 3, -3, 4], [18, 3, -.5, 2]],
 ten3d: 'Sa bàn 3D Masteri Era Landmark: 10 tòa S1, S2, S3, V1, V2, V3, V3A, F1, F2, F3 trong Vinhomes Ocean Park 3',
 ghiChu: 'Vị trí lệch vài mét, chiều cao tầng minh họa. Ảnh vệ tinh © Esri.',
 ghiDs: 'Loại căn, diện tích tim tường / thông thủy:',
 can: (t, f, u) => { const T = TS[t], x = T.cao.find(q => q.c === u.c), tt = T.thap && f <= T.thap.den ? T.thap.tt[u.c] : x.tt; const o = { ma: `${t}-${p2(f)}-${u.c}`, l: x.l + (x.g ? ' góc' : ''), loai: x.l, sd: v(tt), xd: v(x.tim), dt: +tt, dsc: `${v(x.tim)} / ${v(tt)} m²`, huong: x.h.split(' – ')[0],
   dl: [['DT thông thủy', v(tt) + ' m²'], ['DT tim tường', v(x.tim) + ' m²'], ['Hướng ban công', x.h], ['Mã chủ đầu tư', `${SO(t)}-${p2(f)}-${u.c}`]] }; if (CO.has(t)) DU.push(o); return o },
 mb: (t, f, n) => CO.has(t) ? { anh: `mb/${t}.webp?v=2`, ap: `tầng ${n.t[0]} – 27` + (TK[t] ? ` (bản vẽ tham khảo ${TK[t]}, cùng mã, loại, diện tích từng căn)` : '') } : null,
 khac: (t, f) => f === 28 ? 'Tầng 28 chưa có mặt bằng công bố.' : 'Tầng này không có căn hộ trên mặt bằng chủ đầu tư.' });
// tòa đã ốp bản vẽ có nội thất: không phủ màu loại căn lên sàn để bản vẽ rõ nét
DU.forEach(c => { c.loai = '' }); { const S3 = P3.S3(); S3 && S3.capNhat && S3.capNhat() }
// màn rộng: chọn tầng, chọn căn thì phóng gần thêm để nhãn căn trên mặt sàn đọc được ngay (anh Hiếu yêu cầu 31/12/2026)
{ let hen = 0, luot = 0; const gan = () => { clearTimeout(hen); const l = ++luot; if (stage.clientWidth <= 700 || stage.clientWidth < stage.clientHeight) return; hen = setTimeout(() => { const S3 = P3.S3(); let n = 0; const b = () => { if (l !== luot || !S3) return; S3.dk(0, 0, Math.pow(.8, 1 / 20)); if (++n < 20) requestAnimationFrame(b) }; requestAnimationFrame(b) }, 780) };
  const noi = () => { const S3 = P3.S3(); if (!S3) return setTimeout(noi, 300); for (const k of ['tang', 'can']) { const g = S3[k]; S3[k] = (...a) => { const r = g(...a); if (k === 'can' ? a[0] : a[1]) gan(); else { clearTimeout(hen); luot++ } return r } } for (const k of ['chon', 'khu', 'nhin']) { const g = S3[k]; S3[k] = (...a) => { clearTimeout(hen); luot++; return g(...a) } } if (/^#[A-Z0-9]+-[0-9]/.test(location.hash)) gan() }; noi() }
stage.insertAdjacentHTML('beforeend', '<button type="button" id="nenBtn">Xem ảnh vệ tinh</button>');
// thanh tên tòa ghi gọn S1, S2… cho ngắn; màn rộng: tiêu chí lọc căn nằm sát bên phải thanh tên tòa, không đủ chỗ thì xuống hàng dưới, sát cột tầng
document.querySelectorAll('#toaNut button').forEach(b => { if (b.dataset.t === '*') b.textContent = 'Cả khu Vin 2, 3'; else if (b.dataset.t) { b.title = b.textContent; b.textContent = b.dataset.t } });
{ const R = stage.querySelector('.lc'), rong = matchMedia('(min-width:701px)'), px = (k, v) => stage.style.setProperty(k, Math.round(v) + 'px'), lop = (e, c, b) => { if (e.classList.contains(c) !== b) e.classList.toggle(c, b) };
  const xepLoc = () => { if (!R) return; const K = stage.getBoundingClientRect(), q = id => document.getElementById(id).getBoundingClientRect(); if (!K.width) return; px('--nb-w', q('nenBtn').width);
    if (!rong.matches || R.hidden || R.classList.contains('gon') || R.classList.contains('lc-hang')) { lop(R, 'mel-x', false); return lop(stage, 'lc-h3', rong.matches && !R.hidden && parseFloat(R.style.top) > 100) }
    const n = R.querySelectorAll('.lc-t .lc-o').length || 4, a = q('toaNut').right - K.left + 8, b = q('nenBtn').left - K.left - 8, h2 = b - a >= n * 118;
    if (h2) { px('--lc-t', 62); px('--lc-l', a); px('--lc-w', Math.min(n * 168, b - a)) } else { px('--lc-t', 114); px('--lc-l', 96); px('--lc-w', Math.min(n * 168, K.width - 108)) } lop(R, 'mel-x', true); lop(stage, 'lc-h3', !h2) };
  // nút đổi nền: iPad ngang (1090 – 1279px) ghi ngắn để tiêu chí lọc căn còn chỗ trên cùng hàng
  const nb = document.getElementById('nenBtn'), vua = matchMedia('(min-width:1090px) and (max-width:1279px)'), chuNen = () => { const vt = !NEN || NEN.bat(), c = vua.matches ? (vt ? 'Vệ tinh' : 'Mặt bằng') : vt ? 'Xem ảnh vệ tinh' : 'Xem mặt bằng khu'; if (nb.textContent !== c) { nb.textContent = c; nb.title = vt ? 'Xem ảnh vệ tinh' : 'Xem mặt bằng khu' } xepLoc() };
  nb.onclick = () => { if (!NEN) return; NEN.doi(!NEN.bat()); chuNen() }; vua.addEventListener('change', chuNen); chuNen();
  if (R) { new MutationObserver(xepLoc).observe(R, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); addEventListener('resize', () => setTimeout(xepLoc, 60)); document.fonts && document.fonts.ready && document.fonts.ready.then(xepLoc); setTimeout(xepLoc, 700); xepLoc() } }
</script>
'''
cuoi=s[s.index('<script src="/assets/tim-thong-minh.js'):];cuoi=re.sub(r'<!-- SEO -->.*?<!-- /SEO -->','',cuoi,flags=re.S);cuoi=re.sub(r'<!-- LQ.*?-->.*?<!-- /LQ.*?-->','',cuoi,flags=re.S)
cuoi=re.sub(r'nut-tien-ich\.js\?v=\d+','nut-tien-ich.js?v=17',cuoi);cuoi=re.sub(r'nhan-ngoai\.js\?v=\d+','nhan-ngoai.js?v=15',cuoi)
open(D+'index.html','w',encoding='utf-8').write(dau+than+cuoi)
if not os.path.exists(D+'quy-hang.json'): open(D+'quy-hang.json','w',encoding='utf-8').write('{"nguon": "Căn chuyển nhượng chủ nhà gửi bán. Mã S1-05-08A.", "cap_nhat": null, "available": {}, "check": {}, "sold": {}}')
