import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, Pin, PrevEnd, Shade, Stat, Words, YearTag, alongR, camKeys, curve, drift, proj, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { ROUTE, Token, spriteH } from './S02';
import { Face } from './S25';
import { NameBox } from './S32';
import { NAPO } from './S39';

/** Scene 42 (13:36.96–14:09.62): "1812 ki garmiyon mein Napoleon ki sena sarhad ki nadi Neman paar karti hai. Saadhe chaar laakh
 * se zyada sainik, Europe ke kai deshon se. Itni badi sena Europe ne pehle kabhi nahin dekhi thi. Russian sainik unke lagbhag
 * aadhe the. Aamne-saamne ladte to haar tay thi. Russian sena peeche hat-ti gayi, har din, har hafte, aur andar. Napoleon ek
 * badi nirnayak ladaai chahta tha jo ek din mein sab khatm kar de. Par use mila ek lamba, thaka dene wala safar, Russia ke
 * andar aur andar. Aur Moscow…"
 * The Neman draws in blue and the Grande Armée (the Veo column, on the board) crosses it → a counter runs to 4.5 lakh while
 * rays pull in from a dozen countries → two bars: Russia's army is about half; face to face it loses → a red arrow keeps
 * retreating ahead of the violet line, month by month → the decisive battle Napoleon wants is a ring that keeps sliding
 * away → the road just gets longer, the kilometres climb, Moscow comes into view. */
export const S42_T0 = 816.96, S42_T1 = 849.62;
export const S42_DUR = S42_T1 - S42_T0;
const NEVER = 1e9;
const T = {
  garmi: 817.09, napoleon: 817.51, sena: 818.4, sarhad: 818.73, neman: 819.56, paar: 819.98, saadhe: 820.9, lakh: 821.88,
  sainik: 822.9, europe: 823.28, deshon: 824.36, itni: 824.92, kabhi: 827.2, russian: 828.28, aadhe: 830.0, aamne: 830.58,
  haar: 832.4, tay: 832.68, peeche: 833.6, har: 835.24, hafte: 836.52, andar: 837.5, napoleon2: 838.18, nirnayak: 839.44,
  jo: 840.85, ekdin: 841.25, khatm: 842.16, par: 842.95, lamba: 844.16, thaka: 844.8, safar: 845.9, russia: 846.26,
  andar2: 848.22, aur: 848.6, moscow: 849.18,
};
const VIOLET = '#7A4FE0', LILAC = '#B9A2F2', RIVER = '#5FB8FF';
const KOVNO: [number, number] = [23.9, 54.9];
const NEMAN = curve([[27.0, 53.75], [25.8, 53.92], [24.6, 53.72], [23.83, 53.68], [23.98, 54.0], [24.05, 54.4], [23.95, 54.63], [23.9, 54.9], [23.3, 55.07], [22.5, 55.07], [21.88, 55.08], [21.3, 55.27]], 60);
const ROAD = curve(ROUTE, 60);
const ROAD_KM = 903;   // haversine along ROUTE (Kovno → Moscow)
const NATIONS: [string, string, number, number][] = [
  ['फ़्रांस', 'FRANCE', 2.35, 48.86], ['हॉलैंड', 'HOLLAND', 4.9, 52.37], ['इटली', 'ITALY', 9.19, 45.46], ['स्विट्ज़रलैंड', 'SWITZERLAND', 7.45, 46.95],
  ['बवेरिया', 'BAVARIA', 11.58, 48.14], ['सैक्सनी', 'SAXONY', 13.74, 51.05], ['प्रशिया', 'PRUSSIA', 13.4, 52.52], ['ऑस्ट्रिया', 'AUSTRIA', 16.37, 48.21],
  ['वेस्टफ़ेलिया', 'WESTPHALIA', 9.5, 51.3], ['पोलैंड', 'POLAND', 21.0, 52.23],
];

