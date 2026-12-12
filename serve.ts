// Tiny local server for play-testing SPIRIT MARKET in a desktop browser:
//   node serve.ts        then open http://localhost:8080
// Serves only the static files under game/, nothing else.
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = join(dirname(fileURLToPath(import.meta.url)), 'game');
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

const server = createServer((req, res) => {
  const wanted = (req.url || '/').split('?')[0];
  const relative = wanted === '/' ? 'index.html' : normalize(wanted).replace(/^\/+/, '');
  const file = join(gameDir, relative);
  if (!file.startsWith(gameDir) || !existsSync(file)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});

server.listen(8080, () => {
  console.log('SPIRIT MARKET at http://localhost:8080');
});
