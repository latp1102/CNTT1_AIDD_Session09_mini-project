// Bộ test cho lệnh mở rộng search (không sửa test/contract.test.js).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function runApp(args) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'search-test-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: '2026-12-18' };
  try {
    const r = spawnSync(process.execPath, [APP, ...args], { encoding: 'utf8', env, timeout: 20000 });
    return {
      code: r.status,
      stdout: String(r.stdout || '').replace(/\r\n/g, '\n').trimEnd(),
      stderr: String(r.stderr || '').replace(/\r\n/g, '\n').trimEnd(),
    };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('search: tìm theo từ khóa không dấu trên tên sách', () => {
  const r = runApp(['search', 'mang']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3');
});

test('search: tìm theo tên tác giả không dấu', () => {
  const r = runApp(['search', 'hung']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2');
});

test('search: sách hết bản hiển thị rõ hết', () => {
  const r = runApp(['search', 'cau', 'truc']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | hết (0/1)');
});

test('search: không có sách khớp', () => {
  const r = runApp(['search', 'python']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.stdout, 'Không tìm thấy sách phù hợp với từ khóa: python');
});

test('search: thiếu từ khóa báo lỗi cách dùng', () => {
  const r = runApp(['search']);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(r.stdout, '');
  assert.strictEqual(r.stderr, 'Cách dùng: node src/app.js search <từ khóa>');
});
