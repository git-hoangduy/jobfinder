const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DIR, 'jobs.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch (e) {
    // Chỉ coi là "chưa có dữ liệu" khi file không tồn tại; file hỏng thì báo lỗi để không ghi đè mất dữ liệu cũ
    if (e.code !== 'ENOENT') throw e;
    return { jobs: {}, lastRefresh: null, removed: [] };
  }
}

function save(db) {
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, FILE);
}

module.exports = { load, save };
