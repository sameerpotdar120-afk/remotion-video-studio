import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, Burst, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { ShipIcon } from './S28';

/** Scene 48 (15:45.95–16:06.05): "Par jab Russia jeet ka jashn mana raha tha, paschimi Europe chupchaap badal raha tha. Wahan
 * railways bichh rahi thin, bhaap ke jahaz chal rahe the, factories khadi ho rahi thin. Aur Russia us waqt bhi ghodon aur paal
 * waale jahazon par chal raha tha. Kitna peeche, ye chaalees saal baad pata chala: 1853 mein."
 * Gold bursts over St Petersburg (the victory) → dive into the Veo shot of a smoking 1840s industrial town (Europe changing)
 * → back on the board: the first railway lines draw across Britain, Belgium, France and Germany, steamships cross the Channel
 * and the North Sea, factories with smoking chimneys stand up → the camera swings east: Russia still on horse carts and
 * sailing ships → how far behind? 1853, the Black Sea. */
export const S48_T0 = 945.95, S48_T1 = 966.05;
export const S48_DUR = S48_T1 - S48_T0;
const T = {
  par: 945.95, jeet: 947.07, jashn: 947.6, paschimi: 948.62, europe: 949.49, chupchaap: 949.84, badal: 950.71, wahan: 951.56,
  railways: 952.33, bhaap: 953.35, jahaz: 954.27, factories: 955.31, khadi: 956.16, aur: 956.93, russia: 957.44, ghodon: 958.78,
  paal: 959.55, jahazon: 960.13, kitna: 961.27, peeche: 962.04, chaalees: 962.85, saal: 963.25, pata: 964.0, y1853: 964.49,
};
const STEEL = '#cfd6de', SMOKE = '#9aa0a8';
const SPB: [number, number] = [30.32, 59.94];
const CLIP0 = 948.7, CLIP1 = 951.5;
const RAILS: [number, number][][] = [
  [[-0.13, 51.51], [-1.9, 52.48], [-2.24, 53.48], [-2.98, 53.41]],          // London–Birmingham–Manchester–Liverpool
  [[-0.13, 51.51], [-1.2, 51.55], [-2.59, 51.45]],                          // the Great Western
  [[-1.9, 52.48], [-1.55, 53.8], [-1.08, 53.96], [-1.61, 54.97]],          // north to Leeds, York, Newcastle
  [[4.4, 51.22], [4.35, 50.85], [5.57, 50.63], [6.96, 50.94]],              // Antwerp–Brussels–Liège–Cologne
  [[0.1, 49.49], [1.1, 49.44], [2.35, 48.86], [1.91, 47.9]],                // Le Havre–Rouen–Paris–Orléans
  [[2.35, 48.86], [3.06, 50.63], [4.35, 50.85]],                            // Paris–Lille–Brussels
  [[6.96, 50.94], [6.77, 51.23], [7.47, 51.51], [9.73, 52.37], [11.63, 52.13], [13.4, 52.52]],  // the Rhine to Berlin
  [[11.63, 52.13], [12.37, 51.34], [13.74, 51.05]],                         // Magdeburg–Leipzig–Dresden
];
const FACTORIES: [number, number][] = [[-2.24, 53.48], [-1.9, 52.48], [-1.55, 53.8], [3.06, 50.63], [5.57, 50.63], [7.01, 51.46], [12.37, 51.34]];
const STEAMERS: [number, number, number, number][] = [[1.4, 51.15, 1.9, 50.92], [-3.4, 53.5, -6.4, 53.2], [2.0, 51.6, 4.0, 51.95], [-1.0, 50.6, -4.5, 49.9]];
const CARTS: [number, number, number, number][] = [[37.2, 55.9, 33.5, 57.4], [31.5, 58.9, 34.6, 57.2], [36.0, 54.2, 38.6, 52.0], [41.0, 56.2, 44.0, 56.3]];
const SAILS: [number, number, number, number][] = [[26.0, 59.7, 22.5, 59.4], [20.5, 57.5, 18.6, 56.0], [33.0, 44.0, 31.0, 43.0], [36.0, 43.6, 34.4, 42.8]];

