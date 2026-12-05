# CyberShield — Các tình huống có thể xảy ra và cách khắc phục

Tài liệu này liệt kê những gì có thể hỏng ở **từng khâu** của đường ống, kèm dấu hiệu nhận biết và cách xử lý.

**Lưu ý về trạng thái.** Hệ thống chưa được triển khai; đây là danh sách rủi ro dự liệu từ thiết kế, không phải sự cố đã gặp. Mọi ngưỡng trong tài liệu là **đề xuất ban đầu**, cần chỉnh lại sau khi đo lưu lượng thật của Blocky. Không có con số nào ở đây là kết quả đo.

## Ba loại hỏng, xếp theo mức nguy hiểm

| Loại | Nghĩa là gì | Vì sao nguy hiểm |
|---|---|---|
| **Mù âm thầm** | Hệ thống vẫn chạy, dashboard vẫn xanh, nhưng không còn thấy một phần dữ liệu | Nguy hiểm nhất. Không có alert trông giống hệt như không có tấn công. |
| **Trễ** | Dữ liệu vẫn tới nhưng chậm | Alert đến sau khi kẻ tấn công đã xong việc |
| **Mất dữ liệu** | Event biến mất hẳn | Mất bằng chứng; không điều tra lại được |

Nguyên tắc xuyên suốt: **mọi khâu phải ồn ào khi hỏng**. Thà cảnh báo thừa còn hơn im lặng.

---

## Khâu 1 — Nguồn log (blocky, Zitadel, Tyk, Cilium/Calico)

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Một dịch vụ đổi tên trường hoặc định dạng log sau khi phát hành | Dead-letter tăng dần từ một `deploy` cụ thể | Mù một phần theo loại event | Sửa bộ ánh xạ, phát lại từ Kafka | Kiểm thử bộ ánh xạ với log mẫu trong CI của dịch vụ đó; cảnh báo khi dead-letter khác 0 |
| Log của blocky không có IP client | Rule theo IP không bao giờ khớp | Mất phần lớn rule phát hiện | Lấy IP từ access log của Tyk, ghép theo `request_id` | **Xác nhận việc này trước khi xây**; nếu không ghép được thì phải xin blocky ghi thêm trường |
| Tenant mới chưa có trong bảng tra | Dead-letter với lý do `tenant lookup` | Tenant mới không được giám sát | Làm mới bảng tra, phát lại | Tự làm mới mỗi vài phút từ sổ đăng ký tenant; cảnh báo khi có tenant lạ |
| Ai đó nâng mức log lên WARN/ERROR để giảm chi phí | Lưu lượng vào Kafka tụt hẳn | Mù hoàn toàn với loại event bị tắt | Khôi phục mức log | Cảnh báo khi lưu lượng giảm quá 50% so với cùng giờ hôm trước |
| Dịch vụ ghi log ra file thay vì stdout | Không thấy dịch vụ đó trong Loki lẫn Kafka | Mù với dịch vụ đó | Đổi về stdout, hoặc thêm sidecar đọc file | Danh sách dịch vụ phải có mặt; cảnh báo khi một dịch vụ im lặng quá lâu |
| Đồng hồ các pod lệch nhau | Event đến "từ tương lai" hoặc quá khứ xa | Cửa sổ đếm sai, alert sai thời điểm | Đồng bộ NTP | Dùng `occurred_at` của nguồn, và bỏ qua event lệch quá vài phút; đếm số event bị lệch |
| Stack trace nhiều dòng bị tách thành nhiều bản ghi | Dead-letter tăng, hoặc event vụn | Nhiễu, khó đọc | Gộp dòng tại Alloy | Bật quy tắc gộp multiline cho các dịch vụ ghi stack trace |
| Một dòng log quá dài (vài MB) | Alloy hoặc Kafka từ chối | Mất dòng đó | Cắt bớt tại Alloy | Giới hạn độ dài dòng ngay ở bộ lọc, ghi lại số dòng bị cắt |
| `user_email` nằm trong mọi dòng log | Không có dấu hiệu — đây là vấn đề sẵn có | Rủi ro GDPR | CyberShield bỏ trường này khi chuẩn hóa | Đề xuất blocky bỏ email khỏi log gốc (quyết định của đội đó) |
| Zitadel không ghi đủ chi tiết đăng nhập | Rule brute-force không khớp dù biết có tấn công | Mất rule quan trọng nhất | Dùng API sự kiện của Zitadel thay cho log container | Kiểm tra sớm, trong giai đoạn staging |

