import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { REFERENCE_DATA_FILES } from './lib/reference-data.mjs';

const root = path.resolve(import.meta.dirname, '..');
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const publicRoot = path.join(root, 'public/data/reference');
const versionRoot = path.join(publicRoot, version);
const checkOnly = process.argv.includes('--check');

const files = [];
for (const [publishPath, sourcePath] of REFERENCE_DATA_FILES) {
  const bytes = await readFile(path.join(root, sourcePath));
  files.push({ path: publishPath, bytes: bytes.length, sha256: sha256(bytes), content: bytes });
}
const index = `${JSON.stringify(
  {
    schemaVersion: 1,
    packageVersion: version,
    baseUrl: `/data/reference/${version}/`,
    files: files.map(({ path: filePath, bytes, sha256: digest }) => ({
      path: filePath,
      bytes,
      sha256: digest,
    })),
  },
  null,
  2
)}\n`;

if (checkOnly) {
  for (const file of [...files, { path: 'index.json', content: Buffer.from(index) }]) {
    const actual = await readFile(path.join(versionRoot, file.path)).catch(() => null);
    if (!actual || !actual.equals(file.content)) {
      throw new Error(`Reference data file is missing or stale: ${version}/${file.path}`);
    }
  }
} else {
  // Only the current release is built; older releases stay on their own deployments and tags.
  await rm(publicRoot, { recursive: true, force: true });
  for (const file of [...files, { path: 'index.json', content: Buffer.from(index) }]) {
    const destination = path.join(versionRoot, file.path);
    await mkdir(path.dirname(destination), { recursive: true });
    const temporary = `${destination}.generate-${process.pid}`;
    await writeFile(temporary, file.content);
    await rename(temporary, destination);
  }
}

console.log(
  `Reference data ${checkOnly ? 'verified' : 'published'}: ${files.length} files under /data/reference/${version}/.`
);

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}