// prettier-ignore
const KEYS: CK[] = [
  K(945.95, 25.0, 55.5, 5800, 29),    // where scene 47 ended
  K(948.0, 22.0, 54.0, 6400, 29),
  K(948.7, 3.0, 51.6, 2600, 32),      // western Europe
  K(951.5, 3.2, 51.5, 2500, 31),
  K(956.9, 4.6, 51.8, 2600, 31),
  K(958.2, 31.0, 56.0, 5200, 29),     // Russia: horses and sails
  K(961.2, 32.0, 54.0, 5600, 29),
  K(964.3, 30.0, 50.0, 4800, 30),
  K(966.05, 33.6, 45.6, 3600, 31),    // the Black Sea, 1853
];

export const Factory: React.FC<{ x: number; y: number; k: number; t: number; i: number }> = ({ x, y, k, t, i }) => (k <= 0 ? null : (
  <svg width={110} height={130} viewBox="0 0 110 130" style={{ position: 'absolute', left: x - 55, top: y - 120, transform: `scale(${back(k)})`, transformOrigin: '55px 120px', filter: 'drop-shadow(0 5px 6px rgba(0,0,0,0.7))' }}>
    {[0, 1, 2].map((j) => { const u = ((t * 0.55 + j / 3 + rnd(i) ) % 1); return <circle key={j} cx={84 + 10 * u} cy={44 - 46 * u} r={7 + 12 * u} fill={SMOKE} opacity={(1 - u) * 0.85 * k} />; })}
    <rect x={76} y={40} width={14} height={60} fill="#5a3a2a" stroke="#fff" strokeWidth={2} />
    <path d="M10 118 L10 78 L30 64 L30 78 L50 64 L50 78 L70 64 L70 118 Z" fill="#8a4a32" stroke="#fff" strokeWidth={2.5} strokeLinejoin="round" />
    <rect x={70} y={92} width={30} height={26} fill="#8a4a32" stroke="#fff" strokeWidth={2.5} />
    {[18, 38, 56].map((wx) => <rect key={wx} x={wx} y={94} width={8} height={10} fill="#ffd27a" />)}
  </svg>
));
export const Steamer: React.FC<{ x: number; y: number; o: number; flip: boolean; t: number }> = ({ x, y, o, flip, t }) => (o <= 0 ? null : (
  <svg width={96} height={80} viewBox="0 0 96 80" style={{ position: 'absolute', left: x - 48, top: y - 64, opacity: o, transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.8))' }}>
    {[0, 1, 2].map((j) => { const u = ((t * 0.8 + j / 3) % 1); return <circle key={j} cx={46 - 26 * u} cy={26 - 18 * u} r={5 + 9 * u} fill={SMOKE} opacity={(1 - u) * 0.9} />; })}
    <rect x={42} y={24} width={10} height={24} fill="#222" stroke="#fff" strokeWidth={2} />
    <path d="M6 50 L90 50 L80 64 L16 64 Z" fill="#26282c" stroke="#fff" strokeWidth={2} />
    <circle cx={30} cy={52} r={11} fill="#5a3a20" stroke="#fff" strokeWidth={2} />
  </svg>
));
export const Cart: React.FC<{ x: number; y: number; o: number; flip: boolean; ph: number }> = ({ x, y, o, flip, ph }) => (o <= 0 ? null : (
  <svg width={110} height={60} viewBox="0 0 110 60" style={{ position: 'absolute', left: x - 55, top: y - 54, opacity: o, transform: `scale(1.7)${flip ? ' scaleX(-1)' : ''}`, transformOrigin: '55px 54px', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.8))' }}>
    <g fill="#3a2a1c" stroke="#f3e6c8" strokeWidth={1.8} strokeLinejoin="round">
      <rect x={4} y={20} width={44} height={16} />
      <path d="M48 30 L60 30" fill="none" strokeWidth={3} />
      <path d="M62 30 Q64 20 76 20 L88 20 Q94 14 98 10 L103 12 L100 20 Q98 24 94 28 L92 30 Q90 34 86 34 L68 34 Q62 34 62 30 Z" />
      <path d={`M66 33 L${63 + 3 * Math.sin(ph)} 50 M72 34 L${73 - 3 * Math.sin(ph)} 50 M84 34 L${82 + 3 * Math.sin(ph)} 50 M90 32 L${93 - 3 * Math.sin(ph)} 50`} fill="none" strokeWidth={3} />
    </g>
    <circle cx={18} cy={42} r={10} fill="none" stroke="#f3e6c8" strokeWidth={3} />
    <circle cx={38} cy={42} r={10} fill="none" stroke="#f3e6c8" strokeWidth={3} />
  </svg>
));