## Khâu 2 — Alloy (thu log, lọc, rẽ nhánh sang Kafka)

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Nhánh Kafka làm chậm hoặc chặn nhánh Loki | Log vận hành đến Loki trễ | Ảnh hưởng cả việc vận hành bình thường của Blocky | Tắt nhánh bảo mật bằng cấu hình | Hai hàng đợi tách biệt; nhánh Kafka được phép bỏ log, **không được chặn** |
| Kafka không nhận kịp, bộ đệm Alloy đầy | Metric "số dòng bị bỏ" khác 0 | Mù một phần, ngẫu nhiên | Thêm broker, hoặc siết bộ lọc tạm thời | Cảnh báo ngay khi số dòng bị bỏ khác 0 |
| Pod Alloy khởi động lại | Mất phần đang nằm trong bộ đệm | Mất vài giây dữ liệu | Không cứu được phần đã mất | Bật bộ đệm trên đĩa nếu chấp nhận được; ghi nhận mỗi lần khởi động lại |
| Bộ lọc quá chặt sau một lần sửa | Lưu lượng sang Kafka tụt, không có lỗi nào | **Mù âm thầm** | So lại bộ lọc với danh sách rule | Mỗi rule ghi rõ nó cần loại log nào; có bài kiểm tra gửi log mẫu và xác nhận nó tới Kafka |
| Bộ lọc quá lỏng | Kafka và Postgres đầy nhanh | Chi phí, và đẩy nhanh ngày đĩa đầy | Siết bộ lọc | Theo dõi tỉ lệ log được giữ; cảnh báo khi tỉ lệ nhảy vọt |
| ArgoCD đồng bộ đè mất cấu hình nhánh bảo mật | Lưu lượng về 0 | Mù hoàn toàn | Khôi phục cấu hình | Cảnh báo khi lưu lượng về 0 trong giờ làm việc |
| Định dạng message Alloy ghi ra khác với bộ giải mã của worker | Toàn bộ message vào dead-letter | Mù hoàn toàn, nhưng ồn ào | Chốt lại định dạng, phát lại | **Chốt định dạng (OTLP hay thô) trước khi viết worker**; đây là điểm chưa quyết |
| Alloy không có quyền đọc log của namespace mới | Dịch vụ mới không xuất hiện | Mù với dịch vụ mới | Sửa RBAC | Danh sách namespace phải giám sát, kiểm tra định kỳ |

## Khâu 3 — Kafka

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Một broker chết | Phân vùng chuyển leader, lag nhảy | Chậm tạm thời | Để cụm tự phục hồi | Replication factor 3, tối thiểu 2 bản sao đồng bộ, trải trên nhiều AZ |
| Mất quá nửa số broker | Cụm không ghi được | Alloy bắt đầu bỏ log | Khôi phục broker | Giám sát số broker; không chạy 2 broker |
| Đĩa broker đầy | Cảnh báo dung lượng, rồi ghi lỗi | Mất dữ liệu mới | Giảm thời hạn giữ, thêm đĩa | Giới hạn giữ theo **cả thời gian lẫn dung lượng**; cảnh báo ở 70% |
| Một partition nóng vì tenant ồn ào | Lag của riêng một partition tăng | Alert của tenant đó trễ; tenant khác bình thường | Đổi khóa sang `tenant + IP` cho tenant đó | Đây là hành vi **mong muốn** của thiết kế — cách ly ảnh hưởng theo tenant |
| Tăng số partition khi đang chạy | Tenant đổi sang partition khác | Thứ tự event của tenant bị xáo trong lúc chuyển | Chờ lag về 0 rồi mới tăng | Chỉ đổi số partition trong cửa sổ bảo trì |
| Consumer group rebalance liên tục | Lag răng cưa, log rebalance dày | Thông lượng tụt | Giảm kích thước lô, tăng `max.poll.interval.ms` | Dùng static membership; lô đủ nhỏ để xử lý xong trong khoảng cho phép |
| Lag tăng và không giảm | Biểu đồ lag đi lên đều | Alert trễ dần, có thể hàng giờ | Thêm worker (tối đa bằng số partition) | Auto scaling theo lag; cảnh báo khi lag vượt ngưỡng trong 10 phút |
| Thời hạn giữ quá ngắn | Không phát lại được sau khi sửa lỗi | Mất khả năng sửa sai | Không cứu được | Giữ vài ngày, đủ cho một kỳ nghỉ cuối tuần |
| Nâng cấp Kafka | Gián đoạn ngắn | Alloy bỏ log nếu quá lâu | Nâng cấp cuốn chiếu | Làm ở giờ thấp điểm, theo dõi số dòng Alloy bỏ |

