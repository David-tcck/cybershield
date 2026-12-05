// Khối 3D của module và đường nối từ detection-worker. Cùng một database với module store, khác bảng.
const alertBox = box('alerts', 'PostgreSQL', 'alert, rule · pgvector', X.alerts, 0, 0, 7, 8, 12, 0xf97316);
link(new THREE.Vector3(X.det + 2, 0, 0), new THREE.Vector3(X.alerts - 4, 0, 0));
