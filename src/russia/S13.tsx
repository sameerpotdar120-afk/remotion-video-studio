import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, Burst, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Smoke, Words, YearTag, alongR, camKeys, curve, drift, projLL } from './Doc';
import { proj } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, rnd, useFonts, win } from './Kit';

/** Scene 13 (2:38.05–3:00.00): "Pashchim mein darwaaza band hua, to Russia ne poorab ki taraf dekha. Siberia ke jangalon
 * mein fur ka khazaana tha. Cossacks aur shikaari, ek nadi se doosri nadi aage badhte gaye. Jahaan rukte, wahaan lakdi
 * ka ek kila khada kar dete. Aur 1639 mein, Moscow se hazaaron kilometre door, Russian pehli baar Pacific Ocean ke
 * kinaare ja khade hote hain."
 * The barrier on the Baltic → the board swings east → Siberia, its taiga, the fur treasure glinting → a Cossack boat
 * rides the rivers (each river lights up as they reach it), the red follows them → wooden forts drop in where they
 * stop → dive through the snow into a fort on a frozen river (Veo) → 1639: the boat reaches the Pacific; a ruler from
 * Moscow counts the distance. */
export const S13_T0 = 158.05, S13_T1 = 180.0;
export const S13_DUR = S13_T1 - S13_T0;
const COL_SE = '#F2C14E', COL_RIV = '#9fd3ff', NEVER = 1e9;
const T = { pashchim: 158.05, band: 158.96, purab: 160.35, dekha: 161.09, siberia: 161.64, jangal: 162.44, fur: 163.11, khazana: 163.55, cossacks: 164.53, shikari: 165.2, ek: 166.0, nadi: 166.2, dusri: 166.65, aage: 167.44, jahan: 168.62, rukte: 168.95, lakdi: 169.76, kila: 170.73, aur: 172.07, y1639: 172.22, moscow: 173.8, hazaron: 174.45, door: 175.6, russian: 176.29, pehli: 176.67, pacific: 177.4, kinare: 178.58 };
const MOS: [number, number] = [37.62, 55.75], TOB: [number, number] = [68.25, 58.2], YAK: [number, number] = [129.7, 62.03], ULYA: [number, number] = [141.6, 59.4];
const BAR: [number, number] = [31.9, 59.5];
const CLIP0 = 170.55, CLIP1 = 172.55;
const R1_0 = 166.0, R1_1 = 170.1, R2_0 = 172.65, R2_1 = 174.3;

// prettier-ignore
const KEYS: CK[] = [
  K(158.05, 32.0, 58.4, 2400, 37),    // where scene 12 ended
  K(159.4, 34.0, 58.2, 2800, 35),
  K(161.6, 76.0, 60.5, 8200, 25),     // east: Siberia
  K(165.6, 88.0, 60.0, 7600, 26),
  K(169.0, 112.0, 60.5, 7200, 27),
  K(170.4, 129.7, 62.0, 3000, 36),    // Yakutsk: the dive
  K(CLIP1, 129.7, 62.0, 3000, 36),
  K(174.3, 135.0, 60.0, 4300, 32),    // the Pacific
  K(175.7, 88.0, 57.0, 9600, 20),    // Moscow to the Pacific
  K(177.7, 116.0, 57.0, 6600, 24),
  K(180.0, 118.0, 57.3, 5600, 25),
];

/** the Cossacks' river road: the Tura and Tobol to the Ob, the Yenisei, across to the Lena (Yakutsk), then the Aldan
 * and Maya over the mountains to the Ulya on the Sea of Okhotsk (Moskvitin, 1639) */
