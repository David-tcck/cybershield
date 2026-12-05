INFO.app.io = {
  in: [
    ['Mô tả việc', 'Từ relay'],
    ['Tin điều khiển', 'Từ người dùng, qua relay'],
  ],
  out: [
    ['Commit trên nhánh chờ', 'Chờ người duyệt'],
    ['Kết quả hoặc lỗi', 'Rồi thoát'],
  ],
  examples: [
    { title: 'Một lượt xem xét không nêu pull request', in: 'TASK_ID=tsk_7c2, kiểu review, chỉ thị không nêu PR', out: '{ "failed": true, "stage": "checkout", "reason": "review names no pull request" }' },
  ],
};
