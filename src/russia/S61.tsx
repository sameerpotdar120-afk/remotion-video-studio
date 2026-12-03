import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { CK, CREDIT_MAP, Credit, FillSpec, GEO, K, LineSpec, MapBoard, MapLabel, PrevEnd, Shade, Stat, Words, YearTag, camKeys, curve, drift, projLL } from './Doc';
import { COL, EN, HI, NUM, back, clamp01, inOut, useFonts, win } from './Kit';

/** Scene 61 (20:33.49–20:55.29): "Sadi ke aakhir tak Russian Empire kareeb 2 crore 30 laakh varg kilometre mein phail chuka
 * tha. Duniya ki zameen ka kareeb chhatha hissa. Us waqt ye ek tukde mein phaila duniya ka sabse bada desh tha. British
 * Empire isse bada tha, par uski colonies poori duniya mein bikhri hui thin. Russia ek hi zameen par, ek hi naksha tha. 1897 [mein...]"
 * From Alaska the camera pulls out over the whole empire (1914 outline), the area counts up → out to the world: a pie, one
 * slice in six red → Russia glows as one piece, "the largest country in one piece" → the British Empire (c. 1900, simplified)
 * spreads from London in pink, lines out to Canada, India, the Cape and Australia: scattered → Britain dims, Russia, one
 * block of land, holds → "1897" (the census year, scene 62 goes on: "...mein Empire ki pehli janganana"). */
export const S61_T0 = 1233.49, S61_T1 = 1255.29;
export const S61_DUR = S61_T1 - S61_T0;
const T = {
  sadi: 1233.49, aakhir: 1234.44, empire: 1235.53, kareeb: 1236.0, crore: 1236.71, laakh: 1237.45, varg: 1237.95, km: 1238.15,
  phail: 1238.91, duniya: 1239.9, zameen: 1240.48, chhatha: 1241.46, hissa: 1241.9, us: 1242.64, ek: 1243.5, tukde: 1243.82,
  sabse: 1245.24, bada: 1245.75, desh: 1246.07, british: 1246.49, bemp: 1247.07, isse: 1247.56, bada2: 1247.85, par: 1248.35,
  colonies: 1248.95, poori: 1249.47, bikhri: 1250.38, russia: 1250.98, ek2: 1251.82, zameen2: 1252.45, ek3: 1253.02, naksha: 1253.62,
  y1897: 1254.09,
};
const NEVER = 99999;
const LONDON: [number, number] = [-0.13, 51.5];
const TO = [
  { p: [[-0.13, 51.5], [-35, 58], [-75.7, 45.4]], hi: 'कनाडा', en: 'CANADA', at: 1249.5 },
  { p: [[-0.13, 51.5], [40, 42], [77.2, 28.6]], hi: 'भारत', en: 'INDIA', at: 1249.75 },
  { p: [[-0.13, 51.5], [0, 5], [18.4, -33.9]], hi: 'केप', en: 'CAPE COLONY', at: 1250.0 },
  { p: [[-0.13, 51.5], [75, 5], [151.2, -33.9]], hi: 'ऑस्ट्रेलिया', en: 'AUSTRALIA', at: 1250.25 },
].map((r) => ({ ...r, ring: curve(r.p as [number, number][], 40) }));

// prettier-ignore
const KEYS: CK[] = [
  K(1233.49, 197.0, 60.0, 5300, 28),  // where scene 60 ended: Alaska
  K(1235.6, 104.0, 57.0, 15000, 18),  // the whole empire
  K(1239.4, 102.0, 56.5, 14500, 18),
  K(1241.2, 32.0, 24.0, 24500, 8),   // the world
  K(1253.9, 34.0, 24.0, 23800, 8),
  K(1255.29, 80.0, 52.0, 15500, 14),  // back onto Russia: 1897, the census
];

const fmtIN = (n: number) => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last = s.slice(-3), rest = s.slice(0, -3); return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; };

