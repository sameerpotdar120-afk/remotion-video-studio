import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, ASP, CK, CREDIT_MAP, Clip, Credit, GEO, IMG, K, LineSpec, MapBoard, MapCard, Pin, PrevEnd, RouteTok, Shade, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, back, clamp01, easeOut, inOut, rnd, useFonts, win } from './Kit';

/** Scene 10 (1:50.31–2:03.05): "Par tab wo hota hai jiski kisi ko ummeed nahin thi. Na koi raja... aam log uth khade
 * hote hain, ek jan-sena banti hai, aur Poles ko Moscow se baahar nikaal deti hai. 1613..."
 * The cracked board; one spark of hope at Nizhny Novgorod → "न कोई राजा" → ordinary people light up across the land
 * and gather → Minin and Pozharsky rise out of Nizhny Novgorod → the militia (Veo) stands up out of the board → their
 * road to Moscow; the hussar rides back out west → the red comes back over the land → 1613. */
export const S10_T0 = 110.31, S10_T1 = 123.05;
export const S10_DUR = S10_T1 - S10_T0;
const COL_PL = '#4C7BD9', COL_SE = '#F2C14E', COL_DIM = '#23262c', NEVER = 1e9;
const T = { par: 110.31, jiski: 111.76, ummeed: 112.62, na: 113.85, raja: 114.15, aam: 115.76, log: 116.31, uth: 116.67, ek: 117.47, jan: 117.95, sena: 118.24, aur: 119.36, poles: 119.55, moscow: 120.18, baahar: 121.04, nikaal: 121.44, y1613: 122.36 };
const NN: [number, number] = [44.0, 56.33], MOS: [number, number] = [37.62, 55.75];
const CLIP0 = 117.4, CLIP1 = 119.25;

// prettier-ignore
const KEYS: CK[] = [
  K(110.31, 37.0, 56.3, 6600, 26),    // where scene 9 ended
  K(112.6, 41.5, 56.6, 3900, 33),     // the spark at Nizhny Novgorod
  K(116.6, 41.8, 56.4, 3300, 36),
  K(119.5, 40.6, 56.2, 3200, 35),
  K(121.6, 38.5, 56.0, 3900, 32),     // the Poles ride out west
  K(123.05, 38.5, 56.0, 4300, 31),
];
const MARCH = curve([[44.0, 56.33], [41.6, 57.3], [39.9, 57.63], [38.6, 56.7], [37.7, 55.85]]);
const OUT = curve([[37.62, 55.75], [35.0, 55.3], [32.0, 54.9], [28.0, 54.4]]);

