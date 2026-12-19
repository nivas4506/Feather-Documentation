import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../dist');

if (!fs.existsSync(distDir)) {
  console.error(`dist directory not found at ${distDir}. Run "npm run build" first.`);
  process.exit(1);
}

function collectHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

function targetExists(rawPathname) {
  const decoded = decodeURIComponent(rawPathname);
  const rel = decoded.replace(/^\/+/, '');
  if (rel === '') {
    return fs.existsSync(path.join(distDir, 'index.html'));
  }

  const candidate = path.join(distDir, rel);
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return true;
  }
  if (fs.existsSync(path.join(candidate, 'index.html'))) {
    return true;
  }
  if (!path.extname(rel) && fs.existsSync(`${candidate}.html`)) {
    return true;
  }
  return false;
}

const htmlFiles = collectHtmlFiles(distDir);
const broken = [];
let checkedCount = 0;

const HREF_RE = /\bhref="(\/[^"#?]*)(?:[?#][^"]*)?"/g;

for (const file of htmlFiles) {
  const content = fs.readFileSync(file, 'utf8');
  const pageRel = path.relative(distDir, file).replace(/\\/g, '/');

  let match;
  while ((match = HREF_RE.exec(content)) !== null) {
    const hrefPath = match[1];
    // Ignore protocol-relative URLs like //cdn.example.com
    if (hrefPath.startsWith('//')) continue;
    checkedCount++;
    if (!targetExists(hrefPath)) {
      broken.push({ page: pageRel, href: hrefPath });
    }
  }
}

if (broken.length > 0) {
  console.error(`Found ${broken.length} broken internal link(s) across ${htmlFiles.length} pages:`);
  for (const item of broken) {
    console.error(`  - ${item.page} -> ${item.href}`);
  }
  process.exit(1);
}

console.log(`Verified ${checkedCount} internal link(s) across ${htmlFiles.length} HTML page(s). Zero broken links.`);
