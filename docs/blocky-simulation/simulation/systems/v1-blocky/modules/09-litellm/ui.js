// Số liệu, màu khối và lời diễn giải của module LiteLLM.
HUDS.push((r) => {
  $('sLlm').textContent = P.litellmUp ? fmt(r.llm) : 'đang chết';
  cls($('sLlm'), P.litellmUp ? '' : 'bad');
  llmBox.material.color.set(P.litellmUp ? 0xf97316 : 0xef4444);
});
STORIES.push((r) => (!P.litellmUp) ? [{ level: 'main', html: `<p><b class="bad">LiteLLM đang chết, ${fmt(r.llmFail)} request/giây cần AI đều hỏng.</b> Đây là điểm hỏng đơn lẻ có chủ ý: mọi lệnh gọi mô hình phải đi qua một chỗ để kiểm soát được chi phí theo tenant. Đáng chú ý là phần còn lại của sản phẩm vẫn sống: mở hội thoại cũ, duyệt tài liệu, quản trị đều chạy bình thường. Chỉ phần sinh câu trả lời là chết.</p>` }] : []);
