// Khối 3D: điểm phân giải tenant, và sổ đăng ký master.tenant đặt phía trên.
const tenantBox = box('tenant', 'Phân giải tenant', 'token → database + schema', X.tenant, 0, 0, 3.2, 8, 34, 0xf472b6);
box('tenant', 'master.tenant', 'sổ đăng ký mọi tenant', X.tenant, 17, 15, 9, 3.4, 6, 0x94a3b8);
link(new THREE.Vector3(X.tenant, 4, 12), new THREE.Vector3(X.tenant, 15, 15));
