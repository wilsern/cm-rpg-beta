// Copies the Three.js files the game uses from node_modules into vendor/three/, minified, keeping their relative imports.
// Run after changing the Three.js version:  node tools/vendor-three.mjs
import { transform } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(fileURLToPath(new URL('.', import.meta.url)), '..'), src = join(root, 'node_modules/three'), out = join(root, 'vendor/three');
const FILES = [
  ['build/three.core.js', 'three.core.js'], ['build/three.module.js', 'three.module.js'],
  ['examples/jsm/loaders/GLTFLoader.js', 'addons/loaders/GLTFLoader.js'],
  ['examples/jsm/utils/BufferGeometryUtils.js', 'addons/utils/BufferGeometryUtils.js'],
  ['examples/jsm/utils/SkeletonUtils.js', 'addons/utils/SkeletonUtils.js'],
  ['examples/jsm/libs/meshopt_decoder.module.js', 'addons/libs/meshopt_decoder.module.js']
];
for (const [from, to] of FILES) {
  const code = readFileSync(join(src, from), 'utf8');
  const { code: min } = await transform(code, { format: 'esm', minify: true, legalComments: 'inline', target: 'es2020' });
  mkdirSync(dirname(join(out, to)), { recursive: true }); writeFileSync(join(out, to), min);
  console.log(to, Math.round(min.length / 1024) + ' KB');
}
copyFileSync(join(src, 'LICENSE'), join(out, 'LICENSE'));
const v = JSON.parse(readFileSync(join(src, 'package.json'), 'utf8')).version;
writeFileSync(join(out, 'VERSION'), v + '\n'); console.log('three', v);
