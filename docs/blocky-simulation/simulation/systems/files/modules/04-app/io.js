INFO.app.io = {
  in: [
    ['Tệp tải lên', 'Kèm tenant và người tải'],
    ['Yêu cầu kiểm an toàn', 'Trước khi một bối cảnh khác đọc tệp'],
  ],
  out: [
    ['Mã tệp và siêu dữ liệu', 'Kích thước, loại, băm'],
    ['Phán đoán an toàn', 'An toàn để đọc hay không, kèm lý do'],
  ],
  examples: [
    { title: 'Kiểm một tệp nén trước khi đọc', in: 'POST /files/fil_22c8/safety-check', out: '{ "safe": false, "reason": "tỉ lệ bung quá trần cho phép", "nestedLevels": 7 }' },
  ],
};
