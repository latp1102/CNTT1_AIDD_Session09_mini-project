# AGENTS.md - Thư viện câu lạc bộ đọc sách

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Xem danh sách sách (bản sao dữ liệu, hôm nay 18/12/2026): `node scripts/try.js books`
- Xem phiếu quá hạn (bản sao dữ liệu): `node scripts/try.js overdue`
- Tìm kiếm sách theo từ khóa không dấu: `node scripts/try.js search mang`
- Chạy trực tiếp ứng dụng: `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` trả `{ code, lines, errors }`.
- `src/store.js`: cung cấp `readData(name)` và `writeData(name, data)` đọc/ghi theo `APP_DATA` hoặc `data/`.
- `src/dates.js`: cung cấp `today()`, `addDays()`, `daysBetween()`, `formatDate()` dùng giờ UTC và biến `TODAY`.
- `data/`: dữ liệu thật `data/books.json`, `data/readers.json`, `data/loans.json`.
- `docs/contract.md`: hợp đồng 4 lệnh cố định, câu thông báo và mã thoát.
- `scripts/try.js`: chạy thử lệnh trên bản sao dữ liệu; `test/contract.test.js`: bộ test hợp đồng 18 ca.

## Quy ước code
- Dùng Node.js thuần (CommonJS `require`/`module.exports`), không cài thêm thư viện ngoài.
- Mọi thao tác đọc/ghi JSON phải qua `readData` và `writeData` trong `src/store.js`.
- Ngày hiện tại phải lấy qua `today()` trong `src/dates.js`; ngày lưu `YYYY-MM-DD`, hiển thị `dd/mm/yyyy` qua `formatDate()`.
- Thành công: in qua `console.log`, mã thoát `0`. Lỗi người dùng: in đúng 1 câu qua `console.error`, mã thoát `1`, giữ nguyên dữ liệu.
- Mã sách, mã bạn đọc, mã phiếu bỏ khoảng trắng hai đầu và không phân biệt hoa thường; câu báo thành công dùng mã chuẩn in hoa, câu lỗi `"Không có ..."` giữ đúng chữ người dùng gõ (đã trim).

## Không được làm
- Không sửa tay các tệp trong `data/` (luôn thử ghi bằng `node scripts/try.js`).
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, `package.json`.
- Không chạy `npm install` hay thêm `node_modules/`.
- Không tự ý chạy `git add` hoặc `git commit`; chỉ sửa đúng phạm vi được giao và dừng để người duyệt kiểm tra.
