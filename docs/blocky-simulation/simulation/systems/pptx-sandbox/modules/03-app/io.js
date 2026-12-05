INFO.app.io = {
  in: [
    ['Lệnh của agent', 'Qua Kubernetes exec'],
    ['Mẫu và dữ liệu', 'Tự tải về bằng URL ký sẵn'],
  ],
  out: [
    ['Tệp pptx', 'Tự tải lên bằng URL ký sẵn'],
    ['Ảnh xem trước', 'Dựng bằng LibreOffice và poppler'],
  ],
  examples: [
    { title: 'Chạy một bước của đường ống bố cục cố định', in: 'kubectl exec (WebSocket)\npython /mnt/skills/pptx/scripts/template_fill_pptx/fill.py plan.json', out: '{ "slides": 12, "mode": "fixed-layout", "theme": "giữ nguyên của mẫu" }' },
  ],
};
