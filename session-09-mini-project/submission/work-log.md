# Nhật ký Mini project 1

Đề đã chọn (`library`, `expenses` hoặc `room-booking`): library
Bản Antigravity: Antigravity IDE
Mô hình agent đã dùng: Gemini 4 Hydrogen (High)
Preset quyền (Settings > General > Global Permissions > Permission preset): Request Review
Hết hạn mức (nếu có, ghi từ lượt nào, phần nào tự làm): Không

## 1. Nhật ký làm việc với agent (AI-2)

| Lượt | Bước | Mình gửi gì (tóm tắt) | Agent đáp: hỏi gì, đề xuất gì, làm gì | Quyết định chốt |
|---|---|---|---|---|
| 1 | Brainstorm | Gửi lời giao mở hỏi đáp nguyên văn cho đề library | Đã đọc dự án. Câu 1: Nên đặt tên lệnh tìm kiếm là gì (`search <từ khóa>` hay `find <từ khóa>`, khuyên `search`)? | - |
| 2 | Brainstorm | Chọn `search <từ khóa>` | Câu 2: Tìm kiếm trên trường nào và có bỏ dấu tiếng Việt, không phân biệt hoa thường không (khuyên tìm không dấu trên tên sách và tác giả)? | Đặt tên lệnh mới là `search <từ khóa>` |
| 3 | Brainstorm | Chọn tìm không dấu, chữ thường trên tên sách và tác giả | Câu 3: Khi sách hết bản (còn 0) và khi không tìm thấy sách nào thì hiển thị thế nào, mã thoát mấy (khuyên hiện `hết (0/<tổng>)` và thông báo mã thoát 0)? | Tìm không dấu, không phân biệt hoa thường trên `name` và `author` |
| 4 | Brainstorm | Chọn hiện rõ `hết (0/<tổng>)` và thông báo mã thoát 0 khi không thấy | Trình bày các phương án đã cân nhắc, thiết kế lệnh `search` cùng 4 lệnh hợp đồng, hỏi "Điều gì sai hoặc còn thiếu?" | Sách hết bản in `hết (0/<tổng>)`; không khớp in thông báo mã thoát 0 |
| 5 | Brainstorm | Xác nhận thiết kế đúng, yêu cầu ghi spec vào `docs/specs/library.md` | Đã ghi `docs/specs/library.md` với trạng thái chờ duyệt, User story, các tiêu chí chấp nhận và Ngoài phạm vi, chưa sửa tệp khác | Chốt toàn bộ spec nháp trong `docs/specs/library.md` |
| 6 | Plan | Gửi lời giao lập plan cho spec đã duyệt `docs/specs/library.md` | Đọc `docs/specs/library.md`, `docs/contract.md`, `AGENTS.md`, ghi `docs/plans/library.md` chia 6 task nhỏ kèm Run/Expected cụ thể | Chốt cấu trúc plan 6 task trong `docs/plans/library.md` |
| 7 | Task 1 | Giao làm Task 1 trong `docs/plans/library.md` | Tạo `src/library.js` với các hàm tiện ích dùng chung, cập nhật `USAGE` và bộ điều phối `run` trong `src/app.js`, chạy `node scripts/try.js khongco` đạt | Hoàn thành Task 1 |
| 8 | Task 2 | Giao làm Task 2 trong `docs/plans/library.md` | Thêm `listBooks()` trong `src/library.js`, nối nhánh `books` trong `src/app.js`, chạy `node scripts/try.js books` in đủ 8 đầu sách mã thoát 0 | Hoàn thành Task 2 |
| 9 | Task 3 | Giao làm Task 3 trong `docs/plans/library.md` | Thêm `nextLoanCode`, `borrowBook` đủ 6 bước kiểm lỗi theo `docs/contract.md`, nối nhánh `borrow`, chạy các ca hợp lệ và báo lỗi đều khớp | Hoàn thành Task 3 |
| 10 | Task 4 | Giao làm Task 4 trong `docs/plans/library.md` | Thêm `returnLoan` cập nhật `return_date`, tính số ngày trễ, nối nhánh `return`, chạy thử trả đúng hạn, trả trễ và các ca lỗi đều đạt | Hoàn thành Task 4 |
| 11 | Task 5 | Giao làm Task 5 trong `docs/plans/library.md` | Thêm `listOverdue` sắp xếp hạn sớm trước, nối nhánh `overdue`, chạy `npm test` đạt 18/18 ca hợp đồng | Hoàn thành Task 5 |
| 12 | Task 6 | Giao làm Task 6 trong `docs/plans/library.md` | Thêm `searchBooks`, nối nhánh `search`, tạo `test/search.test.js` và cập nhật lệnh mới vào `AGENTS.md`, chạy `npm test` đạt 23/23 ca | Hoàn thành Task 6 |

