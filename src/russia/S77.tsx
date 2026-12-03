import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, AiTag, CK, CREDIT_MAP, Clip, Credit, FillSpec, IMG, K, LineSpec, MapBoard, MapCard, PLATE, Pin, PrevEnd, RouteTok, Shade, Shot, Tok, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 77 (26:15.44–26:46.42): "Aur 12 March ko wo hota hai jo kisi raja ke liye sabse bura sapna hota hai. Rajdhani ke
 * sainik bheed par goli chalane ke bajaay bheed ke saath mil jaate hain. Duma ke sadasya apni ek committee banakar rajdhani
 * ki satta apne haath mein le lete hain. Tsar ki train rajdhani ki taraf nikalti hai, par aage ke stations vidrohiyon ke
 * qabze mein hain. Train ko modkar Pskov le jaana padta hai. Wahan Tsar ke apne generals use salaah dete hain: gaddi chhod
 * deejiye. Aur 15 March ko Nicholas the Second..."
 * 12 March card, the crown cracks → Petrograd: a line of soldiers faces the crowd, turns and joins it → dive into the march
 * (Veo) → the Duma's committee at the Tauride Palace takes the seal of power → out to the railways: the Tsar's train leaves
 * Mogilev, is stopped at Malaya Vishera by rebel-held stations, turns back and runs to Pskov → dive into the royal train at
 * night (Veo) → the carriage: the front commanders' telegrams, "abdicate" → 15 March card. */
export const S77_T0 = 1575.44, S77_T1 = 1606.42;
export const S77_DUR = S77_T1 - S77_T0;
const T = {
  aur: 1575.44, d12: 1575.78, march: 1576.15, raja: 1578.31, bura: 1579.64, sapna: 1580.02,
  rajdhani: 1581.14, sainik: 1581.9, bheed: 1582.26, goli: 1582.92, bajaay: 1583.72, bheed2: 1584.12, mil: 1585.1,
  duma: 1586.28, committee: 1587.72, rajdhani2: 1588.52, satta: 1589.4, haath: 1590.12,
  zaar: 1591.54, train: 1592.04, nikalti: 1593.32, par: 1594.18, stations: 1594.86, vidrohi: 1595.38, qabze: 1596.18,
  train2: 1597.12, modkar: 1597.6, pskov: 1598.08, wahan: 1599.74, generals: 1601.04, salaah: 1601.72, gaddi: 1602.86,
  chhod: 1603.28, aur2: 1604.42, d15: 1604.64, march2: 1605.04, nicholas: 1605.6,
};
const NEVER = 99999;
const CLIP0 = 1584.1, CLIP1 = 1586.65;   // the march (Veo)
const CLIP2 = 1598.35, CLIP3 = 1600.85;  // the royal train at night (Veo)
const SHOT0 = 1601.15, SHOT1 = 1604.35;  // inside the carriage
const ZNAM: [number, number] = [30.3615, 59.9316], TAURIDE: [number, number] = [30.3765, 59.9483], SEAL0: [number, number] = [30.33, 59.936];
const MOG: [number, number] = [30.33, 53.9], MV: [number, number] = [32.24, 58.85], PSKOV: [number, number] = [28.33, 57.82], PETRO: [number, number] = [30.33, 59.935];
// the train's real line: Mogilev, Orsha, Smolensk, Vyazma, Rzhev, Likhoslavl, Bologoye, Malaya Vishera
const OUT = curve([MOG, [30.40, 54.51], [32.05, 54.78], [34.30, 55.21], [34.33, 56.26], [35.45, 57.13], [34.05, 57.88], MV], 14);
// the line ahead, held by the rebels: Lyuban, Tosno, Petrograd
const AHEAD = curve([MV, [31.25, 59.35], [30.88, 59.54], PETRO], 12);
// turned back: Bologoye, Staraya Russa, Dno, Pskov
const BACK = curve([MV, [34.05, 57.88], [33.0, 57.98], [31.36, 57.99], [29.97, 57.83], PSKOV], 14);
const REBEL: [number, number][] = [[32.24, 58.85], [31.25, 59.35], [30.88, 59.54]];
const XAT: [number, number] = [31.8, 59.08];

