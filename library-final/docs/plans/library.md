# Plan: Quản lý thư viện sách câu lạc bộ

**Spec:** `docs/specs/library.md`

### Task 1: Chuẩn hóa dữ liệu dùng chung và bộ điều phối CLI

**Files:**
- Create: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: `normalizeCode`, `unaccentText`, `countAvailable`, `loadLibraryData` trong `src/library.js`; `USAGE`, `run` trong `src/app.js`

**Các bước:**
1. Tạo `src/library.js` chứa các hàm tiện ích dùng chung: `normalizeCode(code)` (trim và viết hoa), `unaccentText(text)` (chuẩn hóa NFD, bỏ dấu thanh, chuyển `đ`/`Đ` thành `d`, lowercase), `countAvailable(book, loans)` (tính số bản còn = `copies` trừ số phiếu chưa trả), và `loadLibraryData()` (gọi `readData('books')`, `readData('readers')`, `readData('loans')`).
2. Cập nhật `USAGE` trong `src/app.js` bổ sung dòng `node src/app.js search <từ khóa>` và viết bộ điều phối `run(params)` trả `{ code: 1, errors: USAGE }` khi không có lệnh hoặc lệnh chưa hỗ trợ.
3. Chạy các lệnh kiểm dưới đây rồi dừng để người duyệt đọc diff.

- Run: `node scripts/try.js khongco`
- Expected: dòng đầu `Cách dùng:`, có dòng `node src/app.js search <từ khóa>`, `mã thoát 1`
- Run: `node src/app.js`
- Expected: in khối `Cách dùng:` và thoát mã `1`

### Task 2: Lệnh `books` liệt kê đầu sách và số bản còn

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`loadLibraryData`, `countAvailable`, bộ điều phối `run`)
- Produces: `listBooks` trong `src/library.js`; nhánh lệnh `books` trong `src/app.js`

**Các bước:**
1. Thêm hàm `listBooks()` vào `src/library.js`, đọc dữ liệu qua `loadLibraryData()` và định dạng từng dòng `<mã> | <tên> | <tác giả> | còn <còn>/<tổng>` theo đúng thứ tự trong `books.json`.
2. Nối nhánh `command === 'books'` trong `src/app.js` gọi `listBooks()` và trả `{ code: 0, lines }`.
3. Chạy lệnh kiểm bên dưới rồi dừng để người duyệt đọc diff.

- Run: `node scripts/try.js books`
- Expected:
```text
S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2
S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1
S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3
S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2
S05 | Kỹ năng thuyết trình | Đỗ Hoàng Yến | còn 1/1
S06 | Git cho người mới | Vũ Đức Anh | còn 1/2
S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1
S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2
mã thoát 0
```

### Task 3: Lệnh `borrow` kiểm tra quy định mượn và tạo phiếu mới

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `countAvailable`, `loadLibraryData`), Task 2 (`listBooks`)
- Produces: `nextLoanCode`, `borrowBook` trong `src/library.js`; nhánh lệnh `borrow` trong `src/app.js`

**Các bước:**
1. Thêm `nextLoanCode(loans)` sinh mã phiếu mới `PMxxx` (số lớn nhất hiện có + 1, pad 3 chữ số) và `borrowBook(rawBookCode, rawReaderCode)` trong `src/library.js`.
2. Kiểm tra lỗi đúng thứ tự của `docs/contract.md`: thiếu tham số (`Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`) → không có sách (`Không có sách <mã gõ>`) → không có bạn đọc (`Không có bạn đọc <mã gõ>`) → bạn đọc có phiếu quá hạn (`due_date < today()`) → bạn đọc giữ >= 3 cuốn chưa trả → sách hết bản (`countAvailable <= 0`). Gặp lỗi thì trả `{ code: 1, errors: [...] }` và không ghi tệp.
3. Hợp lệ thì thêm phiếu mới (`borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`), ghi qua `writeData('loans', loans)`, trả `Đã tạo phiếu <mã>: <sách> cho <bạn đọc>, hạn trả <dd/mm/yyyy>`.
4. Nối nhánh `command === 'borrow'` trong `src/app.js` rồi dừng để người duyệt đọc diff.

- Run: `node scripts/try.js borrow S03 BD05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`
- Run: `node scripts/try.js borrow s03 bd05 + books`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, `mã thoát 0`
- Run: `node scripts/try.js borrow S01`
- Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`
- Run: `node scripts/try.js borrow s99 BD01`
- Expected: `Không có sách s99` và `mã thoát 1`
- Run: `node scripts/try.js borrow S01 BD09`
- Expected: `Không có bạn đọc BD09` và `mã thoát 1`
- Run: `node scripts/try.js borrow S05 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`
- Run: `node scripts/try.js borrow S03 BD03`
- Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05`
- Expected: `Sách S02 đã hết bản` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`
- Run: `node scripts/try.js borrow S02 BD05 + books`
- Expected: `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, `mã thoát 0`

