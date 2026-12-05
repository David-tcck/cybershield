INFO.tools.io = {
  in: [
    ['Quyết định của mô hình', 'Mô hình chọn công cụ và tham số'],
    ['Danh mục công cụ', 'Từ integrations, theo tenant'],
  ],
  out: [
    ['Kết quả công cụ', 'Đưa lại cho mô hình để đi tiếp'],
    ['Lỗi công cụ', 'Kèm lời giải thích để agent nói lại cho người dùng'],
  ],
  examples: [
    { title: 'Agent gọi công cụ tra tri thức', in: '{ "tool": "kb_search", "args": { "kbId": "kb_55a1", "query": "nghỉ phép năm" } }', out: '{ "hits": 4, "topScore": 0.83, "sources": [ { "doc": "so-tay-nhan-su.pdf", "page": 12 } ] }' },
  ],
};
