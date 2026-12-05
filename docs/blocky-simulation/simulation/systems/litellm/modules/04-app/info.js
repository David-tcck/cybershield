SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà litellm sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'litellm là lớp mỏng nhưng nằm đúng chỗ hiểm: mọi token của cả nền tảng đi qua đây. Phần giá trị riêng của chúng ta không phải bản thân proxy mà là các callback tự viết, vì chúng xử lý những chỗ từng nhà cung cấp cư xử khác nhau.',
  how: [
    'Khai danh sách mô hình trong config.yaml, mỗi mô hình gắn nhà cung cấp, nhóm truy cập, nơi đặt máy chủ và họ mô hình.',
    'Bỏ bớt tham số nhà cung cấp không nhận, ví dụ bỏ temperature với mô hình bắt buộc temp bằng 1.',
    'Callback nats_usage công bố sự kiện mức dùng lên NATS, và đó là nguồn cho analytics-service.',
    'Callback bedrock_stream_guard xử lý chỗ luồng của Bedrock khác với chuẩn.',
    'Callback vertex_cache_guard xử lý chỗ cache của Vertex.',
    'Callback aleph_alpha_sa_auth và sa_token lo xác thực bằng tài khoản dịch vụ.',
    'Callback image_model_prices và image_usage_recovery lo giá và mức dùng cho mô hình sinh ảnh.',
    'Nhóm truy cập và nơi đặt máy chủ trong config là thứ giữ dữ liệu ở đúng vùng.',
  ],
  use: [
    'Một lượt chat gọi mô hình mà không cần biết nhà cung cấp nào.',
    'Đổi nhà cung cấp cho một mô hình mà bên gọi không phải sửa gì.',
  ],
  issues: [
    ['Mất sự kiện mức dùng là mất số liệu và mất hạn mức', 'Nếu callback NATS hỏng thì analytics không thấy gì, và hạn mức Compute Block không áp được.', 'Callback phải không làm chết request khi NATS hỏng, nhưng phải kêu to. Im lặng ở đây là tốn tiền thật.'],
    ['Một nhà cung cấp chết kéo theo mọi lượt chat', 'Đây là điểm đi qua duy nhất của cả nền tảng.', 'Cấu hình dự phòng ở genai-hub, và phần định tuyến của LiteLLM. Một nhà cung cấp chết nên rơi sang nhà khác chứ không hỏng cả cửa.'],
    ['Dữ liệu đi sai vùng', 'Mỗi mô hình đặt ở một nơi khác nhau, và có ràng buộc pháp lý về nơi dữ liệu được xử lý.', 'Nhóm truy cập và trường nơi đặt máy chủ trong config.yaml là thứ giữ ranh giới này. Dữ liệu STACKIT không được rời STACKIT.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