## 2. Duyệt spec và plan (AI-0)

| STT | Tài liệu | Chỗ | Quyết định | Lý do |
|---|---|---|---|---|
| 1 | Spec | Tiêu chí 1–9 và 12–16 của các lệnh hợp đồng | Giữ | Đối chiếu từng chữ với `docs/contract.md` và dữ liệu `books.json`, `loans.json` cho thấy câu thông báo và mã thoát chính xác |
| 2 | Spec | Dòng trạng thái đầu tệp và các tiêu chí biên `borrow` (tiêu chí 10, 11) | Sửa | Cập nhật `Người duyệt: La The Phong · Trạng thái: đã duyệt`; bổ sung ca ưu tiên kiểm lỗi `borrow S02 BD04` (quá hạn trước hết bản) và ca nối lệnh `borrow S02 BD05 + books` chứng minh dữ liệu giữ nguyên khi lỗi |
| 3 | Spec | Định dạng câu không tìm thấy ở tiêu chí 23 (`search python`) | Sửa | Bỏ dấu ngoặc kép quanh từ khóa trong câu thông báo để tránh nhầm cú pháp trích xuất chuỗi mong đợi, đồng thời đảm bảo `search` trả mã thoát 0 khi không có kết quả và mã 1 khi thiếu từ khóa |
| 4 | Spec | Mục `## Ngoài phạm vi` (3 gạch đầu dòng) | Giữ | Chặn rõ việc thêm/sửa/xóa sách bằng lệnh, phân trang và giao diện web theo đúng tin nhắn của chị Ngọc |
| 5 | Plan | Thứ tự phụ thuộc và kích thước 6 task | Giữ | Task 1 tách hàm dùng chung trước, Task 2–5 bám 4 lệnh hợp đồng, Task 6 làm lệnh mở `search`, không task nào ôm cả app |
| 6 | Plan | Lệnh kiểm thứ hai của Task 1 | Sửa | Thay lệnh `node scripts/try.js` không tham số bằng `node src/app.js` để kiểm trực tiếp hành vi in `Cách dùng:` và mã thoát 1 của app khi thiếu tham số |

## 3. Kiểm từng task (AI-0)

| Task | Commit | Ai làm | Lệnh kiểm đã chạy | Kết quả | Quyết định | Ghi chú |
|---|---|---|---|---|---|---|
| Task 1 | `0ffd1f3` | Agent | `node scripts/try.js khongco`, `node src/app.js` | In khối `Cách dùng:` có `search <từ khóa>`, mã thoát 1 | Giữ | Đọc `git diff` chỉ thêm `src/library.js` và bộ điều phối `run` trong `src/app.js`, không sửa `data/` |
| Task 2 | `e4f2c5d` | Agent | `node scripts/try.js books` | In đúng 8 dòng sách từ `S01` tới `S08` theo `data/books.json`, mã thoát 0 | Giữ | Đối chiếu từng số bản còn (1/2, 0/1, 2/3, 1/2, 1/1, 1/2, 0/1, 1/2) khớp với `loans.json` |
| Task 3 | `cf53002` | Agent | `node scripts/try.js borrow S03 BD05`, `node scripts/try.js borrow s03 bd05 + books`, `node scripts/try.js borrow S02 BD04`, `node scripts/try.js borrow S02 BD05 + books` | Tạo `PM010` hạn `01/01/2027`, báo lỗi đúng thứ tự (quá hạn trước hết bản), báo lỗi giữ nguyên dữ liệu | Giữ | Đọc `git diff` thấy đủ 6 bước kiểm theo `docs/contract.md`, ghi dữ liệu qua `writeData('loans', loans)` |
| Task 4 | `31cfda1` | Agent | `node scripts/try.js return pm004`, `node scripts/try.js return PM003`, `node scripts/try.js return PM001`, `node scripts/try.js return PM003 + borrow S05 BD04` | Trả `PM004` đúng hạn, `PM003` trễ 8 ngày và sau đó `BD04` mượn lại được; `PM001` báo lỗi đã trả | Giữ | Tính ngày trễ bằng `daysBetween(loan.due_date, today())` chuẩn UTC, không sửa `data/` |
| Task 5 | `bfb4c0d` | Agent | `node scripts/try.js overdue`, `node scripts/try.js return PM003 + return PM009 + overdue`, `npm test` | `overdue` in `PM003` trước `PM009`; trả hết báo `Không có phiếu quá hạn`; `npm test` 18/18 ca qua | Giữ | Thử thêm với `TODAY=2026-12-23` thấy sắp xếp đúng hạn trả sớm trước, không sót `PM008` |
| Task 6 | `8d29ab0` | Agent | `node scripts/try.js search mang`, `node scripts/try.js search hung`, `node scripts/try.js search cau truc`, `node scripts/try.js search python`, `node scripts/try.js search`, `npm test` | Tìm không dấu theo tên và tác giả đúng, hiện `hết (0/1)` với `S02`, `npm test` 23/23 ca qua | Giữ | Kiểm tra `AGENTS.md` sau bổ sung vẫn dưới 60 dòng và không chạm `test/contract.test.js` |