const ROUTE1 = curve([[56.25, 58.0], [60.7, 58.8], [65.53, 57.15], [68.25, 58.2], [73.4, 61.25], [79.5, 60.0], [82.0, 58.9], [84.95, 56.5], [88.5, 57.8], [92.15, 58.45], [97.5, 58.0], [103.7, 56.77], [108.1, 57.8], [114.5, 59.6], [120.4, 60.37], [125.5, 61.2], [129.7, 62.03]], 10);
const ROUTE2 = curve([[129.7, 62.03], [132.5, 61.0], [134.6, 60.3], [137.0, 59.6], [139.2, 59.8], [141.6, 59.4]], 10);
/** wooden forts, where they stopped: [lon, lat, year, appears] */
const FORTS: [number, number, string, number][] = [
  [65.53, 57.15, '1586', 168.62], [68.25, 58.2, '1587', 168.78], [73.4, 61.25, '1594', 168.95], [84.95, 56.5, '1604', 169.2],
  [92.15, 58.45, '1619', 169.45], [92.87, 56.01, '1628', 169.62], [129.7, 62.03, '1632', 169.95],
];
/** the rivers, west to east, and when each lights up */
const RIVERS: [string, number][] = [['Tura', 166.0], ['Tobol', 166.05], ['Irtysh', 166.1], ['Ertis', 166.1], ['Ob', 166.25], ['Ket', 166.4], ['Yenisey', 166.7], ['Podkamennaya Tunguska', 166.85], ['Lower Tunguska', 166.95], ['Angara', 167.0], ['Lena', 167.2], ['Vitim', 167.35], ['Olëkma', 167.4], ['Vilyuy', 167.45], ['Aldan', 167.6], ['Maya', 167.7], ['Ulya', 167.75]];
/** the taiga belt (simplified) */
const TAIGA = [curve([[88.0, 52.8], [100.0, 53.0], [112.0, 52.5], [124.0, 53.5], [136.0, 54.0], [140.0, 57.5], [138.0, 61.5], [130.0, 65.5], [118.0, 66.5], [102.0, 66.5], [89.0, 66.0], [88.5, 60.0], [88.0, 52.8]], 8)];

/** a wooden fort, drawn in code: a palisade with a corner tower */
const Fort: React.FC<{ x: number; y: number; k: number; year: string; o: number }> = ({ x, y, k, year, o }) => {
  if (k <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 26, top: y - 44, width: 52, opacity: o, transform: `scale(${back(k)})`, transformOrigin: '50% 100%' }}>
      <svg width={52} height={44} viewBox="0 0 52 44">
        <path d="M4 44 L4 24 L8 18 L12 24 L16 18 L20 24 L24 18 L28 24 L32 18 L36 24 L40 18 L44 24 L48 18 L48 44 Z" fill="#7a5532" stroke="#2a1a0c" strokeWidth={1.6} />
        <path d="M32 44 L32 12 L40 4 L48 12 L48 44 Z" fill="#8d6239" stroke="#2a1a0c" strokeWidth={1.6} />
        {[10, 18, 26].map((v) => <line key={v} x1={v} y1={26} x2={v} y2={44} stroke="#4a3018" strokeWidth={1} />)}
      </svg>
      <div style={{ position: 'absolute', left: -20, right: -20, top: 46, textAlign: 'center', fontFamily: NUM, fontSize: 20, color: COL.gold, textShadow: '0 2px 6px #000' }}>{year}</div>
    </div>
  );
};

/** the Cossack boat, drawn in code */
const Boat: React.FC<{ x: number; y: number; o: number; flip: boolean }> = ({ x, y, o, flip }) => (
  <svg width={70} height={60} viewBox="0 0 70 60" style={{ position: 'absolute', left: x - 35, top: y - 52, opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.7))' }}>
    <path d="M6 42 L64 42 L56 54 L14 54 Z" fill="#5b3b1d" stroke="#1e1208" strokeWidth={1.5} />
    <line x1={34} y1={42} x2={34} y2={6} stroke="#2a1a0c" strokeWidth={2.4} />
    <path d="M36 8 L58 38 L36 38 Z" fill="#efe7d4" stroke="#8a7b5c" strokeWidth={1} />
    <path d="M32 12 L14 38 L32 38 Z" fill="#e2d8c0" stroke="#8a7b5c" strokeWidth={1} />
  </svg>
);

