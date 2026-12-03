import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, MapBoard, PrevEnd, Shade, Words, camKeys, drift } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 86 (28:50.20–29:00.69), the last: "Is empire ki jagah Soviet Union kaise khada hua, vo ek alag kahani hai. Tumhare
 * hisaab se sabse badi wajah kaun-si thi: ek, do, ya teen? Comment mein likho."
 * The empire's dark outline with a question mark over it, "another story" → the three reasons come back as cards, each
 * lights on its number → a comment box types "1, 2 or 3?" → the last frames dissolve into the first frame of scene 1 (loop). */
export const S86_T0 = 1730.2, S86_T1 = 1740.69;
export const S86_DUR = S86_T1 - S86_T0;
const T = {
  is: 1730.52, empire: 1730.72, jagah: 1731.26, soviet: 1731.5, union: 1732.06, kaise: 1732.34, khada: 1732.62, wo: 1733.46,
  ek: 1733.68, alag: 1733.94, kahani: 1734.22, tumhare: 1735.04, hisaab: 1735.44, sabse: 1736.1, badi: 1736.5, wajah: 1736.82,
  kaunsi: 1737.04, n1: 1737.94, n2: 1738.52, ya: 1739.08, n3: 1739.26, comment: 1739.86, mein: 1740.14, likho: 1740.26,
};
const NEVER = 99999;

// prettier-ignore
const KEYS: CK[] = [
  K(1730.2, 35.0, 51.5, 6400, 24),     // where scene 85 ended
  K(1733.0, 62.0, 55.0, 9800, 21),     // the whole empire, dark
  K(1735.2, 64.0, 55.0, 10200, 21),
  K(1740.69, 66.0, 55.0, 10600, 21),
];

