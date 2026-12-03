import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, MapBoard, PrevEnd, Shade, Words, camKeys, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 82 (27:51.20–28:06.29): "Aur sirf 8 din mein gira kyun? Pehli wajah hai: Russia baar-baar Europe se peeche chhoota:
 * Narva mein, Crimea mein, Tsushima mein, aur 1915 mein golon ki kami mein. Aur har baar bade sudhaar haar ke baad aaye,
 * pehle nahin."
 * Question 3 on its card → "reason 1: fell behind" → the four defeats light up across Eurasia with their years (Narva,
 * Crimea, Tsushima, the shell shortage of 1915) and drop onto a timeline → each big reform lands just after its defeat
 * (Peter's reforms, 1861, the 1905 Duma) → "not before". */
export const S82_T0 = 1671.2, S82_T1 = 1686.29;
export const S82_DUR = S82_T1 - S82_T0;
const T = {
  aur: 1671.2, sirf: 1671.78, d8: 1672.07, gira: 1672.84, kyun: 1673.16, pehli: 1673.64, wajah: 1674.0, russia: 1674.4,
  baar: 1675.05, europe: 1675.89, peeche: 1676.4, chhoota: 1676.76, narva: 1677.09, crimea: 1678.24, tsushima: 1679.09,
  y1915: 1680.44, gole: 1681.55, kami: 1682.11, har: 1683.04, bade: 1683.62, sudhaar: 1684.09, haar: 1684.49, baad: 1685.02,
  pehle: 1685.36, nahin: 1686.02,
};
const NEVER = 99999;
const D = [
  { ll: [28.19, 59.38] as [number, number], at: T.narva, hi: 'नार्वा', en: 'NARVA', yr: 1700, ref: 'पीटर के सुधार', refEn: "PETER'S REFORMS", ry: 1708 },
  { ll: [33.52, 44.6] as [number, number], at: T.crimea, hi: 'क्रीमिया', en: 'CRIMEAN WAR', yr: 1855, ref: '1861 के सुधार', refEn: 'SERFS FREED, 1861', ry: 1861 },
  { ll: [129.5, 34.5] as [number, number], at: T.tsushima, hi: 'सुशिमा', en: 'TSUSHIMA', yr: 1905, ref: 'दूमा', refEn: 'A PARLIAMENT, 1906', ry: 1906 },
  { ll: [21.0, 52.23] as [number, number], at: T.gole, hi: 'गोलों की कमी', en: 'SHELL SHORTAGE', yr: 1915, ref: '', refEn: '', ry: 0 },
];
const X0 = 260, X1 = 1660, Y0 = 1690, Y1 = 1920;
const xOf = (y: number) => X0 + (X1 - X0) * (y - Y0) / (Y1 - Y0);

// prettier-ignore
const KEYS: CK[] = [
  K(1671.2, 30.0, 54.5, 5000, 26),     // where scene 81 ended
  K(1673.4, 60.0, 52.0, 9000, 22),
  K(1676.6, 76.0, 49.0, 10600, 21),    // Narva to Tsushima on one board
  K(1682.6, 75.0, 49.5, 10400, 21),
  K(1686.29, 74.0, 50.0, 10200, 21),
];

export const S82: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S82_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.12);
  const lineO = win(t, T.narva - 0.3, NEVER, 0.4, 0.1);
  const fills: FillSpec[] = [{ rings: GEO.russia1914, col: COL.russia, o: 0.3 * win(t, S82_T0, NEVER, 0.1, 0.1), line: 1 }];

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} />
      <Shade c={c} />

      {/* question 3; reason 1 */}
      {(() => { const o = win(t, S82_T0 + 0.1, T.pehli + 0.1, 0.25, 0.35), k = clamp01((t - S82_T0 - 0.1) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 520, width: 900, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * back(k)})`, opacity: o, padding: '16px 30px 16px', borderRadius: 16, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.russia}`, textAlign: 'center' }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: COL.russia }}>QUESTION 3 · WHY DID IT FALL IN JUST 8 DAYS?</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 64, color: '#fff', lineHeight: 1.15, marginTop: 4 }}><span style={{ fontFamily: NUM, color: COL.russia }}>3.</span> सिर्फ़ 8 दिन में गिरा क्यों?</div>
        </div>) : null; })()}
      {(() => { const o = win(t, T.pehli - 0.1, NEVER, 0.3, 0.1), k = clamp01((t - T.pehli + 0.1) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 60, top: 230, transform: `translateX(${(1 - back(k)) * -60}px)`, opacity: o, padding: '10px 24px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.russia}` }}>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: COL.russia }}>REASON 1 · IT KEPT FALLING BEHIND EUROPE</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 48, color: '#fff', lineHeight: 1.15 }}>वजह <span style={{ fontFamily: NUM, color: COL.russia }}>1</span>: <span style={{ opacity: clamp01((t - T.peeche + 0.1) / 0.3) }}>पीछे छूटा</span></div>
        </div>) : null; })()}
      <Words t={t} words={[['और', T.aur], ['सिर्फ़', T.sirf], ['8', T.d8], ['दिन', T.d8 + 0.35], ['में', 1672.62], ['गिरा', T.gira], ['क्यों?', T.kyun]]} y={70} size={120} hl={[2, 3, 5]} hlCol={COL.russia} out={T.pehli - 0.06} en="AND WHY DID IT FALL IN JUST 8 DAYS?" enAt={T.gira} />
      <Words t={t} words={[['पहली', T.pehli], ['वजह', T.wajah], ['है:', 1674.24], ['रशिया', T.russia], ['बार-बार', T.baar], ['यूरोप', T.europe], ['से', 1676.22], ['पीछे', T.peeche], ['छूटा', T.chhoota]]} y={70} size={96} hl={[1, 4, 7, 8]} hlCol={COL.russia} out={T.narva - 0.06} en="REASON ONE: RUSSIA KEPT FALLING BEHIND EUROPE" enAt={T.peeche} />

      {/* the four defeats on the board */}
      {D.map((d, i) => { const p = projLL(c, ...d.ll), o = win(t, d.at - 0.15, NEVER, 0.25, 0.1), k = clamp01((t - d.at + 0.1) / 0.35); if (o <= 0) return null;
        const left = i === 1 ? -1 : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, opacity: o }}>
            <svg width={80} height={80} style={{ position: 'absolute', left: -40, top: -40, overflow: 'visible' }}>
              <path d="M18 18 L62 62 M62 18 L18 62" stroke={COL.russia} strokeWidth={10} strokeLinecap="round" strokeDasharray={70} strokeDashoffset={70 * (1 - k)} style={{ filter: 'drop-shadow(0 0 5px rgba(0,0,0,0.9))' }} />
            </svg>
            <div style={{ position: 'absolute', left: left > 0 ? 40 : undefined, right: left < 0 ? 40 : undefined, top: -44, transform: `scale(${0.7 + 0.3 * back(k)})`, transformOrigin: left > 0 ? '0 50%' : '100% 50%', opacity: 1 - clamp01((t - T.har + 0.1) / 0.3), padding: '5px 16px 3px', borderRadius: 12, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.russia}`, whiteSpace: 'nowrap' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff', lineHeight: 1.1 }}>{d.hi} <span style={{ fontFamily: NUM, fontSize: 32, color: COL.gold, marginLeft: 4 }}>{d.yr}</span></div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: COL.russia }}>{d.en}</div>
            </div>
          </div>); })}

      {/* the timeline: defeat first, reform after */}
      {lineO > 0 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: lineO }}>
          <div style={{ position: 'absolute', left: X0, top: 900, width: (X1 - X0) * inOut(clamp01((t - T.narva + 0.3) / 0.8)), height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.5)' }} />
          {D.map((d, i) => <div key={d.yr} style={{ position: 'absolute', left: xOf(d.yr) - 40 + (i === 3 ? 26 : i === 2 ? -14 : 0), width: 80, top: 920, textAlign: 'center', fontFamily: NUM, fontSize: 26, color: COL.russia, opacity: clamp01((t - d.at - 0.1) / 0.35) }}>{d.yr}</div>)}
          {D.map((d, i) => { const k = clamp01((t - d.at - 0.1) / 0.35); if (k <= 0) return null; const x = xOf(d.yr);
            return <div key={i} style={{ position: 'absolute', left: x - 14, top: 889, width: 28, height: 28, borderRadius: 14, background: COL.russia, border: '3px solid #fff', transform: `scale(${back(k)})` }} />; })}
          {D.map((d, i) => { if (!d.ref) return null; const at = T.sudhaar - 0.1 + i * 0.22, k = clamp01((t - at) / 0.4); if (k <= 0) return null; const x0 = xOf(d.yr), x1 = xOf(d.ry) + (i === 0 ? 30 : 22);
            return (
              <React.Fragment key={`r${i}`}>
                <svg width={1920} height={200} style={{ position: 'absolute', left: 0, top: 760, overflow: 'visible' }}>
                  <path d={`M${x0} 130 Q ${(x0 + x1) / 2} ${60} ${x1} 90`} stroke={COL.gold} strokeWidth={4} fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - k)} />
                </svg>
                <div style={{ position: 'absolute', left: x1, top: 790, transform: `translate(-30%, -100%) scale(${0.7 + 0.3 * back(k)})`, opacity: k, padding: '4px 14px 2px', borderRadius: 10, background: 'rgba(8,10,14,0.92)', border: `2px solid ${COL.gold}`, whiteSpace: 'nowrap' }}>
                  <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: COL.gold, lineHeight: 1.1 }}>{d.ref}</div>
                  <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 10, letterSpacing: 2, color: 'rgba(255,255,255,0.7)' }}>{d.refEn}</div>
                </div>
              </React.Fragment>); })}
          <div style={{ position: 'absolute', left: X0 - 10, top: 950, fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', opacity: clamp01((t - T.sudhaar) / 0.4) }}>
            <span style={{ color: COL.russia }}>●</span> DEFEAT &nbsp;&nbsp; <span style={{ color: COL.gold }}>➜</span> REFORM, AFTER IT
          </div>
        </div>
      )}
      {(() => { const o = win(t, T.pehle - 0.1, NEVER, 0.2, 0.1), k = clamp01((t - T.pehle + 0.1) / 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 1500, top: 560, transform: `translate(-50%, -50%) rotate(-8deg) scale(${1.6 - 0.6 * back(k)})`, opacity: o * clamp01(k * 2), padding: '6px 26px 4px', border: `6px solid ${COL.russia}`, borderRadius: 10, background: 'rgba(237,227,204,0.92)', textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 70, lineHeight: 1.1, color: COL.russia }}>पहले नहीं</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 14, letterSpacing: 5, color: COL.russia }}>NEVER BEFORE</div>
        </div>) : null; })()}
      <Words t={t} words={[['नार्वा', T.narva], ['में,', 1677.89], ['क्रीमिया', T.crimea], ['में,', 1678.82], ['सुशिमा', T.tsushima], ['में,', 1679.8]]} y={70} size={110} hl={[0, 2, 4]} hlCol={COL.russia} out={1680.27 - 0.06} en="AT NARVA, IN CRIMEA, AT TSUSHIMA..." enAt={T.narva} />
      <Words t={t} words={[['और', 1680.27], ['1915', T.y1915], ['में', 1681.07], ['गोलों', T.gole], ['की', 1682.0], ['कमी', T.kami], ['में', 1682.35]]} y={70} size={110} hl={[1, 3, 5]} hlCol={COL.russia} out={T.har - 0.3} en="...AND IN THE SHELL SHORTAGE OF 1915" enAt={T.gole} />
      <Words t={t} words={[['और', 1682.8], ['हर', T.har], ['बार', T.har + 0.27], ['बड़े', T.bade], ['सुधार', T.sudhaar], ['हार', T.haar], ['के', 1684.91], ['बाद', T.baad], ['आए,', 1685.22], ['पहले', T.pehle], ['नहीं', T.nahin]]} y={70} size={90} hl={[4, 5, 7, 9, 10]} hlCol={COL.gold} en="AND EVERY TIME, THE BIG REFORMS CAME AFTER THE DEFEAT, NOT BEFORE" enAt={T.baad} />

      <PrevEnd src="russia/fx/s81_end.jpg" t={t} t0={S82_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · borders of 1914 simplified · dates: Narva 1700, Crimean War 1853–56, Tsushima 1905`} />
    </AbsoluteFill>
  );
};
