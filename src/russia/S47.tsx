import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { AiTag, CK, CREDIT_MAP, Credit, FillSpec, GEO, IMG, K, LineSpec, MapBoard, MapLabel, PLATE, Pin, PrevEnd, Shade, Shot, Words, YearTag, camKeys, curve, drift, projLL, yearAt } from './Doc';
import { Ring } from './geo';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';
import { COL_OT, COL_SE } from './S17';
import { COL_AU, COL_PR } from './S37';
import { NameBox } from './S32';

/** Scene 47 (15:23.89–15:45.95): "Aur ab Russia ki baari thi. Russian sena Napoleon ke peeche-peeche poora Europe paar karti
 * hai, aur 1814 mein apne saathi deshon ke saath Paris mein daakhil hoti hai. Russia apni taaqat ki choti par tha. Yuddh se
 * pehle hi usne Sweden se Finland le liya tha, aur Turkon se Bessarabia. Yuddh ke baad Poland ka bada hissa bhi uske paas aa gaya."
 * The red arrow turns and chases the violet one west across Europe (Leipzig 1813) → Prussian and Austrian arrows join it
 * on Paris → Alexander I rides into Paris (the creator's GPT plate and rider layer stand up out of the board) → back on the
 * board, Russia at its height: Finland (1809), Bessarabia (1812) and Congress Poland (1815) wipe in one by one. */
export const S47_T0 = 923.89, S47_T1 = 945.95;
export const S47_DUR = S47_T1 - S47_T0;
const T = {
  aur: 923.89, ab: 924.38, baari: 925.56, russian: 925.98, napoleon: 927.15, peeche: 927.84, poora: 928.55, europe: 928.98,
  paar: 929.38, aur2: 930.04, y1814: 930.49, saathi: 931.93, deshon: 932.35, paris: 933.11, daakhil: 933.82, russia: 935.07,
  taaqat: 935.78, choti: 936.45, yuddh: 937.64, pehle: 938.13, sweden: 939.04, finland: 939.6, aur3: 940.6, turkon: 941.04,
  bessarabia: 941.58, yuddh2: 942.44, baad: 943.13, poland: 943.44, bada: 944.15, hissa: 944.51, paas: 945.35,
};
const VIOLET = '#7A4FE0';
const G = GEO as unknown as Record<string, Ring[]>;
const PARIS: [number, number] = [2.35, 48.86];
const POP0 = 932.75, POP1 = 936.0;
const CHASE = curve([[37.0, 55.3], [32.0, 54.8], [27.0, 54.5], [23.9, 54.6], [20.5, 52.6], [17.0, 52.0], [13.7, 51.05], [12.37, 51.34], [8.68, 50.11], [6.0, 49.4], [4.0, 48.95], [2.5, 48.86]], 80);
const FLEE = curve([[33.0, 55.4], [27.6, 54.9], [23.9, 54.95], [19.0, 53.6], [14.5, 52.0], [11.0, 51.0], [7.0, 49.6], [3.6, 49.0]], 60);
const PRUSSIA = curve([[13.4, 52.52], [9.6, 51.4], [6.2, 50.3], [3.4, 49.2]], 30);
const AUSTRIA = curve([[16.37, 48.21], [12.0, 48.0], [7.6, 47.6], [4.8, 48.2], [2.9, 48.7]], 30);
const PIECES: { key: string; hi: string; en: string; yr: string; at: number; lon: number; lat: number; from: string; col: string }[] = [
  { key: 'finland1809', hi: 'फ़िनलैंड', en: 'FINLAND · FROM SWEDEN', yr: '1809', at: T.finland, lon: 26.0, lat: 62.2, from: 'स्वीडन से', col: COL_SE },
  { key: 'bessarabia1812', hi: 'बेसराबिया', en: 'BESSARABIA · FROM THE OTTOMANS', yr: '1812', at: T.bessarabia, lon: 28.6, lat: 47.0, from: 'तुर्कों से', col: COL_OT },
  { key: 'congress1815', hi: 'पोलैंड', en: 'CONGRESS POLAND · 1815', yr: '1815', at: T.poland, lon: 20.6, lat: 52.3, from: 'युद्ध के बाद', col: COL.gold },
];

