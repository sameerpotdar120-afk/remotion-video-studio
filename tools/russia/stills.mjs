// Quick look at a Russia scene: bundle once, render chosen moments at half size, tile them into one sheet.
//   node tools/russia/stills.mjs RU04 <out.jpg> <t0> <t1> <t2> ...   (absolute VO times; the scene's T0 is the first arg after out)
//   STILL_W=960 STILL_COLS=2 for a closer look
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

const [id, out, t0s, ...ts] = process.argv.slice(2);
const T0 = parseFloat(t0s);
const tmp = fs.mkdtempSync(path.join(path.dirname(out), 'st_'));
const serveUrl = await bundle({ entryPoint: path.resolve('src/russia/render.tsx'), publicDir: path.resolve('public') });
const cleanup = () => { if (serveUrl.startsWith(os.tmpdir())) fs.rmSync(serveUrl, { recursive: true, force: true }); };   // each bundle copies public/ (GBs)
process.on('exit', cleanup);
process.on('uncaughtException', (e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
const comp = await selectComposition({ serveUrl, id });
const files = [];
for (const [i, s] of ts.entries()) {
  const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round((parseFloat(s) - T0) * 30)));
  const f = path.join(tmp, `${String(i).padStart(3, '0')}.jpg`);
  await renderStill({ composition: comp, serveUrl, output: f, frame, scale: 0.5, imageFormat: 'jpeg', jpegQuality: 80, timeoutInMilliseconds: 120000 });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-vf', `drawtext=text='${s}':x=10:y=10:fontsize=28:fontcolor=yellow:box=1:boxcolor=black`, f + '.l.jpg']);
  files.push(f + '.l.jpg');
}
const cols = +(process.env.STILL_COLS || 4), rows = Math.ceil(files.length / cols);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-pattern_type', 'glob', '-i', path.join(tmp, '*.l.jpg'), '-vf', `scale=${process.env.STILL_W || 480}:-1,tile=${cols}x${rows}`, '-frames:v', '1', out]);
fs.rmSync(tmp, { recursive: true });
console.log('sheet', out);
