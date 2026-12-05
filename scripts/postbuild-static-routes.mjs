import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BROWSER_DIST = path.resolve(__dirname, '..', 'dist', 'aurora-one-pager', 'browser');
const INDEX_HTML = path.join(BROWSER_DIST, 'index.html');

if (!fs.existsSync(INDEX_HTML)) {
  console.error(`Expected build output not found at ${INDEX_HTML}`);
  process.exit(1);
}

const html = fs.readFileSync(INDEX_HTML, 'utf8');

// Create static entrypoints so Render serves all E-Book routes with 200 OK even without SPA rewrite rules
const staticRoutes = ['e-book', 'e-book/js-fullstack', 'e-book/universal'];
for (const route of staticRoutes) {
  const dir = path.join(BROWSER_DIST, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8');
}

// Also write 404.html fallback for static hosts
fs.writeFileSync(path.join(BROWSER_DIST, '404.html'), html, 'utf8');

console.log('Created static route entrypoints: /e-book, /e-book/js-fullstack, /e-book/universal, and /404.html');
