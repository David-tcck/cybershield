# CONTEXT: mô phỏng 3D "bên trong analytics-service" (đọc trước khi sửa)

Trang này vẽ BÊN TRONG một service, không phải toàn nền tảng. Muốn xem bức tranh toàn hệ thống thì
mở `docs/simulation-3d.html`.

## 0. File sinh ra, đừng sửa tay

```
docs/simulation/specs/analytics-service.mjs      ← bản mô tả, SỬA Ở ĐÂY
docs/simulation/specs/_service-kit.mjs  ← khuôn chung của mọi trang service
docs/simulation/systems/analytics-service/       ← do gen.mjs sinh ra, SỬA TAY SẼ BỊ GHI ĐÈ
docs/simulation-3d/analytics-service.html        ← do build.mjs sinh ra
```

Sửa xong chạy:

```
node docs/simulation/gen.mjs analytics-service
node docs/simulation/build.mjs --only analytics-service
node docs/simulation/verify.mjs analytics-service
```

## 1. Sự thật về service này (đọc từ mã nguồn)

- Package: `packages/analytics-service/`, nhóm sở hữu `@governance`
- Cổng khi chạy máy cá nhân: `4070`
- Nhãn `deploy` trong Loki: `botticelli-analytics-service`
- Nhóm đường dẫn: `/api/v1/usage`, `/api/v1/usage-events`, `/api/v1/usage-summary`, `/api/v1/usage-corrections`, `/api/v1/read-model`, `/api/v1/internal/cb-limit`, `/api/v1/admin`, `/cb-limit/default`, `/cb-limit/bots`, `/cb-limit/api-keys`, `/cb-limit/cost-center`, `/cb-limit/bot-warnings`
- Bảng chính: `model_price_book`, `cb_pricing_settings`, `cb_alert_notification_config`, `cb_bot_alert_notification_config`, `cb_cost_center_remote_config`, `user_cost_center_sync_state`, `user_division_sync_state`
- Công bố sự kiện: (không)
- Nghe sự kiện: `ai.blockbrain.analytics.token-usage.v1`, `ai.blockbrain.analytics.invocation.v1`, `ai.blockbrain.analytics.reporting-rollup-completed.v1`
- Phụ thuộc: blocky (tên người dùng, miền tenant, nhóm), notification-hub, access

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
