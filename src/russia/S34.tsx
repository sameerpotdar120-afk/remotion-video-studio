import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Clip, Credit, K, MapBoard, MapLabel, Pin, PrevEnd, Shade, Words, YearTag, camKeys, drift, projLL, yearAt } from './Doc';
import { COL, clamp01, inOut, rnd, useFonts, win } from './Kit';
import { COL_OT } from './S17';
import { ShipIcon } from './S28';

/** Scene 34 (10:08.67–10:30.16): "(1770) ki garmiyon ki ek raat. Turkish beda Chesma ki ek tang khadi mein khada hai. Aur
 * Russians, jalte hue jahaaz seedhe khadi mein chhod dete hain. Turkish jahaaz bahut paas-paas khade the. Aag ek jahaaz se
 * doosre, doosre se teesre mein phailti gayi. Aur subah hone tak lagbhag poora Turkish beda jal kar khatam ho chuka tha. 1774…"
 * The camera drops from the Mediterranean into the strait between Chios and Chesma as night falls on the board → the Ottoman
 * fleet packed into the narrow bay, the Russian line outside → four fire-ships drift in → V12: the map rises into the
 * harbour at night and the ships burn → back on the board the flames hop from ship to ship across the bay → dawn: every
 * Ottoman ship is a black wreck → the year turns to 1774. */
export const S34_T0 = 608.67, S34_T1 = 630.16;
export const S34_DUR = S34_T1 - S34_T0;
const NEVER = 1e9;
const T = {
  ki: 608.67, garmi: 608.84, ek: 609.49, raat: 609.75, turkish: 610.44, beda: 610.84, chesma: 611.18, tang: 612.11,
  khadi: 612.58, khada: 613.02, aur: 613.75, russians: 613.92, jalte: 614.4, jahaaz: 615.3, seedhe: 615.96, khadi2: 616.42,
  chhod: 616.92, turkish2: 617.56, jahaaz2: 618.22, bahut: 618.67, paas: 619.16, khade: 619.65, aag: 620.22, ek2: 620.75,
  jahaaz3: 621.15, doosre: 621.65, doosre2: 622.07, teesre: 622.96, phailti: 623.47, aur2: 624.25, subah: 624.44,
  hone: 624.76, tak: 625.05, lagbhag: 625.27, poora: 625.96, turkish3: 626.44, beda3: 626.87, jal: 627.24, khatam: 627.93,
  y1774: 629.24,
};
const CLIP0 = 616.7, CLIP1 = 621.9;
const BAY: [number, number] = [26.293, 38.3245];

// prettier-ignore
const KEYS: CK[] = [
  K(608.67, 24.5, 39.2, 4000, 32),    // where scene 33 ended
  K(610.3, 26.24, 38.34, 60, 40),
  K(612.5, 26.292, 38.325, 2.4, 46),    // the bay
  K(613.9, 26.282, 38.326, 3.4, 46),   // the Russian line outside
  K(616.7, 26.293, 38.325, 1.9, 50),    // dive into the bay
  K(621.9, 26.293, 38.325, 2.0, 48),
  K(624.4, 26.292, 38.325, 2.3, 46),
  K(628.4, 26.29, 38.325, 2.8, 44),
  K(630.16, 26.1, 38.55, 700, 36),
];

// the Ottoman fleet packed in the bay (illustrative), and the Russian line outside
const OT: [number, number][] = Array.from({ length: 16 }, (_, i): [number, number] => [26.2875 + 0.0032 * (i % 4) + 0.0012 * rnd(i + 3), 38.3205 + 0.0022 * Math.floor(i / 4) + 0.0008 * rnd(i + 9)]);
const RU: [number, number][] = [[26.268, 38.316], [26.267, 38.321], [26.266, 38.326], [26.266, 38.331], [26.267, 38.336]];
const FIRESHIPS: [[number, number], [number, number]][] = [
  [[26.27, 38.319], [26.289, 38.321]], [[26.27, 38.325], [26.288, 38.325]], [[26.27, 38.331], [26.289, 38.328]], [[26.271, 38.314], [26.287, 38.319]],
];
// when each Ottoman ship catches: from the bay mouth (west) inwards
const IGN = OT.map(([lon], i) => 621.0 + (lon - 26.2875) * 230 + rnd(i + 21) * 0.4);

