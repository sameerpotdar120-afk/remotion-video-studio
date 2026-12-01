import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path"; import fs from "node:fs";
const CHROME = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const opts = fs.existsSync(CHROME) ? { browserExecutable: CHROME } : {};
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const F = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
fs.mkdirSync("out/goldqa", { recursive: true });
for (const [k, faces] of Object.entries(F)) for (let i = 0; i < faces.length; i++) {
  const f = faces[i]; const cx = (f.le[0] + f.re[0]) / 2, cy = (f.le[1] + f.mouth[1]) / 2;
  const span = Math.max(Math.abs(f.re[0] - f.le[0]) * 3.2, Math.abs(f.mouth[1] - f.le[1]) * 3.5, 0.08);
  const inputProps = { k, zoom: [cx, cy, Math.min(14, 1 / span)] };
  const composition = await selectComposition({ serveUrl, id: "GoldFaceQA", inputProps, ...opts });
  await renderStill({ serveUrl, composition, frame: 0, output: `out/goldqa/${k}_${i}.jpg`, inputProps, scale: 0.4, imageFormat: "jpeg", jpegQuality: 85, ...opts });
}
console.log("done");
