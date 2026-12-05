// Khối 3D của module: Alloy ở đầu dòng chảy, và Loki (đường log sẵn có) phía trên.
const alloyBox = box('alloy', 'Alloy', 'thu log · lọc · rẽ nhánh', X.edge, 0, 0, 3, 9, 38, 0xfbbf24);
box('alloy', 'Loki (sẵn có)', 'toàn bộ log, như cũ', X.edge, 20, -18, 8, 4, 7, 0x94a3b8);
link(new THREE.Vector3(X.edge, 5, -10), new THREE.Vector3(X.edge, 18, -18));
