// Khuôn dựng một trang mô phỏng "bên trong một service".
// Mỗi service chỉ cần khai các SỰ KIỆN THẬT đọc từ mã nguồn (đường dẫn, bảng, chủ đề, bên gọi),
// phần còn lại là khung chung của mọi service Hono trên Bun trong repo này.
// MỌI CON SỐ LÀ GIẢ ĐỊNH.

const j = (xs, sep = ', ') => xs.join(sep);
const code = (s) => '`' + s + '`';

/* ---------- Các khối chuẩn ---------- */

const mCaller = (f) => ({
  key: 'caller', short: 'Bên gọi', tag: 'Đầu vào', title: 'Bên gọi: ai gõ cửa service này',
  role: f.callerRole || `Service này không tự chạy một mình. Lưu lượng của nó đến từ ${j(f.callers)}. Mỗi lời gọi đều mang theo token của người dùng hoặc phantom token của một hệ thống, cùng bối cảnh tenant.`,
  box: { name: 'Bên gọi', sub: f.callersShort || 'mặt tiền và service khác', x: 'caller', xv: -70, w: 7, h: 8, d: 20, color: '7dd3fc' },
  how: [
    `Bên gọi hiện tại: ${j(f.callers)}.`,
    'Mọi lời gọi đi qua Tyk gateway, không ai gọi thẳng vào pod.',
    'Lời gọi của người dùng mang JWT của Zitadel, lời gọi máy sang máy mang phantom token do gateway-auth phát.',
    'Bối cảnh tenant đi kèm trong token hoặc trong tiêu đề request, service không tự đoán.',
    ...(f.callerHow || []),
  ],
  use: f.callerUse || [
    'Mặt tiền hiển thị dữ liệu mà service này sở hữu.',
    'Một service khác cần một quyết định mà chỉ service này trả lời được.',
    'Một tác vụ nền chạy theo lịch và gọi vào đây.',
  ],
  issues: [
    ['Bên gọi không gửi đủ bối cảnh tenant', 'Thiếu tenant thì service không biết đọc dữ liệu ở đâu, và đoán là rò dữ liệu chéo tenant.', 'Từ chối sớm với lỗi rõ ràng, đừng đoán tenant mặc định.'],
    ['Thêm dấu gạch chéo cuối đường dẫn', 'Hono không khớp đường dẫn thừa dấu gạch chéo, nên trả về 404 dù mã nguồn đúng.', 'Bỏ dấu gạch chéo trước phần truy vấn khi dựng URL ở phía gọi.'],
    ['URL của service chưa có trong cấu hình đã triển khai', 'Mã nguồn để mặc định là localhost, nên khi triển khai lời gọi hỏng im lặng.', 'Thêm URL vào cấu hình đã triển khai ở mọi môi trường, và ghi URL vào log khi lỗi.'],
  ],
  stack: `Bên gọi dùng thư viện client sinh sẵn trong libs/, ví dụ ${f.clientLib || '@botticelli/clients'}. Gateway là Tyk OSS.`,
  live: '`${fmt(r.inn)} lời gọi/giây đi vào service`',
  io: {
    in: [['Thao tác của người dùng hoặc tác vụ nền', 'Nguồn thật sự sinh ra lời gọi'], ['Token', 'JWT của Zitadel hoặc phantom token']],
    out: [['Request HTTP', `Tới ${f.name} ở cổng ${f.port}`], ['Bối cảnh tenant', 'Đi kèm mọi lời gọi']],
    examples: f.callerExamples || [
      { title: 'Một lời gọi điển hình vào service', in: `GET ${f.routes[0] || '/api/v1/health'}\nAuthorization: Bearer <phantom token>\nX-Tenant: tnt_7a3c`, out: 'HTTP/1.1 200 OK\ncontent-type: application/json' },
    ],
  },
});

const mHttp = (f) => ({
  key: 'http', short: 'HTTP', tag: 'Lớp vào', title: 'Lớp HTTP: Hono, định tuyến và kiểm tra dữ liệu',
  role: `Cửa vào của tiến trình. Hono nhận request, chọn đúng handler theo đường dẫn, kiểm tra dữ liệu gửi lên bằng schema, và sinh ra đặc tả OpenAPI mà Scalar hiển thị cùng tyk-reconciler đọc.`,
  box: { name: 'Lớp HTTP', sub: `Hono, cổng ${f.port}`, x: 'http', xv: -38, w: 7, h: 9, d: 18, color: '38bdf8' },
  how: [
    `Các nhóm đường dẫn chính: ${j(f.routes.slice(0, 6).map(code))}${f.routes.length > 6 ? ` và ${f.routes.length - 6} nhóm nữa` : ''}.`,
    'Dữ liệu gửi lên kiểm bằng validator của hono-openapi, nên vừa chặn dữ liệu sai vừa xuất hiện trong đặc tả.',
    'Kiểm tra trong handler bằng safeParse thì bộ sinh OpenAPI không thấy, nên Scalar không hiện phần thân request.',
    'Chặn theo cờ tính năng hoặc theo quyền phải chạy TRƯỚC validator, nếu không thân request sai sẽ trả 400 trước khi chốt chặn kịp lên tiếng.',
    'Đường dẫn cụ thể phải gắn trước đường dẫn có tham số, vì Hono không ưu tiên đường tĩnh một cách chắc chắn.',
    ...(f.httpHow || []),
  ],
  use: [
    'Thêm một điểm cuối mới và thấy ngay trong Scalar mà không phải đọc mã nguồn.',
    'Chặn dữ liệu sai ngay ở biên của service.',
    'Cho tyk-reconciler đọc đặc tả sống để cập nhật gateway.',
  ],
  issues: [
    ['Scalar không hiện phần thân request', 'Handler tự kiểm bằng safeParse nên bộ sinh OpenAPI không thấy schema.', 'Dùng validator(\'json\', schema) của hono-openapi, rồi đọc bằng c.req.valid(\'json\').'],
    ['Đường dẫn có tham số nuốt mất đường dẫn tĩnh', 'PATCH /:name khớp luôn cả /config khi gắn sai thứ tự.', 'Gắn router có đường dẫn cụ thể trước router có tham số.'],
    ['Chốt chặn chạy sau validator', 'Thân request sai trả 400 trước khi chốt kịp trả 403 hay 503, làm lộ việc điểm cuối tồn tại.', 'Đặt middleware chặn trước validator trong chuỗi.'],
  ],
  stack: `Hono trên Bun, hono-openapi, @botticelli/api-docs và @botticelli/hono-runtime. Cổng ${f.port} khi chạy máy cá nhân.`,
  live: '`${fmt(r.rest)}/giây qua được lớp HTTP, ${fmt(r.badReq)}/giây bị trả 400`',
  io: {
    in: [['Request HTTP', 'Đường dẫn, tiêu đề, thân request'], ['Schema', 'Định nghĩa dữ liệu hợp lệ']],
    out: [['Lời gọi tới lớp ứng dụng', 'Dữ liệu đã kiểm, đã có kiểu'], ['400 Bad Request', 'Khi dữ liệu không hợp lệ'], ['Đặc tả OpenAPI', 'Cho Scalar và tyk-reconciler']],
    examples: [
      { title: 'Dữ liệu gửi lên không hợp lệ', in: `POST ${f.routes[0] || '/api/v1/items'}\n{ "name": "" }`, out: 'HTTP/1.1 400 Bad Request\n{ "error": "validation_failed", "issues": [ { "path": ["name"], "message": "không được rỗng" } ] }' },
    ],
  },
});

