// Khối 3D: Zitadel đứng ngoài đường chính, nối lên từ điểm kiểm token.
const authBox = box('auth', 'Zitadel', 'kiểm token · nội soi', X.auth, 0, 0, 3, 8, 34, 0x34d399);
box('auth', 'JWKS', 'kiểm chữ ký, không gọi mạng', X.auth, 17, -16, 7, 3.4, 6, 0x94a3b8);
link(new THREE.Vector3(X.auth, 4, -12), new THREE.Vector3(X.auth, 15, -16));