## Khâu 4 — Normalizer (worker Go)

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Một message hỏng làm kẹt partition | Lag của một partition tăng, worker lặp log lỗi | Mù với cả tenant trong partition đó | Đẩy message đó vào dead-letter, đi tiếp | Giới hạn số lần thử, sau đó bắt buộc chuyển dead-letter |
| Panic vì trường thiếu hoặc kiểu lạ | Pod khởi động lại liên tục (CrashLoopBackOff) | Dừng toàn bộ khâu | Sửa mã, triển khai lại | Không truy cập trường mà không kiểm tra; bắt panic trong vòng xử lý một message |
| Commit offset trước khi ghi xong | Mất event một cách im lặng | **Mất dữ liệu, không dấu vết** | Không cứu được phần đã mất | Chỉ commit sau khi cả hai lần ghi thành công — đây là điểm phải review kỹ khi viết mã |
| Worker chết sau khi ghi, trước khi commit | Event được xử lý hai lần | Không ảnh hưởng | Không cần làm gì | `event_id` ổn định + `ON CONFLICT DO NOTHING` + bộ đếm dùng tập |
| PostgreSQL chậm | Lag tăng, thời gian ghi tăng | Alert trễ | Tăng kích thước lô; xem khâu PostgreSQL | Khi database lỗi thì **dừng đọc và chờ**, tuyệt đối không đẩy vào dead-letter |
| Nhầm lỗi tạm thời thành lỗi vĩnh viễn | Dead-letter tăng đột biến khi một phụ thuộc chết | Mất dữ liệu đáng lẽ cứu được | Phát lại từ dead-letter | Phân loại lỗi rõ ràng: lỗi phụ thuộc là tạm thời, luôn thử lại |
| Rò rỉ bộ nhớ | Pod bị OOMKilled theo chu kỳ | Gián đoạn lặp lại | Tăng giới hạn bộ nhớ tạm thời | Giới hạn kích thước channel và lô; theo dõi bộ nhớ |
| Thêm nguồn mới nhưng quên bỏ `user_email` | Email xuất hiện trong bảng events | Vi phạm nguyên tắc GDPR của chính dự án | Xóa cột trong các phân vùng liên quan | Danh sách trường cho phép (allowlist), không phải danh sách cấm |
| Số worker nhiều hơn số partition | Pod ngồi không | Lãng phí | Giảm số worker hoặc tăng partition | Auto scaling giới hạn trần bằng số partition |

## Khâu 5 — Dead-letter topic

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Tăng đều đặn | Vài chục message mỗi giờ | Mù dần một loại log | Xem lý do lỗi, sửa bộ ánh xạ, phát lại | Thống kê theo lý do và theo dịch vụ nguồn trên dashboard |
| Tăng đột biến | Hàng nghìn message trong vài phút | Thường là triệu chứng, không phải nguyên nhân | Tìm phụ thuộc đang chết | Lỗi phụ thuộc không được vào dead-letter (xem khâu 4) |
| Không ai để ý | Dead-letter đầy, mọi thứ trông bình thường | **Mù âm thầm** | — | Cảnh báo khi có message mới; hiện con số ngay trên dashboard chính |
| Phát lại gây trùng | Số event tăng vọt sau khi phát lại | Không ảnh hưởng nhờ chống trùng | Không cần làm gì | `event_id` sinh ổn định từ nội dung |
| Phát lại vòng lặp vô tận | Message quay lại dead-letter ngay | Tốn tài nguyên | Dừng phát lại, sửa lỗi trước | Công cụ phát lại đếm số vòng, dừng sau lần thứ hai |
| Dead-letter chứa dữ liệu cá nhân | — | Rủi ro GDPR | Giảm thời hạn giữ | Thời hạn ngắn; quyền đọc chỉ cho đội vận hành |

