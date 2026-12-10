import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { Cam, mx, my, proj, projLL } from '../geo';
import { COL, clamp01, easeOut, rnd } from '../Kit';
import { ASP, Atmos, LineSpec, curve } from '../Doc';
import { CamKey, Phalanx, camAt, live } from '../Nitish';
import { Board2, PlacePin, indiaLine } from '../Shared';

/** The seven map shots that hand over to a Veo morph (V06-M, V10-M, V12-M, V14-M, V21-M, V25-M, V32-M). Each one is a
 * function of k (0 → 1: the shot building up); at k = 1 it is exactly the frame sent to the creator as the morph's
 * first frame, so the scene that uses it must end on k = 1 with the same camera. */

/** a flat token in one colour, cut from any picture's alpha (a cut-out, or an icon) */
export const ColorTok: React.FC<{ src: string; asp: number; x: number; y: number; h: number; col: string; o?: number; flip?: boolean; pop?: number }> = ({ src, asp, x, y, h, col, o = 1, flip, pop = 1 }) => {
  if (o <= 0.01 || pop <= 0.01) return null;
  const hh = h * pop, w = hh * asp, url = `url(${staticFile(src)})`;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w * 0.45, top: y - hh * 0.1, width: w * 0.9, height: hh * 0.2, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,0.65), transparent)', opacity: o }} />
      <div style={{ position: 'absolute', left: x - w / 2, top: y - hh, width: w, height: hh, opacity: o, background: col, transform: flip ? 'scaleX(-1)' : undefined,
        WebkitMaskImage: url, WebkitMaskSize: '100% 100%', maskImage: url, maskSize: '100% 100%', filter: 'drop-shadow(0 0 1.5px rgba(255,255,255,0.95)) drop-shadow(0 2px 3px rgba(0,0,0,0.8))' }} />
    </>
  );
};
const ELE = { src: 'alexander/cut/icon_elephant_white.png', asp: 1.43 };

export type MorphId = 'V06' | 'V10' | 'V12' | 'V14' | 'V21' | 'V25' | 'V32';
/** the camera each morph ends on: [lon, lat, mpp, tilt] */
export const MORPH_CAM: Record<MorphId, [number, number, number, number]> = {
  V06: [22.45, 40.68, 70, 44],      // the Macedonian plain below Pella
  V10: [27.215, 40.215, 26, 46],    // the Granicus at Biga
  V12: [35.205, 33.271, 5, 44],     // Tyre: the isthmus that was Alexander's causeway
  V14: [43.42, 36.56, 55, 46],      // the plain of Gaugamela
  V21: [73.75, 33.0, 28, 44],       // the Jhelum upstream of the camp, at night
  V25: [73.725, 32.866, 14, 24],    // the battlefield on the east bank, almost top-down
  V32: [33.2, 38.6, 900, 36],       // Anatolia, Ipsus on the left
};
// the Granicus (Biga Çayı), traced on the Sentinel-2 plate, south to north
// the Jhelum, traced on the Hydaspes plate (Natural Earth's centreline is too coarse at this scale), upstream to down
export const JHELUM_HYD: [number, number][] = [[73.755, 33.1], [73.7516, 33.0655], [73.767, 33.0252], [73.7859, 32.9848], [73.7653, 32.956], [73.7344, 32.9243], [73.6967, 32.8984], [73.6692, 32.8695], [73.6521, 32.8464], [73.6246, 32.8262], [73.604, 32.8002], [73.5971, 32.75]];
const GRANICUS: [number, number][] = [[27.187, 40.104], [27.192, 40.136], [27.201, 40.167], [27.218, 40.209], [27.227, 40.241], [27.245, 40.28], [27.269, 40.325], [27.29, 40.359], [27.307, 40.39]];

export const morphCam = (id: MorphId): Cam => { const [lo, la, m, tl] = MORPH_CAM[id]; return { x: mx(lo), y: my(la), mpp: m, tilt: tl }; };

