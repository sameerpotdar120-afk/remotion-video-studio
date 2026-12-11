// Render the three.js page headless (software GL) and save the canvas. Usage: node shoot.mjs <query> <out.png>
import { createRequire } from 'module'; const require = createRequire('/opt/node22/lib/node_modules/'); const { chromium } = require('playwright');
import { writeFileSync } from 'fs';
const [q, out] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', e => console.log('PAGEERROR', e.message));
p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); });
const t = Date.now();
await p.goto(`http://127.0.0.1:8765/tjs/index.html?${q}`);
await p.waitForFunction(() => window.__done === true, null, { timeout: 1200000, polling: 1000 });
console.log((await p.evaluate(() => window.__log)).join('\n'), '\nTOTAL_MS', Date.now() - t);
const url = await p.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
await b.close();
