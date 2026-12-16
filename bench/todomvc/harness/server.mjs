// Static file server that gzips text assets like a production host would.
// Records the bytes it sent per path so size numbers do not depend on browser reporting.
import {createServer} from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {extname, join, normalize, sep} from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.map': 'application/json',
};
const GZIP = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg', '.map']);

/** Serves `root` on a free local port. Returns {url, close, sent} where sent is a Map path -> bytes. */
export async function serve(root) {
  const sent = new Map();
  const server = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (path.endsWith('/')) path += 'index.html';
      const file = normalize(join(root, path));
      if (!file.startsWith(normalize(root + sep)) && file !== normalize(root)) throw new Error('outside root');
      if (!(await stat(file)).isFile()) throw new Error('not a file');
      const ext = extname(file).toLowerCase();
      let body = await readFile(file);
      const headers = {'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'no-store'};
      if (GZIP.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
        body = gzipSync(body, {level: 9});
        headers['Content-Encoding'] = 'gzip';
      }
      headers['Content-Length'] = body.length;
      sent.set(path, body.length);
      res.writeHead(200, headers).end(body);
    } catch {
      res.writeHead(404).end('not found');
    }
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  return {
    url: `http://127.0.0.1:${server.address().port}/`,
    sent,
    close: () => new Promise((ok) => server.close(ok)),
  };
}
