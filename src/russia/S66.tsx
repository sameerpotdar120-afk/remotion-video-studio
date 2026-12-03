import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 66 (22:24.55–22:43.69): "Aur usi January empire ke dil mein ek aur ghaav lagta hai. St Petersburg mein mazdooron
 * ka ek shaant juloos Zaar ke mahal ki taraf ja raha hai, haathon mein arziyaan hain, aur sainik un par goli chala dete
 * hain. Is din ko kehte hain Bloody Sunday. Aur iske baad poore desh mein kraanti bhadak uthti hai."
 * Out of Port Arthur, across the empire to its heart, St Petersburg (a red pulse, a wound) → down onto the city (the new
 * St Petersburg plate, Sentinel-2): dotted columns of workers walk in from the factory districts towards the Winter Palace
 * → the crowd with icons and petitions stands up out of Palace Square (pop-up), a petition card → the soldiers' firing
 * line rises, the volley → folds back down: the square turns red, "Bloody Sunday, 22 January 1905" → out to the whole
 * empire: fires catch in city after city, "the revolution of 1905". */
export const S66_T0 = 1344.55, S66_T1 = 1363.69;
export const S66_DUR = S66_T1 - S66_T0;
const T = {
  aur: 1344.55, usi: 1345.09, jan: 1345.38, empire: 1345.85, dil: 1346.78, ghaav: 1347.78, saint: 1348.42, spb: 1349.18,
  mazdoor: 1350.02, shaant: 1350.91, juloos: 1351.31, zaar: 1351.75, mahal: 1352.4, ja: 1353.02, haathon: 1353.51,
  arzi: 1354.49, aur2: 1355.15, sainik: 1355.71, unpar: 1356.15, goli: 1356.82, chala: 1357.16, is: 1358.05, din: 1358.35,
  kehte: 1358.65, bloody: 1359.24, sunday: 1359.73, aur3: 1360.18, iske: 1360.69, poore: 1361.27, desh: 1361.93,
  kranti: 1362.65, bhadak: 1363.05,
};
const NEVER = 99999;
const POP0 = 1353.3, POP1 = 1357.95, SWAP = 1355.45;
const SPB: [number, number] = [30.316, 59.939];
const PALACE: [number, number] = [30.3157, 59.9389];
// the columns walked in from the factory districts (routes simplified)
const COLUMNS: { pts: [number, number][]; hi: string; en: string; at: number }[] = [
  { pts: [[30.262, 59.876], [30.2747, 59.9007], [30.292, 59.921], [30.312, 59.935]], hi: 'नार्वा', en: 'NARVA · PUTILOV WORKS', at: 0 },
  { pts: [[30.252, 59.944], [30.282, 59.943], [30.309, 59.9405]], hi: 'वसिलयेव्स्की', en: 'VASILYEVSKY ISLAND', at: 0.3 },
  { pts: [[30.302, 59.968], [30.318, 59.958], [30.327, 59.948], [30.318, 59.9415]], hi: 'पीटर्सबर्ग साइड', en: 'PETERSBURG SIDE', at: 0.55 },
  { pts: [[30.362, 59.966], [30.35, 59.953], [30.333, 59.946], [30.319, 59.941]], hi: 'वीबोर्ग', en: 'VYBORG SIDE', at: 0.8 },
  { pts: [[30.412, 59.888], [30.388, 59.922], [30.352, 59.932], [30.319, 59.9375]], hi: 'नेव्स्की', en: 'NEVSKY · SCHLISSELBURG ROAD', at: 1.05 },
];
const ROUTES = COLUMNS.map((c) => curve(c.pts, 18));
// where the strikes and risings caught fire in 1905 (in the order they light up here)
const FIRES: [number, number][] = [
  [37.62, 55.75], [24.1, 56.95], [21.0, 52.23], [30.52, 50.45], [30.73, 46.48], [44.8, 41.7], [49.87, 40.41], [19.46, 51.76],
  [36.23, 50.0], [33.52, 44.6], [40.97, 57.0], [50.1, 53.2], [27.56, 53.9], [24.75, 59.44], [39.7, 47.23], [49.1, 55.8],
  [35.0, 48.46], [25.28, 54.69], [60.6, 56.84], [69.24, 41.3],
];

