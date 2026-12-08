// A small public dir for bundling the Alexander edit: only maps, cut-outs, Veo clips and fonts (hard links, no copies),
// so a bundle doesn't copy the whole 6 GB public/ folder.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

export const pubDir = () => {
  const root = path.join(os.tmpdir(), 'alx_public');
  const src = path.resolve('public/alexander');
  for (const sub of ['maps', 'cut', 'cut/c', 'veo', 'fonts', 'fx']) {
    const from = path.join(src, sub);
    if (!fs.existsSync(from)) continue;
    const to = path.join(root, 'alexander', sub);
    fs.mkdirSync(to, { recursive: true });
    for (const f of fs.readdirSync(from)) {
      const a = path.join(from, f), b = path.join(to, f);
      if (!fs.statSync(a).isFile()) continue;
      if (fs.existsSync(b) && fs.statSync(b).mtimeMs >= fs.statSync(a).mtimeMs) continue;
      fs.rmSync(b, { force: true });
      try { fs.linkSync(a, b); } catch { fs.copyFileSync(a, b); }
    }
  }
  return root;
};
