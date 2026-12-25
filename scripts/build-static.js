// Dựng bản web tĩnh vào thư mục _site/ (dùng cho GitHub Pages)
// - copy giao diện từ public/
// - xuất data.json (danh sách, nhẹ) + detail/<id>.json (mô tả từng job, chỉ tải khi mở popup)
// - config.js: bật chế độ tĩnh + thông tin repo để nút "Làm mới" gọi GitHub Actions
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const store = require('../src/store');
const { buildPayload } = require('../src/present');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, '_site');

// Phải khớp với detailUrl() trong public/app.js
const detailFile = (id) => id.replace(/[^\w-]/g, '_') + '.json';

function build() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, 'public'), OUT, { recursive: true });

  const payload = buildPayload(store.load(), { withDetail: true });
  fs.mkdirSync(path.join(OUT, 'detail'));
  for (const j of payload.jobs) {
    fs.writeFileSync(path.join(OUT, 'detail', detailFile(j.id)), JSON.stringify(j.detail));
    delete j.detail;
  }
  fs.writeFileSync(path.join(OUT, 'data.json'), JSON.stringify(payload));

  const config = {
    static: true,
    repo: process.env.GITHUB_REPOSITORY || process.env.JF_REPO || '',
    workflow: 'crawl.yml',
    branch: process.env.GITHUB_REF_NAME || 'main',
  };
  fs.writeFileSync(path.join(OUT, 'config.js'), `window.JF_CONFIG = ${JSON.stringify(config)};`);
  // Gắn mã phiên bản vào css/js để trình duyệt không dùng bản cũ trong cache sau khi cập nhật
  const index = path.join(OUT, 'index.html');
  const html = fs.readFileSync(index, 'utf8').replace(/(href|src)="(style\.css|config\.js|app\.js)"/g, (_, attr, f) => {
    const v = crypto.createHash('md5').update(fs.readFileSync(path.join(OUT, f))).digest('hex').slice(0, 8);
    return `${attr}="${f}?v=${v}"`;
  });
  fs.writeFileSync(index, html);
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
  console.log(`Đã dựng _site/ với ${payload.jobs.length} việc làm`);
}

if (require.main === module) build();
module.exports = { build };
