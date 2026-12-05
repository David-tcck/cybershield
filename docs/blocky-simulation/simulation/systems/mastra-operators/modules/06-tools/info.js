SHORT.tools = 'Công cụ';
INFO.tools = {
  title: 'Công cụ: thứ agent dùng để làm việc thật',
  tag: 'Công cụ',
  role: 'Một agent chỉ hữu ích khi nó làm được việc ngoài việc nói. Tầng công cụ là nơi nó tra tri thức, gọi API của khách hàng, chạy mã trong sandbox, soạn bản trình bày, hoặc đọc trí nhớ dài hạn. Mỗi công cụ là một lời gọi ra ngoài, nên cũng là một chỗ có thể chậm hoặc hỏng.',
  how: [
    'Công cụ tra tri thức gọi knowledge-service, là công cụ dùng nhiều nhất.',
    'Công cụ trí nhớ gọi service memory để nhớ và nhắc lại giữa các cuộc trò chuyện.',
    'Công cụ kết nối gọi integrations để với tới hệ thống của khách hàng.',
    'Công cụ bản trình bày chạy trong một container riêng cho mỗi cuộc trò chuyện, agent điều khiển qua API exec của Kubernetes.',
    'Công cụ chạy mã dùng sandbox gVisor do service sandboxes cấp.',
    'Danh mục công cụ và năng lực do integrations giữ, nên bật tắt được theo tenant.',
  ],
  use: [
    'Trả lời một câu hỏi bằng cách tra tài liệu nội bộ rồi trích dẫn.',
    'Soạn một bản trình bày từ dữ liệu người dùng đưa vào.',
    'Tra một phiếu công việc trong hệ thống của khách hàng rồi tóm tắt lại.',
  ],
  issues: [
    ['Một công cụ chậm kéo cả lượt agent chậm', 'Lượt agent chờ công cụ trả lời mới đi tiếp được.', 'Đặt hạn thời gian cho từng công cụ, và cho agent đi tiếp với lời giải thích khi công cụ hết hạn.'],
    ['Công cụ bật cho tenant chưa đủ quyền', 'Danh mục bật công cụ, nhưng kết nối tới hệ thống đích chưa được cấp.', 'Kiểm cả danh mục lẫn kết nối thật trước khi chào công cụ cho mô hình.'],
    ['Tin vào một cờ của API bên thứ ba mà chưa kiểm thật', 'Một cờ của SharePoint đúng trên gần như mọi site kể cả khi tính năng tắt, nên nhánh từ chối không chạy và người dùng nhận lỗi thô.', 'Kiểm từng trạng thái mà mã nguồn rẽ nhánh trên một tenant thật, đừng chỉ kiểm bằng dữ liệu giả.'],
  ],
  stack: 'Công cụ khai bằng @botticelli/capability-registry và @botticelli/openapi-tools, chạy trong tiến trình mastra-operators, gọi ra các service khác.',
  live: (r) => `${fmt(r.toolCalls)} lượt gọi công cụ/giây`,
};