/** the overlay for one morph at build-up k, drawn on camera c */
export const MorphOver: React.FC<{ id: MorphId; c: Cam; k: number; t: number }> = ({ id, c, k, t }) => {
  const p = (lo: number, la: number) => projLL(c, lo, la);
  if (id === 'V06') {
    // sixteen rows of gold soldiers: the phalanx as a block of small shields, filling in row by row
    const o = p(22.45, 40.66), out: React.ReactNode[] = [];
    for (let r = 0; r < 16; r++) {
      const kr = clamp01(k * 18 - r);
      if (kr <= 0) continue;
      for (let i = 0; i < 24; i++) {
        const x = o.x + (i - 11.5) * 15, y = o.y + (r - 7.5) * 11;
        out.push(<div key={`${r}-${i}`} style={{ position: 'absolute', left: x - 6, top: y - 4 - (1 - easeOut(kr)) * 10, width: 12, height: 8, borderRadius: '50%', background: COL.gold, border: '1.5px solid #3a2a08', opacity: kr, boxShadow: '0 2px 2px rgba(0,0,0,0.6)' }} />);
        out.push(<div key={`p${r}-${i}`} style={{ position: 'absolute', left: x - 0.8, top: y - 26, width: 1.6, height: 24, background: '#efe7d2', opacity: kr * 0.9 }} />);
      }
    }
    return <>{out}</>;
  }
  if (id === 'V10') {
    // gold cavalry on the west bank, crimson on the east bank, facing each other across the river
    const toks: React.ReactNode[] = [];
    for (let i = 0; i < 9; i++) {
      const f = i / 8, kk = clamp01(k * 10 - i * 0.6);
      const w = p(27.196 + 0.02 * f - 0.006, 40.17 + 0.075 * f), e = p(27.222 + 0.022 * f + 0.008, 40.168 + 0.075 * f);
      toks.push(<ColorTok key={`w${i}`} src="alexander/cut/c/16.png" asp={ASP('16')} x={w.x} y={w.y} h={34} col={COL.gold} pop={easeOut(kk)} />);
      toks.push(<ColorTok key={`e${i}`} src="alexander/cut/c/22.png" asp={ASP('22')} x={e.x} y={e.y} h={34} col={COL.persia} flip pop={easeOut(kk)} />);
    }
    return <>{toks}</>;
  }
  if (id === 'V14') {
    const toks: React.ReactNode[] = [];
    for (let i = 0; i < 7; i++) {
      const kk = easeOut(clamp01(k * 8 - i * 0.5));
      const q = p(43.3 + i * 0.04, 36.6 + i * 0.002);
      toks.push(<ColorTok key={i} src="alexander/cut/c/27.png" asp={ASP('27')} x={q.x} y={q.y} h={46} col={COL.persia} pop={kk} />);
    }
    const g = p(43.42, 36.52);
    return <>{toks}<Phalanx x={g.x} y={g.y} s={1.3} o={clamp01(k * 3)} lower={0.6} dir={-1} /></>;
  }
  if (id === 'V25') {
    const toks: React.ReactNode[] = [];
    for (let i = 0; i < 11; i++) {
      const kk = easeOut(clamp01(k * 8 - i * 0.35));
      const q = p(73.697 + i * 0.0056, 32.855 + i * 0.0004);
      toks.push(<ColorTok key={i} src={ELE.src} asp={ELE.asp} x={q.x} y={q.y} h={44} col={COL.porus} pop={kk} />);
    }
    const g = p(73.726, 32.874);
    return (
      <>
        {toks}
        <Phalanx x={g.x} y={g.y} s={1.6} o={clamp01(k * 3)} lower={0.8} dir={1} />
        {/* dust where the two lines meet */}
        {Array.from({ length: 26 }, (_, i) => {
          const q = p(73.697 + rnd(i) * 0.058, 32.862 + rnd(i + 3) * 0.004), r = 20 + 40 * rnd(i + 7);
          return <div key={`d${i}`} style={{ position: 'absolute', left: q.x - r + Math.sin(t * 0.8 + i) * 6, top: q.y - r * 1.2 - 10, width: 2 * r, height: 2 * r, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(214,196,160,0.55), transparent)', opacity: clamp01(k * 2 - 0.6) }} />;
        })}
      </>
    );
  }
  if (id === 'V32') {
    // a long column of small grey elephants marching west across Anatolia toward Ipsus
    const ring = curve([[38.6, 37.3], [36.8, 37.6], [35.0, 38.1], [33.4, 38.45], [31.9, 38.62]]), toks: React.ReactNode[] = [];
    for (let i = 0; i < 26; i++) {
      const f = i / 25, kk = clamp01(k * 1.3 - f * 0.3);
      if (kk <= 0) continue;
      const idx = Math.min(ring.length - 1, Math.round((0.1 + 0.88 * f) * (ring.length - 1)));
      const q = proj(c, ring[idx][0], ring[idx][1]);
      toks.push(<ColorTok key={i} src={ELE.src} asp={ELE.asp} x={q.x + (rnd(i) - 0.5) * 10} y={q.y + (rnd(i + 2) - 0.5) * 12} h={38} col="#e6e8ec" pop={easeOut(kk)} />);
    }
    return <>{toks}</>;
  }
  return null;
};

/** route lines and rivers each morph draws on the board */
export const morphLines = (id: MorphId, k: number): LineSpec[] => {
  if (id === 'V10') return [{ ring: curve(GRANICUS.map(([a, b]) => [a, b]) as [number, number][]), f: 1, col: '#5BB8F0', w: 4, o: 0.95 }];
  if (id === 'V12') return [{ ring: curve([[35.218, 33.2705], [35.208, 33.2715], [35.199, 33.2725]]), f: easeOut(k), col: COL.gold, w: 6, o: 1 }];
  if (id === 'V21') return [
    { ring: curve(JHELUM_HYD), f: 1, col: '#7fd0ff', w: 5, o: 0.95 },
    { ring: curve([[73.722, 32.935], [73.738, 32.962], [73.752, 32.992], [73.748, 33.03], [73.742, 33.062], [73.776, 33.072]]), f: easeOut(k), col: COL.gold, w: 7, o: 1, head: true },
  ];
  if (id === 'V25') return [{ ring: curve(JHELUM_HYD), f: 1, col: '#7fd0ff', w: 6, o: 0.8 }];
  if (id === 'V32') return [];
  return [];
};

/** a standalone still of one morph's map frame (k = 1) */
export const MorphStill: React.FC<{ id: MorphId }> = ({ id }) => {
  const [lo, la, m, tl] = MORPH_CAM[id];
  const keys: CamKey[] = [[0, lo, la, m, tl], [20, lo, la, m, tl]];
  const t = 10;
  const c = live(camAt(keys, t), t, [], 0);
  const lines = [...morphLines(id, 1), ...(id === 'V21' || id === 'V25' ? indiaLine(0) : [])];
  return (
    <AbsoluteFill>
      <Board2 c={c} keys={keys} v={t} lines={lines} id={`m${id}`} credit={false}>
        <MorphOver id={id} c={c} k={1} t={t} />
        {id === 'V32' && <PlacePin c={c} lon={30.97} lat={38.67} o={1} hi="Ipsus" year="301 BC" size={30} side="l" />}
      </Board2>
      {id === 'V21' && (<>
        <AbsoluteFill style={{ background: '#16264d', mixBlendMode: 'multiply', opacity: 0.55 }} />
        <Atmos kind="rain" t={t} amt={1.2} />
      </>)}
    </AbsoluteFill>
  );
};
