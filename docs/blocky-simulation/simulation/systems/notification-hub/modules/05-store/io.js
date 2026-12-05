INFO.store.io = {
  in: [
    ['Truy vấn đọc và ghi', 'Từ lớp ứng dụng, luôn kèm tenant'],
  ],
  out: [
    ['Hàng dữ liệu', 'Kết quả truy vấn'],
    ['Lỗi hết kết nối', 'Khi pool cạn'],
  ],
  examples: [
    { title: 'Một truy vấn có lọc tenant', in: 'SELECT * FROM MongoDB của blocky theo từng tenant, collection mapping_user WHERE tenant_id = \'tnt_7a3c\' LIMIT 20;', out: '20 hàng, thời gian thực thi khoảng vài mili giây (giả định)' },
  ],
};
