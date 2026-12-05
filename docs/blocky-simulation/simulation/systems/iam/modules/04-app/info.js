SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà iam sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'iam sở hữu đúng một thứ: danh tính của một tổ chức. Nó mint <code>orgId</code>, một mã bất biến, rồi nối tổ chức đó với tổ chức bên nhà cung cấp danh tính nơi con người thật sự đăng nhập. Mọi bối cảnh khác gọi tên tổ chức bằng chính <code>orgId</code> này và không bao giờ bằng mã của Zitadel.',
  how: [
    'Mint orgId khi một tổ chức được đăng ký, và mã này không bao giờ đổi.',
    'Nối tổ chức với tổ chức bên nhà cung cấp danh tính, nhưng không lưu mã của Zitadel làm tên gọi chính.',
    'Đình chỉ và khôi phục tổ chức, rồi công bố sự kiện để bối cảnh khác làm theo.',
    'Không xác thực con người, đó là việc của Zitadel.',
    'Không quyết tenant nào tồn tại, đó là việc của tenancy.',
    'Theo kiến trúc bounded context đóng: thư mục context cho miền, contracts cho hợp đồng, apps cho tiến trình chạy thật.',
  ],
  use: [
    'Cấp phát một tổ chức mới khi ký hợp đồng với khách hàng.',
    'Đình chỉ một tổ chức khi hợp đồng kết thúc, và mọi bối cảnh khác tự dừng theo.',
    'Đổi nhà cung cấp danh tính của một tổ chức mà không đổi orgId.',
  ],
  issues: [
    ['Dùng mã của Zitadel thay cho orgId', 'Mã của nhà cung cấp danh tính đổi khi đổi nhà cung cấp, còn orgId thì không.', 'Luôn gọi tên tổ chức bằng orgId. iam cố tình không lưu mã của Zitadel làm tên gọi chính.'],
    ['Tổ chức bị đình chỉ nhưng nơi khác chưa biết', 'Bối cảnh khác giữ bản sao trạng thái, nếu không nghe sự kiện thì bản sao đó cũ.', 'Công bố sự kiện đình chỉ và khôi phục, và bên nghe phải chịu được việc nhận lại cùng một sự kiện.'],
    ['Cấp phát hỏng giữa chừng', 'Đăng ký một tổ chức gồm nhiều bước, hỏng ở giữa để lại trạng thái dở dang.', 'Có sự kiện riêng cho lần thử lại việc cấp phát, nên quy trình chạy lại được mà không tạo tổ chức trùng.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
