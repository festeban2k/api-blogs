import { build } from 'esbuild';
import fs from 'fs/promises';

await fs.mkdir('bundle', { recursive: true });

const result = await build({
  entryPoints: ['dist/index.js'],
  outfile: 'bundle/index.mjs',
  format: 'esm',
  bundle: true,
  platform: 'node',
  target: 'node20',
  minify: false,
  sourcemap: true,
  external: ['node-fetch', '@aws-sdk/*'],
  treeShaking: true,
  metafile: true,
  keepNames: true,
  banner: {
    js: `
      import { createRequire } from 'module';
      import { fileURLToPath } from 'url';
      import { dirname } from 'path';

      const require = createRequire(import.meta.url);
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = dirname(__filename);
      `.trim(),
  },
  mainFields: ['module', 'main'],
  conditions: ['import', 'module', 'default'],
}).catch((error) => {
  console.error('Error in esbuild:', error);
  process.exit(1);
});

if (result.metafile) {
  const stats = await fs.stat('bundle/index.mjs');
  console.log(`Final size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
}
