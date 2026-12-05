INFO.app.io = {
  in: [
    ['Yêu cầu mở sandbox', 'Kèm danh tính người dùng hoặc bối cảnh máy'],
    ['Dòng byte', 'Lệnh, tệp, phiên dòng lệnh'],
  ],
  out: [
    ['Sandbox sẵn sàng', 'Kèm mã phiên'],
    ['Dòng byte trả về', 'Kết quả lệnh, nội dung tệp'],
    ['Sự kiện vòng đời', 'Sẵn sàng, dừng, bị hủy'],
  ],
  examples: [
    { title: 'Mở một sandbox cho một người dùng', in: 'POST /sandboxes\n{ "ownerId": "usr_19b4", "purpose": "builder" }', out: '{ "sandboxId": "sbx_61a7", "state": "ready", "idleTimeoutSeconds": 900 }\nSUBJECT ai.blockbrain.agent-execution.sandbox-ready.v1' },
  ],
};
