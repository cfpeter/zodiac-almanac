// A local preview only. No file paths or chart inputs are accepted.
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { render, index } from './build.mjs';

export function preview(dev = false) {
  return createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    if (!['/', '/index.html'].includes(req.url.split('?')[0])) {
      res.writeHead(404).end();
      return;
    }
    try {
      const page = dev ? Buffer.from(render()) : readFileSync(index);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': page.length });
      res.end(req.method === 'HEAD' ? undefined : page);
    } catch (error) {
      console.error(error.message);
      res.writeHead(500, { 'Content-Type': 'text/plain' }).end('Check the build in your terminal.');
    }
  });
}

if (resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4173);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Use a port between 1 and 65535.');
  const dev = process.argv.includes('--dev');
  const server = preview(dev);
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? 'Port in use. Choose another PORT.' : error.message);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => console.log(
    'http://127.0.0.1:' + port + (dev ? '  ·  Refresh after editing src/' : '  ·  Serving docs/index.html')
  ));
}