const mAuth = (f) => ({
  key: 'auth', short: 'Xác thực', tag: 'Danh tính', title: 'Xác thực: kiểm token và dựng bối cảnh người dùng',
  role: 'Trả lời câu hỏi người gọi là ai, trước khi bất cứ logic nghiệp vụ nào chạy. Dùng thư viện dùng chung @botticelli/auth, không service nào tự viết lại phần này.',
  box: { name: 'Xác thực', sub: '@botticelli/auth', x: 'auth', xv: -24, w: 6, h: 8, d: 16, color: 'a78bfa' },
  how: [
    'Nhận diện loại token: khóa sk-… thì đi đường khóa API, JWT thì kiểm chữ ký, còn lại thì nội soi.',
    'Phantom token do gateway-auth ký bằng RS256, kiểm bằng khóa công khai nên không phải gọi lại ai.',
    'Dựng bối cảnh người dùng từ claim: userId, orgId và vai trò.',
    'Vai trò lấy đúng giá trị trong enum dùng chung, không viết lại thành chuỗi.',
    'Thư viện dùng chung là bắt buộc, đây là quy tắc ghi trong CLAUDE.md của repo.',
    ...(f.authHow || []),
  ],
  use: [
    'Một người dùng đã đăng nhập gọi API bằng JWT.',
    'Một hệ thống gọi máy sang máy bằng khóa sk-… đã đổi sang phantom token.',
    'Một tác vụ nền gọi vào, không có người dùng nào đứng sau.',
  ],
  issues: [
    ['Tự viết lại phần kiểm token', 'Mỗi service kiểm một kiểu nên hành vi bảo mật lệch nhau và khó sửa đồng loạt.', 'Dùng @botticelli/auth. Có thể bọc thêm log của riêng service, nhưng phần lõi phải là thư viện chung.'],
    ['Tác vụ nền không có vai trò người dùng', 'Không có người dùng nào đứng sau, nên chốt chặn theo vai trò luôn từ chối.', 'Gửi đúng bối cảnh đang có và không bịa ra vai trò. Chốt chặn nào cần chạy cho cả đường không người thì đừng ràng theo vai trò.'],
    ['Token hết hạn giữa một tác vụ dài', 'Phantom token rất ngắn hạn.', 'Lấy token mới ngay trước mỗi chặng gọi, đừng giữ lại qua các bước dài.'],
  ],
  stack: '@botticelli/auth, Zitadel, gateway-auth. Khóa công khai lấy qua JWKS.',
  live: '`${fmt(r.unauth)}/giây bị loại vì token hỏng`',
  io: {
    in: [['Tiêu đề Authorization', 'JWT, phantom token, hoặc khóa sk-…']],
    out: [['Bối cảnh người dùng', 'userId, orgId, vai trò'], ['401 Unauthorized', 'Khi token hỏng hoặc hết hạn']],
    examples: [
      { title: 'Dựng bối cảnh người dùng từ token', in: 'Authorization: Bearer <JWT RS256>', out: '{ "userId": "usr_19b4", "orgId": "org_41d2", "roles": ["admin"] }' },
    ],
  },
});

const mAuthz = (f) => ({
  key: 'authz', short: 'Phân quyền', tag: 'Phân quyền', title: 'Phân quyền: hỏi OpenFGA người này có được phép không',
  role: `Biết người gọi là ai rồi thì còn phải biết họ được làm gì. Service này hỏi OpenFGA theo quan hệ, ví dụ người dùng có phải người xem của ${f.fgaObject || 'đối tượng'} này không.`,
  box: { name: 'Phân quyền', sub: 'OpenFGA', x: 'authz', xv: -10, w: 6, h: 8, d: 16, color: 'c084fc' },
  how: [
    `Câu hỏi điển hình: người dùng có quan hệ ${f.fgaRelation || 'viewer'} với ${f.fgaObject || 'đối tượng'} không.`,
    'OpenFGA nằm trong namespace riêng, sau tường lửa chặn mặc định.',
    'Namespace của service phải nằm trong danh sách cho phép openfga.fromNamespaces ở MỌI môi trường.',
    'Thiếu danh sách cho phép thì gói tin bị thả im lặng, hiện ra thành timeout 10 giây chứ không phải lỗi từ chối.',
    'Sai URL thì bị từ chối kết nối ngay, sai token thì trả 401. Timeout là dấu hiệu riêng của chính sách mạng.',
    ...(f.authzHow || []),
  ],
  use: [
    'Kiểm một người dùng có được đọc một đối tượng cụ thể không.',
    'Liệt kê những đối tượng mà một người dùng được xem.',
    'Cấp hoặc thu quyền cho một nhóm.',
  ],
  issues: [
    ['Timeout 10 giây khi gọi OpenFGA', 'Namespace chưa có trong danh sách cho phép nên gói tin bị thả, không phải bị từ chối.', 'Thêm namespace vào openfga.fromNamespaces ở cả bốn môi trường cùng lúc. Quy tắc openfga-client-onboarding của repo ghi lại đúng ca này.'],
    ['Chỉ sửa một môi trường', 'Sửa htz-dev xong thì staging và prod vẫn hỏng y hệt.', 'Sửa mọi môi trường trong cùng một thay đổi.'],
    ['Mô hình quan hệ lệch với mã nguồn', 'Mô hình đổi nhưng service vẫn hỏi theo quan hệ cũ.', 'Giữ mô hình trong mã nguồn, áp dụng lúc khởi động, và kiểm thử với store thật.'],
  ],
  stack: '@botticelli/authz và OpenFGA. Chính sách mạng dùng Cilium ở htz-dev, staging và prod, Calico ở stackit.',
  live: '`${fmt(r.denied)}/giây bị từ chối quyền`',
  io: {
    in: [['Bối cảnh người dùng', 'userId và orgId'], ['Đối tượng và hành động', 'Thứ cần kiểm']],
    out: [['Cho phép hoặc từ chối', 'Trả lời nhị phân'], ['403 Forbidden', 'Khi không được phép']],
    examples: [
      { title: 'Kiểm một quan hệ', in: `POST /stores/<store>/check\n{ "tuple_key": { "user": "user:usr_19b4", "relation": "${f.fgaRelation || 'viewer'}", "object": "${f.fgaObject || 'object'}:obj_55a1" } }`, out: '{ "allowed": true }' },
    ],
  },
});

const mApp = (f) => ({
  key: 'app', short: 'Lõi', tag: 'Lõi nghiệp vụ', title: `Lõi nghiệp vụ: quyết định mà ${f.name} sở hữu`,
  role: f.appRole,
  box: { name: f.name, sub: f.appSub || 'lõi nghiệp vụ', x: 'app', xv: 8, w: 12, h: 12, d: 22, color: 'f59e0b' },
  how: f.appHow,
  use: f.appUse,
  issues: f.appIssues,
  stack: f.stack,
  live: '`${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`',
  io: f.appIo,
});

