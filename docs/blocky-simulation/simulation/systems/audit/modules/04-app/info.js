SHORT.app = 'Lõi';
INFO.app = {
  title: 'Lõi nghiệp vụ: quyết định mà audit sở hữu',
  tag: 'Lõi nghiệp vụ',
  role: 'audit nhận các sự kiện mà bối cảnh khác công bố, xếp từng cái thành một mục trong sổ theo thứ tự, rồi neo chuỗi lại để bất kỳ sửa đổi nào về sau đều lộ ra. Nó cũng phát hiện chỗ thủng trong dòng sự kiện, nên nó biết được bản ghi có đủ hay không, chứ không chỉ biết những gì nó đã nhận.',
  how: [
    'Nghe sự kiện của các bối cảnh khác thay vì bắt họ gọi thẳng vào đây.',
    'Xếp mỗi sự kiện thành một mục có số thứ tự trong sổ của đúng tenancy đó.',
    'Neo chuỗi theo chu kỳ, nên sửa một mục cũ sẽ làm lệch neo và lộ ra.',
    'Phát hiện chỗ thủng trong dòng sự kiện rồi công bố sự kiện riêng, vì thiếu mà im lặng mới là nguy hiểm.',
    'Giữ trường nhạy cảm ở dạng niêm phong, và xin khóa từ data-keys khi cần mở.',
    'Phụ thuộc theo kiểu đọc hợp đồng của rất nhiều bối cảnh khác, vì nó phải hiểu mọi loại sự kiện.',
  ],
  use: [
    'Trả lời câu hỏi của kiểm toán về việc gì đã xảy ra với dữ liệu của một tenant.',
    'Chứng minh một bản ghi chưa bị sửa kể từ lúc ghi.',
    'Phát hiện một khoảng thời gian bị thiếu sự kiện.',
  ],
  issues: [
    ['Thủng trong dòng sự kiện', 'Thiếu sự kiện thì sổ không còn đầy đủ, mà thiếu thì im lặng.', 'Phát hiện thủng và công bố sự kiện stream-gap-detected, rồi theo dõi chính sự kiện đó.'],
    ['Chuỗi neo bị rẽ nhánh', 'Hai bản ghi cùng số thứ tự nghĩa là có gì đó sai ở đường ghi.', 'Công bố sự kiện digest-chain-forked và dừng tin vào phần sau của chuỗi cho tới khi điều tra xong.'],
    ['Khóa bị hủy trong khi mục còn cần đọc', 'Mục niêm phong cần khóa từ data-keys, khóa hủy rồi thì không mở lại được.', 'Tách rõ việc hủy khóa với việc xóa mục, và ghi lại chính việc hủy khóa vào sổ.'],
  ],
  stack: 'undefined',
  live: (r) => `${fmt(r.work)} đơn vị việc/giây, mức dùng ${Math.round(r.util * 100)}%`,
};