export const S48: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S48_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.35);
  const zf = clamp01((c.mpp - 200) / 3000);

  const west = win(t, T.paschimi - 0.3, T.russia + 0.6, 0.6, 0.8);
  const fills: FillSpec[] = [
    { rings: GEO.era['1815'], col: COL.russia, o: 0.18 + 0.34 * zf, line: 0.8 },
  ];
  const lines: LineSpec[] = RAILS.flatMap((r, i) => {
    const ring = curve(r, 30), g = inOut(clamp01((t - T.wahan - 0.12 * i) / 1.1)), o = win(t, T.wahan - 0.1, T.kitna, 0.2, 0.5);
    return [
      { ring, f: g, col: '#3b3f46', w: 13, o } as LineSpec,
      { ring, f: g, col: STEEL, w: 11, dash: '3 7', o } as LineSpec,
      { ring, f: g, col: COL.gold, w: 3, glow: true, o } as LineSpec,
    ];
  });
  const spb = projLL(c, ...SPB);
  const year = yearAt([[0, 1815], [T.paschimi - 0.2, 1830], [T.wahan - 0.2, 1840], [T.russia - 0.2, 1850], [T.y1853 - 0.2, 1853]], t, 0.6);
  const yearO = t > CLIP0 + 0.2 && t < CLIP1 + 0.2 ? 0 : 1;
  const gap = clamp01((t - T.kitna + 0.1) / 0.8);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the victory party */}
      <div style={{ position: 'absolute', inset: 0, opacity: win(t, 0, T.paschimi, 0.01, 0.4) }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: spb.x - 960 + (i - 1.5) * 90, top: spb.y - 540 - 40 * (i % 2), width: 1920, height: 1080 }}>
            <Burst t={t} t0={T.jeet - 0.3 + 0.38 * i} col={COL.gold} col2="#fff3c0" n={70} dur={0.9} />
          </div>
        ))}
      </div>
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, 0, T.paschimi, 0.01, 0.3)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={30} side="r" col={COL.gold} />
      <Words t={t} words={[['पर', T.par], ['जब', 946.49], ['रशिया', 946.64], ['जीत', T.jeet], ['का', 947.42], ['जश्न', T.jashn], ['मना', 947.96], ['रहा', 948.22], ['था', 948.44]]} y={70} size={100} hl={[3, 5]} hlCol={COL.gold} out={T.paschimi - 0.15} en="BUT WHILE RUSSIA CELEBRATED ITS VICTORY" enAt={T.jashn} />

      {/* Europe changing quietly */}
      <Clip T0={S48_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V15.mp4" from={0.6} rate={1} enter="dive" exit="dive" ax={960} ay={560} tilt={c.tilt} grade="contrast(1.05) saturate(0.85)" />
      {t > CLIP0 && t < CLIP1 + 0.2 && (
        <>
          <Words t={t} words={[['पश्चिमी', T.paschimi], ['यूरोप', T.europe], ['चुपचाप', T.chupchaap], ['बदल', T.badal], ['रहा', 951.09], ['था', 951.36]]} y={840} size={110} hl={[0, 1, 3]} hlCol={COL.gold} out={CLIP1 - 0.05} en="WESTERN EUROPE WAS QUIETLY CHANGING" enAt={T.badal} />
          <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
        </>
      )}

      {/* railways, steamships, factories */}
      <MapLabel c={c} lon={-2.0} lat={54.4} hi="ब्रिटेन" en="BRITAIN" size={30} col="#fff" o={win(t, CLIP1, T.russia, 0.4, 0.4)} />
      <MapLabel c={c} lon={2.6} lat={47.3} hi="फ़्रांस" en="FRANCE" size={30} col="#fff" o={win(t, CLIP1, T.russia, 0.4, 0.4)} />
      <MapLabel c={c} lon={4.6} lat={50.2} hi="बेल्जियम" en="BELGIUM" size={24} col="#fff" o={win(t, CLIP1, T.russia, 0.4, 0.4)} />
      <MapLabel c={c} lon={10.6} lat={50.6} hi="जर्मनी" en="GERMAN STATES" size={26} col="#fff" o={win(t, CLIP1, T.russia, 0.4, 0.4)} />
      {STEAMERS.map(([a, b, c2, d], i) => {
        const k = clamp01((t - T.bhaap - 0.2 * i) / 3.4), p = projLL(c, a + (c2 - a) * k, b + (d - b) * k);
        return <Steamer key={i} x={p.x} y={p.y} o={win(t, T.bhaap - 0.1 + 0.2 * i, T.kitna, 0.3, 0.4)} flip={c2 < a} t={t + i} />;
      })}
      {FACTORIES.map(([lo, la], i) => {
        const p = projLL(c, lo, la);
        return <Factory key={i} x={p.x} y={p.y} k={clamp01((t - T.factories + 0.1 - 0.13 * i) / 0.35) * win(t, T.factories - 0.2, T.kitna, 0.01, 0.5)} t={t} i={i} />;
      })}
      <Words t={t} words={[['वहाँ', T.wahan], ['रेलवेज़', T.railways], ['बिछ', 952.73], ['रही', 952.93], ['थीं', 953.16]]} y={70} size={120} hl={[1]} hlCol={COL.gold} out={T.bhaap - 0.15} en="RAILWAYS WERE BEING LAID" enAt={T.railways} />
      <Words t={t} words={[['भाप', T.bhaap], ['के', 954.11], ['जहाज़', T.jahaz], ['चल', 954.71], ['रहे', 954.89], ['थे', 955.13]]} y={70} size={120} hl={[0, 2]} hlCol={COL.gold} out={T.factories - 0.15} en="STEAMSHIPS WERE SAILING" enAt={T.jahaz} />
      <Words t={t} words={[['फ़ैक्ट्रियाँ', T.factories], ['खड़ी', T.khadi], ['हो', 956.38], ['रही', 956.49], ['थीं', 956.71]]} y={70} size={120} hl={[0]} hlCol={COL.gold} out={T.aur - 0.15} en="FACTORIES WERE GOING UP" enAt={T.khadi} />

      {/* Russia: horses and sails */}
      {CARTS.map(([a, b, c2, d], i) => {
        const k = clamp01((t - T.ghodon + 0.6 - 0.15 * i) / 5.0), p = projLL(c, a + (c2 - a) * k * 0.4, b + (d - b) * k * 0.4);
        return <Cart key={i} x={p.x} y={p.y} o={win(t, T.ghodon - 0.6 + 0.15 * i, T.y1853, 0.3, 0.4)} flip={c2 < a} ph={t * 9 + i} />;
      })}
      {SAILS.map(([a, b, c2, d], i) => {
        const k = clamp01((t - T.paal + 0.4 - 0.15 * i) / 5.0), p = projLL(c, a + (c2 - a) * k * 0.4, b + (d - b) * k * 0.4);
        return <ShipIcon key={i} x={p.x} y={p.y} col="#f3e6c8" o={win(t, T.paal - 0.4 + 0.15 * i, T.y1853, 0.3, 0.4)} s={1.3} />;
      })}
      <Words t={t} words={[['और', T.aur], ['रशिया', T.russia], ['उस वक़्त', 957.87], ['भी', 958.51]]} y={70} size={120} hl={[1]} hlCol={COL.russia} out={T.ghodon - 0.15} en="AND RUSSIA, EVEN THEN" enAt={T.russia} />
      <Words t={t} words={[['घोड़ों', T.ghodon], ['और', 959.4], ['पाल', T.paal], ['वाले', 959.89], ['जहाज़ों', T.jahazon], ['पर', 960.64], ['चल', 960.73], ['रहा', 960.87], ['था', 961.11]]} y={70} size={96} hl={[0, 2, 4]} hlCol={COL.russia} out={T.kitna - 0.15} en="STILL RAN ON HORSES AND SAILING SHIPS" enAt={T.paal} />

      {/* how far behind? */}
      {gap > 0 && t < T.y1853 + 0.3 && (
        <div style={{ position: 'absolute', left: 340, top: 280, width: 1160, padding: '26px 30px 10px', borderRadius: 18, background: 'rgba(8,10,14,0.78)', boxShadow: '0 12px 40px rgba(0,0,0,0.6)', opacity: win(t, T.kitna - 0.1, T.y1853 + 0.2, 0.3, 0.3) }}>
          {[{ hi: 'पश्चिमी यूरोप', en: 'WESTERN EUROPE: STEAM', col: COL.gold, w: 1000 }, { hi: 'रशिया', en: 'RUSSIA: HORSE AND SAIL', col: COL.russia, w: 420 }].map((b, i) => (
            <div key={i} style={{ marginBottom: 30 }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff', lineHeight: 1.2 }}>{b.hi}<span style={{ fontFamily: EN, fontSize: 13, letterSpacing: 4, color: 'rgba(255,255,255,0.6)', marginLeft: 14 }}>{b.en}</span></div>
              <div style={{ height: 54, width: b.w * 1.05 * inOut(gap), borderRadius: 10, background: b.col, boxShadow: `0 0 24px ${b.col}88` }} />
            </div>
          ))}
          <div style={{ position: 'absolute', right: 40, top: 150, fontFamily: NUM, fontSize: 120, color: COL.russia, opacity: clamp01((t - T.peeche) / 0.3) }}>?</div>
        </div>
      )}
      <Words t={t} words={[['कितना', T.kitna], ['पीछे', T.peeche]]} y={70} size={140} hl={[1]} hlCol={COL.russia} out={T.chaalees - 0.6} en="HOW FAR BEHIND?" enAt={T.peeche} />
      <Words t={t} words={[['ये', 962.4], ['चालीस', T.chaalees], ['साल', T.saal], ['बाद', 963.67], ['पता', T.pata], ['चला', 964.25]]} y={70} size={110} hl={[1, 2]} hlCol={COL.gold} out={T.y1853 - 0.15} en="IT CAME OUT FORTY YEARS LATER" enAt={T.saal} />
      <Words t={t} words={[['1853', T.y1853]]} y={70} size={170} hl={[0]} hlCol={COL.russia} />

      <MapLabel c={c} lon={34.0} lat={43.2} hi="काला सागर" en="BLACK SEA" size={34} col="#fff" o={win(t, T.y1853 - 0.2, 9999, 0.4, 0.1)} />
      <YearTag v={year} o={yearO} />
      <PrevEnd src="russia/fx/s47_end.jpg" t={t} t0={S48_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · railways schematic · industrial town: AI video`} />
    </AbsoluteFill>
  );
};