// prettier-ignore
const KEYS: CK[] = [
  K(816.96, 25.0, 54.0, 5600, 31),    // where scene 41 ended
  K(818.7, 23.8, 54.72, 760, 36),     // the Neman at Kovno
  K(820.8, 23.8, 54.76, 600, 36),
  K(823.4, 14.5, 51.6, 4300, 30),     // from a dozen countries
  K(828.0, 16.0, 52.0, 4500, 30),
  K(833.4, 25.8, 54.7, 1800, 33),     // the retreat
  K(838.0, 29.2, 54.7, 1650, 33),
  K(842.8, 31.6, 54.9, 1750, 33),
  K(849.62, 35.2, 55.4, 1600, 33),    // toward Moscow
];

// how far the violet line has pushed along the road (0 = the Neman, 1 = Moscow)
const ADV: [number, number][] = [[833.6, 0], [838.0, 0.42], [842.9, 0.6], [848.6, 0.86], [849.62, 0.88]];
const advAt = (t: number) => {
  if (t <= ADV[0][0]) return 0;
  for (let i = 1; i < ADV.length; i++) if (t <= ADV[i][0]) { const [a, fa] = ADV[i - 1], [b, fb] = ADV[i]; return fa + (fb - fa) * inOut((t - a) / (b - a)); }
  return ADV[ADV.length - 1][1];
};
const MONTHS: [number, string, string][] = [[0, 'जून', 'JUNE'], [0.2, 'जुलाई', 'JULY'], [0.5, 'अगस्त', 'AUGUST'], [0.8, 'सितंबर', 'SEPTEMBER']];
const toLL = ([x, y]: [number, number]): [number, number] => [(x / 6378137) * (180 / Math.PI), (2 * Math.atan(Math.exp(y / 6378137)) - Math.PI / 2) * (180 / Math.PI)];
const indian = (n: number) => { const s = String(Math.round(n)); return s.length <= 3 ? s : `${s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${s.slice(-3)}`; };

