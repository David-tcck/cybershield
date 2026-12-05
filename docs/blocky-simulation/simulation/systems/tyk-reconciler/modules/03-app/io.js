INFO.app.io = {
  in: [
    ['Danh sách Service', 'Từ Kubernetes informer'],
    ['OpenAPI', 'Từ chính mỗi service'],
  ],
  out: [
    ['Định nghĩa API', 'Đẩy vào Tyk admin API'],
    ['Lệnh nạp lại', 'Đúng một lần cho mỗi lượt có thay đổi'],
  ],
  examples: [
    { title: 'Một lượt đồng bộ không có gì đổi', in: 'resync tick (60s)\n12 Service có nhãn expose=true', out: '{ "upserts": 0, "deletes": 0, "reload": false, "reason": "hash-unchanged" }' },
  ],
};