const mStore = (f) => ({
  key: 'store', short: 'Dữ liệu', tag: 'Lưu trữ', title: 'Lưu trữ: Postgres của riêng service này',
  role: `Dữ liệu mà service này sở hữu. Không service nào khác đọc thẳng các bảng ở đây, muốn lấy thì gọi API hoặc nghe sự kiện.${f.tables.length ? ` Bảng chính: ${j(f.tables.map(code))}.` : ''}`,
  box: { name: 'Postgres', sub: f.tables.length ? `${f.tables.length} bảng chính` : 'dữ liệu của service', x: 'store', xv: 30, w: 7, h: 10, d: 18, color: '60a5fa' },
  how: [
    ...(f.tables.length ? [`Bảng chính trong mã nguồn: ${j(f.tables.map(code))}.`] : ['Dữ liệu truy cập qua Drizzle, lược đồ nằm trong chính package.']),
    'Truy cập qua Drizzle, dùng thư viện chung @botticelli/pg-kit.',
    'Dữ liệu tách theo tenant, nên mọi truy vấn phải mang theo tenant.',
    'Migration luôn sinh bằng công cụ, không bao giờ viết tay.',
    'Tệp nhật ký và bản chụp là sản phẩm sinh ra, sửa tay là làm lệch và rất khó sửa sau khi đã nhập vào nhánh chính.',
    ...(f.storeHow || []),
  ],
  use: [
    'Đọc trạng thái hiện tại để trả lời một lời gọi.',
    'Ghi lại kết quả của một quyết định.',
    'Chạy một truy vấn tổng hợp cho màn hình quản trị.',
  ],
  issues: [
    ['Pool kết nối cạn khi tải cao', 'Số truy vấn cần vượt số kết nối trong pool, nên request xếp hàng rồi hỏng.', 'Đặt kích thước pool theo số bản chạy, và suy giảm có kiểm soát thay vì treo.'],
    ['Truy vấn thiếu điều kiện tenant', 'Quên lọc theo tenant là đọc nhầm dữ liệu của tổ chức khác.', 'Lọc theo tenant ở tầng truy cập dữ liệu, và kiểm thử ca nhiều tenant.'],
    ['Migration viết tay làm lệch nhật ký', 'Dấu thời gian sai thứ tự sau khi nhập nhánh thì rất khó gỡ.', 'Sinh lại bằng công cụ sau khi đã đưa nhánh về mới nhất, đừng vá tay.'],
  ],
  stack: 'PostgreSQL, Drizzle ORM, @botticelli/pg-kit. Dữ liệu tách theo tenant bằng schema hoặc database riêng.',
  live: '`${fmt(r.dbQ)} truy vấn/giây trên pool ${nf.format(P.dbPool)} kết nối`',
  io: {
    in: [['Truy vấn đọc và ghi', 'Từ lớp ứng dụng, luôn kèm tenant']],
    out: [['Hàng dữ liệu', 'Kết quả truy vấn'], ['Lỗi hết kết nối', 'Khi pool cạn']],
    examples: f.storeExamples || [
      { title: 'Một truy vấn có lọc tenant', in: `SELECT * FROM ${f.tables[0] || 'items'} WHERE tenant_id = 'tnt_7a3c' LIMIT 20;`, out: '20 hàng, thời gian thực thi khoảng vài mili giây (giả định)' },
    ],
  },
});

const mBus = (f) => ({
  key: 'bus', short: 'Sự kiện', tag: 'Sự kiện', title: 'Sự kiện: NATS JetStream',
  role: `Việc gì không cần trả lời ngay thì đi bằng sự kiện, không gọi thẳng. ${f.pub.length ? `Service này công bố ${j(f.pub.map(code))}.` : ''} ${f.sub.length ? `Và nghe ${j(f.sub.map(code))}.` : ''}`.trim(),
  box: { name: 'NATS', sub: 'xe buýt sự kiện', x: 'bus', xv: 30, z: 26, w: 7, h: 8, d: 16, color: '22c55e' },
  how: [
    ...(f.pub.length ? [`Công bố: ${j(f.pub.map(code))}.`] : []),
    ...(f.sub.length ? [`Đăng ký nghe: ${j(f.sub.map(code))}.`] : []),
    'Chủ đề đặt theo dạng ai.blockbrain.<miền>.<việc>.vN, số phiên bản nằm ngay trong tên.',
    'Sự kiện xử lý hỏng rơi vào hàng đợi thư chết, chủ đề bắt đầu bằng ai.blockbrain.dlq.',
    'Người tiêu thụ phải chịu được việc nhận lại cùng một sự kiện, vì giao hàng có thể lặp.',
    ...(f.busHow || []),
  ],
  use: [
    'Báo cho các bối cảnh khác rằng một việc đã xảy ra, mà không cần biết ai đang nghe.',
    'Tách việc chậm ra khỏi đường trả lời người dùng.',
    'Cho sổ kiểm toán ghi lại mà không phải gọi thẳng.',
  ],
  issues: [
    ['Sự kiện nằm im trong hàng đợi thư chết', 'Người tiêu thụ hỏng thì sự kiện vào thư chết và không ai nhìn.', 'Theo dõi số lượng trong thư chết và báo động khi tăng, đừng chỉ dựa vào log.'],
    ['Nhận lại cùng một sự kiện gây ghi trùng', 'Giao hàng có thể lặp, xử lý không chịu được lặp là dữ liệu sai.', 'Dùng khóa chống trùng khi ghi, hoặc viết xử lý sao cho chạy lại vẫn ra cùng kết quả.'],
    ['Đổi hình dạng sự kiện làm hỏng bên nghe', 'Bên nghe đọc trường cũ, bên công bố đã bỏ.', 'Tăng số phiên bản trong tên chủ đề và cho hai phiên bản chạy song song cho tới khi bên nghe chuyển hết.'],
  ],
  stack: 'NATS JetStream, @botticelli/events và @botticelli/nats.',
  live: '`${fmt(r.evts)} sự kiện/giây`',
  io: {
    in: f.sub.length ? [['Sự kiện từ bối cảnh khác', j(f.sub)]] : [['Kết quả của một quyết định', 'Từ lớp ứng dụng']],
    out: f.pub.length ? [['Sự kiện công bố', j(f.pub)]] : [['Sự kiện công bố', 'Cho bối cảnh khác nghe']],
    examples: f.busExamples || [
      { title: 'Một sự kiện service này công bố', in: `SUBJECT ${f.pub[0] || 'ai.blockbrain.' + f.key + '.changed.v1'}\n{ "tenantId": "tnt_7a3c", "actor": "usr_19b4" }`, out: 'Người tiêu thụ nhận, xử lý, báo đã nhận. Hỏng thì vào hàng đợi thư chết.' },
    ],
  },
});