// prettier-ignore
const KEYS: CK[] = [
  K(1575.44, 30.4, 58.4, 900, 30),     // where scene 76 ended
  K(1577.7, 30.35, 59.938, 30, 38),    // down into Petrograd
  K(1580.9, 30.352, 59.935, 22, 40),
  K(1583.9, 30.358, 59.932, 15, 44),   // the soldiers at Znamenskaya Square
  K(1586.6, 30.35, 59.943, 17, 38),    // the Tauride Palace
  K(1590.9, 30.352, 59.944, 15, 40),
  K(1592.5, 32.4, 56.1, 1350, 26),     // out to the railways: Mogilev up to Likhoslavl
  K(1594.9, 32.1, 57.9, 1300, 27),     // Malaya Vishera, the line ahead to Petrograd
  K(1597.1, 31.6, 58.1, 1350, 27),
  K(1598.3, 28.5, 57.82, 460, 34),     // into Pskov
  K(1601.2, 28.42, 57.82, 420, 34),
  K(1606.42, 28.40, 57.83, 380, 36),
];

const Flag: React.FC<{ x: number; y: number; o: number; k: number; t: number; i: number }> = ({ x, y, o, k, t, i }) => {
  if (o <= 0.01) return null;
  const s = back(k), wv = Math.sin(t * 7 + i) * 3;
  return (
    <svg width={80} height={90} style={{ position: 'absolute', left: x - 6, top: y - 84 * s, opacity: o, overflow: 'visible', transformOrigin: '6px 84px', transform: `scale(${s})` }}>
      <line x1={6} y1={0} x2={6} y2={84} stroke="#e9dfc8" strokeWidth={4} />
      <path d={`M8 2 Q 30 ${-4 + wv} 54 ${6 + wv * 0.5} L 54 40 Q 30 ${32 + wv} 8 36 Z`} fill={COL.russia} stroke="#fff" strokeWidth={1.5} />
    </svg>
  );
};

