INFO.app.io = {
  in: [
    ['Yêu cầu đăng ký tổ chức', 'Từ quy trình cấp phát'],
    ['Lệnh đình chỉ hoặc khôi phục', 'Từ back-office'],
    ['Sự kiện từ access', 'Người dùng bị vô hiệu hóa hoặc gỡ khỏi nhóm'],
  ],
  out: [
    ['orgId', 'Mã bất biến của một tổ chức'],
    ['Sự kiện vòng đời tổ chức', 'Đăng ký, nhận nuôi, đình chỉ, khôi phục, nối nhà cung cấp danh tính'],
  ],
  examples: [
    { title: 'Đăng ký một tổ chức mới', in: '{ "name": "Công ty giả lập", "idpOrg": "zitadel-org-giả-lập" }', out: '{ "orgId": "org_41d2", "state": "registered" }\nSUBJECT ai.blockbrain.iam.organisation-registered.v1' },
  ],
};
