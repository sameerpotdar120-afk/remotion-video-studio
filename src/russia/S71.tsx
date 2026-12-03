import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { ASP, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapCard, Pin, PrevEnd, Shade, Words, YearTag, camKeys, yearAt, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 71 (24:09.42–24:23.80): "[1915] mein Britain aur France chupke se Russia se sabse bada inaam dene ka vaada karte
 * hain: Constantinople aur Straits. Peter ne Azov ke liye jo ladaai shuru ki thi, uske 200 saal baad manzil itni paas kabhi
 * nahin lagi thi."
 * Over the Straits: a sealed secret letter from London and Paris lies on the board ("secret", March 1915) → the prize:
 * Constantinople and both straits fill gold, "promised to Russia" → out to the Black Sea: Peter rises out of Azov (1695),
 * a gold road runs from Azov to Constantinople while the years count 1695 → 1915 → back in on Constantinople, a target
 * ring closes: the goal had never looked this close. */
export const S71_T0 = 1449.42, S71_T1 = 1463.8;
export const S71_DUR = S71_T1 - S71_T0;
const T = {
  mein: 1449.42, britain: 1450.02, france: 1450.49, chupke: 1450.93, russia: 1451.65, sabse: 1452.31, inaam: 1453.18,
  vaada: 1453.95, const: 1454.71, straits: 1456.36, peter: 1457.0, azov: 1457.8, ladaai: 1458.64, uske: 1459.64,
  y200: 1460.16, baad: 1460.95, manzil: 1461.31, paas: 1462.47, kabhi: 1462.84, nahin: 1463.24,
};
const NEVER = 99999;
const CONST: [number, number] = [28.98, 41.01], AZOV: [number, number] = [39.42, 47.1];
const ROAD = curve([[39.42, 47.1], [37.0, 45.6], [33.5, 44.0], [31.0, 42.8], [29.1, 41.25]], 24);

// prettier-ignore
const KEYS: CK[] = [
  K(1449.42, 24.5, 41.6, 1600, 30),    // where scene 70 ended
  K(1451.9, 27.6, 41.2, 900, 33),
  K(1454.6, 28.4, 40.85, 430, 36),     // Constantinople and the Straits
  K(1456.9, 28.5, 40.9, 450, 36),
  K(1458.3, 34.6, 45.3, 1800, 28),     // Azov to Constantinople
  K(1461.0, 34.0, 44.9, 1850, 28),
  K(1463.8, 29.0, 41.1, 300, 39),      // the goal, close
];

export const S71: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S71_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.25);
  const cst = projLL(c, ...CONST), azov = projLL(c, ...AZOV);
  const years = 1695 + Math.round(220 * inOut(clamp01((t - T.uske) / 1.4)));

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.3, line: c.mpp > 1000 ? 1.2 : 0 },
    { rings: GEO.ottoman1914, col: '#8C939D', o: c.mpp > 1500 ? 0.35 : 0.15, line: c.mpp > 1000 ? 1 : 0 },
    { rings: GEO.straitszone, col: COL.gold, o: 0.55 * win(t, T.const - 0.1, NEVER, 0.2, 0.1), line: 1.6, wipe: { lon: 28.98, lat: 41.01, g: clamp01((t - T.const + 0.1) / 1.2), R: 2.6e5 } },
  ];
  const lines: LineSpec[] = [
    { ring: ROAD, f: inOut(clamp01((t - T.ladaai + 0.2) / 1.8)), col: COL.gold, w: 6, dash: '12 8', head: true, glow: true, o: win(t, T.ladaai - 0.2, NEVER, 0.2, 0.1) },
  ];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the secret letter */}
      {(() => { const o = win(t, T.chupke - 0.3, T.const + 0.2, 0.3, 0.4), k = clamp01((t - T.chupke + 0.3) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1380, top: 300, width: 470, transform: `rotate(4deg) translateY(${(1 - back(k)) * 80}px)`, opacity: o }}>
          <div style={{ position: 'relative', padding: '26px 30px 30px', background: '#EDE3CC', borderRadius: 6, boxShadow: '0 18px 40px rgba(0,0,0,0.6)', color: '#2a2118' }}>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: 'rgba(42,33,24,0.65)' }}>LONDON · PARIS → PETROGRAD</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, lineHeight: 1.1, marginTop: 6 }}>गुप्त समझौता</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 3, color: COL.russia }}>THE CONSTANTINOPLE AGREEMENT · MARCH 1915</div>
            <div style={{ marginTop: 14, opacity: clamp01((t - T.inaam + 0.1) / 0.3) }}>
              <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#8a6a14' }}>इनाम: कॉन्स्टेंटिनोपल + स्ट्रेट्स</span>
            </div>
            <div style={{ position: 'absolute', right: 22, bottom: -26, width: 74, height: 74, borderRadius: '50%', background: 'radial-gradient(circle at 40% 35%, #c8343f, #7d1219)', border: '3px solid #5c0d12', boxShadow: '0 4px 10px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HI, fontWeight: 800, fontSize: 22, color: '#f6d7d7' }}>गुप्त</div>
          </div>
        </div>) : null; })()}
      <Words t={t} words={[['1915', T.mein - 1.07], ['में', T.mein], ['ब्रिटेन', T.britain], ['और', 1450.27], ['फ़्रांस', T.france], ['चुपके', T.chupke], ['से', 1451.44]]} y={70} size={110} hl={[0, 5]} hlCol={COL.gold} out={T.russia - 0.06} en="IN 1915, BRITAIN AND FRANCE QUIETLY..." enAt={T.chupke} />
      <Words t={t} words={[['रशिया', T.russia], ['से', 1452.09], ['सबसे', T.sabse], ['बड़ा', 1452.84], ['इनाम', T.inaam], ['देने', 1453.53], ['का', 1453.8], ['वादा', T.vaada], ['करते', 1454.31], ['हैं', 1454.6]]} y={70} size={100} hl={[2, 3, 4, 7]} hlCol={COL.gold} out={T.const - 0.06} en="...PROMISE RUSSIA THE BIGGEST PRIZE OF ALL" enAt={T.inaam} />

      {/* the prize */}
      <Pin c={c} lon={CONST[0]} lat={CONST[1]} o={win(t, T.const - 0.1, NEVER, 0.3, 0.1)} hi="कॉन्स्टेंटिनोपल" en="CONSTANTINOPLE (ISTANBUL)" size={c.mpp > 1000 ? 30 : 40} side="r" col={COL.gold} />
      {(() => { const o = win(t, T.straits - 0.05, T.peter + 0.5, 0.15, 0.4), k = clamp01((t - T.straits + 0.05) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1380, top: 800, transform: `translate(-50%, -50%) rotate(-5deg) scale(${1.5 - 0.5 * back(k)})`, opacity: o, padding: '4px 24px 2px', border: `6px solid ${COL.gold}`, borderRadius: 10, background: 'rgba(8,10,14,0.7)', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 54, lineHeight: 1.1, color: '#fff' }}>रशिया को <span style={{ color: COL.gold }}>वादा</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.gold }}>PROMISED TO RUSSIA</div>
        </div>) : null; })()}
      <Words t={t} words={[['कॉन्स्टेंटिनोपल', T.const], ['और', 1455.93], ['स्ट्रेट्स', T.straits]]} y={70} size={130} hl={[0, 2]} hlCol={COL.gold} out={T.peter - 0.06} en="CONSTANTINOPLE AND THE STRAITS" enAt={T.straits} />

      {/* Peter's war for Azov, 200 years on */}
      <MapCard src={IMG('19')} asp={ASP('19')} t={t} t0={T.peter - 0.15} t1={T.manzil + 0.2} x={azov.x + 200} bottom={azov.y + 190} h={300} hi="पीटर" en="PETER I · AZOV, 1695" />
      <Pin c={c} lon={AZOV[0]} lat={AZOV[1]} o={win(t, T.azov - 0.1, T.manzil + 0.4, 0.3, 0.3)} hi="अज़ोव" en="AZOV · 1695" size={30} side="l" col={COL.gold} />
      {(() => { const o = win(t, T.uske - 0.1, T.manzil + 0.6, 0.25, 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1560, top: 840, transform: 'translate(-50%, -50%)', opacity: o, padding: '10px 26px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.88)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 72, color: COL.gold, lineHeight: 1.05 }}>{years}</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 28, color: '#fff' }}>{years >= 1915 ? '200+ साल बाद' : 'अज़ोव से…'}</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.6)' }}>1695 → 1915</div>
        </div>) : null; })()}
      <Words t={t} words={[['पीटर', T.peter], ['ने', 1457.62], ['अज़ोव', T.azov], ['के', 1458.22], ['लिए', 1458.4], ['जो', 1458.51], ['लड़ाई', T.ladaai], ['शुरू', 1458.89], ['की', 1459.16], ['थी', 1459.38]]} y={70} size={100} hl={[0, 2, 6]} hlCol={COL.gold} out={T.uske - 0.06} en="THE FIGHT PETER BEGAN FOR AZOV..." enAt={T.azov} />
      <Words t={t} words={[['उसके', T.uske], ['200', T.y200], ['साल', 1460.55], ['बाद', T.baad]]} y={70} size={130} hl={[1, 2]} hlCol={COL.gold} out={T.manzil - 0.06} en="...200 YEARS LATER" enAt={T.y200} />

      {/* the goal, close */}
      {(() => { const o = win(t, T.manzil - 0.1, NEVER, 0.3, 0.1), k = inOut(clamp01((t - T.manzil) / 2.0)), r = 420 - 300 * k; return o > 0 ? (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, overflow: 'visible' }}>
          <circle cx={cst.x} cy={cst.y} r={r} fill="none" stroke={COL.gold} strokeWidth={4} strokeDasharray="16 10" />
          <circle cx={cst.x} cy={cst.y} r={r * 0.62} fill="none" stroke={COL.gold} strokeWidth={2} opacity={0.6} />
          {[0, 90, 180, 270].map((a) => { const ax = Math.cos((a * Math.PI) / 180), ay = Math.sin((a * Math.PI) / 180);
            return <line key={a} x1={cst.x + ax * (r + 10)} y1={cst.y + ay * (r + 10)} x2={cst.x + ax * (r + 40)} y2={cst.y + ay * (r + 40)} stroke={COL.gold} strokeWidth={5} strokeLinecap="round" />; })}
        </svg>) : null; })()}
      <Words t={t} words={[['मंज़िल', T.manzil], ['इतनी', 1462.05], ['पास', T.paas], ['कभी', T.kabhi], ['नहीं', T.nahin], ['लगी', 1463.4], ['थी', 1463.62]]} y={70} size={110} hl={[0, 2]} hlCol={COL.gold} en="THE GOAL HAD NEVER LOOKED SO CLOSE" enAt={T.paas} />

      <YearTag v={yearAt([[S71_T0, 1915], [T.peter - 0.1, 1695], [T.manzil + 0.2, 1915]], t)} o={win(t, S71_T0, NEVER, 0.01, 0.1) * (1 - win(t, T.uske - 0.1, T.manzil + 0.6, 0.25, 0.4))} />
      <PrevEnd src="russia/fx/s70_end.jpg" t={t} t0={S71_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (1914); India's boundary as per the Government of India · Peter I: AI illustration`} />
    </AbsoluteFill>
  );
};
