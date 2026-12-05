// Khối 3D: PostgreSQL và lớp PgBouncer đứng trước nó.
const pgBox = box('postgres', 'PostgreSQL', 'một schema mỗi tenant · vector', X.pg, 0, 0, 7, 10, 40, 0x22d3ee);
box('postgres', 'PgBouncer', 'chế độ giao dịch', X.pg - 11, 14, 0, 6, 3.2, 10, 0x94a3b8);
link(new THREE.Vector3(X.pg - 8, 12, 0), new THREE.Vector3(X.pg - 3, 5, 0));
