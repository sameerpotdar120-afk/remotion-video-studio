import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, Burst, CK, CREDIT_MAP, Clip, Credit, GEO, IMG, K, LineSpec, MapBoard, MapCard, Pin, PrevEnd, Shade, Smoke, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, easeOut, inOut, useFonts, win } from './Kit';

/** Scene 8 (1:17.76–1:35.98): "Aur jab gaddi khaali ho, to har koi us par baithna chahta hai. Agle 15 saal Russia ke
 * liye ek bura sapna ban jaate hain. Pehle akaal padta hai. Phir ek ke baad ek nakli rajkumar saamne aate hain, jo kehte
 * hain ki asli waaris wahi hai. Russian is daur ko kehte hain Smuta, yaani uthal-puthal."
 * The empty "?" at Moscow; arrows close in on it from every side → 1598 → 1613 rolls, the board darkens → dive through
 * the snow into the famine village (Veo) and back out → three "Dmitrys" rise one after another at Pskov, Putivl and
 * Tushino, stamped FAKE, each claiming the throne → "स्मूता" shakes the board: uthal-puthal. */
export const S08_T0 = 77.76, S08_T1 = 95.98;
export const S08_DUR = S08_T1 - S08_T0;
const T = { har: 79.44, baithna: 80.4, agle: 81.51, pandrah: 81.82, bura: 83.71, sapna: 84.05, pehle: 84.85, akaal: 85.56, phir: 86.85, ek: 87.04, baad: 87.45, ek2: 87.65, nakli: 87.89, rajkumar: 88.36, asli: 90.76, waaris: 91.16, russian: 92.27, smuta: 93.78, yaani: 94.69, uthal: 94.95 };
const CLIP0 = 85.2, CLIP1 = 86.9;
const MOS: [number, number] = [37.62, 55.75];

// prettier-ignore
const KEYS: CK[] = [
  K(77.76, 47.5, 57.0, 5100, 29),     // where scene 7 ended
  K(79.3, 38.6, 55.6, 4300, 32),      // everyone closes in on Moscow
  K(81.4, 38.2, 55.4, 4500, 30),
  K(84.8, 39.0, 55.3, 5300, 27),      // the bad dream: slow pull back
  K(85.3, 38.6, 56.3, 2600, 40),      // dive into the village
  K(86.95, 33.4, 55.9, 2650, 30),     // under the clip: over to Pskov–Putivl–Tushino
  K(91.9, 33.4, 55.7, 2550, 30),
  K(95.98, 38.0, 55.5, 5000, 27),     // Smuta: pull back
];

// everyone who wanted the throne: Poland-Lithuania, Sweden, the Cossacks, the boyars, the steppe
const CLAIM: [number, number][][] = [
  [[22.5, 52.5], [28, 54.5], [34, 55.6]],
  [[24.5, 60.5], [30, 59.0], [35, 56.6]],
  [[40.5, 47.5], [39.5, 51.5], [38.0, 54.6]],
  [[51.0, 54.5], [45, 55.6], [39.6, 55.8]],
  [[38.5, 62.0], [38.2, 59.0], [37.8, 56.8]],
  [[30.5, 49.0], [33.5, 52.5], [36.6, 54.9]],
];
const CL = CLAIM.map((p) => curve(p));

/** the three false Dmitrys: where each rose; only the first has a face (the others are shadows of him) */
const DM = [
  { lon: 33.93, lat: 51.34, dx: 0, at: 87.04, hi: 'नकली दमित्री I', en: 'FALSE DMITRY I · PUTIVL 1604', place: 'पुतिवल', en2: 'PUTIVL', face: true },
  { lon: 37.42, lat: 55.85, dx: 190, at: 87.45, hi: 'नकली दमित्री II', en: 'FALSE DMITRY II · TUSHINO 1608', place: 'तुशिनो', en2: 'TUSHINO' },
  { lon: 28.33, lat: 57.82, dx: -40, at: 87.65, hi: 'नकली दमित्री III', en: 'FALSE DMITRY III · PSKOV 1611', place: 'प्स्कोव', en2: 'PSKOV' },
];

