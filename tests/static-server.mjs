// Zero-dependency static file server for tests and local preview.
// Serves the repository root over HTTP. Port comes from PORT env (default 8871).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, normalize, extname, dirname } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT) || 8871;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
  '.map': 'application/json; charset=utf-8',
};

async function resolvePath(urlPath) {
  // Strip query string and decode.
  let p = decodeURIComponent(urlPath.split('?')[0]);
  if (p === '/' || p === '') p = '/index.html';
  // Prevent path traversal by normalizing and re-anchoring to ROOT.
  const safe = normalize(join(ROOT, p)).replace(/^(\.\.[/\\])+/, '');
  if (!safe.startsWith(ROOT)) return null;
  try {
    const s = await stat(safe);
    if (s.isDirectory()) return resolvePath(join(p, 'index.html'));
    return safe;
  } catch {
    return null;
  }
}

export function createStaticServer() {
  return createServer(async (req, res) => {
    const filePath = await resolvePath(req.url || '/');
    if (!filePath) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }
    try {
      const body = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Server Error');
    }
  });
}

// Run directly: `node tests/static-server.mjs`
if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  createStaticServer().listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Static server running at http://localhost:${PORT}/`);
  });
}
