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

/* ---- A/B set (5 Dec): bright daylight colour, the way the Hindi history outliers look ---- */
const COLOUR = 'saturate(1.35) contrast(1.12) brightness(1.08)';

/** Imperial-era tricolour (white, blue, red), drawn in code, with a slight wave */
const Flag: React.FC<{ w: number }> = ({ w }) => {
  const h = w * 0.62;
  return (
    <svg width={w} height={h} viewBox="0 0 100 62" style={{ filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.55))' }}>
      <defs>
        <linearGradient id="fsh" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity="0.18" /><stop offset="0.35" stopColor="#fff" stopOpacity="0.16" /><stop offset="0.7" stopColor="#000" stopOpacity="0.14" /><stop offset="1" stopColor="#fff" stopOpacity="0.1" /></linearGradient>
        <clipPath id="fcl"><path d="M0 4 Q25 0 50 4 T100 4 V58 Q75 62 50 58 T0 58 Z" /></clipPath>
      </defs>
      <g clipPath="url(#fcl)">
        <rect x="0" y="0" width="100" height="21" fill="#fff" />
        <rect x="0" y="21" width="100" height="20" fill="#1C3FAA" />
        <rect x="0" y="41" width="100" height="21" fill="#D52B1E" />
        <rect x="0" y="0" width="100" height="62" fill="url(#fsh)" />
      </g>
    </svg>
  );
};

/** A: the series look. "रूस" huge, flag, 1613–1917, Nicholas II, the red empire, Moscow burning */
const ThumbA: React.FC = () => {
  useFonts();
  const c = cam(K(0, 88.0, 52.0, 9800, 14));
  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: '#E0182D', o: 1, line: 2.4, lw: 4 },
    { rings: GEO.india, col: COL.india, o: 1, line: 1.6 },
  ];
  const h = 1000, asp = ASP('03');
  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <MapBoard c={c} fills={fills} tone={COLOUR} />
      {/* Moscow burning, top right, melting into the map */}
      <Img src={staticFile('russia/fx/thumb_src_moscow.jpg')} style={{ position: 'absolute', right: -40, top: -40, width: 1150, height: 650, objectFit: 'cover', filter: 'contrast(1.1) saturate(1.25) brightness(1.05)',
        WebkitMaskImage: 'radial-gradient(ellipse 70% 75% at 70% 30%, #000 40%, transparent 78%)', maskImage: 'radial-gradient(ellipse 70% 75% at 70% 30%, #000 40%, transparent 78%)' }} />
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 40%)' }} />
      <Vignette v={0.35} />
      <Img src={staticFile(IMG('03'))} style={{ position: 'absolute', left: -30, bottom: 0, height: h, width: h * asp, objectFit: 'contain',
        WebkitMaskImage: 'linear-gradient(180deg, #000 82%, transparent 100%)', maskImage: 'linear-gradient(180deg, #000 82%, transparent 100%)',
        filter: 'contrast(1.1) saturate(1.1) brightness(1.05) drop-shadow(0 0 36px rgba(0,0,0,0.85))' }} />
      <div style={{ position: 'absolute', right: 80, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Big size={330} col="#fff" glow="rgba(0,0,0,0.85)">रूस</Big>
          <Flag w={230} />
        </div>
        <div style={{ marginTop: 6 }}><Big size={150} col={COL.gold} font={NUM} glow="rgba(0,0,0,0.85)">1613–1917</Big></div>
      </div>
    </AbsoluteFill>
  );
};

/** B: the map is the subject. The 1914 empire fills the frame in red, India below, the question in a yellow band */
const ThumbB: React.FC = () => {
  useFonts();
  const c = cam(K(0, 82.0, 46.0, 7600, 0));
  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: '#E0182D', o: 1, line: 2.6, lw: 5 },
    { rings: GEO.india, col: COL.india, o: 1, line: 2, lw: 4 },
  ];
  const ru = projLL(c, 80, 55.5), ind = projLL(c, 78.8, 22.5);
  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <MapBoard c={c} fills={fills} tone={COLOUR} />
      <Vignette v={0.3} />
      <div style={{ position: 'absolute', left: ru.x, top: ru.y, transform: 'translate(-50%,-50%)' }}>
        <Big size={120} col="#fff" font={EN}>RUSSIA <span style={{ color: COL.gold }}>1914</span></Big>
      </div>
      <div style={{ position: 'absolute', left: ind.x, top: ind.y, transform: 'translate(-50%,-50%)' }}>
        <Big size={96} col="#fff">भारत</Big>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 210, background: '#FFD400', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px rgba(0,0,0,0.45)' }}>
        <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 150, lineHeight: 1, color: '#C8101E', whiteSpace: 'nowrap' }}>रूस इतना बड़ा कैसे बना?</div>
      </div>
    </AbsoluteFill>
  );
};

/** C: the India hook in daylight. The riders, the 1801 route ending on India, "1801 · निशाना?" */
const ThumbC: React.FC = () => {
  useFonts();
  const c = cam(K(0, 56.0, 41.0, 8000, 18));
  const fills: FillSpec[] = [
    { rings: GEO.russia1801, col: '#E0182D', o: 0.95, line: 2, lw: 4 },
    { rings: GEO.india, col: COL.india, o: 1, line: 2.4, lw: 5 },
  ];
  const lines: LineSpec[] = [{ ring: PLAN, f: 1, col: COL.gold, w: 16, dash: '26 16', head: true, glow: true, o: 1 }];
  const ind = projLL(c, 78.5, 22.5);
  return (
    <AbsoluteFill style={{ background: '#0d1117' }}>
      <MapBoard c={c} fills={fills} lines={lines} tone={COLOUR} />
      <Img src={staticFile('russia/fx/thumb_src_cossacks.jpg')} style={{ position: 'absolute', left: -420, top: 0, width: 1920, height: 1080, objectFit: 'cover',
        WebkitMaskImage: 'linear-gradient(90deg, #000 0%, #000 44%, transparent 56%)', maskImage: 'linear-gradient(90deg, #000 0%, #000 44%, transparent 56%)', filter: 'contrast(1.12) saturate(1.2) brightness(1.12)' }} />
      <Vignette v={0.35} />
      <div style={{ position: 'absolute', left: ind.x - 280, top: ind.y - 280, width: 560, height: 560, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,170,60,0.55), rgba(255,170,60,0) 70%)', mixBlendMode: 'screen' }} />
      <div style={{ position: 'absolute', right: 70, top: 50, textAlign: 'right' }}>
        <Big size={260} col={COL.gold} font={NUM}>1801</Big>
      </div>
      <div style={{ position: 'absolute', left: 60, bottom: 60 }}>
        <Big size={200} col="#fff">निशाना<span style={{ color: '#FF2A3D' }}>?</span></Big>
      </div>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    <Composition id="RUThumbA" component={ThumbA} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RUThumbB" component={ThumbB} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RUThumbC" component={ThumbC} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RUThumb1" component={Thumb1} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RUThumb2" component={Thumb2} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="RUThumb3" component={Thumb3} durationInFrames={1} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(Root);