export const S86: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S86_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.12);
  const cardsO = win(t, T.tumhare - 0.15, NEVER, 0.35, 0.1);
  const fills: FillSpec[] = [{ rings: GEO.russia1914, col: '#5a5f68', o: 0.3 * (1 - 0.6 * cardsO), line: 1.4, hatch: true }];
  const lit = t >= T.n3 - 0.05 ? 2 : t >= T.n2 - 0.05 ? 1 : t >= T.n1 - 0.05 ? 0 : -1;
  const typed = '1, 2 या 3?';
  const nType = Math.floor(clamp01((t - T.comment) / 0.45) * typed.length);
  const loop = inOut(clamp01((t - (S86_T1 - 0.4)) / 0.4));

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={[]} />
      <Shade c={c} />

      {/* what came after is another story */}
      {(() => { const o = win(t, T.soviet - 0.1, T.tumhare, 0.3, 0.3), k = clamp01((t - T.soviet + 0.1) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 470, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * back(k)})`, opacity: o, fontFamily: NUM, fontSize: 220, color: 'rgba(255,255,255,0.85)', textShadow: '0 10px 50px rgba(0,0,0,0.9)' }}>?</div>) : null; })()}
      {(() => { const o = win(t, T.empire - 0.1, T.tumhare, 0.3, 0.3); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 640, transform: 'translate(-50%, 0)', opacity: o, fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 6, color: 'rgba(255,255,255,0.7)', whiteSpace: 'nowrap' }}>
          <span style={{ color: COL.russia }}>1917</span> · WHAT CAME NEXT
        </div>) : null; })()}
      {(() => { const o = win(t, T.alag - 0.1, T.tumhare, 0.3, 0.3), k = clamp01((t - T.alag + 0.1) / 0.45); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 760, transform: `translate(-50%, 0) translateY(${(1 - back(k)) * 50}px)`, opacity: o * clamp01(k * 2), padding: '10px 34px 8px', borderRadius: 14, background: 'rgba(8,10,14,0.9)', border: `2px solid ${COL.gold}`, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 52, color: '#fff' }}>एक <span style={{ color: COL.gold }}>अलग कहानी</span></div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 5, color: 'rgba(255,255,255,0.6)' }}>ANOTHER STORY</div>
        </div>) : null; })()}
      <Words t={t} words={[['इस', T.is], ['एम्पायर', T.empire], ['की', 1731.1], ['जगह', T.jagah], ['सोवियत', T.soviet], ['यूनियन', T.union], ['कैसे', T.kaise], ['खड़ा', T.khada], ['हुआ,', 1732.86]]} y={70} size={86} hl={[4, 5]} hlCol={COL.russia} out={T.wo - 0.06} en="HOW THE SOVIET UNION ROSE IN THE EMPIRE'S PLACE..." enAt={T.soviet} />
      <Words t={t} words={[['वो', T.wo], ['एक', T.ek], ['अलग', T.alag], ['कहानी', T.kahani], ['है।', 1734.58]]} y={70} size={130} hl={[2, 3]} hlCol={COL.gold} out={T.tumhare - 0.06} en="...IS ANOTHER STORY" enAt={T.alag} />

      {/* your pick: 1, 2 or 3 */}
      <AbsoluteFill style={{ background: 'rgba(5,6,9,0.5)', opacity: cardsO }} />
      {cardsO > 0 && [['पीछे छूटा', 'FELL BEHIND'], ['एक आदमी', 'ONE MAN'], ['जुड़ा नहीं', 'NOT JOINED UP']].map(([hi, en], i) => {
        const k = clamp01((t - T.tumhare + 0.15 - i * 0.15) / 0.45), on = lit === i, done = lit > i;
        const pk = on ? back(clamp01((t - [T.n1, T.n2, T.n3][i] + 0.05) / 0.3)) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 520 + i * 440, top: 520, width: 380, transform: `translate(-50%, -50%) translateY(${(1 - back(k)) * 80}px) rotate(${[-3, 1, 3][i]}deg) scale(${1 + 0.1 * pk})`, opacity: cardsO * clamp01(k * 2), padding: '18px 20px 16px', borderRadius: 16, background: on ? 'rgba(40,12,16,0.96)' : 'rgba(8,10,14,0.94)', border: `${on ? 4 : 2}px solid ${on ? COL.gold : COL.russia}`, boxShadow: on ? '0 0 40px rgba(255,210,63,0.35)' : 'none', textAlign: 'center', filter: done ? 'brightness(0.8)' : 'none' }}>
            <div style={{ fontFamily: NUM, fontSize: 80, color: on ? COL.gold : COL.russia, lineHeight: 1 }}>{i + 1}</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 50, color: '#fff', lineHeight: 1.2 }}>{hi}</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: 'rgba(255,255,255,0.6)' }}>{en}</div>
          </div>); })}
      <Words t={t} words={[['तुम्हारे', T.tumhare], ['हिसाब', T.hisaab], ['से', 1735.78], ['सबसे', T.sabse], ['बड़ी', T.badi], ['वजह', T.wajah], ['कौन-सी', T.kaunsi], ['थी?', 1737.24]]} y={70} size={100} hl={[3, 4, 5, 6]} hlCol={COL.gold} out={1737.62} en="WHICH DO YOU THINK WAS THE BIGGEST REASON?" enAt={T.sabse} />
      <Words t={t} words={[['एक,', T.n1], ['दो,', T.n2], ['या', T.ya], ['तीन?', T.n3]]} y={70} size={150} hl={[0, 1, 3]} hlCol={COL.gold} out={T.comment - 0.06} en="ONE, TWO OR THREE?" enAt={T.n1} />

      {/* comment box */}
      {(() => { const o = win(t, T.comment - 0.1, NEVER, 0.25, 0.1), k = clamp01((t - T.comment + 0.1) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: 960, top: 800, width: 760, transform: `translate(-50%, 0) translateY(${(1 - back(k)) * 60}px)`, opacity: o, padding: '16px 24px', borderRadius: 18, background: 'rgba(245,245,245,0.97)', boxShadow: '0 18px 40px rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: COL.russia, flexShrink: 0 }} />
          <div style={{ flex: 1, borderBottom: '2px solid rgba(0,0,0,0.25)', paddingBottom: 6, fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#111', whiteSpace: 'nowrap' }}>
            {nType > 0 ? typed.slice(0, nType) : <span style={{ color: 'rgba(0,0,0,0.4)', fontWeight: 600 }}>कमेंट लिखो…</span>}
            <span style={{ opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: COL.russia }}>|</span>
          </div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 18, letterSpacing: 2, color: '#fff', background: '#1a73e8', borderRadius: 20, padding: '8px 18px' }}>COMMENT</div>
        </div>) : null; })()}
      <Words t={t} words={[['कमेंट', T.comment], ['में', T.mein], ['लिखो।', T.likho]]} y={70} size={150} hl={[0, 2]} hlCol={COL.gold} en="WRITE IT IN THE COMMENTS" enAt={T.comment} />

      <PrevEnd src="russia/fx/s85_end.jpg" t={t} t0={S86_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · India's boundary as per the Government of India · borders of 1914 simplified`} />

      {/* loop: the last frames melt into the first frame of scene 1 */}
      {loop > 0 && <Img src={staticFile('russia/fx/s01_start.jpg')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: loop }} />}
    </AbsoluteFill>
  );
};
