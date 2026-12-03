import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, Atmos, CK, CREDIT_MAP, Clip, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, rnd, useFonts, win } from './Kit';

/** Scene 45 (14:34.91–14:56.16): "[French] sena Moscow mein ghusti hai, aur usi raat se shahar jalna shuru ho jaata hai. Kuch
 * dinon mein shahar ka bada hissa raakh ho chuka tha. Aag kisne lagaayi, is par bhi aaj tak bahas hai. Napoleon ek jale hue
 * shahar mein baitha intezaar karta raha ki Alexander sulah ka paigaam bhejega. Ek mahina beet gaya. Paigaam kabhi nahin aaya.
 * October…"
 * Violet floods into the empty city (14 September) → that night the city ring catches fire on the board → dive into the
 * Moscow fire (Veo) → out onto a city of ash, and three question marks over who lit it → the Kremlin room stands up out of the
 * board: Napoleon at the burning windows, waiting for a letter → the board again: Moscow to St Petersburg, the calendar runs
 * from September into October, the letter never comes → the first snow. */
export const S45_T0 = 874.91, S45_T1 = 896.16;
export const S45_DUR = S45_T1 - S45_T0;
const T = {
  sena: 874.91, moscow: 875.27, ghusti: 875.89, aur: 876.35, usi: 876.82, raat: 877.13, shahar: 877.62, jalna: 878.0,
  kuch: 879.66, dinon: 879.8, hissa: 881.12, raakh: 881.58, aag: 882.66, kisne: 883.16, lagaayi: 883.54, is: 884.08, aaj: 884.62,
  bahas: 885.14, napoleon: 886.06, jale: 886.9, shahar2: 887.4, baitha: 887.8, intezaar: 888.1, ki: 889.22, alex: 889.62,
  sulah: 890.18, paigaam: 890.96, bhejega: 891.34, ek: 892.02, mahina: 892.35, beet: 892.91, paigaam2: 893.95, kabhi: 894.27,
  nahin: 894.8, aaya: 894.98, october: 895.82,
};
const VIOLET = '#7A4FE0', LILAC = '#B9A2F2', FIRE = '#FF7A1A', ASH = '#9a948c';
const MOSCOW: [number, number] = [37.62, 55.752], KREMLIN: [number, number] = [37.617, 55.751], SPB: [number, number] = [30.32, 59.94];
const CLIP0 = 877.4, CLIP1 = 882.45, POP0 = 885.9, POP1 = 892.15;
const CITY = curve(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [MOSCOW[0] + 0.085 * Math.cos(a), MOSCOW[1] + 0.05 * Math.sin(a)] as [number, number]; }), 2);
const FR_IN = curve([[36.7, 55.63], [37.05, 55.7], [37.35, 55.74], [37.56, 55.75]], 18);
const LETTER = curve([SPB, [34.6, 58.4], MOSCOW], 24);

// prettier-ignore
const KEYS: CK[] = [
  K(874.91, 37.7, 55.715, 80, 38),    // where scene 44 ended
  K(876.3, 37.63, 55.75, 62, 40),
  K(877.4, 37.62, 55.752, 54, 42),    // into the fire
  K(882.45, 37.62, 55.752, 58, 40),
  K(885.8, 37.618, 55.752, 52, 42),   // the Kremlin
  K(892.15, 37.618, 55.752, 60, 40),
  K(893.9, 34.4, 57.9, 1450, 32),     // Moscow to St Petersburg
  K(896.16, 34.2, 57.7, 1600, 32),
];