// prettier-ignore
const KEYS: CK[] = [
  K(1344.55, 121.245, 38.812, 11, 34),  // where scene 65 ended: Port Arthur
  K(1345.9, 80.0, 52.0, 9000, 14),      // out over the whole empire
  K(1347.3, 32.0, 58.5, 3200, 24),      // its heart, St Petersburg
  K(1348.4, 30.4, 59.92, 700, 32),
  K(1350.0, 30.33, 59.921, 27, 34),     // the city: the columns walk in
  K(1352.2, 30.325, 59.923, 22, 35),
  K(1353.3, 30.316, 59.938, 6, 40),     // the palace square
  K(1358.0, 30.316, 59.938, 6, 40),
  K(1359.6, 30.318, 59.937, 8, 38),     // the square turns red
  K(1361.4, 36.0, 54.5, 3000, 24),      // the whole empire catches fire
  K(1363.69, 40.0, 54.0, 3900, 22),
];

/** a fire that catches and keeps flickering */
const Flame: React.FC<{ x: number; y: number; k: number; t: number; i: number; s?: number }> = ({ x, y, k, t, i, s = 1 }) => {
  if (k <= 0) return null;
  const fl = 0.85 + 0.15 * Math.sin(t * 13 + i * 2.1) * Math.sin(t * 7.3 + i), grow = back(clamp01(k / 0.35));
  const r = 34 * s * grow * fl, ring = clamp01(k / 0.6);
  return (
    <>
      {ring < 1 && <div style={{ position: 'absolute', left: x - 90 * s * ring, top: y - 90 * s * ring, width: 180 * s * ring, height: 180 * s * ring, borderRadius: '50%', border: `3px solid rgba(255,170,70,${1 - ring})` }} />}
      <div style={{ position: 'absolute', left: x - r * 2, top: y - r * 2, width: r * 4, height: r * 4, borderRadius: '50%', mixBlendMode: 'screen',
        background: 'radial-gradient(circle, rgba(255,250,220,1) 0%, rgba(255,190,80,0.95) 16%, rgba(235,95,30,0.7) 36%, rgba(160,40,20,0.25) 62%, transparent 100%)' }} />
    </>
  );
};

/** muzzle flashes along the firing line (fractions of the cut-out's width and height) */
const MUZZLE: [number, number][] = [[0.147, 0.12], [0.253, 0.123], [0.361, 0.142], [0.47, 0.147], [0.572, 0.159], [0.665, 0.166], [0.757, 0.175], [0.849, 0.181]];

