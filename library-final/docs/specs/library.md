# Spec: Quản lý thư viện sách câu lạc bộ

Người duyệt: La The Phong · Trạng thái: đã duyệt

## User story

Là chị Ngọc (người phụ trách thư viện câu lạc bộ Đọc sách), mình muốn có một chương trình dòng lệnh thực hiện mượn, trả, theo dõi phiếu quá hạn theo quy định câu lạc bộ và tìm kiếm nhanh đầu sách theo từ khóa không dấu kèm trạng thái còn/hết bản, để không phải dò sổ tay từng dòng khi các bạn hỏi hay cuối tuần kiểm tra.

## Các cách đã cân nhắc

- Đặt tên lệnh mới: cân nhắc `find <từ khóa>` hoặc `search <từ khóa>`. Chọn `search <từ khóa>` vì ngắn, quen thuộc với CLI và ghép nhiều từ khóa liên tiếp thành một cụm tìm kiếm (`params.slice(1).join(' ')`).
- Phạm vi tìm kiếm và chuẩn hóa: cân nhắc tìm trên cả mã sách hay chỉ tên sách và tác giả. Chọn tìm không phân biệt hoa thường và bỏ dấu tiếng Việt (kể cả `đ`/`Đ`) trên tên sách (`name`) và tác giả (`author`), đúng với nhu cầu chị Ngọc hỏi theo chủ đề hoặc tên tác giả.
- Hiển thị trạng thái còn/hết: cân nhắc giữ nguyên `còn 0/1` hoặc ghi rõ `hết`. Chọn `còn <số bản còn>/<số bản>` khi số bản còn > 0 và `hết (0/<số bản>)` khi số bản còn bằng 0 để chị Ngọc nhìn vào trả lời ngay còn hay hết.

## Tiêu chí chấp nhận

1. Liệt kê tất cả đầu sách theo đúng thứ tự trong dữ liệu: chạy `node scripts/try.js books` → in lần lượt 8 dòng đầu sách gồm `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2`, `S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1`, `S06 | Git cho người mới | Vũ Đức Anh | còn 1/2`, `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ tạo phiếu mới với hạn trả sau 14 ngày (bạn đọc có phiếu hạn đúng hôm nay như BD05 vẫn được mượn): chạy `node scripts/try.js borrow S03 BD05` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách chấp nhận mã viết thường và cập nhật số bản còn khi nối lệnh: chạy `node scripts/try.js borrow s03 bd05 + books` → in `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Báo lỗi khi lệnh borrow thiếu tham số: chạy `node scripts/try.js borrow S01` → in `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Báo lỗi khi mã sách không tồn tại (giữ nguyên chữ người dùng gõ): chạy `node scripts/try.js borrow s99 BD01` → in `Không có sách s99` → mã thoát 1.
6. Báo lỗi khi mã bạn đọc không tồn tại: chạy `node scripts/try.js borrow S01 BD09` → in `Không có bạn đọc BD09` → mã thoát 1.
7. Báo lỗi khi bạn đọc đang có phiếu quá hạn: chạy `node scripts/try.js borrow S05 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Báo lỗi khi bạn đọc đang giữ đủ 3 cuốn chưa trả: chạy `node scripts/try.js borrow S03 BD03` → in `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Báo lỗi khi sách đã hết bản: chạy `node scripts/try.js borrow S02 BD05` → in `Sách S02 đã hết bản` → mã thoát 1.
10. Kiểm tra đúng thứ tự ưu tiên lỗi của lệnh borrow (kiểm tra bạn đọc quá hạn trước kiểm tra sách hết bản): chạy `node scripts/try.js borrow S02 BD04` → in `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
11. Khi lệnh borrow báo lỗi thì dữ liệu không bị thay đổi: chạy `node scripts/try.js borrow S02 BD05 + books` → in `Sách S02 đã hết bản` và vẫn giữ `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
12. Trả sách đúng hạn (chấp nhận mã phiếu viết thường): chạy `node scripts/try.js return pm004` → in `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
13. Trả sách trễ hạn tính đúng số ngày trễ từ hạn trả tới hôm nay: chạy `node scripts/try.js return PM003` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
14. Báo lỗi khi lệnh return thiếu mã phiếu: chạy `node scripts/try.js return` → in `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
15. Báo lỗi khi mã phiếu không tồn tại: chạy `node scripts/try.js return PM999` → in `Không có phiếu PM999` → mã thoát 1.
16. Báo lỗi khi phiếu đã được trả trước đó: chạy `node scripts/try.js return PM001` → in `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
17. Sau khi trả hết phiếu quá hạn thì bạn đọc mượn lại được: chạy `node scripts/try.js return PM003 + borrow S05 BD04` → in `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027` → mã thoát 0.
18. Liệt kê các phiếu quá hạn theo thứ tự hạn sớm trước (không tính phiếu có hạn đúng hôm nay): chạy `node scripts/try.js overdue` → in `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
19. Khi đã trả hết các phiếu quá hạn thì lệnh overdue báo không có phiếu quá hạn: chạy `node scripts/try.js return PM003 + return PM009 + overdue` → in `Không có phiếu quá hạn` → mã thoát 0.
20. Lệnh mới search tìm theo từ khóa không dấu, chữ thường trên tên sách và hiển thị số bản còn: chạy `node scripts/try.js search mang` → in `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
21. Lệnh mới search tìm theo tên tác giả không dấu: chạy `node scripts/try.js search hung` → in `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
22. Lệnh mới search tìm cụm nhiều từ khi sách đã hết bản hiển thị rõ hết: chạy `node scripts/try.js search cau truc` → in `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)` → mã thoát 0.
23. Lệnh mới search khi không có sách nào khớp thì thông báo rõ và không báo lỗi: chạy `node scripts/try.js search python` → in `Không tìm thấy sách phù hợp với từ khóa: python` → mã thoát 0.
24. Lệnh mới search báo lỗi khi thiếu từ khóa tìm kiếm: chạy `node scripts/try.js search` → in `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.
25. Báo khối hướng dẫn khi gõ lệnh không hợp lệ: chạy `node scripts/try.js khongco` → in dòng đầu `Cách dùng:` và có dòng `node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không thêm, sửa, xóa sách hoặc bạn đọc qua dòng lệnh (chị Ngọc tự cập nhật tệp JSON khi cần).
- Không phân trang, sắp xếp tùy biến hoặc lọc nâng cao nhiều trường cho kết quả `search`.
- Không xây dựng giao diện web, lưu lịch sử tìm kiếm hay gửi thông báo nhắc hạn tự động.