export const S42: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S42_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.4);
  const zf = clamp01((c.mpp - 400) / 3000);

  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: 0.22 + 0.3 * zf, line: 0.9 },
    { rings: GEO.fr_allies1812, col: LILAC, o: 0.32 + 0.12 * zf, line: 0.6 },
    { rings: GEO.fr_empire1812, col: VIOLET, o: 0.45 + 0.15 * zf, line: 0.8 },
  ];
  const adv = advAt(t);
  const retreatO = win(t, T.peeche - 0.2, NEVER, 0.3, 0.1);
  const r0 = Math.min(1, adv + 0.035), r1 = Math.min(1, adv + 0.15 + 0.03 * Math.sin(t * 2.2));
  const RETREAT = curve(Array.from({ length: 7 }, (_, i) => toLL(alongR(ROAD, r0 + ((r1 - r0) * i) / 6))), 2);
  const lines: LineSpec[] = [
    { ring: NEMAN, f: inOut(clamp01((t - T.sarhad + 0.3) / 1.4)), col: RIVER, w: 9, glow: true, o: 1 },
    ...NATIONS.map(([, , lo, la], i) => ({
      ring: curve([[lo, la], [(lo + KOVNO[0]) / 2, (la + KOVNO[1]) / 2 + 1.2], KOVNO], 14),
      f: inOut(clamp01((t - T.europe + 0.1 - 0.11 * i) / 1.1)), col: i % 2 ? LILAC : VIOLET, w: 7, head: true, glow: true,
      o: win(t, T.europe - 0.2, T.russian - 0.2, 0.2, 0.5),
    }) as LineSpec),
    { ring: ROAD, f: adv, col: VIOLET, w: 16, glow: true, o: retreatO },
    { ring: RETREAT, f: 1, col: COL.russia, w: 14, head: true, glow: true, o: retreatO * (adv < 0.99 ? 1 : 0) },
  ];

  const kov = projLL(c, ...KOVNO);
  const head = proj(c, ...alongR(ROAD, Math.max(0.001, adv)));
  const tgt = proj(c, ...alongR(ROAD, Math.min(1, adv + 0.22 + 0.06 * clamp01((t - T.jo) / 2))));

  // the counter and the bars
  const cnt = 450000 * inOut(clamp01((t - T.saadhe + 0.1) / 1.9));
  const cntO = win(t, T.saadhe - 0.2, T.russian - 0.1, 0.2, 0.3);
  const barsO = win(t, T.russian - 0.2, T.peeche - 0.15, 0.3, 0.35);
  const ruW = 560 * inOut(clamp01((t - T.russian - 0.2) / 1.6));
  const clash = clamp01((t - T.aamne) / 1.0);
  const crack = clamp01((t - T.haar + 0.1) / 0.3);
  const shake = crack > 0 && crack < 1 ? Math.sin(t * 90) * 6 * (1 - crack) : 0;
  const stampK = clamp01((t - T.tay + 0.05) / 0.25);

  const month = MONTHS.filter(([a]) => adv >= a).pop()!;
  const colO = win(t, T.sarhad - 0.4, T.saadhe + 1.6, 0.4, 0.5);
  const crossU = inOut(clamp01((t - T.neman + 0.6) / 3.4));
  const marchO = win(t, T.par - 0.3, NEVER, 0.4, 0.1);
  const napO = win(t, T.napoleon2 - 0.3, T.par + 0.6, 0.25, 0.4), napK = clamp01((t - T.napoleon2 + 0.3) / 0.4);
  const ringO = win(t, T.nirnayak - 0.6, T.par + 0.4, 0.3, 0.35);
  const km = ROAD_KM * adv;

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the Neman and the crossing */}
      <MapLabel c={c} lon={22.0} lat={54.85} hi="नेमन नदी" en="THE NEMAN" size={34} col="#cfeaff" o={win(t, T.neman - 0.3, T.europe - 0.3, 0.3, 0.4)} />
      <Pin c={c} lon={KOVNO[0]} lat={KOVNO[1]} o={win(t, T.sarhad, T.europe - 0.3, 0.3, 0.4)} hi="कोवनो" en="KOVNO" size={26} side="r" col="#fff" />
      {[0, 1, 2].map((i) => {
        const u = clamp01(crossU - 0.12 * i);
        const lo = 23.25 + 1.25 * u, la = 54.66 + 0.12 * i + 0.02 * u;
        return <Token key={i} c={c} lon={lo} lat={la} src="russia/veo/french_column.webm" video ax={0.5} ay={0.86} o={colO * clamp01(u * 8 + 0.2)} hpx={spriteH(c.mpp) * (1 - 0.1 * i)} asp={16 / 9} startFrom={i * 40} />;
      })}
      <div style={{ position: 'absolute', left: kov.x + 150, top: kov.y + 60, opacity: win(t, T.neman, T.saadhe - 0.1, 0.3, 0.3), transform: `scale(${back(clamp01((t - T.neman) / 0.35))})`, transformOrigin: '0 0',
        padding: '6px 18px 4px', borderRadius: 10, background: 'rgba(12,14,18,0.88)', border: `2px solid ${RIVER}` }}>
        <div style={{ fontFamily: NUM, fontSize: 44, color: '#fff', lineHeight: 1 }}>24 जून 1812</div>
        <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 4, color: '#cfeaff' }}>THE GRANDE ARMÉE CROSSES</div>
      </div>
      <Words t={t} words={[['1812 की', 816.96], ['गर्मियों', T.garmi], ['में', 817.35], ['नेपोलियन', T.napoleon], ['की', T.sena - 0.15], ['सेना', T.sena]]} y={70} size={100} hl={[3, 5]} hlCol={LILAC} out={T.sarhad - 0.22} en="IN THE SUMMER OF 1812, NAPOLEON'S ARMY" enAt={T.napoleon} />
      <Words t={t} words={[['सरहद', T.sarhad], ['की', 819.18], ['नदी', 819.33], ['नेमन', T.neman], ['पार', T.paar], ['करती', 820.22], ['है', 820.4]]} y={70} size={104} hl={[3, 4]} hlCol={RIVER} out={T.saadhe - 0.25} en="CROSSES THE NEMAN, THE BORDER RIVER" enAt={T.neman} />

      {/* 4.5 lakh, from a dozen countries */}
      <Stat value={`${indian(cnt)}${cnt > 449000 ? '+' : ''}`} hi="सैनिक" en="SOLDIERS · THE GRANDE ARMÉE" o={cntO} pop={clamp01((t - T.saadhe + 0.2) / 0.35)} anchor="c" y={215} size={120} gold={cnt > 449000} />
      {NATIONS.map(([hi, en, lo, la], i) => (
        <MapLabel key={en} c={c} lon={lo} lat={la - 0.55} hi={hi} en={en} size={24} col="#fff" o={win(t, T.europe - 0.1 + 0.11 * i, T.russian - 0.2, 0.25, 0.5)} />
      ))}
      <Words t={t} words={[['साढ़े', T.saadhe], ['चार', 821.4], ['लाख', T.lakh], ['से', 822.32], ['ज़्यादा', 822.54], ['सैनिक', T.sainik]]} y={70} size={110} hl={[0, 1, 2]} hlCol={COL.gold} out={T.europe - 0.22} en="MORE THAN 450,000 SOLDIERS" enAt={T.lakh} />
      <Words t={t} words={[['यूरोप', T.europe], ['के', 823.86], ['कई', 824.02], ['देशों', T.deshon], ['से', 824.74]]} y={70} size={110} hl={[2, 3]} hlCol={LILAC} out={T.itni - 0.22} en="FROM MANY COUNTRIES OF EUROPE" enAt={T.deshon} />
      <Words t={t} words={[['इतनी', T.itni], ['बड़ी', 825.48], ['सेना', 825.84], ['यूरोप', 826.24], ['ने', 826.72], ['पहले', 826.9], ['कभी', T.kabhi], ['नहीं', 827.6], ['देखी', 827.82], ['थी', 828.06]]} y={70} size={92} hl={[1, 6, 7]} hlCol={COL.gold} out={T.russian - 0.22} en="EUROPE HAD NEVER SEEN AN ARMY THIS BIG" enAt={T.kabhi} />

      {/* about half: face to face, a sure defeat */}
      {barsO > 0 && (
        <>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(5,6,9,0.5)', opacity: barsO }} />
          <div style={{ position: 'absolute', left: 260, top: 330, width: 1400, opacity: barsO, transform: `translateX(${shake}px)` }}>
            {[
              { hi: 'नेपोलियन की सेना', en: "NAPOLEON'S ARMY", col: VIOLET, w: 1120 * inOut(clamp01((t - T.russian + 0.2) / 0.8)), val: '4.5 लाख+', dx: 0 },
              { hi: 'रूसी सेना', en: "RUSSIA'S ARMIES ON THE BORDER", col: COL.russia, w: ruW, val: 'लगभग आधी', dx: 0 },
            ].map((b, i) => {
              const push = i === 0 ? 70 * inOut(clash) : 0;
              return (
                <div key={i} style={{ marginBottom: 46 }}>
                  <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.2 }}>{b.hi}<span style={{ fontFamily: EN, fontSize: 14, letterSpacing: 4, color: 'rgba(255,255,255,0.6)', marginLeft: 16 }}>{b.en}</span></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 22, transform: `translateX(${push}px)` }}>
                    <div style={{ height: 92, width: b.w, borderRadius: 12, background: b.col, boxShadow: `0 0 30px ${b.col}88`, position: 'relative', overflow: 'hidden' }}>
                      {i === 1 && crack > 0 && (
                        <svg width={b.w} height={92} style={{ position: 'absolute', left: 0, top: 0 }}>
                          <path d={`M${b.w - 10} 0 L${b.w - 70} 34 L${b.w - 40} 52 L${b.w - 110} 92 M${b.w - 70} 34 L${b.w - 150} 40`} stroke="#0b0c0f" strokeWidth={6} fill="none" opacity={crack} />
                        </svg>
                      )}
                    </div>
                    <div style={{ fontFamily: i === 0 ? NUM : HI, fontWeight: 800, fontSize: 52, color: i === 0 ? '#e6dcff' : '#ffb3bd', opacity: clamp01((t - (i === 0 ? T.russian : T.aadhe - 0.2)) / 0.3) }}>{b.val}</div>
                  </div>
                </div>
              );
            })}
          </div>
          {stampK > 0 && (
            <div style={{ position: 'absolute', left: 820, top: 640, opacity: barsO, transform: `rotate(-9deg) scale(${2.2 - 1.2 * back(stampK)})`, padding: '8px 30px 2px', border: `6px solid ${COL.russia}`, borderRadius: 12, background: 'rgba(12,14,18,0.6)' }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 70, color: COL.russia, lineHeight: 1.1 }}>हार तय</div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 15, letterSpacing: 5, color: COL.russia, textAlign: 'center' }}>A SURE DEFEAT</div>
            </div>
          )}
        </>
      )}
      <Words t={t} words={[['रशियन', T.russian], ['सैनिक', 828.88], ['उनके', 829.3], ['लगभग', 829.58], ['आधे', T.aadhe], ['थे', 830.38]]} y={70} size={110} hl={[4]} hlCol={COL.russia} out={T.aamne - 0.22} en="RUSSIA'S SOLDIERS WERE ABOUT HALF AS MANY" enAt={T.aadhe} />
      <Words t={t} words={[['आमने-सामने', T.aamne], ['लड़ते', 831.6], ['तो', 832.0], ['हार', T.haar], ['तय', T.tay], ['थी', 833.16]]} y={70} size={110} hl={[3, 4]} hlCol={COL.russia} out={T.peeche - 0.22} en="FACE TO FACE, DEFEAT WAS CERTAIN" enAt={T.haar} />

      {/* the retreat; the battle that keeps slipping away; the long road */}
      <Pin c={c} lon={32.05} lat={54.78} o={win(t, T.napoleon2, NEVER, 0.4, 0.1)} hi="स्मोलेंस्क" en="SMOLENSK" size={24} side="l" col="#fff" />
      <Pin c={c} lon={37.62} lat={55.75} o={win(t, T.aur - 0.2, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={34} side="r" col={COL.gold} />
      {retreatO > 0 && (
        <div style={{ position: 'absolute', left: head.x - 70, top: head.y + 34, opacity: retreatO, padding: '4px 14px 2px', borderRadius: 8, background: 'rgba(12,14,18,0.88)', border: `2px solid ${LILAC}`, textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff', lineHeight: 1.1 }}>{month[1]}</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: LILAC }}>{month[2]} 1812</div>
        </div>
      )}
      {ringO > 0 && (
        <svg width={240} height={240} viewBox="0 0 240 240" style={{ position: 'absolute', left: tgt.x - 120, top: tgt.y - 120, opacity: ringO }}>
          <circle cx={120} cy={120} r={92} fill="rgba(122,79,224,0.12)" stroke="#fff" strokeWidth={5} strokeDasharray="16 12" transform={`rotate(${t * 40} 120 120)`} />
          <path d="M84 84 L156 156 M156 84 L84 156" stroke={COL.gold} strokeWidth={11} strokeLinecap="round" />
          <circle cx={84} cy={156} r={8} fill={COL.gold} /><circle cx={156} cy={156} r={8} fill={COL.gold} />
        </svg>
      )}
      {ringO > 0 && (
        <div style={{ position: 'absolute', left: tgt.x - 160, top: tgt.y + 112, width: 320, textAlign: 'center', opacity: ringO }}>
          <span style={{ display: 'inline-block', padding: '4px 14px 2px', borderRadius: 8, background: 'rgba(12,14,18,0.88)' }}>
            <span style={{ fontFamily: HI, fontWeight: 800, fontSize: 30, color: '#fff' }}>एक दिन में फ़ैसला?</span>
            <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: COL.gold }}>ONE DECISIVE BATTLE</div>
          </span>
        </div>
      )}
      <Face x={head.x - 40} y={head.y - 170} r={70} src={NAPO.src} w={NAPO.w} l={NAPO.l} tp={NAPO.tp} ring={VIOLET} o={napO} k={napK} />
      <NameBox x={head.x - 40} y={head.y - 170 + 78} hi="नेपोलियन" en="NAPOLEON" o={napO * clamp01((t - T.napoleon2) / 0.3)} />
      <Token c={c} lon={toLL(alongR(ROAD, Math.max(0, adv - 0.02)))[0]} lat={toLL(alongR(ROAD, Math.max(0, adv - 0.02)))[1]}
        src="russia/veo/french_column.webm" video ax={0.5} ay={0.86} o={marchO} hpx={spriteH(c.mpp) * 1.1} asp={16 / 9} startFrom={90} />
      {marchO > 0 && (
        <Stat value={`${indian(km)} km`} hi="नेमन से" en="FROM THE NEMAN, AND STILL NO BATTLE" o={marchO} pop={clamp01((t - T.par + 0.2) / 0.35)} anchor="c" y={215} size={84} />
      )}
      <Words t={t} words={[['रशियन', T.peeche], ['सेना', 833.88], ['पीछे', 834.28], ['हटती', 834.7], ['गई', 835.02]]} y={70} size={110} hl={[2, 3]} hlCol={COL.russia} out={T.har - 0.2} en="SO THE RUSSIAN ARMY KEPT FALLING BACK" enAt={834.28} />
      <Words t={t} words={[['हर', T.har], ['दिन', 835.74], ['हर', 836.32], ['हफ़्ते', T.hafte], ['और', 837.02], ['अंदर', T.andar]]} y={70} size={120} hl={[1, 3, 5]} hlCol={COL.russia} out={T.napoleon2 - 0.22} en="EVERY DAY, EVERY WEEK, DEEPER IN" enAt={T.andar} />
      <Words t={t} words={[['नेपोलियन', T.napoleon2], ['एक', 838.73], ['बड़ी', 839.0], ['निर्णायक', T.nirnayak], ['लड़ाई', 840.15], ['चाहता', 840.4], ['था', 840.71]]} y={70} size={100} hl={[3, 4]} hlCol={COL.gold} out={T.jo - 0.2} en="NAPOLEON WANTED ONE BIG DECISIVE BATTLE" enAt={T.nirnayak} />
      <Words t={t} words={[['जो', T.jo], ['एक', T.ekdin], ['दिन', 841.6], ['में', 841.75], ['सब', 841.96], ['ख़त्म', T.khatm], ['कर', 842.45], ['दे', 842.64]]} y={70} size={104} hl={[1, 2, 5]} hlCol={COL.gold} out={T.par - 0.2} en="TO SETTLE IT ALL IN A SINGLE DAY" enAt={841.6} />
      <Words t={t} words={[['पर', T.par], ['उसे', 843.2], ['मिला', 843.52], ['एक', 843.86], ['लंबा', T.lamba], ['थका', T.thaka], ['देने', 845.34], ['वाला', 845.62], ['सफ़र', T.safar]]} y={70} size={100} hl={[4, 5, 8]} hlCol={LILAC} out={T.russia - 0.2} en="INSTEAD HE GOT A LONG, EXHAUSTING MARCH" enAt={T.thaka} />
      <Words t={t} words={[['रशिया', T.russia], ['के', 846.96], ['अंदर', 847.14], ['और', 847.62], ['अंदर', T.andar2]]} y={70} size={120} hl={[2, 4]} hlCol={COL.russia} out={T.aur - 0.22} en="DEEPER AND DEEPER INTO RUSSIA" enAt={847.14} />
      <Words t={t} words={[['और', T.aur], ['मॉस्को', T.moscow]]} y={70} size={120} hl={[1]} hlCol={COL.gold} />

      <YearTag v={1812} />
      <AiTag o={Math.max(colO, marchO)} text="VIDEO" />
      <PrevEnd src="russia/fx/s41_end.jpg" t={t} t0={S42_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Napoleon: AI illustration · marching column: AI video`} />
    </AbsoluteFill>
  );
};
