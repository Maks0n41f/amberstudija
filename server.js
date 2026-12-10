// Tiny static server for previewing the site locally.
// Also accepts POST /save-video (used by ad/record.html) to write the rendered ad to disk.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = process.env.PORT || 5173;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2'
};

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);

  if (req.method === 'POST' && url === '/save-video') {
    const ext = ['webm', 'wav'].includes(req.headers['x-ext']) ? req.headers['x-ext'] : 'mp4';
    const name = (req.headers['x-name'] || 'amber-studija-ad').replace(/[^a-z0-9-]/gi, '');
    const out = path.join(ROOT, 'assets', 'video', `${name}.${ext}`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      fs.writeFileSync(out, Buffer.concat(chunks));
      res.end(JSON.stringify({ saved: path.relative(ROOT, out), bytes: Buffer.concat(chunks).length }));
    });
    return;
  }

  let file = path.join(ROOT, url);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end('Not found'); }

  const stat = fs.statSync(file);
  const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const range = req.headers.range;
  if (range && type.startsWith('video')) {
    const [s, e] = range.replace('bytes=', '').split('-');
    const start = +s, end = e ? +e : stat.size - 1;
    res.writeHead(206, { 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Content-Type': type });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`Amber Studija preview: http://localhost:${PORT}`));