// prettier-ignore
const KEYS: CK[] = [
  K(923.89, 30.4, 55.05, 1420, 31),   // where scene 46 ended
  K(926.0, 26.0, 54.0, 2800, 30),     // the chase across Europe
  K(929.9, 13.0, 51.5, 3600, 30),
  K(932.0, 5.0, 49.6, 1500, 33),      // on Paris
  K(932.75, 2.5, 48.9, 700, 38),
  K(936.0, 2.5, 48.9, 750, 36),
  K(937.6, 26.0, 56.0, 6400, 29),     // Russia at its height
  K(940.3, 26.0, 58.5, 5000, 29),
  K(942.2, 27.0, 54.5, 5000, 29),
  K(945.95, 25.0, 55.5, 5800, 29),
];

export const S47: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S47_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.35);
  const zf = clamp01((c.mpp - 200) / 3000);

  const peak = clamp01((t - T.choti + 0.4) / 0.8);
  const fills: FillSpec[] = [
    { rings: GEO.era['1796'], col: COL.russia, o: 0.16 + 0.34 * zf + 0.12 * peak, line: 0.8 },
    { rings: GEO.fr_allies1812, col: '#B9A2F2', o: 0.3 * (1 - clamp01((t - T.paris) / 1.5)), line: 0.5 },
    { rings: GEO.fr_empire1812, col: VIOLET, o: 0.42 * (1 - clamp01((t - T.paris) / 1.5)), line: 0.7 },
    { rings: GEO.sweden1700, col: COL_SE, o: 0.14 * win(t, T.russia, 1e9, 0.6, 0.1), line: 0.4 },
    ...PIECES.map((p) => ({ rings: G[p.key], col: COL.russia, o: 0.7 * clamp01((t - p.at + 0.3) / 0.6), wipe: { lon: p.lon, lat: p.lat, g: clamp01((t - p.at + 0.3) / 0.9), R: 900000 }, line: 1.2 * clamp01((t - p.at + 0.3) / 0.6) }) as FillSpec),
  ];
  const lines: LineSpec[] = [
    { ring: FLEE, f: inOut(clamp01((t - T.russian + 0.6) / 4.2)), col: VIOLET, w: 12, head: true, glow: true, o: win(t, T.ab, POP0, 0.4, 0.4) },
    { ring: CHASE, f: inOut(clamp01((t - T.russian + 0.2) / 6.6)), col: COL.russia, w: 18, head: true, glow: true, o: win(t, T.baari - 0.4, POP0 + 0.2, 0.4, 0.4) },
    { ring: PRUSSIA, f: inOut(clamp01((t - T.saathi + 0.3) / 1.2)), col: COL_PR, w: 12, head: true, glow: true, o: win(t, T.saathi - 0.4, POP0 + 0.2, 0.3, 0.4) },
    { ring: AUSTRIA, f: inOut(clamp01((t - T.deshon + 0.3) / 1.2)), col: COL_AU, w: 12, head: true, glow: true, o: win(t, T.deshon - 0.4, POP0 + 0.2, 0.3, 0.4) },
    ...PIECES.flatMap((p) => G[p.key].map((ring) => ({ ring, f: inOut(clamp01((t - p.at + 0.2) / 0.8)), col: COL.gold, w: 5, glow: true, o: 1 }) as LineSpec)),
  ];
  const par = projLL(c, ...PARIS);
  const inShot = t > POP0 + 0.4 && t < POP1;
  const year = yearAt([[0, 1812], [T.poora, 1813], [T.y1814 - 0.2, 1814], [T.yuddh - 0.2, 1815]], t, 0.6);
  const yr = year;

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the chase */}
      <Pin c={c} lon={12.37} lat={51.34} o={win(t, T.europe - 0.2, POP0, 0.3, 0.3)} hi="लाइपज़िग · 1813" en="LEIPZIG, THE BATTLE OF NATIONS" size={26} side="r" col="#fff" />
      <Pin c={c} lon={PARIS[0]} lat={PARIS[1]} o={win(t, T.saathi - 0.4, POP0 + 0.1, 0.3, 0.2)} hi="पेरिस" en="PARIS" size={34} side="l" col={COL.gold} />
      <MapLabel c={c} lon={10.6} lat={53.0} hi="प्रशिया" en="PRUSSIA" size={26} col="#bcd2ff" o={win(t, T.saathi - 0.2, POP0, 0.3, 0.3)} />
      <MapLabel c={c} lon={13.0} lat={46.9} hi="ऑस्ट्रिया" en="AUSTRIA" size={26} col="#f0f0f6" o={win(t, T.deshon - 0.2, POP0, 0.3, 0.3)} />
      <Words t={t} words={[['और', T.aur], ['अब', T.ab], ['रशिया', 924.58], ['की', 925.44], ['बारी', T.baari], ['थी', 925.78]]} y={70} size={120} hl={[2, 4]} hlCol={COL.russia} out={T.russian - 0.15} en="NOW IT WAS RUSSIA'S TURN" enAt={T.baari} />
      <Words t={t} words={[['रशियन', T.russian], ['सेना', 926.78], ['नेपोलियन', T.napoleon], ['के', 927.64], ['पीछे-पीछे', T.peeche], ['पूरा', T.poora], ['यूरोप', T.europe], ['पार', T.paar], ['करती', 929.6], ['है', 929.93]]} y={70} size={90} hl={[0, 4, 6]} hlCol={COL.russia} out={T.aur2 - 0.15} en="THE RUSSIAN ARMY CHASES NAPOLEON ACROSS ALL OF EUROPE" enAt={T.peeche} />
      <Words t={t} words={[['और', T.aur2], ['1814', T.y1814], ['में', 931.25], ['अपने', 931.69], ['साथी', T.saathi], ['देशों', T.deshon], ['के', 932.73], ['साथ', 932.78]]} y={70} size={100} hl={[1, 4, 5]} hlCol={COL.gold} out={POP0 + 0.2} en="AND IN 1814, WITH ITS ALLIES" enAt={T.saathi} />

      {/* Alexander rides into Paris */}
      <Shot t={t} t0={POP0} t1={POP1} enter="popup" exit="fold" ax={par.x} ay={par.y} tilt={c.tilt} push={0.06} truck={1.2} fx="dust" fxAmt={0.3}
        grade="contrast(1.05) saturate(0.88)"
        layers={[
          { src: PLATE('55'), x: -100, y: -60, w: 2120, depth: 20 },
          { src: IMG('56'), x: 330, y: 330, w: 1180, depth: -140 },
        ]} />
      {t > POP0 && t < POP1 + 0.2 && (
        <>
          <NameBox x={720} y={250} hi="अलेक्ज़ेंडर I" en="ALEXANDER I IN PARIS · 31 MARCH 1814" o={win(t, POP0 + 0.5, POP1 - 0.1, 0.3, 0.3)} />
          <Words t={t} words={[['पेरिस', T.paris], ['में', 933.62], ['दाख़िल', T.daakhil], ['होती', 934.13], ['है', 934.4]]} y={850} size={120} hl={[0, 2]} hlCol={COL.gold} out={T.russia - 0.15} en="ENTERS PARIS" enAt={T.paris} />
          <Words t={t} words={[['रशिया', T.russia], ['अपनी', 935.42], ['ताक़त', T.taaqat]]} y={850} size={120} hl={[0, 2]} hlCol={COL.gold} out={POP1 + 0.1} enAt={T.taaqat} />
          <AiTag o={win(t, POP0 + 0.4, POP1 - 0.2, 0.3, 0.2)} text="IMAGE" />
        </>
      )}

      {/* at the height of its power: the pieces it added */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: win(t, T.choti - 0.2, T.yuddh - 0.1, 0.3, 0.3) }}>
        <span style={{ display: 'inline-block', padding: '8px 26px 4px', borderRadius: 12, background: 'rgba(12,14,18,0.86)', border: `3px solid ${COL.gold}`, transform: `scale(${back(clamp01((t - T.choti + 0.2) / 0.35))})`, boxShadow: '0 0 30px rgba(255,210,63,0.4)' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.1 }}>ताक़त की चोटी पर</div>
          <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 13, letterSpacing: 5, color: COL.gold }}>AT THE HEIGHT OF ITS POWER</div>
        </span>
      </div>
      {PIECES.map((p) => {
        const k = clamp01((t - p.at + 0.1) / 0.35);
        if (k <= 0) return null;
        const q = projLL(c, p.lon, p.lat);
        return (
          <div key={p.key} style={{ position: 'absolute', left: q.x - 110, top: q.y - 50, width: 220, textAlign: 'center', opacity: k, transform: `scale(${back(k)})` }}>
            <div style={{ display: 'inline-block', padding: '4px 14px 2px', borderRadius: 10, background: 'rgba(12,14,18,0.9)', border: `3px solid ${COL.russia}` }}>
              <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 34, color: '#fff', lineHeight: 1.1 }}>{p.hi} <span style={{ fontFamily: NUM, fontSize: 30, color: COL.gold }}>{p.yr}</span></div>
              <div style={{ fontFamily: EN, fontWeight: 800, fontSize: 11, letterSpacing: 3, color: 'rgba(255,255,255,0.75)' }}>{p.en}</div>
            </div>
          </div>
        );
      })}
      <Words t={t} words={[['ताक़त', T.taaqat], ['की', 936.22], ['चोटी', T.choti], ['पर', 936.89], ['था', 937.09]]} y={70} size={130} hl={[0, 2]} hlCol={COL.gold} out={T.yuddh - 0.15} en="RUSSIA WAS AT THE HEIGHT OF ITS POWER" enAt={T.choti} />
      <Words t={t} words={[['युद्ध', T.yuddh], ['से', 937.96], ['पहले', T.pehle], ['ही', 938.49], ['उसने', 938.69], ['स्वीडन', T.sweden], ['से', 939.42], ['फ़िनलैंड', T.finland], ['ले', 939.98], ['लिया', 940.18], ['था', 940.38]]} y={70} size={90} hl={[5, 7]} hlCol={COL.gold} out={T.aur3 - 0.15} en="EVEN BEFORE THE WAR IT HAD TAKEN FINLAND FROM SWEDEN" enAt={T.finland} />
      <Words t={t} words={[['और', T.aur3], ['तुर्कों', T.turkon], ['से', 941.4], ['बेसराबिया', T.bessarabia]]} y={70} size={120} hl={[1, 3]} hlCol={COL.gold} out={T.yuddh2 - 0.15} en="AND BESSARABIA FROM THE OTTOMANS" enAt={T.bessarabia} />
      <Words t={t} words={[['युद्ध', T.yuddh2], ['के', 942.98], ['बाद', T.baad], ['पोलैंड', T.poland], ['का', 944.04], ['बड़ा', T.bada], ['हिस्सा', T.hissa], ['भी', 944.82], ['उसके', 945.0], ['पास', T.paas], ['आ गया', 945.62]]} y={70} size={90} hl={[3, 5, 6]} hlCol={COL.gold} en="AFTER THE WAR, MOST OF POLAND CAME TO IT TOO" enAt={T.poland} />

      <YearTag v={yr} o={inShot ? 0 : 1} />
      <PrevEnd src="russia/fx/s46_end.jpg" t={t} t0={S47_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified · Alexander I in Paris: AI illustration`} />
    </AbsoluteFill>
  );
};
