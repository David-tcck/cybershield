# CONTEXT: mô phỏng 3D "bên trong iam" (đọc trước khi sửa)

Trang này vẽ BÊN TRONG một service, không phải toàn nền tảng. Muốn xem bức tranh toàn hệ thống thì
mở `docs/simulation-3d.html`.

## 0. File sinh ra, đừng sửa tay

```
docs/simulation/specs/iam.mjs      ← bản mô tả, SỬA Ở ĐÂY
docs/simulation/specs/_service-kit.mjs  ← khuôn chung của mọi trang service
docs/simulation/systems/iam/       ← do gen.mjs sinh ra, SỬA TAY SẼ BỊ GHI ĐÈ
docs/simulation-3d/iam.html        ← do build.mjs sinh ra
```

Sửa xong chạy:

```
node docs/simulation/gen.mjs iam
node docs/simulation/build.mjs --only iam
node docs/simulation/verify.mjs iam
```

## 1. Sự thật về service này (đọc từ mã nguồn)

- Package: `packages/iam/`
- Cổng khi chạy máy cá nhân: `4093`
- Nhãn `deploy` trong Loki: `botticelli-iam`
- Nhóm đường dẫn: `/`
- Bảng chính: (không có bảng riêng đáng kể)
- Công bố sự kiện: `ai.blockbrain.iam.organisation-registered.v1`, `ai.blockbrain.iam.organisation-adopted.v1`, `ai.blockbrain.iam.organisation-suspended.v1`, `ai.blockbrain.iam.organisation-reinstated.v1`, `ai.blockbrain.iam.identity-provider-linked.v1`, `ai.blockbrain.iam.credential-refused.v1`, `ai.blockbrain.iam.organisation-provisioning-retried.v1`
- Nghe sự kiện: `ai.blockbrain.access.user-deactivated.v1`, `ai.blockbrain.access.membership-removed.v1`
- Phụ thuộc: (không gọi service nào khác)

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
