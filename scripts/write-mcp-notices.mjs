// The MCP bin ships its third-party code inside one file, so their licence notices ship with it.
import { build } from 'esbuild';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const { metafile } = await build({
  absWorkingDir: root,
  entryPoints: ['countrystatecity-mcp/src/index.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  // Package dependencies are installed next to the bin, so the bundle does not carry them.
  external: ['js-yaml', 'xml-js'],
  metafile: true,
  write: false,
  logLevel: 'silent',
});

const packageDirectories = new Set();
for (const input of Object.keys(metafile.inputs)) {
  const match = /^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(input);
  if (match) packageDirectories.add(match[1]);
}

const notices = [];
for (const directory of [...packageDirectories].sort()) {
  const absolute = path.join(root, directory);
  const manifest = JSON.parse(await readFile(path.join(absolute, 'package.json'), 'utf8'));
  const licenseFile = (await readdir(absolute)).find((name) => /^licen[cs]e/i.test(name));
  const text = licenseFile
    ? (await readFile(path.join(absolute, licenseFile), 'utf8')).trim()
    : `License: ${manifest.license}`;
  notices.push(`${manifest.name}@${manifest.version}\n\n${text}`);
}

await writeFile(
  path.join(root, 'countrystatecity-mcp/dist/THIRD_PARTY_LICENSES.txt'),
  `${notices.join('\n\n---\n\n')}\n`
);
console.log(`Wrote licence notices for ${notices.length} bundled packages.`);