const mOut = (f) => ({
  key: 'out', short: 'Gọi ra', tag: 'Phụ thuộc', title: 'Gọi ra: những service mà service này cần',
  role: `Service này không tự trả lời được mọi thứ. Nó gọi ${j(f.calls)}. Mỗi phụ thuộc là một chỗ có thể chậm hoặc chết, nên lời gọi nào cũng cần hạn thời gian.`,
  box: { name: 'Gọi ra', sub: f.callsShort || 'service khác', x: 'out', xv: 52, w: 7, h: 9, d: 18, color: 'facc15' },
  how: [
    `Phụ thuộc hiện tại: ${j(f.calls)}.`,
    'Gọi qua thư viện client sinh sẵn trong libs/, không tự dựng URL bằng tay.',
    'URL của từng service đọc từ biến môi trường, mặc định trong mã nguồn là localhost.',
    'Thiếu URL trong cấu hình đã triển khai thì lời gọi hỏng im lặng, và với bên gọi kiểu từ chối an toàn thì hiện ra thành lỗi phân quyền.',
    'Mọi lời chờ một phụ thuộc bên ngoài phải có hạn thời gian, và khi hết hạn thì suy giảm có kiểm soát chứ không treo.',
    ...(f.outHow || []),
  ],
  use: [
    'Lấy một mẩu dữ liệu mà bối cảnh khác sở hữu.',
    'Nhờ một service khác ra quyết định thay vì tự quyết.',
    'Gọi một hệ thống bên ngoài qua lớp kết nối.',
  ],
  issues: [
    ['Thiếu URL của service đích khi triển khai', 'Mã nguồn để mặc định localhost, nên trong pod lời gọi hỏng mà trông như lỗi phân quyền.', 'Thêm URL vào cấu hình đã triển khai ở mọi môi trường, và ghi rõ URL trong log khi lỗi, kèm cảnh báo khi đang dùng localhost ngoài môi trường local.'],
    ['Lời chờ không có hạn thời gian', 'Phụ thuộc treo thì request treo theo, không có lỗi nào được ghi ra.', 'Đặt hạn thời gian cho mọi lời gọi, khởi động ở trạng thái suy giảm và ghi log rõ ràng.'],
    ['Phụ thuộc chậm làm hỏng cả chuỗi', 'Một service chậm kéo theo mọi service gọi nó.', 'Đặt hạn ngắn, có đường suy giảm, và đừng thử lại vô hạn.'],
  ],
  stack: `Thư viện client trong libs/ (${f.clientLib || '@botticelli/clients'}), cấu hình URL theo biến môi trường.`,
  live: '`${fmt(r.calls)} lời gọi ra/giây, ${fmt(r.outFail)}/giây hỏng`',
  io: {
    in: [['Nhu cầu của lớp ứng dụng', 'Thứ service này không tự có']],
    out: [['Lời gọi HTTP tới service khác', j(f.calls)], ['502 hoặc 503', 'Khi phụ thuộc không trả lời']],
    examples: f.outExamples || [
      { title: 'Gọi một service phụ thuộc', in: `GET ${f.callExample || 'http://botticelli-access.botticelli-access.svc.cluster.local:4081/api/v1/internal/permissions'}\nAuthorization: Bearer <phantom token>`, out: '{ "allowed": true }' },
    ],
  },
});

const mObs = (f) => ({
  key: 'obs', short: 'Quan sát', tag: 'Vận hành', title: 'Quan sát: log, số đo và cách tìm lỗi khi đã triển khai',
  role: 'Chỗ nhìn thấy service này đang làm gì khi nó chạy trong cụm. Log container đi về Loki, xem qua Grafana.',
  box: { name: 'Quan sát', sub: 'Alloy, Loki, Grafana', x: 'obs', xv: 52, z: -26, w: 7, h: 7, d: 16, color: '38bdf8' },
  how: [
    `Trong Loki, lọc theo nhãn deploy và env. Nhãn deploy của service này là ${code(f.deploy || 'botticelli-' + f.key)}.`,
    'Nhãn deploy là tên deployment của Kubernetes, không phải tên package, nên đoán sai là trả về rỗng mà không báo lỗi.',
    'Có hai Grafana: một cho htz-dev và staging, một cho prod và stackit kể từ ngày 11 tháng 11 năm 2026.',
    'Mức log nằm trong siêu dữ liệu có cấu trúc, trường detected_level.',
    'Dùng getSafeLogger khi ghi log ở chỗ chạy trước lúc logger kịp khởi tạo.',
  ],
  use: [
    'Tìm nguyên nhân một lỗi đã triển khai mà không cần quyền vào cụm.',
    'Xem một thay đổi vừa triển khai có sinh thêm lỗi không.',
    'Đếm số lần một nhánh lỗi chạy trong một khoảng thời gian.',
  ],
  issues: [
    ['Truy vấn trả về rỗng', 'Hỏi nhầm Grafana hoặc đoán sai nhãn deploy, cả hai đều trả rỗng không báo lỗi.', 'Chọn Grafana theo môi trường, rồi liệt kê giá trị nhãn deploy trước khi truy vấn.'],
    ['Lỗi quan trọng bị nuốt', 'Bắt ngoại lệ rồi bỏ qua thì sự cố thành im lặng.', 'Ghi log ở mức cảnh báo khi suy giảm, và ở mức thông tin khi phục hồi.'],
    ['Log lộ dữ liệu nhạy cảm', 'In nguyên thân request là lộ dữ liệu của tenant.', 'Che trường nhạy cảm ở lớp ghi log, đừng ghi nguyên giá trị.'],
  ],
  stack: 'Grafana Alloy thu log, Loki lưu, Grafana hiển thị. @botticelli/core cho logger, @botticelli/metrics cho số đo.',
  live: '`${fmt(r.logLines)} dòng log/giây`',
  io: {
    in: [['Dòng log của tiến trình', 'Có cấu trúc, kèm tenant và mã lần gọi']],
    out: [['Luồng log trong Loki', 'Lọc theo deploy và env'], ['Số đo', 'Cho bảng điều khiển và cảnh báo']],
    examples: [
      { title: 'Lấy log lỗi của service này trên dev', in: `{deploy="${f.deploy || 'botticelli-' + f.key}", env="htz-dev"} |= "error"`, out: '2026-12-05T08:00:01Z  ERROR  tenant tnt_7a3c: phụ thuộc không trả lời trong 3000 ms' },
    ],
  },
});

