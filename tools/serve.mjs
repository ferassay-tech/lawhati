// Serves public/ on this PC and the home Wi-Fi: npm start
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../public', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.woff2': 'font/woff2' };

export const override = new Map(); // tests: path -> other content
export const serve = port => new Promise((ok, fail) => {
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = normalize(join(ROOT, path.endsWith('/') ? path + 'index.html' : path));
      if (!file.startsWith(ROOT + sep)) throw 0;
      const body = override.get(path) ?? await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'text/plain', 'cache-control': 'no-store' }).end(body);
    } catch { res.writeHead(404).end('not found'); }
  });
  server.once('error', fail).listen(port, () => ok(server));
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await serve(8080);
  console.log('http://localhost:8080');
  for (const a of Object.values(networkInterfaces()).flat()) if (a.family === 'IPv4' && !a.internal) console.log(`http://${a.address}:8080`);
}