## Khâu 6 — PostgreSQL: bảng `events`

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Quên tạo phân vùng cho ngày mới | Mọi lần chèn lỗi lúc nửa đêm | Dừng toàn bộ việc ghi event | Tạo phân vùng ngay | pg_partman hoặc job tạo trước 7 ngày; cảnh báo khi số phân vùng còn lại dưới 3 |
| Đĩa đầy | Cảnh báo dung lượng, rồi database từ chối ghi | Dừng cả event lẫn alert | Bỏ phân vùng cũ nhất | Cảnh báo ở 75%; thời hạn giữ chạy tự động |
| Truy vấn quét cả bảng | Một truy vấn chạy hàng chục giây | Dashboard treo, chiếm kết nối | Hủy truy vấn, thêm chỉ mục | Mọi truy vấn phải có `tenant` và khoảng thời gian; kiểm tra bằng `EXPLAIN ANALYZE` trong CI |
| Tổng hợp trên 30 ngày chậm | Dashboard tải lâu | Khó chịu, không nguy hiểm | Thu hẹp khoảng thời gian | Bảng tổng hợp sẵn theo giờ, dashboard đọc bảng đó |
| Quá nhiều chỉ mục | Thời gian ghi tăng dần | Lag Kafka tăng | Bỏ chỉ mục không dùng | Rà `pg_stat_user_indexes` định kỳ |
| Tạo chỉ mục khóa bảng | Việc ghi dừng trong lúc tạo | Lag tăng vọt | Hủy, làm lại với `CONCURRENTLY` | Luôn dùng `CREATE INDEX CONCURRENTLY` trên bảng đang ghi |
| Bloat vì autovacuum không kịp | Bảng phình, truy vấn chậm dần | Chậm dần | `VACUUM` thủ công | Phân vùng theo ngày giúp tránh phần lớn; chỉ chèn, không sửa |
| Cạn kết nối | Lỗi "too many connections" | Worker và API cùng chết | Giảm pool, khởi động lại worker | Giới hạn pool từng worker; tổng dưới `max_connections`; cân nhắc PgBouncer |
| Việc ghi event làm chậm truy vấn alert | Độ trễ API tăng khi lưu lượng log cao | Giao diện chậm | Giảm tốc độ ghi tạm thời | Theo dõi độ trễ hai loại truy vấn riêng; nếu đụng nhau thì tách event sang máy chủ PostgreSQL riêng |
| Thời hạn giữ không chạy | Phân vùng cũ còn nguyên sau nhiều tháng | Rủi ro GDPR và đĩa đầy | Bỏ phân vùng thủ công | Cảnh báo khi tồn tại phân vùng cũ hơn thời hạn giữ |
| Mất máy chủ PostgreSQL | Mọi thứ dừng | Mất cả kho event lẫn alert | Chuyển sang bản dự phòng | Replica và sao lưu có kiểm tra khôi phục định kỳ |

## Khâu 7 — Detection worker

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Một rule sai sinh bão alert | Hàng nghìn alert trong vài phút | Đội vận hành bị ngập, bỏ sót alert thật | Tắt rule đó ngay từ API | Mỗi rule có trần số alert mỗi giờ; vượt trần thì tự tạm dừng và báo |
| Ngưỡng chung không hợp với tenant lớn | Một vài tenant luôn có alert | Báo động giả liên miên, mất lòng tin | Đặt ngưỡng riêng cho tenant đó | Hỗ trợ ngưỡng theo tenant ngay từ bảng `rules` |
| Nhiều người sau một IP (NAT văn phòng) | Brute-force giả từ một IP của khách hàng | Báo động giả | Thêm IP vào danh sách tin cậy của tenant | Đếm theo `(tenant, IP, user)` thay vì chỉ IP với rule đăng nhập |
| Rule không bắt được gì | Không có alert nào trong nhiều ngày | **Mù âm thầm** — tệ hơn báo động giả | Chạy lại rule trên dữ liệu lịch sử để kiểm chứng | Bài kiểm tra định kỳ: sinh event tấn công giả lập, xác nhận alert được tạo |
| Nạp rule lỗi | Worker vẫn dùng bộ rule cũ | Rule mới không có hiệu lực | Khởi động lại worker | Ghi lại thời điểm nạp rule gần nhất; cảnh báo khi quá cũ |
| Redis chết | Lỗi liên tục, không alert nào được tạo | Mù hoàn toàn với rule có cửa sổ | Xem khâu Redis | Cảnh báo khi tỉ lệ lỗi Redis khác 0 |
| Regex trong rule chạy mất kiểm soát | CPU worker 100%, lag tăng | Dừng khâu phát hiện | Tắt rule đó | Giới hạn thời gian cho mỗi lần đánh giá rule; không cho regex tự do trong rule |
| Rule lệch tenant không có dữ liệu | Rule luôn im | Mất rule có giá trị cao nhất | — | **Cần blocky ghi thêm schema thực sự dùng trong mỗi request**; nếu chưa có thì đừng bật rule này để khỏi tưởng là đã được canh |
| Xử lý lại làm đếm hai lần | Alert sinh ra khi chưa đủ ngưỡng | Báo động giả sau mỗi lần triển khai | — | Bộ đếm dùng tập có thành viên là `event_id` |

