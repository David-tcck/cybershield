SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà memory sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'memory giữ những điều đáng nhớ về một người dùng hoặc một dự án, bền qua nhiều cuộc trò chuyện. Nhờ nó, trợ lý không phải hỏi lại cùng một câu mỗi lần mở cửa sổ chat mới. Đây là trí nhớ tầng hai, tức là tách khỏi lịch sử của một cuộc trò chuyện đơn lẻ.',
  how: [
    'Ghi lại điều đáng nhớ sau một lượt agent, không ghi nguyên văn toàn bộ cuộc trò chuyện.',
    'Gọi mô hình qua LiteLLM để tóm tắt và tạo vector cho mẩu trí nhớ.',
    'Gom trí nhớ theo người dùng và theo dự án, nên hai bối cảnh không lẫn vào nhau.',
    'Có đường riêng cho công cụ trí nhớ mà agent gọi trong lúc chạy.',
    'Người dùng xem và xóa được những gì hệ thống đang nhớ về mình.',
  ],
  use: [
    'Trợ lý nhớ người dùng thích câu trả lời ngắn, nên lần sau trả lời ngắn luôn.',
    'Nhớ bối cảnh của một dự án dài, qua nhiều phiên làm việc.',
    'Người dùng yêu cầu quên hết, và hệ thống xóa thật.',
  ],
  issues: [
    ['Nhớ nhầm thành sự thật', 'Một câu nói trong lúc trò chuyện bị ghi lại như một sự thật lâu dài.', 'Chỉ ghi khi đủ tin cậy, gắn nguồn cho mỗi mẩu trí nhớ, và cho người dùng sửa hoặc xóa.'],
    ['Trí nhớ phình ra làm câu trả lời chậm', 'Càng nhớ nhiều thì càng tốn chỗ trong lời nhắc và càng tốn token.', 'Chỉ lấy ra vài mẩu liên quan nhất theo vector, đừng nhét hết vào lời nhắc.'],
    ['Dữ liệu cá nhân nằm lại sau khi xóa tài khoản', 'Trí nhớ là dữ liệu cá nhân, xóa người dùng mà quên xóa trí nhớ là vi phạm.', 'Nghe sự kiện xóa người dùng và dọn theo, đồng thời cho xóa trực tiếp từ giao diện.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
