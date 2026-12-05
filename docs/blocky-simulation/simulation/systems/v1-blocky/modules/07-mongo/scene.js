// Khối 3D: MongoDB, vẽ kèm vài database tenant xếp chồng để thấy ý tưởng một tenant một database.
const mongoBox = box('mongo', 'MongoDB', 'một database mỗi tenant', X.mongo, 0, 0, 7, 10, 40, 0x4ade80);
box('mongo', 'master', 'sổ đăng ký tenant', X.mongo, 18, -17, 8, 3.2, 6, 0x94a3b8);
link(new THREE.Vector3(X.mongo, 5, -14), new THREE.Vector3(X.mongo, 16, -17));