## Khâu 8 — Redis

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Bộ nhớ đầy, Redis đẩy khóa ra | Số đếm tụt bất thường, alert biến mất | **Mù âm thầm, rất khó nhận ra** | Tăng bộ nhớ | `maxmemory-policy` là `noeviction` cho database của CyberShield; cảnh báo khi bộ nhớ vượt 70% |
| Dùng chung Redis với blocky | Cache của ứng dụng bị đẩy, hoặc bộ đếm bị đẩy | Hai hệ thống phá nhau | Tách ra | Redis riêng, hoặc ít nhất database riêng với giới hạn bộ nhớ riêng |
| Redis khởi động lại | Bộ đếm về 0 | Sót alert trong khoảng một cửa sổ | Không cứu được | Chấp nhận được vì cửa sổ chỉ vài phút; ghi lại mỗi lần khởi động lại để đối chiếu khi điều tra |
| Bị tấn công diện rộng, số khóa bùng nổ | Số khóa và bộ nhớ tăng vọt | Có thể đầy bộ nhớ | Giảm thời hạn khóa | Mọi khóa có TTL bằng cửa sổ; giới hạn số thành viên mỗi tập |
| Một khóa quá nóng | Một khóa chiếm phần lớn lệnh | Chậm chung | Tách khóa theo IP | Theo dõi khóa nóng |
| Lệch đồng hồ giữa worker | Cửa sổ trượt tính sai | Alert sai | Đồng bộ NTP | Dùng `occurred_at` của event làm điểm số, không dùng giờ của worker |
| Cạn kết nối | Lỗi timeout | Khâu phát hiện dừng | Giảm pool | Pool có giới hạn trong từng worker |

## Khâu 9 — PostgreSQL: `alerts`, `rules`, pgvector

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Hai worker tạo hai alert cho cùng một việc | Alert trùng trong danh sách | Nhiễu | Gộp thủ công | Ràng buộc duy nhất một phần trên fingerprint của alert đang mở; dùng upsert |
| Danh sách alert chậm dần | API chậm khi bảng lớn | Khó chịu | Thêm chỉ mục | Chỉ mục khớp cả điều kiện lọc lẫn thứ tự sắp; phân trang theo con trỏ, không dùng `OFFSET` |
| Lời gọi embedding chậm hoặc lỗi | Tạo alert chậm, hoặc alert không có vector | Alert đến trễ | Ghi alert trước, sinh vector ở job nền | Thiết kế ngay từ đầu là bất đồng bộ; alert không bao giờ chờ model |
| Đổi model embedding | Vector cũ và mới không so sánh được | Tính năng "alert tương tự" trả về rác | Sinh lại vector cho alert cũ | Lưu tên model và số chiều cùng vector; chỉ so sánh trong cùng một model |
| Vector tìm ra toàn alert không liên quan | Analyst thấy gợi ý vô nghĩa | Mất lòng tin vào tính năng | Đặt ngưỡng khoảng cách | Nhúng cả tên rule, loại đối tượng và giá trị đã khớp, không chỉ một câu chung chung |
| Chỉ mục HNSW tốn bộ nhớ | Bộ nhớ database tăng | Ảnh hưởng truy vấn khác | Giảm tham số chỉ mục | Số alert nhỏ nên hiếm khi là vấn đề; nếu lớn thì dùng pgvectorscale |
| Mất ghi chú xử lý khi sửa alert | Người sau không biết người trước đã làm gì | Mất bối cảnh điều tra | Khôi phục từ sao lưu | Ghi chú là bảng chỉ thêm, không sửa đè |
| Đặt chung database với blocky | — | Một lỗi ở CyberShield chạm vào dữ liệu tenant | Tách ra | Database và tài khoản riêng ngay từ đầu |

