// The full Alexander video in 4K (30 fps, --scale=2 of the 1920x1080 design frame), one file per scene, with the full
// mix (public/alexander/audio/full_mix.wav) cut to each scene. Bundles once with public/ symlinked (it is 7.7 GB),
// skips scenes already rendered, renders on this machine only.
//   node tools/alexander/render_scenes.mjs <out_dir> [first_scene] [last_scene]
// Scene n runs from its first VO word to the next scene's (scene_words.json), in edit frames: (v < 67.5 ? v : v + 1.5) * 30.
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [out, a = '1', b = '82'] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const SW = JSON.parse(fs.readFileSync('public/alexander/scene_words.json', 'utf8'));
const F = (v) => Math.round((v < 67.5 ? v : v + 1.5) * 30);

const serveUrl = await bundle({ entryPoint: path.resolve('src/alexander/render.tsx'), symlinkPublicDir: true });
const inputProps = { withAudio: true };
const comp = await selectComposition({ serveUrl, id: 'AlexanderFull', inputProps });
const N = Object.keys(SW).length;
for (let n = Number(a); n <= Number(b); n++) {
  const f0 = n === 1 ? 0 : F(SW[String(n)].start);
  const f1 = n === N ? comp.durationInFrames : F(SW[String(n + 1)].start);
  const file = path.join(out, `alexander_4k_scene${String(n).padStart(2, '0')}.mp4`);
  if (fs.existsSync(file)) { console.log('SKIP', n, file); continue; }
  const tmp = file.replace(/\.mp4$/, '.part.mp4');
  const t = Date.now();
  await renderMedia({
    serveUrl, composition: comp, inputProps, codec: 'h264', outputLocation: tmp, overwrite: true,
    frameRange: [f0, f1 - 1], scale: 2, videoBitrate: '40M', audioBitrate: '320k', audioCodec: 'aac',
    concurrency: 3, timeoutInMilliseconds: 180000, logLevel: 'error',
  });
  fs.renameSync(tmp, file);
  const mb = (fs.statSync(file).size / 1e6).toFixed(0);
  console.log('DONE', n, `${((f1 - f0) / 30).toFixed(2)}s`, `${mb}MB`, `${((Date.now() - t) / 60000).toFixed(1)}min`, file);
}
console.log('ALL DONE');
