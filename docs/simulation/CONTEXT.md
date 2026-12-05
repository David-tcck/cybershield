# CONTEXT — Mô phỏng 3D CyberShield cho Blocky (đọc file này trước khi sửa bất cứ thứ gì)

CyberShield ở đây là **dự án nội bộ của Blocky**: phát hiện tấn công theo thời gian thực cho mọi tenant, dùng log sẵn có. Người dùng duy nhất là đội vận hành của Blocky. Đây là **bản gọn, là thiết kế đề xuất, chưa triển khai**.

File người dùng mở là `docs/simulation-3d.html`. Đó là **file sinh ra**; không sửa trực tiếp.
Nguồn nằm trong `docs/simulation/`, chia thành **module độc lập**: mỗi thành phần của hệ thống là một thư mục riêng.

## 1. Cách làm việc: review trong trình duyệt → prompt → sửa đúng một module

1. Mở `docs/simulation-3d.html`, bấm vào một khối (hoặc chọn ở mục "Giải thích từng phần").
2. Cuối bảng chi tiết có ô **"Review và prompt sửa module này"**. Ghi điều cần sửa; ghi chú tự lưu trong trình duyệt (localStorage, khóa `cybershield-sim-review`).
3. Bấm **"Sao chép prompt"** rồi dán vào một phiên Claude đang mở thư mục dự án. Prompt đã ghi sẵn thư mục module được phép sửa.
4. Nút **"Review: N"** trên thanh công cụ sao chép một prompt gồm mọi ghi chú, chia theo module.
5. Mọi mục trong bảng chi tiết đều thu gọn được (bấm tiêu đề, hoặc nút "Thu gọn tất cả"); trạng thái được nhớ và dùng chung cho mọi module.
6. Mục **"Context của module này"** hiện thư mục, danh sách file, tham số và quy tắc của module; phần này được kèm sẵn vào prompt. Có thể tick "Kèm toàn bộ CONTEXT.md" để prompt tự đủ. Nội dung file này được nhúng vào file 3D lúc build, nên sửa file này xong phải build lại.
7. Phần giới thiệu chung có ô review riêng ở cuối bảng "Giới thiệu dự án" (module `00-overview`).

Mở file HTML trên máy thì trang không tự gọi được Claude; nó chỉ soạn prompt.

**Bản chạy trong Claude (artifact)** của cùng file này có thêm, không cần dán:
- Ghi chú review tự lưu vào kho dữ liệu của trang: `reviews/<khóa>` `{key, module, dir, text, status, updatedAt}`.
- Nút **"Sửa ngay bằng Claude"**: Claude soạn lại phần chữ của module (tên ngắn, tiêu đề, nhãn, vai trò, hoạt động, use case, vấn đề, công nghệ); người dùng xem đề xuất rồi bấm "Áp dụng". Bản đã áp dụng lưu ở `content/<khóa>` và đè lên nội dung gốc khi trang mở. "Khôi phục nội dung gốc" xóa bản đó.
- Yêu cầu vượt ngoài phần chữ (khối 3D, mô hình, thanh điều khiển, phần giới thiệu) không sửa tại trang được; ghi chú nằm lại trong `reviews/`.

