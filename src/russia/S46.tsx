import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, Atmos, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, K, LineSpec, MapBoard, Pin, PrevEnd, Shade, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { ROUTE } from './S02';
import { Rider } from './S40';

/** Scene 46 (14:56.16–15:23.89): "[October] mein Napoleon ko lautna pada. Khaana khatm ho chuka tha. Peeche se Cossacks aur
 * Russian sena hamle karti rahi. Aur phir aayi Russia ki thand. Saadhe chaar laakh se zyada jo aaye the, unmein se sarhad tak
 * laut paaya sirf ek chhota sa hissa. Aksar kaha jaata hai ki Napoleon ko Russia ki thand ne haraya. Par kai historians kehte
 * hain ki faisla usse pehle ho chuka tha: Moscow mein wo mahine bhar ka intezaar, aur tooti hui supply line."
 * The violet line turns back west out of Moscow → an empty grain sack → Cossack riders strike the column again and again →
 * the cold: dive into the Veo retreat in a blizzard → out onto the board, a Minard-style band: 4.5 lakh go in, thick; the
 * return thins to a sliver at the Neman → "General Winter?" is struck out → the real causes: the month-long wait in Moscow
 * and a supply line that snaps. */
export const S46_T0 = 896.16, S46_T1 = 923.89;
export const S46_DUR = S46_T1 - S46_T0;
const T = {
  napoleon: 896.44, lautna: 897.05, khaana: 897.71, khatm: 898.53, peeche: 899.65, cossacks: 900.44, russian: 901.2,
  hamle: 901.87, aur: 902.69, aayi: 903.55, thand: 904.64, saadhe: 905.4, lakh: 906.33, unmein: 907.86, sarhad: 908.46,
  laut: 909.06, sirf: 909.82, chhota: 910.4, hissa: 910.94, aksar: 911.45, napoleon2: 912.98, thand2: 914.42, haraya: 914.78,
  par: 915.29, historians: 915.91, faisla: 917.35, pehle: 918.35, moscow: 919.31, mahine: 920.64, intezaar: 921.4,
  aur2: 921.89, tooti: 922.4, supply: 923.04,
};
const VIOLET = '#7A4FE0', LILAC = '#B9A2F2', PALE = '#e4ddd0', ICE = '#cfeaff';
const MOSCOW: [number, number] = [37.62, 55.752], KOVNO: [number, number] = [23.9, 54.9];
const CLIP0 = 903.35, CLIP1 = 907.75;
const toLL = ([x, y]: [number, number]): [number, number] => [(x / 6378137) * (180 / Math.PI), (2 * Math.atan(Math.exp(y / 6378137)) - Math.PI / 2) * (180 / Math.PI)];
const ADVANCE = curve(ROUTE, 60);
const BACK: [number, number][] = [[37.55, 55.6], [36.6, 55.05], [35.8, 54.98], [33.4, 54.45], [32.05, 54.2], [29.6, 53.9], [27.6, 53.82], [25.6, 54.05], [23.9, 54.45]];
const RETURN = curve(BACK, 60);
const SEGS = 14;

// prettier-ignore
const KEYS: CK[] = [
  K(896.16, 34.2, 57.7, 1600, 32),    // where scene 45 ended
  K(898.0, 36.6, 55.45, 640, 34),     // out of Moscow, west
  K(899.6, 35.4, 55.3, 620, 34),
  K(902.6, 33.5, 55.0, 650, 34),
  K(903.35, 33.3, 55.0, 520, 37),     // into the blizzard
  K(907.75, 30.6, 55.0, 1300, 32),
  K(908.6, 30.4, 55.0, 1380, 31),     // the band: in thick, back thin
  K(915.2, 30.5, 55.05, 1400, 31),
  K(919.3, 36.4, 55.6, 620, 34),      // the wait in Moscow
  K(921.3, 36.2, 55.55, 660, 34),
  K(922.5, 30.6, 55.1, 1380, 31),     // the supply line
  K(923.89, 30.4, 55.05, 1420, 31),
];

