import React from 'react';
import { AbsoluteFill, continueRender, delayRender, staticFile } from 'remotion';
import { CH, CW, Cam, GEO, H, PERSP, W } from './geo';

// Sentinel-2 plates (tools/russia/build_maps.py) painted onto the board, coarse to fine, black and white (documentary
// map style). Each plate is the background of the board-sized box, so only the visible part is painted.
const SRC = (n: string) => staticFile(`russia/maps/${n}_geo.jpg`);
const native = (n: string) => { const p = GEO.plates[n]; return (p.bounds[2] - p.bounds[0]) / p.w; };
const rect = (c: Cam, n: string) => {
  const [b0, b1, b2, b3] = GEO.plates[n].bounds;
  return { left: CW / 2 + (b0 - c.x) / c.mpp, top: CH / 2 - (b3 - c.y) / c.mpp, width: (b2 - b0) / c.mpp, height: (b3 - b1) / c.mpp };
};
const FEATHER = 'linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent), linear-gradient(180deg, transparent, #000 10%, #000 90%, transparent)';
export const SEA = '#0a0c0f';

let preloaded: Promise<unknown> | null = null;
const usePreload = () => {
  const [h] = React.useState(() => delayRender('ru plates'));
  React.useEffect(() => {
    preloaded ??= Promise.all(GEO.order.map((n) => { const i = new Image(); i.src = SRC(n); return i.decode().catch(() => undefined); }));
    preloaded.then(() => continueRender(h));
  }, [h]);
};

export const Plates: React.FC<{ c: Cam; tone?: string }> = ({ c, tone = 'grayscale(1) contrast(1.3) brightness(0.78)' }) => {
  usePreload();
  return (
    <AbsoluteFill style={{ background: SEA, filter: tone }}>
      {GEO.order.map((n, i) => {
        const r = rect(c, n);
        const k = native(n);
        // the Pacific plate is the only imagery east of 178°E (Alaska), so it stays on whenever the camera is in the east
        const east = n === 'pacific' ? Math.min(1, Math.max(0, (c.x / 111319.49 - 80) / 30)) : 0;
        const o = i === 0 ? 1 : Math.max(east, Math.min(1, Math.max(0, (k * 4 - c.mpp) / (k * 2))));
        if (o <= 0) return null;
        const size = `${r.width}px ${r.height}px`, pos = `${r.left}px ${r.top}px`;
        return (
          <div key={n} style={{ position: 'absolute', inset: 0, opacity: o, backgroundImage: `url(${SRC(n)})`, backgroundSize: size, backgroundPosition: pos, backgroundRepeat: 'no-repeat',
            ...(i ? { WebkitMaskImage: FEATHER, WebkitMaskSize: size, WebkitMaskPosition: pos, WebkitMaskRepeat: 'no-repeat', WebkitMaskComposite: 'source-in' } : {}) }} />
        );
      })}
    </AbsoluteFill>
  );
};

/** The tilted board: children are drawn in board px (CW x CH) and tilt with it. */
export const Board: React.FC<{ c: Cam; children: React.ReactNode }> = ({ c, children }) => (
  <AbsoluteFill style={{ perspective: `${PERSP}px`, perspectiveOrigin: `${W / 2}px ${H / 2}px`, overflow: 'hidden' }}>
    <div style={{ position: 'absolute', left: W / 2 - CW / 2, top: H / 2 - CH / 2, width: CW, height: CH, transform: `rotateX(${c.tilt}deg)`, transformOrigin: '50% 50%' }}>
      {children}
    </div>
  </AbsoluteFill>
);
