import React from 'react';
import { AbsoluteFill, Composition, Img, registerRoot, staticFile } from 'remotion';
import { ASP, CK, FillSpec, GEO, IMG, K, LineSpec, MapBoard, curve, projLL } from './Doc';
import { COL, EN, HI, NUM, useFonts } from './Kit';

/** YouTube thumbnails for the Russian Empire long-form (1920×1080 board, render with --scale=2 for 4K).
 * Render: npx remotion still src/russia/cover.tsx RUThumb1 out.png --scale=2
 * Three options, each paired with its own title (exports/russia_upload_kit.md):
 *  1 India: the Cossacks on the snow, the 1801 route on the map ending on India, "निशाना?"
 *  2 Eight days: the empire of 1914 in red, Nicholas II, "सिर्फ़ 8 दिन"
 *  3 Moscow: the burning city of 1812, "1812" */

const cam = (k: CK) => k[1];
const INDIA: [number, number] = [74.5, 31.0];
const PLAN = curve([[48.6, 51.9], [55.1, 51.77], [60.36, 41.38], [64.42, 39.77], [72.23, 33.89], INDIA], 8);

const Big: React.FC<{ children: React.ReactNode; size: number; col?: string; font?: string; glow?: string }> = ({ children, size, col = '#fff', font = HI, glow = 'rgba(0,0,0,0.9)' }) => (
  <div style={{ fontFamily: font, fontWeight: 800, fontSize: size, lineHeight: 1, color: col, whiteSpace: 'nowrap',
    WebkitTextStroke: `${Math.round(size / 40)}px #0b0d10`, paintOrder: 'stroke fill', textShadow: `0 8px 30px ${glow}, 0 2px 0 #000` }}>{children}</div>
);

const Vignette: React.FC<{ v?: number }> = ({ v = 0.6 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,${v}) 100%)` }} />
);

/** 1: Russia sent 22,000 Cossacks towards India */
const Thumb1: React.FC = () => {
  useFonts();
  const c = cam(K(0, 54.0, 41.0, 8400, 26));
  const fills: FillSpec[] = [
    { rings: GEO.russia1801, col: COL.russia, o: 0.62, line: 1.2 },
    { rings: GEO.india, col: COL.india, o: 0.95, line: 2.2 },
  ];
  const lines: LineSpec[] = [{ ring: PLAN, f: 1, col: COL.gold, w: 12, dash: '20 14', head: true, glow: true, o: 1 }];
  const ind = projLL(c, 78.5, 22.5);
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      {/* the riders, fading into the map */}
      <Img src={staticFile('russia/fx/thumb_src_cossacks.jpg')} style={{ position: 'absolute', left: -260, top: 0, width: 1920, height: 1080, objectFit: 'cover',
        WebkitMaskImage: 'linear-gradient(90deg, #000 0%, #000 52%, transparent 74%)', maskImage: 'linear-gradient(90deg, #000 0%, #000 52%, transparent 74%)', filter: 'contrast(1.12) saturate(1.05) brightness(1.02)' }} />
      <Vignette v={0.55} />
      {/* India glows */}
      <div style={{ position: 'absolute', left: ind.x - 260, top: ind.y - 260, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,153,51,0.45), rgba(255,153,51,0) 70%)', mixBlendMode: 'screen' }} />
      <div style={{ position: 'absolute', right: 70, top: 60, textAlign: 'right' }}>
        <Big size={250} col={COL.gold} font={NUM} glow="rgba(255,210,63,0.35)">1801</Big>
      </div>
      <div style={{ position: 'absolute', left: 60, bottom: 60 }}>
        <Big size={190} col="#fff" glow="rgba(215,38,61,0.6)">निशाना<span style={{ color: COL.russia }}>?</span></Big>
      </div>
    </AbsoluteFill>
  );
};

/** 2: a 300-year empire, gone in 8 days */
const Thumb2: React.FC = () => {
  useFonts();
  const c = cam(K(0, 84.0, 57.5, 11200, 20));
  const fills: FillSpec[] = [{ rings: GEO.russia1914, col: COL.russia, o: 0.85, line: 2 }];
  const h = 860, asp = ASP('03');
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Vignette v={0.7} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.25) 46%, rgba(0,0,0,0) 62%)' }} />
      <Img src={staticFile(IMG('03'))} style={{ position: 'absolute', right: -40, bottom: 0, height: h, width: h * asp, objectFit: 'contain',
        WebkitMaskImage: 'linear-gradient(180deg, #000 78%, transparent 100%)', maskImage: 'linear-gradient(180deg, #000 78%, transparent 100%)',
        filter: 'contrast(1.08) saturate(0.95) drop-shadow(0 0 40px rgba(0,0,0,0.9))' }} />
      <div style={{ position: 'absolute', left: 80, top: 250 }}>
        <Big size={150} col="#fff">सिर्फ़</Big>
        <div style={{ marginTop: -10 }}><Big size={330} col={COL.gold} font={NUM} glow="rgba(255,210,63,0.35)">8 <span style={{ fontFamily: HI, fontSize: 250 }}>दिन</span></Big></div>
      </div>
      <div style={{ position: 'absolute', left: 86, top: 120, padding: '10px 26px 8px', background: COL.russia, borderRadius: 10, transform: 'rotate(-3deg)' }}>
        <div style={{ fontFamily: EN, fontWeight: 900, fontSize: 52, letterSpacing: 6, color: '#fff' }}>1917</div>
      </div>
    </AbsoluteFill>
  );
};

/** 3: the night Napoleon entered Moscow, the city began to burn */
const Thumb3: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <Img src={staticFile('russia/fx/thumb_src_moscow.jpg')} style={{ position: 'absolute', left: -180, top: -60, width: 1920 * 1.12, height: 1080 * 1.12, objectFit: 'cover', filter: 'contrast(1.12) saturate(1.15)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.6) 100%)' }} />
      <Vignette v={0.55} />
      <div style={{ position: 'absolute', left: 70, top: 50 }}>
        <Big size={300} col={COL.gold} font={NUM} glow="rgba(255,120,30,0.55)">1812</Big>
      </div>
      <div style={{ position: 'absolute', right: 70, bottom: 70, textAlign: 'right' }}>
        <Big size={150} col="#fff" glow="rgba(255,90,20,0.6)">मॉस्को <span style={{ color: '#FF7A2E' }}>जला</span></Big>
      </div>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    <Composition id="RUThumb1" component={Thumb1} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RUThumb2" component={Thumb2} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RUThumb3" component={Thumb3} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(Root);