const Flame: React.FC<{ x: number; y: number; s: number; t: number; i: number; o: number }> = ({ x, y, s, t, i, o }) => {
  if (o <= 0 || s <= 0) return null;
  const fl = 1 + 0.12 * Math.sin(t * 17 + i * 2.1) + 0.08 * Math.sin(t * 29 + i);
  return (
    <svg width={80} height={100} viewBox="0 0 80 100" style={{ position: 'absolute', left: x - 40 * s, top: y - 92 * s, width: 80 * s, height: 100 * s, opacity: o, transform: `scaleY(${fl})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 0 14px rgba(255,140,30,0.9))' }}>
      <path d="M40 98 C14 98 8 74 20 56 C26 66 30 66 30 58 C30 40 40 30 44 8 C58 30 72 46 70 70 C68 90 56 98 40 98 Z" fill="#ff7a1a" />
      <path d="M40 96 C28 96 24 82 32 70 C36 76 40 74 40 66 C46 74 54 82 52 90 C50 95 46 96 40 96 Z" fill="#ffd34a" />
    </svg>
  );
};

export const S34: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S34_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);

  const night = clamp01((t - T.ek) / 1.0) * (1 - 0.85 * clamp01((t - T.subah) / 1.8));
  const otO = win(t, T.turkish - 0.2, T.y1774, 0.4, 0.4);
  const ruO = win(t, T.russians - 0.4, T.y1774, 0.4, 0.4);
  const dawn = clamp01((t - T.subah) / 1.8);
  const bay = projLL(c, ...BAY);
  const year = yearAt([[0, 1770], [T.y1774 - 0.1, 1774]], t, 0.6);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={[]} lines={[]} />
      <Shade c={c} />
      {/* night falls on the board */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(4,8,26,0.9), rgba(6,12,30,0.75))', opacity: 0.72 * night, mixBlendMode: 'multiply' }} />

      <MapLabel c={c} lon={26.05} lat={38.38} hi="ख़ियोस" en="CHIOS" size={30} o={win(t, T.turkish, CLIP0, 0.4, 0.3)} />
      <Pin c={c} lon={26.304} lat={38.3235} o={win(t, T.chesma - 0.2, CLIP0, 0.3, 0.3)} hi="चेश्मा" en="ÇEŞME" size={28} side="r" />
      <MapLabel c={c} lon={26.293} lat={38.3335} hi="चेश्मा की खाड़ी" en="THE BAY OF CHESMA" size={26} col={COL.gold} o={win(t, T.tang - 0.1, T.aur, 0.3, 0.3)} />

      {/* the fleets */}
      {OT.map(([lon, lat], i) => {
        const p = projLL(c, lon, lat);
        const burnt = clamp01((t - T.subah - 0.2 - i * 0.05) / 1.0);
        const col = burnt > 0 ? `rgb(${Math.round(255 - 215 * burnt)},${Math.round(140 - 105 * burnt)},${Math.round(60 - 30 * burnt)})` : COL_OT;
        const k = clamp01((t - T.beda + 0.2 - i * 0.03) / 0.3);
        return <div key={i} style={{ position: 'absolute', left: 0, top: 0, opacity: k, transform: `translateY(${(1 - inOut(k)) * 16}px)` }}><ShipIcon x={p.x} y={p.y} col={col} o={otO} s={1.1} /></div>;
      })}
      {RU.map(([lon, lat], i) => {
        const p = projLL(c, lon, lat);
        const k = clamp01((t - T.russians + 0.3 - i * 0.05) / 0.3);
        return <div key={i} style={{ position: 'absolute', left: 0, top: 0, opacity: k }}><ShipIcon x={p.x} y={p.y} col={COL.russia} o={ruO} s={1.0} /></div>;
      })}
      {/* four fire-ships drift into the bay */}
      {FIRESHIPS.map(([a, b], i) => {
        const u = inOut(clamp01((t - T.jalte - i * 0.2) / 2.2));
        if (t < T.jalte - 0.1 || t > T.aag) return null;
        const p = projLL(c, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u);
        return (
          <React.Fragment key={i}>
            <ShipIcon x={p.x} y={p.y} col="#3a2a1a" o={1} s={0.75} />
            <Flame x={p.x} y={p.y - 18} s={0.55} t={t} i={i} o={clamp01((t - T.jalte + 0.1 - i * 0.2) / 0.3)} />
          </React.Fragment>
        );
      })}
      {/* the fire spreads ship to ship; by dawn it is out */}
      {OT.map(([lon, lat], i) => {
        const p = projLL(c, lon, lat);
        const k = clamp01((t - IGN[i]) / 0.4) * (1 - clamp01((t - T.hone - i * 0.05) / 1.2));
        return <Flame key={i} x={p.x} y={p.y - 30} s={0.75 * k * 1.1} t={t} i={i} o={k} />;
      })}
      {dawn > 0 && OT.map(([lon, lat], i) => {
        const p = projLL(c, lon, lat), s = clamp01((t - T.subah - i * 0.05) / 1.2);
        return <div key={`s${i}`} style={{ position: 'absolute', left: p.x - 30, top: p.y - 110 - 40 * s, width: 60, height: 90, borderRadius: 40, background: 'radial-gradient(rgba(40,40,44,0.6), rgba(40,40,44,0))', opacity: s * (1 - clamp01((t - T.y1774) / 0.6)), transform: `scale(${1 + s})` }} />;
      })}

      <Clip T0={S34_T0} t={t} t0={CLIP0} t1={CLIP1} src="russia/veo/V12.mp4" from={1.2} rate={1.15} enter="dive" exit="dive" ax={bay.x} ay={bay.y} tilt={c.tilt} grade="contrast(1.06) saturate(0.95)" />
      <AiTag o={win(t, CLIP0 + 0.3, CLIP1, 0.3, 0.3)} text="VIDEO" />

      <Words t={t} words={[['1770', T.ki - 0.3], ['की', T.ki], ['गर्मियों', T.garmi], ['की', T.ek - 0.14], ['एक', T.ek], ['रात', T.raat]]} y={70} size={104} hl={[0, 5]} hlCol={COL.gold} out={T.turkish - 0.05} en="ONE SUMMER NIGHT IN 1770" enAt={T.raat} />
      <Words t={t} words={[['तुर्किश', T.turkish], ['बेड़ा', T.beda], ['चेश्मा', T.chesma], ['की', T.chesma + 0.5], ['एक', T.chesma + 0.7], ['तंग', T.tang], ['खाड़ी', T.khadi], ['में', T.khada - 0.11], ['खड़ा', T.khada], ['है', T.khada + 0.23]]} y={70} size={90} hl={[2, 5, 6]} hlCol={COL.gold} out={T.aur - 0.05} en="THE TURKISH FLEET LIES IN THE NARROW BAY OF CHESMA" enAt={T.tang} />
      <Words t={t} words={[['और', T.aur], ['रशियन्स', T.russians], ['जलते', T.jalte], ['हुए', 615.1], ['जहाज़', T.jahaaz], ['सीधे', T.seedhe], ['खाड़ी', T.khadi2], ['में', 616.76], ['छोड़', T.chhod], ['देते', 617.22], ['हैं', 617.44]]} y={70} size={86} hl={[2, 4]} hlCol="#ff8a2a" out={T.turkish2 - 0.05} en="THE RUSSIANS SEND BURNING SHIPS STRAIGHT INTO THE BAY" enAt={T.jalte} />
      <Words t={t} words={[['तुर्किश', T.turkish2], ['जहाज़', T.jahaaz2], ['बहुत', T.bahut], ['पास-पास', T.paas], ['खड़े', T.khade], ['थे', 619.93]]} y={880} size={90} hl={[3]} hlCol="#ff8a2a" out={T.aag - 0.05} en="THE TURKISH SHIPS WERE PACKED CLOSE TOGETHER" enAt={T.paas} />
      <Words t={t} words={[['आग', T.aag], ['एक', T.ek2], ['जहाज़', T.jahaaz3], ['से', 621.47], ['दूसरे', T.doosre]]} y={880} size={96} hl={[0]} hlCol="#ff8a2a" out={T.doosre2 - 0.05} en="THE FIRE JUMPED FROM ONE SHIP TO THE NEXT" enAt={T.aag + 0.1} />
      <Words t={t} words={[['दूसरे', T.doosre2], ['से', 622.78], ['तीसरे', T.teesre], ['में', 623.35], ['फैलती', T.phailti], ['गई', 623.82]]} y={70} size={100} hl={[4]} hlCol="#ff8a2a" out={T.aur2 - 0.28} en="AND ON TO THE NEXT" enAt={T.teesre} />
      <Words t={t} words={[['और', T.aur2], ['सुबह', T.subah], ['होने', T.hone], ['तक', T.tak]]} y={70} size={110} hl={[1]} hlCol={COL.gold} out={T.lagbhag - 0.05} en="AND BY MORNING" enAt={T.subah} />
      <Words t={t} words={[['लगभग', T.lagbhag], ['पूरा', T.poora], ['तुर्किश', T.turkish3], ['बेड़ा', T.beda3], ['जल', T.jal], ['कर', 627.69], ['ख़त्म', T.khatam], ['हो', 628.27], ['चुका', 628.4], ['था', 628.64]]} y={70} size={88} hl={[3, 4, 6]} hlCol={COL.russia} out={T.y1774 - 0.05} en="ALMOST THE WHOLE TURKISH FLEET HAD BURNED" enAt={T.jal} />
      <Words t={t} words={[['1774', T.y1774]]} y={70} size={110} hl={[0]} hlCol={COL.gold} en="1774" enAt={NEVER} />

      <YearTag v={year} o={win(t, S34_T0, CLIP0, 0.01, 0.3) + win(t, CLIP1 + 0.2, NEVER, 0.3, 0.1)} />
      <PrevEnd src="russia/fx/s33_end.jpg" t={t} t0={S34_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · ship positions illustrative · night of 6–7 July 1770`} />
    </AbsoluteFill>
  );
};
