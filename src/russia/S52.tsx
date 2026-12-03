import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, drift, projLL } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT } from './S17';
import { Face } from './S25';
import { ShipIcon } from './S28';
import { NameBox } from './S32';

/** Scene 52 (17:40.65–17:59.51): "[Paris] mein sandhi hoti hai. Aur us sandhi ki ek shart Russia ke liye sabse kadwi thi:
 * Russia aur Turkey dono Black Sea mein navy nahi rakh sakte. Jis samundar ke liye Russia 80 saal se zyada lada tha, wo ek baar
 * phir band ho gaya. Ye rok 15 saal baad jaakar hati. Naye Emperor Alexander the Second..."
 * Paris: the treaty card, one clause turns red → the Black Sea: Russian and Ottoman warships fade off it → the wars Russia
 * fought for this sea light up along the coast, 1774 to 1829 → a lock snaps shut over the sea → a 1856–1871 bar, the lock opens
 * → Alexander II's medallion at St Petersburg. */
export const S52_T0 = 1060.65, S52_T1 = 1079.51;
export const S52_DUR = S52_T1 - S52_T0;
const T = {
  mein: 1060.65, sandhi: 1060.89, aur: 1061.64, us: 1062.09, shart: 1063.13, russia: 1063.44, kadwi: 1064.91, russia2: 1065.47,
  turkey: 1066.47, dono: 1066.89, black: 1067.55, navy: 1068.35, nahi: 1068.69, jis: 1069.44, samundar: 1070.0, russia3: 1070.76,
  assi: 1071.22, saal: 1071.62, lada: 1072.47, wo: 1072.89, phir: 1073.71, band: 1074.05, ye: 1074.96, rok: 1075.42, pandrah: 1075.67,
  saal2: 1076.15, hati: 1077.13, naye: 1077.38, emperor: 1078.0, alex: 1078.36, second: 1079.16,
};
const G = GEO as unknown as Record<string, Ring[]>;
export const A2 = { w: 480, l: -130, tp: 20 };          // IMG 61, face only
const PARIS: [number, number] = [2.35, 48.86], SPB: [number, number] = [30.32, 59.94];
const PAPER = '#efe6cf';
const RU_FLEET: [number, number][] = [[33.0, 44.2], [34.6, 43.9], [36.4, 44.1], [31.6, 45.3]];
const OT_FLEET: [number, number][] = [[30.4, 42.4], [32.6, 42.2], [35.2, 42.4], [38.6, 41.6]];
const WARS: [number, number, string, string][] = [
  [36.5, 45.3, '1774', 'KERCH · AZOV'], [34.1, 44.95, '1783', 'CRIMEA'], [31.5, 46.6, '1792', 'OCHAKOV'], [28.8, 46.9, '1812', 'BESSARABIA'], [37.3, 44.9, '1829', 'ANAPA'],
];

// prettier-ignore
const KEYS: CK[] = [
  K(1060.65, 22.0, 47.4, 5400, 28),   // where scene 51 ended
  K(1062.0, 2.6, 48.6, 900, 31),      // Paris
  K(1065.2, 2.5, 48.7, 820, 31),
  K(1066.6, 33.6, 44.2, 3300, 30),    // the Black Sea
  K(1069.4, 33.8, 44.0, 3100, 30),
  K(1070.6, 33.4, 45.4, 2500, 31),    // the wars along the coast
  K(1072.8, 33.6, 44.4, 2900, 30),
  K(1077.25, 33.8, 44.2, 3200, 30),
  K(1078.45, 30.8, 57.6, 3000, 29),
  K(1079.51, 30.8, 57.6, 2900, 29),   // St Petersburg
];

const Lock: React.FC<{ x: number; y: number; s: number; open: number; o: number }> = ({ x, y, s, open, o }) => (o <= 0 ? null : (
  <svg width={200 * s} height={240 * s} viewBox="0 0 200 240" style={{ position: 'absolute', left: x - 100 * s, top: y - 140 * s, opacity: o, filter: 'drop-shadow(0 14px 22px rgba(0,0,0,0.8))' }}>
    <path d={`M54 110 L54 70 A46 46 0 0 1 146 70 L146 ${110 - 46 * open}`} fill="none" stroke="#d9dde3" strokeWidth={22} strokeLinecap="round" transform={`translate(0 ${-34 * open})`} />
    <rect x={30} y={104} width={140} height={116} rx={18} fill={open > 0.5 ? '#2a7a4a' : COL.russia} stroke="#fff" strokeWidth={6} />
    <circle cx={100} cy={152} r={14} fill="#111" /><rect x={93} y={156} width={14} height={34} rx={5} fill="#111" />
  </svg>
));

