INFO.obs.io = {
  in: [
    ['Dòng log của tiến trình', 'Có cấu trúc, kèm tenant và mã lần gọi'],
  ],
  out: [
    ['Luồng log trong Loki', 'Lọc theo deploy và env'],
    ['Số đo', 'Cho bảng điều khiển và cảnh báo'],
  ],
  examples: [
    { title: 'Lấy log lỗi của service này trên dev', in: '{deploy="một container cho mỗi cuộc hội thoại, do mastra tạo", env="htz-dev"} |= "error"', out: '2026-12-05T08:00:01Z  ERROR  tenant tnt_7a3c: phụ thuộc không trả lời trong 3000 ms' },
  ],
};
