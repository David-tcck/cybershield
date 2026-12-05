INFO.automation.io = {
  in: [
    ['Kích hoạt', 'Theo lịch, theo webhook, hoặc do agent gọi'],
    ['Định nghĩa workflow', 'Nút, cạnh, biến, bí mật'],
  ],
  out: [
    ['Kết quả từng bước', 'Lưu lại để xem lại và chạy tiếp'],
    ['Webhook báo xong', 'Gọi về hệ thống của khách hàng'],
  ],
  examples: [
    { title: 'Chạy một workflow hai bước', in: 'POST /api/v1/workflows/wf_3b7a/runs\n{ "input": { "kbId": "kb_55a1" } }', out: '{ "runId": "run_91c2", "status": "running",\n  "steps": [ { "id": "n1", "type": "kb_search", "state": "done" }, { "id": "n2", "type": "approval", "state": "waiting" } ] }' },
  ],
};
