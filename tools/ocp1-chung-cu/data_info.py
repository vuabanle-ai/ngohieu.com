A='https://vinhomescityland.vn/wp-content/uploads/'
B='https://vinhomesland.vn/wp-content/uploads/'
PA='https://vinhomescityland.vn/'
PB='https://vinhomesland.vn/'
ZONES = {
 's1': dict(name='The Sapphire 1', short='Sapphire 1', color='#2f6fd6', dev='Vinhomes', status='Đã bàn giao',
   facts=[['Dòng sản phẩm','Vinhomes Sapphire'],['Số toà','11 toà: S1.01–S1.12 (không có S1.04)'],['Số căn','Khoảng 6.000 căn'],['Chiều cao','26–28 tầng, 1 tầng hầm'],['Loại căn','Studio, 1PN, 1PN+1, 2PN+1, 3PN, 3PN+1 · 27,8–98,5 m²'],['Bàn giao','Quý III/2020, bàn giao cơ bản (sàn gạch, chưa tủ bếp)'],['Sở hữu','Sổ đỏ lâu dài'],['Tiện ích','Bể bơi cá voi, hải đăng 16 m, vườn ánh sáng, sân thể thao, nhà để xe 5 tầng'],['Shop chân đế','Tầng 1 hoặc tầng 1–2 tuỳ toà']],
   plan=A+'2024/07/mat-bang-phan-khu-the-sapphire-1-vinhomes-ocean-park-1067x800.jpg', src=PA+'phan-khu-the-sapphire-1-vinhomes-ocean-park/'),
 's2': dict(name='The Sapphire 2', short='Sapphire 2', color='#12999b', dev='Vinhomes', status='Đã bàn giao',
   facts=[['Dòng sản phẩm','Vinhomes Sapphire'],['Số toà','16 toà: S2.01–S2.19 (không có S2.04, S2.13, S2.14)'],['Chiều cao','25–27 tầng, 1 tầng hầm'],['Loại căn','Studio đến 3PN · 27,8–75,6 m²'],['Bàn giao','Quý II/2020, bàn giao cơ bản'],['Tiện ích','Nhà để xe 5 tầng, công viên hồ San Hô, sân thể thao, kề Đại học VinUni'],['Shop chân đế','Tầng 1 hoặc tầng 1–2 tuỳ toà']],
   plan=A+'2024/07/mat-bang-phan-khu-the-sapphire-2-vinhomes-ocean-park-1280x800.jpg', src=PA+'phan-khu-the-sapphire-2-vinhomes-ocean-park/'),
 'zen': dict(name='The Zenpark', short='Zenpark', color='#8452c9', dev='Vinhomes', status='Đã bàn giao',
   facts=[['Dòng sản phẩm','Vinhomes Ruby (thuộc cụm The Ocean View), phong cách Nhật'],['Số toà','4 toà: R1.01, R1.02, R1.03, R1.05'],['Số căn','Khoảng 2.700 căn'],['Chiều cao','31 tầng, căn hộ từ tầng 3'],['Loại căn','Studio đến 3PN · 26,6–100,6 m²'],['Bàn giao','Từ quý III/2021'],['Tiện ích','Vườn Nhật, nhà để xe 5 tầng có bể bơi bốn mùa trên mái'],['Shop chân đế','Tầng 1–2']],
   plan=A+'2024/07/mat-bang-phan-khu-the-zenpark-vinhomes-ocean-park-800x800.jpg', src=PA+'phan-khu-the-zenpark-vinhomes-ocean-park/'),
 'pav': dict(name='The Pavilion', short='Pavilion', color='#d97a00', dev='Vinhomes', status='Đã bàn giao',
   facts=[['Dòng sản phẩm','Sapphire+ (thuộc cụm The Ocean View)'],['Số toà','4 toà: P1, P2, P3, P4'],['Số căn','Khoảng 2.600 căn'],['Chiều cao','30–32 tầng, 2 tầng hầm, có gian lánh nạn'],['Thang máy','7–10 thang mỗi toà'],['Mở bán','Từ tháng 7/2021'],['Bàn giao','Quý I/2024'],['Vị trí','Sát trục Lý Thánh Tông, kề nhà để xe 5 tầng'],['Shop chân đế','Tầng 1–2']],
   plan=A+'2024/07/mat-bang-phan-khu-the-palivion-vinhomes-ocean-park-1-800x800.jpg', src=PA+'phan-khu-the-pavilion-vinhomes-ocean-park/'),
 'mw': dict(name='Masteri Waterfront', short='Masteri Waterfront', color='#0d8a4e', dev='Masterise Homes', status='Đã bàn giao',
   facts=[['Chủ đầu tư','Masterise Homes'],['Diện tích đất','37.525 m²'],['Số toà','6 toà: Miami (M1, M2, M3) và Hawaii (H1, H2, H3)'],['Số căn','3.837 căn'],['Chiều cao','26–38 tầng, 1 tầng hầm'],['Loại căn','Từ khoảng 25 m² đến gần 80 m²'],['Bàn giao','Miami năm 2023, Hawaii quý IV/2024'],['Tiện ích','Bể bơi trong nhà trên tầng thượng từng toà, phố đi bộ Malibu Walk, sát hồ Ngọc Trai'],['Shop chân đế','Tầng 1 dọc phố Malibu Walk']],
   plan=B+'2024/09/mat-bang-tong-the-masteri-waterfront.jpg', src=PB+'masteri-waterfront/'),
 'zur': dict(name='The Zurich', short='Zurich', color='#cf3f77', dev='Vinhomes', status='Bàn giao dự kiến quý III/2025 theo tài liệu',
   facts=[['Cụm','The Metropolitan, phong cách Thuỵ Sĩ'],['Số toà','3 toà: ZR1, ZR2, ZR3'],['Số căn','1.918 căn cộng theo từng toà (trang phân khu ghi khoảng 2.200)'],['Chiều cao','30–37 tầng, 1 tầng hầm'],['Loại căn','Studio đến 3PN, căn 3PN tới khoảng 104 m²'],['Mở bán','Tháng 10/2022'],['Bàn giao','Dự kiến quý III/2025, bàn giao liền tường'],['Tiện ích','Tầng tiện ích trên cao, khu tắm khoáng nóng tầng 20 toà ZR1'],['Shop chân đế','Tầng 1']],
   plan=B+'2022/10/mat-bang-phan-khu-the-zurich-vinhomes-ocean-park.jpg', src=PB+'phan-khu-the-zurich-vinhomes-ocean-park/'),
 'bev': dict(name='The Beverly', short='Beverly', color='#a85a1a', dev='Vinhomes', status='Bàn giao dự kiến quý III/2026 theo tài liệu',
   facts=[['Cụm','The Metropolitan, phong cách Mỹ'],['Số toà','4 toà: BE1, BE2, BE3, BE4'],['Số căn','1.825 căn'],['Chiều cao','24–26 tầng, 1 tầng hầm'],['Loại căn','Studio, 1PN, 2PN, 2PN+1, 3PN · 28–85,6 m²'],['Mở bán','Tháng 5/2024'],['Bàn giao','Dự kiến quý III/2026, bàn giao liền tường'],['Tiện ích','Beverly Garden, khu tiện ích tầng 2 (gym, phòng trẻ em, xông hơi)'],['Shop chân đế','Tầng 1']],
   plan=B+'2024/08/mat-bang-phan-khu-the-beverly-vinhomes-ocean-park.jpg', src=PB+'phan-khu-the-beverly-vinhomes-ocean-park/'),
 'lon': dict(name='The London', short='London', color='#4b57c4', dev='Vinhomes', status='Bàn giao dự kiến quý III/2026 theo tài liệu',
   facts=[['Cụm','The Metropolitan, phong cách Anh'],['Số toà','3 toà: LD1, LD2, LD3'],['Số căn','1.733 căn'],['Bàn giao','Dự kiến quý III/2026, bàn giao liền tường'],['Vị trí','Trên đường Lý Thánh Tông, giáp quảng trường ga metro số 8']],
   plan=None, src=PB+'phan-khu-the-london-vinhomes-ocean-park/'),
 'par': dict(name='The Paris', short='Paris', color='#b8860b', dev='Vinhomes', status='Bàn giao dự kiến quý IV/2026 theo tài liệu',
   facts=[['Cụm','The Metropolitan, phong cách Pháp'],['Số toà','5 toà: PR1, PR2, PR3, PR5, PR6 (không có PR4)'],['Số căn','Khoảng 3.000 căn'],['Chiều cao','30–37 tầng theo mặt bằng tầng'],['Loại căn','Có căn tới 4 phòng ngủ'],['Bàn giao','Dự kiến quý IV/2026, bàn giao liền tường']],
   plan=B+'2025/02/mat-bang-phan-khu-the-paris-vinhomes-ocean-park.jpg', src=PB+'phan-khu-the-paris-vinhomes-ocean-park/'),
 'sen': dict(name='The Senique Hanoi', short='Senique', color='#22788c', dev='CapitaLand Development', status='Đang xây dựng',
   facts=[['Chủ đầu tư','CapitaLand Development (pháp nhân: CTCP Đầu tư Phát triển Kinh doanh Bình Minh)'],['Lô đất','B6-CT02, đường Đại Tây Dương'],['Diện tích đất','21.922 m²'],['Số toà','3 toà 37 tầng: The Senique 1, The Senique 2, The Senique Premier'],['Số căn','Khoảng 2.150 căn'],['Ra mắt','14/8/2024, khởi công 17/10/2024'],['Bàn giao','Dự kiến tháng 8/2027'],['Tiện ích','Bể bơi 50 m, tầng 20 toà Premier dành cho tiện ích trên cao, co-working, golf 3D']],
   plan=B+'2024/10/mat-bang-tien-ich-toa-the-senique-1-2-the-senique-hanoi.jpg', src=PB+'the-senique-hanoi/'),
 'lum': dict(name='LUMIÈRE Orient Pearl', short='Lumière', color='#a034b3', dev='Masterise Homes', status='Đang xây dựng',
   facts=[['Chủ đầu tư','Masterise Homes'],['Diện tích đất','36.609 m², mật độ xây dựng 18,7%'],['Số toà','4 toà 30 tầng, 2 tầng hầm: The Palma (Palma 1, Palma 2) và The Foresta (2 toà)'],['Số căn','Các nguồn ghi khác nhau: khoảng 1.600 đến 2.570 căn'],['Loại căn','Studio 28,6–31,2 m², 1PN 40,8–41,3 m², có duplex'],['Bàn giao','Dự kiến quý III/2027'],['Tiện ích','Công viên The Foresta khoảng 1,6 ha, bể bơi ngoài trời, quảng trường thác nước']],
   plan=B+'2025/09/mat-bang-phan-khu-the-palma-lumiere-orient-pearl.jpg', src=PB+'lumiere-orient-pearl/'),
 'lake': dict(name='Masteri Lakeside', short='Masteri Lakeside', color='#3c9427', dev='Masterise Homes', status='Đang xây dựng',
   facts=[['Chủ đầu tư','Masterise Homes'],['Lô đất','B6-CT01, góc Lý Thánh Tông – Đại Tây Dương'],['Diện tích đất','17.930 m²'],['Số toà','3 toà: L1 The Liberty, L2 The Harmony, L3 The Majesty'],['Số căn','2.461 căn cộng theo từng toà (trang dự án ghi khoảng 2.350)'],['Chiều cao','34–38 tầng, 1 tầng hầm'],['Bàn giao','Dự kiến quý IV/2026'],['Shop chân đế','Tầng 1']],
   plan=B+'2025/05/mat-bang-tong-the-masteri-lakeside.jpg', src=PB+'masteri-lakeside/'),
}
def a(k,*f): return [A+'2024/07/mat-bang-toa-%s-vinhomes-ocean-park-%s.jpg'%(k,x) for x in f]
# code: (zone, tầng, căn, căn/sàn, thang, hầm, shop, [ảnh mặt bằng], trang nguồn)
T = {
 'S1.01':('s1',27,'550','22','', '1','',a('s101','2-1067x800')),
 'S1.02':('s1',27,'','','','1','Shophouse tầng 1–2',a('s102','1-1067x800')),
 'S1.03':('s1',28,'513','','','1','',a('s103','1500x1125-1-1067x800')),
 'S1.05':('s1',27,'550','22','','1','',a('s105','1-1-1067x800')),
 'S1.06':('s1',27,'550','22','','1','Shophouse tầng 1–2',a('s106','2-1067x800','1067x800')),
 'S1.07':('s1',28,'513','19','','1','Shop tầng 1',a('s107','1500x1125-1-1067x800','1067x800')),
 'S1.08':('s1',26,'550','','','1','Shop tầng 1',a('s108','1-1067x800','1067x800')),
 'S1.09':('s1',27,'550','22','','1','Shophouse tầng 1–2',a('s109','1-1067x800','1067x800')),
 'S1.10':('s1',27,'572','22','','1','Shop tầng 1',a('s110','1500x1125-1-1067x800','1067x800')),
 'S1.11':('s1',28,'','19','','1','',a('s111','1-600x800','600x800')),
 'S1.12':('s1',27,'550','22','','1','Shophouse tầng 1–2',a('s112','1500x1125-1-1067x800','1067x800')),
 'S2.01':('s2',27,'494','19','4 thang khách + 1 thang hàng','1','Shop tầng 1',a('s201','1-600x800')),
 'S2.02':('s2',27,'','','','1','',a('s202','1-1067x800')),
 'S2.03':('s2',26,'750','','6 thang khách','1','Shop tầng 1',a('s203','2048x1365-2-1200x800')),
 'S2.05':('s2',26,'550','22','','1','',a('s205','1-1067x800')),
 'S2.06':('s2',26,'750','30','6 thang khách + 2 thang hàng','1','Shop tầng 1',a('s206','2048x1365-2-1200x800')),
 'S2.07':('s2',25,'','','','1','Shophouse tầng 1–2',a('s207','1-533x800')),
 'S2.08':('s2',26,'720','','6 thang khách','1','Shop tầng 1',a('s208','2048x1365-2-1200x800')),
 'S2.09':('s2',26,'','','','1','Shophouse tầng 1–2',a('s209','1-533x800')),
 'S2.10':('s2',26,'528','','4 thang khách','1','Shophouse tầng 1–2',a('s210','1-600x800')),
 'S2.11':('s2',26,'528','22','','1','Shophouse tầng 1–2',a('s211','1-1067x800')),
 'S2.12':('s2',26,'528','22','4 thang khách + 1 thang hàng','1','Shophouse tầng 1–2',a('s212','1-1067x800')),
 'S2.15':('s2',26,'504','','4 thang khách + 1 thang hàng','1','Shophouse tầng 1–2',a('s215','1-600x800')),
 'S2.16':('s2',26,'750','30','6 thang khách + 2 thang hàng','1','Shop tầng 1',a('s216','1-533x800')),
 'S2.17':('s2',25,'483','21','','1','Shophouse tầng 1–2',a('s217','1-600x800')),
 'S2.18':('s2',26,'528','22','','1','Shophouse tầng 1–2',a('s218','1-1067x800')),
 'S2.19':('s2',26,'528','22','4 thang khách + 1 thang hàng','1','Shophouse tầng 1–2',a('s219','1-1067x800')),
 'R1.01':('zen',31,'754','26','','1','Shop tầng 1–2',a('r101','1200x800')),
 'R1.02':('zen',31,'600','20','','1','Shop tầng 1–2',a('r102','1500x1125-1-1067x800','1067x800')),
 'R1.03':('zen',31,'594','20','','1','Shop tầng 1–2',a('r103','1-1067x800','1067x800')),
 'R1.05':('zen',31,'754','26','','1','Shop tầng 1–2',a('r105','2048x1365-2-1200x800','2048x1365-1-1200x800')),
 'P1':('pav',31,'754','26','10 thang thường + 2 thang hàng','2','Shop tầng 1–2',a('p1','2048x1152-2-1400x788')),
 'P2':('pav',30,'','19','7 thang thường + 1 thang hàng','2','Shop tầng 1–2',a('p2','1-1-1400x788')),
 'P3':('pav',32,'837','27','10 thang thường + 2 thang hàng','2','Shop tầng 1–2',a('p3','2048x1152-1-1-1400x788','2048x1152-2-1400x788')),
 'P4':('pav',30,'532','19','7 thang thường + 1 thang hàng','2','Shop tầng 1–2',a('p4','1-800x800','2-800x800')),
}
for k in T: T[k]=T[k]+(PA+'toa-%s-vinhomes-ocean-park/'%k.lower().replace('.',''),)
def b(*p): return [B+x+'.jpg' for x in p]
T.update({
 'M1':('mw',26,'541','22','4 thang thường + 1 thang hàng','1','Shop tầng 1',b('2024/09/mat-bang-toa-m1-h1-masteri-waterfront','2024/09/mat-bang-tang-thuong-toa-m1-h1-masteri-waterfront'),PB+'toa-m1-masteri-waterfront/'),
 'M2':('mw',30,'585','21','5 thang thường + 1 thang hàng','1','Shop tầng 1',b('2024/09/mat-bang-toa-m2-masteri-waterfront','2024/09/mat-bang-tang-2-toa-m2-masteri-waterfront','2024/09/mat-bang-tang-20-toa-m2-masteri-waterfront','2024/09/mat-bang-tang-30-toa-m2-masteri-waterfront'),PB+'toa-m2-masteri-waterfront/'),
 'M3':('mw',26,'541','22','4 thang thường + 1 thang hàng','1','Shop tầng 1',b('2024/09/mat-bang-toa-m3-h3-masteri-waterfront','2024/09/mat-bang-tang-thuong-toa-m3-h3-masteri-waterfront'),PB+'toa-m3-masteri-waterfront/'),
 'H1':('mw',27,'563','22','4 thang thường + 1 thang hàng','1','Shop tầng 1',b('2024/09/mat-bang-toa-m1-h1-masteri-waterfront','2024/09/mat-bang-tang-thuong-toa-m1-h1-masteri-waterfront'),PB+'toa-h1-masteri-waterfront/'),
 'H2':('mw','37–38','1.045','30','10 thang thường + 2 thang hàng','1','Shop tầng 1',b('2024/09/mat-bang-toa-h2-masteri-waterfront','2024/09/mat-bang-tang-2-toa-h2-masteri-waterfront','2024/09/mat-bang-tang-20-toa-h2-masteri-waterfront','2024/09/mat-bang-tang-36-toa-h2-masteri-waterfront','2024/09/mat-bang-tang-37-toa-h2-masteri-waterfront'),PB+'toa-h2-masteri-waterfront/'),
 'H3':('mw',27,'563','22','4 thang thường + 1 thang hàng','1','Shop tầng 1',b('2024/09/mat-bang-toa-m3-h3-masteri-waterfront','2024/09/mat-bang-tang-thuong-toa-m3-h3-masteri-waterfront'),PB+'toa-h3-masteri-waterfront/'),
 'ZR1':('zur',37,'910','26','11 thang thường + 2 thang hàng','1','Shop tầng 1',b('2022/10/mat-bang-tang-10-19-21-37-toa-zr1-vinhomes-ocean-park')+[A+'2024/07/mat-bang-tang-20-toa-zr1-vinhomes-ocean-park-2048x1365-1-1200x800.jpg'],PA+'toa-zr1-vinhomes-ocean-park/'),
 'ZR2':('zur',30,'476','17','6 thang thường + 1 thang hàng','1','Shop tầng 1',b('2023/10/mat-bang-tang-10-12-14-30-toa-zr2-vinhomes-ocean-park')+[A+'2024/07/mat-bang-tang-13-toa-zr2-vinhomes-ocean-park-1067x800.jpg'],PA+'toa-zr2-vinhomes-ocean-park/'),
 'ZR3':('zur',30,'532','19','7 thang thường + 1 thang hàng','1','Shop tầng 1',b('2024/03/mat-bang-tang-10-12-14-30-toa-zr3-vinhomes-ocean-park')+[A+'2024/07/mat-bang-tang-%s-toa-zr3-vinhomes-ocean-park-1067x800.jpg'%x for x in ('3-4','6-9','13')],PA+'toa-zr3-vinhomes-ocean-park/'),
 'BE1':('bev',26,'','','','1','',b('2026/12/mat-bang-tang-3-26-toa-be1-vinhomes-ocean-park'),PB+'phan-khu-the-beverly-vinhomes-ocean-park/'),
 'BE2':('bev',24,'383','17','3 thang thường + 1 thang hàng','1','Shop tầng 1',b('2026/12/mat-bang-tang-3-24-toa-be2-vinhomes-ocean-park')+[A+'2024/07/mat-bang-tang-2-toa-be2-vinhomes-ocean-park-1067x800.jpg'],PA+'toa-be2-vinhomes-ocean-park/'),
 'BE3':('bev',25,'','','3 thang thường + 1 thang hàng','1','Shop tầng 1',b('2026/12/mat-bang-tang-3-25-toa-be3-vinhomes-ocean-park')+[A+'2024/07/mat-bang-tang-2-toa-be3-vinhomes-ocean-park-1067x800.jpg'],PA+'toa-be3-vinhomes-ocean-park/'),
 'BE4':('bev',25,'','','','1','',b('2026/12/mat-bang-tang-3-25-toa-be4-vinhomes-ocean-park'),PB+'phan-khu-the-beverly-vinhomes-ocean-park/'),
 'LD1':('lon','','','','','','',b('2026/12/mat-bang-tang-10-29-toa-ld1-vinhomes-ocean-park'),PB+'phan-khu-the-london-vinhomes-ocean-park/'),
 'LD2':('lon','','','','','','',b('2026/12/mat-bang-tang-5-26-toa-ld2-vinhomes-ocean-park'),PB+'phan-khu-the-london-vinhomes-ocean-park/'),
 'LD3':('lon','','','','','','',b('2026/12/mat-bang-tang-5-26-toa-ld3-vinhomes-ocean-park'),PB+'phan-khu-the-london-vinhomes-ocean-park/'),
 'PR1':('par',30,'','','','','',b('2026/12/mat-bang-tang-3-12-14-30-toa-pr1-vinhomes-ocean-park'),PB+'phan-khu-the-paris-vinhomes-ocean-park/'),
 'PR2':('par',30,'','','','','',b('2026/12/mat-bang-tang-3-19-21-30-toa-pr2-vinhomes-ocean-park'),PB+'phan-khu-the-paris-vinhomes-ocean-park/'),
 'PR3':('par',30,'','','','','',b('2026/12/mat-bang-tang-3-19-21-30-toa-pr3-vinhomes-ocean-park'),PB+'phan-khu-the-paris-vinhomes-ocean-park/'),
 'PR5':('par',30,'','','','','',b('2026/12/mat-bang-tang-3-12-14-30-toa-pr5-vinhomes-ocean-park'),PB+'phan-khu-the-paris-vinhomes-ocean-park/'),
 'PR6':('par',37,'','','','','',b('2026/12/mat-bang-tang-3-19-21-37-toa-pr6-vinhomes-ocean-park'),PB+'phan-khu-the-paris-vinhomes-ocean-park/'),
 'Senique 1':('sen',37,'726','16–24','7 thang thường + 3 thang hàng','1','',b(*['2024/10/mat-bang-tang-%s-toa-the-senique-1-the-senique-hanoi'%x for x in ('2-4-6-8-10-12-14-16-18','3-5-7-9-11-13-15-17-19','20','21-23','22')]),PB+'toa-the-senique-1-the-senique-hanoi/'),
 'Senique 2':('sen',37,'726','16–24','7 thang thường + 3 thang hàng','1','',b(*['2024/10/mat-bang-tang-%s-toa-the-senique-2-the-senique-hanoi'%x for x in ('2-4-6-8-10-12-14-16-18','3-5-7-9-11-13-15-17-19','20','21-23')]),PB+'toa-the-senique-2-the-senique-hanoi/'),
 'Senique Premier':('sen',37,'700','14–24','7 thang thường + 3 thang hàng','1','',b(*['2024/10/mat-bang-tang-%s-toa-the-senique-premier-the-senique-hanoi'%x for x in ('2-4-6-8-10-12-14-16-18','3-5-7-9-11-13-15-17-19','21','22-24-26-28-30-32-34','23-25-27-29-31-33-35','36')]),PB+'toa-the-senique-premier-the-senique-hanoi/'),
 'Palma 1':('lum',30,'Khoảng 550','19–21','5 thang thường + 1 thang hàng','2','',b(*['2025/09/mat-bang-tang-%s-toa-palma-1-lumiere-orient-pearl'%x for x in ('2','3-5','6-17','18-21','22-24-26-28')]),PB+'toa-palma-1-lumiere-orient-pearl/'),
 'Palma 2':('lum',30,'Khoảng 550','19–21','5 thang thường + 1 thang hàng','2','',b(*['2025/09/mat-bang-tang-%s-toa-palma-2-lumiere-orient-pearl'%x for x in ('2','3-5','6-18','19-21','22-24-26-28')]),PB+'toa-palma-2-lumiere-orient-pearl/'),
 'Foresta 1':('lum',30,'','','','2','',[],PB+'lumiere-orient-pearl/'),
 'Foresta 2':('lum',30,'','','','2','',[],PB+'lumiere-orient-pearl/'),
 'L1':('lake',34,'527','17','4 thang thường + 1 thang hàng','1','Shop tầng 1',b(*['2025/03/mat-bang-tang-%s-toa-l1-masteri-lakeside'%x for x in ('2-4','5-19-21-24','25-33')]),PB+'toa-l1-masteri-lakeside/'),
 'L2':('lake',38,'967','27','8 thang thường + 2 thang hàng','1','Shop tầng 1',b(*['2025/03/mat-bang-tang-%s-toa-l2-masteri-lakeside'%x for x in ('2-4','5-19','21-37','38')]),PB+'toa-l2-masteri-lakeside/'),
 'L3':('lake',38,'967','27','8 thang thường + 2 thang hàng','1','Shop tầng 1',b(*['2025/03/mat-bang-tang-%s-toa-l3-masteri-lakeside'%x for x in ('2-4','5-19','21-37','38')]),PB+'toa-l3-masteri-lakeside/'),
})
SUB = {'L1':'The Liberty','L2':'The Harmony','L3':'The Majesty','M1':'Miami','M2':'Miami','M3':'Miami','H1':'Hawaii','H2':'Hawaii','H3':'Hawaii'}
HAND = {'M1':'Quý III/2023','M2':'Quý III/2023','M3':'Quý III/2023','H1':'Quý IV/2024','H2':'Quý IV/2024','H3':'Quý IV/2024'}
# ảnh mặt bằng shop chân đế / tầng 1
SHOP = {
 'ZR1':b('2022/10/mat-bang-tang-1-toa-zr1-vinhomes-ocean-park'),'ZR2':b('2023/10/mat-bang-tang-1-toa-zr2-vinhomes-ocean-park'),'ZR3':b('2024/03/mat-bang-tang-1-toa-zr3-vinhomes-ocean-park'),
 'M1':b('2024/09/mat-bang-tang-1-toa-m1-h1-masteri-waterfront'),'H1':b('2024/09/mat-bang-tang-1-toa-m1-h1-masteri-waterfront'),
 'M2':b('2024/09/mat-bang-tang-1-toa-m2-masteri-waterfront'),'M3':b('2024/09/mat-bang-tang-1-toa-m3-h3-masteri-waterfront'),
 'H3':b('2024/09/mat-bang-tang-1-toa-m3-h3-masteri-waterfront'),'H2':b('2024/09/mat-bang-tang-1-toa-h2-masteri-waterfront'),
 'L1':b('2025/03/mat-bang-tang-1-toa-l1-masteri-lakeside'),
}
SHOPSRC = PB+'shop-chan-de-vinhomes-ocean-park/'
# toà vẽ minh hoạ trong ranh lô đất: (tâm x, y, dài, rộng, góc độ)
ILL = {'Palma 1':(1494,1511,62,26,37.8),'Palma 2':(1572,1572,62,26,37.8),'Foresta 1':(1657,1637,62,26,37.8),'Foresta 2':(1735,1698,62,26,37.8),
 'L1':(1722,1905,50,24,36),'L2':(1795,1975,50,24,-38),'L3':(1858,1925,50,24,36),
 'Senique 1':(2062,1762,48,24,37),'Senique 2':(2112,1652,48,24,-52),'Senique Premier':(2198,1690,48,24,37)}

