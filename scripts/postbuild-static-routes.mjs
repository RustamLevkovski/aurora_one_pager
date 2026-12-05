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

// Create static /e-book/index.html so Render serves /e-book with 200 OK even without SPA rewrite rules
const ebookDir = path.join(BROWSER_DIST, 'e-book');
fs.mkdirSync(ebookDir, { recursive: true });
fs.writeFileSync(path.join(ebookDir, 'index.html'), html, 'utf8');

// Also write 404.html fallback for static hosts
fs.writeFileSync(path.join(BROWSER_DIST, '404.html'), html, 'utf8');

console.log('Created static route entrypoints: /e-book/index.html and /404.html');