/* ---------- Mô hình số chuẩn ---------- */
const MODELS = (f) => ({
  http: `// Dữ liệu gửi lên không hợp lệ bị chặn ngay ở biên service. GIẢ ĐỊNH: 1,5%.
Object.assign(P, { badRate: 1.5 });
STAGES.push((f) => {
  f.badReq = f.rest * (P.badRate / 100);
  f.rest = Math.max(0, f.rest - f.badReq);
  f.blocked += f.badReq;
});`,
  auth: `// Token hỏng hoặc hết hạn. GIẢ ĐỊNH: 2%.
Object.assign(P, { authFail: 2 });
STAGES.push((f) => {
  f.unauth = f.rest * (P.authFail / 100);
  f.rest = Math.max(0, f.rest - f.unauth);
});`,
  authz: `// Bị từ chối quyền, và trường hợp không với tới được OpenFGA. GIẢ ĐỊNH toàn bộ.
Object.assign(P, { fgaUp: true, denyRate: 3 });
STAGES.push((f) => {
  f.denied = f.rest * (P.denyRate / 100);
  f.rest = Math.max(0, f.rest - f.denied);
  if (!P.fgaUp) { f.failed += f.rest; f.wait += 10; f.rest = 0; }   // chặn mặc định: thả gói tin, thành timeout 10 giây
});`,
  app: `// Sức xử lý của chính service. GIẢ ĐỊNH: mỗi bản chạy phục vụ ${f.perPod} đơn vị việc mỗi giây.
Object.assign(P, { pods: ${f.pods}, perPod: ${f.perPod}, auto: false });
STAGES.push((f) => {
  f.pods = P.auto ? Math.max(P.pods, Math.ceil(f.rest / P.perPod)) : P.pods;
  f.cap = f.pods * P.perPod;
  f.work = Math.min(f.rest, f.cap);
  f.util = f.cap > 0 ? f.rest / f.cap : 0;
  f.failed += Math.max(0, f.rest - f.cap);
  f.rest = f.work;
  f.wait += f.util > 1 ? Math.min(30, (f.util - 1) * 2.5) : f.util * 0.06;
  for (let i = 0; i < MAX_LANES; i++) S.laneQ[i] = Math.min(1.4, f.util);
});`,
  store: `// Tải lên database của service. GIẢ ĐỊNH: kích thước pool và số truy vấn mỗi đơn vị việc.
Object.assign(P, { dbPool: ${f.dbPool}, qPerWork: ${f.qPerWork} });
STAGES.push((f) => {
  f.dbQ = f.work * P.qPerWork;
  f.dbCap = P.dbPool * 12;                      // GIẢ ĐỊNH: mỗi kết nối phục vụ 12 truy vấn mỗi giây
  f.dbOver = Math.max(0, f.dbQ - f.dbCap);
  if (f.dbOver > 0) { f.wait += Math.min(20, f.dbOver / Math.max(1, f.dbCap) * 3); f.failed += f.dbOver * 0.04; f.rest = Math.max(0, f.rest - f.dbOver * 0.04); }
});`,
  bus: `// Sự kiện công bố ra NATS. GIẢ ĐỊNH: ${f.evtPerWork} sự kiện mỗi đơn vị việc.
STAGES.push((f) => { f.evts = f.work * ${f.evtPerWork}; });`,
  out: `// Lời gọi sang service khác. GIẢ ĐỊNH: ${f.callPerWork} lời gọi mỗi đơn vị việc.
Object.assign(P, { depsUp: true });
STAGES.push((f) => {
  f.calls = f.work * ${f.callPerWork};
  if (!P.depsUp) { f.outFail = f.calls; f.failed += f.work; f.rest = 0; f.wait += 3; }
});`,
  obs: `// Dòng log sinh ra. GIẢ ĐỊNH: mỗi lời gọi khoảng 5 dòng.
STAGES.push((f) => { f.logLines = f.inn * 5; });`,
});

const UIS = (f) => ({
  http: `HUDS.push((r) => { $('mBad').textContent = fmt(r.badReq); cls($('mBad'), r.badReq > r.inn * 0.1 ? 'warn' : ''); });
STORIES.push((r) => r.badReq > r.inn * 0.15 ? [{ level: 'main', html: \`<p><b class="warn">Rất nhiều request bị trả 400.</b> \${fmt(r.badReq)}/giây không qua được bước kiểm dữ liệu. Thường là bên gọi dùng sai hình dạng dữ liệu, hoặc một trường vừa bị siết chặt hơn mà bên gọi chưa biết.</p>\` }] : []);`,
  auth: `HUDS.push((r) => { $('mUnauth').textContent = fmt(r.unauth); });`,
  authz: `HUDS.push((r) => { $('mFga').textContent = P.fgaUp ? 'bình thường' : 'không với tới được'; cls($('mFga'), P.fgaUp ? '' : 'bad'); $('mDenied').textContent = fmt(r.denied); });
STORIES.push((r) => !P.fgaUp ? [{ level: 'main', html: '<p><b class="bad">Không với tới OpenFGA.</b> Dưới chính sách mạng chặn mặc định, gói tin bị thả chứ không bị từ chối, nên mọi lượt kiểm quyền treo tới hết hạn 10 giây rồi hỏng. Triệu chứng là timeout, không phải 401, nên dễ đọc nhầm thành sự cố của OpenFGA. Kiểm namespace của service có trong danh sách cho phép ở mọi môi trường chưa.</p>' }] : []);`,
  app: `HUDS.push((r) => {
  $('mPods').textContent = nf.format(r.pods); $('mWork').textContent = fmt(r.work);
  $('mUtil').textContent = Math.round(r.util * 100) + '%'; cls($('mUtil'), r.util > 1 ? 'bad' : r.util > 0.8 ? 'warn' : '');
  setBar('bApp', r.util);
  m_app.material.color.copy(cGreen).lerp(cRed, Math.min(1, Math.max(0, r.util - 0.5) / 0.6));
});
STORIES.push((r) => r.util > 1 ? [{ level: 'main', html: \`<p><b class="bad">Service quá tải.</b> \${fmt(r.inn)} lời gọi/giây vào, nhưng \${nf.format(r.pods)} bản chạy chỉ kham \${fmt(r.cap)}/giây, nên \${fmt(r.failed)}/giây hỏng và độ trễ xếp hàng lên \${fmtWait(r.wait)}. Bật tự co giãn hoặc tăng số bản chạy.</p>\` }] : []);`,
  store: `HUDS.push((r) => { $('mDb').textContent = fmt(r.dbQ); setBar('bDb', r.dbCap > 0 ? r.dbQ / r.dbCap : 0); cls($('mDb'), r.dbOver > 0 ? 'bad' : ''); });
STORIES.push((r) => r.dbOver > 0 ? [{ level: 'main', html: \`<p><b class="bad">Pool kết nối database đã cạn.</b> Cần \${fmt(r.dbQ)} truy vấn/giây nhưng pool chỉ kham \${fmt(r.dbCap)}, nên \${fmt(r.dbOver)}/giây phải xếp hàng. Nâng kích thước pool, giảm số truy vấn mỗi đơn vị việc, hoặc thêm bộ nhớ tạm.</p>\` }] : []);`,
  bus: `HUDS.push((r) => { $('mEvt').textContent = fmt(r.evts); });`,
  out: `HUDS.push((r) => { $('mCalls').textContent = fmt(r.calls); $('mDeps').textContent = P.depsUp ? 'bình thường' : 'không trả lời'; cls($('mDeps'), P.depsUp ? '' : 'bad'); });
STORIES.push((r) => !P.depsUp ? [{ level: 'main', html: '<p><b class="bad">Phụ thuộc không trả lời.</b> Service này cần service khác để hoàn tất công việc, nên khi phụ thuộc im lặng thì nó trả lỗi 502 hoặc 503 kèm mã, chứ không quay về đường cũ. Kiểm URL trong cấu hình đã triển khai và hạn thời gian của lời gọi.</p>' }] : []);`,
  obs: `HUDS.push((r) => { $('mLog').textContent = fmt(r.logLines); });`,
});

const STATS = {
  http: `  <h2>Lớp vào</h2>
  <div class="row"><span>Bị trả 400</span><b id="mBad"></b></div>`,
  auth: `  <div class="row"><span>Token hỏng</span><b id="mUnauth"></b></div>`,
  authz: `  <div class="row"><span>Bị từ chối quyền</span><b id="mDenied"></b></div>
  <div class="row"><span>OpenFGA</span><b id="mFga"></b></div>`,
  app: `  <h2>Lõi service</h2>
  <div class="row"><span>Bản chạy</span><b id="mPods"></b></div>
  <div class="row"><span>Đơn vị việc mỗi giây</span><b id="mWork"></b></div>
  <div class="row"><span>Mức dùng</span><b id="mUtil"></b></div>
  <div class="bar"><i id="bApp"></i></div>`,
  store: `  <h2>Dữ liệu</h2>
  <div class="row"><span>Truy vấn mỗi giây</span><b id="mDb"></b></div>
  <div class="bar"><i id="bDb"></i></div>`,
  bus: `  <div class="row"><span>Sự kiện mỗi giây</span><b id="mEvt"></b></div>`,
  out: `  <h2>Phụ thuộc</h2>
  <div class="row"><span>Lời gọi ra mỗi giây</span><b id="mCalls"></b></div>
  <div class="row"><span>Phụ thuộc</span><b id="mDeps"></b></div>`,
  obs: `  <div class="row"><span>Dòng log mỗi giây</span><b id="mLog"></b></div>`,
};

