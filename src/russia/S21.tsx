import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_CR, COL_OT, COL_SE } from './S17';
import { AZOV_RING } from './S19';

/** Scene 21 (5:19.47–5:43.51): "Turks ke khilaaf dost nahi mile. Par Europe me Peter ko ek aur mauka dikha. Sweden ke khilaaf
 * dost mil gaye: Denmark, aur Poland ka Raja. Aur Sweden ke paas wahi tha jo Peter ko chahiye tha: Baltic ka kinara. 1700
 * me Peter Turks se sulah karta hai, aur poori taqat Sweden ki taraf mod deta hai. Use lagta hai ye jaldi khatam ho jayega.
 * Ye yuddh ikkis saal chalega."
 * No friends against the Turks (an empty handshake, crossed) → the board turns to the Baltic → Denmark-Norway and the
 * Polish-Lithuanian Commonwealth fill in as allies, each with its flag drawn in code; a red bracket ties them to Russia
 * round Sweden → Sweden's Baltic coast glows: what Peter wanted → 1700: peace with the Turks (a white flag at Azov) →
 * the whole weight of Russia, an arrow from Moscow, swings from south to Sweden → "jaldi khatam": a short bar, "1701?" →
 * it runs on to 1721: "21 साल". */
export const S21_T0 = 319.47, S21_T1 = 343.51;
export const S21_DUR = S21_T1 - S21_T0;
export const COL_ALLY = '#5BBF7A';
const NEVER = 1e9;
const T = {
  khilaaf: 319.6, dost: 319.93, nahi: 320.33, mile: 320.53, par: 320.98, europe: 321.25, ek: 322.49, aur: 322.76, mauka: 322.98,
  dikha: 323.24, sweden: 323.8, khilaaf2: 324.49, dost2: 324.76, mil: 325.05, denmark: 325.69, poland: 326.29, raja: 327.09,
  aur2: 327.89, sweden2: 328.04, wahi: 328.8, peter: 329.6, chahiye: 330.09, baltic: 330.98, kinara: 331.55, y1700: 332.74,
  turks: 333.82, sulah: 334.44, poori: 335.65, taqat: 336.0, sweden3: 336.35, mod: 337.27, lagta: 338.6, jaldi: 339.35, khatam: 339.75,
  yuddh: 341.09, ikkis: 341.38, saal: 342.04, chalega: 342.53,
};
const MOS: [number, number] = [37.62, 55.75], AZ: [number, number] = [39.42, 47.1], NARVA: [number, number] = [28.2, 59.38];

// prettier-ignore
const KEYS: CK[] = [
  K(319.47, 3.8, 52.2, 2100, 35),     // where scene 20 ended: Amsterdam
  K(321.0, 20.0, 50.0, 5000, 30),     // Europe; the Turks to the south-east
  K(324.2, 20.0, 56.8, 4100, 31),     // the Baltic: Sweden and its neighbours
  K(327.6, 21.0, 56.5, 4000, 31),
  K(330.6, 26.5, 58.6, 2300, 35),     // the eastern Baltic coast
  K(332.5, 27.0, 58.6, 2400, 35),
  K(334.2, 33.5, 53.5, 4700, 30),     // Moscow, Azov and Narva in one view
  K(338.2, 32.0, 54.5, 4500, 30),
  K(343.51, 31.0, 55.5, 4700, 30),
];
/** the Northern Alliance round Sweden: Denmark → Poland → Russia */
const BRACKET = curve([[9.6, 55.2], [13.5, 54.0], [18.5, 53.3], [24.0, 53.6], [29.0, 55.6], [32.0, 58.0], [33.5, 61.0]], 10);
/** Sweden's Baltic coast that Peter wanted: Riga to Vyborg */
const COAST = curve([[24.1, 57.0], [23.8, 57.6], [24.45, 58.4], [23.5, 58.9], [24.75, 59.44], [26.5, 59.6], [28.0, 59.45], [29.2, 59.9], [30.2, 59.93], [29.3, 60.15], [28.75, 60.7]], 6);