# trang sa bàn riêng đã có trên choduan.com
LINK = {'lake':['/du-an/Masteri-Lakeside/','Mở sa bàn 3D Masteri Lakeside'],'lum':['/du-an/Lumiere-Orient-Pearl/','Mở sa bàn 3D Lumière Orient Pearl'],'sen':['/du-an/The-Senique/','Mở sa bàn 3D The Senique']}

# Phí dịch vụ chung cư, đ/m²/tháng: chép đúng bảng anh Hiếu tổng hợp tháng 11/2026 (ảnh "Bảng phí dịch vụ chung cư" anh lưu).
# Mỗi khu: [nhãn, đơn giá, danh sách toà áp dụng | None = mọi toà còn lại của khu]. The Senique chưa có trong bảng: không điền.
PHI_GHI = 'Đơn giá đã gồm VAT và phí khu đô thị Vinhomes Ocean Park 1 (4.000–5.400 đ/m²). Số tổng hợp tháng 11/2026, có thể thay đổi theo thông báo của ban quản lý.'
PHI = {
 's1':[['Các toà S1',14300,None]],
 's2':[['Các toà S2 còn lại',14300,None],['S2.10, S2.17',17600,['S2.10','S2.17']]],
 'pav':[['P1, P2, P4',16500,['P1','P2','P4']],['P3',19250,['P3']]],
 'zur':[['ZR1, ZR2, ZR3',17600,None]],
 'zen':[['Cả 4 toà',19800,None]],
 'bev':[['BE1 – BE4',22000,None]],
 'lon':[['LD1 – LD3',22000,None]],
 'mw':[['Miami: M1, M2, M3',22800,['M1','M2','M3']],['Hawaii: H1, H2, H3',25500,['H1','H2','H3']]],
 'par':[['Cả 5 toà',23100,None]],
 'lake':[['L1, L2, L3',25900,None]],
 'lum':[['Palma, Foresta',29200,None]],
}

