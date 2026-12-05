SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà tenancy sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'tenancy trả lời đúng một câu: tenant này có tồn tại không, đang ở trạng thái nào, đặt ở cụm nào, và chịu chính sách gì. Nó giữ aggregate <code>Tenant</code> và một bản sao các sự thật về tổ chức mà iam sở hữu. Nó không bao giờ mint <code>orgId</code> và không lưu mã của Zitadel.',
  how: [
    'Giữ aggregate Tenant: tồn tại, trạng thái, nơi đặt, chính sách.',
    'Gọi tên tổ chức bằng orgId bất biến của iam và không bằng gì khác.',
    'Nghe sự kiện vòng đời tổ chức của iam rồi cập nhật trạng thái tenant theo.',
    'Giữ bản ghi riêng cho việc nhận nuôi các tenant có từ thời phiên bản 1, và sửa lại khi việc nhận nuôi sai.',
    'Theo kiến trúc bounded context đóng, nên bề mặt HTTP nằm trong contracts chứ không rải khắp router.',
  ],
  use: [
    'Một service phân giải tên miền của request thành TenantId trước khi đọc dữ liệu.',
    'Đình chỉ một tenant mà không đụng tới các tenant khác trên cùng cụm.',
    'Ghi nhận việc một tenant cũ được chuyển sang cụm khác.',
  ],
  issues: [
    ['Không phân giải được tenant', 'Bối cảnh của request thiếu thông tin, nên service không biết đọc dữ liệu ở đâu.', 'Từ chối sớm và rõ ràng. Đoán một tenant mặc định là rò dữ liệu chéo tenant, không bao giờ được làm.'],
    ['Bản sao sự thật về tổ chức bị cũ', 'tenancy giữ bản sao các sự thật của iam, nếu bỏ lỡ sự kiện thì bản sao lệch.', 'Nghe đủ các sự kiện vòng đời, và chịu được việc nhận lại cùng một sự kiện.'],
    ['Nhận nuôi tenant cũ sai', 'Tenant có từ thời phiên bản 1 được gắn nhầm tổ chức.', 'Có sự kiện riêng để sửa lại việc nhận nuôi, nên việc sửa để lại dấu vết thay vì âm thầm ghi đè.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
