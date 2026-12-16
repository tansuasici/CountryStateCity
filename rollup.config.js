import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import json from '@rollup/plugin-json';
import terser from '@rollup/plugin-terser';

export default [
  // Lightweight /countries-lite entry: country rows are inlined, so consumers need no JSON import
  // attributes and never load states, cities or the formatters.
  {
    input: 'countrystatecity-npm/src/countries-lite.ts',
    output: {
      file: 'countrystatecity-npm/dist/countries-lite.js',
      format: 'esm',
      sourcemap: false,
    },
    plugins: [
      json({ compact: true, preferConst: true }),
      typescript({
        tsconfig: './tsconfig.lib.json',
        declaration: false,
        declarationMap: false,
        outputToFilesystem: true,
      }),
      terser({ mangle: false, format: { comments: false } }),
    ],
  },

  // Browser build
  {
    input: 'countrystatecity-npm/src/index.browser.ts',
    external: (id) => id.startsWith('../../data/'),
    output: {
      file: 'countrystatecity-npm/dist/index.browser.js',
      format: 'esm',
      sourcemap: true,
      // Rollup otherwise writes the removed `assert` form for the lazy city import.
      importAttributesKey: 'with',
    },
    plugins: [
      resolve({
        browser: true,
        preferBuiltins: false,
      }),
      commonjs(),
      json(),
      typescript({
        tsconfig: './tsconfig.lib.json',
        declaration: false,
        declarationMap: false,
        outputToFilesystem: true,
      }),
      terser({
        compress: {
          keep_fargs: true,
          keep_infinity: true,
        },
        mangle: false,
        format: {
          comments: false,
        },
      }),
    ],
    // Data JSON remains a package asset. Consumer bundlers can split/cache it instead of
    // receiving a second copy embedded in this entrypoint.
  },

  // Node build (CommonJS)
  {
    input: 'countrystatecity-npm/src/index.node.ts',
    output: {
      file: 'countrystatecity-npm/dist/index.node.cjs',
      format: 'cjs',
      exports: 'named',
      sourcemap: true,
    },
    plugins: [
      resolve({
        preferBuiltins: true,
      }),
      commonjs(),
      json(),
      typescript({
        tsconfig: './tsconfig.lib.json',
        declaration: false,
        declarationMap: false,
        outputToFilesystem: true,
      }),
    ],
    external: ['fs', 'path', 'url'],
  },

  // Node build (ESM)
  {
    input: 'countrystatecity-npm/src/index.node.ts',
    output: {
      file: 'countrystatecity-npm/dist/index.node.mjs',
      format: 'esm',
      sourcemap: true,
    },
    plugins: [
      resolve({
        preferBuiltins: true,
      }),
      commonjs(),
      json(),
      typescript({
        tsconfig: './tsconfig.lib.json',
        declaration: true,
        declarationMap: true,
        declarationDir: 'countrystatecity-npm/dist',
        outputToFilesystem: true,
      }),
    ],
    external: ['fs', 'path', 'url'],
  },
];
