// Khối 3D của module, đường nối từ PostgreSQL và màu theo giao diện.
THEME.dark.console = 0xe6edf3; THEME.light.console = 0x475569;
const consoleBox = box('console', 'API + Grafana', 'Gin · dashboard · thông báo', X.ui, 0, 0, 5, 7, 12, 0xe6edf3);
link(new THREE.Vector3(X.alerts + 4, 0, 0), new THREE.Vector3(X.ui - 3, 0, 0));
THEME_HOOKS.push((t) => { consoleBox.material.color.setHex(t.console); consoleBox.children[0].material.color.setHex(t.console); });
