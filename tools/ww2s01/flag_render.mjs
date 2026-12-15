// Render the scene-1 flag and pole passes with three.js in headless Chromium.
// usage: node flag_render.mjs SERVE_URL OUTDIR FRAMES FPS [first]
// SERVE_URL serves flag.html next to node_modules/three; writes OUTDIR/flag_NNNN.png and pole_NNNN.png
import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');   // the pre-installed one (CommonJS path)

const [url, out, nStr, fpsStr, firstStr] = process.argv.slice(2);
const N = +nStr, FPS = +fpsStr, first = +(firstStr || 0);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('console', m => console.log('page:', m.text()));
page.on('pageerror', e => console.log('pageerror:', e.message));
await page.goto(url);
await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
const save = (f, d) => fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
for (let i = first; i < first + N; i++) {
  const t = i / FPS;
  const pad = String(i).padStart(4, '0');
  save(`${out}/flag_${pad}.png`, await page.evaluate(([t]) => window.renderFrame(t, 'flag'), [t]));
  save(`${out}/pole_${pad}.png`, await page.evaluate(([t]) => window.renderFrame(t, 'pole'), [t]));
  if (i % 20 === 0) console.log('frame', i);
}
await browser.close();