## Khâu 10 — API và Grafana

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Webhook thông báo chết | Không ai nhận tin, dashboard vẫn có alert | **Mù âm thầm phía người dùng** | Sửa webhook | Tin nhắn nhịp tim hằng ngày vào kênh; im lặng nghĩa là hỏng |
| Ngập thông báo | Kênh chat đầy alert mức thấp | Đội tắt thông báo, rồi bỏ sót alert thật | Chỉ đẩy mức cao | Gộp theo fingerprint; giới hạn số thông báo mỗi giờ |
| API lộ ra Internet | Xuất hiện trong access log của Tyk từ IP ngoài | Dữ liệu mọi tenant có thể bị đọc | Chặn ngay ở network policy | Không khai báo route trên gateway; chỉ truy cập nội bộ hoặc qua VPN |
| Quyền quá rộng | Người không thuộc đội vận hành vào được | Lộ dữ liệu cá nhân của tenant | Siết nhóm trong Zitadel | Giới hạn theo nhóm và theo thư mục Grafana ngay từ đầu |
| Không ghi lại ai đổi trạng thái alert | Không truy được trách nhiệm | Khó rà soát | — | Mọi thao tác thay đổi ghi một dòng audit |
| Dashboard Grafana chạy truy vấn nặng | Database chậm cho cả pipeline | Lag tăng theo | Sửa truy vấn của dashboard | Dashboard chỉ đọc bảng tổng hợp; đặt timeout cho nguồn dữ liệu |

## Khâu 11 — Vận hành và nền tảng

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| Toàn bộ pipeline chết | Thông lượng về 0, không có alert nào | **Nguy hiểm nhất: trông giống như không có tấn công** | Khởi động lại theo thứ tự ngược dòng chảy | Cảnh báo khi thông lượng về 0 quá 5 phút trong giờ làm việc; đây là cảnh báo quan trọng nhất của cả hệ thống |
| Auto scaling dao động | Số pod lên xuống liên tục, rebalance dày | Thông lượng tụt | Cố định số bản tạm thời | Khoảng chờ giữa hai lần co giãn; giảm chậm hơn tăng |
| Triển khai hỏng | Pod mới không qua health check | Gián đoạn | ArgoCD quay về bản trước | Rolling update, readiness probe thật (kiểm tra kết nối Kafka và database) |
| Dữ liệu STACKIT chảy sang AWS | Khó phát hiện bằng mắt | **Vi phạm yêu cầu chủ quyền dữ liệu EU** | Dừng ngay thành phần vi phạm | Không có cấu hình nào trỏ chéo môi trường; network policy chặn; rà soát khi review cấu hình |
| Secret hết hạn | Worker không kết nối được | Dừng khâu đó | Gia hạn trong Infisical | Cảnh báo trước ngày hết hạn |
| Network policy chặn nhầm | Worker không gọi được database | Dừng khâu đó | Sửa policy | Kiểm thử kết nối trong staging với cùng policy |
| Hai production lệch cấu hình | Lỗi chỉ xảy ra ở một môi trường | Khó tái hiện | So lại giá trị Helm | Cấu hình khác nhau tối thiểu, và được liệt kê rõ |
| Một môi trường bị quên khi nâng cấp | Môi trường đó chạy bản cũ | Lỗi đã sửa vẫn còn | Nâng cấp nốt | Dashboard hiện phiên bản của cả bốn môi trường |

## Mục tiêu công suất: 200.000 dòng log/giây

