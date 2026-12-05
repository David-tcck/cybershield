INFO.app.io = {
  in: [
    ['Tên bố cục', 'Chỉ bố cục đã duyệt'],
    ['Tham số JSON', 'Dữ liệu thuần, không có mã'],
  ],
  out: [
    ['Tệp MP4', 'H.264, 1080p'],
    ['Tham chiếu media', 'Sau khi nộp lên media-server'],
  ],
  examples: [
    { title: 'Dựng một video giới thiệu', in: 'POST /render\n{ "composition": "blockbrain-product-demo", "inputProps": { "title": "Bản trình bày", "accent": "#1f3b73" } }', out: '{ "mediaId": "med_5b2", "durationSec": 37, "codec": "h264" }' },
  ],
};