const CONTROLS = {
  http: `  <label>Tỉ lệ request sai định dạng <b data-val="badRate" data-unit="%"></b></label>
  <input type="range" data-param="badRate" min="0" max="40" step="0.5" aria-label="Tỉ lệ request sai định dạng">`,
  app: `  <label>Số bản chạy <b data-val="pods"></b></label>
  <input type="range" data-param="pods" min="1" max="40" step="1" aria-label="Số bản chạy">
  <label class="check"><input type="checkbox" data-param="auto"> Tự co giãn theo tải</label>`,
  authz: `  <label class="check"><input type="checkbox" data-param="fgaUp"> OpenFGA với tới được</label>`,
  store: `  <label>Kích thước pool kết nối <b data-val="dbPool"></b></label>
  <input type="range" data-param="dbPool" min="2" max="300" step="2" aria-label="Kích thước pool kết nối">`,
  out: `  <label class="check"><input type="checkbox" data-param="depsUp"> Phụ thuộc trả lời được</label>`,
};

const BUILDERS = { caller: mCaller, http: mHttp, auth: mAuth, authz: mAuthz, app: mApp, store: mStore, bus: mBus, out: mOut, obs: mObs };

/* ---------- Ghép thành một spec hoàn chỉnh ---------- */
export function serviceSpec(f) {
  const d = {
    pods: 3, perPod: 60, dbPool: 20, qPerWork: 2.4, evtPerWork: 0.8, callPerWork: 0.6,
    pipeline: ['caller', 'http', 'auth', 'authz', 'app', 'store', 'bus', 'out', 'obs'],
    tables: [], pub: [], sub: [], calls: [], routes: [], callers: [],
    rps: 120, rpsMax: 20000, group: 'Lõi sản phẩm', ...f,
  };
  // Service có thể thêm tầng riêng: khai trong d.custom, rồi đặt khóa vào d.pipeline đúng vị trí.
  const builders = { ...BUILDERS, ...Object.fromEntries(Object.entries(d.custom || {}).map(([k, v]) => [k, () => v.module])) };
  const models = { ...MODELS(d), ...Object.fromEntries(Object.entries(d.custom || {}).map(([k, v]) => [k, v.model])) };
  const uis = { ...UIS(d), ...Object.fromEntries(Object.entries(d.custom || {}).map(([k, v]) => [k, v.ui])) };
  const stats = { ...STATS, ...Object.fromEntries(Object.entries(d.custom || {}).map(([k, v]) => [k, v.stats])) };
  const controls = { ...CONTROLS, ...Object.fromEntries(Object.entries(d.custom || {}).map(([k, v]) => [k, v.controls])) };
  const modules = d.pipeline.map((k) => {
    if (!builders[k]) throw new Error(`Không có khuôn cho tầng "${k}" của service ${d.key}. Khai nó trong d.custom.`);
    const m = (d.override && d.override[k]) ? { ...builders[k](d), ...d.override[k] } : builders[k](d);
    return { ...m, model: models[k], ui: uis[k], stats: stats[k], controls: controls[k] };
  });
  const has = (k) => d.pipeline.includes(k);
  return {
    key: d.key, group: d.group, title: d.title, subject: d.subject,
    stackLine: d.stackLine, introTitle: d.introTitle || d.title,
    statusNote: d.statusNote || `Trang này vẽ bên trong ${d.name}, một service đang chạy trong repo. Hình dạng đọc ra từ mã nguồn, nhưng mọi con số là giả định, không phải số đo.`,
    lead: d.lead,
    statsTitle: 'Toàn service (mỗi giây)',
    legend: '<span><i class="dot" style="background:#38bdf8"></i>lời gọi thường</span><span><i class="dot" style="background:#ef4444"></i>bị chặn hoặc hỏng</span><span><i class="dot" style="background:#a78bfa"></i>trả từ bộ nhớ tạm</span><span><i class="dot" style="background:#22c55e"></i>sự kiện và log</span>',
    introSub: d.introSub,
    load: { rps: d.rps, max: d.rpsMax, title: 'Tải vào service', label: d.loadLabel || 'Lời gọi mỗi giây', inLabel: 'Lời gọi vào' },
    params: {},
    camera: { pos: [-2, 86, 164], target: [-2, 2, 0] },
    lanes: 'null',
    flowFields: { badReq: 0, unauth: 0, denied: 0, work: 0, cap: 0, util: 0, pods: 0, dbQ: 0, dbCap: 0, dbOver: 0, evts: 0, calls: 0, outFail: 0, logLines: 0, ...(d.extraFlow || {}) },
    scaleText: "`Mỗi hạt ≈ ${fmt(Math.max(1, P.rps / spawnRate()))} lời gọi. Trang này vẽ BÊN TRONG một service, nên không chia làn theo tenant.`",
    defaultStory: d.defaultStory || "`<p><b class=\"ok\">Service theo kịp tải.</b> ${fmt(r.inn)} lời gọi/giây vào, ${fmt(r.work)} đơn vị việc/giây chạy trên ${nf.format(r.pods)} bản chạy (mức dùng ${Math.round(r.util * 100)}%), sinh ra ${fmt(r.dbQ)} truy vấn và ${fmt(r.calls)} lời gọi ra mỗi giây. Độ trễ xếp hàng: ${fmtWait(r.wait)}.</p>`",
    modules,
    spawn: d.spawn || spawnFor(d),
    scenarios: d.scenarios || defaultScenarios(d, has),
    intro: d.intro || serviceIntro(d),
    context: d.context || serviceContext(d),
    rules: [
      `Chỉ sửa trong docs/simulation/specs/${d.key}.mjs rồi sinh lại. File trong systems/${d.key}/ do gen.mjs sinh ra, sửa tay sẽ bị ghi đè.`,
      `Sửa xong chạy: node docs/simulation/gen.mjs ${d.key} && node docs/simulation/build.mjs --only ${d.key} && node docs/simulation/verify.mjs ${d.key}`,
      `Trang này vẽ BÊN TRONG service ${d.name} như mã nguồn hiện có. Không thêm thành phần repo không có. Phần nào là đề xuất thì ghi rõ là đề xuất.`,
      'Mọi con số sức xử lý là giả định. Không bịa benchmark hay sự cố. Dữ liệu ví dụ là giả lập, dùng tên miền .example.',
      'Không đưa secret, tên miền nội bộ hay dữ liệu thật của tenant vào file.',
      'Tiếng Việt, câu ngắn. Không dùng gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.',
    ],
  };
}

