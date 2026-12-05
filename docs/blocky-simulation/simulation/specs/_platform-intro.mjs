// Các mục của bảng giới thiệu trang nền tảng. Dạng [id, tiêu đề, nội dung HTML].
const go = (k, t) => `<button data-goto="${k}">${t}</button>`;
export const intro = [
['overview', 'Tổng quan', `
<p>Repo này chứa <b>một nền tảng chat doanh nghiệp lấy agent làm trung tâm</b>, và nó đang ở giữa một cuộc chuyển thế hệ. Hai hệ thống chạy song song trong cùng một kho mã:</p>
<ul>
<li><b>Atrio (phiên bản 2)</b>: khoảng hai mươi hai service nhỏ viết bằng TypeScript trên Bun, mỗi service sở hữu đúng một miền.</li>
<li><b>v1</b>: blocky, một khối FastAPI, cùng textract và v1-frontend. Đang phục vụ khách hàng thật, đã bị đánh dấu ngừng phát triển, nhưng chưa tắt được.</li>
</ul>
<p>Tính cả mặt tiền, add-in Office và ảnh sandbox thì repo có khoảng bốn mươi thành phần đóng gói được, cộng thêm hơn sáu mươi thư viện dùng chung.</p>
<p class="muted"><b>Trạng thái thật:</b> những gì vẽ ở đây là hệ thống đang chạy, đọc ra từ mã nguồn của repo. Nhưng <b>mọi con số trong mô phỏng là giả định</b>: repo không chứa số đo request mỗi giây, độ trễ, số bản chạy hay kích thước pool. Dùng trang này để hiểu hình dạng hệ thống, đừng dùng để lập kế hoạch dung lượng.</p>
`],
['problem', 'Bài toán', `
<p>Một doanh nghiệp có rất nhiều tài liệu nội bộ và rất nhiều câu hỏi lặp lại. Nền tảng này cho họ dựng trợ lý trả lời dựa trên chính tài liệu của mình, có trích dẫn nguồn, và gọi được tới hệ thống nội bộ.</p>
<p>Ba ràng buộc định hình toàn bộ kiến trúc:</p>
<ul>
<li><b>Nhiều tenant trên một cụm.</b> Tính toán dùng chung, dữ liệu tách riêng. Một cụm phục vụ rất nhiều tổ chức, không phải một.</li>
<li><b>Chủ quyền dữ liệu.</b> Có cụm riêng theo vùng, ví dụ cụm STACKIT, và dữ liệu ở đó không rời khỏi đó.</li>
<li><b>Không được làm hỏng phiên bản 1.</b> Phiên bản 2 được dựng trong chính repo đang chạy phiên bản 1, nên mọi thay đổi đều có thể chạm tới khách hàng đang dùng.</li>
</ul>
`],
['compare', 'Dễ nhầm với cái gì', `
<p>Vài thứ trông giống nhưng không phải:</p>
<ul>
<li><b>Không phải một chatbot gắn vào tài liệu.</b> Phần tra tri thức chỉ là một công cụ trong số nhiều công cụ mà agent dùng.</li>
<li><b>Không phải công cụ đồng bộ nội dung.</b> Repo có mục tiêu đã chốt là không xây connector kéo nội dung từ Google Drive, SharePoint, Dropbox về kho của mình. Agent đọc tệp ngay lúc cần rồi thôi, không giữ bản sao.</li>
<li><b>Không phải một service lớn.</b> Phiên bản 1 đúng là một khối, nhưng hướng đi là tách thành các bối cảnh nhỏ, mỗi bối cảnh sở hữu một quyết định.</li>
<li><b>genai-hub không phải LiteLLM.</b> genai-hub giữ thông tin về mô hình, LiteLLM là chỗ lời gọi thật sự đi ra.</li>
</ul>
`],
['users', 'Ai dùng', `
<ul>
<li><b>Người dùng cuối trong doanh nghiệp</b>: hỏi trợ lý, nhận câu trả lời kèm trích dẫn. Dùng web, add-in Office, hoặc widget nhúng.</li>
<li><b>Người dựng bot</b>: tạo agent, gắn knowledge base, bật công cụ, dựng workflow.</li>
<li><b>Quản trị của tổ chức</b>: quản người dùng, nhóm, quyền, hạn mức chi phí.</li>
<li><b>Nhân viên Blockbrain</b>: dùng back-office riêng để cấp phát tenant và xử lý sự cố.</li>
<li><b>Hệ thống của khách hàng</b>: gọi API bằng khóa dạng sk-…, hoặc đẩy người dùng sang qua SCIM.</li>
</ul>
`],
['flow', 'Luồng dữ liệu', `
<p><b>Luồng 1, một câu hỏi.</b> Người dùng gõ câu hỏi ở ${go('client', 'mặt tiền')}, request qua ${go('edge', 'biên')} (Cloudflare, Ingress, Tyk), qua ${go('identity', 'danh tính')} để biết người gọi là ai, qua ${go('tenancy', 'tenant')} để biết thuộc tổ chức nào, qua ${go('authz', 'quyền')} để biết có được phép không. Rồi ${go('workspace', 'workspace')} trả về định nghĩa agent, ${go('agent', 'bộ chạy agent')} bắt đầu một lượt: nó tra ${go('knowledge', 'tri thức')}, gọi ${go('genai', 'mô hình')} qua LiteLLM, và trả chữ về theo từng mẩu.</p>
<p><b>Luồng 2, một tài liệu.</b> Người dùng tải tệp lên, ${go('knowledge', 'knowledge-service')} chạy đường ống mười một chặng: bóc chữ, cắt đoạn, tạo vector, lưu vào Postgres với pgvector. Restate làm cho từng chặng bền, nên hỏng ở giữa thì chạy lại đúng chặng đó chứ không chạy lại từ đầu.</p>
<p><b>Luồng 3, một việc tự động.</b> ${go('automation', 'workflows')} chạy đồ thị các bước theo lịch hoặc theo webhook, có bước dừng chờ người phê duyệt, và chạy mã trong sandbox cách ly.</p>
<p><b>Luồng 4, các việc nền.</b> Mỗi lượt sinh ra sự kiện trên NATS. ${go('data', 'nền móng dữ liệu')} chuyển chúng đi, ${go('governance', 'tuân thủ')} ghi vào sổ kiểm toán, ${go('obs', 'lớp quan sát')} gom log và tính mức dùng.</p>
`],
['arch', 'Kiến trúc', `
<p>Phiên bản 2 theo lối <b>mỗi bối cảnh một package</b>. Các service mới nhất (audit, data-keys, disclosure, external-connections, files, iam, product-insights, sandboxes, tenancy) đều có đúng một hình dạng bên trong: <code>src/context/</code> cho miền và ứng dụng, <code>src/contracts/</code> cho hợp đồng sự kiện và HTTP, <code>src/apps/</code> cho tiến trình thật sự chạy, thường là một API và một worker.</p>
<p>Các service đời trước (knowledge-service, workspace, workflows, integrations, mastra-operators) theo lối router Hono thẳng hơn, với Drizzle và Postgres.</p>
<p>Giao tiếp giữa các service có hai kiểu: <b>gọi thẳng HTTP</b> qua các thư viện client sinh sẵn, và <b>sự kiện trên NATS JetStream</b> với chủ đề dạng <code>ai.blockbrain.&lt;miền&gt;.&lt;việc&gt;.vN</code>. Việc gì không cần trả lời ngay thì đi bằng sự kiện.</p>
`],
['stack', 'Công nghệ và vì sao chọn', `
<ul>
<li><b>Bun và Hono</b> cho mọi service phiên bản 2: khởi động nhanh, một ngôn ngữ cho cả mặt tiền và backend.</li>
<li><b>PostgreSQL với pgvector</b>: giữ cả dữ liệu nghiệp vụ và vector trong một chỗ, không phải vận hành thêm một kho vector riêng.</li>
<li><b>NATS JetStream</b>: xương sống sự kiện, có hàng đợi thư chết cho việc xử lý hỏng.</li>
<li><b>OpenFGA</b>: quyền theo quan hệ, hợp với câu hỏi dạng ai xem được knowledge base nào.</li>
<li><b>Restate</b>: làm đường ống dài trở nên bền, dùng ở knowledge-service và workflows.</li>
<li><b>LiteLLM</b>: một giao diện duy nhất ra mọi nhà cung cấp mô hình.</li>
<li><b>Tyk OSS</b>: gateway, giữ đồng bộ tự động bằng tyk-reconciler thay vì sửa tay đặc tả.</li>
<li><b>moonrepo</b>: điều phối tác vụ và cache cho một repo rất lớn.</li>
</ul>
`],
['data', 'Mô hình dữ liệu', `
<p>Nguyên tắc: <b>mỗi service sở hữu dữ liệu của mình</b>, không service nào đọc bảng của service khác. Muốn dữ liệu của nơi khác thì gọi API hoặc nghe sự kiện.</p>
<p>Tách theo tenant có hai dạng: <b>một database mỗi tenant</b> (phiên bản 1 dùng MongoDB kiểu này, tenants và knowledge-service cấp database lúc chạy) và <b>một schema mỗi tenant</b> trong Postgres. Vì cấp phát xảy ra lúc chạy, một migration phá hủy trỏ nhầm vào database dùng chung là mất dữ liệu khách hàng, không có đường lùi.</p>
<p>Migration luôn sinh bằng công cụ. Tệp nhật ký và bản chụp là sản phẩm sinh ra, sửa tay là làm lệch.</p>
`],
['scale', 'Mở rộng và chịu lỗi', `
<p>Các nút thắt nhìn thấy trong mô phỏng này:</p>
<ul>
<li><b>Bộ chạy agent</b> là nơi tốn nhất. Mỗi lượt gọi nhiều service, nên một service chậm kéo cả lượt chậm theo.</li>
<li><b>Pool kết nối database</b>: tải cao thì truy vấn xếp hàng rồi hỏng.</li>
<li><b>LiteLLM</b> là điểm hỏng đơn: nó chết thì mọi tính năng AI dừng cùng lúc.</li>
<li><b>Chính sách mạng chặn mặc định</b>: một service chưa nằm trong danh sách cho phép của OpenFGA sẽ timeout 10 giây, chứ không bị từ chối ngay. Triệu chứng giống hệt sự cố của OpenFGA.</li>
<li><b>Một tenant ồn ào</b>: tính toán dùng chung nên một tổ chức gọi nhiều làm chậm mọi tổ chức khác, cho tới khi quota ở Tyk cắt bớt.</li>
</ul>
<p>Nguyên tắc chịu lỗi đã ghi trong repo: mọi lời chờ một phụ thuộc bên ngoài phải có hạn thời gian và khởi động ở trạng thái suy giảm, không bao giờ treo vô hạn. Quy tắc này sinh ra sau một sự cố thật: thiếu một khóa cấu hình làm client cờ tính năng không bao giờ đồng bộ xong, và mọi request treo.</p>
`],
['ops', 'Triển khai và giám sát', `
<p>Chạy trên Kubernetes, nhiều môi trường: htz-dev, staging, prod và stackit. Cấu hình nằm ở một repo riêng, một phần ở ConfigMap, một phần ở Infisical, tùy service.</p>
<p>Hệ quả hay gặp: thêm một lời gọi từ service A sang service B thì phải thêm URL của B vào cấu hình đã triển khai của A ở <b>mọi</b> môi trường. Mã nguồn để mặc định là localhost, nên thiếu cấu hình thì lời gọi hỏng im lặng, và với bên gọi kiểu từ chối an toàn thì nó hiện ra thành lỗi phân quyền chứ không phải lỗi cấu hình.</p>
<p>Log đi về Loki, xem qua Grafana. Có hai Grafana: một cho htz-dev và staging, một cho prod và stackit kể từ ngày 11 tháng 11 năm 2026. Hỏi nhầm chỗ thì trả về rỗng mà không báo lỗi.</p>
`],
['code', 'Hiện trạng mã nguồn', `
<p>Đọc ra từ chính repo, ngày 5 tháng 12 năm 2026:</p>
<ul>
<li>59 package và 63 thư viện dùng chung.</li>
<li>Khoảng 40 package có Dockerfile, tức là đóng gói và triển khai được.</li>
<li>22 service nằm trong danh sách ATRIO_STACK, là bộ service của phiên bản 2.</li>
<li>Bộ phân quyền OpenFGA có 6 bên gọi: access, blocky, integrations, knowledge-service, workflows, workspace.</li>
<li>LiteLLM có 5 bên gọi: genai-hub, knowledge-service, mastra-operators, memory, decision-map.</li>
<li>Restate dùng ở 2 chỗ: knowledge-service và workflows.</li>
</ul>
<p>Những phụ thuộc còn sống vào blocky đã được liệt kê và kiểm chứng trong quy tắc <code>atrio-v1-safety</code> của repo, không phải nhớ áng chừng.</p>
`],
['roadmap', 'Lộ trình và những điều chưa biết', `
<p><b>Hướng đã chốt</b>, ghi trong quy tắc long-term-goals của repo:</p>
<ul>
<li>Không xây connector đồng bộ nội dung từ kho tệp của bên thứ ba.</li>
<li>Không thêm bất kỳ lời gọi mới nào vào blocky.</li>
<li>Atrio không bao giờ quay về gọi blocky hay phiên bản 1 khi lỗi, mà trả lỗi rõ ràng.</li>
<li>Năng lực bật sẵn, không thêm công tắc bật tắt cho từng bot hay từng knowledge base.</li>
<li>Không thêm trách nhiệm mới vào package integrations.</li>
</ul>
<p><b>Chưa biết, và trang này không trả lời được:</b> lưu lượng thật mỗi giây, số bản chạy thật của từng service, kích thước pool thật, độ trễ p95, và chi phí thật mỗi lượt. Khi có số đo từ Grafana thì sửa giá trị mặc định trong <code>docs/simulation/specs/_platform-model.mjs</code> và bỏ chú thích giả định.</p>
`],
];
