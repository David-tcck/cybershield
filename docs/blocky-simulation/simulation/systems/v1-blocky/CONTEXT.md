# CONTEXT: mô phỏng 3D "Blockbrain v1 (blocky) trên một cụm Kubernetes" (đọc trước khi sửa bất cứ thứ gì)

Trang này mô phỏng đường đi của một request qua một cụm Kubernetes chạy blocky, backend v1 của
nền tảng chatbot doanh nghiệp gắn knowledge base. Mục tiêu là hình dung nhanh kiến trúc hiện tại
và các nút thắt của nó.

File sinh ra là `docs/simulation-3d/v1-blocky.html`, **không sửa tay**. Sửa trong
`docs/simulation/systems/v1-blocky/` rồi chạy:

```
node docs/simulation/build.mjs --only v1-blocky   # build + kiểm tra tĩnh
node docs/simulation/verify.mjs v1-blocky         # mở bằng Chrome thật và kiểm tra
node docs/simulation/build.mjs --check            # chỉ kiểm tra, mọi trang
```

Trang này là một trong các hệ thống của bộ mô phỏng. Trang nền tảng là `docs/simulation-3d.html`,
và trang chủ liệt kê mọi hệ thống là `docs/simulation-3d/index.html`.

## 0. Tên gọi

Dùng đúng tên trong repo, không đặt tên mới:

- **Blockbrain** là tên sản phẩm. **blocky** là tên package backend v1 (`packages/blocky`).
- **Không có thành phần nào tên là "AIE"**. Phần "máy AI" nằm ở hai chỗ khác nhau:
  **textract** nạp tài liệu (bóc chữ, cắt đoạn, tạo vector), còn các chuỗi QA trong **blocky**
  trả lời câu hỏi (viết lại câu hỏi, tìm, xếp hạng lại, sinh câu trả lời).
- Hai luồng đó được viết chi tiết ở hai mục giới thiệu
  `systems/v1-blocky/modules/00-overview/intro/052-flow-upload.html` và `054-flow-question.html`.
- Văn bản người đọc không dùng gạch dài, gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.
  Thay bằng dấu hai chấm, dấu chấm, dấu phẩy hoặc ngoặc đơn.

## 1. Hai điều phải giữ đúng trong mọi lần sửa

**Một cụm phục vụ rất nhiều tenant, không phải một.** Ranh giới của cụm là môi trường và chủ quyền
dữ liệu. Bên trong một cụm: pod blocky dùng chung cho mọi tenant, chỉ dữ liệu là tách riêng
(Mongo một database mỗi tenant, Postgres một schema mỗi tenant). Đừng vẽ hay viết ngược lại.

**Mọi con số là giả định.** Repo không chứa số đo nào về request mỗi giây, độ trễ, hay kích thước
pool. Mọi hằng số trong `model.js` phải có chú thích "GIẢ ĐỊNH". Chỉ được ghi là số đo khi người
dùng cung cấp số thật kèm điều kiện đo.

## 2. Cách làm việc: review trong trình duyệt, rồi sửa đúng một module

1. Mở `docs/simulation-3d/v1-blocky.html`, bấm vào một khối, đọc bảng chi tiết.
2. Ghi ghi chú vào ô review ở cuối bảng (tự lưu trong trình duyệt).
3. Bấm "Sao chép prompt", dán vào một phiên AI mới.
4. Phiên đó chỉ được sửa thư mục của module đó, rồi chạy lại build.

## 3. Bản đồ module

Thứ tự thư mục quyết định thứ tự tầng của mô hình và chiều trái sang phải của cảnh 3D.

| Thư mục | Khóa | Là gì |
|---|---|---|
| `01-client` | `client` | Người dùng và các mặt tiền gọi vào |
| `02-ingress` | `ingress` | Cloudflare và Ingress controller, giới hạn tốc độ |
| `03-tyk` | `tyk` | API gateway, quota theo tenant |
| `04-auth` | `auth` | Zitadel, kiểm token và nội soi |
| `05-tenant` | `tenant` | Phân giải tenant thành database và schema |
| `06-blocky` | `blocky` | Pod blocky, monolith FastAPI dùng chung |
| `07-mongo` | `mongo` | MongoDB, một database mỗi tenant |
| `08-postgres` | `postgres` | PostgreSQL, một schema mỗi tenant, tìm kiếm vector |
| `09-litellm` | `litellm` | LiteLLM, cửa duy nhất ra mọi LLM |
| `10-textract` | `textract` | Nạp tài liệu, bất đồng bộ |
| `11-telemetry` | `telemetry` | Alloy, Loki, Grafana |
| `00-overview` | không có khóa | Chỉ chứa các mục giới thiệu |

## 4. Mỗi file trong một module làm gì