export const S66: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S66_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const spb = projLL(c, ...SPB), sq = projLL(c, ...PALACE);
  const blood = clamp01((t - POP1 + 0.1) / 0.8);

  const fills: FillSpec[] = [
    { rings: GEO.russia1905, col: COL.russia, o: 0.16 * win(t, 1345.2, T.saint + 0.2, 0.5, 0.6) * clamp01((c.mpp - 1500) / 2000) + 0.2 * win(t, T.aur3 + 0.3, NEVER, 0.6, 0.1) * (0.75 + 0.25 * Math.sin(t * 6)), line: c.mpp > 300 ? 1 : 0 },
  ];
  const lines: LineSpec[] = ROUTES.map((r, i) => ({
    ring: r, f: inOut(clamp01((t - T.mazdoor - COLUMNS[i].at * 0.6) / 2.6)), col: '#ffffff', w: 9, dash: '3 13', head: true,
    o: win(t, T.mazdoor - 0.1 + COLUMNS[i].at * 0.6, POP0 + 0.1, 0.25, 0.3),
  }));

  // inside the pop-up: the crowd with petitions, then the soldiers
  const sw = inOut(clamp01((t - SWAP) / 0.7));
  const volley = clamp01((t - T.goli + 0.05) / 0.5);
  const fl = { x: -260, y: 1100 - 520 * sw, w: 1700 };
  const flH = fl.w * (1660 / 3704);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the empire's heart takes another wound */}
      {(() => { const o = win(t, T.dil - 0.1, T.saint + 0.3, 0.2, 0.4); if (o <= 0) return null; const k = ((t - T.dil) % 0.9) / 0.9;
        return <div style={{ position: 'absolute', left: spb.x - 60 - 120 * k, top: spb.y - 60 - 120 * k, width: 120 + 240 * k, height: 120 + 240 * k, borderRadius: '50%', border: `5px solid ${COL.russia}`, opacity: o * (1 - k) }} />; })()}
      {(() => { const k = clamp01((t - T.ghaav + 0.05) / 0.35), o = win(t, T.ghaav - 0.05, T.saint + 0.5, 0.1, 0.4); if (o <= 0) return null;
        return (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
            {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9 + 0.3, L = (60 + 50 * ((i * 37) % 5) / 4) * back(k);
              const mxp = spb.x + Math.cos(a + 0.25) * L * 0.5, myp = spb.y + Math.sin(a + 0.25) * L * 0.5;
              return <polyline key={i} points={`${spb.x},${spb.y} ${mxp},${myp} ${spb.x + Math.cos(a) * L},${spb.y + Math.sin(a) * L}`} fill="none" stroke={COL.russia} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />; })}
            <circle cx={spb.x} cy={spb.y} r={16 * back(k)} fill={COL.russia} stroke="#fff" strokeWidth={3} />
          </svg>
        ); })()}
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, T.empire + 0.4, T.mazdoor - 0.2, 0.3, 0.3)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG · THE CAPITAL" size={c.mpp > 1500 ? 36 : 46} side="r" col={COL.gold} />
      <Words t={t} words={[['और', T.aur], ['उसी', T.usi], ['जनवरी', T.jan]]} y={70} size={120} hl={[2]} hlCol={COL.russia} out={T.empire - 0.06} en="THAT SAME JANUARY..." enAt={T.jan} />
      <Words t={t} words={[['एम्पायर', T.empire], ['के', 1346.64], ['दिल', T.dil], ['में', 1346.96], ['एक', 1347.29], ['और', 1347.53], ['घाव', T.ghaav], ['लगता', 1348.02], ['है', 1348.33]]} y={70} size={100} hl={[2, 6]} hlCol={COL.russia} out={T.saint - 0.06} en="...THE EMPIRE IS WOUNDED AT ITS HEART" enAt={T.ghaav} />

      {/* the columns walk in towards the palace */}
      {COLUMNS.map((col, i) => { const p = projLL(c, ...col.pts[0]), at = T.mazdoor + col.at * 0.6, o = win(t, at, T.zaar, 0.25, 0.3), k = clamp01((t - at) / 0.3);
        return o > 0 ? (
          <div key={col.en} style={{ position: 'absolute', left: p.x, top: p.y + (i === 2 || i === 3 ? 84 : -34), transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '3px 12px 2px', borderRadius: 9, background: 'rgba(8,10,14,0.84)', border: '2px solid rgba(255,255,255,0.3)', whiteSpace: 'nowrap', textAlign: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 26, color: '#fff', lineHeight: 1.15 }}>{col.hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 10, letterSpacing: 2, color: 'rgba(255,255,255,0.65)' }}>{col.en}</div>
          </div>) : null; })}
      <Pin c={c} lon={PALACE[0]} lat={PALACE[1]} o={win(t, T.zaar - 0.1, POP0 + 0.1, 0.3, 0.2)} hi="ज़ार का महल" en="WINTER PALACE" size={40} side="r" col={COL.gold} />
      <Words t={t} words={[['सेंट', T.saint], ['पीटर्सबर्ग', T.spb], ['में', 1349.75], ['मज़दूरों', T.mazdoor], ['का', 1350.58], ['एक', 1350.69], ['शांत', T.shaant], ['जुलूस', T.juloos]]} y={70} size={100} hl={[0, 1, 6, 7]} out={T.zaar - 0.06} en="IN ST PETERSBURG, A PEACEFUL MARCH OF WORKERS..." enAt={T.shaant} />
      <Words t={t} words={[['ज़ार', T.zaar], ['के', 1352.24], ['महल', T.mahal], ['की', 1352.69], ['तरफ़', 1352.85], ['जा', T.ja], ['रहा', 1353.17], ['है', 1353.33]]} y={70} size={110} hl={[0, 2]} hlCol={COL.gold} out={POP0 + 0.1} en="...HEADS FOR THE TSAR'S PALACE" enAt={T.mahal} />

      {/* the square stands up: petitions, then the volley */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={sq.x} ay={sq.y} tilt={c.tilt} push={0.05} truck={0.6} fx="snow" fxAmt={0.8}
        grade="contrast(1.06) saturate(0.82) brightness(0.96)"
        layers={[
          { src: PLATE('71'), x: -100, y: -60, w: 2120, depth: 30, blur: 2 * sw },
          { src: PLATE('73'), x: -100, y: -60, w: 2120, depth: 60, o: 1 - sw },
          { src: IMG('72'), x: fl.x, y: fl.y, w: fl.w, depth: 140, o: sw },
        ]}>
        {/* the petition */}
        {(() => { const o = win(t, T.arzi - 0.15, SWAP + 0.2, 0.25, 0.3), k = clamp01((t - T.arzi + 0.15) / 0.4); return o > 0 ? (
          <div style={{ position: 'absolute', left: 1330, top: 150, width: 440, transform: `rotate(-4deg) translateY(${(1 - back(k)) * 60}px)`, opacity: o, padding: '22px 30px 26px', background: '#F3EBD8', borderRadius: 6, boxShadow: '0 18px 40px rgba(0,0,0,0.55)', color: '#2a2118' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 64, lineHeight: 1 }}>अर्ज़ी</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: COL.russia, marginTop: 4 }}>PETITION TO THE TSAR · 1905</div>
            {['8 घंटे का काम', 'सही मज़दूरी', 'जनता की सभा'].map((l, i) => (
              <div key={l} style={{ fontFamily: HI, fontWeight: 700, fontSize: 30, marginTop: 10, opacity: clamp01((t - T.arzi - 0.2 - i * 0.15) / 0.25) }}>— {l}</div>))}
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 2, color: 'rgba(42,33,24,0.6)', marginTop: 10 }}>8-HOUR DAY · FAIR WAGES · AN ELECTED ASSEMBLY</div>
          </div>) : null; })()}
        {/* the volley */}
        {volley > 0 && volley < 1 && MUZZLE.map(([mx, my], i) => { const x = fl.x + fl.w * mx + 30, y = fl.y + flH * my, r = 40 + 110 * Math.sqrt(volley), o = 1 - volley;
          return <div key={i} style={{ position: 'absolute', left: x - r, top: y - r * 0.6, width: 2 * r, height: 1.2 * r, borderRadius: '50%', opacity: o, mixBlendMode: 'screen', background: 'radial-gradient(ellipse, rgba(255,255,235,1) 0%, rgba(255,200,90,0.9) 28%, rgba(230,110,40,0.45) 55%, transparent 100%)' }} />; })}
        {volley > 0 && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: 0.35 * Math.max(0, 1 - volley * 3) }} />}
        {volley > 0 && MUZZLE.map(([mx, my], i) => { const x = fl.x + fl.w * mx + 60 + 160 * volley, y = fl.y + flH * my - 30 * volley, r = 30 + 120 * volley;
          return <div key={`s${i}`} style={{ position: 'absolute', left: x - r, top: y - r * 0.6, width: 2 * r, height: 1.2 * r, borderRadius: '50%', opacity: 0.55 * clamp01(volley * 3) * (1 - clamp01((t - T.goli - 0.6) / 0.6)), background: 'radial-gradient(ellipse, rgba(225,225,220,0.8) 0%, rgba(200,200,195,0.35) 50%, transparent 100%)', filter: 'blur(6px)' }} />; })}
      </Shot>
      <AiTag o={win(t, POP0 + 0.3, POP1 - 0.1, 0.3, 0.3)} text="IMAGE" />
      <Words t={t} words={[['हाथों', T.haathon], ['में', 1354.24], ['अर्ज़ियाँ', T.arzi], ['हैं', 1354.93]]} y={850} size={96} hl={[2]} hlCol={COL.gold} out={T.aur2 - 0.04} en="PETITIONS IN THEIR HANDS" enAt={T.arzi} />
      <Words t={t} words={[['और', T.aur2], ['सैनिक', T.sainik], ['उन पर', T.unpar], ['गोली', T.goli], ['चला', T.chala], ['देते', 1357.36], ['हैं', 1357.65]]} y={850} size={96} hl={[1, 3]} hlCol={COL.russia} out={POP1 - 0.05} en="AND THE SOLDIERS OPEN FIRE ON THEM" enAt={T.goli} />

      {/* Bloody Sunday */}
      {blood > 0 && (() => { const r = 50 + 110 * inOut(blood); return (
        <div style={{ position: 'absolute', left: sq.x - r, top: sq.y - r * 0.8, width: 2 * r, height: 1.6 * r, borderRadius: '50%', opacity: 0.6 * win(t, POP1 - 0.1, T.aur3 + 0.6, 0.3, 0.5), mixBlendMode: 'hard-light',
          background: `radial-gradient(ellipse, ${COL.russia} 0%, rgba(215,38,61,0.85) 45%, rgba(215,38,61,0.35) 75%, transparent 100%)` }} />); })()}
      {(() => { const o = win(t, T.bloody - 0.1, T.aur3 + 0.4, 0.15, 0.4), k = clamp01((t - T.bloody + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 560, transform: `translate(-50%, -50%) rotate(-5deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '6px 34px 4px', border: `7px solid ${COL.russia}`, borderRadius: 12, background: 'rgba(8,10,14,0.72)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 104, lineHeight: 1.08, color: '#fff' }}>ब्लडी <span style={{ color: COL.russia }}>संडे</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 20, letterSpacing: 5, color: COL.russia }}>BLOODY SUNDAY · 22 JANUARY 1905</div>
        </div>) : null; })()}
      <Words t={t} words={[['इस', T.is], ['दिन', T.din], ['को', 1358.51], ['कहते', T.kehte], ['हैं', 1358.96], ['ब्लडी', T.bloody], ['संडे', T.sunday]]} y={70} size={110} hl={[5, 6]} hlCol={COL.russia} out={T.aur3 - 0.06} en="THIS DAY IS CALLED BLOODY SUNDAY" enAt={T.bloody} />

      {/* the whole country catches fire */}
      {FIRES.map((p, i) => { const q = projLL(c, ...p), at = T.poore - 0.3 + i * 0.12; return <Flame key={i} x={q.x} y={q.y} k={(t - at) / 0.8} t={t} i={i} s={i < 6 ? 1 : 0.75} />; })}
      {(() => { const o = win(t, T.kranti - 0.1, NEVER, 0.15, 0.1), k = clamp01((t - T.kranti + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1440, top: 760, transform: `translate(-50%, -50%) rotate(-4deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 24px 2px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(8,10,14,0.7)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: '#fff' }}>1905 की क्रांति</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.russia }}>THE REVOLUTION OF 1905</div>
        </div>) : null; })()}
      <Words t={t} words={[['और', T.aur3], ['इसके', T.iske], ['बाद', 1360.93], ['पूरे', T.poore], ['देश', T.desh], ['में', 1362.33], ['क्रांति', T.kranti], ['भड़क', T.bhadak], ['उठती', 1363.25], ['है', 1363.56]]} y={70} size={100} hl={[3, 4, 6, 7]} hlCol={COL.russia} en="AND AFTER THIS, REVOLUTION FLARES ACROSS THE COUNTRY" enAt={T.kranti} />

      <YearTag v={1905} o={win(t, T.aur, NEVER, 0.01, 0.1) * (1 - win(t, POP0 + 0.1, POP1 - 0.1, 0.2, 0.2))} />
      <PrevEnd src="russia/fx/s65_end.jpg" t={t} t0={S66_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1905); India's boundary as per the Government of India · march routes simplified; fires: cities with strikes and risings in 1905 · square, crowd, soldiers: AI illustration`} />
    </AbsoluteFill>
  );
};
