// Throwaway prototype server. Serves this folder, plus the real @dialed/patterns
// source at /engine/* with TypeScript types stripped, so the browser runs the
// exact engine the app will use. Delete with the rest of /proto.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const engine = path.resolve(root, '../../packages/patterns/src');
const port = Number(process.env.PORT) || 4321;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

http
  .createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    try {
      if (p.startsWith('/engine/')) {
        const src = await readFile(path.join(engine, path.basename(p)), 'utf8');
        res.writeHead(200, { 'content-type': types['.js'], 'cache-control': 'no-store' });
        res.end(stripTypeScriptTypes(src));
        return;
      }
      if (p === '/') p = '/index.html';
      const file = path.join(root, path.normalize(p));
      if (!file.startsWith(root)) throw new Error('outside root');
      const body = await readFile(file);
      res.writeHead(200, {
        'content-type': types[path.extname(file)] ?? 'application/octet-stream',
        'cache-control': 'no-store',
      });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end('not found');
    }
  })
  .listen(port, () => console.log(`proto on http://localhost:${port}`));
