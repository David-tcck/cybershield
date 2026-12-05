SHORT.governance = 'Tuân thủ';
INFO.governance = {
  title: 'Tuân thủ: audit, disclosure, data-keys',
  tag: 'Tuân thủ',
  role: 'Ba bối cảnh trả lời ba câu hỏi tách bạch. audit ghi việc gì đã xảy ra trong một tenancy, theo thứ tự nào, và bản ghi đó có đủ và còn nguyên không. disclosure quyết dữ liệu nào được rời nền tảng, đi tới đâu, dưới dạng gì. data-keys giữ khóa dữ liệu theo từng chủ thể và quyết khóa đó được giao cho ai.',
  how: [
    'audit nhận các sự kiện mà service khác công bố, xếp từng cái thành một mục trong sổ, và neo chuỗi để phát hiện sửa đổi.',
    'audit phát hiện được cả chỗ thủng trong dòng sự kiện, nên biết bản ghi có đủ không.',
    'disclosure từ chối giao một bản ghi khi chính sách xuất của nền tảng không cho phép.',
    'data-keys chỉ quyết khóa có tồn tại không và giao cho ai, nó không quyết cái gì được niêm phong.',
    'Service nào niêm phong một trường cá nhân thì hỏi data-keys xin khóa.',
    'Cả ba theo kiến trúc bounded context đóng, với thư mục context, contracts và apps riêng.',
  ],
  use: [
    'Trả lời câu hỏi của kiểm toán về việc gì đã xảy ra với dữ liệu của một tenant.',
    'Chặn một đường xuất dữ liệu chưa được chính sách cho phép.',
    'Hủy khóa của một chủ thể khi thực hiện quyền xóa dữ liệu.',
  ],
  issues: [
    ['Thủng trong dòng sự kiện', 'Nếu thiếu sự kiện thì sổ không còn đầy đủ, mà thiếu thì im lặng.', 'audit phát hiện thủng và công bố ra một sự kiện riêng, nên phải theo dõi sự kiện đó.'],
    ['Xuất dữ liệu đi vòng qua chính sách', 'Một đường xuất mới được thêm ở chỗ khác mà không hỏi disclosure.', 'Mọi sink phải đăng ký, và việc giao dữ liệu đi qua đúng một cửa.'],
    ['Hủy khóa trong khi vẫn còn bản ghi cần đọc', 'Hủy khóa là không lấy lại được, nên hủy sai thì mất dữ liệu vĩnh viễn.', 'Tách rõ việc hủy khóa với việc xóa bản ghi, và giữ dấu kiểm toán cho từng lần hủy.'],
  ],
  stack: 'Ba service Hono trên Bun theo kiến trúc bounded context đóng, với Postgres và NATS, cổng 4085, 4088 và 4086.',
  live: (r) => `${fmt(r.evts)} sự kiện/giây được ghi sổ`,
};