/** a small round flag, drawn in code */
const Flag: React.FC<{ kind: 'dk' | 'pl' | 'ru'; x: number; y: number; k: number; o: number }> = ({ kind, x, y, k, o }) => {
  if (k <= 0 || o <= 0) return null;
  return (
    <svg width={92} height={92} viewBox="0 0 92 92" style={{ position: 'absolute', left: x - 46, top: y - 46, opacity: o, transform: `scale(${back(k)})`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.7))' }}>
      <defs><clipPath id={`fl-${kind}`}><circle cx={46} cy={46} r={40} /></clipPath></defs>
      <g clipPath={`url(#fl-${kind})`}>
        {kind === 'dk' && (<><rect width={92} height={92} fill="#C8102E" /><rect x={30} y={0} width={12} height={92} fill="#fff" /><rect x={0} y={40} width={92} height={12} fill="#fff" /></>)}
        {kind === 'pl' && (<><rect width={92} height={46} fill="#fff" /><rect y={46} width={92} height={46} fill="#DC143C" /></>)}
        {kind === 'ru' && (<><rect width={92} height={31} fill="#fff" /><rect y={31} width={92} height={30} fill="#1C3F94" /><rect y={61} width={92} height={31} fill="#D52B1E" /></>)}
      </g>
      <circle cx={46} cy={46} r={41} fill="none" stroke="#fff" strokeWidth={4} />
    </svg>
  );
};