export const S45: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S45_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const zf = clamp01((c.mpp - 200) / 3000);

  const burn = clamp01((t - T.raat + 0.2) / 0.8), ash = clamp01((t - CLIP1 + 0.1) / 0.8);
  const flick = 0.82 + 0.18 * Math.sin(t * 11) * Math.sin(t * 7.3 + 1);
  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: (0.1 + 0.38 * zf) * clamp01((c.mpp - 100) / 600 + 0.25), line: 0.9 * zf },
    { rings: [CITY], col: VIOLET, o: 0.45 * (1 - burn), wipe: { lon: 37.5, lat: 55.75, g: clamp01((t - T.moscow) / 0.9), R: 14000 }, line: 0 },
    { rings: [CITY], col: ash > 0 ? ASH : FIRE, o: ash > 0 ? 0.55 * ash : 0.62 * burn * flick, line: 0 },
  ];
  const cityO = 1 - clamp01((c.mpp - 300) / 500);
  const lines: LineSpec[] = [
    { ring: FR_IN, f: 1, col: VIOLET, w: 14, head: true, glow: true, o: win(t, 0, T.aur, 0.01, 0.5) },
    { ring: CITY, f: 1, col: ash > 0 ? '#d8d2c8' : COL.gold, w: 6, dash: '10 12', o: cityO },
    { ring: LETTER, f: inOut(clamp01((t - T.mahina + 0.4) / 1.6)), col: '#fff', w: 5, dash: '12 12', o: win(t, POP1 + 0.4, 1e9, 0.4, 0.1) },
  ];
  const mos = projLL(c, ...MOSCOW), spb = projLL(c, ...SPB);
  const yearO = (t > CLIP0 + 0.2 && t < CLIP1 + 0.2) || (t > POP0 + 0.4 && t < POP1) ? 0 : 1;
  // the letter that never comes: it sets off from St Petersburg and stops halfway, then is crossed out
  const lf = inOut(clamp01((t - T.mahina + 0.2) / 1.8)) * 0.5;
  const env = projLL(c, SPB[0] + (MOSCOW[0] - SPB[0]) * lf + 1.0 * Math.sin(lf * Math.PI), SPB[1] + (MOSCOW[1] - SPB[1]) * lf);
  const never = clamp01((t - T.nahin + 0.1) / 0.3);
  const days = Math.round(1 + 34 * inOut(clamp01((t - T.ek) / 1.6)));
  const dateStr = days <= 17 ? `${13 + days} सितंबर` : `${days - 17} अक्टूबर`;

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* violet into the empty city; the fire starts */}
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1] + 0.06} o={win(t, 0, CLIP0, 0.01, 0.3) * cityO} hi="मॉस्को" en="MOSCOW" size={36} side="c" col={COL.gold} />
      <div style={{ position: 'absolute', left: mos.x + 200, top: mos.y - 40, opacity: win(t, T.moscow, T.raat, 0.3, 0.3), transform: `scale(${back(clamp01((t - T.moscow) / 0.35))})`, transformOrigin: '0 0',
        padding: '6px 18px 4px', borderRadius: 10, background: 'rgba(12,14,18,0.88)', border: `2px solid ${LILAC}` }}>
        <div style={{ fontFamily: NUM, fontSize: 40, color: '#fff', lineHeight: 1 }}>14 सितंबर 1812</div>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: LILAC }}>THE FRENCH ENTER MOSCOW</div>
      </div>
      {burn > 0 && t < CLIP0 + 0.6 && (
        <div style={{ position: 'absolute', inset: 0, opacity: burn * 0.9 }}>
          <Atmos kind="embers" t={t} t0={T.raat - 0.2} amt={0.8} />
        </div>
      )}
      <Words t={t} words={[['फ़्रेंच', 874.5], ['सेना', T.sena], ['मॉस्को', T.moscow], ['में', 875.76], ['घुसती', T.ghusti], ['है', 876.2]]} y={70} size={110} hl={[0, 2]} hlCol={LILAC} out={T.aur - 0.2} en="THE FRENCH ARMY ENTERS MOSCOW" enAt={T.moscow} />
      <Words t={t} words={[['और', T.aur], ['उसी', T.usi], ['रात', T.raat], ['से', 877.38]]} y={70} size={120} hl={[1, 2]} hlCol={FIRE} out={CLIP0 + 0.15} en="AND THAT VERY NIGHT" enAt={T.raat} />

      {/* the fire */}
      <Clip T0={S45_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/moscow_fire.mp4" from={0.4} rate={1} enter="dive" exit="dive" ax={mos.x} ay={mos.y} tilt={c.tilt} grade="contrast(1.05) saturate(0.95)" />
      {t > CLIP0 && t < CLIP1 + 0.2 && (
        <>
          <Words t={t} words={[['शहर', T.shahar], ['जलना', T.jalna], ['शुरू', 878.47], ['हो', 878.69], ['जाता', 878.82], ['है', 879.09]]} y={840} size={120} hl={[1]} hlCol={FIRE} out={T.kuch - 0.2} en="THE CITY BEGINS TO BURN" enAt={T.jalna} />
          <Words t={t} words={[['कुछ', T.kuch], ['दिनों', T.dinon], ['में', 880.12], ['शहर', 880.46], ['का', 880.68], ['बड़ा', 880.82], ['हिस्सा', T.hissa], ['राख', T.raakh], ['हो', 881.84], ['चुका', 882.0], ['था', 882.24]]} y={840} size={96} hl={[5, 6, 7]} hlCol={FIRE} out={CLIP1 - 0.05} en="IN A FEW DAYS, MOST OF THE CITY WAS ASH" enAt={T.raakh} />
          <AiTag o={win(t, CLIP0 + 0.4, CLIP1 - 0.3, 0.2, 0.2)} text="VIDEO" />
        </>
      )}

      {/* who lit it? */}
      {ash > 0 && t < POP0 + 0.4 && (
        <>
          <div style={{ position: 'absolute', left: mos.x - 130, top: mos.y - 40, opacity: win(t, CLIP1, POP0 + 0.2, 0.4, 0.3), transform: `rotate(-6deg) scale(${back(clamp01((t - CLIP1 - 0.1) / 0.35))})`, padding: '4px 16px 0', border: `4px solid ${ASH}`, borderRadius: 8, background: 'rgba(12,14,18,0.75)' }}>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#e9e3d9', lineHeight: 1.1 }}>बड़ा हिस्सा राख</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: '#cfc8bc', textAlign: 'center' }}>MOST OF THE CITY BURNT</div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 660, display: 'flex', justifyContent: 'center', gap: 26, opacity: win(t, T.kisne - 0.1, POP0 + 0.2, 0.3, 0.3) }}>
            {[
              { hi: 'रूसी गवर्नर रोस्तोपचिन?', en: 'GOVERNOR ROSTOPCHIN?', at: T.kisne - 0.05, col: COL.russia },
              { hi: 'लूटते सैनिक?', en: 'LOOTING SOLDIERS?', at: T.lagaayi - 0.05, col: VIOLET },
              { hi: 'हादसा?', en: 'AN ACCIDENT?', at: T.is - 0.05, col: ASH },
            ].map((b) => (
              <div key={b.en} style={{ opacity: clamp01((t - b.at) / 0.3), transform: `scale(${back(clamp01((t - b.at) / 0.35))})`, padding: '8px 20px 4px', borderRadius: 12, background: 'rgba(12,14,18,0.9)', border: `3px solid ${b.col}`, textAlign: 'center' }}>
                <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 36, color: '#fff', lineHeight: 1.1 }}>{b.hi}</div>
                <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: 'rgba(255,255,255,0.7)' }}>{b.en}</div>
              </div>
            ))}
          </div>
          <div style={{ position: 'absolute', left: mos.x - 40, top: mos.y - 230, fontFamily: NUM, fontSize: 150, color: COL.gold, opacity: win(t, T.aag - 0.1, POP0 + 0.2, 0.3, 0.3), transform: `scale(${back(clamp01((t - T.aag + 0.1) / 0.35))}) rotate(${Math.sin(t * 2) * 5}deg)`, textShadow: '0 0 30px rgba(255,210,63,0.5)' }}>?</div>
        </>
      )}
      <Words t={t} words={[['आग', T.aag], ['किसने', T.kisne], ['लगाई?', T.lagaayi]]} y={70} size={130} hl={[0, 1]} hlCol={FIRE} out={T.is - 0.2} en="WHO STARTED THE FIRE?" enAt={T.kisne} />
      <Words t={t} words={[['इस', T.is], ['पर', 884.26], ['भी', 884.44], ['आज', T.aaj], ['तक', 885.04], ['बहस', T.bahas], ['है', 885.46]]} y={70} size={120} hl={[3, 4, 5]} hlCol={COL.gold} out={T.napoleon - 0.15} en="THAT TOO IS STILL ARGUED OVER" enAt={T.bahas} />

      {/* the Kremlin room: Napoleon waits */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={mos.x} ay={mos.y} tilt={c.tilt} push={0.07} truck={1.0} fx="embers" fxAmt={0.5}
        grade="contrast(1.06) saturate(0.9)"
        layers={[
          { src: PLATE('53'), x: -80, y: -60, w: 2120, depth: 20 },
          { src: IMG('54'), x: 830, y: 205, w: 560, depth: 120, filter: 'sepia(0.35) saturate(1.25) brightness(0.78) drop-shadow(14px 0 30px rgba(255,120,30,0.45))' },
        ]}>
        <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(10,14,30,0.35), transparent 45%, rgba(255,110,20,0.12))' }} />
      </Shot>
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          {/* the letter he waits for */}
          <div style={{ position: 'absolute', left: 1460, top: 230, opacity: win(t, T.sulah - 0.2, POP1 - 0.1, 0.3, 0.3), transform: `translateY(${Math.sin(t * 2.2) * 8}px) scale(${back(clamp01((t - T.sulah + 0.2) / 0.35))})`, textAlign: 'center' }}>
            <svg width={170} height={120} viewBox="0 0 170 120" style={{ filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.6))' }}>
              <rect x={6} y={10} width={158} height={100} rx={8} fill="#efe4cc" stroke="#7a6a4c" strokeWidth={3} />
              <path d="M8 14 L85 68 L162 14" stroke="#7a6a4c" strokeWidth={4} fill="none" />
              <circle cx={85} cy={70} r={15} fill={COL.russia} />
            </svg>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,0.9)' }}>सुलह का पैग़ाम?</div>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: 'rgba(255,255,255,0.75)' }}>AN OFFER OF PEACE?</div>
          </div>
          <Words t={t} words={[['नेपोलियन', T.napoleon], ['एक', 886.62], ['जले', T.jale], ['हुए', 887.2], ['शहर', T.shahar2], ['में', 887.68], ['बैठा', T.baitha]]} y={850} size={104} hl={[0, 2]} hlCol={FIRE} out={T.intezaar - 0.15} en="NAPOLEON SAT IN A BURNT-OUT CITY" enAt={T.jale} />
          <Words t={t} words={[['इंतज़ार', T.intezaar], ['करता', 888.66], ['रहा', 888.96]]} y={850} size={130} hl={[0]} hlCol={COL.gold} out={T.ki - 0.15} en="AND WAITED" enAt={T.intezaar + 0.2} />
          <Words t={t} words={[['कि', T.ki], ['अलेक्ज़ेंडर', T.alex], ['सुलह', T.sulah], ['का', 890.76], ['पैग़ाम', T.paigaam], ['भेजेगा', T.bhejega]]} y={850} size={100} hl={[1, 2, 4]} hlCol={COL.gold} out={POP1 - 0.05} en="FOR ALEXANDER TO SEND AN OFFER OF PEACE" enAt={T.sulah} />
          <AiTag o={win(t, POP0 + 0.4, POP1 - 0.2, 0.3, 0.2)} text="IMAGE" />
        </>
      )}

      {/* a month: the letter never comes */}
      <Pin c={c} lon={SPB[0]} lat={SPB[1]} o={win(t, POP1 + 0.4, 1e9, 0.4, 0.1)} hi="सेंट पीटर्सबर्ग" en="ST PETERSBURG · ALEXANDER" size={30} side="r" col="#fff" />
      <Pin c={c} lon={MOSCOW[0]} lat={MOSCOW[1]} o={win(t, POP1 + 0.4, 1e9, 0.4, 0.1)} hi="मॉस्को" en="MOSCOW · NAPOLEON" size={30} side="r" col={LILAC} />
      {t > T.ek - 0.2 && (
        <div style={{ position: 'absolute', left: env.x - 45, top: env.y - 34, opacity: win(t, T.ek - 0.2, 1e9, 0.3, 0.1) }}>
          <svg width={90} height={68} viewBox="0 0 170 120">
            <rect x={6} y={10} width={158} height={100} rx={8} fill="#efe4cc" stroke="#7a6a4c" strokeWidth={4} opacity={1 - 0.5 * never} />
            <path d="M8 14 L85 68 L162 14" stroke="#7a6a4c" strokeWidth={5} fill="none" opacity={1 - 0.5 * never} />
            {never > 0 && <path d="M10 10 L160 112 M160 10 L10 112" stroke={COL.russia} strokeWidth={14 * never} strokeLinecap="round" />}
          </svg>
        </div>
      )}
      {t > T.ek - 0.2 && (
        <div style={{ position: 'absolute', left: mos.x + 40, top: mos.y + 50, opacity: win(t, T.ek - 0.2, 1e9, 0.3, 0.1), padding: '6px 18px 4px', borderRadius: 10, background: 'rgba(12,14,18,0.9)', border: `2px solid ${LILAC}`, textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 40, color: '#fff', lineHeight: 1 }}>{dateStr}</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 12, letterSpacing: 4, color: LILAC }}>DAY {days} IN MOSCOW</div>
        </div>
      )}
      <div style={{ position: 'absolute', inset: 0, opacity: clamp01((t - T.october + 0.3) / 0.8) }}>
        <Atmos kind="snow" t={t} t0={T.october - 0.3} amt={0.5} />
      </div>
      <Words t={t} words={[['एक', T.ek], ['महीना', T.mahina], ['बीत', T.beet], ['गया', 893.09]]} y={70} size={130} hl={[0, 1]} hlCol={COL.gold} out={T.paigaam2 - 0.2} en="A MONTH WENT BY" enAt={T.mahina} />
      <Words t={t} words={[['पैग़ाम', T.paigaam2], ['कभी', T.kabhi], ['नहीं', T.nahin], ['आया', T.aaya]]} y={70} size={130} hl={[1, 2]} hlCol={COL.russia} out={T.october - 0.2} en="THE LETTER NEVER CAME" enAt={T.nahin} />
      <Words t={t} words={[['अक्टूबर', T.october]]} y={70} size={150} hl={[0]} hlCol={'#cfeaff'} />

      <YearTag v={1812} o={yearO} />
      <PrevEnd src="russia/fx/s44_end.jpg" t={t} t0={S45_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Moscow fire: AI video · Napoleon in the Kremlin: AI illustration`} />
    </AbsoluteFill>
  );
};
