// Khung mời đăng ký / đăng nhập choduan.com (anh Hiếu yêu cầu 30/12/2026): xem 5 phút thì mời đăng ký hoặc đăng nhập.
// - 31/12/2026 (anh Hiếu): khung LUÔN đóng được (nút ×, phím Esc, nút "Để sau"), không đăng ký vẫn dùng web bình thường. Đóng rồi thì 7 ngày sau mới tự mời lại (nh_dong_khung).
// - Nạp từ assets/chong-copy.js nên có ở mọi trang công khai. Trang trong BO không hiện (form gửi tin, trang nội bộ, chính sách).
// - 5 phút = thời gian THẬT SỰ mở trang (tab đang hiện), cộng dồn mọi trang trên máy đó (localStorage nh_xem_giay).
// - Tài khoản dùng chung toàn web: số điện thoại + mật khẩu (Firebase Auth, email giả <số>@u.ngohieu.com).
// - Hồ sơ ghi ở Firestore users/{uid} (luật trong firestore.rules). Ghi chưa được thì giữ trên máy khách, lần sau vào tự gửi lại.
// - KHÔNG khoá trang, kể cả khi Firebase lỗi mạng. Máy tìm kiếm không bị ảnh hưởng: nội dung vẫn nằm đủ trong HTML.
(() => {
  const PHUT = 5, NHIP = 5, NGHI = 7, ZALO = 'https://zalo.me/0914669669', CS = '/chinh-sach-bao-mat/';
  const BO = /^\/(crm|van-phong-ao|quan-tri|chinh-sach-bao-mat|gui-ban-cho-thue|am-thuc\/dang-ky-quan|tien-ich\/dang-ky)(\/|$)/;
  if (window.__cuaDK || window.top !== window || BO.test(location.pathname)) return;
  window.__cuaDK = true;
  const kho = {
    get: k => { try { return localStorage.getItem(k) } catch (_) { return null } },
    set: (k, v) => { try { localStorage.setItem(k, v) } catch (_) {} },
    del: k => { try { localStorage.removeItem(k) } catch (_) {} }
  };
  const VAO = 'nh_thanh_vien', XEM = 'nh_xem_giay', CHO = 'nh_ho_so_cho', DADK = 'nh_da_dang_ky', DONG = 'nh_dong_khung';

  const CHU = {
    vi: { td: 'Đăng ký / Đăng nhập', mt: 'để sử dụng tất cả các tính năng toàn diện của Chợ Dự Án', sau: 'Để sau, xem tiếp', dong: 'Đóng', tat: 'Tắt Đăng ký / Đăng nhập', dk: 'Đăng ký', dn: 'Đăng nhập', mien: 'Đăng ký miễn phí, chưa tới 1 phút.', veDn: '← Quay lại đăng nhập', chuaCo: 'Chưa có tài khoản? Đăng ký',
      ten: 'Họ và tên *', gioi: 'Giới tính', nam: 'Nam', nu: 'Nữ', khac: 'Khác', sdt: 'Số điện thoại *', email: 'Email', mk: 'Mật khẩu (từ 6 ký tự) *', mk1: 'Mật khẩu', mk2: 'Xác nhận mật khẩu *', noi: 'Nơi làm việc', gt: 'SĐT người giới thiệu', dy: 'Tôi đồng ý với', cs: 'Chính sách bảo mật', cua: 'của Chợ Dự Án', hien: 'Hiện mật khẩu', an: 'Ẩn mật khẩu',
      quen: 'Quên mật khẩu?', quenMt: 'Nhắn Zalo số điện thoại đã đăng ký. Mật khẩu cũ sẽ được xoá, sau đó anh/chị bấm Đăng ký với chính số đó để đặt mật khẩu mới.', zalo: 'Nhắn Zalo', cho: 'Đang xử lý…',
      eTen: 'Anh/chị nhập họ và tên.', eSdt: 'Số điện thoại gồm 10 số, ví dụ 0912 345 678.', eMail: 'Email chưa đúng, anh/chị kiểm tra lại hoặc để trống.', eMk: 'Mật khẩu cần ít nhất 6 ký tự.', eMk2: 'Hai ô mật khẩu chưa giống nhau.', eGt: 'SĐT người giới thiệu chưa đúng, có thể để trống.', eDy: 'Anh/chị tích đồng ý Chính sách bảo mật để tiếp tục.', eCo: 'Số này đã đăng ký rồi, anh/chị đăng nhập nhé.', eSai: 'Số điện thoại hoặc mật khẩu chưa đúng.', eNhieu: 'Thao tác quá nhiều lần, vui lòng thử lại sau ít phút.', eMang: 'Mạng đang chập chờn, anh/chị kiểm tra kết nối rồi thử lại.', eChung: 'Có lỗi xảy ra, vui lòng thử lại' },
    en: { td: 'Sign up / Log in', mt: 'to use all the features of Chợ Dự Án', sau: 'Not now, keep browsing', dong: 'Close', tat: 'Close Sign up / Log in', dk: 'Sign up', dn: 'Log in', mien: 'Free, takes less than a minute.', veDn: '← Back to log in', chuaCo: 'No account yet? Sign up',
      ten: 'Full name *', gioi: 'Gender', nam: 'Male', nu: 'Female', khac: 'Other', sdt: 'Phone number *', email: 'Email', mk: 'Password (6+ characters) *', mk1: 'Password', mk2: 'Confirm password *', noi: 'Workplace', gt: "Referrer's phone", dy: 'I agree to the', cs: 'Privacy Policy', cua: 'of Chợ Dự Án', hien: 'Show password', an: 'Hide password',
      quen: 'Forgot password?', quenMt: 'Message us on Zalo with your registered phone number. We will clear the old password, then sign up again with the same number.', zalo: 'Message on Zalo', cho: 'Please wait…',
      eTen: 'Please enter your full name.', eSdt: 'Please enter a 10-digit Vietnamese phone number.', eMail: 'This email looks wrong. Check it or leave it blank.', eMk: 'Password needs at least 6 characters.', eMk2: 'The two passwords do not match.', eGt: "Referrer's phone looks wrong. You can leave it blank.", eDy: 'Please agree to the Privacy Policy to continue.', eCo: 'This number is already registered. Please log in.', eSai: 'Wrong phone number or password.', eNhieu: 'Too many attempts. Please try again in a few minutes.', eMang: 'Connection problem. Please check your network and try again.', eChung: 'Something went wrong, please try again' },
    ko: { td: '회원가입 / 로그인', mt: 'Chợ Dự Án의 모든 기능을 이용하세요', sau: '나중에 하고 계속 보기', dong: '닫기', tat: '회원가입 / 로그인 닫기', dk: '회원가입', dn: '로그인', mien: '무료이며 1분도 걸리지 않습니다.', veDn: '← 로그인으로 돌아가기', chuaCo: '계정이 없으신가요? 회원가입',
      ten: '이름 *', gioi: '성별', nam: '남성', nu: '여성', khac: '기타', sdt: '전화번호 *', email: '이메일', mk: '비밀번호 (6자 이상) *', mk1: '비밀번호', mk2: '비밀번호 확인 *', noi: '직장', gt: '추천인 전화번호', dy: '동의합니다:', cs: '개인정보 처리방침', cua: '(Chợ Dự Án)', hien: '비밀번호 표시', an: '비밀번호 숨기기',
      quen: '비밀번호를 잊으셨나요?', quenMt: '가입한 전화번호를 Zalo로 보내 주세요. 기존 비밀번호를 삭제해 드리면 같은 번호로 다시 가입하시면 됩니다.', zalo: 'Zalo 문의', cho: '처리 중…',
      eTen: '이름을 입력해 주세요.', eSdt: '베트남 전화번호 10자리를 입력해 주세요.', eMail: '이메일을 확인하거나 비워 두세요.', eMk: '비밀번호는 6자 이상이어야 합니다.', eMk2: '비밀번호가 일치하지 않습니다.', eGt: '추천인 번호를 확인하거나 비워 두세요.', eDy: '계속하려면 개인정보 처리방침에 동의해 주세요.', eCo: '이미 가입된 번호입니다. 로그인해 주세요.', eSai: '전화번호 또는 비밀번호가 올바르지 않습니다.', eNhieu: '시도 횟수가 너무 많습니다. 잠시 후 다시 시도해 주세요.', eMang: '네트워크를 확인한 뒤 다시 시도해 주세요.', eChung: '오류가 발생했습니다. 다시 시도해 주세요' },
    zh: { td: '注册 / 登录', mt: '即可使用 Chợ Dự Án 的全部功能', sau: '以后再说，继续浏览', dong: '关闭', tat: '关闭注册 / 登录', dk: '注册', dn: '登录', mien: '免费注册，不到 1 分钟。', veDn: '← 返回登录', chuaCo: '还没有账号？注册',
      ten: '姓名 *', gioi: '性别', nam: '男', nu: '女', khac: '其他', sdt: '手机号 *', email: '邮箱', mk: '密码（至少 6 位）*', mk1: '密码', mk2: '确认密码 *', noi: '工作单位', gt: '推荐人手机号', dy: '我同意', cs: '隐私政策', cua: '（Chợ Dự Án）', hien: '显示密码', an: '隐藏密码',
      quen: '忘记密码？', quenMt: '请通过 Zalo 发送您注册的手机号。旧密码删除后，用同一号码重新注册即可设置新密码。', zalo: 'Zalo 联系', cho: '处理中…',
      eTen: '请输入姓名。', eSdt: '请输入 10 位越南手机号。', eMail: '邮箱格式不正确，可留空。', eMk: '密码至少 6 位。', eMk2: '两次输入的密码不一致。', eGt: '推荐人手机号不正确，可留空。', eDy: '请先同意隐私政策。', eCo: '该号码已注册，请登录。', eSai: '手机号或密码不正确。', eNhieu: '操作过于频繁，请稍后再试。', eMang: '网络不稳定，请检查后重试。', eChung: '出现错误，请重试' },
    ja: { td: '新規登録 / ログイン', mt: 'Chợ Dự Án のすべての機能をご利用いただけます', sau: 'あとで登録して閲覧を続ける', dong: '閉じる', tat: '新規登録 / ログインを閉じる', dk: '新規登録', dn: 'ログイン', mien: '無料、1 分以内で完了します。', veDn: '← ログインに戻る', chuaCo: 'アカウントをお持ちでない方は新規登録',
      ten: '氏名 *', gioi: '性別', nam: '男性', nu: '女性', khac: 'その他', sdt: '電話番号 *', email: 'メール', mk: 'パスワード（6 文字以上）*', mk1: 'パスワード', mk2: 'パスワード確認 *', noi: '勤務先', gt: '紹介者の電話番号', dy: '同意します：', cs: 'プライバシーポリシー', cua: '（Chợ Dự Án）', hien: 'パスワードを表示', an: 'パスワードを隠す',
      quen: 'パスワードをお忘れですか？', quenMt: '登録した電話番号を Zalo でお送りください。古いパスワードを削除しますので、同じ番号で再登録してください。', zalo: 'Zalo で連絡', cho: '処理中…',
      eTen: '氏名を入力してください。', eSdt: 'ベトナムの電話番号 10 桁を入力してください。', eMail: 'メールを確認するか、空欄にしてください。', eMk: 'パスワードは 6 文字以上です。', eMk2: 'パスワードが一致しません。', eGt: '紹介者の電話番号を確認するか、空欄にしてください。', eDy: 'プライバシーポリシーに同意してください。', eCo: 'この番号は登録済みです。ログインしてください。', eSai: '電話番号またはパスワードが違います。', eNhieu: '試行回数が多すぎます。しばらくしてからお試しください。', eMang: '通信状況を確認して再度お試しください。', eChung: 'エラーが発生しました。もう一度お試しください' }
  };
  const nn = () => { let l = 'vi'; if (/^\/(am-thuc|tien-ich)\//.test(location.pathname)) try { l = new URLSearchParams(location.search).get('lang') || sessionStorage.getItem('nn_lang') || 'vi' } catch (_) {} return CHU[l] ? l : 'vi' };

  // --- Firebase: chỉ nạp khi cần
  let FB = null;
  async function fb() {
    if (FB) return FB;
    const V = '10.12.2', G = 'https://www.gstatic.com/firebasejs/' + V + '/firebase-';
    const [{ FIREBASE }, P, A, F] = await Promise.all([import('/firebase-config.js?v=2'), import(G + 'app.js'), import(G + 'auth.js'), import(G + 'firestore-lite.js')]);
    // dem-truy-cap.js mở app tên 'dem'; tài khoản luôn nằm ở app mặc định
    const app = P.getApps().find(a => a.name === '[DEFAULT]') || P.initializeApp(FIREBASE);
    const auth = A.getAuth(app); auth.languageCode = 'vi';
    await auth.authStateReady();
    return FB = { A, F, auth, db: F.getFirestore(app) };
  }
  const laTV = u => !!(u && u.providerData.some(p => p.providerId === 'password'));
  async function guiHoSo() {                       // hồ sơ chưa ghi được lên máy chủ thì gửi lại
    let h; try { h = JSON.parse(kho.get(CHO) || 'null') } catch (_) {}
    if (!h) return;
    try {
      const { F, auth, db } = await fb();
      if (!auth.currentUser || auth.currentUser.uid !== h.uid) return;
      await F.setDoc(F.doc(db, 'users', h.uid), { ...h.d, createdAt: F.serverTimestamp() }, { merge: true });
      kho.del(CHO);
    } catch (_) {}
  }

  // --- Trang khác dùng chung: NHTV.fb() lấy Firebase, NHTV.mo() mở khung (trả về false nếu lỗi mạng)
  let bang = null;                                 // khung đang mở
  window.NHTV = { fb, mo: async () => kho.get(VAO) === '1' || khoa(true) };

  // --- Đếm 5 phút
  if (kho.get(VAO) === '1') { if (kho.get(CHO)) setTimeout(guiHoSo, 4000); return }
  let giay = Math.max(0, +kho.get(XEM) || 0), dangMo = false;
  // Khách đã đóng khung mời thì NGHI ngày sau mới tự mời lại; nút Đăng ký / Đăng nhập ở đầu trang vẫn mở được bất cứ lúc nào
  const nghi = () => { const t = +kho.get(DONG) || 0; return t > 0 && Date.now() - t < NGHI * 864e5 };
  const dem = setInterval(() => {
    if (kho.get(VAO) === '1') { clearInterval(dem); return }
    if (document.visibilityState !== 'visible') return;
    giay = Math.max(giay, +kho.get(XEM) || 0);
    if (giay < PHUT * 60) { giay += NHIP; kho.set(XEM, String(giay)) }
    if (giay >= PHUT * 60 && !nghi()) khoa();
  }, NHIP * 1000);
  if (giay >= PHUT * 60 && !nghi()) khoa();

  async function khoa() {                           // mở khung mời; khách đóng lúc nào cũng được
    if (bang) return;
    if (dangMo) return; dangMo = true;
    let f; try { f = await fb() } catch (_) { dangMo = false; return false }      // lỗi mạng: thử lại ở nhịp sau
    if (laTV(f.auth.currentUser)) { kho.set(VAO, '1'); clearInterval(dem); dangMo = false; dispatchEvent(new Event('nh-dang-nhap')); return }
    dangMo = false; hien();
  }

  const CSS = `
#cuaDK{border:0;padding:0;margin:auto;width:min(960px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);overflow:auto;overscroll-behavior:contain;border-radius:22px;background:#fff;color:#24272b;font:15px/1.5 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 24px 70px rgba(0,0,0,.38);text-align:left}
#cuaDK .cdk-x{position:absolute;top:10px;right:10px;z-index:1;max-width:calc(100% - 20px);height:40px;border:0;border-radius:20px;background:#f1f2f4;color:#24272b;font-size:14px;font-weight:700;line-height:1;cursor:pointer;display:flex;align-items:center;gap:8px;padding:0 12px 0 16px;white-space:nowrap}#cuaDK .cdk-x b{font-size:24px;font-weight:400;line-height:1}#cuaDK .cdk-x:hover{background:#e4e6ea}
#cuaDK::backdrop{background:rgba(20,21,25,.55);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px)}
#cuaDK *{box-sizing:border-box;font-family:inherit;letter-spacing:normal}#cuaDK [hidden]{display:none!important}
#cuaDK .cdk-o{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);min-height:460px}
#cuaDK .cdk-t{background:#e9382b;color:#fff;padding:26px 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
#cuaDK .cdk-t img{width:190px;height:190px;display:block}
#cuaDK h2{margin:0;font-size:24px;line-height:1.25;font-weight:800;color:inherit}
#cuaDK .cdk-t p{margin:6px 0 0;font-size:16px;line-height:1.45;max-width:300px;color:#fff}
#cuaDK .cdk-p{padding:58px 28px 26px;display:flex;flex-direction:column;justify-content:center}
#cuaDK .cdk-het{margin:0 0 4px;font-size:18px;font-weight:700}#cuaDK .cdk-g{margin:0 0 16px;color:#666c73}
#cuaDK .cdk-nut{display:block;width:100%;min-height:50px;border:2px solid #e31b23;border-radius:12px;background:#e31b23;color:#fff;font-size:16px;font-weight:700;line-height:1.2;cursor:pointer;padding:10px 16px}
#cuaDK .cdk-nut:hover{background:#b5121a;border-color:#b5121a}#cuaDK .cdk-nut.cdk-v{background:#fff;color:#e31b23;margin-top:10px}#cuaDK .cdk-nut.cdk-v:hover{background:#fff1f1}#cuaDK .cdk-nut:disabled{opacity:.6;cursor:wait}
#cuaDK .cdk-lk{align-self:flex-start;border:0;background:none;color:#c4141c;font-size:15px;font-weight:700;padding:6px 0;margin:0 0 8px;cursor:pointer}
#cuaDK .cdk-lk.cdk-d{margin:6px 0 0}
#cuaDK .cdk-sau{display:block;margin:10px auto 0;min-height:40px;border:0;background:none;color:#5d636a;font-size:15px;font-weight:600;padding:6px 12px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}#cuaDK .cdk-sau:hover{color:#24272b}
#cuaDK .cdk-l{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}#cuaDK .cdk-l.cdk-m{grid-template-columns:minmax(0,1fr)}
#cuaDK label.cdk-f{display:block;font-size:13px;font-weight:600;color:#4b5157;margin:0}
#cuaDK .cdk-f input,#cuaDK .cdk-f select{display:block;width:100%;height:44px;margin:3px 0 0;border:1.5px solid #d5d8dc;border-radius:10px;background:#fff;color:#24272b;font-size:16px;font-weight:400;padding:0 12px;-webkit-appearance:none;appearance:none}
#cuaDK .cdk-f select{background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23666c73' stroke-width='1.8'/%3E%3C/svg%3E") no-repeat right 12px center}
#cuaDK :is(input,select,button,a):focus-visible{outline:3px solid rgba(227,27,35,.4);outline-offset:1px}
#cuaDK .cdk-k{position:relative;display:block}#cuaDK .cdk-k input{padding-right:46px}
#cuaDK .cdk-k button{position:absolute;right:2px;top:2px;width:40px;height:40px;border:0;background:none;padding:9px;color:#666c73;cursor:pointer}#cuaDK .cdk-k svg{width:22px;height:22px;display:block}#cuaDK .cdk-k button.cdk-on{color:#e31b23}
#cuaDK .cdk-dy{display:flex;gap:9px;align-items:flex-start;margin:12px 0 0;font-size:14px;font-weight:400;color:#24272b;cursor:pointer}#cuaDK .cdk-dy input{width:20px;height:20px;flex:none;margin:0;accent-color:#e31b23}#cuaDK .cdk-dy a,#cuaDK .cdk-q a{color:#c4141c;font-weight:700}
#cuaDK .cdk-e{margin:8px 0;min-height:21px;font-size:14px;font-weight:600;color:#c4141c}
#cuaDK .cdk-q{margin:4px 0 0;padding:10px 12px;border-radius:10px;background:#f4f5f7;font-size:14px}
@media(max-width:760px){#cuaDK{border-radius:18px}#cuaDK .cdk-o{grid-template-columns:minmax(0,1fr);min-height:0}#cuaDK .cdk-t{padding:58px 18px 18px}#cuaDK .cdk-t img{width:120px;height:120px}#cuaDK h2{font-size:21px}#cuaDK .cdk-t p{font-size:15px;margin-top:3px}#cuaDK .cdk-p{padding:16px 16px 18px}
#cuaDK .cdk-o.cdk-mo .cdk-t{padding:58px 16px 12px}#cuaDK .cdk-o.cdk-mo .cdk-t img{display:none}#cuaDK .cdk-o.cdk-mo h2{font-size:18px}#cuaDK .cdk-o.cdk-mo .cdk-t p{font-size:14px;max-width:none}}
@media(max-width:340px){#cuaDK .cdk-l{grid-template-columns:minmax(0,1fr)}}`;

  const MAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const e164 = raw => { let d = String(raw || '').replace(/\D/g, ''); if (d.startsWith('84')) d = d.slice(2); if (d.startsWith('0')) d = d.slice(1); return /^\d{9}$/.test(d) ? '+84' + d : null };
  const mailOf = p => p.slice(1) + '@u.ngohieu.com';

  function hien() {
    const T = CHU[nn()], st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement('dialog'); d.id = 'cuaDK'; d.setAttribute('aria-labelledby', 'cdkTd');
    // data-mk: báo assets/mat-khau.js bỏ qua, form này có nút mắt và Quên mật khẩu riêng
    const mk = (id, nhan, ac) => `<label class="cdk-f">${nhan}<span class="cdk-k"><input id="${id}" type="password" data-mk="1" autocomplete="${ac}" maxlength="100"><button type="button" class="cdk-mat" aria-label="${T.hien}">${MAT}</button></span></label>`;
    const o = (id, nhan, them) => `<label class="cdk-f">${nhan}<input id="${id}" ${them}></label>`;
    d.innerHTML = `<button type="button" class="cdk-x" aria-label="${T.tat}"><span>${T.tat}</span><b aria-hidden="true">×</b></button><div class="cdk-o"><div class="cdk-t"><img src="/assets/logo-cho-du-an.png" alt="Chợ Dự Án" width="190" height="190"><h2 id="cdkTd">${T.td}</h2><p>${T.mt}</p></div><div class="cdk-p">
<div data-b="chon"><p class="cdk-g">${T.mien}</p><button type="button" class="cdk-nut" data-di="dk">${T.dk}</button><button type="button" class="cdk-nut cdk-v" data-di="dn">${T.dn}</button><button type="button" class="cdk-sau" data-sau>${T.sau}</button></div>
<form data-b="dk" novalidate hidden><button type="button" class="cdk-lk" data-di="dn">${T.veDn}</button><div class="cdk-l">
${o('cdkTen', T.ten, 'type="text" autocomplete="name" maxlength="80"')}
<label class="cdk-f">${T.gioi}<select id="cdkGioi"><option value=""></option><option value="nam">${T.nam}</option><option value="nu">${T.nu}</option><option value="khac">${T.khac}</option></select></label>
${o('cdkSdt', T.sdt, 'type="tel" inputmode="tel" autocomplete="tel" maxlength="20"')}${o('cdkMail', T.email, 'type="email" inputmode="email" autocomplete="email" maxlength="120"')}
${mk('cdkMk', T.mk, 'new-password')}${mk('cdkMk2', T.mk2, 'new-password')}
${o('cdkNoi', T.noi, 'type="text" autocomplete="organization" maxlength="120"')}${o('cdkGt', T.gt, 'type="tel" inputmode="tel" autocomplete="off" maxlength="20"')}</div>
<label class="cdk-dy"><input type="checkbox" id="cdkDy"><span>${T.dy} <a href="${CS}" target="_blank" rel="noopener">${T.cs}</a> ${T.cua}</span></label>
<p class="cdk-e" role="alert"></p><button class="cdk-nut" type="submit">${T.dk}</button></form>
<form data-b="dn" novalidate hidden><p class="cdk-het" style="margin-bottom:10px">${T.dn}</p><div class="cdk-l cdk-m">${o('cdkLs', T.sdt.replace(' *', ''), 'type="tel" inputmode="tel" autocomplete="username" maxlength="20"')}${mk('cdkLm', T.mk1, 'current-password')}</div>
<p class="cdk-e" role="alert"></p><button class="cdk-nut" type="submit">${T.dn}</button>
<button type="button" class="cdk-lk cdk-d" data-di="dk">${T.chuaCo}</button><br><button type="button" class="cdk-lk cdk-d" data-quen style="margin-top:0">${T.quen}</button><p class="cdk-q" hidden>${T.quenMt} <a href="${ZALO}" target="_blank" rel="noopener">${T.zalo}</a></p></form>
</div></div>`;
    document.body.appendChild(d);
    const $ = id => d.querySelector('#' + id), khung = d.querySelector('.cdk-o'); let xong = false;
    const buoc = b => {
      d.querySelectorAll('[data-b]').forEach(x => x.hidden = x.dataset.b !== b); khung.classList.toggle('cdk-mo', b !== 'chon'); d.scrollTop = 0;
      d.querySelectorAll('.cdk-e').forEach(x => x.textContent = '');
      const i = d.querySelector(`[data-b="${b}"] input`); if (i && matchMedia('(hover:hover)').matches) i.focus();
    };
    // boQua: khách tự đóng mà không đăng ký. Đã qua 5 phút thì ghi lại để NGHI ngày sau mới mời lại.
    const thoi = boQua => {
      if (xong) return; xong = true; bang = null;
      if (boQua && giay >= PHUT * 60) kho.set(DONG, String(Date.now()));
      try { d.close() } catch (_) {} d.remove(); st.remove();
    };
    bang = d;
    // Phím tắt của sa bàn không được lọt ra ngoài; Esc, nút quay lại của điện thoại đóng khung
    d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); thoi(true) } });
    d.addEventListener('cancel', e => { e.preventDefault(); thoi(true) });
    d.addEventListener('close', () => thoi(true));
    d.addEventListener('click', e => {
      if (e.target.closest('.cdk-x,[data-sau]')) { thoi(true); return }
      const di = e.target.closest('[data-di]'); if (di) { buoc(di.dataset.di); return }
      if (e.target.closest('[data-quen]')) { const q = d.querySelector('.cdk-q'); q.hidden = !q.hidden; return }
      const m = e.target.closest('.cdk-mat'); if (m) { const i = m.previousElementSibling, h = i.type === 'password'; i.type = h ? 'text' : 'password'; m.classList.toggle('cdk-on', h); m.setAttribute('aria-label', h ? T.an : T.hien) }
    });
    const LOI = c => ({ 'auth/email-already-in-use': T.eCo, 'auth/invalid-credential': T.eSai, 'auth/wrong-password': T.eSai, 'auth/user-not-found': T.eSai, 'auth/weak-password': T.eMk, 'auth/too-many-requests': T.eNhieu, 'auth/network-request-failed': T.eMang }[c] || `${T.eChung} (${String(c || '?').replace('auth/', '')}).`);
    const vao = kieu => { clearInterval(dem); kho.set(VAO, '1'); kho.set(DADK, '1'); try { window.gtag && gtag('event', kieu, { method: 'phone' }) } catch (_) {} thoi(); dispatchEvent(new Event('nh-dang-nhap')) };
    const gui = (form, soat, lam) => form.addEventListener('submit', async ev => {
      ev.preventDefault(); const loi = form.querySelector('.cdk-e'), nut = form.querySelector('[type=submit]'), chu = nut.textContent;
      const s = soat(); if (s) { loi.textContent = s[1]; $(s[0]).focus(); return }
      loi.textContent = ''; nut.disabled = true; nut.textContent = T.cho;
      try { await lam() } catch (e) {
        if (e.code === 'auth/email-already-in-use') { $('cdkLs').value = $('cdkSdt').value; buoc('dn'); d.querySelector('[data-b="dn"] .cdk-e').textContent = T.eCo } else loi.textContent = LOI(e.code);
      } finally { nut.disabled = false; nut.textContent = chu }
    });
    const v = id => $(id).value.trim();
    gui(d.querySelector('form[data-b="dk"]'), () =>
      v('cdkTen').length < 2 ? ['cdkTen', T.eTen] : !e164(v('cdkSdt')) ? ['cdkSdt', T.eSdt] :
      v('cdkMail') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('cdkMail')) ? ['cdkMail', T.eMail] :
      $('cdkMk').value.length < 6 ? ['cdkMk', T.eMk] : $('cdkMk').value !== $('cdkMk2').value ? ['cdkMk2', T.eMk2] :
      v('cdkGt') && !e164(v('cdkGt')) ? ['cdkGt', T.eGt] : !$('cdkDy').checked ? ['cdkDy', T.eDy] : null,
    async () => {
      const { A, auth } = await fb(), phone = e164(v('cdkSdt'));
      const ho = { name: v('cdkTen'), phone, gioi: $('cdkGioi').value, email: v('cdkMail'), noi: v('cdkNoi'), gt: v('cdkGt') ? e164(v('cdkGt')) : '', from: 'cua' };
      const c = await A.createUserWithEmailAndPassword(auth, mailOf(phone), $('cdkMk').value);
      kho.set(CHO, JSON.stringify({ uid: c.user.uid, d: ho }));
      await Promise.race([Promise.allSettled([A.updateProfile(c.user, { displayName: ho.name }), guiHoSo()]), new Promise(r => setTimeout(r, 4000))]);
      vao('sign_up');
    });
    gui(d.querySelector('form[data-b="dn"]'), () => !e164(v('cdkLs')) ? ['cdkLs', T.eSdt] : !$('cdkLm').value ? ['cdkLm', T.eSai] : null,
    async () => { const { A, auth } = await fb(); await A.signInWithEmailAndPassword(auth, mailOf(e164(v('cdkLs'))), $('cdkLm').value); guiHoSo(); vao('login') });
    if (kho.get(DADK) === '1') buoc('dn');
    d.showModal();
  }
})();
