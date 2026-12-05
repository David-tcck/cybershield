// Số liệu, màu khối và lời diễn giải của module Zitadel.
HUDS.push((r) => {
  $('sUnauth').textContent = fmt(r.unauth);
  $('sIntro').textContent = fmt(r.introspect); cls($('sIntro'), r.introspect > 300 ? 'warn' : '');
  authBox.material.color.set(0x34d399).lerp(cRed, Math.min(1, r.introspect / 800));
});
STORIES.push((r) => (r.introspect > 300) ? [{ level: 'note', html: `<p><b class="warn">Zitadel đang nhận ${fmt(r.introspect)} lượt nội soi mỗi giây.</b> Mỗi lượt là một lần gọi mạng nằm thẳng trên đường đi của request, nên Zitadel chậm là cả cụm chậm theo. Nâng tỉ lệ nhớ tạm sẽ giảm con số này, đổi lại việc thu hồi quyền có độ trễ lâu hơn.</p>` }] : []);
