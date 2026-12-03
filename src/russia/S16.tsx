import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, alongR, camKeys, curve, drift, projLL } from './Doc';
import { proj } from './geo';
import { COL, EN, HI, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 16 (3:36.40–3:55.69): "Aur is bade desh ki sabse badi kamzori thi samundar. Europe ke saath zyaadatar samudri
 * vyaapaar sirf ek port se hota tha. Arkhangelsk, door uttar mein, White Sea par. Aur ye port saal ke kai mahine barf
 * mein jama rehta tha. Baltic Sea paas tha, aur uske kinaare Sweden ke kabze mein the, jo us waqt..."
 * Along the empty northern coast → "समुंदर" → one ship sails the long way round Norway from Amsterdam to the only port,
 * Arkhangelsk on the White Sea → the White Sea freezes over → the frozen port stands up out of the board (Veo), a
 * month strip: ice from about November to May → the Baltic, close by, its whole eastern shore Swedish. */
export const S16_T0 = 216.4, S16_T1 = 235.69;
export const S16_DUR = S16_T1 - S16_T0;
const COL_SE = '#F2C14E', NEVER = 1e9;
const T = { aur: 216.4, sabse: 217.49, badi: 218.02, kamzori: 218.4, samundar: 219.33, europe: 220.16, zyada: 221.08, vyapar: 221.98, sirf: 222.44, ek: 222.92, port: 223.3, arkh: 224.16, door: 225.58, uttar: 225.84, white: 226.68, ye: 227.9, saal: 228.4, mahine: 229.36, barf: 229.8, jama: 230.34, baltic: 231.0, paas: 232.16, kinare: 233.34, sweden: 233.66, kabze: 234.26, jo: 234.85 };
const ARK: [number, number] = [40.53, 64.54], AMS: [number, number] = [4.9, 52.37];
const CLIP0 = 228.5, CLIP1 = 231.0;

// prettier-ignore
const KEYS: CK[] = [
  K(216.4, 43.0, 59.0, 4600, 30),     // where scene 15 ended
  K(219.2, 50.0, 66.5, 5000, 30),     // the empty northern coast
  K(220.4, 30.0, 63.5, 5800, 28),
  K(223.6, 22.0, 62.5, 5600, 29),     // the long way round Norway
  K(225.6, 39.5, 65.0, 2300, 40),     // Arkhangelsk, the White Sea
  K(CLIP1, 39.5, 65.0, 2200, 41),
  K(232.6, 24.5, 59.2, 3700, 33),     // the Baltic
  K(235.69, 24.0, 59.0, 3900, 33),
];
const ROUTE = curve([[4.9, 52.37], [3.8, 54.6], [4.2, 58.0], [4.6, 61.5], [9.5, 64.6], [14.5, 68.6], [19.0, 70.4], [25.8, 71.4], [31.5, 70.4], [37.5, 68.8], [41.4, 67.4], [41.6, 66.5], [39.8, 65.6], [40.53, 64.6]], 10);
/** the White Sea (simplified) */
const WHITE = [curve([[32.4, 67.1], [34.2, 66.7], [36.0, 66.3], [38.0, 66.2], [39.8, 66.3], [41.0, 66.6], [42.6, 68.0], [44.2, 68.4], [44.6, 67.4], [44.0, 66.5], [42.0, 66.0], [40.8, 65.6], [40.4, 64.6], [39.0, 64.5], [38.0, 64.9], [37.0, 64.0], [35.6, 63.8], [34.6, 64.4], [34.8, 65.1], [33.8, 65.8], [32.8, 66.3], [32.4, 67.1]], 6)];

/** a merchant ship, drawn in code */
const Ship: React.FC<{ x: number; y: number; o: number; flip: boolean }> = ({ x, y, o, flip }) => (
  <svg width={84} height={74} viewBox="0 0 84 74" style={{ position: 'absolute', left: x - 42, top: y - 66, opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 5px 6px rgba(0,0,0,0.7))' }}>
    <path d="M6 52 L78 52 L68 66 L16 66 Z" fill="#5b3b1d" stroke="#1e1208" strokeWidth={1.6} />
    {[24, 42, 60].map((m, i) => <line key={m} x1={m} y1={52} x2={m} y2={i === 1 ? 6 : 14} stroke="#2a1a0c" strokeWidth={2.2} />)}
    <path d="M16 18 L32 18 L34 46 L14 46 Z" fill="#efe7d4" stroke="#8a7b5c" strokeWidth={1} />
    <path d="M33 10 L51 10 L53 46 L31 46 Z" fill="#f4eddc" stroke="#8a7b5c" strokeWidth={1} />
    <path d="M52 18 L68 18 L70 46 L50 46 Z" fill="#efe7d4" stroke="#8a7b5c" strokeWidth={1} />
  </svg>
);

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const ICE = [1, 1, 1, 1, 0.5, 0, 0, 0, 0, 0, 1, 1];

export const S16: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S16_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  const ice = clamp01((t - T.ye) / 0.8);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: WHITE, col: '#eef6ff', o: 0.8 * ice, wipe: { lon: 42.5, lat: 68.0, g: (t - T.ye) / 0.9, R: 1.2e6 }, line: 0.6 * ice },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.6, wipe: { lon: 18.07, lat: 59.33, g: (t - T.kinare + 0.1) / 0.9, R: 2.4e6 }, line: 0.9 },
  ];
  const sail = inOut((t - T.zyada) / 2.9);
  const lines: LineSpec[] = [{ ring: ROUTE, f: sail, col: 'rgba(255,255,255,0.85)', w: 5, dash: '3 12', o: win(t, T.zyada, CLIP0, 0.05, 0.4) }];
  const sp = proj(c, ...alongR(ROUTE, sail * 0.995)), sp2 = proj(c, ...alongR(ROUTE, Math.min(1, sail + 0.01)));
  const shipO = win(t, T.zyada, CLIP0 - 0.1, 0.3, 0.3);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />
      <Words t={t} words={[['सबसे', T.sabse], ['बड़ी', T.badi], ['कमज़ोरी', T.kamzori]]} y={70} size={96} hl={[2]} out={T.samundar - 0.05} en="ITS BIGGEST WEAKNESS" enAt={T.kamzori + 0.15} />
      <Words t={t} words={[['समुंदर', T.samundar]]} y={70} size={130} hl={[0]} hlCol="#9fd3ff" out={T.zyada} en="THE SEA" enAt={T.samundar + 0.15} />
      <Pin c={c} lon={AMS[0]} lat={AMS[1]} o={win(t, T.europe + 0.2, CLIP0, 0.3, 0.3)} hi="एम्सटर्डम" en="AMSTERDAM" size={30} side="l" />
      <MapLabel c={c} lon={10.0} lat={50.2} hi="यूरोप" en="EUROPE" size={50} o={win(t, T.europe, T.arkh, 0.3, 0.4)} />
      <Words t={t} words={[['सिर्फ़', T.sirf], ['एक', T.ek], ['पोर्ट', T.port]]} y={70} size={96} hl={[2]} out={T.uttar} en="ONLY ONE PORT" enAt={T.port + 0.1} />
      <Ship x={sp.x} y={sp.y} o={shipO} flip={sp2.x < sp.x - 0.5} />
      <Pin c={c} lon={ARK[0]} lat={ARK[1]} o={win(t, T.arkh - 0.1, NEVER, 0.3, 0.1)} hi="आर्कान्गेल्स्क" en="ARKHANGELSK" size={36} side="r" />
      <MapLabel c={c} lon={37.3} lat={65.6} hi="श्वेत सागर" en="WHITE SEA" size={34} col="#cfe3ff" o={win(t, T.white - 0.1, CLIP0, 0.3, 0.3)} />

      {/* the frozen port stands up out of the board */}
      {(() => { const a = projLL(c, ...ARK); return <Clip T0={S16_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V05.mp4" from={0.3} enter="popup" exit="fold" ax={a.x} ay={a.y} tilt={c.tilt} grade="contrast(1.04) saturate(0.9)" />; })()}
      {t > CLIP0 + 0.35 && t < CLIP1 + 0.05 && (
        <AbsoluteFill style={{ opacity: win(t, CLIP0 + 0.35, CLIP1 - 0.15, 0.25, 0.25) }}>
          <div style={{ position: 'absolute', left: 110, top: 110 }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 116, lineHeight: 1, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.6)', opacity: clamp01((t - T.barf + 0.1) / 0.25) }}>बर्फ़ में जमा</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 24, letterSpacing: 7, color: 'rgba(255,255,255,0.92)', marginTop: 8, opacity: clamp01((t - T.barf) / 0.3) }}>FROZEN IN FOR MONTHS EVERY YEAR</div>
          </div>
          <div style={{ position: 'absolute', left: 960, bottom: 130, transform: 'translateX(-50%)', padding: '14px 20px 10px', borderRadius: 14, background: 'rgba(10,14,20,0.72)', border: '2px solid rgba(255,255,255,0.18)' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {MONTHS.map((m, i) => {
                const k = clamp01((t - T.saal - i * 0.04) / 0.2);
                return (
                  <div key={i} style={{ width: 48, height: 48, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: EN, fontWeight: 800, fontSize: 20,
                    color: ICE[i] ? '#0b1a2a' : 'rgba(255,255,255,0.75)', background: ICE[i] ? `rgba(225,240,255,${0.35 + 0.6 * ICE[i] * k})` : 'rgba(255,255,255,0.08)', boxShadow: ICE[i] === 1 ? `0 0 ${10 * k}px rgba(200,230,255,0.8)` : undefined }}>{m}</div>
                );
              })}
            </div>
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>~6 महीने बर्फ़</span>
              <span style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.8)', marginLeft: 14 }}>ICE: ROUGHLY NOVEMBER TO MAY</span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* the Baltic, close by, its shore Swedish */}
      <MapLabel c={c} lon={19.4} lat={57.6} hi="बाल्टिक सागर" en="BALTIC SEA" size={40} col="#cfe3ff" o={win(t, T.baltic + 0.1, NEVER, 0.3, 0.1)} />
      <MapLabel c={c} lon={15.5} lat={62.3} hi="स्वीडन" en="SWEDEN" size={46} col="#ffe7a8" o={win(t, T.sweden - 0.1, NEVER, 0.3, 0.1)} />
      <Words t={t} words={[['किनारे', T.kinare], ['स्वीडन', T.sweden], ['के', T.kabze - 0.1], ['कब्ज़े', T.kabze], ['में', T.kabze + 0.28]]} y={70} size={92} hl={[1]} hlCol={COL_SE} en="ITS SHORES: HELD BY SWEDEN" enAt={T.kabze + 0.15} />

      <YearTag v={1700} o={win(t, S16_T0, NEVER, 0.01, 0.1)} />
      <PrevEnd src="russia/fx/s15_end.jpg" t={t} t0={S16_T0} dur={0.3} />
      <AiTag o={win(t, CLIP0 + 0.2, CLIP1 + 0.2, 0.3, 0.3)} text="VIDEO" />
      <Credit text={`${CREDIT_MAP} · 1700 borders simplified · sea ice: approximate season · frozen port: AI video`} />
    </AbsoluteFill>
  );
};