export const S13: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S13_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  const f1 = inOut((t - R1_0) / (R1_1 - R1_0)), f2 = inOut((t - R2_0) / (R2_1 - R2_0));
  const p = 0.83 * f1 + 0.17 * f2;                     // how far east they are (share of the wipe radius)
  const fills: FillSpec[] = [
    { rings: GEO.sweden1610, col: COL_SE, o: 0.55 * (1 - clamp01((t - 159.6) / 0.8)), line: 0.9 * (1 - clamp01((t - 159.6) / 0.8)) },
    { rings: TAIGA, col: '#3e8a52', o: 0.5 * win(t, T.jangal - 0.1, T.ek + 0.4, 0.5, 0.8), hatch: true, wipe: { lon: 86.0, lat: 60.0, g: (t - T.jangal + 0.1) / 0.9, R: 7e6 }, line: 0 },
    // the Tsardom, then the red follows the Cossacks east (one outline, no seam where the two meet)
    { rings: GEO.era['1613'], col: COL.russia, o: 0.5, grp: 'ru', line: 0.85 * (1 - clamp01(p / 0.3)) },
    { rings: GEO.ru1640, col: COL.russia, o: 0.5, grp: 'ru', wipe: { lon: TOB[0], lat: TOB[1], g: 1 - Math.cbrt(1 - p), R: 8.4e6 }, line: 0.85 },
  ];
  const lines: LineSpec[] = [];
  RIVERS.forEach(([n, at]) => (GEO.sib_rivers[n] ?? []).forEach((r) => lines.push({ ring: r, f: inOut((t - at) / 0.55), col: COL_RIV, w: 3.5, o: win(t, at, NEVER, 0.05, 0.1) })));
  lines.push({ ring: ROUTE1, f: f1, col: COL.gold, w: 8, dash: '2 12', head: f1 < 0.98, o: win(t, R1_0, NEVER, 0.05, 0.1) });
  lines.push({ ring: ROUTE2, f: f2, col: COL.gold, w: 8, dash: '2 12', head: f2 < 0.98, o: win(t, R2_0, NEVER, 0.05, 0.1) });

  // the boat: up the rivers to Yakutsk, then on to the Pacific
  const onR2 = t >= R2_0;
  const bp = onR2 ? alongR(ROUTE2, f2 * 0.995) : alongR(ROUTE1, f1 * 0.995);
  const bp2 = onR2 ? alongR(ROUTE2, Math.min(1, f2 + 0.01)) : alongR(ROUTE1, Math.min(1, f1 + 0.01));
  const b = proj(c, ...bp), b2 = proj(c, ...bp2);
  const boatO = win(t, T.cossacks, NEVER, 0.3, 0.1) * (1 - win(t, CLIP0 - 0.1, CLIP1 + 0.1, 0.2, 0.2));

  // the fur treasure: glints across the taiga
  const furO = win(t, T.fur - 0.05, T.ek + 0.3, 0.3, 0.6);
  const glints = Array.from({ length: 34 }, (_, i) => {
    const q = projLL(c, 62 + rnd(i + 3) * 74, 55 + rnd(i + 41) * 10);
    const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7);
    return { ...q, k: clamp01((t - T.fur - rnd(i + 9) * 0.5) / 0.25) * (0.45 + 0.55 * tw) };
  });

  // the ruler: Moscow to the Pacific coast
  const mos = projLL(c, ...MOS), ul = projLL(c, ...ULYA), bar = projLL(c, ...BAR);
  const rulerO = win(t, T.moscow - 0.1, T.pacific, 0.3, 0.5);
  const rf = inOut((t - T.moscow) / 0.8);
  const km = Math.round((5600 * inOut((t - T.hazaron) / 1.0)) / 100) * 100;
  const shut = win(t, S13_T0, 159.7, 0.01, 0.5);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* scene 12's barrier on the Baltic, one last flash on "band" */}
      {shut > 0 && (
        <div style={{ position: 'absolute', left: bar.x - 70, top: bar.y - 70, width: 140, height: 140, opacity: shut, transform: `rotate(-8deg) scale(${1 + 0.12 * Math.max(0, 1 - Math.abs(t - T.band) / 0.25)})` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 58, height: 24, borderRadius: 6, background: `repeating-linear-gradient(135deg, ${COL.russia} 0 18px, #fff 18px 36px)`, boxShadow: '0 4px 14px rgba(0,0,0,0.6)' }} />
        </div>
      )}
      <Words t={t} words={[['पूरब', T.purab]]} y={70} size={110} hl={[0]} out={T.siberia - 0.05} en="SO RUSSIA TURNED EAST" enAt={T.purab + 0.2} />
      <MapLabel c={c} lon={96.0} lat={64.5} hi="साइबेरिया" en="SIBERIA" size={64} o={win(t, T.siberia - 0.1, T.ek + 0.5, 0.3, 0.5)} />
      <Words t={t} words={[['फ़र', T.fur], ['का', T.fur + 0.2], ['ख़ज़ाना', T.khazana]]} y={70} size={96} hl={[2]} out={T.cossacks - 0.05} en="A TREASURE OF FUR" enAt={T.khazana + 0.2} />
      <Words t={t} words={[['कोसैक', T.cossacks], ['और', T.shikari - 0.15], ['शिकारी', T.shikari]]} y={70} size={96} hl={[0, 2]} out={T.ek + 1.1} en="COSSACKS AND HUNTERS" enAt={T.shikari + 0.2} />

      {furO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: furO }}>
          {glints.map((g, i) => g.k > 0 && (
            <g key={i} transform={`translate(${g.x} ${g.y}) scale(${0.6 + 0.6 * g.k})`} opacity={g.k}>
              <path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill="#ffe08a" style={{ filter: 'drop-shadow(0 0 4px rgba(255,210,63,0.95))' }} />
            </g>
          ))}
        </svg>
      )}

      {FORTS.map(([lon, lat, y, at], i) => {
        const q = projLL(c, lon, lat);
        return <Fort key={i} x={q.x} y={q.y} k={clamp01((t - at) / 0.3)} year={y} o={1 - win(t, CLIP0 - 0.1, CLIP1 + 0.1, 0.2, 0.3)} />;
      })}
      <Boat x={b.x} y={b.y} o={boatO} flip={b2.x < b.x - 0.5} />

      {/* the ruler: thousands of kilometres from Moscow */}
      {rulerO > 0 && (
        <>
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: rulerO }}>
            <line x1={mos.x} y1={mos.y} x2={mos.x + (ul.x - mos.x) * rf} y2={mos.y + (ul.y - mos.y) * rf} stroke="#fff" strokeWidth={3} strokeDasharray="10 8" />
            <circle cx={mos.x} cy={mos.y} r={7} fill="#fff" />
          </svg>
          <div style={{ position: 'absolute', left: (mos.x + ul.x) / 2 - 200, width: 400, top: Math.min(mos.y, ul.y) - 230, textAlign: 'center', opacity: rulerO * clamp01((t - T.hazaron + 0.1) / 0.25) }}>
            <span style={{ fontFamily: NUM, fontSize: 74, color: '#fff', textShadow: '0 4px 18px #000' }}>~{km.toLocaleString('en-IN')}</span>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', marginLeft: 10, textShadow: '0 4px 18px #000' }}>किमी</span>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: 'rgba(255,255,255,0.85)' }}>MOSCOW TO THE PACIFIC · STRAIGHT LINE</div>
          </div>
        </>
      )}
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, T.moscow - 0.2, T.pacific, 0.3, 0.5)} hi="मॉस्को" en="MOSCOW" size={34} side="l" />
      <MapLabel c={c} lon={149.0} lat={53.5} hi="प्रशांत महासागर" en="PACIFIC OCEAN" size={54} col="#cfe3ff" o={win(t, T.pacific - 0.1, NEVER, 0.3, 0.1)} />
      <Pin c={c} lon={ULYA[0]} lat={ULYA[1]} o={win(t, T.kinare - 0.1, NEVER, 0.3, 0.1)} hi="प्रशांत का किनारा" en="THE PACIFIC COAST · 1639" size={34} side="l" />
      {t > T.kinare - 0.1 && (() => {
        const k = ((t - T.kinare + 0.1) % 1.2) / 1.2;
        return <div style={{ position: 'absolute', left: ul.x - 60, top: ul.y - 60, width: 120, height: 120, borderRadius: 60, border: `4px solid ${COL.gold}`, opacity: (1 - k) * 0.9, transform: `scale(${0.3 + 0.9 * k})` }} />;
      })()}

      {/* dive through the snow into a fort on a frozen river */}
      <Burst t={t} t0={CLIP0 - 0.15} col="#f4f7fb" col2="#cfd9e6" />
      <Clip T0={S13_T0} t={t} t0={CLIP0 + 0.1} t1={CLIP1} src="russia/veo/V04.mp4" from={0.4} enter="dive" exit="dive" grade="contrast(1.05) saturate(0.88)" />
      {t > CLIP0 + 0.2 && t < CLIP1 + 0.3 && (
        <div style={{ position: 'absolute', left: 110, top: 110, opacity: win(t, T.kila - 0.15, CLIP1 - 0.1, 0.25, 0.3) }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 120, lineHeight: 1, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.65)' }}>लकड़ी का किला</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: 'rgba(255,255,255,0.92)', marginTop: 8 }}>A WOODEN FORT · SIBERIA</div>
        </div>
      )}
      <Smoke t={t} t0={CLIP0 - 0.25} peak={CLIP0 + 0.12} t1={CLIP0 + 0.6} col="#e9eef4" seed={41} rise={0.6} />
      <Smoke t={t} t0={CLIP1 - 0.35} peak={CLIP1 + 0.02} t1={CLIP1 + 0.5} col="#e9eef4" seed={43} rise={0.6} />

      <YearTag v={1639} o={win(t, T.y1639, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s12_end.jpg" t={t} t0={S13_T0} dur={0.3} />
      <AiTag o={win(t, CLIP0 + 0.1, CLIP1 + 0.2, 0.3, 0.3)} text="VIDEO" />
      <Credit text={`${CREDIT_MAP} · rivers: Natural Earth · borders and route simplified · fort: AI video`} />
    </AbsoluteFill>
  );
};