| File | Bắt buộc | Nội dung |
|---|---|---|
| `info.js` | có | `SHORT.<khóa>` và `INFO.<khóa>` với các trường `title`, `tag`, `role`, `how[]`, `use[]`, `issues[[tên, nguyên nhân, cách xử lý]]`, `stack`, `live(r)` |
| `io.js` | có | `INFO.<khóa>.io` với `in`, `out`, `examples`. Thụt lề đúng hai dấu cách, build kiểm tra điều này |
| `scene.js` | có | Khối 3D, gọi `box()`, `link()`, có thể đẩy vào `LANE_NODES` |
| `model.js` | nếu cần | `Object.assign(P, {...})` khai tham số, `STAGES.push(...)` thêm một tầng |
| `ui.js` | nếu cần | `HUDS.push(...)` cập nhật số liệu, `STORIES.push(...)` trả câu diễn giải |
| `controls.html` | nếu cần | Thanh trượt và công tắc, chỉ cần `data-param`, không viết JS |
| `stats.html` | nếu cần | Các dòng số liệu, `ui.js` của chính module điền giá trị |
| `intro/NNN-id.html` | nếu cần | Một `<section>` của bảng giới thiệu |

## 5. Hợp đồng dòng chảy `f` giữa các module

Mỗi tầng nhận `f` và sửa nó. Thêm trường mới thì **phải ghi vào bảng này**.

| Trường | Do tầng nào đặt | Nghĩa |
|---|---|---|
| `inn` | lõi | Request mỗi giây tới cụm |
| `rest` | mọi tầng | Phần còn đi tiếp |
| `blocked` | ingress, tyk | Bị chặn vì giới hạn tốc độ hoặc quota |
| `quotaHit` | tyk | Phần bị quota tenant chặn |
| `unauth` | auth | Token hỏng hoặc hết hạn |
| `introspect` | auth | Lượt thật sự gọi sang Zitadel |
| `tenantMiss` | tenant | Không phân giải được tenant |
| `hotShare` | tenant | Phần lưu lượng của tenant ồn ào |
| `pods`, `cap`, `util`, `overflow` | blocky | Số pod sau co giãn, sức xử lý, mức dùng, phần quá tải |
| `cached` | blocky | Trả từ bộ nhớ tạm, không xuống database |
| `db` | blocky | Phần thật sự xuống database, các tầng sau dùng |
| `mongoQ`, `mongoCap`, `mongoOver` | mongo | Truy vấn, sức chứa pool, phần vượt |
| `pgQ`, `pgCap`, `pgOver` | postgres | Như trên, truy vấn vector tính nặng gấp 5 |
| `llm`, `llmFail` | litellm | Lượt gọi mô hình, và phần hỏng khi LiteLLM chết |
| `ingest` | textract | Công việc nạp tài liệu mỗi giây |
| `logLines` | telemetry | Dòng log mỗi giây |
| `failed`, `wait` | nhiều tầng | Cộng dồn phần hỏng và độ trễ xếp hàng |
| `served` | lõi | Đặt sau mọi tầng, bằng `rest` |

Lõi còn cho dùng: `P` (tham số), `S` (trạng thái, `S.laneQ` là mức chiếm chỗ từng làn tenant),
`V` và `MAX_LANES` (số làn), `X` (tọa độ), `box()`, `link()`, `label()`, `fmt()`, `nf`, `cls()`,
`setBar()`, `fmtWait()`, `cRed`, `cGreen`.

## 6. Quy tắc nội dung

- Không bịa benchmark, khách hàng hay sự cố. Dữ liệu ví dụ dùng tên miền `.example`.
- Không đưa mật khẩu, khóa, tên miền nội bộ hay dữ liệu người dùng thật vào file.
- Mỗi mục trong `issues` phải có nguyên nhân và cách xử lý làm được thật.
- Không dùng dấu gạch ngang dài hay dấu chấm phẩy làm dấu ngăn trong câu tiếng Việt.
- Viết câu ngắn, cụ thể.

## 7. Đã chốt và còn mở

**Đã chốt:** phạm vi chỉ blocky và hạ tầng của nó, không vẽ khoảng hai mươi service v2 chạy cùng
cụm. Mọi số liệu là giả định.

**Còn mở:** số đo thật từ Grafana cho request mỗi giây, số pod, kích thước pool, độ trễ p95. Khi
có, sửa giá trị mặc định trong `model.js` của từng module và bỏ chú thích giả định.

## 8. Cấu trúc thư mục

```
docs/simulation-3d/v1-blocky.html   file sinh ra, không sửa tay
docs/simulation/
  build.mjs                         ghép và kiểm tra tĩnh
  verify.mjs                        mở từng trang bằng Chrome thật
  gen.mjs                           sinh thư mục systems/ từ specs/
  kit/                              lõi và khung trang dùng chung cho mọi hệ thống
  systems/v1-blocky/
    CONTEXT.md                      file này
    system.js                       khai báo hệ thống (tham số, camera, trục x)
    scene.js, scenarios.js          khung cảnh chung và các kịch bản
    controls.html, stats.html       phần điều khiển và bảng số
    modules/NN-<khóa>/              mỗi thành phần một thư mục
```

`v1-blocky` là hệ thống duy nhất viết tay. Mọi hệ thống khác sinh ra từ `specs/<khóa>.mjs`,
nên sửa trong `systems/` của chúng sẽ bị ghi đè.