### Task 4: Lệnh `return` ghi nhận trả sách và tính số ngày trễ

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`normalizeCode`, `loadLibraryData`), Task 3 (`borrowBook`)
- Produces: `returnLoan` trong `src/library.js`; nhánh lệnh `return` trong `src/app.js`

**Các bước:**
1. Thêm `returnLoan(rawLoanCode)` trong `src/library.js`, kiểm tra thứ tự: thiếu tham số (`Cách dùng: node src/app.js return <mã phiếu>`) → không có phiếu (`Không có phiếu <mã gõ>`) → phiếu đã trả (`Phiếu <mã> đã trả ngày <dd/mm/yyyy>`).
2. Hợp lệ thì gán `return_date = today()`, lưu `loans` bằng `writeData('loans', loans)`; tính `late = daysBetween(loan.due_date, today())`, nếu `late > 0` thêm ` (trễ <late> ngày)`.
3. Nối nhánh `command === 'return'` trong `src/app.js` rồi dừng để người duyệt đọc diff.

- Run: `node scripts/try.js return pm004`
- Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`
- Run: `node scripts/try.js return PM003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`
- Run: `node scripts/try.js return`
- Expected: `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1`
- Run: `node scripts/try.js return PM999`
- Expected: `Không có phiếu PM999` và `mã thoát 1`
- Run: `node scripts/try.js return PM001`
- Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`
- Run: `node scripts/try.js return PM003 + borrow S05 BD04`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `Đã tạo phiếu PM010: S05 cho BD04, hạn trả 01/01/2027`, `mã thoát 0`

### Task 5: Lệnh `overdue` liệt kê phiếu quá hạn và kiểm tra hợp đồng

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: Task 1 (`loadLibraryData`), Task 4 (`returnLoan`)
- Produces: `listOverdue` trong `src/library.js`; nhánh lệnh `overdue` trong `src/app.js`

**Các bước:**
1. Thêm `listOverdue()` trong `src/library.js` lọc các phiếu `return_date === null` và `due_date < today()`, sắp xếp theo `due_date` tăng dần rồi theo `code` tăng dần.
2. Trả dòng `<mã phiếu> | <mã sách> | <mã bạn đọc> | hạn <dd/mm/yyyy> | trễ <n> ngày`, hoặc `Không có phiếu quá hạn` khi danh sách rỗng.
3. Nối nhánh `command === 'overdue'` trong `src/app.js`, chạy `npm test` kiểm tra toàn bộ 18 ca hợp đồng rồi dừng để người duyệt đọc diff.

- Run: `node scripts/try.js overdue`
- Expected:
```text
PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày
PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày
mã thoát 0
```
- Run: `node scripts/try.js return PM003 + return PM009 + overdue`
- Expected: `Không có phiếu quá hạn` và `mã thoát 0`
- Run: `npm test`
- Expected: `pass 18`, `fail 0`

### Task 6: Lệnh `search` tìm sách không dấu, thêm test và cập nhật AGENTS.md

**Files:**
- Modify: `src/library.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Create: `test/search.test.js`

**Interfaces:**
- Consumes: Task 1 (`unaccentText`, `loadLibraryData`, `countAvailable`), Task 2 (`listBooks`), Task 5 (`listOverdue`)
- Produces: `searchBooks` trong `src/library.js`; nhánh lệnh `search` trong `src/app.js`; bộ kiểm `test/search.test.js`

**Các bước:**
1. Thêm `searchBooks(rawKeyword)` trong `src/library.js`: ghép và trim từ khóa, rỗng thì báo `Cách dùng: node src/app.js search <từ khóa>` với mã thoát 1; chuẩn hóa `unaccentText(keyword)` và khớp chuỗi con trên `unaccentText(book.name)` hoặc `unaccentText(book.author)`.
2. Định dạng mỗi sách khớp là `<mã> | <tên> | <tác giả> | còn <còn>/<tổng>` (nếu còn > 0) hoặc `<mã> | <tên> | <tác giả> | hết (0/<tổng>)` (nếu còn = 0); không có sách khớp thì in `Không tìm thấy sách phù hợp với từ khóa: <từ khóa đã trim>`, mã thoát 0.
3. Nối nhánh `command === 'search'` trong `src/app.js`, tạo `test/search.test.js` kiểm tra lệnh `search`, bổ sung lệnh `node scripts/try.js search mang` vào mục `## Lệnh` của `AGENTS.md`, rồi dừng để người duyệt đọc diff.

- Run: `node scripts/try.js search mang`
- Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`
- Run: `node scripts/try.js search hung`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`
- Run: `node scripts/try.js search cau truc`
- Expected: `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)` và `mã thoát 0`
- Run: `node scripts/try.js search python`
- Expected: `Không tìm thấy sách phù hợp với từ khóa: python` và `mã thoát 0`
- Run: `node scripts/try.js search`
- Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`
- Run: `npm test`
- Expected: `pass 23`, `fail 0`