const DateCard: React.FC<{ t: number; o: number; at: number; day: string; mAt: number; yAt: number; old: string; x: number; y: number }> = ({ t, o, at, day, mAt, yAt, old, x, y }) => {
  if (o <= 0.01) return null;
  const k = clamp01((t - at + 0.15) / 0.4);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * back(k)})`, opacity: o, padding: '14px 40px 12px', borderRadius: 16, background: 'rgba(8,10,14,0.88)', border: `3px solid ${COL.russia}`, textAlign: 'center' }}>
      <div style={{ fontFamily: NUM, fontSize: 120, lineHeight: 1, color: '#fff', whiteSpace: 'nowrap' }}>{day} <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 96, color: COL.russia, opacity: clamp01((t - mAt + 0.1) / 0.25) }}>मार्च</span> <span style={{ opacity: clamp01((t - yAt + 0.1) / 0.25) }}>1917</span></div>
      <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', marginTop: 6 }}>{old}</div>
    </div>
  );
};

export const S77: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S77_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.15);
  const xq = projLL(c, ...XAT), zn = projLL(c, ...ZNAM), tau = projLL(c, ...TAURIDE), psk = projLL(c, ...PSKOV), mv = projLL(c, ...MV);
  const cityO = win(t, S77_T0 + 0.8, T.haath + 0.9, 0.5, 0.4);
  const railO = win(t, T.zaar + 0.4, NEVER, 0.5, 0.1);

  // the train: out to Malaya Vishera, a halt, back round to Pskov
  const fOut = inOut(clamp01((t - T.train) / (T.stations - 0.2 - T.train)));
  const fBack = inOut(clamp01((t - T.train2) / (T.pskov + 0.4 - T.train2)));
  const onBack = t > T.train2;

  const fills: FillSpec[] = [];
  const lines: LineSpec[] = [
    { ring: OUT, f: fOut, col: COL.gold, w: 5, head: !onBack, glow: true, o: railO * (onBack ? 0.45 : 1) },
    { ring: AHEAD, f: inOut(clamp01((t - T.par) / 0.8)), col: COL.russia, w: 4, dash: '8 8', o: railO * win(t, T.par - 0.1, NEVER, 0.3, 0.1) * 0.9 },
    { ring: BACK, f: fBack, col: COL.gold, w: 5, head: true, glow: true, o: railO * win(t, T.train2 - 0.1, NEVER, 0.2, 0.1) },
  ];

  // soldiers face the crowd, then turn and join it
  const turn = inOut(clamp01((t - T.bajaay + 0.2) / 0.6));
  const sqO = win(t, T.rajdhani - 0.2, CLIP0 + 0.4, 0.4, 0.3);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} night={0.25 * cityO} />
      <Shade c={c} />

      {/* 12 March; the crown cracks */}
      <DateCard t={t} o={win(t, T.d12 - 0.15, T.rajdhani - 0.1, 0.25, 0.35)} at={T.d12} day="12" mAt={T.march} yAt={T.march + 0.3} old="27 FEBRUARY IN RUSSIA'S OLD CALENDAR" x={560} y={600} />
      {(() => { const o = win(t, T.raja - 0.2, T.rajdhani - 0.1, 0.3, 0.35); if (o <= 0) return null; const k = clamp01((t - T.bura + 0.05) / 0.35);
        return (
          <div style={{ position: 'absolute', left: 1330, top: 640, opacity: o }}>
            <Tok src={IMG('96')} asp={ASP('96')} x={0} y={120} h={290} o={1} pop={clamp01((t - T.raja + 0.2) / 0.45)} glow={0.6 * (1 - k)} />
            <svg width={440} height={320} style={{ position: 'absolute', left: -220, top: -180, overflow: 'visible' }}>
              {[['M220 0 L205 60 L232 110 L210 170 L228 240', 0], ['M232 110 L280 130 L300 180', 0.25], ['M210 170 L160 200 L140 250', 0.4]].map(([d, dl], i) => {
                const kk = clamp01((t - T.bura - (dl as number) * 0.6) / 0.3);
                return <path key={i} d={d as string} stroke="#fff" strokeWidth={4} fill="none" strokeDasharray={400} strokeDashoffset={400 * (1 - kk)} style={{ filter: 'drop-shadow(0 0 4px rgba(0,0,0,0.9))' }} />; })}
            </svg>
            <div style={{ position: 'absolute', left: -220, top: -180, width: 440, height: 320, background: 'radial-gradient(closest-side, rgba(0,0,0,0.55), transparent)', opacity: k * 0.8 }} />
          </div>);
      })()}
      <Words t={t} words={[['और', T.aur], ['12', T.d12], ['मार्च', T.march], ['को', 1576.47], ['वो', 1576.73], ['होता', 1577.15], ['है', 1577.51]]} y={70} size={110} hl={[1, 2]} hlCol={COL.russia} out={1577.69 - 0.06} en="AND ON 12 MARCH, IT HAPPENS:" enAt={T.march} />
      <Words t={t} words={[['जो', 1577.69], ['किसी', 1578.05], ['राजा', T.raja], ['के', 1578.65], ['लिए', 1578.82], ['सबसे', 1579.04], ['बुरा', T.bura], ['सपना', T.sapna], ['होता', 1580.36], ['है', 1580.64]]} y={70} size={96} hl={[2, 6, 7]} hlCol={COL.russia} out={T.rajdhani - 0.06} en="EVERY KING'S WORST NIGHTMARE" enAt={T.bura} />

      {/* the soldiers and the crowd */}
      {sqO > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: sqO, overflow: 'visible' }}>
          {Array.from({ length: 70 }).map((_, i) => { const a = i * 2.39996, r = 14 * Math.sqrt(i + 1), w = Math.sin(t * 3 + i) * 1.5;
            return <circle key={`c${i}`} cx={zn.x - 230 + Math.cos(a) * r * 1.5 + w} cy={zn.y + Math.sin(a) * r * 0.8} r={6} fill={i % 8 === 0 ? COL.russia : '#f1e6cf'} opacity={0.92} />; })}
          {Array.from({ length: 16 }).map((_, i) => { const row = i % 2, j = Math.floor(i / 2);
            const x0 = zn.x + 40 + row * 26, y0 = zn.y - 110 + j * 30 + row * 14;
            const tx = zn.x - 150 + Math.cos(i * 2.1) * 70, ty = zn.y + Math.sin(i * 1.7) * 60;
            const x = x0 + (tx - x0) * clamp01(turn * 1.2 - (i % 4) * 0.05), y = y0 + (ty - y0) * clamp01(turn * 1.2 - (i % 4) * 0.05);
            return (
              <g key={`s${i}`} transform={`translate(${x}, ${y})`}>
                <rect x={-8} y={-8} width={16} height={16} rx={3} fill={turn > 0.4 ? COL.russia : '#6f7a5c'} stroke="#fff" strokeWidth={1.6} />
                <line x1={0} y1={0} x2={turn > 0.25 ? 0 : -26} y2={turn > 0.25 ? -24 : 0} stroke="#e9dfc8" strokeWidth={3} strokeLinecap="round" />
              </g>); })}
        </svg>
      )}
      {(() => { const o = win(t, T.sainik - 0.1, CLIP0 + 0.2, 0.3, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: zn.x + 120, top: zn.y - 150, opacity: o, padding: '8px 18px 6px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `2px solid ${turn > 0.4 ? COL.russia : 'rgba(255,255,255,0.4)'}` }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff' }}>{turn > 0.4 ? 'सैनिक भीड़ के साथ' : 'राजधानी के सैनिक'}</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: turn > 0.4 ? COL.russia : 'rgba(255,255,255,0.6)' }}>{turn > 0.4 ? 'THE GARRISON MUTINIES · VOLYNSKY REGIMENT FIRST' : 'THE PETROGRAD GARRISON'}</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.goli - 0.1, T.bajaay + 0.1, 0.15, 0.25); return o > 0 ? (
        <div style={{ position: 'absolute', left: zn.x - 110, top: zn.y - 160, transform: 'translate(-50%, 0)', opacity: o, fontFamily: HI, fontWeight: 800, fontSize: 64, color: COL.gold, textShadow: '0 4px 14px rgba(0,0,0,0.9)' }}>गोली?</div>) : null; })()}
      <Clip T0={S77_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V22.mp4" from={0.6} rate={1} enter="dive" exit="dive" ax={zn.x - 120} ay={zn.y} tilt={c.tilt} grade="contrast(1.06) saturate(0.85)" />
      <AiTag o={win(t, CLIP0 + 0.25, CLIP1 - 0.2, 0.2, 0.2)} text="VIDEO" />
      <Words t={t} words={[['राजधानी', T.rajdhani], ['के', 1581.76], ['सैनिक', T.sainik], ['भीड़', T.bheed], ['पर', 1582.8], ['गोली', T.goli], ['चलाने', 1583.28], ['के', 1583.62], ['बजाय', T.bajaay]]} y={70} size={96} hl={[2, 5]} hlCol={COL.gold} out={T.bheed2 - 0.06} en="INSTEAD OF FIRING ON THE CROWDS, THE CAPITAL'S SOLDIERS..." enAt={T.goli} />
      <Words t={t} words={[['भीड़', T.bheed2], ['के', 1584.72], ['साथ', 1584.84], ['मिल', T.mil], ['जाते', 1585.42], ['हैं', 1585.74]]} y={70} size={120} hl={[0, 3]} hlCol={COL.russia} out={T.duma - 0.06} en="...JOIN THEM" enAt={T.mil} />

      {/* the Duma's committee takes power */}
      <Pin c={c} lon={TAURIDE[0]} lat={TAURIDE[1]} o={win(t, T.duma + 0.3, T.haath + 0.9, 0.3, 0.4)} hi="तौरीदा महल" en="TAURIDE PALACE · THE DUMA" size={28} side="r" col={COL.gold} />
      {(() => { const o = win(t, T.committee - 0.15, T.haath + 0.9, 0.3, 0.4), k = clamp01((t - T.committee + 0.15) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1180, top: 330, width: 560, transform: `rotate(-1.5deg) translateY(${(1 - back(k)) * 60}px)`, opacity: o }}>
          <div style={{ padding: '18px 26px 20px', background: '#EDE3CC', borderRadius: 4, boxShadow: '0 18px 40px rgba(0,0,0,0.6)', color: '#2a2118', borderTop: `10px solid ${COL.gold}` }}>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(42,33,24,0.65)' }}>PETROGRAD · 12 MARCH 1917</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, lineHeight: 1.15, marginTop: 6 }}>दूमा की कमेटी</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 2, color: 'rgba(42,33,24,0.8)', marginTop: 4 }}>THE PROVISIONAL COMMITTEE OF THE STATE DUMA</div>
          </div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.satta - 0.15, T.haath + 0.9, 0.2, 0.4); if (o <= 0) return null;
        const s0 = projLL(c, ...SEAL0), k = inOut(clamp01((t - T.satta) / (T.haath + 0.2 - T.satta)));
        const x = s0.x + (tau.x - s0.x) * k, y = s0.y + (tau.y - 70 - s0.y) * k - Math.sin(k * Math.PI) * 90;
        return (
          <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * back(clamp01((t - T.satta + 0.15) / 0.35))})`, opacity: o, width: 150, height: 150, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #f6dc8a, #c9971f 70%, #8a6512)', border: '4px solid #fff', boxShadow: `0 0 ${20 + 30 * k}px rgba(255,210,63,0.7)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#2a2118', lineHeight: 1 }}>सत्ता</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: '#2a2118' }}>POWER</div>
          </div>);
      })()}
      <Words t={t} words={[['दूमा', T.duma], ['के', 1586.64], ['सदस्य', 1586.78], ['अपनी', 1587.26], ['एक', 1587.56], ['कमेटी', T.committee], ['बनाकर', 1588.06]]} y={70} size={104} hl={[0, 5]} hlCol={COL.gold} out={T.rajdhani2 - 0.06} en="THE DUMA'S MEMBERS FORM A COMMITTEE..." enAt={T.committee} />
      <Words t={t} words={[['राजधानी', T.rajdhani2], ['की', 1589.28], ['सत्ता', T.satta], ['अपने', 1589.74], ['हाथ', T.haath], ['में', 1590.44], ['ले', 1590.6], ['लेते', 1590.7], ['हैं', 1590.94]]} y={70} size={96} hl={[2, 4]} hlCol={COL.gold} out={T.zaar - 0.06} en="...AND TAKE POWER IN THE CAPITAL" enAt={T.satta} />

      {/* the Tsar's train */}
      <Pin c={c} lon={MOG[0]} lat={MOG[1]} o={railO * win(t, T.zaar + 0.4, T.train2, 0.3, 0.5)} hi="मोगिलेव" en="ARMY HQ" size={28} side="l" col={COL.gold} />
      <Pin c={c} lon={PETRO[0]} lat={PETRO[1]} o={railO * win(t, T.zaar + 0.6, CLIP2, 0.3, 0.3)} hi="पेत्रोग्राद" en="PETROGRAD" size={28} side="l" />
      <Pin c={c} lon={MV[0]} lat={MV[1]} o={railO * win(t, T.stations - 0.3, CLIP2, 0.3, 0.3)} hi="मलाया विशेरा" en="MALAYA VISHERA · THE TRAIN STOPS" size={26} side="r" />
      <Pin c={c} lon={PSKOV[0]} lat={PSKOV[1]} o={railO * win(t, T.modkar, NEVER, 0.3, 0.1)} hi="प्स्कोव" en="PSKOV · NORTHERN FRONT HQ" size={30} side="l" col={COL.gold} />
      <RouteTok c={c} ring={onBack ? BACK : OUT} f={onBack ? fBack : fOut} src={IMG('93')} asp={ASP('93')} h={44} o={railO * win(t, T.train - 0.2, CLIP2 + 0.2, 0.3, 0.2)} />
      {REBEL.map((p, i) => { const q = projLL(c, ...p), at = T.vidrohi - 0.1 + i * 0.18; return <Flag key={i} x={q.x + (i === 0 ? -66 : 0)} y={q.y} o={railO * win(t, at, CLIP2, 0.2, 0.3)} k={clamp01((t - at) / 0.35)} t={t} i={i} />; })}
      {(() => { const o = railO * win(t, T.qabze - 0.1, CLIP2, 0.2, 0.3), k = clamp01((t - T.qabze + 0.1) / 0.3); return o > 0 ? (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible' }}>
          <g transform={`translate(${xq.x}, ${xq.y}) scale(${0.6 + 0.4 * back(k)})`}>
            <path d="M-26 -26 L26 26 M26 -26 L-26 26" stroke={COL.russia} strokeWidth={11} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 4px rgba(0,0,0,0.9))' }} />
          </g>
        </svg>) : null; })()}
      {(() => { const o = railO * win(t, T.qabze - 0.1, T.pskov + 0.2, 0.25, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1330, top: 640, opacity: o, padding: '10px 22px 8px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.russia}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff' }}>आगे का रास्ता बंद</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: COL.russia }}>STATIONS AHEAD HELD BY THE REBELS</div>
        </div>) : null; })()}
      <Words t={t} words={[['ज़ार', T.zaar], ['की', 1591.88], ['ट्रेन', T.train], ['राजधानी', 1592.32], ['की', 1592.98], ['तरफ़', 1593.14], ['निकलती', T.nikalti], ['है', 1593.72]]} y={70} size={96} hl={[0, 2]} hlCol={COL.gold} out={T.par - 0.06} en="THE TSAR'S TRAIN SETS OFF FOR THE CAPITAL" enAt={T.train} />
      <Words t={t} words={[['पर', T.par], ['आगे', 1594.38], ['के', 1594.7], ['स्टेशन्स', T.stations], ['विद्रोहियों', T.vidrohi], ['के', 1596.1], ['क़ब्ज़े', T.qabze], ['में', 1596.52], ['हैं', 1596.72]]} y={70} size={96} hl={[3, 4, 6]} hlCol={COL.russia} out={T.train2 - 0.06} en="BUT THE STATIONS AHEAD ARE IN REBEL HANDS" enAt={T.vidrohi} />
      <Words t={t} words={[['ट्रेन', T.train2], ['को', 1597.46], ['मोड़कर', T.modkar], ['प्स्कोव', T.pskov], ['ले', 1598.48], ['जाना', 1598.62], ['पड़ता', 1598.86], ['है', 1599.2]]} y={70} size={104} hl={[2, 3]} hlCol={COL.gold} out={T.wahan - 0.06} en="THE TRAIN IS TURNED AROUND, TO PSKOV" enAt={T.pskov} />

      {/* Pskov: the royal train at night, then inside the carriage */}
      <Clip T0={S77_T0} t={t} t0={CLIP2} t1={CLIP3} src="russia/veo/V23.mp4" from={0.5} rate={1} enter="dive" exit="dive" ax={psk.x} ay={psk.y} tilt={c.tilt} grade="contrast(1.06) saturate(0.85)" />
      <AiTag o={win(t, CLIP2 + 0.25, CLIP3 - 0.2, 0.2, 0.2)} text="VIDEO" />
      <Shot t={t} t0={SHOT0} t1={SHOT1} enter="popup" exit="fold" ax={psk.x} ay={psk.y} tilt={c.tilt} push={0.06} truck={0.8} fx="none"
        grade="contrast(1.05) saturate(0.9)"
        layers={[
          { src: PLATE('84'), x: -60, y: 0, w: 2040, depth: 10 },
          { src: IMG('77'), x: 1180, y: 330, w: 820, depth: 60, filter: 'brightness(0.92)' },
        ]}
        title={{ hi: 'ज़ार की ट्रेन, प्स्कोव', en: "THE TSAR'S TRAIN · PSKOV, 14–15 MARCH 1917", x: 90, y: 780, at: T.generals - 0.2, size: 76 }} />
      <AiTag o={win(t, SHOT0 + 0.3, SHOT1 - 0.2, 0.2, 0.2)} text="IMAGE" />
      {(() => { const o = win(t, T.salaah - 0.15, SHOT1 - 0.1, 0.25, 0.3); if (o <= 0) return null;
        const TG = [['RUZSKY', 'NORTHERN FRONT'], ['ALEKSEYEV', 'CHIEF OF STAFF'], ['BRUSILOV', 'SOUTH-WESTERN FRONT'], ['EVERT', 'WESTERN FRONT']];
        return (
          <div style={{ position: 'absolute', left: 250, top: 250, width: 640, height: 400, opacity: o }}>
            {TG.map(([n, r], i) => { const at = T.salaah - 0.15 + i * 0.22, k = clamp01((t - at) / 0.4); if (k <= 0) return null; return (
              <div key={n} style={{ position: 'absolute', left: i * 26, top: i * 30, width: 560, transform: `rotate(${[-3, 2, -1, 3][i]}deg) translateY(${(1 - back(k)) * 80}px)`, opacity: clamp01(k * 2) }}>
                <div style={{ padding: '14px 22px 16px', background: '#EDE3CC', borderRadius: 4, boxShadow: '0 14px 30px rgba(0,0,0,0.6)', color: '#2a2118', borderTop: `8px solid ${COL.russia}` }}>
                  <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(42,33,24,0.65)' }}>TELEGRAM · GENERAL {n} · {r}</div>
                  <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, lineHeight: 1.2, marginTop: 6 }}>सलाह: <span style={{ color: COL.russia, opacity: clamp01((t - T.gaddi + 0.1) / 0.3) }}>गद्दी छोड़ दीजिए</span></div>
                  <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: COL.russia, marginTop: 4, opacity: clamp01((t - T.chhod) / 0.3) }}>ADVICE: ABDICATE</div>
                </div>
              </div>); })}
          </div>);
      })()}
      <Words t={t} words={[['वहाँ', T.wahan], ['ज़ार', 1600.12], ['के', 1600.52], ['अपने', 1600.68], ['जनरल्स', T.generals], ['उसे', 1601.5], ['सलाह', T.salaah], ['देते', 1602.06], ['हैं:', 1602.32]]} y={70} size={96} hl={[3, 4]} hlCol={COL.gold} out={T.gaddi - 0.06} en="THERE, THE TSAR'S OWN GENERALS ADVISE HIM:" enAt={T.generals} />
      <Words t={t} words={[['गद्दी', T.gaddi], ['छोड़', T.chhod], ['दीजिए', 1603.72]]} y={70} size={130} hl={[0, 1, 2]} hlCol={COL.russia} out={T.aur2 - 0.06} en="'GIVE UP THE THRONE'" enAt={T.chhod} />

      {/* 15 March */}
      <DateCard t={t} o={win(t, T.d15 - 0.15, NEVER, 0.25, 0.1)} at={T.d15} day="15" mAt={T.march2} yAt={T.march2 + 0.3} old="2 MARCH IN RUSSIA'S OLD CALENDAR" x={620} y={620} />
      <MapCard src={IMG('77')} asp={ASP('77')} t={t} t0={T.nicholas - 0.1} x={psk.x + 330} bottom={psk.y + 130} h={330} hi="निकोलस द्वितीय" en="NICHOLAS II · AT PSKOV" />
      <Words t={t} words={[['और', T.aur2], ['15', T.d15], ['मार्च', T.march2], ['को', 1605.36], ['निकोलस', T.nicholas], ['द', 1606.2], ['सेकंड', 1606.32]]} y={70} size={110} hl={[1, 2, 4]} hlCol={COL.gold} en="AND ON 15 MARCH, NICHOLAS II..." enAt={T.nicholas} />

      <YearTag v={1917} o={win(t, S77_T0 + 0.3, NEVER, 0.3, 0.1) * (1 - win(t, CLIP0, CLIP1, 0.3, 0.3)) * (1 - win(t, CLIP2, SHOT1, 0.3, 0.3))} />
      <PrevEnd src="russia/fx/s76_end.jpg" t={t} t0={S77_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · march, royal train: AI video · carriage, crown, train, Nicholas II: AI illustration · dates in the new calendar`} />
    </AbsoluteFill>
  );
};
