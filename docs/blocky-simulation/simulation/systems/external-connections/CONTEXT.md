# CONTEXT: mô phỏng 3D "bên trong external-connections" (đọc trước khi sửa)

Trang này vẽ BÊN TRONG một service, không phải toàn nền tảng. Muốn xem bức tranh toàn hệ thống thì
mở `docs/simulation-3d.html`.

## 0. File sinh ra, đừng sửa tay

```
docs/simulation/specs/external-connections.mjs      ← bản mô tả, SỬA Ở ĐÂY
docs/simulation/specs/_service-kit.mjs  ← khuôn chung của mọi trang service
docs/simulation/systems/external-connections/       ← do gen.mjs sinh ra, SỬA TAY SẼ BỊ GHI ĐÈ
docs/simulation-3d/external-connections.html        ← do build.mjs sinh ra
```

Sửa xong chạy:

```
node docs/simulation/gen.mjs external-connections
node docs/simulation/build.mjs --only external-connections
node docs/simulation/verify.mjs external-connections
```

## 1. Sự thật về service này (đọc từ mã nguồn)

- Package: `packages/external-connections/`
- Cổng khi chạy máy cá nhân: `4084`
- Nhãn `deploy` trong Loki: `botticelli-external-connections`
- Nhóm đường dẫn: (không gắn router theo nhóm)
- Bảng chính: (không có bảng riêng đáng kể)
- Công bố sự kiện: `ai.blockbrain.external-connections.connection-authorized.v1`, `ai.blockbrain.external-connections.connection-enabled.v1`, `ai.blockbrain.external-connections.connection-disabled.v1`, `ai.blockbrain.external-connections.connection-revoked.v1`, `ai.blockbrain.external-connections.connection-needs-reauth.v1`, `ai.blockbrain.external-connections.consenter-removed.v1`, `ai.blockbrain.external-connections.registration-client-repointed.v1`
- Nghe sự kiện: `ai.blockbrain.events.published-digest.v1`
- Phụ thuộc: nhà cung cấp OAuth bên ngoài, data-keys

## 2. Điều phải giữ đúng

**Mọi con số là giả định.** Repo không chứa số đo nào về lời gọi mỗi giây, độ trễ, số bản chạy hay
kích thước pool. Chỉ được ghi là số đo khi người dùng đưa số thật kèm điều kiện đo.

**Chỉ vẽ cái repo có.** Không thêm tầng, bảng hay sự kiện mà mã nguồn không có. Phần nào là đề xuất
thì phải ghi rõ là đề xuất.

## 3. Hợp đồng dòng chảy `f`

| Trường | Do tầng nào đặt | Nghĩa |
|---|---|---|
| `inn` | kit | Lời gọi mỗi giây vào service |
| `rest` | mọi tầng | Phần còn đi tiếp |
| `badReq` | http | Bị trả 400 vì dữ liệu không hợp lệ |
| `unauth` | auth | Token hỏng hoặc hết hạn |
| `denied` | authz | Bị từ chối quyền |
| `work`, `cap`, `util`, `pods` | app | Đơn vị việc, sức xử lý, mức dùng, số bản chạy |
| `dbQ`, `dbCap`, `dbOver` | store | Truy vấn, sức chứa pool, phần vượt |
| `evts` | bus | Sự kiện công bố mỗi giây |
| `calls`, `outFail` | out | Lời gọi ra và phần hỏng |
| `logLines` | obs | Dòng log mỗi giây |
| `failed`, `wait` | nhiều tầng | Cộng dồn phần hỏng và độ trễ xếp hàng |
| `served` | kit | Đặt sau mọi tầng, bằng `rest` |

## 4. Quy tắc nội dung

- Không bịa benchmark, khách hàng hay sự cố. Ví dụ dùng dữ liệu giả lập và tên miền `.example`.
- Không đưa secret, tên miền nội bộ hay dữ liệu thật vào file.
- Mỗi mục trong `issues` phải có nguyên nhân và cách xử lý làm được thật.
- Tiếng Việt, câu ngắn. Không dùng gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.