Mục tiêu thiết kế, chưa đo. Giả định mỗi dòng 250–300 byte, bộ lọc Alloy giữ 30%.

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| **PostgreSQL không ghi kịp** — nút thắt chính | Lag Kafka tăng đều dù đã thêm worker; số "đang ghi" chạm trần | Alert trễ dần, có thể hàng giờ | Siết bộ lọc Alloy xuống 5–15% | Đo trần ghi thật trước khi cam kết mục tiêu; theo dõi số dòng ghi mỗi giây so với trần |
| Thêm worker mà lag không giảm | Số pod tăng, thông lượng đứng yên | Tốn tiền, không giải quyết gì | Dừng tăng worker, xem trần database | Dashboard hiện rõ hai trần: worker và database, cái nào đang chặn |
| Khối lượng lưu trữ vượt dự tính | 30.000 dòng/giây ≈ 2,6 tỉ dòng và 0,8–1 TB mỗi ngày | Đĩa đầy sau vài tuần | Rút ngắn thời hạn giữ | Tính dung lượng cho cả thời hạn giữ **trước** khi chốt; 30 ngày ở mức này là 25–30 TB |
| Kafka không theo kịp | Alloy bắt đầu bỏ log | Mù một phần | Thêm broker | Ở mục tiêu này Kafka là phần dễ: 60.000 message/giây ≈ 15 MB/giây, 3–4 broker là đủ |
| Hiểu nhầm đơn vị của mục tiêu | Thiết kế kho dữ liệu sai cỡ mười lần | Làm lại từ đầu | — | **Chốt trước:** 200.000 là dòng log thô, hay event bảo mật sau lọc? Đây là câu hỏi quan trọng nhất còn bỏ ngỏ |
| Đạt 200k ở phòng thí nghiệm nhưng không đạt ở production | Tải thử qua nhưng thực tế lag | Mất lòng tin vào số liệu | — | Tải thử phải dùng dữ liệu giống thật: nhiều tenant, phân bố lệch, có cả log rác |

Bốn cách đạt mục tiêu, theo thứ tự nên thử: siết bộ lọc ở Alloy; giữ chi tiết 7 ngày và tổng hợp theo giờ 90 ngày; tách kho event sang máy chủ PostgreSQL riêng; cuối cùng mới đổi sang kho cột (ClickHouse) hoặc kho tìm kiếm (OpenSearch).

## Chống DDoS 60 GB/s (≈480 Gbps)

**Nói thẳng trước:** CyberShield không chặn được tấn công này, và không hệ thống nào chạy trong cụm Kubernetes chặn được. 480 Gbps làm nghẽn đường truyền vào trung tâm dữ liệu trước khi gói tin chạm tới bất kỳ pod nào. Chặn phải ở tầng mạng ngoài cụm. Việc của CyberShield là **không chết theo** và **nói được chuyện gì đang xảy ra**.

| Sự cố | Dấu hiệu | Tác động | Khắc phục ngay | Phòng ngừa |
|---|---|---|---|---|
| **Tấn công thể tích bị chặn ở phía trên** | Lưu lượng hợp lệ tụt đột ngột, bên trong yên ắng lạ thường | Mù vì không còn log để đọc; dễ tưởng là đêm vắng khách | Xác nhận với nhà cung cấp rằng đang lọc | Cảnh báo khi lưu lượng giảm quá 50% so với cùng giờ hôm trước — **im lặng bất thường cũng là tín hiệu** |
| **Tấn công tầng ứng dụng tạo bão log** | Access log của Tyk tăng hàng chục lần trong vài phút | Mù vì quá nhiều log để đọc, đúng lúc cần nhìn nhất | Để Alloy bỏ bớt ở nhánh bảo mật | Nhánh bảo mật **bỏ log chứ không chặn**; nhánh Loki không bao giờ bị ảnh hưởng |
| Một tenant bị tấn công chiếm hết đường ống | Lag của mọi tenant tăng theo | 800 tenant khác mất khả năng giám sát | Giới hạn tốc độ cho tenant đó | Hạn mức theo tenant ngay tại Alloy, không chỉ hạn mức tổng |
| Bão alert | Hàng chục nghìn IP cùng vượt ngưỡng | Đội vận hành ngập, bỏ sót việc khác | Tạm tắt rule chi tiết | Rule cấp trên: khi số alert cùng loại của một tenant vượt ngưỡng thì gộp thành một alert "đang bị tấn công diện rộng" |
| Redis bùng nổ số khóa | Bộ nhớ tăng vọt, có thể đầy | Đếm sai hoặc mất bộ đếm | Giảm thời hạn khóa | TTL bằng cửa sổ; giới hạn số thành viên mỗi tập; `noeviction` |
| Kafka và PostgreSQL đầy nhanh bất thường | Đĩa tụt nhanh trong vài giờ | Đầy đĩa, dừng ghi | Giảm thời hạn giữ tạm thời | Khi phát hiện bão, chuyển sang **đếm thay vì lưu**: một dòng tổng hợp theo IP và đường dẫn mỗi giây, thay cho một triệu dòng chi tiết |
| Thêm broker giữa lúc đang bị tấn công | Cụm đang tái cân bằng khi tải cao nhất | Làm mọi thứ tệ hơn | Không thêm; chấp nhận bỏ log | Chuẩn bị dư công suất trước, hoặc chấp nhận bỏ log là hành vi đúng khi bị tấn công |

