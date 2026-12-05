// Khối 3D: nhánh log chạy phía sau và thấp hơn đường chính, cho thấy nó tách khỏi dòng chảy của request.
const alloyBox = box('telemetry', 'Alloy', 'một bản trên mỗi máy chủ', X.tel, -18, -30, 6, 4, 22, 0x22c55e);
box('telemetry', 'Loki', 'chỉ mục nhãn · nén nội dung', X.tel + 26, -18, -30, 10, 4, 10, 0x94a3b8);
box('telemetry', 'Grafana', 'hiển thị · cảnh báo · phân quyền', X.tel + 50, -18, -30, 11, 4, 10, 0x94a3b8);
link(new THREE.Vector3(X.tel + 4, -18, -30), new THREE.Vector3(X.tel + 20, -18, -30));
link(new THREE.Vector3(X.tel + 32, -18, -30), new THREE.Vector3(X.tel + 44, -18, -30));
link(new THREE.Vector3(X.blocky, -5, 0), new THREE.Vector3(X.tel, -16, -28));
