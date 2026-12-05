INFO.obs.io = {
  in: [
    ['Log của container', 'Từ mọi service đã triển khai'],
    ['Sự kiện dùng tài nguyên', 'Token, lượt gọi, chi phí'],
  ],
  out: [
    ['Kết quả truy vấn log', 'Theo môi trường và theo deployment'],
    ['Báo cáo mức dùng', 'Theo tenant, theo người dùng, theo bot'],
  ],
  examples: [
    { title: 'Lấy log của blocky trên môi trường dev', in: '{deploy="botticelli-blocky-blocky", env="htz-dev"} |= "error"', out: '2026-12-05T08:00:01Z  ERROR  tenant tnt_7a3c: không phân giải được knowledge base kb_55a1' },
  ],
};
