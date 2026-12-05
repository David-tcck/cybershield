SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà sandboxes sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'sandboxes quyết định khi nào một người có môi trường chạy riêng, môi trường đó sống bao lâu, và khi nào nó bị thu hồi. Mỗi người một pod gVisor, dựng theo yêu cầu, và service này relay từng byte giữa người dùng với pod chứ không để ai nói thẳng với pod.',
  how: [
    'Dựng một pod gVisor cho mỗi người khi có yêu cầu đầu tiên, không dựng sẵn.',
    'Relay từng byte giữa bên gọi và pod, nên pod không lộ ra ngoài.',
    'Quét pod khi nhàn rỗi, khi kẹt, hoặc khi quá hạn lưu.',
    'Có loại sandbox ngắn hạn cho một bước workflow, chỉ dành cho máy gọi máy.',
    'Công bố sự kiện khi sandbox sẵn sàng, dừng, hoặc bị hủy.',
    'Phần này vốn nằm trong eddy, nay tách ra thành service riêng nên eddy trở thành bên gọi.',
  ],
  use: [
    'Agent chạy một đoạn mã để tính toán rồi trả kết quả.',
    'Người dựng bot mở một phiên làm việc có tệp và dòng lệnh.',
    'Một bước workflow cần môi trường sạch chạy trong vài giây.',
  ],
  issues: [
    ['Sandbox bị bỏ quên vẫn chiếm tài nguyên', 'Pod dựng theo yêu cầu nhưng người dùng rời đi mà không ai dọn.', 'Quét theo nhàn rỗi, theo kẹt và theo hạn lưu, đúng như thiết kế của service.'],
    ['Pod dựng chậm làm người dùng chờ', 'Dựng theo yêu cầu nghĩa là lần đầu luôn tốn thời gian khởi động.', 'Báo trạng thái đang dựng cho người dùng thấy, và giữ pod sống thêm một lúc sau khi dùng xong.'],
    ['Mã trong sandbox với ra ngoài', 'Sandbox để chạy mã không tin cậy, nên đường ra mạng là rủi ro.', 'Chạy trên gVisor, relay qua service thay vì phơi pod, và giới hạn đường ra bằng chính sách mạng.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
