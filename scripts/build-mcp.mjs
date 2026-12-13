// Builds the @tansuasici/country-state-city-mcp bin. The source imports the core package from the
// repository; the bin instead imports the published core package, which it depends on, so the data
// files are read from that installed package and nothing is bundled twice.
import { build } from 'esbuild';
import { rm } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const outfile = path.join(root, 'countrystatecity-mcp/dist/index.js');
const corePackage = '@tansuasici/country-state-city';

const useInstalledCorePackage = {
  name: 'use-installed-core-package',
  setup(builder) {
    builder.onResolve({ filter: /countrystatecity-npm\/src\/index(\.js)?$/ }, () => ({
      path: corePackage,
      external: true,
    }));
    builder.onResolve({ filter: /data\/production-manifest\.json$/ }, () => ({
      path: `${corePackage}/data/production-manifest.json`,
      external: true,
    }));
  },
};

await rm(path.dirname(outfile), { recursive: true, force: true });
await build({
  absWorkingDir: root,
  entryPoints: ['countrystatecity-mcp/src/index.ts'],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  minify: true,
  banner: { js: '#!/usr/bin/env node' },
  plugins: [useInstalledCorePackage],
  logLevel: 'warning',
});
console.log('Built countrystatecity-mcp/dist/index.js');
