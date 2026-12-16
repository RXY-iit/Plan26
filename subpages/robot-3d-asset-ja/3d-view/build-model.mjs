import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
// Reuse web/package.json: npm ci --prefix ../web, then node build-model.mjs.
const esbuildPath = process.env.ROBOT_ATLAS_ESBUILD || path.join(here, '../web/node_modules/esbuild/lib/main.js');
const { build } = await import(pathToFileURL(esbuildPath).href);
await build({
  entryPoints: [path.join(here, 'robot-model.js')],
  bundle: true, format: 'iife', target: ['es2020'], minify: true, legalComments: 'eof',
  outfile: path.join(here, 'robot-model.bundle.js'),
  alias: { three: path.join(here, '../web/vendor/three.module.js') },
});