# Tiện ích từng khu, chép đúng bảng chú thích in trên mặt bằng tiện ích của chủ đầu tư (ảnh mb/m001, m003, m004, m009, m085, m137). Khu khác bản vẽ không in chú thích.
TI = {
 'bev':[['Công viên bể bơi',['Quảng trường cọ','Thảm cỏ đa năng','Nhà phụ trợ','Bể vầy trẻ em (130 m²)','Thềm bể bơi','Bể bơi nước mặn Santa Monica Pool (630 m²)','Thềm nghỉ trên mặt nước','Sân chơi trẻ em','Artwork tương tác','Vườn Gym','Vườn cảnh quan','Ghế nghỉ điểm nhấn','Sân bóng chuyền','Sân tập ném bóng rổ','Nhà WC','Sân cầu lông']],
        ['Tiện ích nội khu',['Quảng trường Beverly','Biểu tượng phân khu','Vườn cọ – Palm Pathway','Bể cảnh quan phun nước','Ghế nghỉ','Bể cảnh quan','Thềm nghỉ ven mặt nước','Vườn đọc sách, vườn cờ','Sân chơi sắc màu','Beverly Garden','Bể cảnh tầng bậc','Bể cảnh artwork','Giàn cảnh quan','Đại lộ Beverly']],
        ['Công viên thể thao',['Sân đón','Cây đèn cảnh quan','Sân tennis','Giàn cảnh quan + ghế nghỉ']]],
 'zur':[['Tiện ích cảnh quan',['Tháp đồng hồ Zurich','Quảng trường Thuỵ Sĩ','Biển tên phân khu','Hồ cảnh quan Geneva','Đài phun nước Rhine Fall','Sân chơi trẻ em sắc màu','Bể cảnh quan Zurich Fountain','Sân chơi nước','Cầu cảnh quan','Sân chơi trẻ em Rustic Style','Vườn cờ','Vườn xích đu','Vườn đọc sách','Vườn cảnh quan','Chòi nghỉ','Sân tập gym sắc màu','Sân tập bóng rổ','Sân cầu lông','Sân lát hoạ tiết đồng hồ','Đồi cảnh quan, sân chơi']]],
 'pav':[['Tiện ích nội khu The Pavilion',['Vườn thực vật Botanic Garden','Hồ nước cảnh quan','Đảo tập yoga The Pavilion','Chòi nghỉ tổ chim','Giàn cảnh quan','Vườn dạo bộ, ghế nghỉ ngắm cảnh','Sân chơi trẻ em Tropical Playground','Sân vận động liên hoàn chủ đề vườn xanh','Sân tập gym ngoài trời','Sân bóng rổ nửa sân','Sân bóng chuyền hơi','Sân tập bóng rổ','Sân dưỡng sinh lát hoạ tiết']],
        ['Tiện ích liền kề',['Nhà để xe 5 tầng','Bể bơi bốn mùa mái vòm','Sân chơi trẻ em & vườn cảnh quan trên mái','Trường học','Quảng trường The Ocean View']]],
 'lake':[['Tiện ích ngoài trời',['Khu café kết nối','Sân bóng rổ bán phần','Góc tập golf','Khu leo núi','Khu khán đài','Sân pickleball','Lounge thư giãn','Tiểu cảnh thác nước','Không gian làm việc ngoài trời','Sân chơi nhà cây','Khu vườn BBQ','Quảng trường ánh sáng','Vườn đọc sách ngoài trời','Khu vườn nhiệt đới','Sàn gỗ tắm nắng','Bể bơi ngoài trời','Bể bơi spa thư giãn','Chòi nghỉ bên hồ','Chòi nghỉ thư giãn gia đình','Bể bơi trẻ em','Khu vệ sinh/thay đồ','Biểu tượng dự án','Đường dạo bộ','Sân chơi thú cưng','Lư hóa vàng','Sảnh đón/trả khách','Lối ra/vào tầng hầm']],
        ['Trong nhà, tầng 1',['Khu vui chơi trẻ em trong nhà','Phòng Yoga','Phòng Gym','Thư viện/Phòng làm việc chung/Phòng họp/Business Lounge','Sảnh đón tiếp','Sảnh thang máy','Phòng đa chức năng','Vườn đọc sách trẻ em','Vườn kén','Game Zone','Khu tập Gym','Khu tập Gym cho người lớn tuổi','Coworking Space','Thư viện mở','Góc thư giãn ngắm thành phố','Vườn Yoga','Không gian trình chiếu ngoài trời','Vườn dạo bộ massage chân','Khu Camping gia đình']],
        ['Trong nhà, tầng 20',['Vườn thiên văn học','Khu vui chơi trẻ em']]],
 'lum':[['Ngoài trời The Palma',['Sảnh đón/trả khách','Điểm dừng/đỗ xe cho sảnh private','Điểm dừng/đỗ xe khu thương mại','Lối lên/xuống hầm có mái che','Biển hiệu dự án','Quảng trường','Tiểu cảnh nước','Khu cafe ngoài trời','Băng ghế ngồi thư giãn','Điểm kiểm soát an ninh','Tiểu cảnh thác nước','Khu ghế lười','Lounge thư giãn','Hồ cạn massage chân','Bể bơi trẻ em','Chòi nghỉ gia đình','Khu làm việc có mái che','Ghế tắm nắng','Đường dạo bể bơi','Ốc đảo tắm nắng','Bể bơi người lớn','Bể sục jacuzzi','Bể Spa thư giãn','Khu Sauna','Khu vệ sinh, thay đồ','Sàn tập Yoga']],
        ['Công viên trung tâm The Foresta',['Lối lên/xuống hầm có mái che','Điểm kiểm soát an ninh','Công viên trượt ván','Công viên chủ đề đại dương','Khu xích đu và ghế ngồi','Khu trò chơi thăng bằng','Khu trò chơi nước','Công viên chủ đề thiên nhiên','Sân thể thao hỗn hợp','Khán đài thể thao','Khu thể thao ngoài trời cho người lớn tuổi','Chòi nghỉ thưởng trà','Vườn thanh khiết','Sân tennis','Sân cầu lông','Sân pickleball','Sân tập thể thao ngoài trời','Sân tập calisthenics','Đường chạy bộ','Mái vòm biểu tượng','Quảng trường sự kiện','Hồ cảnh quan','Cầu cảnh quan','Chòi vọng cảnh','Biển hiệu','Vườn cỏ picnic','Khu bàn ghế picnic','Vườn võng','Đường dạo massage']],
        ['Trong nhà toà Palma 2 (tầng 1 và tầng 13)',['Sảnh lễ tân','Khu vực hòm thư cư dân','Sảnh thang máy','Sảnh chờ thang máy riêng','Kids club','Teen club','Phòng đa năng','Thư viện','Business lounge','Phòng tập Yoga','Phòng tập múa','Phòng thay đồ / WC','Phòng tập GYM','Bể bơi bốn mùa trong nhà','Bể bơi trẻ em trong nhà']]],
 'sen':[['Ngoài trời (bản vẽ ghi 26 tiện ích, in tên 10 mục)',['Cổng chào Senique I & II','Đường dạo bộ','Bể bơi Fjord 50 m','Bể bơi cầu trượt nước','Bể sục Jacuzzi','Vườn BBQ','Vườn thảo mộc','Vùng đất phiêu lưu Fjord','Sân tập gym ngoài trời','Công viên thú cưng']],
        ['Trong nhà (bản vẽ ghi 34 tiện ích, in tên 11 mục)',['Đại sảnh & lễ tân','Sảnh cư dân','Phòng tập Gym','Phòng tập Yoga','Phòng xông hơi','Phòng tiệc Terra Cotta','Phòng Livestream','Sân Golf 3D','Tầng 20: khu trò chơi dân gian','Tầng 20: góc làm việc SkyLab','Tầng 20: vườn thiền chân mây']]],
}