export const S21: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S21_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);

  const coastP = Math.max(0, 1 - Math.abs(t - T.kinara - 0.2) / 0.9);
  const otDim = clamp01((t - T.sulah) / 0.6);
  const fills: FillSpec[] = [
    { rings: GEO.era['1700'], col: COL.russia, o: 0.5, line: 0.85 },
    { rings: AZOV_RING, col: COL.russia, o: 0.75, line: 1 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.55 + 0.15 * coastP, line: 0.85 },
    { rings: GEO.ottoman1700, col: COL_OT, o: 0.55 - 0.25 * otDim, line: 0.85 - 0.4 * otDim },
    { rings: GEO.crimea1700, col: COL_CR, o: 0.6 - 0.25 * otDim, line: 0.85 - 0.4 * otDim },
    { rings: GEO.dk1700, col: COL_ALLY, o: 0.5, hatch: true, wipe: { lon: 12.57, lat: 55.68, g: (t - T.denmark + 0.15) / 0.6, R: 1.6e6 }, line: 0.9 },
    { rings: GEO.plc1700, col: COL_ALLY, o: 0.5, hatch: true, wipe: { lon: 21.0, lat: 52.23, g: (t - T.poland + 0.1) / 0.6, R: 1.2e6 }, line: 0.9 },
  ];
  const br = inOut((t - T.raja + 0.1) / 0.8);
  const coast = inOut((t - T.baltic + 0.15) / 0.7);
  const lines: LineSpec[] = [
    { ring: BRACKET, f: br, col: COL.russia, w: 10, o: win(t, T.raja - 0.1, T.wahi, 0.1, 0.5) },
    { ring: COAST, f: coast, col: COL.gold, w: 11, glow: true, o: win(t, T.baltic - 0.2, T.y1700 + 0.6, 0.1, 0.5) },
  ];

  // the handshake that never came
  const hsO = win(t, T.khilaaf - 0.1, T.par + 0.1, 0.25, 0.35);
  const hsX = clamp01((t - T.nahi) / 0.3);
  const ott = projLL(c, 32.0, 40.0);
  // peace with the Turks, then the whole weight of Russia swings north-west
  const az = projLL(c, ...AZ), mos = projLL(c, ...MOS), nar = projLL(c, ...NARVA);
  const flagO = win(t, T.sulah - 0.15, T.lagta, 0.3, 0.5);
  const armO = win(t, T.turks - 0.1, T.lagta + 0.1, 0.3, 0.5);
  const turn = inOut((t - T.poori) / 1.6);
  const angOf = (p: { x: number; y: number }) => Math.atan2(p.y - mos.y, p.x - mos.x);
  let a0 = angOf(az), a1 = angOf(nar);
  if (a1 - a0 > Math.PI) a1 -= 2 * Math.PI;
  if (a0 - a1 > Math.PI) a1 += 2 * Math.PI;
  const ang = a0 + (a1 - a0) * turn;
  const len = Math.hypot(az.x - mos.x, az.y - mos.y) * (1 - turn) + Math.hypot(nar.x - mos.x, nar.y - mos.y) * turn - 40;
  const grow = clamp01((t - T.turks + 0.1) / 0.5);
  const fat = 18 + 18 * clamp01((t - T.taqat + 0.1) / 0.4);
  // "jaldi khatam" → 21 years
  const barO = win(t, T.lagta - 0.1, NEVER, 0.3, 0.1);
  const quick = inOut((t - T.jaldi) / 0.4);
  const long = inOut((t - T.ikkis + 0.15) / 1.1);
  const span = (1 / 21) * quick + (20 / 21) * long;
  const yrs = 1 + 20 * long;
  const year = yearAt([[S21_T0, 1699], [T.y1700, 1700]], t, 0.5);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* no friends against the Turks */}
      <MapLabel c={c} lon={33.0} lat={39.4} hi="ऑटोमन साम्राज्य" en="OTTOMAN EMPIRE" size={36} col="#ffd8b8" o={win(t, S21_T0, T.sweden, 0.3, 0.4)} />
      {hsO > 0 && (
        <div style={{ position: 'absolute', left: ott.x - 70, top: ott.y - 170, width: 140, height: 140, opacity: hsO, transform: `scale(${back(clamp01((t - T.khilaaf + 0.1) / 0.35))})` }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 70, background: 'rgba(12,14,18,0.85)', border: '4px solid #fff' }} />
          <svg width={140} height={140} viewBox="0 0 140 140" style={{ position: 'absolute', inset: 0 }}>
            <path d="M22 78 L50 58 L70 66 L90 58 L118 78 L96 94 L74 86 L60 96 L44 90 Z" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
            <path d={`M34 34 L${34 + 72 * clamp01(hsX * 2)} ${34 + 72 * clamp01(hsX * 2)}`} stroke={COL.russia} strokeWidth={12} strokeLinecap="round" />
            {hsX > 0.5 && <path d={`M106 34 L${106 - 72 * clamp01(hsX * 2 - 1)} ${34 + 72 * clamp01(hsX * 2 - 1)}`} stroke={COL.russia} strokeWidth={12} strokeLinecap="round" />}
          </svg>
        </div>
      )}
      <Words t={t} words={[['तुर्कों', S21_T0 - 0.2], ['के', T.khilaaf - 0.1], ['ख़िलाफ़', T.khilaaf], ['दोस्त', T.dost], ['नहीं', T.nahi], ['मिले', T.mile]]} y={70} size={96} hl={[4, 5]} hlCol={COL.russia} out={T.par} en="NO ALLIES AGAINST THE TURKS" enAt={T.mile} />
      <Words t={t} words={[['एक', T.ek], ['और', T.aur], ['मौक़ा', T.mauka]]} y={70} size={104} hl={[2]} out={T.sweden - 0.05} en="BUT ANOTHER CHANCE" enAt={T.mauka + 0.1} />

      {/* allies against Sweden */}
      <MapLabel c={c} lon={15.5} lat={62.0} hi="स्वीडन" en="SWEDEN" size={48} col="#ffe7a8" o={win(t, T.sweden - 0.1, T.y1700, 0.3, 0.5)} />
      <MapLabel c={c} lon={9.2} lat={57.4} hi="डेनमार्क-नॉर्वे" en="DENMARK-NORWAY" size={32} col="#d6ffd9" o={win(t, T.denmark, T.wahi, 0.3, 0.5)} />
      <MapLabel c={c} lon={24.5} lat={51.4} hi="पोलैंड-लिथुआनिया" en="KING AUGUSTUS II" size={32} col="#d6ffd9" o={win(t, T.poland, T.wahi, 0.3, 0.5)} />
      {(() => {
        const o = win(t, T.denmark - 0.2, T.wahi, 0.2, 0.5);
        const d = projLL(c, 9.8, 55.9), p = projLL(c, 24.0, 52.9), r = projLL(c, 37.0, 57.0);
        return (
          <>
            <Flag kind="dk" x={d.x} y={d.y} k={clamp01((t - T.denmark + 0.05) / 0.35)} o={o} />
            <Flag kind="pl" x={p.x} y={p.y} k={clamp01((t - T.poland + 0.05) / 0.35)} o={o} />
            <Flag kind="ru" x={r.x} y={r.y} k={clamp01((t - T.mil + 0.05) / 0.35)} o={o} />
          </>
        );
      })()}
      <Words t={t} words={[['स्वीडन', T.sweden], ['के', T.khilaaf2 - 0.15], ['ख़िलाफ़', T.khilaaf2], ['दोस्त', T.dost2], ['मिल', T.mil], ['गए', T.mil + 0.15]]} y={70} size={96} hl={[3, 4, 5]} hlCol={COL_ALLY} out={T.aur2 - 0.05} en="ALLIES AGAINST SWEDEN: DENMARK AND POLAND" enAt={T.raja} />

      {/* what Sweden had */}
      <MapLabel c={c} lon={21.2} lat={58.3} hi="बाल्टिक सागर" en="BALTIC SEA" size={34} col="#cfe3ff" o={win(t, T.wahi, T.y1700 + 0.3, 0.3, 0.5)} />
      <Words t={t} words={[['बाल्टिक', T.baltic], ['का', T.baltic + 0.4], ['किनारा', T.kinara]]} y={70} size={110} hl={[0, 2]} out={T.y1700 - 0.05} en="THE BALTIC COAST" enAt={T.kinara + 0.1} />
      <Words t={t} words={[['वही', T.wahi], ['जो', T.peter - 0.07], ['पीटर', T.peter], ['को', T.peter + 0.36], ['चाहिए', T.chahiye], ['था', T.chahiye + 0.31]]} y={70} size={96} hl={[0, 4]} out={T.baltic - 0.05} en="EXACTLY WHAT PETER WANTED" enAt={T.chahiye} />

      {/* 1700: peace with the Turks; the whole weight turns to Sweden */}
      {flagO > 0 && (
        <div style={{ position: 'absolute', left: az.x - 10, top: az.y - 120, opacity: flagO, transform: `scale(${back(clamp01((t - T.sulah + 0.15) / 0.35))})`, transformOrigin: '10px 120px' }}>
          <svg width={110} height={124} viewBox="0 0 110 124">
            <line x1={10} y1={4} x2={10} y2={122} stroke="#d9d2c0" strokeWidth={5} strokeLinecap="round" />
            <path d={`M12 8 Q40 ${0 + 6 * Math.sin(t * 6)} 64 10 T104 10 L104 56 Q80 ${48 + 6 * Math.sin(t * 6 + 1)} 56 56 T12 56 Z`} fill="#fbfaf5" stroke="#bbb" strokeWidth={1.5} />
          </svg>
          <div style={{ position: 'absolute', left: 112, top: 10, whiteSpace: 'nowrap' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 2px 8px #000' }}>तुर्कों से सुलह</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 6px #000' }}>PEACE WITH THE OTTOMANS · JULY 1700</div>
          </div>
        </div>
      )}
      {armO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: armO }}>
          <g transform={`translate(${mos.x} ${mos.y}) rotate(${(ang * 180) / Math.PI})`}>
            <path d={`M0 ${-fat / 2} L${Math.max(0, len * grow - fat * 1.6)} ${-fat / 2} L${Math.max(0, len * grow - fat * 1.6)} ${-fat * 1.2} L${len * grow} 0 L${Math.max(0, len * grow - fat * 1.6)} ${fat * 1.2} L${Math.max(0, len * grow - fat * 1.6)} ${fat / 2} L0 ${fat / 2} Z`}
              fill={COL.russia} stroke="#fff" strokeWidth={3} strokeLinejoin="round" style={{ filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.6))' }} />
          </g>
          <circle cx={mos.x} cy={mos.y} r={12} fill="#fff" />
        </svg>
      )}
      <Pin c={c} lon={NARVA[0]} lat={NARVA[1]} o={win(t, T.mod - 0.2, NEVER, 0.3, 0.1)} hi="नार्वा" en="NARVA · SWEDEN" size={30} side="l" />
      <Words t={t} words={[['1700', T.y1700], ['तुर्कों', T.turks], ['से', T.turks + 0.4], ['सुलह', T.sulah]]} y={70} size={100} hl={[3]} out={T.poori - 0.05} en="1700: PEACE WITH THE TURKS" enAt={T.sulah + 0.1} />
      <Words t={t} words={[['पूरी', T.poori], ['ताक़त', T.taqat], ['स्वीडन', T.sweden3], ['की', T.sweden3 + 0.58], ['तरफ़', T.mod - 0.2]]} y={70} size={100} hl={[1]} hlCol={COL.russia} out={T.lagta - 0.1} en="EVERYTHING TURNED ON SWEDEN" enAt={T.mod} />

      {/* a quick war? twenty-one years */}
      {barO > 0 && (
        <div style={{ position: 'absolute', left: 360, width: 1200, top: 800, height: 160, opacity: barO }}>
          <div style={{ position: 'absolute', left: -40, right: -40, top: -20, bottom: -10, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.6), transparent 70%)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 56, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.25)' }} />
          <div style={{ position: 'absolute', left: 0, width: 1200 * span, top: 46, height: 26, borderRadius: 13, background: long > 0.02 ? COL.russia : COL.gold, boxShadow: `0 0 18px ${long > 0.02 ? COL.russia : COL.gold}` }} />
          {[[0, '1700'], [1, '1721']].map(([p, l], i) => (
            <div key={i} style={{ position: 'absolute', left: 1200 * (p as number) - 60, width: 120, top: 84, textAlign: 'center', fontFamily: EN, fontWeight: 800, fontSize: 30, color: '#fff',
              opacity: i === 0 ? 1 : clamp01((long - 0.85) / 0.15), textShadow: '0 2px 8px #000' }}>{l}</div>
          ))}
          {quick > 0 && long < 0.5 && (
            <div style={{ position: 'absolute', left: 1200 / 21 + 20, top: 0, fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL.gold, textShadow: '0 2px 8px #000', opacity: quick * (1 - long * 2) }}>जल्दी ख़त्म?</div>
          )}
        </div>
      )}
      {t > T.ikkis - 0.2 && (
        <div style={{ position: 'absolute', right: 90, top: 230, textAlign: 'right', opacity: clamp01((t - T.ikkis + 0.2) / 0.25), transform: `scale(${back(clamp01((t - T.ikkis + 0.2) / 0.35))})`, transformOrigin: '100% 50%' }}>
          <span style={{ fontFamily: EN, fontWeight: 900, fontSize: 190, lineHeight: 1, color: '#fff', textShadow: '0 8px 30px rgba(0,0,0,0.8)' }}>{Math.round(yrs)}</span>
          <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 80, color: COL.russia, marginLeft: 18, textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>साल</span>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 18, letterSpacing: 5, color: 'rgba(255,255,255,0.85)' }}>THE GREAT NORTHERN WAR · 1700–1721</div>
        </div>
      )}
      <Words t={t} words={[['उसे', T.lagta - 0.22], ['लगता', T.lagta], ['है', T.lagta + 0.29], ['जल्दी', T.jaldi], ['ख़त्म', T.khatam]]} y={70} size={96} hl={[3, 4]} out={T.yuddh - 0.45} en="HE THOUGHT IT WOULD BE OVER SOON" enAt={T.khatam + 0.1} />
      <Words t={t} words={[['ये', T.yuddh - 0.2], ['युद्ध', T.yuddh], ['21', T.ikkis], ['साल', T.saal], ['चलेगा', T.chalega]]} y={70} size={104} hl={[2, 3]} hlCol={COL.russia} en="THIS WAR WOULD LAST 21 YEARS" enAt={T.chalega} />

      <YearTag v={year} o={win(t, S21_T0, T.lagta - 0.2, 0.01, 0.3)} />
      <PrevEnd src="russia/fx/s20_end.jpg" t={t} t0={S21_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders around 1700 simplified · flags drawn for illustration`} />
    </AbsoluteFill>
  );
};
