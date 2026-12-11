// Render the brand stills as PNG: node scripts/brand_png.mjs <outDir>
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const out = process.argv[2] || "out/brand";
const CHROME = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const opts = fs.existsSync(CHROME) ? { browserExecutable: CHROME } : {};
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
fs.mkdirSync(out, { recursive: true });
for (const id of ["SamLogo", "SamBanner"]) {
  const composition = await selectComposition({ serveUrl, id, ...opts });
  await renderStill({ serveUrl, composition, frame: 0, output: `${out}/Samulation_${id === "SamLogo" ? "logo_800" : "banner_2560x1440"}.png`, imageFormat: "png", ...opts });
}
console.log("done");
