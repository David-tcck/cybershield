SHORT.http = 'HTTP';
INFO.http = {
  title: 'Lớp HTTP: Hono, định tuyến và kiểm tra dữ liệu',
  tag: 'Lớp vào',
  role: 'Cửa vào của tiến trình. Hono nhận request, chọn đúng handler theo đường dẫn, kiểm tra dữ liệu gửi lên bằng schema, và sinh ra đặc tả OpenAPI mà Scalar hiển thị cùng tyk-reconciler đọc.',
  how: [
    'Các nhóm đường dẫn chính: `/api/v1/workflows`, `/api/v1/workflows/:workflowId/nodes`, `/api/v1/workflows/:workflowId/edges`, `/api/v1/workflows/:workflowId/allowed-users`, `/api/v1/workflows/:workflowId/allowed-groups`, `/api/v1/workflows/:workflowId/completion-webhook` và 7 nhóm nữa.',
    'Dữ liệu gửi lên kiểm bằng validator của hono-openapi, nên vừa chặn dữ liệu sai vừa xuất hiện trong đặc tả.',
    'Kiểm tra trong handler bằng safeParse thì bộ sinh OpenAPI không thấy, nên Scalar không hiện phần thân request.',
    'Chặn theo cờ tính năng hoặc theo quyền phải chạy TRƯỚC validator, nếu không thân request sai sẽ trả 400 trước khi chốt chặn kịp lên tiếng.',
    'Đường dẫn cụ thể phải gắn trước đường dẫn có tham số, vì Hono không ưu tiên đường tĩnh một cách chắc chắn.',
  ],
  use: [
    'Thêm một điểm cuối mới và thấy ngay trong Scalar mà không phải đọc mã nguồn.',
    'Chặn dữ liệu sai ngay ở biên của service.',
    'Cho tyk-reconciler đọc đặc tả sống để cập nhật gateway.',
  ],
  issues: [
    ['Scalar không hiện phần thân request', 'Handler tự kiểm bằng safeParse nên bộ sinh OpenAPI không thấy schema.', 'Dùng validator(\'json\', schema) của hono-openapi, rồi đọc bằng c.req.valid(\'json\').'],
    ['Đường dẫn có tham số nuốt mất đường dẫn tĩnh', 'PATCH /:name khớp luôn cả /config khi gắn sai thứ tự.', 'Gắn router có đường dẫn cụ thể trước router có tham số.'],
    ['Chốt chặn chạy sau validator', 'Thân request sai trả 400 trước khi chốt kịp trả 403 hay 503, làm lộ việc điểm cuối tồn tại.', 'Đặt middleware chặn trước validator trong chuỗi.'],
  ],
  stack: 'Hono trên Bun, hono-openapi, @botticelli/api-docs và @botticelli/hono-runtime. Cổng 4083 khi chạy máy cá nhân.',
  live: (r) => `${fmt(r.rest)}/giây qua được lớp HTTP, ${fmt(r.badReq)}/giây bị trả 400`,
};