export const S10: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S10_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.6);
  const nn = projLL(c, ...NN), mos = projLL(c, ...MOS);

  const back_ = clamp01((t - 121.55) / 0.8);         // the red returns
  const fills = [
    { rings: GEO.era['1613'], col: COL_DIM, o: 0.4 * (1 - back_), line: 0.3 },
    { rings: GEO.era['1613'], col: COL.russia, o: 0.5 * back_, wipe: { lon: MOS[0], lat: MOS[1], g: (t - 121.55) / 0.9, R: 5e6 }, line: 0.85 },
    { rings: GEO.plc1610, col: COL_PL, o: 0.6, line: 0.9 },
    { rings: GEO.sweden1610, col: COL_SE, o: 0.6, line: 0.9 },
  ];
  const march = inOut((t - T.aur + 0.15) / 1.3);
  const lines: LineSpec[] = [
    { ring: MARCH, f: march, col: COL.gold, w: 11, head: true, o: win(t, T.aur - 0.15, NEVER, 0.05, 0.1) },
    { ring: OUT, f: inOut((t - T.baahar + 0.1) / 1.0), col: COL_PL, w: 8, dash: '6 14', head: true, o: win(t, T.baahar - 0.1, NEVER, 0.05, 0.1) },
  ];

  // hope: one spark, then ordinary people lighting up all over the land and gathering at Nizhny Novgorod
  const spark = win(t, T.ummeed - 0.2, CLIP0, 0.3, 0.3);
  const gather = inOut((t - T.uth) / 0.9);
  const people = Array.from({ length: 70 }, (_, i) => {
    const lon = 36.5 + rnd(i) * 14, lat = 54.2 + rnd(i + 50) * 5.2;
    const p = projLL(c, lon, lat);
    const at = T.aam - 0.1 + rnd(i + 90) * 0.7;
    const k = clamp01((t - at) / 0.25);
    const q = gather * (0.85 + 0.15 * rnd(i + 7));
    return { x: p.x + (nn.x - p.x) * q, y: p.y + (nn.y - p.y) * q, k, o: k * (1 - clamp01((t - CLIP0) / 0.25)) };
  });
  const poleO = win(t, S10_T0, T.baahar + 1.1, 0.01, 0.4);
  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} night={0.35 * (1 - back_)} />
      <Shade c={c} />

      {spark > 0 && (
        <div style={{ position: 'absolute', left: nn.x - 90, top: nn.y - 90, width: 180, height: 180, borderRadius: 90, opacity: spark,
          background: 'radial-gradient(closest-side, rgba(255,226,140,0.95), rgba(255,190,60,0.45) 40%, rgba(255,190,60,0) 100%)', transform: `scale(${0.6 + 0.4 * back(clamp01((t - T.ummeed + 0.2) / 0.4)) + 0.06 * Math.sin(t * 6)})` }} />
      )}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {people.map((p, i) => p.o > 0 && <circle key={i} cx={p.x} cy={p.y} r={4 + 2 * rnd(i + 3)} fill="#fff4d6" opacity={p.o} style={{ filter: 'drop-shadow(0 0 4px rgba(255,210,63,0.9))' }} />)}
      </svg>
      <Pin c={c} lon={NN[0]} lat={NN[1]} o={win(t, T.ummeed, T.log - 0.2, 0.3, 0.2) + win(t, CLIP1, NEVER, 0.3, 0.1)} hi="निज़नी नोवगोरोद" en="NIZHNY NOVGOROD" size={34} side="r" />
      <Pin c={c} lon={MOS[0]} lat={MOS[1]} o={win(t, T.poles - 0.3, NEVER, 0.3, 0.1)} hi="मॉस्को" en="MOSCOW" size={34} side="c" />

      <Words t={t} words={[['न', T.na], ['कोई', T.na + 0.1], ['राजा', T.raja]]} y={70} size={96} hl={[2]} out={T.aam - 0.45} en="NO TSAR TO LEAD THEM" enAt={T.raja + 0.2} />
      <Words t={t} words={[['आम', T.aam], ['लोग', T.log]]} y={70} size={96} out={CLIP0 - 0.05} en="ORDINARY PEOPLE" enAt={T.log + 0.1} />

      {/* the men who raised the militia */}
      <MapCard src={IMG('10')} asp={ASP('10')} t={t} t0={T.log - 0.1} t1={CLIP0 - 0.15} x={nn.x + 140} bottom={nn.y - 70} h={300} wmul={1.75} hi="मिनिन और पोझार्स्की" en="KUZMA MININ & PRINCE DMITRY POZHARSKY" />

      {/* the Poles in Moscow: the hussar holds the city, then rides back out west */}
      <RouteTok c={c} ring={OUT} f={0.27 + inOut((t - T.baahar) / 1.1) * 0.69} src={IMG('09')} asp={ASP('09')} h={120} o={poleO} />

      {/* the militia (Veo) stands up out of Nizhny Novgorod and folds back */}
      <Clip T0={S10_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V03.mp4" from={0.5} enter="popup" exit="fold" ax={nn.x} ay={nn.y} tilt={c.tilt} grade="contrast(1.04) saturate(0.9)" />
      {t > CLIP0 + 0.35 && t < CLIP1 + 0.1 && (
        <div style={{ position: 'absolute', left: 110, top: 110, opacity: win(t, T.jan - 0.1, CLIP1 - 0.15, 0.2, 0.2) }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 120, lineHeight: 1, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.65)' }}>
            जन <span style={{ color: COL.gold, opacity: clamp01((t - T.sena) / 0.2) }}>सेना</span>
          </div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 26, letterSpacing: 8, color: 'rgba(255,255,255,0.92)', marginTop: 8, opacity: clamp01((t - T.sena - 0.1) / 0.3) }}>THE PEOPLE'S MILITIA · 1612</div>
        </div>
      )}

      <YearTag v={1612 + easeOut((t - T.y1613) / 0.35)} o={win(t, T.aur, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s09_end.jpg" t={t} t0={S10_T0} dur={0.3} />
      <AiTag o={Math.max(win(t, T.log - 0.1, CLIP1 + 0.2, 0.3, 0.3), poleO)} text={t > CLIP0 && t < CLIP1 ? 'VIDEO' : 'IMAGE'} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Minin and Pozharsky, hussar: AI illustration · militia: AI video`} />
    </AbsoluteFill>
  );
};
