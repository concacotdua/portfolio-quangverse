import { mkdirSync, copyFileSync } from 'node:fs';
mkdirSync('public/basis', { recursive: true });
for (const ext of ['js', 'wasm']) {
  const path = 'basis_transcoder.' + ext;
  copyFileSync('node_modules/three/examples/jsm/libs/basis/' + path, 'public/basis/' + path);
}
