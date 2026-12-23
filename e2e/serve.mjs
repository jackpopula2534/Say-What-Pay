// เสิร์ฟเวอร์ชันเว็บที่ export แล้ว (โฟลเดอร์ dist) สำหรับชุดทดสอบ — ทุกเส้นทางที่ไม่ใช่ไฟล์ส่ง index.html กลับ
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'dist');
const port = Number(process.env.E2E_PORT ?? 8099);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.css': 'text/css' };

if (!existsSync(join(root, 'index.html'))) {
  console.error('ไม่พบ dist/index.html — รัน "npx expo export --platform web" ก่อน');
  process.exit(1);
}

createServer((req, res) => {
  const path = normalize(decodeURIComponent((req.url ?? '/').split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  let file = join(root, path);
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html');
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`e2e server http://127.0.0.1:${port}`));