export const S46: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S46_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);

  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: 0.12 + 0.36 * zf, line: 0.8 },
    { rings: GEO.fr_allies1812, col: LILAC, o: 0.3, line: 0.6 },
  ];
  // the retreat head: from Moscow back toward Smolensk before the clip; then the whole band
  const head = inOut(clamp01((t - T.lautna + 0.4) / 6.2)) * 0.42;
  const bandO = win(t, CLIP1 - 0.1, 1e9, 0.5, 0.1);
  const retG = inOut(clamp01((t - T.unmein + 0.2) / 2.6));
  const lines: LineSpec[] = [
    { ring: RETURN, f: head, col: VIOLET, w: 16, head: true, glow: true, o: win(t, T.lautna - 0.4, CLIP0 + 0.3, 0.3, 0.3) },
    // Minard's band: the march in, thick
    { ring: ADVANCE, f: inOut(clamp01((t - CLIP1 + 0.1) / 0.9)), col: VIOLET, w: 70, o: 0.62 * bandO },
    // and the march back, thinning segment by segment
    ...Array.from({ length: SEGS }, (_, i) => {
      const a = i / SEGS, b = (i + 1) / SEGS;
      const seg = curve(Array.from({ length: 5 }, (_, k) => toLL(alongR(RETURN, a + ((b - a) * k) / 4))), 2);
      const g = clamp01((retG - a) / (b - a));
      return { ring: seg, f: g, col: PALE, w: Math.max(3, 58 * Math.pow(1 - (i + 0.5) / SEGS, 2.2)), o: bandO * (g > 0 ? 0.92 : 0) } as LineSpec;
    }),
  ];
  // the supply line: Kovno → Moscow, snapping at three places
  const supO = win(t, T.aur2 - 0.4, 1e9, 0.3, 0.1);
  const snap = clamp01((t - T.tooti + 0.1) / 0.4);
  const GAPS = [0.3, 0.55, 0.78];
  lines.push(...[0, 1, 2, 3].map((i) => {
    const a = i === 0 ? 0 : GAPS[i - 1] + 0.025 * snap, b = i === 3 ? 1 : GAPS[i] - 0.025 * snap;
    const seg = curve(Array.from({ length: 6 }, (_, k) => { const [lo, la] = toLL(alongR(ADVANCE, a + ((b - a) * k) / 5)); return [lo, la + 0.32] as [number, number]; }), 2);
    return { ring: seg, f: inOut(clamp01((t - T.aur2 + 0.3) / 0.6)), col: COL.gold, w: 8, dash: '16 10', glow: true, o: supO } as LineSpec;
  }));

  const mos = projLL(c, ...MOSCOW), kov = projLL(c, ...KOVNO);
  const hp = proj(c, ...alongR(RETURN, Math.max(0.002, head)));
  const yearO = t > CLIP0 + 0.2 && t < CLIP1 + 0.2 ? 0 : 1;
  const winter = win(t, T.aksar - 0.1, T.moscow - 0.2, 0.3, 0.4);
  const struck = clamp01((t - T.par - 0.1) / 0.4);
  const snow = win(t, T.aur - 0.4, T.aksar + 1.0, 0.8, 1.2);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />
      <div style={{ position: 'absolute', inset: 0, opacity: 0.35 + 0.65 * snow }}>
        <Atmos kind="snow" t={t} t0={S46_T0 - 0.6} amt={0.5 + 0.7 * snow} />
      </div>

      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={1} hi="मॉस्को" en="MOSCOW" size={30} side="r" col={COL.gold} />
      <Pin c={c} lon={32.05} lat={54.78} o={win(t, T.lautna, CLIP0, 0.4, 0.3)} hi="स्मोलेंस्क" en="SMOLENSK" size={24} side="r" col="#fff" />
      {/* the turn back */}
      <div style={{ position: 'absolute', left: mos.x - 40, top: mos.y + 46, opacity: win(t, T.lautna - 0.2, T.peeche, 0.3, 0.3), transform: `scale(${back(clamp01((t - T.lautna + 0.2) / 0.35))})`, transformOrigin: '0 0',
        padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(12,14,18,0.9)', border: `2px solid ${LILAC}` }}>
        <div style={{ fontFamily: NUM, fontSize: 36, color: '#fff', lineHeight: 1 }}>19 अक्टूबर 1812</div>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 4, color: LILAC }}>THE RETREAT BEGINS</div>
      </div>
      {/* no food */}
      {t > T.khaana - 0.2 && t < T.cossacks && (
        <div style={{ position: 'absolute', left: hp.x - 280, top: hp.y - 250, opacity: win(t, T.khaana - 0.2, T.cossacks - 0.1, 0.3, 0.3), transform: `scale(${back(clamp01((t - T.khaana + 0.2) / 0.35))})`, textAlign: 'center' }}>
          <svg width={140} height={140} viewBox="0 0 140 140" style={{ filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.7))' }}>
            <circle cx={70} cy={70} r={64} fill="rgba(12,14,18,0.9)" stroke="#fff" strokeWidth={4} />
            <path d="M46 52 Q42 40 56 38 L84 38 Q98 40 94 52 L102 102 Q100 112 88 112 L52 112 Q40 112 38 102 Z" fill="#c9a86a" stroke="#7a6a4c" strokeWidth={4} />
            <path d="M54 38 Q70 30 86 38" stroke="#7a6a4c" strokeWidth={5} fill="none" />
            <path d="M26 26 L114 114" stroke={COL.russia} strokeWidth={14 * clamp01((t - T.khatm + 0.1) / 0.3)} strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 32, color: '#fff', textShadow: '0 3px 12px rgba(0,0,0,0.9)' }}>खाना ख़त्म</div>
        </div>
      )}
      {/* the Cossacks strike again and again */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const at = T.peeche + 0.15 + 0.48 * i, k = clamp01((t - at) / 0.55);
        if (t < at - 0.05 || t > at + 1.4 || t > CLIP0 + 0.2) return null;
        const p = proj(c, ...alongR(RETURN, Math.max(0.01, head - 0.03 - 0.035 * (i % 3))));
        const side = i % 2 ? 1 : -1, d = 150 * (1 - inOut(k)) + 30;
        const hit = clamp01((t - at - 0.5) / 0.35);
        return (
          <React.Fragment key={i}>
            <Rider x={p.x + (i % 3 - 1) * 40} y={p.y + side * d} s={1.6} o={win(t, at - 0.05, at + 1.3, 0.15, 0.3)} flip={false} ph={t * 22} />
            {hit > 0 && hit < 1 && <div style={{ position: 'absolute', left: p.x - 30 * (1 + hit), top: p.y - 30 * (1 + hit), width: 60 * (1 + hit), height: 60 * (1 + hit), borderRadius: '50%', border: `4px solid ${COL.russia}`, opacity: 1 - hit }} />}
          </React.Fragment>
        );
      })}
      <Words t={t} words={[['अक्टूबर', 895.82], ['में', 896.16], ['नेपोलियन', T.napoleon], ['को', 896.87], ['लौटना', T.lautna], ['पड़ा', T.lautna + 0.42]]} y={70} size={110} hl={[0, 4]} hlCol={ICE} out={T.khaana - 0.2} en="IN OCTOBER, NAPOLEON HAD TO TURN BACK" enAt={T.lautna} />
      <Words t={t} words={[['खाना', T.khaana], ['ख़त्म', T.khatm], ['हो', 898.85], ['चुका', 899.0], ['था', 899.22]]} y={70} size={120} hl={[0, 1]} hlCol={COL.russia} out={T.peeche - 0.2} en="THE FOOD HAD RUN OUT" enAt={T.khatm} />
      <Words t={t} words={[['पीछे', T.peeche], ['से', 900.24], ['कोसैक्स', T.cossacks], ['और', 901.0], ['रशियन', T.russian], ['सेना', 901.53], ['हमले', T.hamle], ['करती', 902.22], ['रही', 902.49]]} y={70} size={96} hl={[2, 4, 6]} hlCol={COL.russia} out={T.aur - 0.2} en="COSSACKS AND THE RUSSIAN ARMY KEPT ATTACKING FROM BEHIND" enAt={T.hamle} />
      <Words t={t} words={[['और', T.aur], ['फिर', 903.29]]} y={70} size={120} out={CLIP0 + 0.1} />

      {/* the cold */}
      <Clip T0={S46_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V14.mp4" from={0.3} rate={1} enter="dive" exit="dive" ax={hp.x} ay={hp.y} tilt={c.tilt} grade="contrast(1.05) saturate(0.8)" />
      {t > CLIP0 && t < CLIP1 + 0.2 && (
        <>
          <Words t={t} words={[['और', T.aur], ['फिर', 903.29], ['आई', T.aayi], ['रशिया', 903.75], ['की', 904.47], ['ठंड', T.thand]]} y={840} size={130} hl={[5]} hlCol={ICE} out={T.saadhe - 0.2} en="AND THEN CAME THE RUSSIAN COLD" enAt={T.thand} />
          <Words t={t} words={[['साढ़े', T.saadhe], ['चार', 905.93], ['लाख', T.lakh], ['से', 906.65], ['ज़्यादा', 906.82], ['जो', 907.2], ['आए', 907.34], ['थे', 907.54]]} y={840} size={104} hl={[0, 1, 2]} hlCol={COL.gold} out={CLIP1 - 0.05} en="OF THE MORE THAN 450,000 WHO CAME" enAt={T.lakh} />
          <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
        </>
      )}

      {/* Minard's band: the labels */}
      {bandO > 0 && t < T.moscow && (
        <>
          <div style={{ position: 'absolute', left: kov.x - 230, top: kov.y - 150, opacity: bandO * win(t, CLIP1, T.moscow - 0.3, 0.4, 0.3), padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(12,14,18,0.9)', border: `2px solid ${LILAC}`, textAlign: 'center' }}>
            <div style={{ fontFamily: NUM, fontSize: 44, color: '#fff', lineHeight: 1 }}>4,50,000+</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 4, color: LILAC }}>WENT IN · JUNE 1812</div>
          </div>
          <div style={{ position: 'absolute', left: kov.x - 260, top: kov.y + 50, opacity: win(t, T.sirf - 0.2, T.moscow - 0.3, 0.3, 0.3), transform: `scale(${back(clamp01((t - T.sirf + 0.2) / 0.35))})`, transformOrigin: '100% 0', padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(12,14,18,0.9)', border: `2px solid ${PALE}`, textAlign: 'center' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.1 }}>सिर्फ़ एक छोटा सा हिस्सा</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 4, color: PALE }}>CAME BACK · DECEMBER 1812</div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', opacity: bandO * win(t, CLIP1 + 0.4, T.moscow - 0.3, 0.4, 0.3), fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: 'rgba(255,255,255,0.6)' }}>
            AFTER CHARLES MINARD'S 1869 CHART · BAND WIDTH = ARMY SIZE (ILLUSTRATIVE)
          </div>
        </>
      )}
      <Words t={t} words={[['उनमें', T.unmein], ['से', 908.3], ['सरहद', T.sarhad], ['तक', 908.9], ['लौट', T.laut], ['पाया', 909.3]]} y={70} size={110} hl={[2]} hlCol={PALE} out={T.sirf - 0.2} en="ONLY... MADE IT BACK TO THE BORDER" enAt={T.laut} />
      <Words t={t} words={[['सिर्फ़', T.sirf], ['एक', 910.16], ['छोटा', T.chhota], ['सा', 910.8], ['हिस्सा', T.hissa]]} y={70} size={130} hl={[0, 2]} hlCol={COL.russia} out={T.aksar - 0.2} en="A SMALL FRACTION" enAt={T.chhota} />

      {/* "General Winter"? */}
      {winter > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', opacity: winter }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 18, padding: '10px 28px 6px', borderRadius: 14, background: 'rgba(12,14,18,0.9)', border: `3px solid ${ICE}`, transform: `scale(${back(clamp01((t - T.aksar + 0.1) / 0.35))})` }}>
            <svg width={70} height={70} viewBox="-35 -35 70 70">{[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -30 L0 30 M-8 -22 L0 -14 L8 -22 M-8 22 L0 14 L8 22" stroke={ICE} strokeWidth={4} fill="none" strokeLinecap="round" /></g>)}</svg>
            <div>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.1 }}>ठंड ने हराया?</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: ICE }}>"GENERAL WINTER"</div>
            </div>
            {struck > 0 && <div style={{ position: 'absolute', left: 14, top: '50%', height: 8, width: `${92 * struck}%`, background: COL.russia, borderRadius: 4, transform: 'rotate(-4deg)' }} />}
            {struck > 0.6 && (
              <div style={{ position: 'absolute', right: -170, top: -24, transform: `rotate(-8deg) scale(${back(clamp01((t - T.pehle + 0.6) / 0.35))})`, padding: '4px 14px 0', border: `4px solid ${COL.gold}`, borderRadius: 8, background: 'rgba(12,14,18,0.85)', opacity: clamp01((t - T.pehle + 0.6) / 0.3) }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: COL.gold, lineHeight: 1.1 }}>उससे पहले</div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: COL.gold, textAlign: 'center' }}>DECIDED EARLIER</div>
              </div>
            )}
          </div>
        </div>
      )}
      <Words t={t} words={[['अक्सर', T.aksar], ['कहा', 912.07], ['जाता', 912.31], ['है', 912.64], ['कि', 912.78], ['नेपोलियन', T.napoleon2], ['को', 913.51], ['रशिया', 913.78], ['की', 914.25], ['ठंड', T.thand2], ['ने', 914.62], ['हराया', T.haraya]]} y={70} size={86} hl={[9, 11]} hlCol={ICE} out={T.par - 0.2} en="IT IS OFTEN SAID THE RUSSIAN COLD BEAT NAPOLEON" enAt={T.thand2} />
      <Words t={t} words={[['पर', T.par], ['कई', 915.64], ['हिस्टोरियन्स', T.historians], ['कहते', 916.51], ['हैं', 916.8], ['कि', 916.95], ['फ़ैसला', T.faisla], ['उससे', 917.85], ['पहले', T.pehle], ['हो', 918.76], ['चुका', 918.89], ['था', 919.13]]} y={70} size={86} hl={[6, 8]} hlCol={COL.gold} out={T.moscow - 0.2} en="BUT MANY HISTORIANS SAY IT WAS DECIDED BEFORE THAT" enAt={T.faisla} />

      {/* the real causes: the month in Moscow, the broken supply line */}
      {t > T.moscow - 0.2 && (
        <div style={{ position: 'absolute', left: mos.x - 240, top: mos.y - 130, opacity: win(t, T.moscow - 0.2, T.aur2 + 0.2, 0.3, 0.4), transform: `scale(${back(clamp01((t - T.mahine + 0.2) / 0.35))})`, transformOrigin: '100% 100%',
          padding: '6px 16px 4px', borderRadius: 10, background: 'rgba(12,14,18,0.9)', border: `2px solid ${COL.gold}`, textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 44, color: '#fff', lineHeight: 1 }}>35 दिन</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 4, color: COL.gold }}>WAITING IN MOSCOW · 14 SEPT–19 OCT</div>
        </div>
      )}
      {snap > 0 && GAPS.map((g, i) => {
        const [lo, la] = toLL(alongR(ADVANCE, g)), p = projLL(c, lo, la + 0.32), k = clamp01((t - T.tooti - 0.08 * i) / 0.3);
        return k > 0 ? (
          <svg key={i} width={60} height={60} viewBox="0 0 60 60" style={{ position: 'absolute', left: p.x - 30, top: p.y - 30, transform: `scale(${back(k)})`, opacity: supO }}>
            <path d="M12 12 L48 48 M48 12 L12 48" stroke={COL.russia} strokeWidth={10} strokeLinecap="round" />
          </svg>
        ) : null;
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', opacity: supO }}>
        <span style={{ display: 'inline-block', padding: '6px 18px 2px', borderRadius: 10, background: 'rgba(12,14,18,0.88)', border: `2px solid ${COL.gold}` }}>
          <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff' }}>सप्लाई लाइन: नेमन → मॉस्को</span>
          <span style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: COL.gold, marginLeft: 14 }}>FOOD, POWDER AND HORSES, 900 KM LONG</span>
        </span>
      </div>
      <Words t={t} words={[['मॉस्को', T.moscow], ['में', 920.25], ['वो', 920.51], ['महीने', T.mahine], ['भर', 921.09], ['का', 921.22], ['इंतज़ार', T.intezaar]]} y={70} size={110} hl={[3, 4, 6]} hlCol={COL.gold} out={T.aur2 - 0.2} en="THE MONTH OF WAITING IN MOSCOW" enAt={T.intezaar} />
      <Words t={t} words={[['और', T.aur2], ['टूटी', T.tooti], ['हुई', 922.82], ['सप्लाई', T.supply], ['लाइन', 923.53]]} y={70} size={120} hl={[1, 3, 4]} hlCol={COL.gold} en="AND A BROKEN SUPPLY LINE" enAt={T.supply} />

      <YearTag v={1812} o={yearO} />
      <PrevEnd src="russia/fx/s45_end.jpg" t={t} t0={S46_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · retreat in the snow: AI video · band after C. J. Minard (1869, public domain)`} />
    </AbsoluteFill>
  );
};