**Con số để hình dung:** 480 Gbps với request cỡ 1 KB tương đương khoảng 60 triệu request mỗi giây. Không hệ thống ghi log nào ghi nổi từng dòng ở mức đó. Mọi thiết kế chịu DDoS đều phải dựa trên việc **không ghi** phần lớn lưu lượng tấn công.

## Rủi ro xuyên suốt

| Sự cố | Tác động | Cách xử lý |
|---|---|---|
| **Kẻ tấn công biết CyberShield tồn tại và tắt log trước** | Mất hoàn toàn khả năng phát hiện | Cảnh báo khi một dịch vụ ngừng gửi log; quyền sửa cấu hình log phải được kiểm soát và ghi audit |
| **Bản thân CyberShield bị tấn công** | Nó chứa dữ liệu của mọi tenant — một mục tiêu giá trị cao | Quyền tối thiểu, không mở ra Internet, audit mọi truy cập, thời hạn giữ ngắn |
| **Phụ thuộc vòng: CyberShield cảnh báo về chính nó** | Khi nó chết thì không ai báo | Cảnh báo về sức khỏe CyberShield phải đi qua Prometheus và Grafana sẵn có, không đi qua chính CyberShield |
| **Mất cả cụm (thảm họa)** | Mất lịch sử event và alert | Sao lưu PostgreSQL có kiểm tra khôi phục định kỳ; Kafka và Redis không cần khôi phục, chỉ cần dựng lại |
| **Báo động giả nhiều khiến đội bỏ qua alert** | Rủi ro lớn nhất về con người | Theo dõi tỉ lệ alert bị đánh dấu báo động giả theo từng rule; rule nào vượt một ngưỡng thì phải chỉnh hoặc tắt |
| **Không ai nhìn dashboard** | Alert nằm đó không được xử lý | Thời gian từ lúc tạo tới lúc có người nhận xử lý là một chỉ số cần theo dõi |

## Bảng cảnh báo tối thiểu

Nếu chỉ dựng được tám cảnh báo, dựng tám cái này:

| Cảnh báo | Điều kiện đề xuất | Bắt được |
|---|---|---|
| Pipeline im lặng | Thông lượng normalizer = 0 trong 5 phút, giờ làm việc | Mọi kiểu chết toàn phần |
| Alloy bỏ log | Số dòng bị bỏ > 0 | Kafka nghẽn, bộ đệm đầy |
| Lag Kafka cao | Lag > ngưỡng trong 10 phút | Worker chậm, rebalance, phụ thuộc chết |
| Dead-letter có message mới | Khác 0 | Đổi định dạng log, lỗi ánh xạ |
| Lỗi Redis hoặc PostgreSQL | Tỉ lệ lỗi > 0 | Mất khâu đếm hoặc khâu lưu |
| Đĩa Kafka hoặc PostgreSQL | > 75% | Đầy đĩa, thời hạn giữ không chạy |
| Lưu lượng tụt bất thường | Giảm > 50% so với cùng giờ hôm trước | Log bị tắt, dịch vụ chết, hoặc tấn công thể tích đang bị chặn ở phía trên |
| PostgreSQL chạm trần ghi | Số dòng ghi mỗi giây ≥ 90% trần đo được | Mục tiêu công suất không đạt; lag sẽ tăng |

Năm trong tám cảnh báo này nhằm vào **mù âm thầm** — loại hỏng nguy hiểm nhất, vì nó không tự biểu hiện.