function spawnFor(d) {
  const has = (k) => d.pipeline.includes(k);
  return `/* ---------- Một lời gọi đi từ trái sang phải qua các tầng của service ---------- */
function spawnRequest() {
  const s = S.r;
  const z = (Math.random() - .5) * 9;
  const from = v(X.caller, (Math.random() - .5) * 4, z);
  const http = v(X.http, 0, z);
  if (Math.random() < share(s.badReq, s.inn)) return spawn([from, http, v(X.http + 3, -10 - Math.random() * 4, z)], 'rej', 0);
  ${has('auth') ? `const auth = v(X.auth, 0, z);
  if (Math.random() < share(s.unauth, s.inn)) return spawn([from, http, auth, v(X.auth + 3, -10 - Math.random() * 4, z)], 'rej', 0);` : 'const auth = http;'}
  ${has('authz') ? `const az = v(X.authz, 0, z);
  if (Math.random() < share(s.denied, s.inn)) return spawn([from, http, auth, az, v(X.authz + 3, -10 - Math.random() * 4, z)], 'rej', 0);` : 'const az = auth;'}
  const app = v(X.app, 0, z);
  if (Math.random() < share(s.failed, s.inn)) return spawn([from, http, auth, az, app, v(X.app + 4, -11 - Math.random() * 4, z)], 'rej', 0, [3]);
  const path = [from, http, auth, az, app];
  ${has('store') ? `if (Math.random() < 0.72) path.push(v(X.store, 0, z));` : ''}
  ${has('out') ? `const callsOut = Math.random() < share(s.calls, Math.max(1, s.work));
  if (callsOut) path.push(v(X.out, 0, z));` : 'const callsOut = false;'}
  spawn(path, callsOut ? 'llm' : 'ok', 0, [3]);
  ${has('bus') ? `if (Math.random() < 0.35) setTimeout(() => spawn([v(X.app, 1, z), v(X.bus - 8, 0, 26), v(X.bus, 0, 26)], 'write', 0), 500);` : ''}
  ${has('obs') ? `if (Math.random() < 0.22) setTimeout(() => spawn([v(X.app, -1, z), v(X.obs - 12, -4, -26), v(X.obs, -4, -26)], 'write', 0), 800);` : ''}
}`;
}

function defaultScenarios(d, has) {
  const s = [
    ['normal', 'Ngày thường, service theo kịp', {}],
    ['peak', 'Cao điểm, chưa co giãn', { rps: Math.round(d.rps * 6) }],
    ['scaled', 'Cao điểm, đã bật tự co giãn', { rps: Math.round(d.rps * 6), auto: true }],
    ['badinput', 'Một bên gọi dùng sai hình dạng dữ liệu', { rps: Math.round(d.rps * 2), badRate: 28 }],
  ];
  if (has('store')) s.push(['dbout', 'Pool kết nối database cạn', { rps: Math.round(d.rps * 4), dbPool: 4 }]);
  if (has('authz')) s.push(['fga', 'Chưa có trong danh sách cho phép của OpenFGA', { rps: Math.round(d.rps * 1.5), fgaUp: false }]);
  if (has('out')) s.push(['depdown', 'Một phụ thuộc không trả lời', { rps: Math.round(d.rps * 1.5), depsUp: false }]);
  return s;
}

/* ---------- Phần giới thiệu và CONTEXT.md chuẩn cho một trang service ---------- */
const bul = (xs) => `<ul>\n${xs.map((x) => `<li>${x}</li>`).join('\n')}\n</ul>`;

export function serviceIntro(f) {
  const go = (k, t) => `<button data-goto="${k}">${t}</button>`;
  const has = (k) => (f.pipeline || ['caller', 'http', 'auth', 'authz', 'app', 'store', 'bus', 'out', 'obs']).includes(k);
  return [
    ['overview', 'Tổng quan', `
<p>${f.introOverview}</p>
<p>Chạy ở cổng <code>${f.port}</code> khi chạy máy cá nhân${f.owner ? `, do nhóm <code>${f.owner}</code> sở hữu` : ''}. Mã nguồn ở <code>packages/${f.key}/</code>.</p>
<p class="muted"><b>Trạng thái thật:</b> hình dạng vẽ ở đây đọc ra từ mã nguồn của repo. <b>Mọi con số trong mô phỏng là giả định</b>: repo không chứa số đo lời gọi mỗi giây, độ trễ, số bản chạy hay kích thước pool. Dùng trang này để hiểu cấu trúc, đừng dùng để lập kế hoạch dung lượng.</p>
`],
    ['problem', 'Bài toán service này giải', `
<p>${f.introProblem}</p>
${f.introNotThis ? `<p><b>Việc nó KHÔNG làm:</b> ${f.introNotThis}</p>` : ''}
`],
    ['users', 'Ai gọi và để làm gì', `
${bul(f.callers.map((c) => c))}
<p>Bấm vào ${go('caller', 'khối Bên gọi')} trong cảnh 3D để xem chi tiết đường vào.</p>
`],
    ['flow', 'Một lời gọi đi qua những gì', `
<p>Một lời gọi đi lần lượt qua các tầng, và trang này vẽ đúng thứ tự đó từ trái sang phải:</p>
<ol>
<li>${go('http', 'Lớp HTTP')}: Hono chọn handler theo đường dẫn, kiểm dữ liệu gửi lên bằng schema, sinh đặc tả OpenAPI.</li>
${has('auth') ? `<li>${go('auth', 'Xác thực')}: kiểm token, dựng bối cảnh người dùng.</li>` : ''}
${has('authz') ? `<li>${go('authz', 'Phân quyền')}: hỏi OpenFGA người này có được phép không.</li>` : ''}
<li>${go('app', 'Lõi nghiệp vụ')}: nơi quyết định thật sự được đưa ra.</li>
${has('store') ? `<li>${go('store', 'Lưu trữ')}: đọc và ghi Postgres của riêng service.</li>` : ''}
${has('bus') ? `<li>${go('bus', 'Sự kiện')}: công bố việc đã xảy ra lên NATS cho bối cảnh khác nghe.</li>` : ''}
${has('out') ? `<li>${go('out', 'Gọi ra')}: hỏi những service mà nó phụ thuộc.</li>` : ''}
<li>${go('obs', 'Quan sát')}: log đi về Loki, xem qua Grafana.</li>
</ol>
`],
    ['api', 'Bề mặt API', `
<p>Các nhóm đường dẫn đọc ra từ mã nguồn:</p>
${f.routes.length ? bul(f.routes.map((r) => `<code>${r}</code>`)) : '<p class="muted">Service này không gắn router theo kiểu nhóm đường dẫn, bề mặt của nó nằm ở lớp ứng dụng và ở hợp đồng sự kiện.</p>'}
<p class="muted">Đường dẫn <code>/api/v1/internal/…</code> dành cho máy gọi máy, không dành cho trình duyệt. Đường dẫn <code>/admin/…</code> hoặc <code>/staff/…</code> dành cho người vận hành.</p>
`],
    ['arch', 'Kiến trúc bên trong', `
<p>${f.introArch}</p>
`],
    ['data', 'Dữ liệu nó sở hữu', `
${f.tables.length ? `<p>Các bảng chính trong mã nguồn:</p>${bul(f.tables.map((t) => `<code>${t}</code>`))}` : '<p>Service này không giữ bảng riêng nào đáng kể, hoặc dữ liệu của nó nằm ở nơi khác.</p>'}
<p><b>Nguyên tắc:</b> không service nào khác đọc thẳng các bảng này. Muốn lấy thì gọi API hoặc nghe sự kiện.</p>
<p>Migration luôn sinh bằng công cụ, không viết tay. Tệp nhật ký và bản chụp là sản phẩm sinh ra.</p>
`],
    ['events', 'Sự kiện', `
${f.pub.length ? `<p><b>Công bố:</b></p>${bul(f.pub.map((s) => `<code>${s}</code>`))}` : ''}
${f.sub.length ? `<p><b>Nghe:</b></p>${bul(f.sub.map((s) => `<code>${s}</code>`))}` : ''}
${!f.pub.length && !f.sub.length ? '<p class="muted">Service này chưa công bố hay nghe chủ đề nào đáng kể, nó làm việc theo kiểu hỏi đáp đồng bộ.</p>' : ''}
<p class="muted">Chủ đề đặt theo dạng <code>ai.blockbrain.&lt;miền&gt;.&lt;việc&gt;.vN</code>. Việc xử lý hỏng rơi vào hàng đợi thư chết, chủ đề bắt đầu bằng <code>ai.blockbrain.dlq.</code></p>
`],
    ['scale', 'Nút thắt và chịu lỗi', `
<p>${f.introScale}</p>
<p class="muted">Nguyên tắc chung của repo: mọi lời chờ một phụ thuộc bên ngoài phải có hạn thời gian và khởi động ở trạng thái suy giảm, không bao giờ treo vô hạn. Quy tắc này sinh ra sau một sự cố thật, khi thiếu một khóa cấu hình làm client cờ tính năng không bao giờ đồng bộ xong và mọi request treo.</p>
`],
    ['ops', 'Vận hành và tìm lỗi', `
<p>Trong Loki, lọc theo nhãn <code>deploy="${f.deploy || 'botticelli-' + f.key}"</code> và <code>env</code>. Nhãn <code>deploy</code> là tên deployment của Kubernetes, không phải tên package, nên đoán sai là trả về rỗng mà không báo lỗi.</p>
<p>Có hai Grafana: một cho <code>htz-dev</code> và <code>staging</code>, một cho <code>prod</code> và <code>stackit</code> kể từ ngày 11 tháng 11 năm 2026. Hỏi nhầm chỗ cũng trả về rỗng.</p>
<p>Thêm một lời gọi từ service này sang service khác thì phải thêm URL của service đích vào cấu hình đã triển khai ở <b>mọi</b> môi trường. Mã nguồn để mặc định là localhost, nên thiếu cấu hình thì lời gọi hỏng im lặng.</p>
`],
    ['roadmap', 'Hiện trạng và điều chưa biết', `
<p>${f.introStatus}</p>
<p><b>Chưa biết, và trang này không trả lời được:</b> lưu lượng thật mỗi giây, số bản chạy thật, kích thước pool thật và độ trễ p95. Khi có số đo từ Grafana thì sửa giá trị mặc định trong <code>docs/simulation/specs/${f.key}.mjs</code> và bỏ chú thích giả định.</p>
`],
  ].filter((s) => s[2].trim());
}

