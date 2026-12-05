INFO.app.io = {
  in: [
    ['Định nghĩa workflow', 'Nút, cạnh, biến, bí mật'],
    ['Kích hoạt', 'Theo lịch, theo webhook, hoặc do người bấm'],
  ],
  out: [
    ['Trạng thái từng bước', 'Lưu lại để xem lại và chạy tiếp'],
    ['Webhook báo xong', 'Gọi về hệ thống khách hàng'],
    ['Sự kiện workflow-created', 'Cho bối cảnh khác biết'],
  ],
  examples: [
    { title: 'Chạy một workflow hai bước', in: 'POST /api/v1/workflows/wf_3b7a/runs\n{ "input": { "kbId": "kb_55a1" } }', out: '{ "runId": "run_91c2", "status": "running",\n  "steps": [ { "id": "n1", "type": "kb_search", "state": "done" }, { "id": "n2", "type": "approval", "state": "waiting" } ] }' },
  ],
};
