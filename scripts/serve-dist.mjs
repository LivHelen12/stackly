// Servidor local mínimo para testar o build com os MESMOS headers do vercel.json (inclusive a CSP).
// Uso: node scripts/serve-dist.mjs [porta]. Só para desenvolvimento; serve apenas arquivos de dist/.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';

const root = resolve('dist');
const port = Number(process.argv[2] ?? 4173);
const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const globalHeaders = config.headers.find((h) => h.source === '/(.*)').headers;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' };

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const rel = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '');
  let file = join(root, rel === '' ? 'index.html' : rel);
  // Bloqueia path traversal: o arquivo precisa ficar dentro de dist/.
  if (file !== root && !file.startsWith(root + sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    for (const h of globalHeaders) res.setHeader(h.key, h.value);
    res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
