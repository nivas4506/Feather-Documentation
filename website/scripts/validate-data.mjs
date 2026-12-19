import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '../src/data');

const SHA256_RE = /^[a-f0-9]{64}$/;
const URL_RE = /^https?:\/\/.+/;

const errors = [];

function fail(scope, message) {
  errors.push(`[${scope}] ${message}`);
}

function readJson(filename) {
  const fullPath = path.join(dataDir, filename);
  if (!fs.existsSync(fullPath)) {
    fail(filename, 'File does not exist');
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    fail(filename, `Invalid JSON: ${err.message}`);
    return null;
  }
}

function validateReleases(data) {
  if (!data) return;
  if (typeof data.latestStable !== 'string' || !data.latestStable.trim()) {
    fail('releases.json', 'latestStable must be a non-empty string');
  }
  if (!URL_RE.test(data.repoUrl ?? '')) {
    fail('releases.json', `Invalid repoUrl: "${data.repoUrl}"`);
  }
  if (!Array.isArray(data.channels) || data.channels.length === 0) {
    fail('releases.json', 'channels must be a non-empty array');
    return;
  }

  let foundLatest = false;
  const seenIds = new Set();

  for (const ch of data.channels) {
    if (!ch.id || !ch.label || !ch.description) {
      fail('releases.json', `Channel missing id/label/description: ${JSON.stringify(ch.id)}`);
    }
    if (!Array.isArray(ch.releases)) {
      fail('releases.json', `Channel "${ch.id}" releases must be an array`);
      continue;
    }

    for (const rel of ch.releases) {
      const ctx = `releases.json:${ch.id}/${rel.version ?? 'unknown'}`;
      if (!rel.version || !rel.releaseDate || !rel.notesUrl || !URL_RE.test(rel.releaseUrl ?? '')) {
        fail(ctx, 'Release missing version, releaseDate, notesUrl, or valid releaseUrl');
      }
      if (ch.id === 'stable' && rel.version === data.latestStable) {
        foundLatest = true;
      }
      if (!Array.isArray(rel.artifacts) || rel.artifacts.length === 0) {
        fail(ctx, 'Release must include at least one artifact');
        continue;
      }

      for (const art of rel.artifacts) {
        const actx = `${ctx}:${art.id ?? 'unknown'}`;
        if (!art.id || seenIds.has(art.id)) fail(actx, `Missing or duplicate artifact id "${art.id}"`);
        seenIds.add(art.id);

        for (const field of ['edition', 'arch', 'format', 'filename', 'size']) {
          if (typeof art[field] !== 'string' || !art[field].trim()) {
            fail(actx, `Missing or empty "${field}"`);
          }
        }
        if (!SHA256_RE.test(art.sha256 ?? '')) {
          fail(actx, `Invalid combined SHA-256 digest: "${art.sha256}"`);
        }
        if (!URL_RE.test(art.checksumUrl ?? '')) {
          fail(actx, `Invalid checksumUrl: "${art.checksumUrl}"`);
        }
        if (!URL_RE.test(art.releaseUrl ?? '')) {
          fail(actx, `Invalid releaseUrl: "${art.releaseUrl}"`);
        }
        if (!Array.isArray(art.parts) || art.parts.length === 0) {
          fail(actx, 'parts must be a non-empty array');
        } else {
          for (const part of art.parts) {
            if (!part.name || !part.size || !URL_RE.test(part.url ?? '')) {
              fail(actx, `Invalid part entry: ${JSON.stringify(part.name)}`);
            }
            if (!SHA256_RE.test(part.sha256 ?? '')) {
              fail(actx, `Invalid part SHA-256 for ${part.name}: "${part.sha256}"`);
            }
          }
        }
      }
    }
  }

  if (!foundLatest) {
    fail('releases.json', `latestStable "${data.latestStable}" not found in stable channel`);
  }
}

function validateApps(data) {
  if (!data) return;
  if (!Array.isArray(data.apps) || data.apps.length === 0) {
    fail('apps.json', 'apps must be a non-empty array');
    return;
  }
  const allowedCategories = new Set(['AI & Voice', 'Desktop & Apps', 'Windows & Gaming', 'Security & System']);
  const seen = new Set();
  for (const app of data.apps) {
    const ctx = `apps.json:${app.id ?? 'unknown'}`;
    if (!app.id || seen.has(app.id)) fail(ctx, 'Missing or duplicate app id');
    seen.add(app.id);
    if (!app.name || !app.summary || !app.icon || !app.badge) {
      fail(ctx, 'Missing name, summary, icon, or badge');
    }
    if (!allowedCategories.has(app.category)) {
      fail(ctx, `Unexpected category "${app.category}"`);
    }
  }
  if (!Array.isArray(data.packageGroups) || data.packageGroups.length === 0) {
    fail('apps.json', 'packageGroups must be a non-empty array');
    return;
  }
  const pkgTotal = data.packageGroups.reduce((acc, g) => acc + (Array.isArray(g.packages) ? g.packages.length : 0), 0);
  if (typeof data.packageCount === 'number' && pkgTotal !== data.packageCount) {
    fail('apps.json', `packageCount (${data.packageCount}) does not match sum of packageGroups (${pkgTotal})`);
  }
}

function validateBenchmarks(data) {
  if (!data) return;
  if (typeof data.methodology !== 'string' || !data.methodology.trim()) {
    fail('benchmarks.json', 'methodology must be a non-empty string');
  }
  if (!Array.isArray(data.metrics) || data.metrics.length === 0) {
    fail('benchmarks.json', 'metrics must be a non-empty array');
    return;
  }
  for (const m of data.metrics) {
    const ctx = `benchmarks.json:${m.id ?? 'unknown'}`;
    if (!m.id || !m.label || !m.unit || !m.featherDisplay) {
      fail(ctx, 'Missing required label/unit/featherDisplay fields');
    }
    if (!Array.isArray(m.comparisons) || m.comparisons.length < 2) {
      fail(ctx, 'comparisons must contain at least 2 OS entries');
      continue;
    }
    let hasFeather = false;
    for (const c of m.comparisons) {
      if (!c.system || typeof c.value !== 'number' || c.value <= 0 || !c.display) {
        fail(ctx, `Invalid comparison entry: ${JSON.stringify(c)}`);
      }
      if (c.isFeather) hasFeather = true;
    }
    if (!hasFeather) fail(ctx, 'comparisons must include a FeatherOS entry with isFeather: true');
  }
}

validateReleases(readJson('releases.json'));
validateApps(readJson('apps.json'));
validateBenchmarks(readJson('benchmarks.json'));

if (errors.length > 0) {
  console.error('Data validation failed:');
  for (const err of errors) console.error('  -', err);
  process.exit(1);
}

console.log('All real FeatherOS data manifests validated successfully (releases.json, apps.json, benchmarks.json).');
