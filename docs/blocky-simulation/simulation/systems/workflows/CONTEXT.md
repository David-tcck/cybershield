# CONTEXT: mô phỏng 3D "bên trong workflows" (đọc trước khi sửa)

Trang này vẽ BÊN TRONG một service, không phải toàn nền tảng. Muốn xem bức tranh toàn hệ thống thì
mở `docs/simulation-3d.html`.

## 0. File sinh ra, đừng sửa tay

```
docs/simulation/specs/workflows.mjs      ← bản mô tả, SỬA Ở ĐÂY
docs/simulation/specs/_service-kit.mjs  ← khuôn chung của mọi trang service
docs/simulation/systems/workflows/       ← do gen.mjs sinh ra, SỬA TAY SẼ BỊ GHI ĐÈ
docs/simulation-3d/workflows.html        ← do build.mjs sinh ra
```

Sửa xong chạy:

```
node docs/simulation/gen.mjs workflows
node docs/simulation/build.mjs --only workflows
node docs/simulation/verify.mjs workflows
```

## 1. Sự thật về service này (đọc từ mã nguồn)

- Package: `packages/workflows/`
- Cổng khi chạy máy cá nhân: `4083`
- Nhãn `deploy` trong Loki: `botticelli-workflows`
- Nhóm đường dẫn: `/api/v1/workflows`, `/api/v1/workflows/:workflowId/nodes`, `/api/v1/workflows/:workflowId/edges`, `/api/v1/workflows/:workflowId/allowed-users`, `/api/v1/workflows/:workflowId/allowed-groups`, `/api/v1/workflows/:workflowId/completion-webhook`, `/api/v1/workflows/:workflowId/doctor`, `/api/v1/workflow-approvals`, `/api/v1/workflow-secrets`, `/api/v1/workflow-variables`, `/api/v1/workflow-settings`, `/api/v1/workflow-permissions`, `/_internal/workers`
- Bảng chính: `workflows`, `workflow_triggers`, `workflow_completion_webhooks`, `workflow_authz_sweeps`, `owned`, `other`
- Công bố sự kiện: `ai.blockbrain.workflows.workflow-created.v1`
- Nghe sự kiện: (không)
- Phụ thuộc: mastra-operators, knowledge-service, sandboxes, OpenFGA, Restate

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
