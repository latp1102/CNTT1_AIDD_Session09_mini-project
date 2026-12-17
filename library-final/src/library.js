// Các hàm nghiệp vụ và tiện ích dùng chung cho thư viện câu lạc bộ đọc sách.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

function normalizeCode(code) {
  return String(code || '').trim().toUpperCase();
}

function unaccentText(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function countAvailable(book, loans) {
  const activeCount = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - activeCount;
}

function loadLibraryData() {
  return {
    books: readData('books'),
    readers: readData('readers'),
    loans: readData('loans'),
  };
}

function listBooks() {
  const { books, loans } = loadLibraryData();
  const lines = books.map(book => {
    const available = countAvailable(book, loans);
    return `${book.code} | ${book.name} | ${book.author} | còn ${available}/${book.copies}`;
  });
  return { code: 0, lines };
}

function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, l) => {
    const n = Number(String(l.code).replace(/\D/g, '')) || 0;
    return Math.max(max, n);
  }, 0);
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function borrowBook(rawBookCode, rawReaderCode) {
  const typedBook = String(rawBookCode || '').trim();
  const typedReader = String(rawReaderCode || '').trim();
  if (!typedBook || !typedReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const { books, readers, loans } = loadLibraryData();
  const book = books.find(b => b.code === normalizeCode(typedBook));
  if (!book) return { code: 1, errors: [`Không có sách ${typedBook}`] };
  const reader = readers.find(r => r.code === normalizeCode(typedReader));
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${typedReader}`] };

  const currentDay = today();
  const readerLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);
  if (readerLoans.some(l => l.due_date < currentDay)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (readerLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (countAvailable(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const loanCode = nextLoanCode(loans);
  const dueDate = addDays(currentDay, 14);
  loans.push({
    code: loanCode,
    book: book.code,
    reader: reader.code,
    borrow_date: currentDay,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${loanCode}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function returnLoan(rawLoanCode) {
  const typedLoan = String(rawLoanCode || '').trim();
  if (!typedLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const { loans } = loadLibraryData();
  const loan = loans.find(l => l.code === normalizeCode(typedLoan));
  if (!loan) return { code: 1, errors: [`Không có phiếu ${typedLoan}`] };
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }
  const currentDay = today();
  loan.return_date = currentDay;
  writeData('loans', loans);
  const lateDays = daysBetween(loan.due_date, currentDay);
  const lateSuffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateSuffix}`] };
}

function listOverdue() {
  const { loans } = loadLibraryData();
  const currentDay = today();
  const overdueLoans = loans
    .filter(l => l.return_date === null && l.due_date < currentDay)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));
  if (!overdueLoans.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  const lines = overdueLoans.map(l => {
    const lateDays = daysBetween(l.due_date, currentDay);
    return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

function searchBooks(rawKeyword) {
  const typed = String(rawKeyword || '').trim();
  if (!typed) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const needle = unaccentText(typed);
  const { books, loans } = loadLibraryData();
  const matched = books.filter(b => unaccentText(b.name).includes(needle) || unaccentText(b.author).includes(needle));
  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách phù hợp với từ khóa: ${typed}`] };
  }
  const lines = matched.map(book => {
    const available = countAvailable(book, loans);
    const status = available > 0 ? `còn ${available}/${book.copies}` : `hết (0/${book.copies})`;
    return `${book.code} | ${book.name} | ${book.author} | ${status}`;
  });
  return { code: 0, lines };
}

module.exports = {
  normalizeCode,
  unaccentText,
  countAvailable,
  loadLibraryData,
  listBooks,
  nextLoanCode,
  borrowBook,
  returnLoan,
  listOverdue,
  searchBooks,
};
