export const context = `# CONTEXT: mô phỏng 3D "Nền tảng botticelli" (đọc trước khi sửa bất cứ thứ gì)

Trang này vẽ TOÀN BỘ hệ thống trong repo ở mức kiến trúc: Atrio (phiên bản 2) và v1 chạy song song.
Mỗi khối là một nhóm service, không phải một service đơn lẻ. Muốn xem bên trong một service thì mở
trang riêng của service đó trong \`docs/simulation-3d/\`.

## 0. File sinh ra, đừng sửa tay

\`\`\`
docs/simulation/specs/platform.mjs          ← bản mô tả, SỬA Ở ĐÂY
docs/simulation/specs/_platform-modules*.mjs ← nội dung từng khối
docs/simulation/specs/_platform-model.mjs    ← mô hình số, HUD, thanh điều khiển
docs/simulation/specs/_platform-intro.mjs    ← các mục giới thiệu
docs/simulation/systems/platform/            ← do gen.mjs sinh ra, SỬA TAY SẼ BỊ GHI ĐÈ
docs/simulation-3d.html                      ← do build.mjs sinh ra
\`\`\`

Sửa xong chạy:

\`\`\`
node docs/simulation/gen.mjs platform
node docs/simulation/build.mjs --only platform
node docs/simulation/verify.mjs platform
\`\`\`

## 1. Hai điều phải giữ đúng

**Một cụm phục vụ rất nhiều tenant, không phải một.** Tính toán dùng chung, dữ liệu tách riêng.

**Mọi con số là giả định.** Repo không chứa số đo nào về request mỗi giây, độ trễ, số bản chạy hay
kích thước pool. Mọi hằng số trong \`_platform-model.mjs\` có chú thích GIẢ ĐỊNH. Chỉ được ghi là số đo
khi người dùng đưa số thật kèm điều kiện đo.

## 2. Bản đồ khối

| Khóa | Gồm những gì |
|---|---|
| \`client\` | frontend, backoffice, v1-frontend, add-in Office, web component |
| \`edge\` | Cloudflare, Ingress, Tyk OSS, tyk-reconciler |
| \`identity\` | Zitadel, gateway-auth, iam |
| \`tenancy\` | tenancy, tenants |
| \`authz\` | OpenFGA, access |
| \`workspace\` | workspace |
| \`agent\` | mastra-operators |
| \`knowledge\` | knowledge-service, files, media-server |
| \`genai\` | genai-hub, LiteLLM |
| \`automation\` | workflows, sandboxes |
| \`integrations\` | integrations, external-connections, connector DMZ |
| \`data\` | Postgres, NATS, Redis, S3, Restate |
| \`governance\` | audit, disclosure, data-keys |
| \`v1\` | blocky, textract, v1-frontend |
| \`obs\` | Alloy, Loki, Grafana, analytics-service, reporting, product-insights |

## 3. Hợp đồng dòng chảy \`f\`

| Trường | Do khối nào đặt | Nghĩa |
|---|---|---|
| \`inn\` | kit | Request mỗi giây vào nền tảng |
| \`rest\` | mọi khối | Phần còn đi tiếp |
| \`v1\` | client | Phần lưu lượng vẫn do phiên bản 1 phục vụ |
| \`hotShare\` | client | Phần của tenant ồn ào |
| \`blocked\` | edge | Bị chặn vì giới hạn tốc độ hoặc quota |
| \`unauth\` | identity | Token hỏng hoặc hết hạn |
| \`tenantMiss\` | tenancy | Không phân giải được tenant |
| \`denied\` | authz | Bị từ chối quyền |
| \`cached\` | workspace | Trả từ bộ nhớ tạm |
| \`pods\`, \`cap\`, \`util\`, \`agentTurns\`, \`toolCalls\` | agent | Sức xử lý và mức dùng của bộ chạy agent |
| \`kbQ\` | knowledge | Lượt tra tri thức |
| \`llm\`, \`llmFail\` | genai | Lượt gọi mô hình, và phần hỏng khi LiteLLM chết |
| \`auto\` | automation | Bước tự động mỗi giây |
| \`conn\` | integrations | Lời gọi ra hệ thống bên ngoài |
| \`dbQ\`, \`dbCap\`, \`dbOver\`, \`evts\` | data | Truy vấn, sức chứa pool, phần vượt, sự kiện |
| \`audited\` | governance | Sự kiện được ghi sổ |
| \`v1Lookups\` | v1 | Lượt phiên bản 2 tra sang blocky |
| \`logLines\` | obs | Dòng log mỗi giây |
| \`failed\`, \`wait\` | nhiều khối | Cộng dồn phần hỏng và độ trễ xếp hàng |
| \`served\` | kit | Đặt sau mọi tầng, bằng \`rest\` |

## 4. Quy tắc nội dung

- Không bịa benchmark, khách hàng hay sự cố. Ví dụ dùng dữ liệu giả lập và tên miền \`.example\`.
- Không đưa secret, tên miền nội bộ hay dữ liệu thật vào file.
- Mỗi mục trong \`issues\` phải có nguyên nhân và cách xử lý làm được thật.
- Tiếng Việt, câu ngắn. Không dùng gạch ngang dài hay dấu chấm phẩy làm dấu ngăn câu.
- Nói đúng tên trong repo. blocky là package backend v1, Blockbrain là tên sản phẩm, Atrio là phiên bản 2.

## 5. Còn mở

Số đo thật từ Grafana cho request mỗi giây, số bản chạy, kích thước pool và độ trễ p95. Khi có,
sửa giá trị mặc định trong \`_platform-model.mjs\` và bỏ chú thích giả định.
`;
