SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà coding-sandbox sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'Đây không phải service mà là một ảnh chạy một lần rồi thoát. Thiết kế của nó gần như toàn bộ là về việc giới hạn những gì agent chạm được: nó không cầm token GitHub, không tự đẩy lên nhánh làm việc, và không tin vào bản checkout mà agent có thể sửa.',
  how: [
    'Đọc mô tả việc của mình từ relay.',
    'Lấy mã nguồn qua relay git của mastra. Relay gắn token cài đặt GitHub App, nên pod không bao giờ cầm token đó.',
    'Relay chỉ nhận đẩy lên nhánh chờ của tác vụ, hoặc đẩy commit đã duyệt lên nhánh atrio/ của tác vụ.',
    'Với việc xem xét mã, nó lấy thêm pull request mà chỉ thị nêu tên và ghi thay đổi so với nhánh gốc ra .atrio/review.diff, vì lượt xem xét không cho OpenCode một shell nào.',
    'Chạy opencode acp và điều khiển qua Agent Client Protocol.',
    'Lời gọi mô hình của OpenCode đi qua relay LLM của mastra rồi tới LiteLLM, dưới danh nghĩa chính người yêu cầu, nên tính vào Compute Block của người đó.',
    'Hỏi relay theo kiểu chờ dài để nhận tin điều khiển và chuyển cho OpenCode giữa các lượt nhắc.',
    'Với việc sửa, nó commit một lần với người dùng là đồng tác giả, đẩy lên nhánh chờ nơi GitHub không chạy workflow nào, rồi chờ người dùng duyệt chính commit đó.',
    'Người dùng xem diff do chính GitHub dựng, không phải diff do pod viết. Duyệt xong mới đẩy nhánh làm việc và mastra mở pull request nháp.',
    'Nhánh gốc, remote và tác giả lấy từ bộ nhớ của chính nó hoặc từ lần lấy mới, không bao giờ lấy từ bản checkout mà agent có thể sửa.',
    'Thông tin đăng nhập duy nhất của nó là TASK_TOKEN, chỉ dùng được cho đúng tác vụ này trong lúc nó chạy.',
    'OpenCode và bản checkout đi tới relay qua một relay cục bộ ở 127.0.0.1 tự gắn token, nên môi trường của agent không mang token.',
  ],
  use: [
    'Người dùng nhờ Atrio sửa một lỗi, xem commit, duyệt, rồi nhận pull request nháp.',
    'Người dùng nhờ Atrio xem xét một pull request đang mở.',
  ],
  issues: [
    ['Agent tự ý đẩy mã lên nhánh thật', 'Đây là rủi ro rõ nhất khi để một agent cầm git.', 'Đẩy lên nhánh chờ nơi GitHub không chạy workflow, và chỉ đẩy nhánh làm việc sau khi người dùng duyệt đúng commit đó.'],
    ['Agent sửa chính thứ dùng để kiểm tra nó', 'Nếu nhánh gốc hay remote lấy từ bản checkout thì agent sửa được chúng.', 'Lấy từ bộ nhớ riêng hoặc từ lần fetch mới, không bao giờ từ bản checkout.'],
    ['Rò token GitHub', 'Pod chạy mã do mô hình sinh ra, nên token nằm trong pod là token đã mất.', 'Pod không bao giờ cầm token. Relay gắn token, và relay cục bộ ở 127.0.0.1 giữ TASK_TOKEN khỏi môi trường của agent.'],
    ['Việc chạy rất lâu', 'Một tác vụ lập trình kéo dài nhiều phút tới hàng chục phút.', 'Một pod cho mỗi tác vụ, và chờ dài để nhận tin điều khiển thay vì giữ kết nối mở.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