# Ô nhãn căn có 2 cặp diện tích (dòng A, dòng B): chú thích "A: Diện tích tầng x - y, B: Diện tích tầng …" in trên chính bản vẽ
# từng toà ghi A, B áp dụng cho tầng nào. Đọc lại 02/01/2027 trên ảnh nét (mb/hNNN.webp), ĐỦ 27 toà Sapphire 1, 2 (anh Hiếu báo
# S2.19 chưa cắt theo tầng): 14 toà dưới đây có chú thích A, B; 13 toà còn lại (S1.03, S1.07, S1.11, S2.01, S2.03, S2.06 – S2.10,
# S2.15 – S2.17) bản vẽ chỉ ghi một khoảng tầng, ô nhãn một cặp số. Khoảng tầng chung của bản vẽ: op_san.DH_S.
# Khu khác (Zenpark, Pavilion, Masteri, Zurich, Beverly, London, Paris) ô nhãn chỉ in một cặp số.
AB = {'S1.01':[[3,10],[11,27]],'S1.02':[[3,10],[11,27]],'S1.05':[[3,10],[11,27]],'S1.06':[[3,10],[11,27]],'S1.08':[[2,10],[11,26]],
      'S1.09':[[2,10],[11,26]],'S1.10':[[2,10],[11,27]],'S1.12':[[3,10],[11,27]],
      'S2.02':[[2,10],[11,27]],'S2.05':[[2,10],[11,26]],'S2.11':[[3,10],[11,26]],'S2.12':[[3,10],[11,26]],'S2.18':[[3,10],[11,26]],'S2.19':[[3,10],[11,26]]}
# Ô nhãn chỉ in một cặp số, cột trái ghi cả A và B (diện tích như nhau ở mọi tầng): nhan_san.py giữ nguyên các ô này và đếm
# vào nhan-san.json (mot); dung.py dựa vào đó để ghi chú trên thanh tên toà.