export function serviceContext(f) {
  return `# CONTEXT: mô phỏng 3D "bên trong ${f.name}" (đọc trước khi sửa)

Trang này vẽ BÊN TRONG một service, không phải toàn nền tảng. Muốn xem bức tranh toàn hệ thống thì
mở \`docs/simulation-3d.html\`.

## 0. File sinh ra, đừng sửa tay

\`\`\`
docs/simulation/specs/${f.key}.mjs      ← bản mô tả, SỬA Ở ĐÂY
docs/simulation/specs/_service-kit.mjs  ← khuôn chung của mọi trang service
docs/simulation/systems/${f.key}/       ← do gen.mjs sinh ra, SỬA TAY SẼ BỊ GHI ĐÈ
docs/simulation-3d/${f.key}.html        ← do build.mjs sinh ra
\`\`\`

Sửa xong chạy:

\`\`\`
node docs/simulation/gen.mjs ${f.key}
node docs/simulation/build.mjs --only ${f.key}
node docs/simulation/verify.mjs ${f.key}
\`\`\`

## 1. Sự thật về service này (đọc từ mã nguồn)

- Package: \`packages/${f.key}/\`${f.owner ? `, nhóm sở hữu \`${f.owner}\`` : ''}
- Cổng khi chạy máy cá nhân: \`${f.port}\`
- Nhãn \`deploy\` trong Loki: \`${f.deploy || 'botticelli-' + f.key}\`
- Nhóm đường dẫn: ${f.routes.length ? f.routes.map((r) => '`' + r + '`').join(', ') : '(không gắn router theo nhóm)'}
- Bảng chính: ${f.tables.length ? f.tables.map((t) => '`' + t + '`').join(', ') : '(không có bảng riêng đáng kể)'}
- Công bố sự kiện: ${f.pub.length ? f.pub.map((s) => '`' + s + '`').join(', ') : '(không)'}
- Nghe sự kiện: ${f.sub.length ? f.sub.map((s) => '`' + s + '`').join(', ') : '(không)'}
- Phụ thuộc: ${f.calls.length ? f.calls.join(', ') : '(không gọi service nào khác)'}

## 2. Điều phải giữ đúng

**Mọi con số là giả định.** Repo không chứa số đo nào về lời gọi mỗi giây, độ trễ, số bản chạy hay
kích thước pool. Chỉ được ghi là số đo khi người dùng đưa số thật kèm điều kiện đo.

**Chỉ vẽ cái repo có.** Không thêm tầng, bảng hay sự kiện mà mã nguồn không có. Phần nào là đề xuất
thì phải ghi rõ là đề xuất.

## 3. Hợp đồng dòng chảy \`f\`

| Trường | Do tầng nào đặt | Nghĩa |
|---|---|---|
| \`inn\` | kit | Lời gọi mỗi giây vào service |
| \`rest\` | mọi tầng | Phần còn đi tiếp |
| \`badReq\` | http | Bị trả 400 vì dữ liệu không hợp lệ |
| \`unauth\` | auth | Token hỏng hoặc hết hạn |
| \`denied\` | authz | Bị từ chối quyền |
| \`work\`, \`cap\`, \`util\`, \`pods\` | app | Đơn vị việc, sức xử lý, mức dùng, số bản chạy |
| \`dbQ\`, \`dbCap\`, \`dbOver\` | store | Truy vấn, sức chứa pool, phần vượt |
| \`evts\` | bus | Sự kiện công bố mỗi giây |
| \`calls\`, \`outFail\` | out | Lời gọi ra và phần hỏng |
| \`logLines\` | obs | Dòng log mỗi giây |
| \`failed\`, \`wait\` | nhiều tầng | Cộng dồn phần hỏng và độ trễ xếp hàng |
| \`served\` | kit | Đặt sau mọi tầng, bằng \`rest\` |

## 4. Quy tắc nội dung

- Không bịa benchmark, khách hàng hay sự cố. Ví dụ dùng dữ liệu giả lập và tên miền \`.example\`.
- Không đưa secret, tên miền nội bộ hay dữ liệu thật vào file.
- Mỗi mục trong \`issues\` phải có nguyên nhân và cách xử lý làm được thật.
- Tiếng Việt, câu ngắn. Không dùng gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.
`;
}
