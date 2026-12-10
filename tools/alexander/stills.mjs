// Check stills for the full Alexander edit: bundles once (public/ symlinked, not copied: it is 7.7 GB), renders one frame per VO time, half size by default.
//   node tools/alexander/stills.mjs <out_dir> <scale> <v1> [v2 ...]      (v = VO seconds; edit frame = (v + 1.5) * 30)
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [out, scaleS, ...vs] = process.argv.slice(2);
const scale = Number(scaleS);
fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/alexander/render.tsx'), symlinkPublicDir: true });
const comp = await selectComposition({ serveUrl, id: 'AlexanderFull', inputProps: {} });
for (const s of vs) {
  const v = Number(s);
  const frame = Math.round((v < 67.5 ? v : v + 1.5) * 30);
  const file = path.join(out, `v${v.toFixed(2).padStart(7, '0')}.png`);
  try {
    await renderStill({ serveUrl, composition: comp, frame, output: file, scale, overwrite: true });
    console.log('ok', v, file);
  } catch (e) {
    console.log('FAIL', v, String(e).split('\n')[0]);
  }
}
