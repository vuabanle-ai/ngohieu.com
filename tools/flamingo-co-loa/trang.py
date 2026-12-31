DA='/home/claude/ngohieu.com/du-an/Flamingo-Co-Loa-City/'
Z='<a class="nut r" href="https://zalo.me/0914669669" target="_blank" rel="noopener">%s</a>'
SP=[('BS','boulevard-shophouse','Boulevard Shophouse','84 – 108 m²','Hai bên đường Cao Lỗ, trục vào chính của dự án. Tầng 1 bố trí kinh doanh, tầng 2 – 4 để ở, tầng mái có bể bơi và pin mặt trời.',['84 m²','100%','84 m²','336 m²']),
('FS','forest-shophouse','Forest Shophouse','84 – 168 m²','Bao quanh khu phía bắc, dãy dài nhất nhìn thẳng ra hồ và công viên thành phố.',['84 m²','100%','84 m²','336 m²']),
('GT','green-townhouse','Green Townhouse','70 – 112 m²','Các dãy nhà vườn phía trong khu bắc, lưng nhà là dải cây xanh, có công viên tam giác ở giữa.',['70 m²','100%','70 m²','280 m²']),
('FT','floating-townhouse','Floating Townhouse','96 – 108 m²','Khu đảo phía nam, kênh nước bao ba mặt, gần Rock Park và đường Cao Lỗ.',['96 m²','94%','90,24 m²','360,96 m²']),
('IV','island-villa','Island Villa','144 m²','Biệt thự trên 7 dải đảo, mặt trước ra đường nội bộ, mặt sau ra kênh nước.',['144 m²','81%','116,64 m²','466,56 m²']),
('GV','grand-island-villa','Grand Island Villa','192 m²','Các căn đầu đảo, diện tích lớn nhất, nhiều mặt thoáng ra nước.',['192 m²','71,5%','137,28 m²','549,12 m²'])]
an=lambda u,alt,t=None,cls='':f'<button type="button" class="{cls}" data-xem="{u}" data-t="{t or alt}"><img src="{u}" alt="{alt}" loading="lazy" decoding="async"></button>'
sp=''.join(f'''<article id="{i}"><div class="hd" style="--k:{m}"><h3>{t}</h3><b>{d}</b></div>{an(f"mau/{i}.webp",f"Phối cảnh mẫu nhà {t} Flamingo Cổ Loa City",t)}<p>{mo}</p>
<dl><div><dt>Căn điển hình</dt><dd>{v[0]}</dd></div><div><dt>Mật độ XD</dt><dd>{v[1]}</dd></div><div><dt>DT xây dựng</dt><dd>{v[2]}</dd></div><div><dt>Tổng sàn</dt><dd>{v[3]}</dd></div></dl>
<div class="n2"><button type="button" data-loai="{k}">Xem trên sa bàn</button><button type="button" data-xem="mau/{i}-mat-bang.webp" data-t="Mặt bằng từng tầng {t}">Mặt bằng 4 tầng</button></div></article>''' for (k,i,t,d,mo,v),m in zip(SP,['#e0416a','#f2b632','#4f86d6','#ee7a2f','#2fae74','#8fd62e']))
TI=[(1,'The Central Rock Park','Công viên nghệ thuật giữa hồ, vòm trắng, bãi cỏ sự kiện','cong-vien-rock-park'),(2,'Lifestyle Shopping Complex','Trung tâm thương mại điểm đến','trung-tam-thuong-mai'),(3,'Premium Residences & Suites','Forest In The Sky, căn hộ dịch vụ cao cấp','trung-tam-trien-lam'),(4,'Forest In The Sky – Flamingo Cổ Loa','Căn hộ cao cấp mặt đường Cao Lỗ','can-ho-forest-in-the-sky'),(5,'Integrated K-12 School','Trường liên cấp quốc tế','truong-lien-cap'),(6,'Lạc Việt Heritage','Trung tâm văn hóa nghệ thuật',None),(7,'Bệnh viện An Tuệ','Bệnh viện đa khoa công nghệ cao','benh-vien-an-tue'),(8,'Flamingo Social Housing','Nhà ở xã hội xanh và thông minh',None)]
ti=''.join(f'<li><b>{n}</b><div><strong>{t}</strong><span>{m}</span><button type="button" data-ti="{n}">Xem vị trí</button></div></li>' for n,t,m,_ in TI)
AN=[('toan-canh-tu-tren-cao', 'Toàn cảnh dự án nhìn từ trên cao'), ('cong-du-an', 'Cổng dự án The Forest Resort'), ('day-biet-thu-ven-ho', 'Dãy biệt thự ven hồ'), ('rung-duoi-nuoc', 'Vườn ven hồ và rừng dưới nước'), ('be-boi-tren-mai', 'Bể bơi, bàn tiệc trên tầng mái'), ('vuon-tren-mai', 'Vườn và khu nướng trên mái'), ('phong-khach-view-ho', 'Phòng khách nhìn ra hồ'), ('day-green-townhouse', 'Dãy nhà phố Green Townhouse'), ('mat-tien-shophouse', 'Mặt tiền shophouse'), ('pho-noi-khu-buoi-toi', 'Phố nội khu buổi tối'), ('pho-duoi-tan-cay', 'Phố thương mại dưới tán cây'), ('pho-hoa', 'Phố hoa nội khu'), ('dai-lo-noi-khu', 'Đại lộ nội khu'), ('truc-canh-quan', 'Trục đường cảnh quan'), ('can-ho-forest-in-the-sky', 'Căn hộ Forest In The Sky'), ('trung-tam-trien-lam', 'Trung tâm triển lãm và khách sạn quốc tế'), ('truong-lien-cap', 'Trường liên cấp quốc tế'), ('benh-vien-an-tue', 'Bệnh viện đa khoa công nghệ cao'), ('nha-o-xa-hoi', 'Nhà ở xã hội xanh và thông minh'), ('phan-khu-chu-thich', 'Khu phía nam và khu đảo, có chú thích')]
ga=''.join(f'<figure>{an(f"pc/{a}.webp?v=2",f"{t}, The Forest Resort Flamingo Cổ Loa City",t)}<figcaption>{t}</figcaption></figure>' for a,t in AN)
GA='''<!-- GA4 --><script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PT2SF4JR"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script><!-- /GA4 -->'''
import re
goc=open('/home/claude/ngohieu.com/du-an/Noble-Palace-Long-Bien/index.html').read()
GA=re.search(r'<!-- GA4 -->.*?<!-- /GA4 -->',goc,re.S).group(0)
H=f'''<!DOCTYPE html>
<html class="bc-html" lang="vi">
<head>
{GA}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>x</title>
<meta name="description" content="x">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/du-an/Vinhomes-Golden-Avenue/sa-ban.css?v=1">
<link rel="stylesheet" href="/assets/bo-cuc.css?v=8">
<link rel="stylesheet" href="trang.css?v=1">
<!-- SEO -->
<!-- /SEO -->
</head>
<body class="bc bc-c">
<header class="top"><h1 class="brand">FLAMINGO<br>CỔ LOA CITY</h1>
<nav aria-label="Các phần trên trang"><a href="#sa-ban">Sa bàn</a><a href="#tong-quan">Tổng quan</a><a href="#san-pham">Sản phẩm</a><a href="#mat-bang">Mặt bằng</a><a href="#tien-ich">Tiện ích</a><a href="#vi-tri">Vị trí</a><a href="#phap-ly">Pháp lý</a><a href="#hoi-dap">Hỏi đáp</a></nav></header>
<main>
<section class="sb" id="sa-ban" aria-label="Sa bàn The Forest Resort Flamingo Cổ Loa City">
<div id="khung"><div id="g3" aria-label="Sa bàn 3D trên ảnh vệ tinh"></div>
<div id="dong" role="group" aria-label="Dòng sản phẩm"></div>
<div id="ct"><div class="nh"><button type="button" id="b3" class="on" aria-pressed="true">3D</button><button type="button" id="b2" aria-pressed="false">Mặt bằng</button></div><div class="nh"><button type="button" id="bV" aria-pressed="false">Vệ tinh hiện trạng</button></div></div></div>
<nav class="bc-thanh" id="bcThanh" aria-label="Thông tin dự án"><button type="button" id="bcNut"><span>Thông tin dự án</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><div class="bc-muc" id="bcMuc"></div></nav>
<div id="panel" class="bc-tt"><div id="card" aria-live="polite"></div></div></section>

<section class="sec" id="tong-quan"><h2>The Forest Resort – Flamingo Cổ Loa City: đô thị rừng 38,45 ha tại Đông Anh</h2>
<div class="so"><div><b>38,45 ha</b><span>xã Đông Anh, Hà Nội</span></div><div><b>23,9%</b><span>mật độ xây dựng toàn khu</span></div><div><b>76,1%</b><span>cây xanh, mặt nước và hạ tầng</span></div><div><b>24/12/2026</b><span>khởi công</span></div></div>
<div class="hai"><table><tbody>
<tr><th scope="row">Tên thương mại</th><td>The Forest Resort – Flamingo Cổ Loa City (tên cũ Flamingo Forest City Đông Anh)</td></tr>
<tr><th scope="row">Tên pháp lý</th><td>Dự án đầu tư xây dựng nhà ở Uy Nỗ – Việt Hùng</td></tr>
<tr><th scope="row">Chủ đầu tư</th><td>Liên danh CTCP Tập đoàn Flamingo, CTCP Hồng Hạc Đại Lải và Tổng công ty 319 Bộ Quốc phòng</td></tr>
<tr><th scope="row">Vị trí</th><td>Đường Cao Lỗ, xã Đông Anh, Hà Nội, trong Vành đai 3</td></tr>
<tr><th scope="row">Vốn đầu tư</th><td>Khoảng 5.363 tỷ đồng</td></tr>
<tr><th scope="row">Cây xanh</th><td>Tỷ lệ che phủ trên 60%</td></tr>
<tr><th scope="row">Nhà ở xã hội</th><td>Khoảng 2,4 ha; 9 tầng và 1 hầm, mật độ xây dựng 40%</td></tr>
<tr><th scope="row">Dân số dự kiến</th><td>Khoảng 5.600 người</td></tr>
<tr><th scope="row">Hoàn thành</th><td>Dự kiến năm 2032</td></tr>
<tr><th scope="row">Giá bán</th><td>Chưa công bố bảng hàng, bảng giá</td></tr>
</tbody></table>
<div>{an("pc/cong-du-an.webp?v=2","Cổng dự án The Forest Resort Flamingo Cổ Loa City","Cổng dự án The Forest Resort","anh")}<p style="margin:10px 0 0"><a href="tong-quan/">Đọc bài tổng quan Flamingo Cổ Loa City</a></p></div></div></section>

<section class="sec x" id="san-pham"><h2>6 dòng nhà thấp tầng và căn hộ Forest In The Sky</h2>
<div class="sp6">{sp}</div>
<p class="mut" style="margin:14px 0 0;max-width:95ch">Mọi mẫu cao 4 tầng, có tầng mái. Thông số là căn điển hình trong brochure chủ đầu tư, diện tích xây dựng và tổng sàn là số dự kiến. Ngoài nhà thấp tầng, dự án có căn hộ cao cấp Forest In The Sky – Flamingo Cổ Loa, căn hộ dịch vụ Premium Residences & Suites và nhà ở xã hội Flamingo Social Housing.</p></section>

<section class="sec" id="mat-bang"><h2>Tổng mặt bằng Flamingo Cổ Loa City</h2>
<div class="hai l mbh"><div>{an("tong-mat-bang.webp?v=2","Tổng mặt bằng The Forest Resort Flamingo Cổ Loa City, chú thích 6 dòng sản phẩm và 8 tiện ích","Tổng mặt bằng Flamingo Cổ Loa City","anh")}</div>
<div><h3>Số lô đếm trên bản vẽ</h3><table><thead><tr><th>Dòng sản phẩm</th><th class="n">Lô</th><th class="n">Diện tích</th></tr></thead><tbody>{''.join(f'<tr><td>{t}</td><td class="n" data-dem="{k}">{n}</td><td class="n">{d}</td></tr>' for (k,_,t,d,_,_),n in zip(SP,[92,115,124,71,96,16]))}<tr><td><b>Cộng</b></td><td class="n"><b>514</b></td><td></td></tr></tbody></table>
<p class="mut" style="margin:10px 0">Số lô do choduan.com đếm trên tổng mặt bằng trong brochure, để tham khảo. Chủ đầu tư chưa công bố số căn chính thức từng dòng.</p>
<ul class="ds"><li><b>Phía bắc</b>: hồ và công viên thành phố, Forest Shophouse, Green Townhouse.</li><li><b>Ở giữa</b>: khu đảo Island Villa, Grand Island Villa, Floating Townhouse, công viên Rock Park.</li><li><b>Hai bên đường Cao Lỗ</b>: Boulevard Shophouse, trung tâm thương mại, căn hộ.</li><li><b>Phía nam</b>: trường liên cấp, bệnh viện, trung tâm văn hóa, nhà ở xã hội.</li></ul></div></div></section>

<section class="sec x" id="tien-ich"><h2>8 công trình tiện ích trong dự án</h2>
<ul class="ct11">{ti}</ul>
<div class="hai" style="margin-top:20px"><div><h3>Rừng trên mặt đất, trên mái và dưới nước</h3><p>Theo chủ đầu tư, nhà nào cũng trồng cây ở sân vườn, từng tầng, mảng tường và mái. Hồ, kênh trong khu dùng nước tuần hoàn, lọc sinh học và 6 lớp thực vật thủy sinh.</p><p>Tầng mái có bể bơi, bàn tiệc, vườn rau và pin mặt trời. Brochure ghi mái năng lượng giúp tiết kiệm 40% chi phí điện.</p><p>Tại lễ khởi công, chủ đầu tư giới thiệu thêm onsen trên mái và Farm Sky: vườn rau, vườn hoa, cây ăn quả ngay trên nhà.</p></div>
<div><h3>Đô thị thông minh, chuẩn EDGE</h3><p>Dự án dự kiến có trung tâm điều hành (IOC), mạng thiết bị kết nối (IoT), robot tuần tra và nhà thông minh trong từng căn.</p><p>Chủ đầu tư đã ký với SGS Việt Nam để theo đuổi chứng nhận công trình xanh EDGE. Đây là cam kết, chưa phải chứng nhận đã cấp.</p></div></div>
<h3 style="margin-top:20px">Đơn vị hợp tác đã công bố</h3>
<ul class="ds">
<li><b>GK Archi</b>: tư vấn quy hoạch, kiến trúc (công bố 30/6/2026).</li>
<li><b>Central Retail Việt Nam</b>: biên bản ghi nhớ ngày 30/7/2026, cùng nghiên cứu trung tâm thương mại. Chưa phải hợp đồng thuê hay vận hành.</li>
<li><b>Hyundai HT, StarX</b>: thỏa thuận phát triển nhà thông minh.</li>
<li><b>Nexwise, TCL, XIOLIFT, XPENG</b>: nghiên cứu giải pháp đô thị thông minh.</li></ul></section>

<section class="sec" id="thu-vien"><h2>Phối cảnh The Forest Resort</h2><div class="gal">{ga}</div></section>

<section class="sec x" id="vi-tri"><h2>Flamingo Cổ Loa City ở đâu?</h2>
<div class="hai"><div><p>Dự án nằm trên đường Cao Lỗ, xã Đông Anh, Hà Nội. Phía tây giáp làng Uy Nỗ, phía đông chạy dọc đường sắt, đường Cao Lỗ đi xuyên qua khu. Theo quy hoạch, cạnh dự án có đường nối Vành đai 2 với Vành đai 3 và hai tuyến đường sắt đô thị số 9, số 16.</p>
<table><thead><tr><th>Nơi đến</th><th class="n">Thời gian</th></tr></thead><tbody><tr><td>Trục đại lộ cảnh quan sông Hồng</td><td class="n">5 phút</td></tr><tr><td>Trung tâm Hồ Tây</td><td class="n">10 phút</td></tr><tr><td>Sân bay Nội Bài</td><td class="n">15 phút</td></tr><tr><td>Sân bay Gia Bình</td><td class="n">30 phút</td></tr></tbody></table>
<p class="mut" style="margin:10px 0">Thời gian theo brochure, tính cả hạ tầng đang quy hoạch. Trong vùng còn có Trung tâm Triển lãm Quốc gia, thành Cổ Loa và <a href="/du-an/Vinhomes-Global-Gate-Co-Loa/">Vinhomes Global Gate Cổ Loa</a>.</p>
<a class="nut r" href="https://www.google.com/maps/search/?api=1&query=21.1389,105.8636" target="_blank" rel="noopener">Xem trên Google Maps</a></div>
<div>{an("pc/vi-tri-lien-ket.webp?v=2","Vị trí Flamingo Cổ Loa City: đường Cao Lỗ, Vành đai 3, cầu Tứ Liên, thành Cổ Loa","Vị trí và liên kết vùng","anh")}</div></div></section>

<section class="sec" id="phap-ly"><h2>Pháp lý và tiến độ</h2>
<ul class="ds">
<li><b>Quyết định 5649/QĐ-UBND ngày 9/10/2026</b> của UBND TP. Hà Nội: căn cứ triển khai dự án nhà ở Uy Nỗ – Việt Hùng, theo thông tin tại lễ khởi công.</li>
<li><b>Cuối tháng 12/2025</b>: thành phố phê duyệt kết quả chọn liên danh Flamingo, Hồng Hạc Đại Lải, Tổng công ty 319 làm nhà đầu tư.</li>
<li><b>18/5/2026</b> động thổ, <b>24/12/2026</b> khởi công. Hoàn thành toàn khu dự kiến năm 2032.</li>
<li><b>Mở bán</b>: chưa có bảng hàng, giá và chính sách. Chưa thấy công bố văn bản đủ điều kiện bán nhà hình thành trong tương lai.</li></ul>
<p class="mut" style="max-width:90ch">Trước khi giữ chỗ hoặc đặt cọc nên xem đơn vị nhận tiền, văn bản đủ điều kiện bán, thời hạn sử dụng đất của từng loại sản phẩm và hợp đồng mẫu.</p>{Z%"Nhận thông tin mở bán qua Zalo"}</section>
<section class="sec x" id="hoi-dap"><h2>Hỏi đáp nhanh</h2>
<div class="khu4">
<article><h3>Flamingo Cổ Loa City có phải Flamingo Forest City Đông Anh?</h3><p>Phải. Flamingo Forest City là tên cũ, từ tháng 10/2026 dự án mang tên The Forest Resort – Flamingo Cổ Loa City.</p></article>
<article><h3>Giá bán Flamingo Cổ Loa City bao nhiêu?</h3><p>Chủ đầu tư chưa công bố bảng giá. Sa bàn sẽ hiện mã căn, giá và tình trạng khi có bảng hàng.</p></article>
<article><h3>Dự án có những loại nhà nào?</h3><p>Boulevard Shophouse, Forest Shophouse, Green Townhouse, Floating Townhouse, Island Villa, Grand Island Villa, căn hộ Forest In The Sky, căn hộ dịch vụ và nhà ở xã hội.</p></article>
<article><h3>Dự án có nhà ở xã hội không?</h3><p>Có, khoảng 2,4 ha ở phía nam. Tài liệu giới thiệu năm 2026 ghi 9 tầng và 1 hầm. Chưa có giá và thời gian nhận hồ sơ.</p></article>
<article><h3>Trung tâm thương mại do ai vận hành?</h3><p>Chưa chốt. Flamingo và Central Retail Việt Nam mới ký biên bản ghi nhớ để cùng nghiên cứu.</p></article>
<article><h3>Diện tích nhà nhỏ nhất, lớn nhất?</h3><p>Green Townhouse từ 70 m² đất. Grand Island Villa rộng 192 m² đất, sàn xây dựng dự kiến 549,12 m².</p></article>
</div></section>
<section class="sec" style="padding-top:12px"><p class="mut" style="margin:0;max-width:95ch">Sa bàn dựng từ tổng mặt bằng trong brochure chủ đầu tư, đặt lên ảnh vệ tinh Esri theo đường Cao Lỗ, đường làng Uy Nỗ và đường sắt. Vị trí có thể lệch vài mét tới hơn chục mét. Hình khối nhà, cây, chiều cao tòa là minh họa. Ảnh phối cảnh là hình minh họa, một số ảnh có xử lý bằng AI, có thể khác thực tế xây dựng và hồ sơ được duyệt.</p></section>
</main>
<div id="phong" hidden role="dialog" aria-modal="true" aria-label="Xem ảnh lớn"><div><b></b><button type="button" data-z="-1" aria-label="Thu nhỏ">−</button><button type="button" data-z="1" aria-label="Phóng to">+</button><button type="button" data-dong>Đóng</button></div><div class="cu"><img alt=""></div></div>
<script>
(function(){{var P=document.getElementById('phong'),I=P.querySelector('img'),z=1,ve=function(){{I.style.width=z===1?'':(z*100)+'%';I.style.maxWidth=z===1?'100%':'none';I.style.maxHeight=z===1?(innerHeight-70)+'px':'none'}},truoc;
document.addEventListener('click',function(e){{var b=e.target.closest('[data-xem]');if(b){{truoc=b;I.src=b.dataset.xem;I.alt=b.dataset.t;P.querySelector('b').textContent=b.dataset.t;z=1;ve();P.hidden=false;document.documentElement.style.overflow='hidden';P.querySelector('[data-dong]').focus();return}}
if(P.hidden)return;if(e.target.closest('[data-dong]')||e.target.classList.contains('cu')){{dong()}}else{{var k=e.target.closest('[data-z]');if(k||e.target===I){{z=k?Math.min(4,Math.max(1,z+ +k.dataset.z*.75)):(z===1?2.2:1);ve()}}}}}});
function dong(){{P.hidden=true;document.documentElement.style.overflow='';truoc&&truoc.focus({{preventScroll:true}})}}
document.addEventListener('keydown',function(e){{if(e.key==='Escape'&&!P.hidden)dong()}})}})();
</script>
<script type="module" src="sa-ban.js?v=5"></script>
<script src="/assets/chong-copy.js?v=1"></script>
<script src="/assets/nut-trang-chu.js?v=2" defer></script>
<script type="module" src="/assets/dem-truy-cap.js?v=1"></script>
<script src="/assets/toan-man-hinh.js?v=2" defer></script>
<script src="/assets/bo-cuc.js?v=8"></script>
</body>
</html>
'''
open(DA+'index.html','w').write(H)
open(DA+'trang.css','w').write('''/* riêng trang Flamingo Cổ Loa City */
.brand{background:#e31b23}#khung,#g3{background:#d5e4ee}#g3{position:absolute;inset:0;touch-action:none}#g3 canvas{display:block}
#dong{position:absolute;left:10px;right:190px;top:10px;z-index:20;display:flex;flex-wrap:wrap;gap:6px;pointer-events:none}#dong button{pointer-events:auto;display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 11px;border:0;border-radius:8px;background:#fffffff2;color:#1d2023;font-size:13.5px;font-weight:600;white-space:nowrap;box-shadow:0 1px 5px #0004}#dong i{width:12px;height:12px;border-radius:3px}#dong .on{background:#3b4045;color:#fff}
.theAnh{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 10px;max-width:760px}.theAnh.mot{grid-template-columns:minmax(0,520px)}.theAnh button{border:1px solid var(--line);padding:0;background:#fff;cursor:zoom-in}.theAnh img{display:block;width:100%;height:230px;object-fit:cover}.theAnh button+button img{object-fit:contain}
.bc-tom .theAnh{display:none}
.sp6{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.sp6 article{background:#fff;border:1px solid var(--line);display:flex;flex-direction:column}.sp6 .hd{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:10px 12px;border-top:6px solid var(--k)}.sp6 h3{margin:0;font-size:17px}.sp6 .hd b{font-size:15px;white-space:nowrap}.sp6 article>button{border:0;padding:0;background:#fff;cursor:zoom-in}.sp6 img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;object-position:50% 72%}.sp6 p{margin:10px 12px 0}.sp6 dl{margin:10px 12px 12px;gap:7px 12px;margin-bottom:12px}.sp6 dl div{display:flex;justify-content:space-between;gap:6px;border-top:1px solid var(--line);padding-top:5px}.sp6 dt{font-size:13.5px}.sp6 dd{font-size:14px;white-space:nowrap}.n2{display:grid;grid-template-columns:1fr 1fr;gap:1px;margin-top:auto;background:var(--line);border-top:1px solid var(--line)}.n2 button{border:0;min-height:44px;background:#fff;font-weight:700;font-size:14px}.n2 button:first-child{color:var(--red)}
.gal{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.gal figure{margin:0}.gal button{display:block;width:100%;border:0;padding:0;cursor:zoom-in;background:#eee}.gal img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover}.gal figcaption{font-size:14px;padding:6px 0 0;color:var(--mut)}
.ct11 li button{display:block;margin-top:2px;border:0;background:none;padding:6px 0;color:var(--red);font-weight:700;font-size:14px}.ct11{grid-template-columns:repeat(4,minmax(0,1fr))}
.ds{margin:0 0 10px;padding-left:20px;max-width:90ch}.ds li{margin-bottom:6px}
#phong .cu{display:grid;place-items:center;min-height:0}#phong .cu img{max-width:100%;max-height:100%;cursor:zoom-in}#phong>div:first-child button{border-radius:8px}
@media(max-width:1080px){.sp6{grid-template-columns:repeat(2,minmax(0,1fr))}.gal{grid-template-columns:repeat(3,minmax(0,1fr))}.ct11{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){#dong{right:62px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;pointer-events:auto;border-radius:8px}#dong::-webkit-scrollbar{display:none}#dong button{flex:none;font-size:13px}.sp6{grid-template-columns:minmax(0,1fr)}.gal{grid-template-columns:repeat(2,minmax(0,1fr))}.theAnh img{height:170px}.ct11{grid-template-columns:minmax(0,1fr)}}
''')