**Việc của phiên Claude khi người dùng nhắn "xử lý review" hoặc "đồng bộ nội dung về file nguồn":**
1. Đọc `reviews/` và `content/` của artifact (db_list / db_get).
2. Với mỗi `content/<khóa>`: chép nội dung vào `modules/<NN-khóa>/info.js` (chữ giữa hai dấu \` đổi thành `<code>…</code>`), rồi xóa tài liệu `content/<khóa>`.
3. Với mỗi `reviews/<khóa>`: sửa trong thư mục module tương ứng, rồi xóa tài liệu `reviews/<khóa>`.
4. Build, ghi lại file vào máy người dùng, xuất bản lại artifact.

Mã của phần này nằm ở `core/js/11-cloud.js`. Dữ liệu từ Claude và từ kho dữ liệu luôn được coi là chữ thường và escape trước khi hiển thị.

Vì mỗi module là một thư mục riêng, có thể chạy nhiều phiên cùng lúc, **mỗi phiên một module**, không đụng nhau.
Chỉ một phiên chạy `node docs/simulation/build.mjs` ở cuối (hoặc mỗi phiên tự chạy; lệnh build luôn ghép lại từ đầu nên chạy nhiều lần không sao).

## 2. Quy tắc cho phiên sửa một module

- Chỉ sửa trong `docs/simulation/modules/<NN-khóa>/` được giao.
- Cần sửa `core/`, `index.html`, `build.mjs` hoặc module khác → **dừng lại**, nói rõ cần gì và vì sao, chờ người dùng đồng ý.
- Sửa xong chạy `node docs/simulation/build.mjs` (không cần cài gì ngoài Node). Lệnh này kiểm tra cú pháp JS và hợp đồng ở mục 5; lỗi thì sửa cho tới khi qua.
- Giao diện và nội dung viết bằng tiếng Việt.

## 3. Bản đồ module

| Thư mục | Khóa | Thành phần | File có trong module |
|---|---|---|---|
| `00-overview` | overview | Phần giới thiệu chung (gồm mục tiêu 200k event/giây và DDoS 60 GB/s) | intro/ |
| `01-logs` | logs | Nguồn log của Blocky (blocky, Zitadel, Tyk, Cilium / Calico) | info, io, scene |
| `02-alloy` | alloy | Alloy: thu log, lọc, rẽ nhánh sang Kafka; Loki sẵn có | info, io, scene, model, ui, controls, stats |
| `04-bus` | bus | Kafka, các làn partition (khóa: tenant) | info, io, scene, model, ui, controls, stats, intro/120-scale |
| `05-processor` | processor | Normalizer (worker Go) | info, io, scene, model, ui, controls, stats |
| `06-dlq` | dlq | Dead-letter topic | info, io, scene, ui, stats |
| `07-store` | store | PostgreSQL: kho event (bảng `events`, phân vùng theo ngày) | info, io, scene, model, ui, controls, stats, intro/080-data |
| `09-detector` | detector | Detection worker (Go) | info, io, scene, model, ui, stats, intro/090-rules |
| `10-windows` | windows | Redis | info, io, scene |
| `11-alerts` | alerts | PostgreSQL: alert, rule, pgvector (tìm alert gần nghĩa) — **cùng database với 07-store** | info, io, scene, ui, stats |
| `12-console` | console | API (Go Gin) + Grafana + thông báo | info, io, scene |
| `13-platform` | platform | Vận hành: Kubernetes, Helm, ArgoCD, Prometheus, auto scaling | info, io, scene, model, ui, controls, stats |

Số đầu thư mục quyết định thứ tự ghép, tức là thứ tự các tầng của mô hình. Không đổi tên thư mục.

Thư mục module có file `REMOVED.md` (01-sources, 01a-push, 01b-forward, 01c-pull, 02-edge, 03-ingestion, 08-archive) và file giới thiệu bắt đầu bằng `<!-- removed` thuộc các phiên bản trước; build bỏ qua chúng, có thể xóa.

## 4. Mỗi file trong một module làm gì (file nào không cần thì không tạo)

| File | Nội dung |
|---|---|
| `info.js` | `SHORT.<khóa> = '…'` và `INFO.<khóa> = { title, tag, role, how[], use[], issues[[tên, nguyên nhân, cách xử lý]], stack, live(r) }` — nội dung bảng chi tiết khi bấm vào khối |
| `io.js` | `INFO.<khóa>.io = { in: [[tên, mô tả]], out: [[tên, mô tả]], examples: [{ title, in, out }] }` — định nghĩa đầu vào, đầu ra và ví dụ; **module nào cũng phải có**. `in`/`out` của ví dụ là chữ thường hiển thị nguyên văn; dữ liệu ví dụ phải là dữ liệu giả lập (IP trong dải 203.0.113.x / 198.51.100.x) |
| `scene.js` | Khối 3D: `box(khóa, tên, phụ đề, x, y, z, rộng, cao, sâu, màu)`, `link(a, b)`, `label()`, `pick()` |
| `model.js` | Tham số `Object.assign(P, {…})`, hằng số, `STAGES.push((f) => …)`, `RESETS.push(() => …)` |
| `ui.js` | `HUDS.push((r) => …)` cập nhật ô số liệu và màu khối; `STORIES.push((r) => [{ level: 'main' \| 'note', html }])` |
| `controls.html` | Thanh trượt/công tắc. Không cần JS: `<input data-param="tên">`, `<b data-val="tên">`; thêm `data-rebuild` nếu phải dựng lại làn |
| `stats.html` | Các dòng số liệu của module (`<b id="…">`), `ui.js` của module điền giá trị |
| `intro/NNN-id.html` | Một `<section id="…"><h2>Tiêu đề</h2>…</section>` trong bảng giới thiệu. Số mục tự đánh; thứ tự theo `NNN` của tên file trên toàn bộ module |

## 5. Hợp đồng với lõi (`core/`) — module chỉ được dựa vào những thứ này

1. **11 khóa thành phần** (`ORDER` trong `core/js/1-state.js`): logs, alloy, bus, processor, store, detector, windows, alerts, console, dlq, platform.
2. **Điểm đăng ký:** `STAGES, RESETS, HUDS, STORIES, THEME_HOOKS, LANE_NODES`, hàm `addScenario(key, nhãn, {tham số khác mặc định})`.
3. **Tham số lõi:** `P.eps` (dòng log/giây trên mọi tenant), `P.sources` (số tenant đang hoạt động), `P.hot` (% lưu lượng của một tenant ồn ào).
4. **Dòng chảy `f`** đi qua các tầng theo thứ tự thư mục; sau khung hình nó là `S.r` (tham số `r` của `HUDS`, `STORIES`, `live`):
   - lõi: `dt, inn, rest` (lưu lượng còn đi tiếp), `drop` (bị bỏ vì Kafka nghẽn; cộng dồn)
   - alloy: `kept, skip, hotShare` (lõi cũng đọc `P.keep` để vẽ hạt) · bus: `capKafka, kafkaFull, acc, hotPart` (lõi đọc `P.subkey`)
   - processor: `pc, capProc, lagP, pgLimited` · detector: `proc, lagD, wait`
   - **Ngoại lệ về phụ thuộc:** `05-processor/model.js` đọc `P.pgcap` do `07-store/model.js` khai báo, để lấy trần thật (worker hay database, cái nào thấp hơn). Đây là cặp duy nhất đọc tham số của module khác; đổi tên `pgcap` phải sửa cả hai.
   - Trạng thái tích lũy: `S.rawQ[]` (bus), `S.normQ[]` (processor), `S.tot.{proc, drop, dlq, attack}`.
   - Đổi tên hoặc bỏ một trường mà module khác đang đọc là thay đổi hợp đồng → phải hỏi trước.
5. **Hàm dùng chung:** `$`, `fmt`, `nf`, `fmtWait`, `cls`, `setBar`, `escHtml`, `box`, `link`, `label`, `pick`, `X` (tọa độ các cột), `THEME`, `cGreen`, `cRed`, `syncInputs`.
6. **Màu chữ và nền** dùng biến CSS (`var(--text)`, `--ok`, `--warn`, `--bad`, `--primary`, `--border`, `--sunken`) để chạy đúng ở cả giao diện sáng và tối.
7. **Phím tắt đã dùng:** I, T, H, 1–6, phím cách, Esc.

`build.mjs` tự kiểm tra: cú pháp JS, id trùng, id mà JS dùng phải có trong HTML, mỗi khóa có đủ `INFO`/`SHORT`/`io` và đủ trường, module không gán `INFO`/`SHORT` cho khóa khác, `data-param` phải là tham số đã khai báo, `data-goto` phải là khóa hợp lệ.

## 6. Quy tắc nội dung (bắt buộc)

- Đây là **thiết kế đề xuất** cho hạ tầng của Blocky: Kubernetes (htz-dev, staging, prod trên AWS, stackit), Alloy → Kafka → worker Go → Redis và PostgreSQL (pgvector) → Grafana. **Chưa triển khai.** Code hiện tại trong `backend/` chạy in-memory, chỉ dùng thư viện chuẩn của Go, chưa có khái niệm tenant.
- Không viết như thể hệ thống đang chạy production hay đã đo được. Mọi con số lưu lượng và sức xử lý là **giả định**; lưu lượng log thật của Blocky chưa được đo. Số đo thật duy nhất là benchmark chế độ in-memory (1K/5K/10K EPS trên 2 vCPU) trong `docs/`.
- Số tenant (khoảng 800) là ước lượng gián tiếp, luôn ghi kèm chú thích đó.
- **Tenant ở mọi nơi:** event, khóa partition, bộ đếm, alert. **Không lưu `user_email`.** Dữ liệu của STACKIT không rời STACKIT; mỗi môi trường một bản riêng.
- Chỉ đội vận hành của Blocky dùng; không có giao diện hay phân quyền cho tenant.
- Không bịa benchmark, sự cố thật. Dữ liệu ví dụ là dữ liệu giả lập (IP 203.0.113.x / 198.51.100.x, tenant "acme"…). Không đưa secret, tên miền nội bộ hay dữ liệu thật của tenant vào file.
- Những điều cần đội khác của Blocky đồng ý (thêm Kafka, đặt kho event vào PostgreSQL, sửa cấu hình Alloy, blocky ghi thêm trường) phải được viết là đề xuất, không phải việc đã quyết.
- **Chưa cập nhật `docs/` khác và code** theo thiết kế này cho tới khi người dùng chốt file 3D.

## 7. Đã chốt và còn mở

Đã chốt với người dùng: bản gọn; chỉ đội vận hành Blocky dùng; lấy log bằng cách cho Alloy ghi thêm sang Kafka; kho event là **PostgreSQL** (bảng phân vùng theo ngày + tìm toàn văn), không dùng Elasticsearch; pgvector dùng cho việc tìm alert gần nghĩa, không dùng cho event.

Mục tiêu công suất đã nêu: **200.000 dòng log/giây** và **chịu được DDoS 60 GB/s (≈480 Gbps)**. Cả hai là mục tiêu thiết kế, chưa đo. Hai điều quan trọng đã ghi trong phần giới thiệu: ở 200k thì PostgreSQL là nút thắt chứ không phải worker; và DDoS 480 Gbps phải chặn ở tầng mạng ngoài cụm, CyberShield chỉ cần sống sót qua cơn bão log.

Còn mở: 200.000 là dòng log hay event bảo mật sau lọc (hai con số cách nhau cả chục lần và quyết định thiết kế kho dữ liệu); log của blocky có IP client hay không; định dạng message Alloy ghi sang Kafka (OTLP hay thô); thời hạn giữ dữ liệu; Redis dùng chung hay riêng; đội hạ tầng có chấp nhận vận hành Kafka hay không, và PostgreSQL còn dư sức chứa kho event hay cần một máy chủ riêng.

Bản trước (kiến trúc AWS đầy đủ, có Console và AI Copilot) không còn là mục tiêu.

## 8. Cấu trúc thư mục

```
docs/simulation-3d.html      file sinh ra — mở file này để xem và review
docs/simulation/
  CONTEXT.md                 file này
  build.mjs                  ghép + kiểm tra
  index.html                 khung trang, thứ tự ghép
  core/                      lõi: cảnh 3D, vòng lặp, bảng điều khiển, review, giao diện sáng/tối
  modules/NN-khóa/           mỗi thành phần một thư mục (mục 3)
```

Các thư mục `docs/simulation/src/` và `docs/simulation/notes/` là của cách chia cũ, không còn được dùng; có thể xóa.