## 4. Yêu cầu đã gửi

### Lượt 1
Mình muốn hỏi đáp trước khi làm, chưa viết code. Repo đã có hợp đồng 4 lệnh trong docs/contract.md (giữ nguyên, không đổi) và file quy ước AGENTS.md. Yêu cầu của chị Ngọc: "Thư viện câu lạc bộ đang ghi mượn trả bằng sổ tay, cuối tuần chị dò sổ mới biết ai giữ sách quá hạn. Em làm giúp chị chương trình mượn, trả sách theo quy định của câu lạc bộ. À, các bạn hay nhắn hỏi thư viện có sách về chủ đề này chủ đề kia không, chị toàn phải mở sổ dò từng dòng."
Hãy đọc dự án rồi hỏi mình từng câu một về phần chưa rõ, mỗi câu kèm vài phương án và phương án bạn khuyên. Dừng lại chờ mình trả lời; mình trả lời ngắn.
Khi đã đủ, nêu các cách làm kèm đề xuất để mình chọn, rồi trình bày lại thiết kế; cuối phần trình bày hỏi "Điều gì sai hoặc còn thiếu?".
Chỉ khi mình xác nhận mới ghi spec vào docs/specs/library.md. Dưới tiêu đề ghi một dòng "Người duyệt: (chờ) · Trạng thái: chờ duyệt". Ba mục: User story ("Là ..., mình muốn ..., để ..."); Tiêu chí chấp nhận (đánh số; mỗi tiêu chí ghi lệnh node scripts/try.js trong dấu backtick → kết quả in ra đúng từng chữ trong dấu backtick → mã thoát; có cả trường hợp lỗi); Ngoài phạm vi.
Không sửa tệp nào khác, không commit. Ghi spec xong thì dừng, chưa lập plan.

### Lượt 2
Chọn phương án khuyên: đặt tên lệnh là search <từ khóa>.

### Lượt 3
Chọn tìm không dấu, không phân biệt hoa thường trên cả tên sách và tên tác giả.

### Lượt 4
Chọn hiện rõ hết (0/tổng) khi sách hết bản; không tìm thấy thì thông báo rõ và trả mã thoát 0. Nêu các cách làm và trình bày lại thiết kế.

### Lượt 5
Đúng rồi, không thiếu gì. Ghi spec vào docs/specs/library.md ngay, chưa lập plan.

### Lượt 6
Lập plan cho spec đã duyệt docs/specs/library.md (mình đã sửa trực tiếp trong tệp và đã commit). Đọc lại spec, docs/contract.md và AGENTS.md rồi lưu plan vào docs/plans/library.md.
Đầu plan ghi một dòng **Spec:** `docs/specs/library.md`. Chia thành các task nhỏ, mỗi task có tiêu đề "### Task N: tên", mục **Files:** (Create hoặc Modify từng tệp), mục **Interfaces:** (Consumes chỉ nhắc task đứng trước; Produces), rồi các bước. Task nào cũng có dòng Run: với lệnh trong dấu backtick và dòng Expected: với kết quả cụ thể; không viết "chạy ổn", "đảm bảo...". Mỗi tiêu chí của spec phải có lệnh kiểm ở một task nào đó. Bước cuối của mỗi task là dừng để mình đọc diff, không có bước commit.
Không viết mã, không sửa tệp nào khác, không commit. Viết plan xong thì dừng, chưa làm theo plan.

### Lượt 7
Làm Task 1 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 8
Làm Task 2 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 9
Làm Task 3 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 10
Làm Task 4 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 11
Làm Task 5 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.

### Lượt 12
Làm Task 6 trong plan docs/plans/library.md. Chỉ làm đúng task này, chạy các lệnh kiểm (Run) của task và báo kết quả. Không sửa data/, không commit.