export const S61: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = S61_T0 + f / fps;
  const c = drift(camKeys(KEYS, t), t, 0.3);
  const brO = win(t, T.british - 0.1, NEVER, 0.3, 0.1);
  const brDim = 1 - 0.7 * clamp01((t - T.russia) / 0.6);
  const glow = win(t, T.ek - 0.1, T.british, 0.3, 0.5) + win(t, T.russia, T.y1897, 0.3, 0.5);

  const fills: FillSpec[] = [
    { rings: GEO.russia1914, col: COL.russia, o: 0.52 * (1 + 0.45 * glow * (0.6 + 0.4 * Math.sin(t * 6))), line: 0.8 + 1.6 * glow },
    { rings: GEO.alaska, col: '#3D7DDE', o: 0.4 * win(t, 0, T.kareeb, 0.01, 0.8), line: 0.8 },
    { rings: GEO.british1900, col: COL.eic, o: 0.5 * brO * brDim, line: 1.0 * brDim, wipe: { lon: LONDON[0], lat: LONDON[1], g: clamp01((t - T.british + 0.1) / 1.6), R: 2.6e7 } },
  ];
  const lines: LineSpec[] = TO.map((r) => ({ ring: r.ring, f: inOut(clamp01((t - r.at) / 0.7)), col: COL.eic, w: 5, dash: '12 10', head: true, o: win(t, r.at - 0.05, T.russia + 0.4, 0.1, 0.5) }));

  // the area counts up from the first number word to "kilometre"
  const area = 23000000 * inOut(clamp01((t - T.kareeb) / (T.km - T.kareeb)));
  const pie = win(t, T.duniya - 0.1, T.us + 0.2, 0.3, 0.4), slice = clamp01((t - T.chhatha + 0.1) / 0.5);
  const ru = projLL(c, 92.0, 53.0);

  return (
    <AbsoluteFill style={{ background: '#07090c' }}>
      <MapBoard c={c} fills={fills} lines={lines} />
      <Shade c={c} />

      {/* the area */}
      <Words t={t} words={[['सदी', T.sadi], ['के', T.aakhir - 0.19], ['आख़िर', T.aakhir], ['तक', 1234.82], ['रशियन', 1235.05], ['एम्पायर', T.empire]]} y={70} size={110} hl={[4, 5]} hlCol={COL.russia} out={T.kareeb - 0.08} en="BY THE END OF THE CENTURY, THE RUSSIAN EMPIRE..." enAt={T.empire} />
      <Words t={t} words={[['करीब', T.kareeb], ['2', 1236.4], ['करोड़', T.crore], ['30', 1237.11], ['लाख', T.laakh], ['वर्ग', T.varg], ['किलोमीटर', T.km], ['में', 1238.71], ['फैल', T.phail], ['चुका', 1239.18], ['था', 1239.42]]} y={70} size={92} hl={[1, 2, 3, 4]} out={T.duniya - 0.08} en="...HAD SPREAD OVER ABOUT 23 MILLION KM²" enAt={T.km} />
      <Stat value={fmtIN(area)} hi="वर्ग किलोमीटर" en="KM² · ABOUT 23 MILLION" gold anchor="c" y={800} size={96} o={win(t, T.kareeb - 0.05, T.duniya + 0.1, 0.25, 0.35)} pop={clamp01((t - T.kareeb + 0.05) / 0.35)} />

      {/* a sixth of the world's land */}
      {pie > 0 && (
        <div style={{ position: 'absolute', left: 960, top: 690, transform: `translateX(-50%) scale(${back(clamp01(pie * 1.2))})`, opacity: pie, display: 'flex', alignItems: 'center', gap: 26, padding: '16px 30px 16px 20px', borderRadius: 18, background: 'rgba(8,10,14,0.88)', border: '2px solid rgba(255,255,255,0.18)' }}>
          <svg width={170} height={170} viewBox="-100 -100 200 200">
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a0 = (i * 60 - 90) * Math.PI / 180, a1 = ((i + 1) * 60 - 90) * Math.PI / 180, red = i === 0;
              const out = red ? 10 * back(slice) : 0, am = (a0 + a1) / 2;
              return <path key={i} d={`M0 0 L${92 * Math.cos(a0)} ${92 * Math.sin(a0)} A92 92 0 0 1 ${92 * Math.cos(a1)} ${92 * Math.sin(a1)} Z`}
                transform={`translate(${out * Math.cos(am)} ${out * Math.sin(am)})`} fill={red && slice > 0 ? COL.russia : 'rgba(255,255,255,0.16)'} stroke="#0b0d10" strokeWidth={4} opacity={red ? 0.4 + 0.6 * slice : 1} />;
            })}
          </svg>
          <div>
            <div style={{ fontFamily: NUM, fontSize: 84, lineHeight: 1, color: COL.russia, opacity: slice }}>1/6</div>
            <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 40, color: '#fff', lineHeight: 1.1 }}>दुनिया की ज़मीन</div>
            <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 13, letterSpacing: 3, color: 'rgba(255,255,255,0.7)' }}>ABOUT A SIXTH OF THE WORLD'S LAND</div>
          </div>
        </div>
      )}
      <Words t={t} words={[['दुनिया', T.duniya], ['की', 1240.32], ['ज़मीन', T.zameen], ['का', 1240.82], ['करीब', 1241.02], ['छठा', T.chhatha], ['हिस्सा', T.hissa]]} y={70} size={110} hl={[5, 6]} hlCol={COL.russia} out={T.us - 0.08} en="ABOUT A SIXTH OF THE WORLD'S LAND" enAt={T.chhatha} />

      {/* one piece: the largest country */}
      {(() => { const o = win(t, T.sabse - 0.1, T.british + 0.2, 0.3, 0.4), k = clamp01((t - T.sabse + 0.1) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: ru.x, top: ru.y, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '6px 24px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `3px solid ${COL.gold}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: NUM, fontSize: 56, color: COL.gold, lineHeight: 1 }}>#1</div>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 38, color: '#fff', lineHeight: 1.1 }}>सबसे बड़ा देश</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.gold }}>LARGEST COUNTRY · IN ONE PIECE</div>
        </div>) : null; })()}
      <Words t={t} words={[['उस', T.us], ['वक़्त', 1242.88], ['ये', 1243.18], ['एक', T.ek], ['टुकड़े', T.tukde], ['में', 1244.13], ['फैला', 1244.24]]} y={70} size={110} hl={[3, 4]} out={1244.55} en="AT THE TIME, SPREAD IN ONE PIECE..." enAt={T.ek} />
      <Words t={t} words={[['दुनिया', 1244.6], ['का', 1245.07], ['सबसे', T.sabse], ['बड़ा', T.bada], ['देश', T.desh], ['था', 1246.29]]} y={70} size={120} hl={[2, 3, 4]} out={T.british - 0.06} en="...THE LARGEST COUNTRY IN THE WORLD" enAt={T.sabse} />

      {/* the British Empire: bigger, but scattered */}
      <MapLabel c={c} lon={LONDON[0] - 3} lat={LONDON[1] + 5.5} hi="ब्रिटेन" en="BRITAIN · LONDON" size={34} col={COL.eic} o={win(t, T.british, T.y1897, 0.3, 0.4)} />
      {TO.map((r) => { const e = r.p[2] as number[]; return <MapLabel key={r.en} c={c} lon={e[0]} lat={e[1] - 4} hi={r.hi} en={r.en} size={28} col="#fff" o={win(t, r.at + 0.4, T.russia + 0.4, 0.3, 0.5)} />; })}
      <Words t={t} words={[['ब्रिटिश', T.british], ['एम्पायर', T.bemp], ['इससे', T.isse], ['बड़ा', T.bada2], ['था', 1248.15]]} y={70} size={120} hl={[0, 1]} hlCol={COL.eic} out={T.par - 0.06} en="THE BRITISH EMPIRE WAS BIGGER" enAt={T.isse} />
      <Words t={t} words={[['पर', T.par], ['उसकी', 1248.71], ['कॉलोनीज़', T.colonies], ['पूरी', T.poori], ['दुनिया', 1249.89], ['में', 1250.29], ['बिखरी', T.bikhri], ['हुई', 1250.65], ['थीं', 1250.82]]} y={70} size={96} hl={[2, 6]} hlCol={COL.eic} out={T.russia - 0.06} en="BUT ITS COLONIES WERE SCATTERED ACROSS THE WORLD" enAt={T.bikhri} />
      <Stat value="1900" hi="ब्रिटिश एम्पायर" en="SIMPLIFIED · CONTROLLED TERRITORY" anchor="l" x={60} y={830} size={56} o={win(t, T.bemp, T.russia, 0.3, 0.4)} pop={clamp01((t - T.bemp) / 0.35)} />

      {/* Russia: one land, one map */}
      <Words t={t} words={[['रशिया', T.russia], ['एक', T.ek2], ['ही', 1252.35], ['ज़मीन', T.zameen2], ['पर', 1252.8], ['एक', T.ek3], ['ही', 1253.53], ['नक्शा', T.naksha], ['था', 1253.93]]} y={70} size={110} hl={[0, 3, 7]} hlCol={COL.russia} out={T.y1897 - 0.05} en="RUSSIA WAS ONE LAND, ONE MAP" enAt={T.naksha} />
      {(() => { const o = win(t, T.zameen2 - 0.1, T.y1897, 0.3, 0.3), k = clamp01((t - T.zameen2 + 0.1) / 0.35); return o > 0 ? (
        <div style={{ position: 'absolute', left: ru.x, top: ru.y, transform: `translate(-50%, -50%) scale(${back(k)})`, opacity: o, padding: '6px 24px 4px', borderRadius: 12, background: 'rgba(8,10,14,0.88)', border: `3px solid ${COL.russia}`, whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontFamily: HI, fontWeight: 800, fontSize: 42, color: '#fff', lineHeight: 1.1 }}>एक ज़मीन · एक नक्शा</div>
          <div style={{ fontFamily: EN, fontWeight: 700, fontSize: 12, letterSpacing: 3, color: COL.russia }}>ONE LAND · ONE MAP</div>
        </div>) : null; })()}

      {/* 1897: the census (scene 62) */}
      {(() => { const o = win(t, T.y1897 - 0.05, NEVER, 0.2, 0.1), k = clamp01((t - T.y1897 + 0.05) / 0.4); return o > 0 ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', opacity: o, transform: `scale(${1.25 - 0.25 * back(k)})` }}>
          <div style={{ fontFamily: NUM, fontSize: 260, lineHeight: 1, color: COL.gold, textShadow: '0 10px 40px rgba(0,0,0,0.9)' }}>1897</div>
        </div>) : null; })()}

      <YearTag v={t < T.y1897 ? 1867 + 33 * inOut(clamp01((t - T.sadi) / 2.0)) : 1897} o={win(t, T.sadi, NEVER, 0.01, 0.1)} />
      <PrevEnd src="russia/fx/s60_end.jpg" t={t} t0={S61_T0} dur={0.3} />
      <Credit text={`${CREDIT_MAP} · borders simplified (Russia 1914; British Empire c. 1900, illustrative); India's boundary as per the Government of India`} />
    </AbsoluteFill>
  );
};
