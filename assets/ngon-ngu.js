/* Đa ngôn ngữ cho Ẩm thực & Tiện ích – ngohieu.com
   Tiếng Việt · English · 한국어 · 中文 · 日本語
   Mỗi mục: [vi, en, ko, zh, ja]. Mặc định tiếng Việt mỗi lần mới vào; ngôn ngữ khách chọn chỉ giữ trong lượt xem hiện tại (sessionStorage). */
window.NN = (function () {
  const LANGS = [['vi', '🇻🇳', 'Tiếng Việt'], ['en', '🇬🇧', 'English'], ['ko', '🇰🇷', '한국어'], ['zh', '🇨🇳', '中文'], ['ja', '🇯🇵', '日本語']];
  const I = { vi: 0, en: 1, ko: 2, zh: 3, ja: 4 };
  let lang = 'vi';
  try { localStorage.removeItem('at_lang'); } catch (e) {}
  try { const p = new URLSearchParams(location.search).get('lang'); const s = p || sessionStorage.getItem('nn_lang'); if (s && I[s] != null) lang = s; if (p && I[p] != null) sessionStorage.setItem('nn_lang', p); } catch (e) {}

  const ZL = '<a href="https://zalo.me/0914669669" target="_blank" rel="noopener">Zalo</a>';
  const D = {
    // ===== chung =====
    tatca: ['Tất cả', 'All', '전체', '全部', 'すべて'],
    moiluc: ['Mọi lúc', 'Any time', '언제나', '全天', 'いつでも'],
    sang: ['Sáng', 'Morning', '아침', '早上', '朝'],
    trua: ['Trưa', 'Noon', '점심', '中午', '昼'],
    chieu: ['Chiều', 'Afternoon', '오후', '下午', '午後'],
    toi: ['Tối', 'Evening', '저녁', '晚上', '夜'],
    dem: ['Đêm', 'Night', '심야', '深夜', '深夜'],
    dangmo: ['Đang mở', 'Open now', '영업 중', '营业中', '営業中'],
    quan: ['quán', 'places', '곳', '家', '件'],
    ds: ['Danh sách', 'List', '목록', '列表', 'リスト'],
    bd: ['Bản đồ', 'Map', '지도', '地图', '地図'],
    mo: ['Đang mở cửa', 'Open', '영업 중', '营业中', '営業中'],
    dong: ['Đã đóng cửa', 'Closed', '영업 종료', '已打烊', '営業時間外'],
    nr: ['Giờ chưa xác minh', 'Hours unverified', '영업시간 미확인', '营业时间待核实', '営業時間未確認'],
    chiduong: ['Chỉ đường', 'Directions', '길찾기', '导航', '道案内'],
    anh: ['Xem ảnh', 'Photos', '사진', '照片', '写真'],
    goi: ['Gọi', 'Call', '전화', '打电话', '電話'],
    fb: ['Fanpage', 'Page', '페이지', '主页', 'ページ'],
    khong: ['Chưa có quán phù hợp. Thử bỏ bớt bộ lọc nhé.', 'No matching places. Try removing a filter.', '조건에 맞는 곳이 없습니다. 필터를 줄여 보세요.', '没有符合条件的店，试试减少筛选条件。', '該当するお店がありません。絞り込みを減らしてみてください。'],
    goiy: ['Hôm nay ăn gì?', 'What to eat today?', '오늘 뭐 먹지?', '今天吃什么？', '今日は何を食べる？'],
    doi: ['Đổi món khác', 'Another pick', '다른 추천', '换一家', '別のおすすめ'],
    xem: ['Xem quán', 'View place', '자세히 보기', '查看店铺', 'お店を見る'],
    hoi: ['Để Hiếu gợi ý một quán nhé!', 'Let Hiếu pick a place for you!', 'Hiếu가 맛집을 추천해 드릴게요!', '让 Hiếu 为您推荐一家吧！', 'Hiếu がお店をおすすめします！'],
    mon: ['Món nổi bật', 'Known for', '대표 메뉴', '招牌菜', 'おすすめ料理'],
    bamdi: ['Bấm vào bản đồ để chỉ đường tới quán', 'Tap the map for directions', '지도를 눌러 길찾기', '点击地图导航到店', '地図をタップして道案内'],
    tim: ['Viết nhu cầu…', 'Tell us what you crave…', '먹고 싶은 것을 입력하세요…', '想吃什么？输入看看…', '食べたいものを入力…'],
    re: ['giá rẻ', 'cheap', '저렴', '便宜', '安い'],
    sangtrong: ['sang trọng', 'upscale', '고급', '高档', '高級'],
    k_tre: ['trẻ em', 'kids', '어린이', '儿童', '子供連れ'],
    k_ngoai: ['ngoài trời', 'outdoor', '야외', '户外', '屋外'],
    k_oto: ['đỗ ô tô', 'car parking', '주차', '停车', '駐車場'],
    k_ve: ['mang về', 'takeaway', '포장', '外带', '持ち帰り'],
    danhgia: ['đánh giá', 'ratings', '개 평가', '条评价', '件の評価'],
    dgkhach: ['Đánh giá của khách', 'Guest ratings', '고객 평점', '顾客评分', 'お客様の評価'],
    luotcham: ['lượt chấm', 'ratings', '명 평가', '人评分', '件'],
    chuacham: ['Chưa có ai chấm — bạn là người đầu tiên!', 'No ratings yet — be the first!', '아직 평가가 없습니다. 첫 평가를 남겨 주세요!', '还没有评分，来做第一个吧！', 'まだ評価がありません。最初の評価をどうぞ！'],
    dacham: ['Bạn đã chấm {d} sao · bấm lại để đổi', 'You rated {d} ★ · tap to change', '{d}점을 주셨습니다 · 다시 눌러 변경', '您已评 {d} 星 · 再点可修改', '{d}つ星で評価済み · タップで変更'],
    bamcham: ['Bấm số sao để chấm', 'Tap a star to rate', '별을 눌러 평가하세요', '点击星星评分', '星をタップして評価'],
    dncham: ['Đăng nhập tài khoản ngohieu.com để chấm sao', 'Log in to rate', '로그인 후 평가할 수 있습니다', '登录后即可评分', 'ログインして評価'],
    danggui: ['Đang gửi…', 'Sending…', '보내는 중…', '发送中…', '送信中…'],
    loigui: ['Chưa gửi được đánh giá: ', 'Could not save: ', '평가를 저장하지 못했습니다: ', '评分未能提交：', '評価を保存できませんでした：'],
    dangxuat: ['Đăng xuất tài khoản?', 'Log out?', '로그아웃할까요?', '确定退出登录？', 'ログアウトしますか？'],
    dangnhap: ['Đăng nhập', 'Log in', '로그인', '登录', 'ログイン'],
    taikhoan: ['Tài khoản', 'Account', '계정', '账户', 'アカウント'],
    tamnghi: ['Tạm nghỉ', 'Temporarily closed', '임시 휴업', '暂停营业', '臨時休業'],
    guilink: ['Gửi link quán', 'Share link', '링크 공유', '分享链接', 'リンクを共有'],
    anhcn: ['Ảnh quán đang cập nhật', 'Photo coming soon', '사진 준비 중', '照片更新中', '写真準備中'],
    cachban: ['Cách bạn {d}', '{d} away', '{d} 거리', '距您 {d}', 'ここから {d}'],
    cach: ['cách {d}', '{d} away', '{d}', '距 {d}', '{d}'],
    moikt: ['Mới khai trương', 'New', '신규 오픈', '新开业', '新規オープン'],
    coship: ['Có ship', 'Delivery', '배달 가능', '可外送', 'デリバリー可'],
    dangcn: ['Đang cập nhật quán', 'Coming soon', '준비 중', '更新中', '準備中'],
    theodn: ['Theo đất nước', 'By country', '국가별', '按国家', '国別'],
    sx_phuhop: ['Phù hợp nhất', 'Best match', '추천순', '最相关', 'おすすめ順'],
    sx_gan: ['Gần bạn nhất', 'Nearest', '가까운 순', '离我最近', '近い順'],
    sx_re: ['Giá thấp → cao', 'Price: low → high', '가격 낮은 순', '价格从低到高', '価格の安い順'],
    sx_dat: ['Giá cao → thấp', 'Price: high → low', '가격 높은 순', '价格从高到低', '価格の高い順'],
    sx_muon: ['Đóng cửa muộn nhất', 'Open latest', '늦게까지 영업', '营业最晚', '遅くまで営業'],
    sx_sao: ['Đánh giá cao nhất ⭐', 'Top rated ⭐', '평점 높은 순 ⭐', '评分最高 ⭐', '評価の高い順 ⭐'],
    sx_moi: ['Mới khai trương 🎉', 'Newly opened 🎉', '신규 오픈 🎉', '新开业 🎉', '新規オープン 🎉'],
    sapxep: ['Sắp xếp theo', 'Sort by', '정렬', '排序', '並べ替え'],
    sx_mo: ['Đang mở cửa trước', 'Open now first', '영업 중 먼저', '营业中优先', '営業中を先に'],
    sx_az: ['Tên A → Z', 'Name A → Z', '이름순 A → Z', '名称 A → Z', '名前順 A → Z'],
    hieula: ['Hiểu là', 'Understood', '검색 해석', '理解为', '検索内容'],
    mapnote: ['Mỗi ghim là một quán · số tròn là nhóm quán gần nhau, phóng to để xem · bấm “Chỉ đường” để đi tới đúng quán', 'Each pin is a place · numbered circles group nearby places, zoom in to see them · tap “Directions” to get there', '핀 하나가 가게 하나 · 숫자 원은 가까운 가게 묶음(확대해서 보기) · “길찾기”로 정확히 찾아가세요', '每个图钉是一家店 · 数字圆圈为附近店铺组，放大查看 · 点“导航”前往', 'ピン1つが1店舗 · 数字の丸は近くのお店のまとまり（拡大して表示）· 「道案内」でお店へ'],
    thucdon: ['Thực đơn – món nổi bật', 'Menu highlights', '메뉴 · 대표 요리', '菜单 · 招牌菜', 'メニュー・おすすめ'],
    menungay: ['Menu do quán gửi ngày {d} · giá có thể đã thay đổi, vui lòng hỏi lại quán', 'Menu sent by the venue on {d} · prices may have changed, please check with the venue', '{d}에 가게가 보낸 메뉴 · 가격이 바뀌었을 수 있으니 가게에 확인하세요', '菜单由店家于 {d} 提供 · 价格可能已变动，请向店家确认', '{d} にお店から届いたメニュー · 価格は変わっている場合があります。お店にご確認ください'],
    baosai: ['Quý vị muốn thông báo thông tin về quán này như sai địa chỉ, đã đóng cửa, sai giá bán… hãy nhắn tin cho chúng tôi.', 'Spotted wrong info about this place (address, closed, prices…)? Message us.', '주소 오류, 폐업, 가격 변경 등 잘못된 정보가 있으면 메시지를 보내 주세요.', '发现地址错误、已关门、价格不符等问题？请给我们留言。', '住所の誤り・閉店・価格の違いなどを見つけたら、メッセージでお知らせください。'],
    ctnote: ['Thực đơn đầy đủ và giá đang cập nhật. Chủ quán gửi menu và ảnh miễn phí tại <a href="{dk}">Đăng ký quán</a> hoặc ' + ZL + '.', 'Full menu and prices are being updated.', '전체 메뉴와 가격은 업데이트 중입니다.', '完整菜单和价格正在更新。', '全メニューと価格は更新中です。'],
    hinhanh: ['Hình ảnh', 'Photos', '사진', '图片', '写真'],
    xemgg: ['Xem ảnh thật khách chụp tại quán trên Google Maps', 'See real customer photos on Google Maps', 'Google 지도에서 손님이 찍은 실제 사진 보기', '在谷歌地图查看顾客实拍照片', 'Google マップでお客様の実際の写真を見る'],
    bando2: ['Bản đồ & chỉ đường', 'Map & directions', '지도 · 길찾기', '地图与导航', '地図・道案内'],
    fbanh: ['Ảnh và bài đăng từ fanpage quán', 'From the venue page', '가게 페이지의 사진과 게시물', '店铺主页的照片和动态', 'お店のページの写真と投稿'],
    xemgg2: ['Xem ảnh thật và đánh giá của quán trên Google Maps', 'See real photos & reviews on Google Maps', 'Google 지도에서 실제 사진과 리뷰 보기', '在谷歌地图查看实拍照片和评价', 'Google マップで写真と口コミを見る'],
    oday: ['Bạn đang ở đây', 'You are here', '현재 위치', '您在这里', '現在地'],
    kohotro: ['Trình duyệt không hỗ trợ định vị.', 'Location is not supported.', '이 브라우저는 위치 기능을 지원하지 않습니다.', '浏览器不支持定位。', 'このブラウザは位置情報に対応していません。'],
    dangtim: ['⏳ Đang tìm vị trí…', '⏳ Locating…', '⏳ 위치 찾는 중…', '⏳ 正在定位…', '⏳ 位置を取得中…'],
    xa: ['Bạn đang ở xa {k} — danh sách vẫn xếp theo khoảng cách từ chỗ bạn.', 'You are far from {k} — the list is still sorted by distance from you.', '{k}에서 멀리 계십니다. 목록은 현재 위치 기준 거리순입니다.', '您离 {k} 较远，列表仍按与您的距离排序。', '{k} から離れた場所にいます。リストは現在地からの距離順です。'],
    loivitri: ['Chưa lấy được vị trí. Anh/chị bật định vị (GPS) và cho phép trang dùng vị trí rồi bấm lại nhé.', 'Could not get your location. Please turn on GPS, allow location access and try again.', '위치를 가져오지 못했습니다. GPS를 켜고 위치 권한을 허용한 뒤 다시 눌러 주세요.', '无法获取位置。请打开 GPS 并允许网页使用位置后重试。', '位置情報を取得できませんでした。GPS をオンにし、位置情報を許可してから再度お試しください。'],
    dangxep: ['📍 Đang xếp quán gần bạn nhất', '📍 Sorted by distance', '📍 가까운 순으로 정렬됨', '📍 已按距离排序', '📍 近い順に表示中'],
    timquanh: ['📍 Tìm quán quanh đây', '📍 Find places near me', '📍 내 주변 맛집 찾기', '📍 查找附近店铺', '📍 近くのお店を探す'],
    dachep: ['✅ Đã sao chép link quán – dán vào Zalo, Messenger để gửi', '✅ Link copied – paste it into a chat to share', '✅ 링크가 복사되었습니다. 메신저에 붙여넣어 공유하세요', '✅ 链接已复制，可粘贴到聊天软件分享', '✅ リンクをコピーしました。メッセージアプリに貼り付けて共有できます'],
    xemcd: ['Xem quán và chỉ đường', 'View and get directions', '보기 및 길찾기', '查看并导航', '詳細と道案内'],
    canvitri: ['Cần cho phép vị trí để xếp quán gần bạn nhất.', 'Please allow location to sort by distance.', '가까운 순 정렬을 위해 위치 권한을 허용해 주세요.', '请允许定位以按距离排序。', '近い順に並べるには位置情報を許可してください。'],
    quaylai: ['Quay lại trang ẩm thực', 'Back to food guide', '맛집 안내로 돌아가기', '返回美食指南', 'グルメガイドに戻る'],
    mogg: ['Mở Google Maps để đi', 'Open in Google Maps', 'Google 지도에서 열기', '在谷歌地图中打开', 'Google マップで開く'],
    chonkhac: ['Chọn quán khác', 'Pick another place', '다른 곳 선택', '选择其他店', '別のお店を選ぶ'],
    duongden: ['Đường đến quán', 'Directions', '가는 길', '前往路线', 'お店への道順'],
    nghi: ['nghỉ', 'closed', '휴무', '休息', '定休'],
    // ===== đăng nhập =====
    dn_tieude: ['Đăng nhập để chấm sao', 'Log in to rate', '로그인하고 평가하기', '登录后评分', 'ログインして評価'],
    dn_mota: ['Dùng chung tài khoản ngohieu.com (số điện thoại + mật khẩu). Chưa có thì đăng ký ngay, 30 giây.', 'Uses your ngohieu.com account (Vietnamese phone number + password). No account yet? Sign up in 30 seconds.', 'ngohieu.com 계정(베트남 전화번호 + 비밀번호)을 사용합니다. 계정이 없으면 30초 만에 가입하세요.', '使用 ngohieu.com 账户（越南手机号 + 密码）。没有账户？30 秒即可注册。', 'ngohieu.com のアカウント（ベトナムの電話番号＋パスワード）を使います。未登録なら30秒で登録できます。'],
    dangky: ['Đăng ký', 'Sign up', '회원가입', '注册', '新規登録'],
    hoten: ['Họ tên', 'Full name', '이름', '姓名', '氏名'],
    sdt: ['Số điện thoại', 'Phone number', '전화번호', '手机号', '電話番号'],
    matkhau: ['Mật khẩu', 'Password', '비밀번호', '密码', 'パスワード'],
    it6: ['Ít nhất 6 ký tự', 'At least 6 characters', '6자 이상', '至少 6 位', '6文字以上'],
    dongy: ['Đồng ý <a href="/chinh-sach-bao-mat/" target="_blank">chính sách bảo mật</a>', 'I agree to the <a href="/chinh-sach-bao-mat/" target="_blank">privacy policy</a>', '<a href="/chinh-sach-bao-mat/" target="_blank">개인정보 처리방침</a>에 동의합니다', '同意<a href="/chinh-sach-bao-mat/" target="_blank">隐私政策</a>', '<a href="/chinh-sach-bao-mat/" target="_blank">プライバシーポリシー</a>に同意する'],
    dkcham: ['Đăng ký & chấm sao', 'Sign up & rate', '가입하고 평가하기', '注册并评分', '登録して評価'],
    e_sdt: ['Số điện thoại gồm 10 số, ví dụ 0912 345 678.', 'Phone numbers have 10 digits, e.g. 0912 345 678.', '전화번호는 10자리입니다. 예: 0912 345 678', '手机号为 10 位，例如 0912 345 678。', '電話番号は10桁です（例：0912 345 678）。'],
    e_mk: ['Mật khẩu cần ít nhất 6 ký tự.', 'Password needs at least 6 characters.', '비밀번호는 6자 이상이어야 합니다.', '密码至少需要 6 位。', 'パスワードは6文字以上必要です。'],
    e_dy: ['Anh/chị tích đồng ý chính sách bảo mật nhé.', 'Please tick to agree to the privacy policy.', '개인정보 처리방침 동의에 체크해 주세요.', '请勾选同意隐私政策。', 'プライバシーポリシーへの同意にチェックしてください。'],
    e_sai: ['Số điện thoại hoặc mật khẩu chưa đúng.', 'Wrong phone number or password.', '전화번호 또는 비밀번호가 올바르지 않습니다.', '手机号或密码不正确。', '電話番号またはパスワードが違います。'],
    e_dadk: ['Số này đã đăng ký rồi, anh/chị chọn Đăng nhập nhé.', 'This number is already registered — please log in.', '이미 가입된 번호입니다. 로그인해 주세요.', '该号码已注册，请直接登录。', 'この番号は登録済みです。ログインしてください。'],
    e_chung: ['Có lỗi, thử lại ({c}).', 'Something went wrong, please try again ({c}).', '오류가 발생했습니다. 다시 시도해 주세요 ({c}).', '出错了，请重试（{c}）。', 'エラーが発生しました。もう一度お試しください（{c}）。'],
    // ===== khung trang =====
    h1_at: ['Ăn gì ở {k}?', 'Where to eat in {k}', '{k} 맛집 가이드', '{k} 吃什么？', '{k} グルメガイド'],
    tag_at: ['Ẩm thực cùng Ngô Hiếu – Có “hiếu” với nhà', 'Food guide by Ngô Hiếu', 'Ngô Hiếu의 맛집 안내', 'Ngô Hiếu 美食指南', 'Ngô Hiếu のグルメガイド'],
    nav_khu: ['Chọn khu', 'Areas', '지역 선택', '选择区域', 'エリア選択'],
    nav_ti: ['Tiện ích', 'Services', '생활 편의', '生活服务', '生活サービス'],
    nav_at: ['Ẩm thực', 'Food', '맛집', '美食', 'グルメ'],
    nav_da: ['Dự án', 'Projects', '분양 정보', '楼盘项目', '物件'],
    nav_home: ['Trang chủ', 'Home', '홈', '首页', 'ホーム'],
    nav_gui: ['Gửi bán/cho thuê', 'List your home', '매물 등록', '委托出售/出租', '売却・賃貸の依頼'],
    intro_at: ['', 'Restaurants and cafés in and around {k}. Venue names and addresses stay in Vietnamese so drivers can find them.', '{k} 안팎의 식당과 카페입니다. 가게 이름과 주소는 기사님이 찾기 쉽도록 베트남어로 표시합니다.', '{k} 及周边的餐厅和咖啡馆。店名和地址保留越南语，方便司机找到。', '{k} とその周辺のレストラン・カフェです。店名と住所は、ドライバーが探しやすいようベトナム語のまま表示します。'],
    note_at: ['', '<b>Note:</b> compiled from public sources, updated <span id="cn">{d}</span>. Hours and prices may change — please call ahead. Real photos: tap “Photos” (Google Maps) or “Page”. <b>Venue owners</b> can list their place, menu and photos for free via ' + ZL + '.', '<b>안내:</b> 공개 자료를 바탕으로 정리했으며 <span id="cn">{d}</span>에 업데이트했습니다. 영업시간과 가격은 바뀔 수 있으니 방문 전 전화로 확인하세요. 실제 사진은 “사진”(Google 지도) 또는 “페이지” 버튼에서 볼 수 있습니다. <b>가게 사장님</b>은 ' + ZL + '로 가게·메뉴·사진을 무료로 등록할 수 있습니다.', '<b>说明：</b>信息整理自公开来源，更新于 <span id="cn">{d}</span>。营业时间和价格可能变动，建议到店前先致电。实拍照片请点“照片”（谷歌地图）或“主页”。<b>店主</b>可通过 ' + ZL + ' 免费登记店铺、菜单和照片。', '<b>ご注意：</b>公開情報をもとに作成し、<span id="cn">{d}</span> に更新しました。営業時間や価格は変わることがあるため、事前にお店へお電話ください。実際の写真は「写真」（Google マップ）または「ページ」から。<b>店舗オーナー</b>は ' + ZL + ' から店舗・メニュー・写真を無料で掲載できます。'],
    cta_at_h: ['', 'Live near these places?', '이 맛집들 가까이 살고 싶으신가요?', '想住在这些美食附近？', 'このお店の近くに住みませんか？'],
    cta_p: ['', 'See homes for sale in {k} with Ngô Hiếu – Senior Real Estate Advisor.', '{k}의 분양·매매 물건을 Ngô Hiếu(선임 부동산 컨설턴트)와 함께 확인하세요.', '与高级房产顾问 Ngô Hiếu 一起查看 {k} 在售房源。', 'シニア不動産アドバイザー Ngô Hiếu と {k} の販売物件をご覧ください。'],
    fbmo: ['Mở trên Facebook', 'Open on Facebook', 'Facebook에서 열기', '在 Facebook 打开', 'Facebook で開く'],
    // ===== trang chọn khu =====
    hub_at_h1: ['Ẩm thực cùng Ngô Hiếu', 'Food guide by Ngô Hiếu', 'Ngô Hiếu 맛집 가이드', 'Ngô Hiếu 美食指南', 'Ngô Hiếu グルメガイド'],
    hub_at_tag: ['', 'Local food in Hanoi’s new urban areas', '하노이 신도시 맛집', '河内新城区美食', 'ハノイ新都市のグルメ'],
    hub_at_h2: ['', 'What to eat, and where?', '오늘 뭐 먹지? 어느 지역?', '今天吃什么？在哪个区？', '今日は何を、どこで食べる？'],
    hub_at_p: ['', 'Pick an area to see restaurants and cafés: filter by dish or time of day, view the map and get directions.', '지역을 고르면 식당·카페를 볼 수 있습니다. 메뉴·시간대로 필터링하고 지도와 길찾기를 이용하세요.', '选择区域查看餐厅和咖啡馆：可按菜品、时段筛选，查看地图并导航。', 'エリアを選ぶとレストラン・カフェが見られます。料理や時間帯で絞り込み、地図と道案内も使えます。'],
    hub_at_meo: ['', '<b>Tip:</b> on each area page, tap the 🧑‍🍳 mascot in the corner and Hiếu will suggest a place that is open now.', '<b>팁:</b> 각 지역 페이지에서 화면 구석의 🧑‍🍳를 누르면 지금 영업 중인 가게를 추천해 드립니다.', '<b>小贴士：</b>在各区域页面点击角落的 🧑‍🍳，Hiếu 会随机推荐一家正在营业的店。', '<b>ヒント：</b>各エリアのページで隅の 🧑‍🍳 をタップすると、営業中のお店をおすすめします。'],
    hub_at_cta1h: ['', '🍜 Own a restaurant?', '🍜 가게 사장님이신가요?', '🍜 您是店主吗？', '🍜 お店のオーナーですか？'],
    hub_at_cta1p: ['', 'List your place, menu and photos on the food map for free.', '가게·메뉴·사진을 맛집 지도에 무료로 등록하세요.', '免费将店铺、菜单和照片登上美食地图。', 'お店・メニュー・写真をグルメマップに無料で掲載できます。'],
    hub_at_cta1b: ['', 'Register for free', '무료 등록', '免费登记', '無料で登録'],
    hub_at_cta2h: ['', 'Looking for a home near good food?', '맛집 가까운 집을 찾으시나요?', '想找美食附近的房子？', 'グルメの近くで住まい探し？'],
    hub_at_cta2p: ['', 'Ngô Hiếu – Senior Real Estate Advisor: homes for sale updated daily.', 'Ngô Hiếu – 선임 부동산 컨설턴트: 매물 정보를 매일 업데이트합니다.', 'Ngô Hiếu – 高级房产顾问：在售房源每日更新。', 'Ngô Hiếu – シニア不動産アドバイザー：販売物件を毎日更新。'],
    hub_at_cta2b: ['', 'View projects', '프로젝트 보기', '查看项目', '物件を見る'],
    diadiem: ['địa điểm', 'places', '곳', '个地点', '件'],
    xemquan: ['Xem quán →', 'See places →', '보기 →', '查看 →', '見る →'],
    // ===== tiện ích =====
    ti_h1: ['Tiện ích {k}', '{k} services', '{k} 생활 편의시설', '{k} 生活服务', '{k} 生活サービス'],
    ti_tag: ['Tiện ích cùng Ngô Hiếu – Có “hiếu” với nhà', 'Local services guide by Ngô Hiếu', 'Ngô Hiếu의 생활 편의 안내', 'Ngô Hiếu 生活服务指南', 'Ngô Hiếu の生活サービスガイド'],
    ti_intro: ['', 'Laundry, car wash, supermarkets, pharmacies, spas, banks… around {k}. Tap 📍 Directions to get there, 🔗 Share link to send it. Names and addresses stay in Vietnamese so drivers can find them.', '{k} 주변의 세탁소, 세차, 마트, 약국, 스파, 은행 등. 📍 길찾기로 찾아가고 🔗 링크 공유로 보내세요. 가게 이름과 주소는 기사님이 찾기 쉽도록 베트남어로 표시합니다.', '{k} 周边的洗衣、洗车、超市、药店、水疗、银行等。点 📍 导航前往，点 🔗 分享链接发送。店名和地址保留越南语，方便司机找到。', '{k} 周辺のクリーニング、洗車、スーパー、薬局、スパ、銀行など。📍 道案内で行き方を、🔗 リンク共有で送信できます。店名と住所は、ドライバーが探しやすいようベトナム語のまま表示します。'],
    ti_dk_b: ['', 'Own a shop or service here?', '이 지역에서 가게나 서비스를 운영하시나요?', '您在本区经营店铺或服务吗？', 'このエリアでお店やサービスを営んでいますか？'],
    ti_dk_s: ['', 'Register for free: add hours, photos and prices so residents can find you →', '무료 등록: 영업시간·사진·가격을 올려 주민들이 찾을 수 있게 하세요 →', '免费登记：添加营业时间、照片和价格，让居民找到您 →', '無料登録：営業時間・写真・料金を載せて住民に見つけてもらいましょう →'],
    ti_tim: ['Tìm dịch vụ: giặt là, rửa xe, nhà thuốc…', 'Search: laundry, car wash, pharmacy…', '검색: 세탁, 세차, 약국…', '搜索：洗衣、洗车、药店…', '検索：クリーニング、洗車、薬局…'],
    ti_khong: ['Chưa có địa điểm phù hợp. Anh chị thử bỏ bớt bộ lọc nhé.', 'No matching places. Try removing a filter.', '조건에 맞는 곳이 없습니다. 필터를 줄여 보세요.', '没有符合条件的地点，试试减少筛选条件。', '該当する場所がありません。絞り込みを減らしてみてください。'],
    ti_dichvu: ['Dịch vụ', 'Services', '서비스', '服务', 'サービス'],
    ti_xembd: ['Xem trên bản đồ', 'View on map', '지도에서 보기', '在地图上查看', '地図で見る'],
    ti_guilink: ['Gửi link', 'Share link', '링크 공유', '分享链接', 'リンクを共有'],
    ti_dangxep: ['Đang xếp gần bạn nhất', 'Sorted by distance', '가까운 순 정렬됨', '已按距离排序', '近い順に表示中'],
    ti_timquanh: ['Tìm quanh đây', 'Near me', '내 주변', '附近', '近くを探す'],
    ti_247: ['Mở 24/7', 'Open 24/7', '24시간 영업', '24小时营业', '24時間営業'],
    ti_dachep: ['✅ Đã sao chép link – dán vào Zalo, Messenger để gửi', '✅ Link copied – paste it into a chat to share', '✅ 링크가 복사되었습니다. 메신저에 붙여넣어 공유하세요', '✅ 链接已复制，可粘贴到聊天软件分享', '✅ リンクをコピーしました。メッセージアプリに貼り付けて共有できます'],
    ti_kohotro: ['Máy không hỗ trợ định vị', 'Location is not supported', '위치 기능을 지원하지 않습니다', '设备不支持定位', '位置情報に対応していません'],
    ti_batvitri: ['Anh chị bật quyền vị trí để xếp địa điểm gần nhất nhé', 'Please allow location access to sort by distance', '가까운 순 정렬을 위해 위치 권한을 허용해 주세요', '请允许定位以按距离排序', '近い順に並べるには位置情報を許可してください'],
    ti_note: ['', '<b>Note:</b> compiled from public sources, updated 12/2026. Hours may change — please call ahead. Shops wanting to correct their info or be listed: <a href="/tien-ich/dang-ky/?khu={khu}">register here</a> or ' + ZL + '.', '<b>안내:</b> 공개 자료를 바탕으로 정리했으며 2026년 12월에 업데이트했습니다. 영업시간은 바뀔 수 있으니 방문 전 전화로 확인하세요. 정보 수정이나 등록을 원하는 가게는 <a href="/tien-ich/dang-ky/?khu={khu}">여기서 등록</a>하거나 ' + ZL + '로 연락 주세요.', '<b>说明：</b>信息整理自公开来源，更新于 2026 年 12 月。营业时间可能变动，建议先致电。店家如需更正信息或新增地点：<a href="/tien-ich/dang-ky/?khu={khu}">在此登记</a>或 ' + ZL + '。', '<b>ご注意：</b>公開情報をもとに作成し、2026年12月に更新しました。営業時間は変わることがあるため事前にお電話ください。情報の修正・掲載希望は<a href="/tien-ich/dang-ky/?khu={khu}">こちらから登録</a>、または ' + ZL + ' まで。'],
    ti_cta_h: ['', 'Enjoy easy living in {k}?', '{k}에서 편리하게 살고 싶으신가요?', '想在 {k} 享受便利生活？', '{k} で便利に暮らしませんか？'],
    hub_ti_h1: ['Tiện ích khu đô thị', 'Local services', '신도시 생활 편의', '新城区生活服务', '新都市の生活サービス'],
    hub_ti_tag: ['', 'Everything you need near home', '집 근처 필요한 모든 것', '家门口的生活所需', '暮らしに必要なものがすぐそばに'],
    hub_ti_h2: ['', 'What do you need nearby?', '집 근처에 무엇이 필요하세요?', '家附近需要什么？', '近くで何が必要ですか？'],
    hub_ti_p: ['', 'Pick an area, then a service: Ecopark, Vinhomes Ocean Park 1, 2, 3, Vinhomes Riverside – The Harmony, Times City, Royal City, Cổ Loa, Smart City, Green Bay, West Point, Gardenia, Skylake, Golden River, Central Park, Imperia Hải Phòng, Marina, Dragon Bay. With opening hours, phone numbers, directions and shareable links.', '지역과 서비스를 고르세요: Ecopark, Vinhomes Ocean Park 1·2·3, Vinhomes Riverside – The Harmony, Times City, Royal City, Cổ Loa, Smart City, Green Bay, West Point, Gardenia, Skylake, Golden River, Central Park, Imperia Hải Phòng, Marina, Dragon Bay. 영업시간, 전화번호, 길찾기, 링크 공유를 제공합니다.', '先选区域再选服务：Ecopark、Vinhomes Ocean Park 1/2/3、Vinhomes Riverside – The Harmony、Times City、Royal City、Cổ Loa、Smart City、Green Bay、West Point、Gardenia、Skylake、Golden River、Central Park、Imperia Hải Phòng、Marina、Dragon Bay。提供营业时间、电话、导航和分享链接。', 'エリアとサービスを選んでください：Ecopark、Vinhomes Ocean Park 1・2・3、Vinhomes Riverside – The Harmony、Times City、Royal City、Cổ Loa、Smart City、Green Bay、West Point、Gardenia、Skylake、Golden River、Central Park、Imperia Hải Phòng、Marina、Dragon Bay。営業時間・電話番号・道案内・リンク共有付き。'],
    hub_ti_ctah: ['', '🏪 Own a shop or service?', '🏪 가게나 서비스를 운영하시나요?', '🏪 您是商家吗？', '🏪 お店やサービスを営んでいますか？'],
    hub_ti_ctap: ['', 'Register for free so residents can find you: opening hours, photos, prices and directions.', '무료로 등록하고 주민들이 찾을 수 있게 하세요: 영업시간, 사진, 가격, 길찾기.', '免费登记，让居民找到您：营业时间、照片、价格和导航。', '無料登録で住民に見つけてもらいましょう：営業時間・写真・料金・道案内。'],
    hub_ti_ctab: ['', 'Register for free', '무료 등록', '免费登记', '無料で登録'],
    quanan: ['quán ăn, cà phê', 'restaurants & cafés', '곳의 식당·카페', '家餐厅和咖啡馆', '件の飲食店・カフェ'],
    dangcapnhat: ['Đang cập nhật', 'Coming soon', '준비 중', '更新中', '準備中'],
    ngonngu: ['Ngôn ngữ', 'Language', '언어', '语言', '言語']
  };
  const THU = [['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ['일', '월', '화', '수', '목', '금', '토'], ['周日', '周一', '周二', '周三', '周四', '周五', '周六'], ['日', '月', '火', '水', '木', '金', '土']];

  // Tên nhóm món: [ko, zh, ja]
  const AT_LOAI = {
    com: ['밥 요리', '米饭', 'ご飯もの'], pho: ['쌀국수(퍼)', '河粉 (Phở)', 'フォー'], bun: ['분(쌀국수면)', '米线 (Bún)', 'ブン（米麺）'], mien: ['당면', '粉丝', '春雨'],
    lau: ['훠궈·전골', '火锅', '鍋料理'], 'hu-tieu': ['후띠우', '粿条', 'フーティウ'], 'banh-canh': ['반깐(굵은 쌀국수)', '粗米面 (Bánh canh)', 'バインカイン'], mi: ['면 요리', '面条', '麺'],
    kho: ['조림', '红烧·炖菜', '煮込み'], xoi: ['찹쌀밥(쏘이)', '糯米饭', 'おこわ'], 'banh-mi': ['반미', '越南面包 (Bánh mì)', 'バインミー'], chao: ['죽', '粥', 'お粥'],
    nuong: ['구이·바비큐', '烧烤', '焼き物・BBQ'], sup: ['수프', '汤羹', 'スープ'], banh: ['케이크·베이커리', '糕点', 'ケーキ・菓子'], goi: ['샐러드(고이)', '凉拌', 'サラダ'],
    cha: ['짜·넴', '肉饼·春卷', 'チャー・ネム'], 'an-vat': ['간식', '小吃', '軽食'], nhau: ['술집·안주', '啤酒小馆', '居酒屋'], 'trang-mieng': ['디저트', '甜品', 'デザート'],
    ga: ['닭', '鸡肉', '鶏肉'], oc: ['고둥·달팽이', '螺', '巻貝'], 'hai-san': ['해산물', '海鲜', 'シーフード'], pizza: ['피자', '披萨', 'ピザ'],
    'ca-phe': ['커피', '咖啡', 'コーヒー'], 'tra-sua': ['밀크티', '奶茶', 'ミルクティー'], chay: ['채식', '素食', 'ベジタリアン'], 'nha-hang': ['레스토랑', '餐厅', 'レストラン'],
    'tien-loi': ['편의점', '便利店', 'コンビニ'], bo: ['소고기', '牛肉', '牛肉'], trau: ['물소고기', '水牛肉', '水牛肉'], lon: ['돼지고기', '猪肉', '豚肉'],
    luon: ['장어', '鳝鱼', 'ウナギ'], cua: ['게', '蟹', 'カニ'], ech: ['개구리', '田鸡', 'カエル'], chim: ['새고기', '禽鸟', '小鳥料理'],
    tom: ['새우', '虾', 'エビ'], ngan: ['머스코비오리', '番鸭', 'バリケン'], vit: ['오리', '鸭', '鴨'], meo: ['고양이 고기', '猫肉', '猫肉'],
    cho: ['개고기', '狗肉', '犬肉'], de: ['염소', '山羊肉', 'ヤギ'], ca: ['생선', '鱼', '魚'], chuot: ['들쥐', '田鼠', '野ネズミ'],
    'sinh-to': ['스무디·주스', '奶昔·果汁', 'スムージー・ジュース'], 'tra-tc': ['과일차·허브차', '水果茶·花草茶', 'フルーツティー・ハーブティー'], matcha: ['말차', '抹茶', '抹茶'],
    'do-uong-khac': ['기타 음료', '其他饮品', 'その他ドリンク'], 'dac-san': ['특산품·식료품', '特产·食品', '名産・食料品'], khu: ['먹자골목', '美食街', 'グルメ街']
  };
  // Tên nhóm tiện ích: [en, ko, zh, ja]
  const TI_LOAI = {
    giat: ['Laundry', '세탁소', '洗衣店', 'クリーニング・ランドリー'],
    xe: ['Car wash & repair', '세차·자동차 수리', '洗车·修车', '洗車・車修理'],
    'sieu-thi': ['Supermarkets & convenience stores', '마트·편의점', '超市·便利店', 'スーパー・コンビニ'],
    hoa: ['Flowers & gifts', '꽃·선물', '鲜花·礼品', '花・ギフト'],
    showroom: ['Car, EV & furniture showrooms', '자동차·전기차·가구 쇼룸', '汽车·电动车·家具展厅', '車・EV・家具ショールーム'],
    'y-te': ['Pharmacies & clinics', '약국·병원', '药店·诊所', '薬局・クリニック'],
    'lam-dep': ['Hair, spa & nails', '미용실·스파·네일', '理发·水疗·美甲', '美容室・スパ・ネイル'],
    'the-thao': ['Gyms & pools', '헬스장·수영장', '健身房·游泳池', 'ジム・プール'],
    'ngan-hang': ['Banks & ATMs', '은행·ATM', '银行·ATM', '銀行・ATM'],
    'thu-cung': ['Pets', '반려동물', '宠物', 'ペット'],
    'sua-chua': ['Electrical, plumbing & AC repair', '전기·수도·에어컨 수리', '水电·空调维修', '電気・水道・エアコン修理'],
    'vat-tu': ['Electrical & plumbing supplies', '전기·수도 자재', '水电材料', '電気・水道資材'],
    vlxd: ['Building materials', '건축자재', '建材', '建築資材'],
    'khach-san': ['Hotels & homestays', '호텔·홈스테이', '酒店·民宿', 'ホテル・民泊'],
    'mua-sam': ['Shopping', '쇼핑', '购物', 'ショッピング'],
    'truong-hoc': ['Kindergartens & education', '유치원·교육', '幼儿园·教育', '幼稚園・教育'],
    'xay-dung': ['Design & construction', '설계·시공', '设计·施工', '設計・施工']
  };
  // Hàng bộ lọc (theo tên tiếng Anh): [ko, zh, ja]
  const HANG = { 'By dish': ['요리별', '按菜品', '料理別'], 'By style': ['형태별', '按类型', 'スタイル別'], 'By ingredient': ['재료별', '按食材', '食材別'], 'Drinks': ['음료', '饮品', 'ドリンク'] };
  // Nền ẩm thực các nước: [ko, zh, ja]
  const AM = { viet: ['베트남 요리', '越南菜', 'ベトナム料理'], nhat: ['일식', '日本料理', '和食'], han: ['한식', '韩国料理', '韓国料理'], thai: ['태국 요리', '泰国菜', 'タイ料理'],
    trung: ['중국·대만 요리', '中国·台湾菜', '中華・台湾料理'], an: ['인도 요리', '印度菜', 'インド料理'], y: ['이탈리아 요리', '意大利菜', 'イタリア料理'], au: ['양식', '西餐', '洋食'] };
  // Từ khách gõ bằng tiếng Hàn/Trung/Nhật -> từ mà bộ tìm kiếm hiểu
  const TU = [
    ['咖啡厅', 'cafe'], ['咖啡', 'cafe'], ['커피', 'cafe'], ['카페', 'cafe'], ['コーヒー', 'cafe'], ['カフェ', 'cafe'], ['喫茶', 'cafe'],
    ['珍珠奶茶', 'tra sua'], ['奶茶', 'tra sua'], ['밀크티', 'tra sua'], ['버블티', 'tra sua'], ['タピオカ', 'tra sua'], ['ミルクティー', 'tra sua'], ['抹茶', 'matcha'], ['말차', 'matcha'],
    ['火锅', 'lau'], ['훠궈', 'lau'], ['전골', 'lau'], ['鍋', 'lau'], ['しゃぶしゃぶ', 'lau'],
    ['烧烤', 'bbq'], ['烤肉', 'bbq'], ['바베큐', 'bbq'], ['고기집', 'bbq'], ['삼겹살', 'bbq'], ['焼肉', 'bbq'], ['バーベキュー', 'bbq'],
    ['河粉', 'pho'], ['쌀국수', 'pho'], ['フォー', 'pho'], ['米线', 'bun'], ['분짜', 'bun cha'], ['ブンチャー', 'bun cha'], ['粉丝', 'mien'], ['당면', 'mien'], ['春雨', 'mien'],
    ['米饭', 'com'], ['盖饭', 'com'], ['饭', 'com'], ['밥', 'com'], ['ご飯', 'com'], ['定食', 'com'], ['面条', 'mi'], ['麺', 'mi'],
    ['啤酒', 'beer'], ['맥주', 'beer'], ['술집', 'nhau'], ['ビール', 'beer'], ['居酒屋', 'nhau'],
    ['海鲜', 'hai san'], ['해산물', 'hai san'], ['シーフード', 'hai san'], ['海鮮', 'hai san'], ['虾', 'tom'], ['새우', 'tom'], ['エビ', 'tom'], ['蟹', 'cua'], ['カニ', 'cua'],
    ['日本料理', 'japanese'], ['日料', 'japanese'], ['일식', 'japanese'], ['일본', 'japanese'], ['和食', 'japanese'], ['日本', 'japanese'],
    ['寿司', 'sushi'], ['스시', 'sushi'], ['초밥', 'sushi'], ['すし', 'sushi'], ['拉面', 'ramen'], ['라멘', 'ramen'], ['ラーメン', 'ramen'],
    ['韩国料理', 'korean'], ['韩餐', 'korean'], ['韩国', 'korean'], ['한식', 'korean'], ['한국', 'korean'], ['韓国料理', 'korean'], ['韓国', 'korean'], ['떡볶이', 'tteokbokki'], ['김치', 'kimchi'],
    ['泰国菜', 'thai'], ['泰国', 'thai'], ['태국', 'thai'], ['タイ料理', 'thai'], ['中餐', 'trung hoa'], ['中国菜', 'trung hoa'], ['중식', 'trung hoa'], ['中華', 'trung hoa'],
    ['披萨', 'pizza'], ['피자', 'pizza'], ['ピザ', 'pizza'], ['牛排', 'steak'], ['스테이크', 'steak'], ['ステーキ', 'steak'], ['汉堡', 'burger'], ['버거', 'burger'], ['햄버거', 'burger'], ['ハンバーガー', 'burger'],
    ['西餐', 'western'], ['양식', 'western'], ['洋食', 'western'], ['素食', 'vegetarian'], ['채식', 'vegetarian'], ['ベジタリアン', 'vegetarian'],
    ['越南面包', 'banh mi'], ['반미', 'banh mi'], ['バインミー', 'banh mi'], ['糯米饭', 'xoi'],
    ['鸡', 'chicken'], ['치킨', 'chicken'], ['닭', 'chicken'], ['チキン', 'chicken'], ['鶏', 'chicken'], ['牛肉', 'beef'], ['소고기', 'beef'], ['鸭', 'duck'], ['오리', 'duck'], ['鴨', 'duck'],
    ['小吃', 'snack'], ['간식', 'snack'], ['おやつ', 'snack'], ['冰淇淋', 'ice cream'], ['아이스크림', 'ice cream'], ['アイス', 'ice cream'],
    ['早餐', 'breakfast'], ['아침', 'breakfast'], ['朝食', 'breakfast'], ['朝ごはん', 'breakfast'], ['午餐', 'lunch'], ['점심', 'lunch'], ['ランチ', 'lunch'],
    ['晚餐', 'dinner'], ['晚饭', 'dinner'], ['저녁', 'dinner'], ['夕食', 'dinner'], ['ディナー', 'dinner'], ['夜宵', 'late night'], ['야식', 'late night'], ['深夜', 'late night'],
    ['营业中', 'open now'], ['영업중', 'open now'], ['영업 중', 'open now'], ['営業中', 'open now'],
    ['便宜', 'cheap'], ['저렴', 'cheap'], ['安い', 'cheap'], ['高档', 'luxury'], ['고급', 'luxury'], ['高級', 'luxury'],
    ['儿童', 'kids'], ['아이', 'kids'], ['어린이', 'kids'], ['子供', 'kids'], ['户外', 'outdoor'], ['야외', 'outdoor'], ['屋外', 'outdoor'], ['テラス', 'outdoor'],
    ['外卖', 'delivery'], ['배달', 'delivery'], ['デリバリー', 'delivery'], ['停车', 'parking'], ['주차', 'parking'], ['駐車', 'parking'],
    ['餐厅', 'restaurant'], ['식당', 'restaurant'], ['レストラン', 'restaurant'], ['美食街', 'food street'], ['먹자골목', 'food street']
  ];
  // Câu gợi ý tìm: [chữ hiện, câu tìm]
  const GOI_Y = {
    vi: ['☕ cafe ngoài trời', '🌅 ăn sáng rẻ', '🍲 lẩu tối nay', '🍻 nhậu đang mở', '🍣 món Nhật', '👨‍👩‍👧 đi cùng trẻ em'],
    en: ['☕ outdoor cafe', '🌅 cheap breakfast', '🍲 hotpot dinner', '🍻 beer open now', '🍣 japanese', '👨‍👩‍👧 with kids'],
    ko: ['☕ 야외 카페', '🌅 저렴한 아침', '🍲 저녁 훠궈', '🍻 영업 중 맥주', '🍣 일식', '🍗 한국 치킨'],
    zh: ['☕ 户外咖啡', '🌅 便宜早餐', '🍲 晚上火锅', '🍻 营业中 啤酒', '🍣 日本料理', '🥘 中餐'],
    ja: ['☕ 屋外カフェ', '🌅 安い朝食', '🍲 夕食 鍋', '🍻 営業中 ビール', '🍣 和食', '🍜 ラーメン']
  };

  function T(k, v) {
    const r = D[k]; let s = r ? (r[I[lang]] || r[1] || r[0]) : k;
    if (v) s = s.replace(/\{(\w+)\}/g, (m, n) => v[n] != null ? v[n] : m);
    return s;
  }
  // tên nhóm món của trang ẩm thực (đối tượng có vi, en)
  const tenLoai = (k, o) => lang === 'vi' ? o.vi : lang === 'en' ? (o.en || o.vi) : ((AT_LOAI[k] || [])[I[lang] - 2] || o.en || o.vi);
  const tenTI = (k, o) => lang === 'vi' ? o.vi : ((TI_LOAI[k] || [])[I[lang] - 1] || o.vi);
  const tenHang = h => lang === 'vi' ? h.vi : lang === 'en' ? h.en : ((HANG[h.en] || [])[I[lang] - 2] || h.en);
  const tenAm = a => lang === 'vi' ? a.vi : lang === 'en' ? a.en : ((AM[a.id] || [])[I[lang] - 2] || a.en);
  const thu = d => THU[I[lang]][d];
  // đổi chữ Hàn/Trung/Nhật trong câu tìm sang từ khóa mà bộ tìm hiểu
  const TU_S = TU.slice().sort((a, b) => b[0].length - a[0].length);
  function dichTu(raw) {
    let s = String(raw || '');
    if (!/[぀-ヿ㐀-鿿가-힯]/.test(s)) return s;
    TU_S.forEach(([a, b]) => { if (s.includes(a)) s = s.split(a).join(' ' + b + ' '); });
    return s.replace(/\s+/g, ' ').trim();
  }

  // Dịch nội dung quán / tiện ích (mô tả, món, ghi chú, giá) theo bảng NN_ND
  const NDL = {};
  function nd(str) {
    if (lang === 'vi' || !str) return str;
    const B = window.NN_ND || {}, i = I[lang] - 1;
    if (!Object.keys(NDL).length) Object.keys(B).forEach(k => { NDL[k.toLowerCase()] = B[k]; });
    const s = String(str), r = B[s] || NDL[s.toLowerCase()];
    if (r) return r[i] || r[0] || s;
    // ghép từng đoạn ngăn bởi dấu phẩy / chấm phẩy / chấm giữa
    const ds = s.split(/(\s*[,;·]\s*)/); let ok = true;
    const out = ds.map((g, j) => { if (j % 2) return g; const t = g.trim(); if (!t) return g; const q = B[t] || NDL[t.toLowerCase()]; if (q) return q[i] || q[0]; if (!/[a-zA-ZÀ-ỹ]/.test(t) || /^[\d.,\s–\-~kđ\/()]+$/.test(t)) return g; ok = false; return g; }).join('');
    return ok ? out : s;
  }
  // Dịch phần chữ cố định của trang; quay về tiếng Việt thì trả lại nguyên bản
  const GOC = new WeakMap();
  function tinh(el, html) {
    if (!el) return;
    if (!GOC.has(el)) GOC.set(el, el.innerHTML);
    el.innerHTML = lang === 'vi' || !html ? GOC.get(el) : html;
  }
  function tinhAttr(el, attr, val) {
    if (!el) return; const k = 'nn_' + attr;
    if (el.dataset[k] == null) el.dataset[k] = el.getAttribute(attr) || '';
    el.setAttribute(attr, lang === 'vi' || !val ? el.dataset[k] : val);
  }
  // Thanh điều hướng dưới cùng: giữ icon, đổi chữ
  function navDuoi() {
    const map = { '/': 'nav_home', '/am-thuc/': 'nav_at', '/tien-ich/': 'nav_ti', '/du-an/': 'nav_da' };
    document.querySelectorAll('nav.bn a').forEach(a => { const k = map[a.getAttribute('href')]; if (!k) return; const sp = a.querySelector('span'); tinh(a, (sp ? sp.outerHTML : '') + T(k)); });
    document.querySelectorAll('.hd nav a').forEach(a => {
      const h = a.getAttribute('href') || '', t = a.textContent.trim();
      const k = h === '/' ? 'nav_home' : /^\/am-thuc\/$/.test(h) && /khu/i.test(t) ? 'nav_khu' : /^\/tien-ich\/$/.test(h) && /khu/i.test(t) ? 'nav_khu' : /^\/am-thuc\//.test(h) ? 'nav_at' : /^\/tien-ich\//.test(h) ? 'nav_ti' : /^\/du-an\//.test(h) ? 'nav_da' : /gui-ban/.test(h) ? 'nav_gui' : '';
      if (k && !a.dataset.nnk) a.dataset.nnk = k;
      if (a.dataset.nnk) tinh(a, T(a.dataset.nnk));
    });
  }

  const CB = [];
  function on(f) { CB.push(f); }
  function set(l) {
    if (I[l] == null) return; lang = l;
    try { sessionStorage.setItem('nn_lang', l); } catch (e) {}
    ganLang(); navDuoi(); veNut();
    CB.forEach(f => { try { f(l); } catch (e) { console.error(e); } });
  }
  function ganLang() { document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : lang; }

  // Thanh chọn ngôn ngữ: English · 中文 · 한국어 · 日本語 (đang ở tiếng nước ngoài thì có thêm nút Tiếng Việt)
  const SAO = 'points="5,1.6 6.1,4.9 9.6,4.9 6.8,7 7.8,10.3 5,8.3 2.2,10.3 3.2,7 0.4,4.9 3.9,4.9"';
  const CO = {
    vi: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#da251d"/><polygon fill="#ff0" transform="translate(10,4.2)" ' + SAO + '/></svg>',
    zh: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#de2910"/><polygon fill="#ffde00" transform="translate(1.5,1.5)" ' + SAO + '/><circle cx="12" cy="2.6" r=".9" fill="#ffde00"/><circle cx="14" cy="5" r=".9" fill="#ffde00"/><circle cx="14" cy="8" r=".9" fill="#ffde00"/><circle cx="12" cy="10.3" r=".9" fill="#ffde00"/></svg>',
    ko: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5" fill="#0047a0"/><path d="M10,10a5,5 0 0 1 10,0a2.5,2.5 0 0 1-5,0a2.5,2.5 0 0 0-5,0z" fill="#cd2e3a"/><g stroke="#000" stroke-width="1.1"><path d="M4,4.5l3-2.6M5,5.7l3-2.6M6,6.9l3-2.6"/><path d="M21,15.7l3-2.6M22,16.9l3-2.6M23,18.1l3-2.6"/><path d="M4,15.5l3,2.6M5,14.3l3,2.6M6,13.1l3,2.6"/><path d="M21,4.3l3,2.6M22,3.1l3,2.6M23,1.9l3,2.6"/></g></svg>',
    en: '<svg viewBox="0 0 60 30" preserveAspectRatio="none"><clipPath id="nnUkS"><path d="M0,0v30h60v-30z"/></clipPath><clipPath id="nnUkT"><path d="M30,15h30v15zv15h-30zh-30v-15zv-15h30z"/></clipPath><g clip-path="url(#nnUkS)"><path d="M0,0v30h60v-30z" fill="#012169"/><path d="M0,0L60,30M60,0L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0L60,30M60,0L0,30" clip-path="url(#nnUkT)" stroke="#C8102E" stroke-width="4"/><path d="M30,0v30M0,15h60" stroke="#fff" stroke-width="10"/><path d="M30,0v30M0,15h60" stroke="#C8102E" stroke-width="6"/></g></svg>',
    ja: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/></svg>'
  };
  const NUT = [['en', CO.en, 'English'], ['zh', CO.zh, '中文'], ['ko', CO.ko, '한국어'], ['ja', CO.ja, '日本語']];
  function css() {
    if (document.getElementById('nnCss')) return;
    const s = document.createElement('style'); s.id = 'nnCss';
    s.textContent = '#btnLang{display:none!important}.nn-bar{background:#f3f8f4;border-bottom:1px solid #e3ece6}.nn-bar .wrap{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;padding-top:6px;padding-bottom:6px}' +
      '.nn-bar button{display:inline-flex;align-items:center;gap:6px;border:1.5px solid #cfe0d5;background:#fff;color:#1d2a22;border-radius:999px;padding:5px 12px;font:700 13.5px/1.2 inherit;font-family:inherit;cursor:pointer;white-space:nowrap}' +
      '.nn-bar button:hover{border-color:#2b7a4b}.nn-bar button.on{background:#2b7a4b;border-color:#2b7a4b;color:#fff}.nn-bar svg{width:20px;height:14px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.12);flex:none}' +
      '.hd nav .nn-hd{display:inline-flex;gap:5px;margin-left:10px;align-items:center}.hd nav .nn-hd button{display:inline-flex;align-items:center;gap:6px;border:1.5px solid rgba(255,255,255,.55);background:rgba(255,255,255,.12);color:#fff;border-radius:999px;padding:6px 11px;font-size:13.5px;font-weight:700;white-space:nowrap}.hd nav .nn-hd button:hover{background:rgba(255,255,255,.25)}.hd nav .nn-hd button.on{background:#fff;color:#2b7a4b;border-color:#fff}.hd nav .nn-hd svg{width:20px;height:14px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.15);flex:none}' +
      '.hd .wrap>div{min-width:0}.hd nav{flex-shrink:0}.hd nav a,.hd nav button{white-space:nowrap}.hd nav .nn-hd button{flex:none}.hd nav .nn-hd .nn-dai{display:none}.hd nav .nn-hd .nn-ngan{display:inline}' +
      '@media(min-width:1001px){.hd small{font-size:11px!important;letter-spacing:-.1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.hd nav{gap:2px}.hd nav a{padding:8px 9px}}' +
      '@media(min-width:1001px) and (max-width:1300px){.hd nav{gap:2px}.hd nav a{padding:8px 7px}.hd nav .dn-t{display:none}.hd h1{font-size:21px!important}}' +
      '.nn-bar.nn-luon .wrap{justify-content:center;max-width:960px;margin:0 auto}@media(min-width:1001px){.nn-bar:not(.nn-luon){display:none}}@media(max-width:1000px){.hd nav .nn-hd{display:none}}' +
      '.nn-ngan{display:none}@media(max-width:600px){.nn-bar .wrap{justify-content:center;gap:4px;flex-wrap:nowrap}.nn-bar button{padding:5px 8px;font-size:12.5px;gap:4px}.nn-dai{display:none}.nn-ngan{display:inline}}';
    document.head.appendChild(s);
  }
  function veNut() {
    const bar = document.getElementById('nnBar'); if (!bar) return;
    const ds = (lang === 'vi' ? [] : [['vi', CO.vi, '<span class="nn-dai">Tiếng Việt</span><span class="nn-ngan">VI</span>']]).concat(NUT);
    const html = ds.map(([k, f, t]) => '<button type="button" data-nn="' + k + '" class="' + (k === lang ? 'on' : '') + '" aria-pressed="' + (k === lang) + '" lang="' + k + '">' + f + t + '</button>').join('');
    bar.querySelector('.wrap').innerHTML = html;
    const hdn = document.getElementById('nnHd'); if (hdn) hdn.innerHTML = html;
  }
  function nut() {
    css();
    if (document.getElementById('nnBar')) return veNut();
    const hd = document.querySelector('header.hd') || document.querySelector('body > header'); if (!hd) return;
    const bar = document.createElement('div'); bar.className = 'nn-bar'; bar.id = 'nnBar'; bar.setAttribute('aria-label', 'Language');
    bar.innerHTML = '<div class="wrap"></div>';
    hd.after(bar);
    const nav = hd.classList.contains('hd') ? hd.querySelector('nav') : null; if (!nav) bar.classList.add('nn-luon'); if (nav) { const h = document.createElement('span'); h.className = 'nn-hd'; h.id = 'nnHd'; nav.appendChild(h); h.addEventListener('click', e => { const x = e.target.closest('[data-nn]'); if (!x) return; e.stopPropagation(); const k = x.dataset.nn; set(k === lang ? 'vi' : k); }); }
    bar.addEventListener('click', e => { const x = e.target.closest('[data-nn]'); if (!x) return; e.stopPropagation(); const k = x.dataset.nn; set(k === lang ? 'vi' : k); });
    veNut();
  }
  function khoiDong() { ganLang(); nut(); navDuoi(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', khoiDong); else khoiDong();

  return { get lang() { return lang; }, LANGS, T, set, on, tinh, tinhAttr, tenLoai, tenTI, tenTIall: k => (TI_LOAI[k] || []).join(' '), tenHang, tenAm, thu, dichTu, goiY: () => GOI_Y[lang], nut, navDuoi, nd };
})();