export const S08: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S08_T0 + f / fps;
  // the Smuta shakes the board
  const shake = win(t, T.smuta - 0.1, 1e9, 0.15, 0.1) * (1 - 0.6 * clamp01((t - T.uthal - 0.6) / 0.6));
  const c0 = drift(camKeys(KEYS, t), t, 0.6);
  const c = { ...c0, x: c0.x + shake * c0.mpp * 9 * Math.sin(t * 37), y: c0.y + shake * c0.mpp * 6 * Math.sin(t * 29 + 1) };
  const mos = projLL(c, ...MOS);

  const dream = win(t, T.bura - 0.2, CLIP0, 0.6, 0.3);
  const ruO = 0.45 + 0.1 * Math.sin(t * 9) * shake;
  const fills = [{ rings: GEO.era['1613'], col: COL.russia, o: ruO * (1 - 0.35 * dream), line: 0.8 }];
  const lines: LineSpec[] = CL.map((r, i) => ({ ring: r, f: inOut((t - (T.har - 0.1) - i * 0.17) / 0.7), col: '#fff', w: 7, head: true, o: win(t, T.har - 0.1, T.agle, 0.1, 0.35) }));

  // the empty "?" frame from scene 7, rattled by everyone reaching for it
  const qo = win(t, S08_T0 - 1, T.agle + 0.1, 0.1, 0.35);
  const rattle = clamp01((t - T.baithna) / 0.2) * (1 - clamp01((t - T.agle) / 0.3));
  const fake = (i: number) => clamp01((t - T.nakli - i * 0.12) / 0.2);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <AbsoluteFill style={{ filter: dream > 0 ? `saturate(${1 - 0.5 * dream}) brightness(${1 - 0.3 * dream})` : undefined }}>
        <MapBoard c={c} fills={fills} lines={lines} night={0.4 + 0.4 * dream} />
      </AbsoluteFill>
      <Shade c={c} v={0.55 + 0.3 * dream} />

      {qo > 0 && (
        <div style={{ position: 'absolute', left: mos.x + 30, top: mos.y - 300, width: 220, height: 270, opacity: qo, transform: `rotate(${rattle * 4 * Math.sin(t * 40)}deg)`, transformOrigin: '50% 100%' }}>
          <div style={{ position: 'absolute', inset: 0, border: '4px dashed rgba(255,255,255,0.85)', borderRadius: 14, background: 'rgba(12,14,18,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUM, fontSize: 150, color: COL.gold }}>?</div>
          <div style={{ position: 'absolute', left: -40, right: -40, top: 284, textAlign: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 2px 10px #000' }}>ज़ार: कोई नहीं</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 14, letterSpacing: 3, color: 'rgba(255,255,255,0.8)' }}>NO TSAR</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['हर', T.har], ['कोई', T.har + 0.27], ['गद्दी', 80.09], ['चाहता', 80.75], ['है', 81.13]]} y={70} size={84} hl={[2]} out={T.agle} en="EVERYONE WANTS THE THRONE" enAt={80.5} />

      {/* fifteen years of bad dream */}
      <Words t={t} words={[['15', T.pandrah], ['साल', 82.09]]} y={120} size={150} hl={[0]} out={CLIP0 - 0.1} en="1598 – 1613 · A BAD DREAM" enAt={T.bura} />
      <YearTag v={yearAt([[T.agle, 1598], [82.1, 1613]], t, 2.4)} o={win(t, T.agle, CLIP0 - 0.1, 0.3, 0.25)} />

      {/* the famine village (Veo), in and out through the snow */}
      <Burst t={t} t0={CLIP0 - 0.15} col="#f4f7fb" col2="#cfd9e6" />
      <Clip T0={S08_T0} t={t} t0={CLIP0 + 0.1} t1={CLIP1} src="russia/veo/V02.mp4" from={0.6} enter="dive" exit="dive" grade="contrast(1.05) saturate(0.85)" />
      {t > CLIP0 + 0.2 && t < CLIP1 + 0.3 && (
        <div style={{ position: 'absolute', left: 110, top: 110, opacity: win(t, T.akaal - 0.1, CLIP1 - 0.1, 0.25, 0.3) }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 120, lineHeight: 1, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.65)' }}>अकाल</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: 'rgba(255,255,255,0.92)', marginTop: 8 }}>THE GREAT FAMINE · 1601–1603</div>
        </div>
      )}
      <Smoke t={t} t0={CLIP0 - 0.25} peak={CLIP0 + 0.12} t1={CLIP0 + 0.6} col="#e9eef4" seed={27} rise={0.6} />
      <Smoke t={t} t0={CLIP1 - 0.35} peak={CLIP1 + 0.02} t1={CLIP1 + 0.5} col="#e9eef4" seed={37} rise={0.6} />

      {/* one after another, the false Dmitrys */}
      {DM.map((d, i) => {
        const p = projLL(c, d.lon, d.lat);
        const out = 92.0 + i * 0.08;
        if (t < d.at - 0.2 || t > out + 0.5) return null;
        const h = 290, cx = p.x + d.dx, cb = p.y - 26;
        const lo = win(t, d.at - 0.1, out, 0.2, 0.3);
        const bub = clamp01((t - (T.asli - 0.25 + i * 0.22)) / 0.25) * (1 - clamp01((t - out) / 0.3));
        return (
          <React.Fragment key={i}>
            <Pin c={c} lon={d.lon} lat={d.lat} o={lo} hi={d.place} en={d.en2} size={28} side={d.dx > 0 ? 'l' : 'r'} />
            {d.dx !== 0 && <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: lo }}><line x1={p.x} y1={p.y} x2={cx} y2={cb - 6} stroke="#fff" strokeWidth={2.5} strokeOpacity={0.8} /></svg>}
            <MapCard src={IMG('07')} asp={ASP('07')} t={t} t0={d.at - 0.1} t1={out} x={cx} bottom={cb} h={h} hi={d.hi} en={d.en}
              imgFilter={d.face ? undefined : 'brightness(0) drop-shadow(0 0 1.5px rgba(255,255,255,0.75))'} />
            {!d.face && t > d.at + 0.2 && (
              <div style={{ position: 'absolute', left: cx - 40, top: cb - h * 0.78, width: 80, textAlign: 'center', fontFamily: NUM, fontSize: 84, color: 'rgba(255,255,255,0.9)', opacity: win(t, d.at + 0.2, out, 0.2, 0.3) }}>?</div>
            )}
            {/* the FAKE stamp, on the chest */}
            {fake(i) > 0 && (
              <div style={{ position: 'absolute', left: cx - 95, top: cb - h * 0.42 - 34, width: 190, textAlign: 'center', opacity: fake(i) * (1 - clamp01((t - out) / 0.3)), transform: `rotate(-12deg) scale(${1.6 - 0.6 * easeOut(fake(i))})` }}>
                <span style={{ display: 'inline-block', padding: '2px 14px 0', border: `5px solid ${COL.russia}`, borderRadius: 8, fontFamily: HI, fontWeight: 800, fontSize: 40, color: COL.russia, background: 'rgba(255,255,255,0.85)' }}>नकली</span>
              </div>
            )}
            {/* "I am the true heir" */}
            {bub > 0 && (
              <div style={{ position: 'absolute', left: cx + h * 0.3, top: cb - h * 1.02, opacity: bub, transform: `scale(${back(bub)})`, transformOrigin: '0% 100%' }}>
                <div style={{ background: '#F7F7F2', borderRadius: 16, padding: '6px 16px 4px', boxShadow: '0 8px 22px rgba(0,0,0,0.5)', whiteSpace: 'nowrap' }}>
                  <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 28, color: '#0A0A0A', lineHeight: 1.1 }}>असली वारिस मैं हूँ!</div>
                  <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 11, letterSpacing: 2, color: '#444' }}>I AM THE TRUE HEIR</div>
                </div>
                <div style={{ position: 'absolute', left: 14, bottom: -12, width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderTop: '14px solid #F7F7F2' }} />
              </div>
            )}
          </React.Fragment>
        );
      })}

      {/* Smuta: the word itself shakes */}
      {t > T.smuta - 0.15 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', opacity: clamp01((t - T.smuta + 0.15) / 0.2) }}>
          <div style={{ display: 'inline-block', fontFamily: HI, fontWeight: 800, fontSize: 190, lineHeight: 1, color: '#fff', textShadow: `0 6px 34px rgba(0,0,0,0.85), ${6 * shake}px 0 0 rgba(215,38,61,0.8), ${-6 * shake}px 0 0 rgba(80,180,255,0.5)`,
            transform: `translate(${shake * 10 * Math.sin(t * 53)}px, ${shake * 6 * Math.sin(t * 41)}px) rotate(${shake * 1.5 * Math.sin(t * 23)}deg) scale(${0.85 + 0.15 * back(clamp01((t - T.smuta + 0.15) / 0.3))})` }}>स्मूता</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 30, letterSpacing: 10, color: 'rgba(255,255,255,0.88)', marginTop: 10 }}>SMUTA · THE TIME OF TROUBLES</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 64, color: COL.gold, marginTop: 8, opacity: clamp01((t - T.uthal) / 0.25), transform: `translateY(${(1 - easeOut((t - T.uthal) / 0.3)) * 20}px)` }}>उथल-पुथल</div>
        </div>
      )}

      <PrevEnd src="russia/fx/s07_end.jpg" t={t} t0={S08_T0} dur={0.3} />
      <AiTag o={win(t, CLIP0 + 0.1, CLIP1 + 0.2, 0.2, 0.25)} text="VIDEO" />
      <AiTag o={win(t, T.ek - 0.1, 92.4, 0.2, 0.3)} text="IMAGE" />
      <Credit text={`${CREDIT_MAP} · borders simplified · village: AI video · False Dmitry: AI illustration`} />
    </AbsoluteFill>
  );
};
