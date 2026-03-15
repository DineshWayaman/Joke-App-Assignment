const fs = require('fs/promises');
const path = require('path');

const cachePath = process.env.TYPES_CACHE_FILE || path.join(__dirname, '..', '..', 'data', 'types-cache.json');

async function ensureCacheDir() {
  await fs.mkdir(path.dirname(cachePath), { recursive: true });
}

async function readTypesCache() {
  try {
    const raw = await fs.readFile(cachePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.types) ? parsed.types : [];
  } catch (_error) {
    return [];
  }
}

async function writeTypesCache(types) {
  await ensureCacheDir();
  const unique = [...new Set((types || []).map((value) => String(value).trim()).filter(Boolean))].sort();
  await fs.writeFile(cachePath, JSON.stringify({ types: unique }, null, 2), 'utf8');
  return unique;
}

module.exports = {
  readTypesCache,
  writeTypesCache,
};