export const S52: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S52_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);
  const NEVER = 99999;

  const fills: FillSpec[] = [
    { rings: GEO.era['1856'] ?? GEO.era['1815'], col: COL.russia, o: 0.12 + 0.4 * zf, line: 0.8 },
    { rings: G.ottoman1853, col: COL_OT, o: 0.08 + 0.42 * zf, line: 0.6 },
    { rings: G.france1853, col: '#7A4FE0', o: 0.5 * win(t, 0, T.russia2, 0.01, 0.6), line: 0.9 },
  ];
  const navyGone = clamp01((t - T.nahi + 0.05) / 0.6);
  const lockK = clamp01((t - T.band + 0.1) / 0.3), openK = clamp01((t - T.hati + 0.1) / 0.4);
  const bar = inOut(clamp01((t - T.pandrah + 0.1) / 1.2));
  const sea = projLL(c, 34.0, 43.4), spb = projLL(c, ...SPB);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Shade c={c} />

      {/* Paris: the treaty */}
      <Pin c={c} lon={PARIS[0]} lat={PARIS[1]} o={win(t, 0, T.russia2 - 0.2, 0.01, 0.4)} hi="पेरिस" en="PARIS" size={34} side="r" col={COL.gold} />
      {(() => { const o = win(t, T.sandhi - 0.15, T.russia2 - 0.1, 0.3, 0.4), k = clamp01((t - T.sandhi + 0.15) / 0.5), zoom = inOut(clamp01((t - T.shart + 0.2) / 0.6)); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 560, width: 820, transform: `translate(-50%, -50%) translateY(${(1 - back(k)) * 400}px) rotate(${-3 + 3 * zoom}deg) scale(${1 + 0.12 * zoom})`, opacity: o, background: PAPER, borderRadius: 6, padding: '26px 44px 30px', boxShadow: '0 24px 60px rgba(0,0,0,0.75)', color: '#1d1a14' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 58, textAlign: 'center', lineHeight: 1.1 }}>पेरिस की संधि</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 16, letterSpacing: 5, textAlign: 'center', marginBottom: 18 }}>TREATY OF PARIS · 30 MARCH 1856</div>
          {[0, 1, 2, 3, 4, 5].map((i) => i === 3 ? (
            <div key={i} style={{ margin: '10px -10px', padding: '8px 12px', borderRadius: 6, background: `rgba(200,30,50,${0.16 * zoom})`, border: `3px solid rgba(200,30,50,${zoom})`, fontFamily: HI, fontWeight: 800, fontSize: 32, color: zoom > 0.3 ? '#9a1020' : '#1d1a14aa', lineHeight: 1.25 }}>
              ब्लैक सी में न रशिया की नेवी, न टर्की की
              <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3 }}>THE BLACK SEA IS NEUTRAL: NO WARSHIPS, NO NAVAL ARSENALS</div>
            </div>
          ) : <div key={i} style={{ height: 9, margin: '12px 0', background: '#1d1a1433', width: `${70 + 28 * ((i * 37) % 10) / 10}%` }} />)}
          <div style={{ position: 'absolute', right: 14, bottom: 6, fontFamily: EN, fontSize: 11, letterSpacing: 2, color: '#1d1a1499' }}>ILLUSTRATIVE · NOT THE REAL PAGE</div>
        </div>) : null; })()}
      <Words t={t} words={[['पेरिस', T.mein - 0.43], ['में', T.mein], ['संधि', T.sandhi], ['होती', 1061.22], ['है', 1061.51]]} y={70} size={120} hl={[0, 2]} hlCol={COL.gold} out={T.us - 0.12} en="PEACE IS SIGNED IN PARIS" enAt={T.sandhi} />
      <Words t={t} words={[['और', T.aur], ['उस', T.us], ['संधि', 1062.25], ['की', 1062.55], ['एक', 1062.8], ['शर्त', T.shart]]} y={70} size={110} hl={[5]} hlCol={COL.russia} out={T.russia - 0.12} en="AND ONE OF ITS TERMS" enAt={T.shart} />
      <Words t={t} words={[['रशिया', T.russia], ['के', 1064.02], ['लिए', 1064.2], ['सबसे', 1064.35], ['कड़वी', T.kadwi], ['थी', 1065.25]]} y={70} size={120} hl={[4]} hlCol={COL.russia} out={T.russia2 - 0.12} en="WAS THE BITTEREST FOR RUSSIA" enAt={T.kadwi} />

      {/* no navy on the Black Sea */}
      <MapLabel c={c} lon={34.0} lat={43.4} hi="ब्लैक सी" en="BLACK SEA" size={44} col="#fff" o={win(t, T.black - 0.1, NEVER, 0.3, 0.1) * (1 - lockK * 0.6)} />
      {RU_FLEET.map(([lo, la], i) => { const p = projLL(c, lo, la); return <ShipIcon key={`r${i}`} x={p.x} y={p.y + 14 * navyGone} col={COL.russia} o={win(t, T.russia2 - 0.1 + 0.06 * i, NEVER, 0.3, 0.1) * (1 - navyGone)} s={1.4} />; })}
      {OT_FLEET.map(([lo, la], i) => { const p = projLL(c, lo, la); return <ShipIcon key={`o${i}`} x={p.x} y={p.y + 14 * navyGone} col={COL_OT} o={win(t, T.turkey - 0.1 + 0.06 * i, NEVER, 0.3, 0.1) * (1 - navyGone)} s={1.4} />; })}
      {[[30.2, 47.7, 'रशिया · RUSSIA', COL.russia], [35.4, 40.1, 'टर्की · TURKEY', COL_OT]].map(([lo, la, txt, col], i) => { const p = projLL(c, lo as number, la as number), o = win(t, T.nahi - 0.1, T.jis + 0.2, 0.3, 0.3); return o > 0 ? (
        <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, transform: 'translate(-50%, -50%)', opacity: o, padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(8,10,14,0.84)', border: `3px solid ${col}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 28, color: '#fff' }}>नेवी ✕</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: col as string }}>{(txt as string).split(' · ')[1]}: NO WARSHIPS</div>
        </div>) : null; })}
      <Words t={t} words={[['रशिया', T.russia2], ['और', 1066.27], ['टर्की', T.turkey], ['दोनों', T.dono]]} y={70} size={120} hl={[0, 2]} hlCol={COL.gold} out={T.black - 0.12} en="RUSSIA AND TURKEY BOTH" enAt={T.turkey} />
      <Words t={t} words={[['ब्लैक', T.black], ['सी', 1067.93], ['में', 1068.13], ['नेवी', T.navy], ['नहीं', T.nahi], ['रख', 1068.96], ['सकते', 1069.07]]} y={70} size={110} hl={[3, 4]} hlCol={COL.russia} out={T.jis - 0.12} en="CANNOT KEEP A NAVY ON THE BLACK SEA" enAt={T.navy} />

      {/* eighty years of wars for this sea */}
      {WARS.map(([lo, la, yr, en], i) => { const p = projLL(c, lo, la), at = T.samundar + 0.35 * i, k = clamp01((t - at) / 0.3), o = win(t, at, T.band + 0.2, 0.2, 0.4); return o > 0 ? (
        <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, opacity: o }}>
          <div style={{ position: 'absolute', left: -12, top: -12, width: 24, height: 24, borderRadius: 12, background: COL.gold, boxShadow: `0 0 ${20 * (1 - k) + 8}px ${COL.gold}` }} />
          <div style={{ position: 'absolute', left: -40, top: -40, width: 80, height: 80, borderRadius: 40, border: `3px solid ${COL.gold}`, opacity: 1 - k, transform: `scale(${0.3 + k})` }} />
          <div style={{ position: 'absolute', left: [18, -18, -18, -18, 18][i], top: [-58, -58, 16, -58, 16][i], transform: [0, 4].includes(i) ? undefined : 'translateX(-100%)', whiteSpace: 'nowrap', padding: '2px 10px', borderRadius: 6, background: 'rgba(8,10,14,0.8)' }}>
            <span style={{ fontFamily: NUM, fontSize: 34, color: COL.gold }}>{yr}</span>
            <span style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: '#fff', marginLeft: 8 }}>{en}</span>
          </div>
        </div>) : null; })}
      {(() => { const o = win(t, T.assi - 0.1, T.band + 0.2, 0.3, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', right: 80, top: 300, opacity: o, transform: `scale(${0.85 + 0.15 * back(clamp01((t - T.assi + 0.1) / 0.4))})`, padding: '10px 26px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.84)', border: `3px solid ${COL.gold}`, textAlign: 'right' }}>
          <div style={{ fontFamily: NUM, fontSize: 92, color: COL.gold, lineHeight: 1 }}>80+</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff' }}>साल की लड़ाइयाँ</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.gold }}>WARS WITH THE OTTOMANS, 1768–1856</div>
        </div>) : null; })()}
      <Words t={t} words={[['जिस', T.jis], ['समुंदर', T.samundar], ['के', 1070.42], ['लिए', 1070.56], ['रशिया', T.russia3], ['अस्सी', T.assi], ['साल', T.saal], ['से', 1072.04], ['ज़्यादा', 1072.2], ['लड़ा', T.lada], ['था', 1072.67]]} y={70} size={86} hl={[1, 5, 6]} hlCol={COL.gold} out={T.wo - 0.12} en="THE SEA RUSSIA HAD FOUGHT OVER FOR MORE THAN 80 YEARS" enAt={T.assi} />

      {/* shut again, then fifteen years */}
      <Lock x={sea.x} y={sea.y} s={1.0 + 0.2 * (1 - lockK)} open={(1 - lockK) * 0.0 + openK} o={clamp01((t - T.band + 0.25) / 0.2) * win(t, T.band - 0.3, T.naye + 0.2, 0.01, 0.4)} />
      {(() => { const o = win(t, T.wo, T.ye, 0.3, 0.3); const x = clamp01((t - T.band) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 120, top: 320, opacity: o, padding: '10px 24px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.84)', border: `3px solid ${x > 0.5 ? COL.russia : '#5bd18a'}` }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff' }}>ब्लैक सी <span style={{ color: x > 0.5 ? COL.russia : '#5bd18a' }}>{x > 0.5 ? '✗' : '✓'}</span></div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 4, color: x > 0.5 ? COL.russia : '#5bd18a' }}>{x > 0.5 ? 'SHUT AGAIN' : 'THE GOAL'}</div>
        </div>) : null; })()}
      {bar > 0 && t < T.naye + 0.4 && (
        <div style={{ position: 'absolute', left: 360, top: 860, width: 1200, opacity: win(t, T.pandrah - 0.1, T.naye + 0.2, 0.3, 0.3) }}>
          <div style={{ position: 'relative', height: 16, borderRadius: 8, background: 'rgba(255,255,255,0.15)' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${100 * bar}%`, borderRadius: 8, background: `linear-gradient(90deg, ${COL.russia}, ${COL.gold})` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontFamily: NUM, fontSize: 44, color: '#fff' }}>
            <span>1856</span><span style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL.gold }}>15 साल</span><span style={{ opacity: bar }}>1871</span>
          </div>
        </div>
      )}
      <Words t={t} words={[['वो', T.wo], ['एक', 1073.33], ['बार', 1073.51], ['फिर', T.phir], ['बंद', T.band], ['हो', 1074.6], ['गया', 1074.78]]} y={70} size={120} hl={[4]} hlCol={COL.russia} out={T.ye - 0.12} en="WAS SHUT ONCE AGAIN" enAt={T.band} />
      <Words t={t} words={[['ये', T.ye], ['रोक', T.rok], ['पंद्रह', T.pandrah], ['साल', T.saal2], ['बाद', 1076.44], ['जाकर', 1076.78], ['हटी', T.hati]]} y={70} size={110} hl={[2, 3, 6]} hlCol={COL.gold} out={T.naye - 0.12} en="THE BAN WAS LIFTED ONLY 15 YEARS LATER" enAt={T.saal2} />

      {/* Alexander II */}
      {(() => { const o = win(t, T.alex - 0.15, NEVER, 0.35, 0.1), k = clamp01((t - T.alex + 0.15) / 0.6), x = spb.x + 220, y = spb.y + 60; return o > 0 ? (
        <>
          <Face x={x} y={y} r={116} src={IMG('61')} w={A2.w} l={A2.l} tp={A2.tp} ring={COL.gold} o={o} k={k} />
          <NameBox x={x} y={y + 124} hi="अलेक्ज़ेंडर II" en="ALEXANDER II · EMPEROR FROM 1855" o={o * clamp01((t - T.alex) / 0.3)} />
        </>) : null; })()}
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.naye, NEVER, 0.3, 0.1)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG" size={26} side="l" />
      <Words t={t} words={[['नए', T.naye], ['एम्परर', T.emperor], ['अलेक्ज़ेंडर', T.alex], ['द', 1078.98], ['सेकंड', T.second]]} y={70} size={110} hl={[2, 4]} hlCol={COL.gold} en="THE NEW EMPEROR, ALEXANDER II" enAt={T.alex} />

      <YearTag v={1856} o={bar > 0 && t < T.naye + 0.3 ? 0 : 1} />
      <PrevEnd src="russia/fx/s51_end.jpg" t={t} t0={S52_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Alexander II: AI illustration`} />
    </AbsoluteFill>
  );
};
