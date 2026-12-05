SHORT.store = 'Dữ liệu';
INFO.store = {
  title: 'Lưu trữ: Postgres của riêng service này',
  tag: 'Lưu trữ',
  role: 'Dữ liệu mà service này sở hữu. Không service nào khác đọc thẳng các bảng ở đây, muốn lấy thì gọi API hoặc nghe sự kiện. Bảng chính: `model_price_book`, `cb_pricing_settings`, `cb_alert_notification_config`, `cb_bot_alert_notification_config`, `cb_cost_center_remote_config`, `user_cost_center_sync_state`, `user_division_sync_state`.',
  how: [
    'Bảng chính trong mã nguồn: `model_price_book`, `cb_pricing_settings`, `cb_alert_notification_config`, `cb_bot_alert_notification_config`, `cb_cost_center_remote_config`, `user_cost_center_sync_state`, `user_division_sync_state`.',
    'Truy cập qua Drizzle, dùng thư viện chung @botticelli/pg-kit.',
    'Dữ liệu tách theo tenant, nên mọi truy vấn phải mang theo tenant.',
    'Migration luôn sinh bằng công cụ, không bao giờ viết tay.',
    'Tệp nhật ký và bản chụp là sản phẩm sinh ra, sửa tay là làm lệch và rất khó sửa sau khi đã nhập vào nhánh chính.',
  ],
  use: [
    'Đọc trạng thái hiện tại để trả lời một lời gọi.',
    'Ghi lại kết quả của một quyết định.',
    'Chạy một truy vấn tổng hợp cho màn hình quản trị.',
  ],
  issues: [
    ['Pool kết nối cạn khi tải cao', 'Số truy vấn cần vượt số kết nối trong pool, nên request xếp hàng rồi hỏng.', 'Đặt kích thước pool theo số bản chạy, và suy giảm có kiểm soát thay vì treo.'],
    ['Truy vấn thiếu điều kiện tenant', 'Quên lọc theo tenant là đọc nhầm dữ liệu của tổ chức khác.', 'Lọc theo tenant ở tầng truy cập dữ liệu, và kiểm thử ca nhiều tenant.'],
    ['Migration viết tay làm lệch nhật ký', 'Dấu thời gian sai thứ tự sau khi nhập nhánh thì rất khó gỡ.', 'Sinh lại bằng công cụ sau khi đã đưa nhánh về mới nhất, đừng vá tay.'],
  ],
  stack: 'PostgreSQL, Drizzle ORM, @botticelli/pg-kit. Dữ liệu tách theo tenant bằng schema hoặc database riêng.',
  live: (r) => `${fmt(r.dbQ)} truy vấn/giây trên pool ${nf.format(P.dbPool)} kết nối`,
};
