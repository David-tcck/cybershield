SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà signalflow sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'signalflow không giữ dữ liệu của riêng nó. Nó đọc Jira rồi dựng lại thành bốn cách nhìn: lộ trình theo Now, Next, Later, dòng thời gian dạng Gantt, danh sách đội và người, và danh sách thẻ chi tiết.',
  how: [
    'Lấy các epic đang chạy từ Jira cùng người phụ trách, người cùng làm, ngày bắt đầu, hạn và đội.',
    'Lộ trình xếp epic theo trạng thái: Now là Building, Next là Approved, Later là Proposed.',
    'Dòng thời gian vẽ các epic có ngày, kèm mốc hôm nay, và tự suy ra đúng hạn, sắp tới hạn hay đã trễ.',
    'Phần đội và thành viên hiện danh sách từng đội trong danh sách cho phép, kèm huy hiệu PDEV cho từng người.',
    'Di chuột lên một huy hiệu thì epic đó sáng lên ở cả dòng thời gian, bảng và thẻ.',
    'Thăm dò xác thực Jira ngay khi khởi động, nên sai khóa là biết ngay chứ không phải chờ người dùng mở trang.',
    'Cổng 3000 bị ghim từ bên ngoài repo, bởi bản khai triển khai, nên không đổi được.',
  ],
  use: [
    'Xem Initiative nào đang trễ hạn.',
    'Xem một người đang được phân vào những epic nào.',
  ],
  issues: [
    ['Jira giới hạn số lời gọi', 'Mỗi lần mở bảng là nhiều lời gọi ra Jira, nhiều người mở cùng lúc là chạm hạn mức.', 'Cache kết quả trong bộ nhớ với thời hạn ngắn. Dữ liệu lộ trình không cần tươi theo giây.'],
    ['Jira chậm là bảng chậm theo', 'Không có cơ sở dữ liệu riêng nên không có gì để phục vụ khi Jira chậm.', 'Giữ bản chụp gần nhất trong bộ nhớ và hiện kèm thời điểm lấy, thay vì để trang trống.'],
    ['Trường tùy biến đổi mã là bảng vỡ', 'Người cùng làm đọc từ customfield_10176, một mã riêng của site này.', 'Giữ mã trường ở một chỗ duy nhất trong cấu hình, và báo lỗi rõ khi không đọc được.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
