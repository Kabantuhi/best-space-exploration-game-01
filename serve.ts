// The dev server for VERGE ATLAS: serves game/ as plain static files,
// exactly as a desktop browser would load them offline — no build step, no
// library, no network request. `node serve.ts` and open http://localhost:8080.
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(join(fileURLToPath(import.meta.url), '..', 'game'));
const portArg = Number.parseInt(process.argv.find((a) => a.startsWith('--port='))?.slice(7) ?? '', 10);
const portIndex = process.argv.indexOf('--port');
const port = Number.isInteger(portArg)
  ? portArg
  : (portIndex >= 0 && Number.isInteger(Number.parseInt(process.argv[portIndex + 1] ?? '', 10))
    ? Number.parseInt(process.argv[portIndex + 1], 10)
    : 8080);
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function listDir(dir, urlPath, res) {
  const rows = readdirSync(dir).map((name) => {
    const full = join(dir, name);
    const href = `${urlPath}${urlPath.endsWith('/') ? '' : '/'}${encodeURIComponent(name)}`;
    return statSync(full).isDirectory()
      ? `<li><a href="${href}/">${name}/</a></li>`
      : `<li><a href="${href}">${name}</a></li>`;
  });
  res.writeHead(200, { 'content-type': 'text/html' });
  res.end(`<ul>${rows.join('')}</ul>`);
}

const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  const file = resolve(join(root, path === '/' ? 'index.html' : path));
  if (!file.startsWith(root)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  if (!existsSync(file)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  if (statSync(file).isDirectory()) {
    listDir(file, path, res);
    return;
  }
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});

server.listen(port, () => console.log(`VERGE ATLAS at http://localhost:${port}`));
